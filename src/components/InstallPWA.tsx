import { useEffect, useState } from 'react';
import { Download, Monitor, CheckCircle } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallPWA() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if app is running in standalone mode (already installed)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      alert("Kompyuteringiz brauzeri yuqori panelidagi 'Ilovani o'rnatish' (Install App) belgisini bosing!");
    }
  };

  if (isInstalled) {
    return (
      <div className="mx-4 mb-3 px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-xs text-emerald-400 font-medium">
        <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-400" />
        <span>Desktop Ilova O'rnatilgan</span>
      </div>
    );
  }

  return (
    <div className="mx-4 mb-3">
      <button
        onClick={handleInstallClick}
        className="w-full px-3 py-2.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-semibold flex items-center justify-between transition-all group shadow-sm"
      >
        <span className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          Kompyuterga ilovani o'rnatish
        </span>
        <Download className="w-3.5 h-3.5 opacity-80 group-hover:translate-y-0.5 transition-transform" />
      </button>
    </div>
  );
}
