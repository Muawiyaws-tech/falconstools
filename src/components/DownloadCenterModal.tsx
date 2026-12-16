import React, { useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  CloudUpload,
  Code2,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderCheck,
  HardDriveDownload,
  Loader2,
  LogOut,
  Server,
  Sparkles,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  BranchInfo,
  BrandConfig,
  BundleOffer,
  CatalogDocument,
  Language,
  MarketingPost,
  Product,
  PromoBannerSlide,
  SiteConfig,
  TrackedOrder,
} from '../types/catalog';
import {
  DUSSUR_DRIVE_DEFAULT_FOLDER_NAME,
  DUSSUR_EXPORT_PACKAGES,
  DussurExportPackageDescriptor,
  DussurExportPackageId,
  exportCatalogToCSV,
  generateStandalonePrintableCatalogHtml,
} from '../utils/catalogLogic';
import {
  DriveFolderInfo,
  ensureDriveExportFolder,
  googleSignIn,
  initAuth,
  logout,
  UploadedDriveFileResult,
  uploadExportPackageToDrive,
} from '../services/googleDriveAuth';

interface DownloadCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  products: Product[];
  branches: BranchInfo[];
  brandConfigs: BrandConfig[];
  bundles: BundleOffer[];
  catalogDocs: CatalogDocument[];
  promoBanners: PromoBannerSlide[];
  marketingPosts: MarketingPost[];
  trackedOrders: TrackedOrder[];
  siteConfig: SiteConfig;
}

export const DownloadCenterModal: React.FC<DownloadCenterModalProps> = ({
  isOpen,
  onClose,
  lang,
  products,
  branches,
  brandConfigs,
  bundles,
  catalogDocs,
  promoBanners,
  marketingPosts,
  trackedOrders,
  siteConfig,
}) => {
  const isAr = lang === 'ar';

  // Google Drive Auth State
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Google Drive Upload State
  const [folderNameInput, setFolderNameInput] = useState(
    DUSSUR_DRIVE_DEFAULT_FOLDER_NAME
  );
  const [driveFolder, setDriveFolder] = useState<DriveFolderInfo | null>(null);
  const [uploadedFilesMap, setUploadedFilesMap] = useState<
    Partial<Record<DussurExportPackageId, UploadedDriveFileResult>>
  >({});
  const [uploadingPackageId, setUploadingPackageId] = useState<
    DussurExportPackageId | 'ALL' | null
  >(null);
  const [batchProgress, setBatchProgress] = useState<{
    completed: number;
    total: number;
    currentTitle: string;
  } | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [driveSuccessBanner, setDriveSuccessBanner] = useState<string | null>(
    null
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const triggerBlobDownload = (
    content: string,
    filename: string,
    mimeType: string
  ) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const buildLiveOverrideBlob = (
    pkgId: DussurExportPackageId
  ): Blob | undefined => {
    if (pkgId === 'catalog-html') {
      const html = generateStandalonePrintableCatalogHtml(products, branches);
      return new Blob([html], { type: 'text/html;charset=utf-8' });
    }
    if (pkgId === 'catalog-csv') {
      const csv = '\uFEFF' + exportCatalogToCSV(products);
      return new Blob([csv], { type: 'text/csv;charset=utf-8' });
    }
    if (pkgId === 'database-json') {
      const payload = {
        exportedAt: new Date().toISOString(),
        store: 'Dussur Store — متجر دُسُر للمعدات الهندسية والصناعية',
        totalProducts: products.length,
        siteConfig,
        branches,
        brandConfigs,
        bundles,
        catalogDocs,
        promoBanners,
        marketingPosts,
        trackedOrders,
        products,
      };
      return new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
    }
    return undefined;
  };

  const handleDownloadLiveHtmlCatalog = () => {
    const html = generateStandalonePrintableCatalogHtml(products, branches);
    triggerBlobDownload(
      html,
      'dussur-luxury-catalog-2026.html',
      'text/html;charset=utf-8'
    );
  };

  const handleDownloadLiveCsv = () => {
    const csv = '\uFEFF' + exportCatalogToCSV(products);
    triggerBlobDownload(
      csv,
      'dussur-products-catalog.csv',
      'text/csv;charset=utf-8'
    );
  };

  const handleDownloadLiveJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      store: 'Dussur Store — متجر دُسُر للمعدات الهندسية والصناعية',
      totalProducts: products.length,
      siteConfig,
      branches,
      brandConfigs,
      bundles,
      catalogDocs,
      promoBanners,
      marketingPosts,
      trackedOrders,
      products,
    };
    triggerBlobDownload(
      JSON.stringify(payload, null, 2),
      'dussur-full-database.json',
      'application/json;charset=utf-8'
    );
  };

  const handleGoogleSignIn = async (): Promise<boolean> => {
    setIsSigningIn(true);
    setDriveError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        return true;
      }
      return false;
    } catch (err: any) {
      setDriveError(
        isAr
          ? 'تعذر إتمام تسجيل الدخول بحساب Google. يرجى السماح بالنافذة المنبثقة والمحاولة مرة أخرى.'
          : 'Google Sign-In did not complete. Please allow popups and try again.'
      );
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setDriveFolder(null);
  };

  const handleUploadSinglePackageToDrive = async (
    pkgId: DussurExportPackageId
  ) => {
    setDriveError(null);
    setDriveSuccessBanner(null);

    if (needsAuth) {
      const signedIn = await handleGoogleSignIn();
      if (!signedIn) return;
    }

    const pkg = DUSSUR_EXPORT_PACKAGES.find((p) => p.id === pkgId);
    if (!pkg) return;

    setUploadingPackageId(pkgId);
    try {
      let targetFolder = driveFolder;
      if (!targetFolder) {
        targetFolder = await ensureDriveExportFolder(folderNameInput);
        setDriveFolder(targetFolder);
      }

      const overrideBlob = buildLiveOverrideBlob(pkg.id);
      const uploaded = await uploadExportPackageToDrive(
        pkg,
        targetFolder.id,
        overrideBlob
      );

      setUploadedFilesMap((prev) => ({
        ...prev,
        [pkg.id]: uploaded,
      }));
      setDriveSuccessBanner(
        isAr
          ? `تم رفع الملف "${pkg.fileName}" إلى مجلد Google Drive بنجاح!`
          : `Successfully uploaded "${pkg.fileName}" to your Google Drive folder!`
      );
    } catch (err: any) {
      if (err?.message === 'UNAUTHENTICATED') {
        setNeedsAuth(true);
        setDriveError(
          isAr
            ? 'انتهت جلسة الاتصال بـ Google Drive. يرجى تسجيل الدخول مرة أخرى.'
            : 'Google Drive session expired. Please sign in again.'
        );
      } else {
        setDriveError(
          isAr
            ? `حدث خطأ أثناء رفع الملف إلى Google Drive: ${err?.message || ''}`
            : `Failed to upload file to Google Drive: ${err?.message || ''}`
        );
      }
    } finally {
      setUploadingPackageId(null);
    }
  };

  const handleUploadAllPackagesToDrive = async () => {
    setDriveError(null);
    setDriveSuccessBanner(null);

    if (needsAuth) {
      const signedIn = await handleGoogleSignIn();
      if (!signedIn) return;
    }

    setUploadingPackageId('ALL');
    try {
      setBatchProgress({
        completed: 0,
        total: DUSSUR_EXPORT_PACKAGES.length,
        currentTitle: isAr
          ? 'جاري تجهيز المجلد في Google Drive...'
          : 'Creating folder in Google Drive...',
      });

      const targetFolder = await ensureDriveExportFolder(folderNameInput);
      setDriveFolder(targetFolder);

      const newUploaded: Partial<
        Record<DussurExportPackageId, UploadedDriveFileResult>
      > = { ...uploadedFilesMap };

      for (let i = 0; i < DUSSUR_EXPORT_PACKAGES.length; i++) {
        const pkg: DussurExportPackageDescriptor = DUSSUR_EXPORT_PACKAGES[i];
        setBatchProgress({
          completed: i,
          total: DUSSUR_EXPORT_PACKAGES.length,
          currentTitle: isAr
            ? `جاري رفع (${i + 1}/${DUSSUR_EXPORT_PACKAGES.length}): ${pkg.fileName}`
            : `Uploading (${i + 1}/${DUSSUR_EXPORT_PACKAGES.length}): ${pkg.fileName}`,
        });

        const overrideBlob = buildLiveOverrideBlob(pkg.id);
        const result = await uploadExportPackageToDrive(
          pkg,
          targetFolder.id,
          overrideBlob
        );
        newUploaded[pkg.id] = result;
        setUploadedFilesMap({ ...newUploaded });
      }

      setBatchProgress({
        completed: DUSSUR_EXPORT_PACKAGES.length,
        total: DUSSUR_EXPORT_PACKAGES.length,
        currentTitle: isAr
          ? 'اكتمل رفع جميع الملفات الـ 5 إلى Google Drive!'
          : 'All 5 packages uploaded to Google Drive!',
      });

      setDriveSuccessBanner(
        isAr
          ? `تم رفع جميع ملفات متجر دُسُر الـ 5 بنجاح إلى مجلد "${targetFolder.name}" في حسابك على Google Drive!`
          : `All 5 Dussur Store files were uploaded to folder "${targetFolder.name}" in your Google Drive!`
      );
    } catch (err: any) {
      if (err?.message === 'UNAUTHENTICATED') {
        setNeedsAuth(true);
        setDriveError(
          isAr
            ? 'يرجى تسجيل الدخول بحساب Google للمتابعة برفع الملفات.'
            : 'Please sign in with Google to upload files to Drive.'
        );
      } else {
        setDriveError(
          isAr
            ? `تعذر إكمال رفع الملفات إلى Google Drive: ${err?.message || ''}`
            : `Could not complete Google Drive upload: ${err?.message || ''}`
        );
      }
    } finally {
      setUploadingPackageId(null);
    }
  };

  const renderPackageDriveStatusAndAction = (
    pkgId: DussurExportPackageId,
    darkCard = false
  ) => {
    const uploaded = uploadedFilesMap[pkgId];
    const isBusy =
      uploadingPackageId === pkgId || uploadingPackageId === 'ALL';

    return (
      <div className="mt-2.5 space-y-2">
        <button
          type="button"
          disabled={isBusy}
          data-testid={`upload-drive-${pkgId}`}
          onClick={() => handleUploadSinglePackageToDrive(pkgId)}
          className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            darkCard
              ? 'bg-white/10 hover:bg-white/20 text-[#FAF9F5] border border-[#00838B]/50'
              : 'bg-[#FAF9F5] hover:bg-[#18181B] text-[#18181B] hover:text-[#FAF9F5] border border-[#00838B]'
          }`}
        >
          {uploadingPackageId === pkgId ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00838B]" />
          ) : (
            <CloudUpload className="w-3.5 h-3.5 text-[#00838B]" />
          )}
          <span>
            {uploadingPackageId === pkgId
              ? isAr
                ? 'جاري الرفع إلى Google Drive...'
                : 'Uploading to Google Drive...'
              : uploaded
                ? isAr
                  ? 'إعادة رفع تحديث إلى Google Drive'
                  : 'Re-upload to Google Drive'
                : isAr
                  ? 'رفع هذا الملف إلى Google Drive'
                  : 'Upload to Google Drive'}
          </span>
        </button>

        {uploaded && (
          <a
            href={uploaded.webViewLink}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`drive-link-${pkgId}`}
            className="w-full py-2 px-3 rounded-lg bg-[#14532D]/15 border border-[#15803D]/40 text-[#15803D] hover:bg-[#14532D]/25 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isAr
                ? 'تم الرفع! فتح الملف في Google Drive'
                : 'Uploaded! Open in Google Drive'}
            </span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={
        isAr
          ? 'مركز تحميل ورفع ملفات المشروع إلى Google Drive'
          : 'Project Download & Google Drive Upload Center'
      }
    >
      <div className="bg-[#FAF9F5] text-[#18181B] border-2 border-[#00838B] rounded-3xl max-w-5xl w-full overflow-hidden shadow-2xl my-auto">
        {/* Top Header */}
        <div className="bg-[#18181B] text-[#FAF9F5] px-6 sm:px-8 py-6 border-b border-[#00838B]/40 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#00838B] text-white text-xs font-mono-tabular font-bold mb-2">
              <HardDriveDownload className="w-3.5 h-3.5" />
              <span>DUSSUR GOOGLE DRIVE UPLOADER &amp; ZIP PACKAGES</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#FAF9F5]">
              {isAr
                ? 'مركز رفع الملفات إلى Google Drive وتحميل حزم المشروع (ZIP)'
                : 'Google Drive Cloud Uploader & Complete Project ZIP Downloads'}
            </h2>
            <p className="text-xs sm:text-sm text-[#D6CEBF] mt-1">
              {isAr
                ? 'ارفع جميع ملفات متجر دُسُر الـ 5 مباشرةً إلى مجلد مخصص في حسابك على Google Drive بنقرة واحدة، أو حمّلها مباشرة على جهازك.'
                : 'Upload all 5 Dussur Store packages directly into a dedicated folder in your Google Drive with one click, or download them locally.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق نافذة التحميل' : 'Close download modal'}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FAF9F5] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* =================================================================== */}
          {/* GOOGLE DRIVE ONE-CLICK CLOUD UPLOAD HUB                             */}
          {/* =================================================================== */}
          <div
            data-testid="google-drive-upload-hub"
            className="bg-white border-2 border-[#00838B] rounded-2xl p-6 shadow-md space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#EFECE6]">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-mono-tabular font-bold text-[#00838B]">
                  <CloudUpload className="w-4 h-4 text-[#00838B]" />
                  <span>GOOGLE DRIVE DIRECT CLOUD BACKUP</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#18181B]">
                  {isAr
                    ? 'رفع كافة ملفات الموقع والكتالوج مباشرة إلى حسابك في Google Drive'
                    : 'Upload All Project & Catalog Files Directly to Your Google Drive'}
                </h3>
                <p className="text-xs text-[#57534E]">
                  {isAr
                    ? 'يقوم التطبيق بإنشاء مجلد منظم في حسابك على Google Drive ورفع الـ 5 ملفات (الكود المصدري الكامل ZIP، نسخة الاستضافة dist.zip، الكتالوج التفاعلي HTML، جدول Excel CSV، وقاعدة البيانات JSON).'
                    : 'Automatically creates a dedicated folder in your Google Drive and uploads all 5 packages (Source ZIP, Production dist ZIP, Printable HTML Catalog, CSV, and JSON DB).'}
                </p>
              </div>

              {/* Auth Status / Official Sign in with Google Button */}
              <div className="shrink-0 flex flex-wrap items-center gap-3">
                {needsAuth ? (
                  <button
                    type="button"
                    data-testid="drive-google-signin-btn"
                    onClick={handleGoogleSignIn}
                    disabled={isSigningIn}
                    className="gsi-material-button inline-flex items-center justify-center gap-3 px-5 py-2.5 bg-white border border-[#747775] rounded-full text-sm font-medium text-[#1f1f1f] hover:bg-[#F8FAFD] hover:shadow-sm transition-all cursor-pointer"
                  >
                    <div className="gsi-material-button-state"></div>
                    <div className="gsi-material-button-content-wrapper flex items-center gap-3">
                      <div className="gsi-material-button-icon w-5 h-5">
                        <svg
                          version="1.1"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 48 48"
                          style={{ display: 'block' }}
                        >
                          <path
                            fill="#EA4335"
                            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                          ></path>
                          <path
                            fill="#4285F4"
                            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                          ></path>
                          <path
                            fill="#FBBC05"
                            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                          ></path>
                          <path
                            fill="#34A853"
                            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                          ></path>
                          <path fill="none" d="M0 0h48v48H0z"></path>
                        </svg>
                      </div>
                      <span className="gsi-material-button-contents">
                        {isSigningIn
                          ? isAr
                            ? 'جاري الاتصال بـ Google...'
                            : 'Connecting to Google...'
                          : 'Sign in with Google'}
                      </span>
                      <span style={{ display: 'none' }}>
                        Sign in with Google
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center gap-2.5 bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl px-3.5 py-2">
                    <div className="text-xs">
                      <span className="text-[#57534E] block">
                        {isAr ? 'متصل بحساب Google Drive:' : 'Connected Drive:'}
                      </span>
                      <span className="font-mono-tabular font-bold text-[#18181B]">
                        {user?.email || user?.displayName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D6CEBF] hover:text-[#991B1B] text-xs font-semibold flex items-center gap-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isAr ? 'خروج' : 'Sign Out'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Target Folder Name + 1-Click Upload All Button */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-6">
                <label
                  htmlFor="drive-export-folder-name"
                  className="block text-xs font-bold text-[#18181B] mb-1.5"
                >
                  {isAr
                    ? 'اسم المجلد الذي سيتم إنشاؤه في Google Drive:'
                    : 'Target Folder Name in Your Google Drive:'}
                </label>
                <input
                  id="drive-export-folder-name"
                  type="text"
                  value={folderNameInput}
                  onChange={(e) => setFolderNameInput(e.target.value)}
                  className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#18181B] focus:outline-none focus:border-[#00838B]"
                />
              </div>

              <div className="lg:col-span-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  data-testid="upload-all-to-drive-btn"
                  disabled={uploadingPackageId !== null}
                  onClick={handleUploadAllPackagesToDrive}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] disabled:opacity-60 font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-colors shadow-md cursor-pointer"
                >
                  {uploadingPackageId === 'ALL' ? (
                    <Loader2 className="w-4 h-4 text-[#00838B] animate-spin shrink-0" />
                  ) : (
                    <CloudUpload className="w-4 h-4 text-[#00838B] shrink-0" />
                  )}
                  <span>
                    {uploadingPackageId === 'ALL'
                      ? isAr
                        ? 'جاري رفع جميع الملفات الـ 5 إلى Google Drive...'
                        : 'Uploading All 5 Packages to Google Drive...'
                      : isAr
                        ? 'رفع جميع الملفات الـ 5 إلى Google Drive بنقرة واحدة'
                        : 'Upload All 5 Packages to Google Drive (1-Click)'}
                  </span>
                </button>

                {driveFolder && (
                  <a
                    href={driveFolder.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="open-drive-folder-link"
                    className="py-3 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shrink-0"
                  >
                    <FolderCheck className="w-4 h-4" />
                    <span>
                      {isAr ? 'فتح المجلد في Drive' : 'Open Drive Folder'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Batch Upload Progress Bar */}
            {batchProgress && (
              <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#18181B]">
                  <span>{batchProgress.currentTitle}</span>
                  <span className="font-mono-tabular text-[#00838B]">
                    {batchProgress.completed} / {batchProgress.total}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-[#E6E1D6] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#00838B] transition-all duration-300"
                    style={{
                      width: `${Math.round(
                        (batchProgress.completed / batchProgress.total) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Error or Success Alerts */}
            {driveError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#991B1B]/10 border border-[#991B1B]/30 text-[#991B1B] text-xs font-semibold"
              >
                {driveError}
              </div>
            )}

            {driveSuccessBanner && (
              <div
                role="status"
                className="p-4 rounded-xl bg-[#14532D]/10 border border-[#15803D]/40 text-[#15803D] text-xs font-bold flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{driveSuccessBanner}</span>
                </div>
                {driveFolder && (
                  <a
                    href={driveFolder.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline inline-flex items-center gap-1 font-bold"
                  >
                    <span>
                      {isAr
                        ? 'استعراض الملفات المرفوعة في Google Drive ←'
                        : 'View Uploaded Files in Google Drive →'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* =================================================================== */}
          {/* INDIVIDUAL PACKAGES: DIRECT DOWNLOAD OR UPLOAD TO DRIVE             */}
          {/* =================================================================== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Card 1: Full Source Code ZIP */}
            <div className="bg-[#18181B] text-[#FAF9F5] border-2 border-[#00838B] rounded-2xl p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-lg bg-[#00838B]/20 text-[#00838B] border border-[#00838B]/40 text-xs font-mono-tabular font-bold">
                    FULL SOURCE CODE · ZIP
                  </span>
                  <Code2 className="w-5 h-5 text-[#00838B]" />
                </div>

                <h3 className="text-lg font-bold text-[#FAF9F5] mb-2">
                  {isAr
                    ? '1. ملف المشروع الكامل (الكود المصدري الشامل)'
                    : '1. Complete Project Source Code (ZIP)'}
                </h3>

                <p className="text-xs text-[#D6CEBF] leading-relaxed mb-4">
                  {isAr
                    ? 'يحتوي على كامل ملفات الموقع (React + TypeScript + Tailwind + Express Server + لوحة التحكم + الـ 652 منتجاً وصورها + دليل التشغيل README).'
                    : 'Contains the entire React + TypeScript + Express codebase, all 652 products, admin dashboard, and setup guide.'}
                </p>

                <ul className="space-y-1.5 text-[11px] text-[#D6CEBF] mb-6 font-mono-tabular">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00838B] shrink-0" />
                    <span>dussur-store-full-project.zip</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00838B] shrink-0" />
                    <span>src/ + public/ + server.ts + package.json</span>
                  </li>
                </ul>
              </div>

              <div>
                <a
                  href="/api/download/project-zip"
                  download="dussur-store-full-project.zip"
                  data-testid="download-full-project-zip"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {isAr
                      ? 'تحميل ملف المشروع الكامل (ZIP)'
                      : 'Download Full Project (ZIP)'}
                  </span>
                </a>
                {renderPackageDriveStatusAndAction('project-zip', true)}
              </div>
            </div>

            {/* Card 2: Production Dist Build ZIP */}
            <div className="bg-white border-2 border-[#E6E1D6] hover:border-[#00838B] rounded-2xl p-6 flex flex-col justify-between transition-colors shadow-xs">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-lg bg-[#18181B] text-[#00838B] text-xs font-mono-tabular font-bold">
                    PRODUCTION BUILD · DIST ZIP
                  </span>
                  <Server className="w-5 h-5 text-[#00838B]" />
                </div>

                <h3 className="text-lg font-bold text-[#18181B] mb-2">
                  {isAr
                    ? '2. نسخة الاستضافة الجاهزة للرفع المباشر (dist)'
                    : '2. Ready-to-Host Production Build (dist ZIP)'}
                </h3>

                <p className="text-xs text-[#57534E] leading-relaxed mb-4">
                  {isAr
                    ? 'النسخة المبنية النهائية (Production Build) الجاهزة للرفع الفوري على أي استضافة ويب (cPanel, Hostinger, Vercel, Netlify, Cloud Run).'
                    : 'Compiled production assets ready to upload directly to any web host (cPanel, Hostinger, Netlify, Vercel).'}
                </p>

                <ul className="space-y-1.5 text-[11px] text-[#57534E] mb-6 font-mono-tabular">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00838B] shrink-0" />
                    <span>dussur-store-production-dist.zip</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#00838B] shrink-0" />
                    <span>
                      index.html + compiled assets + standalone catalog
                    </span>
                  </li>
                </ul>
              </div>

              <div>
                <a
                  href="/api/download/dist-zip"
                  download="dussur-store-production-dist.zip"
                  data-testid="download-dist-zip"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Archive className="w-4 h-4 text-[#00838B]" />
                  <span>
                    {isAr
                      ? 'تحميل نسخة الاستضافة الجاهزة (dist.zip)'
                      : 'Download Production Build (dist.zip)'}
                  </span>
                </a>
                {renderPackageDriveStatusAndAction('dist-zip', false)}
              </div>
            </div>
          </div>

          {/* Secondary Row: Standalone Printable Catalog HTML, Excel CSV, Full JSON Backup */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 3: Standalone Printable HTML Catalog */}
            <div className="bg-white border border-[#E6E1D6] hover:border-[#00838B] rounded-2xl p-5 flex flex-col justify-between transition-colors">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono-tabular font-bold text-[#00838B]">
                    OFFLINE / PRINTABLE HTML
                  </span>
                  <FileText className="w-4 h-4 text-[#00838B]" />
                </div>
                <h4 className="text-sm font-bold text-[#18181B] mb-1.5">
                  {isAr
                    ? '3. الكتالوج الهندسي التفاعلي للطباعة (HTML/PDF)'
                    : '3. Printable Interactive Catalog (HTML)'}
                </h4>
                <p className="text-xs text-[#57534E] leading-relaxed mb-4">
                  {isAr
                    ? `ملف كتالوج مستقل يعمل على أي جهاز أو هاتف مع خاصية البحث والطباعة المباشرة لـ ${products.length} معدة.`
                    : `Self-contained catalog file with search & print-to-PDF for all ${products.length} tools.`}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href="/api/download/catalog-html"
                  download="dussur-luxury-catalog-2026.html"
                  data-testid="download-catalog-html"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {isAr
                      ? 'تحميل الكتالوج (HTML)'
                      : 'Download Catalog (HTML)'}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleDownloadLiveHtmlCatalog}
                  className="w-full py-2 px-3 rounded-lg bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#18181B] text-[11px] font-semibold text-[#18181B] transition-colors"
                >
                  {isAr
                    ? 'توليد فوري مع التعديلات الحالية'
                    : 'Generate with Current Local Edits'}
                </button>
                {renderPackageDriveStatusAndAction('catalog-html', false)}
              </div>
            </div>

            {/* Card 4: Excel / CSV Catalog */}
            <div className="bg-white border border-[#E6E1D6] hover:border-[#00838B] rounded-2xl p-5 flex flex-col justify-between transition-colors">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono-tabular font-bold text-[#00838B]">
                    EXCEL / CSV SPREADSHEET
                  </span>
                  <FileSpreadsheet className="w-4 h-4 text-[#00838B]" />
                </div>
                <h4 className="text-sm font-bold text-[#18181B] mb-1.5">
                  {isAr
                    ? '4. جدول المنتجات والأسعار (Excel CSV)'
                    : '4. Products & Pricing Table (CSV)'}
                </h4>
                <p className="text-xs text-[#57534E] leading-relaxed mb-4">
                  {isAr
                    ? 'جدول متوافق مع برنامج Excel باللغة العربية والإنجليزية يضم الأكواد والأسعار والمواصفات.'
                    : 'Excel-ready UTF-8 spreadsheet of all model codes, prices, and specifications.'}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href="/api/download/catalog-csv"
                  download="dussur-products-catalog.csv"
                  data-testid="download-catalog-csv"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#00838B]" />
                  <span>
                    {isAr ? 'تحميل ملف الإكسل (CSV)' : 'Download Excel (CSV)'}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleDownloadLiveCsv}
                  className="w-full py-2 px-3 rounded-lg bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#18181B] text-[11px] font-semibold text-[#18181B] transition-colors"
                >
                  {isAr
                    ? 'تصدير الجدول من المتصفح'
                    : 'Export Current Table from Browser'}
                </button>
                {renderPackageDriveStatusAndAction('catalog-csv', false)}
              </div>
            </div>

            {/* Card 5: Full JSON Database */}
            <div className="bg-white border border-[#E6E1D6] hover:border-[#00838B] rounded-2xl p-5 flex flex-col justify-between transition-colors">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono-tabular font-bold text-[#00838B]">
                    FULL DATABASE · JSON
                  </span>
                  <Database className="w-4 h-4 text-[#00838B]" />
                </div>
                <h4 className="text-sm font-bold text-[#18181B] mb-1.5">
                  {isAr
                    ? '5. قاعدة البيانات الشاملة (JSON Backup)'
                    : '5. Complete Database Backup (JSON)'}
                </h4>
                <p className="text-xs text-[#57534E] leading-relaxed mb-4">
                  {isAr
                    ? 'نسخة احتياطية شاملة لكافة المنتجات والفروع والعروض وروابط صور Google Drive.'
                    : 'Complete structured JSON backup of all products, branches, offers, and Drive image URLs.'}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href="/api/download/database-json"
                  download="dussur-full-database.json"
                  data-testid="download-database-json"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#00838B]" />
                  <span>
                    {isAr ? 'تحميل قاعدة البيانات (JSON)' : 'Download JSON DB'}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleDownloadLiveJson}
                  className="w-full py-2 px-3 rounded-lg bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#18181B] text-[11px] font-semibold text-[#18181B] transition-colors"
                >
                  {isAr
                    ? 'حفظ النسخة الحالية من المتصفح'
                    : 'Save Current State from Browser'}
                </button>
                {renderPackageDriveStatusAndAction('database-json', false)}
              </div>
            </div>
          </div>

          {/* Quick Instructions Box */}
          <div className="bg-white border border-[#E6E1D6] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#18181B]">
                <Sparkles className="w-4 h-4 text-[#00838B]" />
                <span>
                  {isAr
                    ? 'طريقة تشغيل المشروع بعد التحميل أو الحفظ في Google Drive:'
                    : 'How to run the project locally or on your server:'}
                </span>
              </div>
              <p className="text-xs text-[#57534E] font-mono-tabular">
                unzip dussur-store-full-project.zip &amp;&amp; npm install
                &amp;&amp; npm run dev
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-xs font-bold transition-colors shrink-0"
            >
              {isAr ? 'إغلاق النافذة' : 'Done'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

