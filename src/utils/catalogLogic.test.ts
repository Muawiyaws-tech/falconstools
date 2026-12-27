import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDriveFileViewUrl,
  buildDriveFolderViewUrl,
  buildDriveMultipartMetadataPart,
  calculateCartTotals,
  calculateDiscountPercent,
  calculateWholesaleTierPrices,
  computeMouseTiltTransform,
  computeScrollStageFromProgress,
  convertDriveLinkToImageUrl,
  DUSSUR_DRIVE_DEFAULT_FOLDER_NAME,
  DUSSUR_EXPORT_PACKAGES,
  ENGINEERING_SCROLL_STAGES,
  estimateGovernorateDispatch,
  exportCatalogToCSV,
  extractDriveFileIdFromUrl,
  filterProducts,
  pdfOrderKey,
  generateStandalonePrintableCatalogHtml,
  generateWhatsAppMessage,
  parseOneLineFallback,
  SYRIAN_GOVERNORATES_LOGISTICS,
} from './catalogLogic';
import { BRANCHES, CATEGORIES, INITIAL_PRODUCTS, INITIAL_TRACKED_ORDERS } from '../data/initialCatalog';
import { PDF_PRODUCTS } from '../data/pdfCatalog';
import { UNAVAILABLE_PRODUCTS } from '../data/unavailableCatalog';

test('INITIAL_PRODUCTS = 507 PDF products in 22 sections plus unavailable Drive items, unique ids', () => {
  assert.equal(PDF_PRODUCTS.length, 507);
  assert.equal(INITIAL_PRODUCTS.length, PDF_PRODUCTS.length + UNAVAILABLE_PRODUCTS.length);
  assert.equal(CATEGORIES.length, 22);
  const ids = new Set(INITIAL_PRODUCTS.map((p) => p.id));
  assert.equal(ids.size, INITIAL_PRODUCTS.length);
  const categoryIds = new Set(CATEGORIES.map((c) => c.id));
  for (const prod of INITIAL_PRODUCTS) {
    assert.ok(categoryIds.has(prod.categoryId), `Unknown category for ${prod.id}`);
    assert.ok(prod.retailPrice >= 0, `Negative price for ${prod.id}`);
  }
});
test('filterProducts filters by brand, category, stock and search query', () => {
  const falconsOnly = filterProducts(INITIAL_PRODUCTS, {
    brand: 'FALCONS',
    categoryId: 'ALL',
    searchQuery: '',
    onlyInStock: false,
  });
  assert.ok(falconsOnly.length > 0);
  assert.ok(falconsOnly.every((p) => p.brand === 'FALCONS'));

  const locks = filterProducts(INITIAL_PRODUCTS, {
    brand: 'ALL',
    categoryId: 'locks',
    searchQuery: '',
    onlyInStock: false,
  });
  assert.equal(locks.length, 28);
  assert.ok(locks.every((p) => p.categoryId === 'locks'));

  const searchLock = filterProducts(INITIAL_PRODUCTS, {
    brand: 'ALL',
    categoryId: 'ALL',
    searchQuery: 'قفل جوزة',
    onlyInStock: false,
  });
  assert.ok(searchLock.some((p) => p.nameAr === 'قفل جوزة كروم'));
});
test('default order follows the PDF index; unavailable Drive items come after', () => {
  const sorted = filterProducts(INITIAL_PRODUCTS, {
    brand: 'ALL',
    categoryId: 'ALL',
    searchQuery: '',
    onlyInStock: false,
  });
  const pdfPart = sorted.slice(0, PDF_PRODUCTS.length);
  assert.deepEqual(
    pdfPart.map((p) => p.id),
    [...PDF_PRODUCTS].map((p) => p.id).sort()
  );
  assert.ok(pdfPart.every((p) => p.id.startsWith('pdf-')));
  assert.ok(sorted.slice(PDF_PRODUCTS.length).every((p) => !p.id.startsWith('pdf-')));
  assert.ok(pdfOrderKey('pdf-01-002') > pdfOrderKey('pdf-01-001'));
  assert.ok(pdfOrderKey('pdf-02-001') > pdfOrderKey('pdf-01-999'));
});

test('calculateDiscountPercent computes accurate discount percentages', () => {
  assert.equal(calculateDiscountPercent(78, 92), 15);
  assert.equal(calculateDiscountPercent(50, 50), 0);
  assert.equal(calculateDiscountPercent(50, undefined), 0);
});

test('extractDriveFileIdFromUrl and convertDriveLinkToImageUrl handle Google Drive URLs', () => {
  const shareUrl =
    'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz123456/view?usp=sharing';
  const fileId = extractDriveFileIdFromUrl(shareUrl);
  assert.equal(fileId, '1AbCdEfGhIjKlMnOpQrStUvWxYz123456');

  const directImg = convertDriveLinkToImageUrl(shareUrl);
  assert.equal(
    directImg,
    'https://lh3.googleusercontent.com/d/1AbCdEfGhIjKlMnOpQrStUvWxYz123456=w1000'
  );
});

test('calculateWholesaleTierPrices computes exact 15% and 20% B2B dealer tier prices', () => {
  const tiers = calculateWholesaleTierPrices(100);
  assert.equal(tiers.tier15Price, 85);
  assert.equal(tiers.tier20Price, 80);

  const oddTiers = calculateWholesaleTierPrices(245);
  assert.equal(oddTiers.tier15Price, 208.25);
  assert.equal(oddTiers.tier20Price, 196);
});

test('calculateCartTotals computes retail and 15%/20% wholesale dealer totals accurately', () => {
  const first = INITIAL_PRODUCTS[0]; // CUT-121
  const second = INITIAL_PRODUCTS[4]; // MIG-250
  const expectedRetail = first.retailPrice * 2 + second.retailPrice * 1;
  const items = [
    { productId: first.id, quantity: 2 },
    { productId: second.id, quantity: 1 },
  ];
  const retailTotals = calculateCartTotals(items, INITIAL_PRODUCTS, 'retail');
  assert.equal(retailTotals.totalItems, 3);
  assert.equal(retailTotals.distinctProducts, 2);
  assert.equal(retailTotals.estimatedRetailTotal, expectedRetail);
  assert.equal(retailTotals.estimatedWholesaleDiscountPercent, 0);

  const wholesale15Totals = calculateCartTotals(
    items,
    INITIAL_PRODUCTS,
    'wholesale'
  );
  assert.equal(wholesale15Totals.estimatedWholesaleDiscountPercent, 15);
  assert.equal(
    wholesale15Totals.estimatedWholesaleTotal,
    Number((expectedRetail * 0.85).toFixed(2))
  );
  assert.equal(
    wholesale15Totals.wholesale20Total,
    Number((expectedRetail * 0.8).toFixed(2))
  );

  // 10+ units unlocks 20% bulk dealer discount
  const bulkItems = [{ productId: first.id, quantity: 10 }];
  const wholesale20Totals = calculateCartTotals(
    bulkItems,
    INITIAL_PRODUCTS,
    'wholesale'
  );
  assert.equal(wholesale20Totals.estimatedWholesaleDiscountPercent, 20);
  assert.equal(
    wholesale20Totals.estimatedWholesaleTotal,
    Number((first.retailPrice * 10 * 0.8).toFixed(2))
  );
});

test('generateWhatsAppMessage formats Arabic retail and wholesale orders with branch info', () => {
  const first = INITIAL_PRODUCTS[0];
  const msg = generateWhatsAppMessage({
    items: [{ productId: first.id, quantity: 3 }],
    products: INITIAL_PRODUCTS,
    orderMode: 'wholesale',
    branch: BRANCHES[0],
    customerName: 'شركة العمران للمقاولات',
    lang: 'ar',
  });

  assert.ok(msg.includes(first.modelCode));
  assert.ok(msg.includes('محافظة إدلب، سرمدا'));
  assert.ok(msg.includes('طلب تسعيرة جملة للتجار'));
  assert.ok(msg.includes('شركة العمران للمقاولات'));
});

test('parseOneLineFallback structures one-line Arabic prompt into complete product', () => {
  const parsed = parseOneLineFallback(
    'مثقب شحن فالكونز 21 فولت بدون فحمات مع بطاريتين وكفالة سنة السعر 55 دولار'
  );
  assert.equal(parsed.brand, 'FALCONS');
  assert.equal(parsed.retailPrice, 55);
  assert.equal(parsed.technicalSpecs?.voltage, '21V Li-Ion');
  assert.ok(parsed.quickSpecs.includes('Brushless'));
});

test('exportCatalogToCSV generates valid header and product rows', () => {
  const csv = exportCatalogToCSV(INITIAL_PRODUCTS);
  const lines = csv.split('\n');
  assert.ok(lines.length > INITIAL_PRODUCTS.length);
  assert.ok(lines[0].includes('modelCode,brand,categoryId'));
  assert.ok(csv.includes('قفل جوزة كروم'));
});
test('INITIAL_TRACKED_ORDERS contains valid tracking codes and stages 1-5', () => {
  assert.ok(INITIAL_TRACKED_ORDERS.length >= 3);
  assert.ok(INITIAL_TRACKED_ORDERS.some((o) => o.trackingCode === 'DSR-2026-1042'));
  for (const order of INITIAL_TRACKED_ORDERS) {
    assert.ok(order.currentStage >= 1 && order.currentStage <= 5);
    assert.ok(order.items.length >= 1);
  }
});

test('estimateGovernorateDispatch maps all 14 Syrian governorates to nearest Dussur branch hub', () => {
  assert.equal(SYRIAN_GOVERNORATES_LOGISTICS.length, 14);
  const hamaResult = estimateGovernorateDispatch('hama', BRANCHES);
  assert.equal(hamaResult.dispatchBranch.id, 'sarmada');
  assert.ok(hamaResult.governorate.distanceKm > 0);

  const damascusResult = estimateGovernorateDispatch('damascus', BRANCHES);
  assert.equal(damascusResult.dispatchBranch.id, 'tartus');

  const daraaResult = estimateGovernorateDispatch('daraa', BRANCHES);
  assert.equal(daraaResult.dispatchBranch.id, 'tartus');

  const hasakahResult = estimateGovernorateDispatch('hasakah', BRANCHES);
  assert.equal(hasakahResult.dispatchBranch.id, 'aleppo');

  const eastResult = estimateGovernorateDispatch('eastern-region', BRANCHES);
  assert.equal(eastResult.dispatchBranch.id, 'aleppo');
});

test('computeScrollStageFromProgress interpolates RPM, Torque, Efficiency, and stages across mouse scroll progress', () => {
  assert.equal(ENGINEERING_SCROLL_STAGES.length, 4);

  const start = computeScrollStageFromProgress(0);
  assert.equal(start.activeStageIndex, 0);
  assert.equal(start.interpolatedRpm, 1850);
  assert.equal(start.interpolatedTorqueNm, 145);

  const mid = computeScrollStageFromProgress(0.5);
  assert.equal(mid.activeStageIndex, 2);
  assert.ok(mid.interpolatedRpm > 4200 && mid.interpolatedRpm < 6800);
  assert.ok(mid.interpolatedSpreadPx > 28);

  const end = computeScrollStageFromProgress(1);
  assert.equal(end.activeStageIndex, 3);
  assert.equal(end.interpolatedRpm, 8500);
  assert.equal(end.interpolatedTorqueNm, 780);
  assert.equal(end.interpolatedRotationDeg, 360);
});

test('computeMouseTiltTransform calculates 3D perspective tilt angles and spotlight percentages', () => {
  const center = computeMouseTiltTransform(0.5, 0.5, 8);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.spotlightX, 50);
  assert.equal(center.spotlightY, 50);

  const topLeft = computeMouseTiltTransform(0, 0, 8);
  assert.equal(topLeft.rotateY, -8);
  assert.equal(topLeft.rotateX, 8);
  assert.equal(topLeft.spotlightX, 0);
  assert.equal(topLeft.spotlightY, 0);

  const bottomRight = computeMouseTiltTransform(1, 1, 8);
  assert.equal(bottomRight.rotateY, 8);
  assert.equal(bottomRight.rotateX, -8);
  assert.equal(bottomRight.spotlightX, 100);
  assert.equal(bottomRight.spotlightY, 100);
});

test('generateStandalonePrintableCatalogHtml outputs complete printable HTML with all PDF products and branches', () => {
  const html = generateStandalonePrintableCatalogHtml(INITIAL_PRODUCTS, BRANCHES);
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('قفل جوزة كروم'));
  assert.ok(html.includes('ساعة اركون'));
  assert.ok(html.includes('محافظة إدلب، سرمدا'));
  assert.ok(html.includes(`${INITIAL_PRODUCTS.length} معدة`));
});

test('DUSSUR_EXPORT_PACKAGES and Google Drive multipart metadata helpers format Drive upload requests accurately', () => {
  assert.equal(DUSSUR_EXPORT_PACKAGES.length, 5);
  assert.ok(DUSSUR_DRIVE_DEFAULT_FOLDER_NAME.includes('Dussur Store'));

  const metaWithParent = buildDriveMultipartMetadataPart(
    'dussur-store-full-project.zip',
    'application/zip',
    'folder_abc_123',
    'Full project archive'
  );
  assert.equal(metaWithParent.name, 'dussur-store-full-project.zip');
  assert.equal(metaWithParent.mimeType, 'application/zip');
  assert.deepEqual(metaWithParent.parents, ['folder_abc_123']);
  assert.equal(metaWithParent.description, 'Full project archive');

  assert.equal(
    buildDriveFolderViewUrl('folder_abc_123'),
    'https://drive.google.com/drive/folders/folder_abc_123'
  );
  assert.equal(
    buildDriveFileViewUrl('file_xyz_789'),
    'https://drive.google.com/file/d/file_xyz_789/view'
  );
});





