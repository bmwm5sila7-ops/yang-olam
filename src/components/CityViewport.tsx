import {
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  HelpCircle,
  MapPin,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
  Sunset,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CITY_LANDMARKS,
  TIME_PRESETS,
  type ThemeMode,
  type TimeOfDay,
} from '../data/cityData';
import type { SelectableItem } from '../three/cityBuilders';
import { initCityEngine, type CityEngineHandle } from '../three/cityScene';

interface CityViewportProps {
  theme: ThemeMode;
  timeOfDay: TimeOfDay;
  onChangeTimeOfDay: (time: TimeOfDay) => void;
  animationsEnabled: boolean;
  particlesEnabled: boolean;
  autoRotate: boolean;
  lowPowerMode: boolean;
  cameraSpeed: number;
  selectedItem: SelectableItem | null;
  onSelectObject: (item: SelectableItem | null) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  engineRef: React.MutableRefObject<CityEngineHandle | null>;
}

export function CityViewport({
  theme,
  timeOfDay,
  onChangeTimeOfDay,
  animationsEnabled,
  particlesEnabled,
  autoRotate,
  lowPowerMode,
  cameraSpeed,
  selectedItem,
  onSelectObject,
  onOpenSettings,
  onOpenHelp,
  engineRef,
}: CityViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webGLError, setWebGLError] = useState<string | null>(null);
  const [exploreMode, setExploreMode] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const onSelectRef = useRef(onSelectObject);
  onSelectRef.current = onSelectObject;

  // Mount & re-initialize only when lowPowerMode changes
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setWebGLError(null);
    const engine = initCityEngine({
      container,
      initialTimeOfDay: timeOfDay,
      initialTheme: theme,
      initialAnimationsEnabled: animationsEnabled,
      initialParticlesEnabled: particlesEnabled,
      initialLowPower: lowPowerMode,
      initialCameraSpeed: cameraSpeed,
      onSelectObject: (item) => onSelectRef.current(item),
      onWebGLError: (msg) => setWebGLError(msg),
    });

    engineRef.current = engine;
    if (engine) {
      engine.setAutoRotate(autoRotate);
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lowPowerMode]);

  // Live prop sync without tearing down WebGL context
  useEffect(() => {
    engineRef.current?.setTimeOfDay(timeOfDay);
  }, [timeOfDay, engineRef]);

  useEffect(() => {
    engineRef.current?.setUiTheme(theme);
  }, [theme, engineRef]);

  useEffect(() => {
    engineRef.current?.setAnimationsEnabled(animationsEnabled);
  }, [animationsEnabled, engineRef]);

  useEffect(() => {
    engineRef.current?.setParticlesEnabled(particlesEnabled);
  }, [particlesEnabled, engineRef]);

  useEffect(() => {
    engineRef.current?.setCameraSpeed(cameraSpeed);
  }, [cameraSpeed, engineRef]);

  useEffect(() => {
    engineRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate, engineRef]);

  // Keyboard shortcuts for 3D viewport
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        engineRef.current?.resetCamera();
      } else if (e.key === '1') {
        onChangeTimeOfDay('day');
      } else if (e.key === '2') {
        onChangeTimeOfDay('sunset');
      } else if (e.key === '3') {
        onChangeTimeOfDay('night');
      } else if (e.key === 'Escape') {
        engineRef.current?.clearSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [engineRef, onChangeTimeOfDay]);

  const handleExploreCity = () => {
    setExploreMode(true);
    setDockCollapsed(false);
    engineRef.current?.focusCenter();
  };

  const handleControlMode = () => {
    setExploreMode(true);
    setDockCollapsed(false);
    engineRef.current?.resetCamera();
  };

  const handleFlyToSelected = () => {
    if (!selectedItem) return;
    engineRef.current?.flyToPosition(
      selectedItem.cameraPosition,
      selectedItem.cameraTarget,
    );
  };

  return (
    <section
      id="hero"
      aria-label="MY WORLD 3D Kelajak Shahri"
      className="relative h-[calc(100dvh-4rem)] min-h-[580px] w-full overflow-hidden bg-[#040816]"
    >
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Interaktiv 3D shahar sahnasi"
      />

      {/* WebGL Graceful Fallback */}
      {webGLError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#060B1E] p-6 text-center">
          <div className="max-w-md rounded-2xl border border-slate-700 bg-[#0B1228] p-6 text-slate-100">
            <h2 className="font-display text-xl font-bold text-cyan-400">
              3D Sahna Mavjud Emas
            </h2>
            <p className="mt-2 text-sm text-slate-300">{webGLError}</p>
          </div>
        </div>
      )}

      {/* Hero Intro Panel (Compact Top-Left Overlay keeping center 3D scene unobstructed) */}
      {!exploreMode ? (
        <div className="pointer-events-none absolute inset-x-0 top-5 z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="pointer-events-auto max-w-lg rounded-2xl border border-slate-200/80 dark:border-white/12 bg-white/90 dark:bg-[#070C1D]/88 p-5 sm:p-6 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
              <span>MY WORLD</span>
              <span aria-hidden="true">·</span>
              <span>Interaktiv 3D Shahar</span>
            </div>

            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl leading-tight">
              Kelajak shahri sizni kutmoqda
            </h1>

            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Yangi texnologiyalar va raqamli imkoniyatlar olamini kashf eting
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExploreCity}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="h-4 w-4" />
                Shaharni kashf etish
              </button>

              <button
                type="button"
                onClick={handleControlMode}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-900/90 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-cyan-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sliders className="h-4 w-4" />
                3D rejimni boshqarish
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="pointer-events-none absolute left-4 top-4 z-10 sm:left-6">
          <button
            type="button"
            onClick={() => setExploreMode(false)}
            className="pointer-events-auto inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-slate-200/80 dark:border-white/15 bg-white/90 dark:bg-[#070C1D]/90 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-cyan-500/60 cursor-pointer"
          >
            MY WORLD · Kirish oynasi
          </button>
        </div>
      )}

      {/* Selected Building / Landmark / Vehicle Inspector Card */}
      {selectedItem && (
        <aside
          aria-label="Tanlangan obyekt ma’lumoti"
          className="absolute right-4 top-4 z-20 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-slate-200 dark:border-cyan-500/35 bg-white/94 dark:bg-[#070C1D]/94 p-5 text-slate-900 dark:text-slate-100 shadow-2xl sm:right-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-cyan-700 dark:text-cyan-400">
                <span>{selectedItem.category}</span>
                {selectedItem.heightLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-nums">{selectedItem.heightLabel}</span>
                  </>
                )}
              </div>
              <h2 className="mt-1 font-display text-lg font-bold">
                {selectedItem.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {selectedItem.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => engineRef.current?.clearSelection()}
              aria-label="Yopish"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {selectedItem.description}
          </p>

          <div className="mt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleFlyToSelected}
              className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-600 px-3.5 text-xs font-semibold text-white hover:bg-cyan-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5" />
              Kamerani shu yerga olib borish
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.clearSelection()}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              Yopish
            </button>
          </div>
        </aside>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero side-panel clutter) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
        {/* Collapse / Expand Handle */}
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="pointer-events-auto mb-1.5 inline-flex min-h-[32px] items-center gap-1.5 rounded-t-lg rounded-b-md border border-slate-200/80 dark:border-white/15 bg-white/92 dark:bg-[#070C1D]/92 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 cursor-pointer shadow"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              3D Boshqaruvni ochish
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Boshqaruvni yashirish
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-[940px] rounded-2xl border border-slate-200/80 dark:border-white/14 bg-white/92 dark:bg-[#070C1D]/92 p-2.5 sm:p-3 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Time of Day Segmented Switcher */}
              <div
                role="group"
                aria-label="Kun va tun rejimi"
                className="flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1"
              >
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('day')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    timeOfDay === 'day'
                      ? 'bg-white dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  {TIME_PRESETS.day.label}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('sunset')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    timeOfDay === 'sunset'
                      ? 'bg-white dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Sunset className="h-3.5 w-3.5" />
                  {TIME_PRESETS.sunset.label}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('night')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    timeOfDay === 'night'
                      ? 'bg-white dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  {TIME_PRESETS.night.label}
                </button>
              </div>

              {/* Landmark Quick Fly-To Buttons */}
              <div className="hidden lg:flex items-center gap-1">
                {CITY_LANDMARKS.map((lm) => {
                  const isSelected = selectedItem?.id === lm.id;
                  return (
                    <button
                      key={lm.id}
                      type="button"
                      onClick={() => engineRef.current?.flyToLandmark(lm.id)}
                      className={`min-h-[34px] rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-100/80 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {lm.name}
                    </button>
                  );
                })}
              </div>

              {/* Camera & Utility Actions */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.focusCenter()}
                  title="Shahar markaziga qaytish"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 cursor-pointer whitespace-nowrap"
                >
                  <Crosshair className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span className="hidden sm:inline">Markaz</span>
                </button>

                <button
                  type="button"
                  onClick={() => engineRef.current?.resetCamera()}
                  title="Kamerani boshlang‘ich holatga qaytarish"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Tiklash</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenSettings}
                  title="Sozlamalar"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 cursor-pointer whitespace-nowrap"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sozlamalar</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenHelp}
                  title="3D boshqaruvlar bo‘yicha yordam"
                  aria-label="Yordam oynasini ochish"
                  className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Concise control hint */}
            <p className="mt-2 border-t border-slate-200/70 dark:border-slate-800 pt-1.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
              Sichqoncha yoki barmoq bilan aylantiring · Scroll bilan yaqinlashtiring · Bino yoki transportni tanlash uchun bosing
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
