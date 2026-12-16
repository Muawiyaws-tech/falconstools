import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  buildDriveFileViewUrl,
  buildDriveFolderViewUrl,
  buildDriveMultipartMetadataPart,
  DUSSUR_DRIVE_DEFAULT_FOLDER_NAME,
  DussurExportPackageDescriptor,
} from '../utils/catalogLogic';

export const SCOPES = [
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.file',
];

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

// Flag to indicate if we are in the middle of a sign-in flow.
let isSigningIn = false;
// Cache the access token strictly in memory (never in localStorage/sessionStorage).
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{
  user: User;
  accessToken: string;
} | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

export interface DriveImageFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
  webContentLink?: string;
}

export async function listDriveImageFiles(
  searchQuery = ''
): Promise<DriveImageFile[]> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('UNAUTHENTICATED');
  }

  const sanitized = searchQuery.replace(/'/g, "\\'").trim();
  const qParts = ["mimeType contains 'image/'", 'trashed = false'];
  if (sanitized) {
    qParts.push(`name contains '${sanitized}'`);
  }

  const params = new URLSearchParams({
    q: qParts.join(' and '),
    pageSize: '24',
    fields:
      'files(id, name, mimeType, thumbnailLink, webViewLink, webContentLink)',
    orderBy: 'modifiedTime desc',
  });

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (res.status === 401 || res.status === 403) {
    cachedAccessToken = null;
    throw new Error('UNAUTHENTICATED');
  }

  if (!res.ok) {
    throw new Error(`Drive API error: ${res.status}`);
  }

  const data = await res.json();
  return Array.isArray(data.files) ? data.files : [];
}

/**
 * Downloads an authenticated Drive image file as a base64 data URL so it can
 * be displayed reliably on product cards and analyzed by Gemini Vision.
 */
export async function fetchDriveImageAsDataUrl(
  fileId: string,
  mimeType = 'image/jpeg'
): Promise<string> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('UNAUTHENTICATED');
  }

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      fileId
    )}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch Drive image media (${res.status})`);
  }

  const blob = await res.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode Drive image'));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(
      blob.type ? blob : new Blob([blob], { type: mimeType })
    );
  });
}

export interface DriveFolderInfo {
  id: string;
  name: string;
  webViewLink: string;
}

export interface UploadedDriveFileResult {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  webViewLink: string;
  webContentLink?: string;
}

/**
 * Finds or creates a dedicated Google Drive folder for Dussur Store exports.
 */
export async function ensureDriveExportFolder(
  folderName: string = DUSSUR_DRIVE_DEFAULT_FOLDER_NAME
): Promise<DriveFolderInfo> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('UNAUTHENTICATED');
  }

  const cleanName = folderName.trim() || DUSSUR_DRIVE_DEFAULT_FOLDER_NAME;
  const escapedName = cleanName.replace(/'/g, "\\'");

  // Check if folder already exists in the user's Drive
  const searchParams = new URLSearchParams({
    q: `mimeType = 'application/vnd.google-apps.folder' and name = '${escapedName}' and trashed = false`,
    pageSize: '1',
    fields: 'files(id, name, webViewLink)',
  });

  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?${searchParams.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (searchRes.status === 401 || searchRes.status === 403) {
    cachedAccessToken = null;
    throw new Error('UNAUTHENTICATED');
  }

  if (searchRes.ok) {
    const searchData = await searchRes.json();
    if (Array.isArray(searchData.files) && searchData.files.length > 0) {
      const existing = searchData.files[0];
      return {
        id: existing.id,
        name: existing.name,
        webViewLink:
          existing.webViewLink || buildDriveFolderViewUrl(existing.id),
      };
    }
  }

  // Create new folder
  const createRes = await fetch(
    'https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json; charset=UTF-8',
      },
      body: JSON.stringify({
        name: cleanName,
        mimeType: 'application/vnd.google-apps.folder',
        description:
          'Dussur Store — ملفات متجر دُسُر للمعدات الهندسية والصناعية (الكود المصدري، نسخة الاستضافة، والكتالوج الهندسي)',
      }),
    }
  );

  if (createRes.status === 401 || createRes.status === 403) {
    cachedAccessToken = null;
    throw new Error('UNAUTHENTICATED');
  }

  if (!createRes.ok) {
    throw new Error(`Failed to create Google Drive folder (${createRes.status})`);
  }

  const created = await createRes.json();
  return {
    id: created.id,
    name: created.name || cleanName,
    webViewLink: created.webViewLink || buildDriveFolderViewUrl(created.id),
  };
}

/**
 * Uploads any Blob (ZIP, HTML, CSV, JSON) to the user's Google Drive using
 * Google Drive v3 multipart upload.
 */
export async function uploadBlobToGoogleDrive(params: {
  fileName: string;
  mimeType: string;
  blob: Blob;
  parentFolderId?: string;
  description?: string;
}): Promise<UploadedDriveFileResult> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('UNAUTHENTICATED');
  }

  const metadata = buildDriveMultipartMetadataPart(
    params.fileName,
    params.mimeType,
    params.parentFolderId,
    params.description
  );

  const boundary = '-------dussurStoreDriveBoundary2026';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadataHeader =
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata);
  const mediaHeader = `\r\n--${boundary}\r\nContent-Type: ${params.mimeType}\r\n\r\n`;

  const multipartBody = new Blob(
    [delimiter, metadataHeader, mediaHeader, params.blob, closeDelimiter],
    {
      type: `multipart/related; boundary=${boundary}`,
    }
  );

  const uploadRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,webViewLink,webContentLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );

  if (uploadRes.status === 401 || uploadRes.status === 403) {
    cachedAccessToken = null;
    throw new Error('UNAUTHENTICATED');
  }

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => '');
    throw new Error(
      `Drive upload failed (${uploadRes.status}): ${errText.slice(0, 180)}`
    );
  }

  const uploaded = await uploadRes.json();
  return {
    id: uploaded.id,
    name: uploaded.name || params.fileName,
    mimeType: uploaded.mimeType || params.mimeType,
    size: uploaded.size,
    webViewLink: uploaded.webViewLink || buildDriveFileViewUrl(uploaded.id),
    webContentLink: uploaded.webContentLink,
  };
}

/**
 * Fetches one of the 5 Dussur Store export packages from the server (or custom blob)
 * and uploads it directly into the user's Google Drive folder.
 */
export async function uploadExportPackageToDrive(
  pkg: DussurExportPackageDescriptor,
  parentFolderId?: string,
  overrideBlob?: Blob
): Promise<UploadedDriveFileResult> {
  let fileBlob = overrideBlob;
  if (!fileBlob) {
    const response = await fetch(pkg.downloadEndpoint);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch local package ${pkg.fileName} (${response.status})`
      );
    }
    const rawBlob = await response.blob();
    fileBlob = new Blob([rawBlob], { type: pkg.mimeType });
  }

  return uploadBlobToGoogleDrive({
    fileName: pkg.fileName,
    mimeType: pkg.mimeType,
    blob: fileBlob,
    parentFolderId,
    description: `${pkg.titleAr} — ${pkg.descriptionAr}`,
  });
}

