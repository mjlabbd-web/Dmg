import React, { useState } from 'react';
import { Download, ShieldCheck, Copy, Check, Link2 } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { getPublicDownloadUrl } from './AppDownloadPage';

interface PWAInstallButtonProps {
  onOpenDownloadPage: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ onOpenDownloadPage }) => {
  const { isInstallable, install } = usePWAInstall();
  const [copiedLink, setCopiedLink] = useState(false);

  const downloadUrl = getPublicDownloadUrl();

  const handleInstallClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    onOpenDownloadPage();
  };

  const copyAppLink = () => {
    navigator.clipboard?.writeText(downloadUrl).catch(() => undefined);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  return (
    <div className="pt-2 pb-4 flex flex-col items-center justify-center text-center">
      <div className="w-full max-w-[330px] bg-white rounded-[24px] px-5 py-5 shadow-[0_6px_24px_rgba(15,23,42,0.06)] border border-slate-100 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={handleInstallClick}
          className="flex flex-col items-center gap-2.5 cursor-pointer group"
        >
          <div className="relative">
            <img
              src="/pwa-192x192.png"
              alt="DMG MORI App Icon"
              className="w-16 h-16 rounded-2xl shadow-md object-cover border border-slate-100 group-hover:scale-105 transition-transform"
            />
            <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#00AA13] text-white flex items-center justify-center shadow-md ring-2 ring-white">
              <Download className="w-3.5 h-3.5" />
            </span>
          </div>

          <span className="inline-flex items-center justify-center gap-1.5 px-5 h-10 rounded-full bg-[#163375] group-hover:bg-[#102658] text-white text-[13.5px] font-bold shadow-sm transition-colors">
            <Download className="w-4 h-4 shrink-0" />
            <span>DMG MORI অ্যাপ ডাউনলোড করুন</span>
          </span>
        </button>

        <p className="text-[11px] text-slate-500 inline-flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00AA13] shrink-0" />
          <span>নিরাপদ অ্যাপ · কোনো ওয়ার্নিং ছাড়াই ইনস্টল হবে</span>
        </p>

        {/* Publicly Visible App Download Link */}
        <div className="w-full rounded-xl bg-[#f4f6f9] border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2 text-left">
          <button
            type="button"
            onClick={onOpenDownloadPage}
            className="flex items-center gap-1.5 min-w-0 cursor-pointer text-left"
          >
            <Link2 className="w-3.5 h-3.5 text-[#163375] shrink-0" />
            <span className="text-[11px] font-semibold text-[#163375] underline underline-offset-2 truncate">
              {downloadUrl}
            </span>
          </button>
          <button
            type="button"
            onClick={copyAppLink}
            className="px-2.5 py-1 rounded-lg bg-[#163375] hover:bg-[#102658] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-3 h-3" />
                <span>কপিড</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>কপি</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg">
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>অফলাইন মোড — সংরক্ষিত ডেটা দেখানো হচ্ছে</span>
    </div>
  );
};
