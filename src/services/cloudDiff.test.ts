import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canonicalJson,
  parseCollectionSnapshot,
  planCollectionWrites,
  replaceCache,
  sameCache,
  DocCache,
} from './cloudDiff';

type Item = { id: string; name: string; price: number };

const items: Item[] = [
  { id: 'a', name: 'Angle grinder', price: 10 },
  { id: 'b', name: 'Drill', price: 20 },
  { id: 'c', name: 'Impact wrench', price: 30 },
];

/** Simulates what the server returns after the writes in a plan were committed. */
const applyPlan = (cache: DocCache, next: Item[]) => {
  const plan = planCollectionWrites(cache, next);
  plan.upserts.forEach((u) => cache.set(u.id, u.entry));
  plan.deletes.forEach((id) => cache.delete(id));
  return plan;
};

describe('canonicalJson', () => {
  it('ignores key order', () => {
    assert.equal(
      canonicalJson({ b: 1, a: { y: 2, x: 1 } }),
      canonicalJson({ a: { x: 1, y: 2 }, b: 1 })
    );
  });

  it('drops undefined fields', () => {
    assert.equal(canonicalJson({ a: 1, b: undefined }), '{"a":1}');
  });
});

describe('planCollectionWrites', () => {
  it('writes every item on the first sync', () => {
    const plan = planCollectionWrites(new Map(), items);
    assert.equal(plan.upserts.length, 3);
    assert.deepEqual(plan.deletes, []);
    assert.equal(plan.upserts[0].data._order, 0);
  });

  it('writes nothing when the cache already matches', () => {
    const cache: DocCache = new Map();
    applyPlan(cache, items);
    const plan = planCollectionWrites(cache, items);
    assert.equal(plan.upserts.length, 0);
    assert.deepEqual(plan.deletes, []);
  });

  it('writes only the edited item', () => {
    const cache: DocCache = new Map();
    applyPlan(cache, items);
    const edited = items.map((i) => (i.id === 'b' ? { ...i, price: 25 } : i));
    const plan = planCollectionWrites(cache, edited);
    assert.deepEqual(plan.upserts.map((u) => u.id), ['b']);
  });

  it('deletes items removed locally', () => {
    const cache: DocCache = new Map();
    applyPlan(cache, items);
    const plan = planCollectionWrites(cache, items.slice(0, 2));
    assert.deepEqual(plan.deletes, ['c']);
    assert.equal(plan.upserts.length, 0);
  });

  it('writes only the items whose position changed when two are swapped', () => {
    const cache: DocCache = new Map();
    applyPlan(cache, items);
    const swapped = [items[1], items[0], items[2]];
    const plan = planCollectionWrites(cache, swapped);
    assert.deepEqual(plan.upserts.map((u) => u.id).sort(), ['a', 'b']);
  });
});

describe('remote data does not echo back as writes', () => {
  it('a remote snapshot applied to local state produces an empty plan', () => {
    // Firestore returns map fields in its own order and stores _order.
    const remoteRows = items.map((item, index) => ({
      id: item.id,
      data: { price: item.price, name: item.name, id: item.id, _order: index },
    }));
    const { items: remoteItems, cache } = parseCollectionSnapshot<Item>(remoteRows);

    assert.deepEqual(remoteItems, items);
    const plan = planCollectionWrites(cache, remoteItems);
    assert.equal(plan.upserts.length, 0);
    assert.deepEqual(plan.deletes, []);
  });

  it('orders remote items by stored position', () => {
    const rows = [
      { id: 'c', data: { name: 'Impact wrench', price: 30, id: 'c', _order: 2 } },
      { id: 'a', data: { name: 'Angle grinder', price: 10, id: 'a', _order: 0 } },
      { id: 'b', data: { name: 'Drill', price: 20, id: 'b', _order: 1 } },
    ];
    const { items: sorted } = parseCollectionSnapshot<Item>(rows);
    assert.deepEqual(sorted.map((i) => i.id), ['a', 'b', 'c']);
  });

  it('unordered collections match on content only', () => {
    const rows = [{ id: 'x', data: { fullName: 'Test', status: 'new', id: 'x' } }];
    const { cache } = parseCollectionSnapshot<{ id: string }>(rows, false);
    const plan = planCollectionWrites(cache, [{ id: 'x', fullName: 'Test', status: 'new' }], false);
    assert.equal(plan.upserts.length, 0);
  });

  it('sameCache detects a changed remote document', () => {
    const before: DocCache = new Map();
    applyPlan(before, items);
    const { cache: remote } = parseCollectionSnapshot<Item>([
      { id: 'a', data: { name: 'Angle grinder', price: 99, id: 'a', _order: 0 } },
    ]);
    assert.equal(sameCache(before, remote), false);

    const target: DocCache = new Map();
    replaceCache(target, remote);
    assert.equal(sameCache(target, remote), true);
  });
});
