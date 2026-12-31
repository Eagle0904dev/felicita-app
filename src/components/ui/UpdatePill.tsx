import React, { useEffect, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';

interface UpdateInfo {
  available: boolean;
  currentVersion?: string;
  latestVersion?: string;
  downloadUrl?: string;
}

declare global {
  interface Window {
    felicitaUpdater?: {
      getAppVersion: () => Promise<string>;
      checkForUpdates: () => Promise<UpdateInfo>;
      installUpdate: (
        downloadUrl: string
      ) => Promise<{ ok: boolean; error?: string }>;
    };
  }
}

export const UpdatePill: React.FC = () => {
  const [update, setUpdate] = useState<UpdateInfo | null>(null);
  const [installing, setInstalling] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const bridge = window.felicitaUpdater;
    if (!bridge) return;

    let cancelled = false;
    const check = async () => {
      try {
        const res = await bridge.checkForUpdates();
        if (!cancelled && res.available) {
          setUpdate(res);
        }
      } catch {
        // ignore network errors silently
      }
    };

    void check();
    const interval = setInterval(() => void check(), 30 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  if (!update?.available || !update.downloadUrl) return null;

  const handleInstall = async () => {
    if (!window.felicitaUpdater || !update.downloadUrl || installing) return;
    setInstalling(true);
    setErrorMsg(null);
    const res = await window.felicitaUpdater.installUpdate(update.downloadUrl);
    if (!res.ok) {
      setInstalling(false);
      setErrorMsg(res.error || 'Échec de la mise à jour');
    }
  };

  return (
    <button
      type="button"
      onClick={handleInstall}
      disabled={installing}
      title={errorMsg || `Installer la version ${update.latestVersion} et redémarrer`}
      className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6D6] px-3 py-1 text-[11px] font-semibold text-[#9A6B00] ring-1 ring-[#FCD000]/50 transition-colors hover:bg-[#FDEFA8] disabled:opacity-70"
    >
      {installing ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Download className="h-3.5 w-3.5" />
      )}
      <span>
        {installing
          ? 'Mise à jour...'
          : `Mise à jour v${update.latestVersion}`}
      </span>
    </button>
  );
};
