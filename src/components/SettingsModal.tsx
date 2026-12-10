import { RotateCcw, Sliders, X } from 'lucide-react';
import { useEffect } from 'react';
import { TIME_PRESETS, type TimeOfDay } from '../data/cityData';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  animationsEnabled: boolean;
  onToggleAnimations: (val: boolean) => void;
  particlesEnabled: boolean;
  onToggleParticles: (val: boolean) => void;
  autoRotate: boolean;
  onToggleAutoRotate: (val: boolean) => void;
  lowPowerMode: boolean;
  onToggleLowPower: (val: boolean) => void;
  cameraSpeed: number;
  onChangeCameraSpeed: (speed: number) => void;
  timeOfDay: TimeOfDay;
  onChangeTimeOfDay: (time: TimeOfDay) => void;
  onResetScene: () => void;
}

export function SettingsModal({
  open,
  onClose,
  animationsEnabled,
  onToggleAnimations,
  particlesEnabled,
  onToggleParticles,
  autoRotate,
  onToggleAutoRotate,
  lowPowerMode,
  onToggleLowPower,
  cameraSpeed,
  onChangeCameraSpeed,
  timeOfDay,
  onChangeTimeOfDay,
  onResetScene,
}: SettingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0B1124] p-6 text-slate-900 dark:text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            <h2 id="settings-modal-title" className="text-lg font-bold">
              3D Sahna Sozlamalari
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Sozlamalarni yopish"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Time of day selector */}
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Kun vaqtini tanlash
            </p>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 p-1">
              {(['day', 'sunset', 'night'] as TimeOfDay[]).map((t) => {
                const active = timeOfDay === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => onChangeTimeOfDay(t)}
                    className={`min-h-[38px] rounded-lg px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {TIME_PRESETS[t].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Camera Speed */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="camera-speed-range"
                className="text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Kamera tezligi
              </label>
              <span className="font-mono-nums text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                {cameraSpeed.toFixed(1)}x
              </span>
            </div>
            <input
              id="camera-speed-range"
              type="range"
              min={0.4}
              max={2.0}
              step={0.1}
              value={cameraSpeed}
              onChange={(e) => onChangeCameraSpeed(parseFloat(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
          </div>

          {/* Toggles */}
          <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm font-medium">
                Transport va gologramma animatsiyalari
              </span>
              <input
                type="checkbox"
                checked={animationsEnabled}
                onChange={(e) => onToggleAnimations(e.target.checked)}
                className="h-5 w-5 accent-cyan-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm font-medium">
                Osmon zarrachalari effekti
              </span>
              <input
                type="checkbox"
                checked={particlesEnabled}
                onChange={(e) => onToggleParticles(e.target.checked)}
                className="h-5 w-5 accent-cyan-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm font-medium">
                Kamerani avtomatik aylantirish
              </span>
              <input
                type="checkbox"
                checked={autoRotate}
                onChange={(e) => onToggleAutoRotate(e.target.checked)}
                className="h-5 w-5 accent-cyan-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <span className="block text-sm font-medium">
                  Yengil grafik rejimi
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Past quvvatli qurilmalar uchun tezlikni oshiradi
                </span>
              </div>
              <input
                type="checkbox"
                checked={lowPowerMode}
                onChange={(e) => onToggleLowPower(e.target.checked)}
                className="h-5 w-5 accent-cyan-500 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={() => {
                onResetScene();
                onClose();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Boshlang‘ich holatga qaytarish
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center rounded-lg bg-cyan-600 px-5 text-xs font-semibold text-white hover:bg-cyan-500 cursor-pointer"
            >
              Tayyor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
