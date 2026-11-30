import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Smartphone,
  Share,
  ExternalLink,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AppDownloadPageProps {
  onBack: () => void;
}

export const PUBLIC_APP_URL =
  'https://ais-pre-amxicg5hqf4cplgfkbt3ez-1024008967399.asia-east1.run.app';

export function getPublicDownloadUrl(): string {
  if (
    typeof window !== 'undefined' &&
    window.location.origin &&
    !window.location.hostname.includes('ais-dev-')
  ) {
    return `${window.location.origin}/download`;
  }
  return `${PUBLIC_APP_URL}/download`;
}

export const AppDownloadPage: React.FC<AppDownloadPageProps> = ({ onBack }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const downloadUrl = getPublicDownloadUrl();
  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleInstallAction = async () => {
    setStatusMsg('');
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setStatusMsg('DMG MORI অ্যাপ সফলভাবে আপনার ফোনে ইনস্টল হয়েছে!');
      }
      return;
    }

    if (isIOS) {
      setStatusMsg('নিচের iPhone / Safari নিয়ম অনুসরণ করে "Add to Home Screen" চাপুন।');
      return;
    }

    if (isInIframe) {
      setStatusMsg(
        'প্রিভিউ ফ্রেমের ভেতর থেকে ব্রাউজার অটো-ইনস্টল পপআপ আটকে দেয়। নিচের লিংকটি কপি করে ফোনের Chrome ব্রাউজারে ওপেন করলে সরাসরি ইনস্টল বাটন আসবে।'
      );
      return;
    }

    setStatusMsg(
      'আপনার Chrome ব্রাউজারের উপরে ডানদিকে ⋮ মেনু থেকে "Install app" অথবা "Add to Home screen" চাপুন।'
    );
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(downloadUrl).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#111827] flex flex-col">
      <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-[520px] mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="পেছনে যান"
            className="w-9 h-9 -ml-2 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#111827] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[15.5px] font-bold text-[#111827]">DMG MORI অ্যাপ ডাউনলোড</h1>
          <span className="w-9" />
        </div>
      </header>

      <main className="flex-1 max-w-[520px] w-full mx-auto px-4 py-5 pb-12 space-y-4">
        {/* App Header Card */}
        <section className="bg-white rounded-[26px] p-6 shadow-[0_8px_28px_rgba(15,23,42,0.06)] border border-slate-100 text-center space-y-4">
          <div className="flex flex-col items-center">
            <img
              src="/pwa-512x512.png"
              alt="DMG MORI App Icon"
              className="w-22 h-22 rounded-[22px] shadow-lg border border-slate-100"
            />
            <h2 className="text-xl font-extrabold text-[#091736] mt-3.5">DMG MORI</h2>
            <p className="text-xs font-semibold text-[#00880E] inline-flex items-center gap-1 mt-1">
              <ShieldCheck className="w-4 h-4" />
              <span>১০০% নিরাপদ · কোনো Allow ওয়ার্নিং ছাড়াই ইনস্টল</span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-center">
            <div>
              <p className="text-xs font-extrabold text-[#111827]">Android & iOS</p>
              <p className="text-[10.5px] text-slate-500 mt-0.5">সকল ফোনে চলবে</p>
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#00880E]">নিরাপদ</p>
              <p className="text-[10.5px] text-slate-500 mt-0.5">APK ওয়ার্নিং নেই</p>
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#163375]">লগইন ও রেজিস্টার</p>
              <p className="text-[10.5px] text-slate-500 mt-0.5">সরাসরি অ্যাপেই</p>
            </div>
          </div>

          {isInstalled ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-700 inline-flex items-center justify-center gap-2 w-full">
              <CheckCircle2 className="w-5 h-5" />
              <span>DMG MORI অ্যাপ ইতিমধ্যেই ইনস্টল করা আছে</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleInstallAction}
              className="w-full h-12.5 rounded-full bg-[#00AA13] hover:bg-[#009210] active:scale-[0.99] text-white font-bold text-[15px] shadow-lg shadow-[#00AA13]/25 inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-5 h-5" />
              <span>
                {isInstallable
                  ? 'এখনই ফোনে ইনস্টল করুন (১-ট্যাপ)'
                  : 'DMG MORI অ্যাপ ডাউনলোড / ইনস্টল করুন'}
              </span>
            </button>
          )}

          {statusMsg && (
            <div className="rounded-2xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs font-medium text-[#163375] text-left leading-relaxed">
              {statusMsg}
            </div>
          )}
        </section>

        {/* Public Shareable Link Card */}
        <section className="bg-white rounded-[22px] p-4 shadow-xs border border-slate-100 space-y-2.5">
          <p className="text-xs font-bold text-[#111827]">পাবলিক অ্যাপ ডাউনলোড লিংক</p>
          <div className="flex items-center justify-between gap-2 bg-[#f4f6f9] border border-slate-200 rounded-xl px-3 py-2.5">
            <span className="text-xs font-semibold text-[#163375] truncate">{downloadUrl}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-[#163375] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'কপিড' : 'কপি'}</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            যেকোনো ফোনের Chrome বা Safari ব্রাউজারে এই লিংকটি ওপেন করলে কোনো Allow বা হার্মফুল
            ওয়ার্নিং ছাড়াই সরাসরি হোম স্ক্রিনে অ্যাপ ইনস্টল হবে।
          </p>
        </section>

        {/* Step by Step Instructions */}
        <section className="bg-white rounded-[22px] p-5 shadow-xs border border-slate-100 space-y-3 text-xs text-slate-700 leading-relaxed">
          <h3 className="text-sm font-bold text-[#111827] flex items-center gap-2">
            {isIOS ? (
              <Share className="w-4 h-4 text-[#163375]" />
            ) : (
              <Smartphone className="w-4 h-4 text-[#163375]" />
            )}
            <span>ফোনে ইনস্টল করার সহজ নিয়ম</span>
          </h3>

          {isIOS ? (
            <ol className="space-y-1.5 list-decimal pl-4">
              <li>Safari ব্রাউজারে উপরের পাবলিক লিংকটি ওপেন করুন।</li>
              <li>নিচের Share আইকনে ট্যাপ করে <strong>Add to Home Screen</strong> সিলেক্ট করুন।</li>
              <li><strong>Add</strong> চাপলেই অ্যাপটি ফোনের হোম স্ক্রিনে চলে আসবে।</li>
            </ol>
          ) : (
            <ol className="space-y-1.5 list-decimal pl-4">
              <li>উপরের পাবলিক লিংকটি কপি করে ফোনের <strong>Chrome</strong> ব্রাউজারে ওপেন করুন।</li>
              <li>
                ব্রাউজারের অটো-পপআপ অথবা ডানদিকের <strong>⋮ মেনু → Install app / Add to Home screen</strong>{' '}
                চাপুন।
              </li>
              <li>কোনো APK ওয়ার্নিং বা Allow ছাড়াই নিরাপদে DMG MORI অ্যাপ ইনস্টল হয়ে যাবে।</li>
            </ol>
          )}

          <button
            type="button"
            onClick={onBack}
            className="w-full h-11 mt-2 rounded-full border border-[#163375] text-[#163375] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>অ্যাপের ভেতর ফিরে যান</span>
          </button>
        </section>
      </main>
    </div>
  );
};
