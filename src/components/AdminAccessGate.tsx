import React, { useEffect, useState } from 'react';
import { CloudOff, Loader2, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { CloudStatus, subscribeCloudStatus } from '../services/cloudStore';
import { googleSignIn, logout } from '../services/googleDriveAuth';

interface AdminAccessGateProps {
  isAr: boolean;
  children: React.ReactNode;
}

/**
 * Shows the admin only to signed-in accounts listed in the Firestore `admins`
 * collection. The security rules enforce this on the server; this gate only
 * decides what the screen shows.
 */
export const AdminAccessGate: React.FC<AdminAccessGateProps> = ({ isAr, children }) => {
  const [status, setStatus] = useState<CloudStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => subscribeCloudStatus(setStatus), []);

  const handleSignIn = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await googleSignIn();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : isAr ? 'تعذّر تسجيل الدخول' : 'Sign-in failed'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await logout();
    } finally {
      setBusy(false);
    }
  };

  const shell = (content: React.ReactNode) => (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white border border-[#E6E1D6] rounded-2xl p-8 shadow-sm text-center space-y-5">
        {content}
      </div>
    </div>
  );

  if (!status || status.adminStatus === 'loading') {
    return shell(
      <>
        <Loader2 className="w-7 h-7 mx-auto text-[#00838B] animate-spin" />
        <p className="text-sm text-[#78716C]">
          {isAr ? 'جارٍ التحقق من صلاحيات المشرف…' : 'Checking admin access…'}
        </p>
      </>
    );
  }

  if (status.adminStatus === 'admin') {
    return (
      <>
        <div className="max-w-6xl mx-auto px-4 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-2 text-[#00838B] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            {isAr ? 'مسجّل كمشرف · الحفظ السحابي مفعّل' : 'Signed in as admin · cloud saving on'}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={busy}
            className="inline-flex items-center gap-1.5 text-[#78716C] hover:text-[#18181B]"
          >
            <LogOut className="w-3.5 h-3.5" />
            {isAr ? 'تسجيل الخروج' : 'Sign out'}
          </button>
        </div>
        {status.error && (
          <div className="max-w-6xl mx-auto px-4 pt-3">
            <div className="rounded-xl border border-[#E8B4B4] bg-[#FDF2F2] text-[#9B1C1C] px-4 py-3 text-xs">
              {status.error}
            </div>
          </div>
        )}
        {children}
      </>
    );
  }

  if (status.adminStatus === 'not-admin') {
    return shell(
      <>
        <CloudOff className="w-8 h-8 mx-auto text-[#9B1C1C]" />
        <h2 className="text-lg font-bold text-[#18181B]">
          {isAr ? 'هذا الحساب ليس مشرفاً' : 'This account is not an admin'}
        </h2>
        <p className="text-sm text-[#78716C] leading-relaxed">
          {isAr
            ? 'انسخ رقم الحساب (UID) التالي وأضفه في Firestore داخل المجموعة admins كمستند باسم الرقم، مع الحقل active = true.'
            : 'Copy the UID below and add it in Firestore as a document named after it in the admins collection, with the field active = true.'}
        </p>
        {status.uid && (
          <code
            dir="ltr"
            className="block break-all rounded-lg bg-[#FAF9F5] border border-[#E6E1D6] px-3 py-2 text-xs text-[#18181B] select-all"
          >
            {status.uid}
          </code>
        )}
        {status.error && <p className="text-xs text-[#9B1C1C]">{status.error}</p>}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={busy}
          className="text-sm text-[#00838B] font-semibold"
        >
          {isAr ? 'تسجيل الخروج' : 'Sign out'}
        </button>
      </>
    );
  }

  return shell(
    <>
      <ShieldCheck className="w-8 h-8 mx-auto text-[#00838B]" />
      <h2 className="text-lg font-bold text-[#18181B]">
        {isAr ? 'دخول المشرف' : 'Admin sign-in'}
      </h2>
      <p className="text-sm text-[#78716C] leading-relaxed">
        {isAr
          ? 'سجّل الدخول بحساب Google المعتمد لإدارة الموقع.'
          : 'Sign in with the Google account approved for managing the store.'}
      </p>
      <button
        type="button"
        onClick={handleSignIn}
        disabled={busy}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#00838B] hover:bg-[#006C73] text-white font-semibold py-3 disabled:opacity-60"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
        {isAr ? 'تسجيل الدخول بحساب Google' : 'Sign in with Google'}
      </button>
      {message && <p className="text-xs text-[#9B1C1C]">{message}</p>}
    </>
  );
};
