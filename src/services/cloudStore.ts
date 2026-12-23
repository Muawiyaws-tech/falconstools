import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './firebase';
import {
  DocCache,
  parseCollectionSnapshot,
  planCollectionWrites,
  replaceCache,
  sameCache,
  toFirestoreData,
  CacheEntry,
} from './cloudDiff';
import type {
  BrandConfig,
  BranchInfo,
  BundleOffer,
  CatalogDocument,
  ContactInquiry,
  MarketingPost,
  Product,
  PromoBannerSlide,
  SiteConfig,
  TrackedOrder,
} from '../types/catalog';

/** Everything the storefront needs that is not a product, bundle or inquiry. */
export interface SiteSlices {
  siteConfig: SiteConfig;
  branches: BranchInfo[];
  brandConfigs: BrandConfig[];
  catalogDocs: CatalogDocument[];
  promoBanners: PromoBannerSlide[];
  marketingPosts: MarketingPost[];
  trackedOrders: TrackedOrder[];
}

const SITE_KEYS: Array<keyof SiteSlices> = [
  'siteConfig',
  'branches',
  'brandConfigs',
  'catalogDocs',
  'promoBanners',
  'marketingPosts',
  'trackedOrders',
];

type ReadyKey = 'products' | 'bundles' | 'site' | 'inquiries';

export type AdminStatus = 'loading' | 'signed-out' | 'not-admin' | 'admin';

export interface CloudStatus {
  adminStatus: AdminStatus;
  uid: string | null;
  ready: Record<ReadyKey, boolean>;
  error: string | null;
}

export interface CloudHandlers {
  onProducts: (items: Product[]) => void;
  onBundles: (items: BundleOffer[]) => void;
  onInquiries: (items: ContactInquiry[]) => void;
  onSite: (slices: Partial<SiteSlices>) => void;
}

const BATCH_LIMIT = 400; // Firestore allows 500 writes per batch

let status: CloudStatus = {
  adminStatus: 'loading',
  uid: null,
  ready: { products: false, bundles: false, site: false, inquiries: false },
  error: null,
};
const listeners = new Set<(s: CloudStatus) => void>();

const publish = (patch: Partial<CloudStatus>) => {
  status = { ...status, ...patch };
  listeners.forEach((listener) => listener(status));
};

const markReady = (key: ReadyKey) => {
  if (!status.ready[key]) publish({ ready: { ...status.ready, [key]: true } });
};

export const getCloudStatus = (): CloudStatus => status;

export const subscribeCloudStatus = (cb: (s: CloudStatus) => void) => {
  listeners.add(cb);
  cb(status);
  return () => {
    listeners.delete(cb);
  };
};

// Last known server state per document (used to decide what to write).
const productCache: DocCache = new Map();
const bundleCache: DocCache = new Map();
const inquiryCache: DocCache = new Map();
const siteCache = new Map<string, string>();

const describeError = (err: unknown): string => {
  const code = (err as { code?: string } | null)?.code;
  const message = err instanceof Error ? err.message : String(err);
  if (code === 'permission-denied') {
    return 'صلاحيات قاعدة البيانات مرفوضة. سجّل الدخول بحساب المشرف.';
  }
  if (code === 'unavailable') return 'تعذّر الوصول إلى قاعدة البيانات (لا يوجد اتصال).';
  return `تعذّر الوصول إلى قاعدة البيانات${code ? ` (${code})` : ''}: ${message}`;
};

const failWith = (err: unknown) => {
  console.warn('[cloud]', err);
  publish({ error: describeError(err) });
};

const isNonEmpty = (value: unknown) =>
  Array.isArray(value) ? value.length > 0 : value !== null && typeof value === 'object';

/**
 * Starts live listeners. Products, bundles and site settings are public-read.
 * Inquiries and the admin check need a signed-in admin.
 */
export function startCloudSync(handlers: CloudHandlers): () => void {
  const unsubs: Unsubscribe[] = [];
  let inquiriesUnsub: Unsubscribe | null = null;

  unsubs.push(
    onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const { items, cache } = parseCollectionSnapshot<Product>(
          snap.docs.map((d) => ({ id: d.id, data: d.data() }))
        );
        const changed = !sameCache(productCache, cache);
        replaceCache(productCache, cache);
        if (changed && items.length > 0) handlers.onProducts(items);
        markReady('products');
      },
      failWith
    )
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'bundles'),
      (snap) => {
        const { items, cache } = parseCollectionSnapshot<BundleOffer>(
          snap.docs.map((d) => ({ id: d.id, data: d.data() }))
        );
        const changed = !sameCache(bundleCache, cache);
        replaceCache(bundleCache, cache);
        if (changed && items.length > 0) handlers.onBundles(items);
        markReady('bundles');
      },
      failWith
    )
  );

  unsubs.push(
    onSnapshot(
      doc(db, 'site', 'storefront'),
      (snap) => {
        const data = snap.data() as Record<string, unknown> | undefined;
        const remote: Partial<SiteSlices> = {};
        if (data) {
          SITE_KEYS.forEach((key) => {
            if (data[key] === undefined) return;
            const clean = toFirestoreData(data[key]);
            siteCache.set(key, JSON.stringify(clean));
            if (isNonEmpty(clean)) {
              (remote as Record<string, unknown>)[key] = clean;
            }
          });
          handlers.onSite(remote);
        }
        markReady('site');
      },
      failWith
    )
  );

  unsubs.push(
    onAuthStateChanged(auth, (user) => {
      inquiriesUnsub?.();
      inquiriesUnsub = null;

      if (!user) {
        publish({
          adminStatus: 'signed-out',
          uid: null,
          error: null,
          ready: { ...status.ready, inquiries: false },
        });
        return;
      }

      publish({ adminStatus: 'loading', uid: user.uid, error: null });

      getDoc(doc(db, 'admins', user.uid))
        .then((snap) => {
          // The account may have signed out while the check was running.
          if (auth.currentUser?.uid !== user.uid) return;
          const isAdmin = snap.exists() && snap.data().active === true;
          if (!isAdmin) {
            publish({ adminStatus: 'not-admin' });
            return;
          }
          publish({ adminStatus: 'admin' });
          inquiriesUnsub = onSnapshot(
            collection(db, 'inquiries'),
            (s) => {
              const { items, cache } = parseCollectionSnapshot<ContactInquiry>(
                s.docs.map((d) => ({ id: d.id, data: d.data() })),
                false
              );
              replaceCache(inquiryCache, cache);
              handlers.onInquiries(
                [...items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
              );
              markReady('inquiries');
            },
            failWith
          );
        })
        .catch((err) => {
          if (auth.currentUser?.uid !== user.uid) return;
          publish({ adminStatus: 'not-admin', error: describeError(err) });
        });
    })
  );

  return () => {
    unsubs.forEach((unsub) => unsub());
    inquiriesUnsub?.();
  };
}

const canWrite = (key: ReadyKey) => status.adminStatus === 'admin' && status.ready[key];

const guard = (key: ReadyKey, job: () => Promise<void>) => {
  if (!canWrite(key)) return;
  job().catch((err) => {
    console.warn('[cloud] write failed', err);
    publish({ error: describeError(err) });
  });
};

async function writeCollection<T extends { id: string }>(
  name: 'products' | 'bundles' | 'inquiries',
  cache: DocCache,
  next: T[],
  ordered: boolean
) {
  const plan = planCollectionWrites(cache, next, ordered);
  const ops: Array<{ id: string; data: Record<string, unknown> | null }> = [
    ...plan.upserts.map((u) => ({ id: u.id, data: u.data })),
    ...plan.deletes.map((id) => ({ id, data: null })),
  ];

  for (let start = 0; start < ops.length; start += BATCH_LIMIT) {
    const batch = writeBatch(db);
    ops.slice(start, start + BATCH_LIMIT).forEach((op) => {
      const ref = doc(db, name, op.id);
      if (op.data) batch.set(ref, op.data);
      else batch.delete(ref);
    });
    await batch.commit();
  }

  plan.upserts.forEach((u) => cache.set(u.id, u.entry as CacheEntry));
  plan.deletes.forEach((id) => cache.delete(id));
}

export const syncProducts = (items: Product[]) =>
  guard('products', () => writeCollection('products', productCache, items, true));

export const syncBundles = (items: BundleOffer[]) =>
  guard('bundles', () => writeCollection('bundles', bundleCache, items, true));

export const syncInquiries = (items: ContactInquiry[]) =>
  guard('inquiries', () => writeCollection('inquiries', inquiryCache, items, false));

export const syncSite = (slices: SiteSlices) =>
  guard('site', async () => {
    const payload = toFirestoreData(slices) as unknown as Record<string, unknown>;
    const changed = SITE_KEYS.some(
      (key) => siteCache.get(key) !== JSON.stringify(payload[key])
    );
    if (!changed) return;
    await setDoc(doc(db, 'site', 'storefront'), payload);
    SITE_KEYS.forEach((key) => siteCache.set(key, JSON.stringify(payload[key])));
  });

/** Public contact form: anyone may create one inquiry, validated by the rules. */
export async function createInquiry(entry: ContactInquiry): Promise<void> {
  const data = toFirestoreData(entry) as unknown as Record<string, unknown>;
  await setDoc(doc(db, 'inquiries', entry.id), data);
  inquiryCache.set(entry.id, { json: JSON.stringify(data), order: 0 });
}
