import { HelpCircle, Keyboard, Mouse, Smartphone, X } from 'lucide-react';
import { useEffect } from 'react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export function HelpModal({ open, onClose }: HelpModalProps) {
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
      aria-labelledby="help-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0B1124] p-6 text-slate-900 dark:text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            <h2 id="help-modal-title" className="text-lg font-bold">
              3D Boshqaruv Yo‘riqnomasi
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yordam oynasini yopish"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Mouse className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              Sichqoncha bilan boshqarish
            </div>
            <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>Chap tugma + sudrash — shahar atrofida kamerani aylantirish</li>
              <li>O‘ng tugma + sudrash — shahar bo‘ylab yon tomonga siljitish</li>
              <li>Scroll g‘ildiragi — yaqinlashtirish va uzoqlashtirish</li>
              <li>Bino yoki uchuvchi transportga bosish — ma’lumotni ochish</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Smartphone className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              Telefon va planshet ekrani
            </div>
            <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>Bir barmoq bilan sudrash — kamerani aylantirish</li>
              <li>Ikki barmoq bilan chimchilash — yaqinlashtirish (pinch-zoom)</li>
              <li>Ikki barmoq bilan siljitish — ko‘rish markazini surish</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Keyboard className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
              Klaviatura tezkor tugmalari
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <kbd className="rounded border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 font-mono-nums font-semibold">
                  H
                </kbd>{' '}
                — Panelni yashirish/ochish
              </div>
              <div>
                <kbd className="rounded border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 font-mono-nums font-semibold">
                  R
                </kbd>{' '}
                — Boshlang‘ich kamera
              </div>
              <div>
                <kbd className="rounded border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 font-mono-nums font-semibold">
                  1 / 2 / 3
                </kbd>{' '}
                — Kunduz / Quyosh / Tun
              </div>
              <div>
                <kbd className="rounded border border-slate-300 dark:border-slate-700 px-1.5 py-0.5 font-mono-nums font-semibold">
                  Esc
                </kbd>{' '}
                — Tanlovni yopish
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center rounded-lg bg-cyan-600 px-5 text-xs font-semibold text-white hover:bg-cyan-500 cursor-pointer"
          >
            Tushunarli
          </button>
        </div>
      </div>
    </div>
  );
}
