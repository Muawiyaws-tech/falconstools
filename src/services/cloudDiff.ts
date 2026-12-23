// Pure helpers for syncing app state with Firestore. No Firebase imports here,
// so they can be unit-tested without a backend.

export interface CacheEntry {
  /** Canonical JSON of the document body (without the internal _order field). */
  json: string;
  /** Position of the item in its list (0 for unordered collections). */
  order: number;
}

export type DocCache = Map<string, CacheEntry>;

export interface CollectionPlan {
  upserts: Array<{ id: string; data: Record<string, unknown>; entry: CacheEntry }>;
  deletes: string[];
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => (item === undefined ? null : sortKeys(item)));
  }
  if (value !== null && typeof value === 'object') {
    const source = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      if (source[key] !== undefined) out[key] = sortKeys(source[key]);
    }
    return out;
  }
  return value;
}

/** Key-sorted JSON, stable across key order differences. */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

/** A plain copy that Firestore accepts: no undefined, no class instances, stable key order. */
export function toFirestoreData<T>(value: T): T {
  return JSON.parse(canonicalJson(value)) as T;
}

/**
 * Compares the current local list against what the cache says is stored and
 * returns only the writes needed. Unchanged items produce no writes.
 */
export function planCollectionWrites<T extends { id: string }>(
  cache: DocCache,
  next: T[],
  ordered = true
): CollectionPlan {
  const upserts: CollectionPlan['upserts'] = [];
  const seen = new Set<string>();

  next.forEach((item, index) => {
    seen.add(item.id);
    const clean = toFirestoreData(item) as unknown as Record<string, unknown>;
    const json = JSON.stringify(clean);
    const order = ordered ? index : 0;
    const prev = cache.get(item.id);
    if (prev && prev.json === json && prev.order === order) return;
    upserts.push({
      id: item.id,
      data: ordered ? { ...clean, _order: index } : clean,
      entry: { json, order },
    });
  });

  const deletes = [...cache.keys()].filter((id) => !seen.has(id));
  return { upserts, deletes };
}

/**
 * Turns Firestore rows into app items (sorted by stored position) and the
 * cache that matches them. Applying the result to local state must not cause a write.
 */
export function parseCollectionSnapshot<T extends { id: string }>(
  rows: Array<{ id: string; data: Record<string, unknown> }>,
  ordered = true
): { items: T[]; cache: DocCache } {
  const parsed = rows.map(({ id, data }) => {
    const { _order, ...rest } = data;
    const item = toFirestoreData({ ...rest, id }) as unknown as T;
    const rank = typeof _order === 'number' ? _order : Number.MAX_SAFE_INTEGER;
    return { item, rank };
  });
  if (ordered) parsed.sort((a, b) => a.rank - b.rank);

  const cache: DocCache = new Map();
  const items = parsed.map(({ item }, index) => {
    cache.set(item.id, {
      json: JSON.stringify(item),
      order: ordered ? index : 0,
    });
    return item;
  });
  return { items, cache };
}

export function sameCache(a: DocCache, b: DocCache): boolean {
  if (a.size !== b.size) return false;
  for (const [id, entry] of b) {
    const prev = a.get(id);
    if (!prev || prev.json !== entry.json || prev.order !== entry.order) return false;
  }
  return true;
}

export function replaceCache(target: DocCache, source: DocCache): void {
  target.clear();
  source.forEach((entry, id) => target.set(id, entry));
}
