import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { TIME_PRESETS, type ThemeMode, type TimeOfDay } from '../data/cityData';
import { createCameraRig } from './cameraControls';
import { buildFuturisticCity, type SelectableItem } from './cityBuilders';
import { createCityInteractions } from './cityInteractions';
import { createDayNightController } from './dayNight';
import { createFlyingVehicles } from './flyingVehicles';
import { createCityTextures } from './textures';

export interface CityEngineConfig {
  container: HTMLElement;
  initialTimeOfDay: TimeOfDay;
  initialTheme: ThemeMode;
  initialAnimationsEnabled: boolean;
  initialParticlesEnabled: boolean;
  initialLowPower: boolean;
  initialCameraSpeed: number;
  onSelectObject: (item: SelectableItem | null) => void;
  onWebGLError: (message: string) => void;
}

export interface CityEngineHandle {
  setTimeOfDay: (time: TimeOfDay) => void;
  setUiTheme: (theme: ThemeMode) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  setParticlesEnabled: (enabled: boolean) => void;
  setCameraSpeed: (speed: number) => void;
  setAutoRotate: (enabled: boolean) => void;
  flyToLandmark: (id: string) => void;
  flyToPosition: (pos: [number, number, number], target: [number, number, number]) => void;
  resetCamera: () => void;
  focusCenter: () => void;
  clearSelection: () => void;
  dispose: () => void;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      gpu,
    );
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export function initCityEngine(config: CityEngineConfig): CityEngineHandle | null {
  const { supported, isSoftwareGl } = detectSoftwareWebGL();
  if (!supported) {
    config.onWebGLError(
      'Qurilmangizda WebGL 3D grafikasi qo‘llab-quvvatlanmadi. Zamonaviy brauzer orqali ochib ko‘ring.',
    );
    return null;
  }

  const { container } = config;
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);
  const isMobile = window.innerWidth < 768;

  const scene = new THREE.Scene();
  const initialPreset = TIME_PRESETS[config.initialTimeOfDay];
  scene.background = new THREE.Color(initialPreset.skyColor);
  scene.fog = new THREE.FogExp2(initialPreset.fogColor, initialPreset.fogDensity);

  const camera = new THREE.PerspectiveCamera(48, width / height, 0.5, 420);

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
  } catch {
    config.onWebGLError(
      '3D WebGL kontekstini ishga tushirib bo‘lmadi. Sahifani yangilab ko‘ring.',
    );
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio, config.initialLowPower || isMobile ? 1.35 : 2),
  );
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl && !config.initialLowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  // Studio PBR Environment reflection
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();

  // Balanced 3-point lighting rig
  const hemiLight = new THREE.HemisphereLight(
    initialPreset.ambientSky,
    initialPreset.ambientGround,
    initialPreset.ambientIntensity,
  );
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(
    initialPreset.sunColor,
    initialPreset.sunIntensity,
  );
  sunLight.position.set(...initialPreset.sunPosition);
  sunLight.castShadow = !isSoftwareGl && !config.initialLowPower;
  sunLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
  const shadowExtent = 55;
  sunLight.shadow.camera.left = -shadowExtent;
  sunLight.shadow.camera.right = shadowExtent;
  sunLight.shadow.camera.top = shadowExtent;
  sunLight.shadow.camera.bottom = -shadowExtent;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 180;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(
    initialPreset.rimColor,
    initialPreset.rimIntensity,
  );
  rimLight.position.set(-45, 32, -45);
  scene.add(rimLight);

  // Accent point lights on central tower and digital plaza
  const towerLight = new THREE.PointLight(0x38bdf8, 8, 42, 1.4);
  towerLight.position.set(0, 18, 0);
  scene.add(towerLight);

  const plazaLight = new THREE.PointLight(0xc084fc, 6, 36, 1.4);
  plazaLight.position.set(-22, 8, 22);
  scene.add(plazaLight);

  // Procedural textures and city architecture
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createCityTextures(maxAniso);
  const city = buildFuturisticCity({
    isMobile,
    lowPower: config.initialLowPower,
    textures,
    isSoftwareGl,
  });
  scene.add(city.root);

  // Flying vehicles
  const vehicles = createFlyingVehicles(city.selectables, city.raycastTargets);
  scene.add(vehicles.group);

  // Post-processing (Bloom on GPU only; bypassed on software WebGL or low power)
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl && !config.initialLowPower) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      initialPreset.bloomStrength,
      0.42,
      0.78,
    );
    composer.addPass(bloomPass);
  }

  // Camera & Raycast interactions
  const cameraRig = createCameraRig(camera, renderer.domElement, isSoftwareGl);
  cameraRig.setSpeed(config.initialCameraSpeed);

  const interactions = createCityInteractions(
    scene,
    camera,
    renderer.domElement,
    city.selectables,
    city.raycastTargets,
    config.onSelectObject,
  );

  // Day/Night controller
  const dayNight = createDayNightController({
    scene,
    hemiLight,
    sunLight,
    rimLight,
    windowMaterials: city.windowMaterials,
    neonMaterials: city.neonMaterials,
    starsMaterial: city.stars.material as THREE.PointsMaterial,
    bloomPass,
  });
  dayNight.applyImmediate(config.initialTimeOfDay, config.initialTheme);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let animationsEnabled = config.initialAnimationsEnabled;
  let particlesEnabled = config.initialParticlesEnabled;
  city.particles.visible = particlesEnabled;

  // Context loss recovery
  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  };
  const onContextRestored = () => {
    tick();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  // Resize observer
  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const w = Math.max(entry.contentRect.width, 320);
      const h = Math.max(entry.contentRect.height, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) {
        composer.setSize(w, h);
      }
      if (bloomPass) {
        bloomPass.resolution.set(w, h);
      }
    }
  });
  resizeObserver.observe(container);

  // Animation loop with software WebGL afterDraw pacing
  const clock = new THREE.Clock();
  let frameId = 0;
  let disposed = false;
  let elapsedAccum = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    const rawDelta = Math.min(clock.getDelta(), 0.08);

    cameraRig.update(rawDelta);
    dayNight.update(rawDelta);

    if (animationsEnabled) {
      elapsedAccum += rawDelta;
      vehicles.update(elapsedAccum, rawDelta);

      // Animate landmark holograms & crown rings
      for (let i = 0; i < city.animatedHolograms.length; i++) {
        const holo = city.animatedHolograms[i];
        holo.rotation.y += rawDelta * (0.55 + i * 0.12);
      }

      // Gentle float for atmospheric particles
      if (particlesEnabled) {
        const posAttr = city.particles.geometry.getAttribute(
          'position',
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const base = city.particlesBasePositions;
        for (let i = 0; i < arr.length; i += 3) {
          arr[i + 1] =
            base[i + 1] + Math.sin(elapsedAccum * 0.8 + base[i] * 0.15) * 0.85;
        }
        posAttr.needsUpdate = true;
        city.particles.rotation.y += rawDelta * 0.015;
      }
    }

    interactions.update(elapsedAccum);

    if (composer && !isSoftwareGl) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setTimeOfDay: (time) => dayNight.setTimeOfDay(time),
    setUiTheme: (theme) => dayNight.setUiTheme(theme),
    setAnimationsEnabled: (enabled) => {
      animationsEnabled = enabled;
    },
    setParticlesEnabled: (enabled) => {
      particlesEnabled = enabled;
      city.particles.visible = enabled;
    },
    setCameraSpeed: (speed) => cameraRig.setSpeed(speed),
    setAutoRotate: (enabled) => cameraRig.setAutoRotate(enabled),
    flyToLandmark: (id) => {
      const found = city.selectables.find((s) => s.id === id);
      if (found) {
        interactions.highlightItem(found);
        config.onSelectObject(found);
        cameraRig.flyTo(found.cameraPosition, found.cameraTarget);
      }
    },
    flyToPosition: (pos, target) => cameraRig.flyTo(pos, target),
    resetCamera: () => {
      interactions.highlightItem(null);
      config.onSelectObject(null);
      cameraRig.resetView();
    },
    focusCenter: () => cameraRig.focusCenter(),
    clearSelection: () => {
      interactions.highlightItem(null);
      config.onSelectObject(null);
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      interactions.dispose();
      cameraRig.dispose();
      vehicles.dispose();
      city.dispose();
      textures.dispose();
      envRT.dispose();
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
