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
  generateStandalonePrintableCatalogHtml,
  generateWhatsAppMessage,
  parseOneLineFallback,
  SYRIAN_GOVERNORATES_LOGISTICS,
} from './catalogLogic';
import { BRANCHES, INITIAL_PRODUCTS, INITIAL_TRACKED_ORDERS } from '../data/initialCatalog';

test('INITIAL_PRODUCTS contains all 652 individual Google Drive products with strictly 1 unique studio PNG each', () => {
  assert.equal(INITIAL_PRODUCTS.length, 652);
  const seenFileIds = new Set<string>();
  const seenModelCodes = new Set<string>();
  for (const prod of INITIAL_PRODUCTS) {
    assert.ok(prod.driveFolderId, `Missing driveFolderId for ${prod.id}`);
    assert.ok(prod.driveFolderName, `Missing driveFolderName for ${prod.id}`);
    assert.ok(prod.driveFileId, `Missing driveFileId for ${prod.id}`);
    assert.ok(
      !seenFileIds.has(prod.driveFileId),
      `Duplicate driveFileId ${prod.driveFileId} for ${prod.id}`
    );
    seenFileIds.add(prod.driveFileId);
    assert.ok(
      !seenModelCodes.has(prod.modelCode),
      `Duplicate modelCode ${prod.modelCode} for ${prod.id}`
    );
    seenModelCodes.add(prod.modelCode);
    assert.ok(
      prod.customImageUrl?.startsWith('https://lh3.googleusercontent.com/d/'),
      `Missing valid Drive studio image URL for ${prod.id}`
    );
    assert.equal(
      prod.galleryImages?.length,
      1,
      `Expected strictly 1 image per product for ${prod.id}`
    );
    assert.equal(
      prod.galleryImages?.[0],
      prod.customImageUrl,
      `galleryImages[0] must match customImageUrl for ${prod.id}`
    );
  }
});

test('filterProducts filters by brand, category, offers, stock, and search query', () => {
  const falconsOnly = filterProducts(INITIAL_PRODUCTS, {
    brand: 'FALCONS',
    categoryId: 'ALL',
    searchQuery: '',
    onlyInStock: false,
  });
  assert.ok(falconsOnly.length >= 20);
  assert.ok(falconsOnly.every((p) => p.brand === 'FALCONS'));

  const offersOnly = filterProducts(INITIAL_PRODUCTS, {
    brand: 'ALL',
    categoryId: 'ALL',
    searchQuery: '',
    onlyInStock: false,
    onlyOffers: true,
  });
  assert.ok(offersOnly.length >= 10);
  assert.ok(offersOnly.every((p) => p.isOffer || p.originalPrice));

  const searchCut121 = filterProducts(INITIAL_PRODUCTS, {
    brand: 'ALL',
    categoryId: 'ALL',
    searchQuery: 'CUT-121',
    onlyInStock: true,
  });
  assert.equal(searchCut121.length, 1);
  assert.equal(searchCut121[0].modelCode, 'CUT-121');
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
  assert.ok(csv.includes('CUT-121'));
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

test('generateStandalonePrintableCatalogHtml outputs complete printable HTML with all 652 products and branches', () => {
  const html = generateStandalonePrintableCatalogHtml(INITIAL_PRODUCTS, BRANCHES);
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('CUT-121'));
  assert.ok(html.includes('MIG-271'));
  assert.ok(html.includes('محافظة إدلب، سرمدا'));
  assert.ok(html.includes('652 معدة'));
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





