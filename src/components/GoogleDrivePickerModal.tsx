import React, { useEffect, useState } from 'react';
import {
  Check,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { Language, Product } from '../types/catalog';
import {
  DriveImageFile,
  fetchDriveImageAsDataUrl,
  googleSignIn,
  initAuth,
  listDriveImageFiles,
  logout,
} from '../services/googleDriveAuth';
import { convertDriveLinkToImageUrl } from '../utils/catalogLogic';

interface GoogleDrivePickerModalProps {
  isOpen: boolean;
  lang: Language;
  products: Product[];
  targetProductId?: string | null;
  onAssignImageToProduct: (
    productId: string,
    imageUrl: string,
    driveFileId?: string
  ) => void;
  onCreateProductWithDriveImage: (
    imageUrl: string,
    fileName: string,
    driveFileId?: string
  ) => void;
  onClose: () => void;
}

export const GoogleDrivePickerModal: React.FC<GoogleDrivePickerModalProps> = ({
  isOpen,
  lang,
  products,
  targetProductId,
  onAssignImageToProduct,
  onCreateProductWithDriveImage,
  onClose,
}) => {
  const isAr = lang === 'ar';
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [driveFiles, setDriveFiles] = useState<DriveImageFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedProdId, setSelectedProdId] = useState<string>(
    targetProductId || (products[0]?.id ?? '')
  );
  const [directDriveUrlInput, setDirectDriveUrlInput] = useState('');
  const [processingFileId, setProcessingFileId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (targetProductId) {
      setSelectedProdId(targetProductId);
    }
  }, [targetProductId]);

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
        loadDriveImages('');
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  if (!isOpen) return null;

  const loadDriveImages = async (query = searchQuery) => {
    setIsLoadingFiles(true);
    setErrorMsg(null);
    try {
      const files = await listDriveImageFiles(query);
      setDriveFiles(files);
    } catch (err: any) {
      if (err?.message === 'UNAUTHENTICATED') {
        setNeedsAuth(true);
      } else {
        setErrorMsg(
          isAr
            ? 'تعذر جلب الصور من Google Drive. يرجى التحقق من الصلاحيات أو المحاولة مجدداً.'
            : 'Could not load images from Google Drive. Please try again.'
        );
      }
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        await loadDriveImages('');
      }
    } catch (err: any) {
      setErrorMsg(
        isAr
          ? 'لم يكتمل تسجيل الدخول عبر Google. يمكنك المحاولة مجدداً أو لصق رابط الصورة من Drive مباشرة أدناه.'
          : 'Google Sign-In was cancelled or failed. You can retry or paste a direct Drive image link below.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setDriveFiles([]);
  };

  const handleUseDriveFileForProduct = async (file: DriveImageFile) => {
    if (!selectedProdId) return;
    setProcessingFileId(file.id);
    try {
      let finalUrl = `https://lh3.googleusercontent.com/d/${file.id}=w1000`;
      try {
        finalUrl = await fetchDriveImageAsDataUrl(file.id, file.mimeType);
      } catch {
        // Fallback to high-res Googleusercontent link or thumbnail
        if (file.thumbnailLink) {
          finalUrl = file.thumbnailLink.replace(/=s\d+/, '=s1000');
        }
      }
      onAssignImageToProduct(selectedProdId, finalUrl, file.id);
      const targetProd = products.find((p) => p.id === selectedProdId);
      setStatusNote(
        isAr
          ? `تم ربط الصورة "${file.name}" بالمنتج "${targetProd?.nameAr || ''}" بنجاح!`
          : `Assigned "${file.name}" to "${targetProd?.nameEn || ''}"!`
      );
      setTimeout(() => setStatusNote(null), 3500);
    } finally {
      setProcessingFileId(null);
    }
  };

  const handleCreateNewProductFromDriveFile = async (file: DriveImageFile) => {
    setProcessingFileId(file.id);
    try {
      let finalUrl = `https://lh3.googleusercontent.com/d/${file.id}=w1000`;
      try {
        finalUrl = await fetchDriveImageAsDataUrl(file.id, file.mimeType);
      } catch {
        if (file.thumbnailLink) {
          finalUrl = file.thumbnailLink.replace(/=s\d+/, '=s1000');
        }
      }
      onCreateProductWithDriveImage(finalUrl, file.name, file.id);
    } finally {
      setProcessingFileId(null);
    }
  };

  const handleApplyDirectDriveLink = () => {
    if (!directDriveUrlInput.trim() || !selectedProdId) return;
    const convertedUrl = convertDriveLinkToImageUrl(directDriveUrlInput);
    onAssignImageToProduct(selectedProdId, convertedUrl);
    setDirectDriveUrlInput('');
    setStatusNote(
      isAr
        ? 'تم تطبيق رابط صورة Google Drive على المنتج المحدد بنجاح!'
        : 'Applied Google Drive image link to the selected product!'
    );
    setTimeout(() => setStatusNote(null), 3500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#18181B]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={
        isAr
          ? 'مكتبة صور المنتجات من Google Drive'
          : 'Google Drive Product Photos Library'
      }
    >
      <div className="bg-[#FAF9F5] border border-[#E6E1D6] rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Top Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E6E1D6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-5 h-5 text-[#00838B]" />
            <div>
              <h2 className="text-base font-bold text-[#18181B]">
                {isAr
                  ? 'استيراد وربط صور المنتجات من Google Drive'
                  : 'Google Drive Product Photos Importer'}
              </h2>
              <p className="text-xs text-[#78716C]">
                {isAr
                  ? 'تصفح صور المعدات المخزنة في حسابك على Google Drive أو الصق رابط صورة مباشر'
                  : 'Browse product photos directly from your Google Drive or paste a shared Drive link'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق نافذة Google Drive' : 'Close Drive modal'}
            className="p-2 rounded-lg text-[#57534E] hover:text-[#18181B] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {statusNote && (
            <div className="p-3.5 rounded-xl bg-[#18181B] text-[#FAF9F5] border border-[#00838B] text-xs font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-[#00838B] shrink-0" />
              <span>{statusNote}</span>
            </div>
          )}

          {/* Target Product Selector + Direct Link Importer */}
          <div className="bg-white border border-[#E6E1D6] rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-5">
              <label
                htmlFor="drive-target-product"
                className="block text-xs font-semibold text-[#18181B] mb-1.5"
              >
                {isAr
                  ? 'اختر المنتج المراد تحديث صورته:'
                  : 'Select Target Product to Assign Photo:'}
              </label>
              <select
                id="drive-target-product"
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg px-3 py-2 text-xs font-semibold text-[#18181B] focus:outline-none focus:border-[#00838B]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.brand} · {p.modelCode}] {isAr ? p.nameAr : p.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-7">
              <label
                htmlFor="drive-direct-link"
                className="block text-xs font-semibold text-[#18181B] mb-1.5"
              >
                {isAr
                  ? 'أو الصق رابط مشاركة صورة من Google Drive مباشرة:'
                  : 'Or Paste a Shared Google Drive Image Link / File ID:'}
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Link2 className="w-4 h-4 text-[#78716C] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    id="drive-direct-link"
                    type="text"
                    value={directDriveUrlInput}
                    onChange={(e) => setDirectDriveUrlInput(e.target.value)}
                    placeholder="https://drive.google.com/file/d/.../view"
                    className="w-full bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg ps-9 pe-3 py-2 text-xs font-mono-tabular text-[#18181B] focus:outline-none focus:border-[#00838B]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyDirectDriveLink}
                  className="px-4 py-2 rounded-lg bg-[#00838B] text-white hover:bg-[#006B72] text-xs font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  {isAr ? 'تطبيق الرابط' : 'Apply Link'}
                </button>
              </div>
            </div>
          </div>

          {/* Authenticated Google Drive Browser Section */}
          <div className="bg-white border border-[#E6E1D6] rounded-xl p-6">
            {needsAuth ? (
              <div className="text-center py-8 max-w-md mx-auto">
                <FolderOpen className="w-10 h-10 text-[#00838B] mx-auto mb-3" />
                <h3 className="text-base font-bold text-[#18181B] mb-2">
                  {isAr
                    ? 'تصفح صور المنتجات مباشرة من حساب Google Drive'
                    : 'Browse Product Photos from Your Google Drive'}
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed mb-6">
                  {isAr
                    ? 'سجّل الدخول بحساب Google لاستعراض جميع صور المعدات والكتالوجات المحفوظة في Google Drive وربطها بالمنتجات أو تحليلها بالذكاء الاصطناعي بضغطة واحدة.'
                    : 'Sign in with Google to browse all tool photos stored in your Google Drive and assign them to catalog products in one click.'}
                </p>

                {errorMsg && (
                  <p className="text-xs text-[#991B1B] bg-[#991B1B]/10 rounded-lg p-3 mb-4">
                    {errorMsg}
                  </p>
                )}

                {/* Official Sign in with Google Button per Workspace Skill */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoggingIn}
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
                      {isLoggingIn
                        ? isAr
                          ? 'جاري الاتصال بـ Google Drive...'
                          : 'Connecting to Google Drive...'
                        : 'Sign in with Google'}
                    </span>
                    <span style={{ display: 'none' }}>Sign in with Google</span>
                  </div>
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Connected User Bar & Search */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F3F1EC]">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="font-semibold text-[#18181B]">
                      {isAr ? 'متصل بحساب Google Drive:' : 'Connected to Drive:'}
                    </span>
                    <span className="font-mono-tabular text-[#00838B]">
                      {user?.email || user?.displayName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#78716C] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') loadDriveImages(searchQuery);
                        }}
                        placeholder={
                          isAr
                            ? 'ابحث في صور الدرايف...'
                            : 'Search Drive photos...'
                        }
                        className="bg-[#FAF9F5] border border-[#D6CEBF] rounded-lg ps-8 pe-3 py-1.5 text-xs text-[#18181B] focus:outline-none focus:border-[#00838B]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => loadDriveImages(searchQuery)}
                      className="p-2 rounded-lg bg-[#FAF9F5] border border-[#D6CEBF] hover:border-[#18181B] text-[#18181B]"
                      aria-label={isAr ? 'تحديث الصور' : 'Refresh Drive photos'}
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${
                          isLoadingFiles ? 'animate-spin' : ''
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF9F5] border border-[#D6CEBF] hover:text-[#991B1B] text-xs font-medium flex items-center gap-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{isAr ? 'خروج' : 'Sign Out'}</span>
                    </button>
                  </div>
                </div>

                {/* Files Grid */}
                {isLoadingFiles ? (
                  <div className="py-12 text-center">
                    <Loader2 className="w-7 h-7 text-[#00838B] animate-spin mx-auto mb-2" />
                    <p className="text-xs text-[#78716C]">
                      {isAr
                        ? 'جاري جلب صور المنتجات من Google Drive...'
                        : 'Loading product photos from Google Drive...'}
                    </p>
                  </div>
                ) : driveFiles.length === 0 ? (
                  <div className="py-12 text-center">
                    <ImageIcon className="w-8 h-8 text-[#00838B] mx-auto mb-2 opacity-75" />
                    <p className="text-sm font-semibold text-[#18181B]">
                      {isAr
                        ? 'لم يتم العثور على صور مطابقة في Google Drive'
                        : 'No matching images found in your Google Drive'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {driveFiles.map((file) => {
                      const isBusy = processingFileId === file.id;
                      return (
                        <div
                          key={file.id}
                          className="border border-[#E6E1D6] rounded-xl overflow-hidden bg-[#FAF9F5] flex flex-col justify-between"
                        >
                          <div className="h-36 bg-white flex items-center justify-center overflow-hidden border-b border-[#EFECE6]">
                            {file.thumbnailLink ? (
                              <img
                                src={file.thumbnailLink.replace(
                                  /=s\d+/,
                                  '=s500'
                                )}
                                alt={file.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain p-2"
                              />
                            ) : (
                              <ImageIcon className="w-8 h-8 text-[#00838B]" />
                            )}
                          </div>

                          <div className="p-3 space-y-2">
                            <p
                              className="text-xs font-semibold text-[#18181B] truncate"
                              title={file.name}
                            >
                              {file.name}
                            </p>

                            <div className="space-y-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUseDriveFileForProduct(file)
                                }
                                className="w-full py-1.5 px-2.5 rounded-lg bg-[#00838B] text-white hover:bg-[#006B72] text-[11px] font-bold transition-colors flex items-center justify-center gap-1"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Check className="w-3 h-3" />
                                )}
                                <span>
                                  {isAr
                                    ? 'تعيين للمنتج المحدد'
                                    : 'Assign to Product'}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleCreateNewProductFromDriveFile(file)
                                }
                                className="w-full py-1.5 px-2.5 rounded-lg bg-[#18181B] text-[#FAF9F5] hover:bg-[#27272A] text-[11px] font-semibold transition-colors flex items-center justify-center gap-1"
                              >
                                <Sparkles className="w-3 h-3 text-[#00838B]" />
                                <span>
                                  {isAr
                                    ? 'تحليل وإنشاء منتج جديد'
                                    : 'AI Extract New Product'}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
