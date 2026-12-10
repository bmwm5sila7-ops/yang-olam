import { useCallback, useEffect, useRef, useState } from 'react';
import { CityViewport } from './components/CityViewport';
import { HelpModal } from './components/HelpModal';
import { Navbar } from './components/Navbar';
import { PageSections } from './components/PageSections';
import { SettingsModal } from './components/SettingsModal';
import { NAV_ITEMS, type ThemeMode, type TimeOfDay } from './data/cityData';
import type { SelectableItem } from './three/cityBuilders';
import type { CityEngineHandle } from './three/cityScene';
import { applyTheme, getSavedTheme } from './utils/theme';

export default function App() {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [theme, setTheme] = useState<ThemeMode>(() => getSavedTheme());
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('night');
  const [animationsEnabled, setAnimationsEnabled] = useState(!prefersReducedMotion);
  const [particlesEnabled, setParticlesEnabled] = useState(!prefersReducedMotion);
  const [autoRotate, setAutoRotate] = useState(false);
  const [lowPowerMode, setLowPowerMode] = useState(false);
  const [cameraSpeed, setCameraSpeed] = useState(1.0);

  const [selectedItem, setSelectedItem] = useState<SelectableItem | null>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const engineRef = useRef<CityEngineHandle | null>(null);

  // Apply persisted theme on mount & updates
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Track active scroll section for Navbar highlight
  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.id);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  }, []);

  const handleFocusLandmark = useCallback((landmarkId: string) => {
    const heroEl = document.getElementById('hero');
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveSection('hero');
    window.setTimeout(() => {
      engineRef.current?.flyToLandmark(landmarkId);
    }, 260);
  }, []);

  const handleResetScene = useCallback(() => {
    setTimeOfDay('night');
    setAnimationsEnabled(!prefersReducedMotion);
    setParticlesEnabled(!prefersReducedMotion);
    setAutoRotate(false);
    setCameraSpeed(1.0);
    engineRef.current?.resetCamera();
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050814] text-slate-900 dark:text-slate-100">
      <Navbar
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      <main>
        <CityViewport
          theme={theme}
          timeOfDay={timeOfDay}
          onChangeTimeOfDay={setTimeOfDay}
          animationsEnabled={animationsEnabled}
          particlesEnabled={particlesEnabled}
          autoRotate={autoRotate}
          lowPowerMode={lowPowerMode}
          cameraSpeed={cameraSpeed}
          selectedItem={selectedItem}
          onSelectObject={setSelectedItem}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
          engineRef={engineRef}
        />

        <PageSections
          onFocusLandmark={handleFocusLandmark}
          onNavigate={handleNavigate}
        />
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        animationsEnabled={animationsEnabled}
        onToggleAnimations={setAnimationsEnabled}
        particlesEnabled={particlesEnabled}
        onToggleParticles={setParticlesEnabled}
        autoRotate={autoRotate}
        onToggleAutoRotate={setAutoRotate}
        lowPowerMode={lowPowerMode}
        onToggleLowPower={setLowPowerMode}
        cameraSpeed={cameraSpeed}
        onChangeCameraSpeed={setCameraSpeed}
        timeOfDay={timeOfDay}
        onChangeTimeOfDay={setTimeOfDay}
        onResetScene={handleResetScene}
      />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
