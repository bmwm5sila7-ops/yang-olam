import * as THREE from 'three';
import type { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { TIME_PRESETS, type ThemeMode, type TimeOfDay } from '../data/cityData';

export interface DayNightRig {
  scene: THREE.Scene;
  hemiLight: THREE.HemisphereLight;
  sunLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  windowMaterials: THREE.MeshStandardMaterial[];
  neonMaterials: THREE.MeshStandardMaterial[];
  starsMaterial: THREE.PointsMaterial;
  bloomPass: UnrealBloomPass | null;
}

const _targetSky = new THREE.Color();
const _targetFog = new THREE.Color();
const _targetAmbSky = new THREE.Color();
const _targetAmbGround = new THREE.Color();
const _targetSunColor = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetSunPos = new THREE.Vector3();

export function createDayNightController(rig: DayNightRig) {
  let targetTime: TimeOfDay = 'night';
  let uiTheme: ThemeMode = 'dark';

  const applyImmediate = (time: TimeOfDay, theme: ThemeMode) => {
    targetTime = time;
    uiTheme = theme;
    const p = TIME_PRESETS[time];
    const lightBoost = theme === 'light' && time === 'day' ? 0.85 : 1.0;

    (rig.scene.background as THREE.Color).set(p.skyColor);
    if (rig.scene.fog instanceof THREE.FogExp2) {
      rig.scene.fog.color.set(p.fogColor);
      rig.scene.fog.density = p.fogDensity;
    }

    rig.hemiLight.color.set(p.ambientSky);
    rig.hemiLight.groundColor.set(p.ambientGround);
    rig.hemiLight.intensity = p.ambientIntensity;

    rig.sunLight.color.set(p.sunColor);
    rig.sunLight.intensity = p.sunIntensity;
    rig.sunLight.position.set(...p.sunPosition);

    rig.rimLight.color.set(p.rimColor);
    rig.rimLight.intensity = p.rimIntensity;

    rig.windowMaterials.forEach((m) => {
      m.emissiveIntensity = p.windowEmissive * lightBoost;
    });
    rig.neonMaterials.forEach((m) => {
      m.emissiveIntensity = p.neonEmissive * lightBoost;
    });

    rig.starsMaterial.opacity = p.starOpacity;
    rig.starsMaterial.visible = p.starOpacity > 0.02;

    if (rig.bloomPass) {
      rig.bloomPass.strength = p.bloomStrength * lightBoost;
    }
  };

  const setTimeOfDay = (time: TimeOfDay) => {
    targetTime = time;
  };

  const setUiTheme = (theme: ThemeMode) => {
    uiTheme = theme;
  };

  const update = (delta: number) => {
    const p = TIME_PRESETS[targetTime];
    const alpha = 1 - Math.exp(-3.4 * delta);
    const lightBoost = uiTheme === 'light' && targetTime === 'day' ? 0.85 : 1.0;

    _targetSky.set(p.skyColor);
    _targetFog.set(p.fogColor);
    _targetAmbSky.set(p.ambientSky);
    _targetAmbGround.set(p.ambientGround);
    _targetSunColor.set(p.sunColor);
    _targetRimColor.set(p.rimColor);
    _targetSunPos.set(...p.sunPosition);

    if (rig.scene.background instanceof THREE.Color) {
      rig.scene.background.lerp(_targetSky, alpha);
    }
    if (rig.scene.fog instanceof THREE.FogExp2) {
      rig.scene.fog.color.lerp(_targetFog, alpha);
      rig.scene.fog.density = THREE.MathUtils.damp(
        rig.scene.fog.density,
        p.fogDensity,
        3.4,
        delta,
      );
    }

    rig.hemiLight.color.lerp(_targetAmbSky, alpha);
    rig.hemiLight.groundColor.lerp(_targetAmbGround, alpha);
    rig.hemiLight.intensity = THREE.MathUtils.damp(
      rig.hemiLight.intensity,
      p.ambientIntensity,
      3.4,
      delta,
    );

    rig.sunLight.color.lerp(_targetSunColor, alpha);
    rig.sunLight.intensity = THREE.MathUtils.damp(
      rig.sunLight.intensity,
      p.sunIntensity,
      3.4,
      delta,
    );
    rig.sunLight.position.lerp(_targetSunPos, alpha);

    rig.rimLight.color.lerp(_targetRimColor, alpha);
    rig.rimLight.intensity = THREE.MathUtils.damp(
      rig.rimLight.intensity,
      p.rimIntensity,
      3.4,
      delta,
    );

    const targetWin = p.windowEmissive * lightBoost;
    for (let i = 0; i < rig.windowMaterials.length; i++) {
      rig.windowMaterials[i].emissiveIntensity = THREE.MathUtils.damp(
        rig.windowMaterials[i].emissiveIntensity,
        targetWin,
        3.6,
        delta,
      );
    }

    const targetNeon = p.neonEmissive * lightBoost;
    for (let i = 0; i < rig.neonMaterials.length; i++) {
      rig.neonMaterials[i].emissiveIntensity = THREE.MathUtils.damp(
        rig.neonMaterials[i].emissiveIntensity,
        targetNeon,
        3.6,
        delta,
      );
    }

    rig.starsMaterial.opacity = THREE.MathUtils.damp(
      rig.starsMaterial.opacity,
      p.starOpacity,
      3.2,
      delta,
    );
    rig.starsMaterial.visible = rig.starsMaterial.opacity > 0.02;

    if (rig.bloomPass) {
      rig.bloomPass.strength = THREE.MathUtils.damp(
        rig.bloomPass.strength,
        p.bloomStrength * lightBoost,
        3.2,
        delta,
      );
    }
  };

  return {
    applyImmediate,
    setTimeOfDay,
    setUiTheme,
    update,
  };
}
