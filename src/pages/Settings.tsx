import { useTheme } from '../hooks/useTheme';
import { Sun, Moon, Monitor, Palette, Bell, Shield, Database, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

const themeOptions = [
  { value: 'light', label: "Ochiq", description: "Ochiq rang sxemasi", icon: Sun },
  { value: 'dark', label: "Qorong'i", description: "Qorong'i rang sxemasi", icon: Moon },
  { value: 'system', label: "Tizim", description: "Tizim sozlamasiga qarab", icon: Monitor },
] as const;

export default function Settings() {
  const { theme, setTheme, resolvedTheme } = useTheme();

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sozlamalar</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Tizim sozlamalarini boshqarish</p>
      </div>

      {/* Theme Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/25">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Ko'rinish</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">Tizim ko'rinishini tanlang</p>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = theme === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => setTheme(option.value)}
                  className={`relative flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full" />
                  )}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isSelected
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-slate-900 dark:text-white">{option.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{option.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Other Settings Links */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden divide-y divide-slate-100 dark:divide-slate-700">
        <Link to="/students" className="flex items-center gap-4 p-5 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group">
          <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-slate-900 dark:text-white">Ma'lumotlar boshqaruvi</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">O'quvchilar va kurslarni boshqarish</p>
          </div>
          <span className="text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
            →
          </span>
        </Link>

        <div className="flex items-center gap-4 p-5 opacity-50 cursor-not-allowed">
          <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
            <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-slate-900 dark:text-white">Bildirishnomalar</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Tez orada...</p>
          </div>
          <span className="px-2 py-1 text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full">
            Tez orada
          </span>
        </div>

        <div className="flex items-center gap-4 p-5 opacity-50 cursor-not-allowed">
          <div className="w-10 h-10 bg-red-50 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-slate-900 dark:text-white">Xavfsizlik</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Tez orada...</p>
          </div>
          <span className="px-2 py-1 text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full">
            Tez orada
          </span>
        </div>
      </div>

      {/* Theme Preview */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Ko'rinish oldindan ko'rish</h3>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          {/* Preview Header */}
          <div className="bg-slate-100 dark:bg-slate-700 px-4 py-2 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <div className="flex-1 text-center text-xs text-slate-500 dark:text-slate-400">Juda chiroyli CRM</div>
          </div>

          {/* Preview Content */}
          <div className="p-4 space-y-3">
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Database className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="h-3 bg-slate-200 dark:bg-slate-600 rounded w-24" />
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded w-32" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="h-16 bg-slate-100 dark:bg-slate-700 rounded-lg" />
              <div className="h-16 bg-slate-100 dark:bg-slate-700 rounded-lg" />
              <div className="h-16 bg-slate-100 dark:bg-slate-700 rounded-lg" />
            </div>
            <div className="flex gap-2">
              <div className="h-2 bg-emerald-500 rounded-full flex-1" />
              <div className="h-2 bg-slate-200 dark:bg-slate-600 rounded-full w-12" />
            </div>
          </div>
        </div>
      </div>

      {/* App Info */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <Info className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">O'quv Markazi CRM</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Versiya 1.0.0</p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              {resolvedTheme === 'dark' ? 'Qorong\'i rejim faol' : 'Ochiq rejim faol'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
