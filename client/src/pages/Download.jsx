import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download as DownloadIcon,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import api from '../lib/api';

const DEFAULT_APK_URL =
  'https://trades-with-all-1.onrender.com/downloads/OkExchange.apk';

export default function Download() {
  const [apkUrl, setApkUrl] = useState(DEFAULT_APK_URL);
  const [versionName, setVersionName] = useState('1.2');

  useEffect(() => {
    let alive = true;

    api
      .get('/app/version')
      .then(({ data }) => {
        if (!alive || !data) return;
        if (data.apkUrl) setApkUrl(data.apkUrl);
        if (data.versionName) setVersionName(String(data.versionName));
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#08090B] relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[520px] rounded-full bg-[#D4AF37]/10 blur-[120px]" />
      <header className="relative max-w-3xl mx-auto px-4 py-5 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-[#9C978A] hover:text-[#E6C766] text-sm font-medium"
        >
          <ArrowLeft size={16} />
          Back
        </Link>

        <Link to="/">
          <img src="/logo-wide.jpg" alt="Ok Exchange" className="h-9 w-auto max-w-[160px] object-contain" />
        </Link>
      </header>

      <main className="relative max-w-3xl mx-auto px-4 pb-16">
        <div className="bg-[#0E0F12] rounded-2xl border border-[#D4AF37]/15 shadow-2xl p-6 sm:p-8 text-center">
          <div className="w-28 h-16 mx-auto rounded-2xl bg-black border border-[#D4AF37]/20 flex items-center justify-center p-2">
            <img src="/logo-wide.jpg" alt="Ok Exchange" className="w-full h-full object-contain" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 font-heading mt-4">
            Ok Exchange Android App
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Version {versionName} · Android 8.0+
          </p>

          <a
            href={apkUrl}
            className="inline-flex items-center justify-center gap-2 mt-6 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold shadow-lg shadow-sky-500/25 transition-colors"
          >
            <DownloadIcon size={18} />
            Download APK
          </a>

          <p className="text-xs text-gray-400 mt-3">
            File size ~3.6 MB · Direct download, no Play Store needed
          </p>

          <div className="grid sm:grid-cols-3 gap-3 mt-8 text-left">
            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <Smartphone className="w-5 h-5 text-sky-500" />
              <p className="text-sm font-semibold text-gray-800 mt-2">1. Download</p>
              <p className="text-xs text-gray-500 mt-1">
                Download the APK using Chrome or any browser.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <ShieldCheck className="w-5 h-5 text-sky-500" />
              <p className="text-sm font-semibold text-gray-800 mt-2">2. Allow install</p>
              <p className="text-xs text-gray-500 mt-1">
                Settings → Apps → Special access → Install unknown apps →
                allow your browser.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
              <CheckCircle2 className="w-5 h-5 text-sky-500" />
              <p className="text-sm font-semibold text-gray-800 mt-2">3. Install</p>
              <p className="text-xs text-gray-500 mt-1">
                Open the downloaded file and tap Install.
              </p>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-sky-50 border border-sky-100 text-left">
            <p className="text-sm font-semibold text-sky-700">Updating the app?</p>
            <p className="text-xs text-sky-700/80 mt-1 leading-relaxed">
              You do not need to uninstall the old app. Just install the new
              APK over it and it will update in place. Your login and data will
              stay safe. If your phone shows an “App not installed” error,
              uninstall the old app first (your account data is safe on the
              server).
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
