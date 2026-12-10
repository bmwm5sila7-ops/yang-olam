import * as THREE from 'three';
import { FLYING_VEHICLES_DATA } from '../data/cityData';
import type { SelectableItem } from './cityBuilders';

export interface FlyingVehicleController {
  group: THREE.Group;
  update: (elapsed: number, delta: number) => void;
  dispose: () => void;
}

interface VehicleInstance {
  info: (typeof FLYING_VEHICLES_DATA)[number];
  meshGroup: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  progress: number;
}

const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();

function createVehicleMesh(accentHex: string): THREE.Group {
  const vehicle = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.2,
  });

  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.1,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.82,
  });

  const glowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });

  // 1. Sleek main fuselage
  const fuselage = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 1.8, 6, 12),
    hullMat,
  );
  fuselage.rotation.x = Math.PI / 2;
  vehicle.add(fuselage);

  // 2. Aerodynamic cockpit canopy
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 14, 10),
    canopyMat,
  );
  canopy.scale.set(0.95, 0.65, 1.7);
  canopy.position.set(0, 0.24, 0.25);
  vehicle.add(canopy);

  // 3. Twin lateral wing / thruster nacelles
  const nacelleGeo = new THREE.BoxGeometry(0.36, 0.18, 1.35);
  const leftNacelle = new THREE.Mesh(nacelleGeo, hullMat);
  leftNacelle.position.set(-0.62, -0.04, -0.15);
  vehicle.add(leftNacelle);

  const rightNacelle = new THREE.Mesh(nacelleGeo, hullMat);
  rightNacelle.position.set(0.62, -0.04, -0.15);
  vehicle.add(rightNacelle);

  // 4. Glowing navigation strips & rear thrusters
  const stripGeo = new THREE.BoxGeometry(0.08, 0.06, 1.15);
  const leftStrip = new THREE.Mesh(stripGeo, glowMat);
  leftStrip.position.set(-0.8, -0.04, -0.15);
  vehicle.add(leftStrip);

  const rightStrip = new THREE.Mesh(stripGeo, glowMat);
  rightStrip.position.set(0.8, -0.04, -0.15);
  vehicle.add(rightStrip);

  const thrusterGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.16, 10);
  const leftThruster = new THREE.Mesh(thrusterGeo, glowMat);
  leftThruster.rotation.x = Math.PI / 2;
  leftThruster.position.set(-0.62, -0.04, -0.88);
  vehicle.add(leftThruster);

  const rightThruster = new THREE.Mesh(thrusterGeo, glowMat);
  rightThruster.rotation.x = Math.PI / 2;
  rightThruster.position.set(0.62, -0.04, -0.88);
  vehicle.add(rightThruster);

  // 5. Front headlight bar
  const headlight = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.08, 0.1),
    glowMat,
  );
  headlight.position.set(0, -0.05, 1.28);
  vehicle.add(headlight);

  return vehicle;
}

function buildFlightCorridor(index: number, altitude: number): THREE.CatmullRomCurve3 {
  if (index === 0) {
    // Wide outer orbital loop avoiding central Neo Tower
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-12, altitude, 34),
        new THREE.Vector3(14, altitude + 1.5, 34),
        new THREE.Vector3(34, altitude, 12),
        new THREE.Vector3(34, altitude - 1.0, -14),
        new THREE.Vector3(12, altitude, -34),
        new THREE.Vector3(-14, altitude + 1.2, -34),
        new THREE.Vector3(-34, altitude, -12),
        new THREE.Vector3(-34, altitude - 0.8, 12),
      ],
      true,
    );
  }
  if (index === 1) {
    // Figure-8 corridor along East-West avenue
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-42, altitude, 12),
        new THREE.Vector3(-12, altitude + 1.5, 12),
        new THREE.Vector3(12, altitude + 2.0, 12),
        new THREE.Vector3(42, altitude, 12),
        new THREE.Vector3(42, altitude - 1.2, -12),
        new THREE.Vector3(12, altitude, -12),
        new THREE.Vector3(-12, altitude + 1.2, -12),
        new THREE.Vector3(-42, altitude - 0.8, -12),
      ],
      true,
    );
  }
  if (index === 2) {
    // North-South express avenue path
    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-12, altitude, -42),
        new THREE.Vector3(-12, altitude + 1.0, 0),
        new THREE.Vector3(-12, altitude, 42),
        new THREE.Vector3(12, altitude + 1.4, 42),
        new THREE.Vector3(12, altitude + 0.8, 0),
        new THREE.Vector3(12, altitude, -42),
      ],
      true,
    );
  }
  // High-altitude diagonal skyway
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-36, altitude, -36),
      new THREE.Vector3(0, altitude + 2.5, -14),
      new THREE.Vector3(36, altitude, 36),
      new THREE.Vector3(14, altitude - 1.5, 36),
      new THREE.Vector3(-36, altitude + 1.0, 14),
    ],
    true,
  );
}

export function createFlyingVehicles(
  selectables: SelectableItem[],
  raycastTargets: THREE.Object3D[],
): FlyingVehicleController {
  const group = new THREE.Group();
  const instances: VehicleInstance[] = [];

  FLYING_VEHICLES_DATA.forEach((info, idx) => {
    const meshGroup = createVehicleMesh(info.color);
    const curve = buildFlightCorridor(idx, info.altitude);

    meshGroup.userData.selectableId = info.id;
    meshGroup.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.selectableId = info.id;
        child.layers.enable(1);
      }
    });

    const initialPos = curve.getPointAt(idx * 0.23);
    meshGroup.position.copy(initialPos);
    group.add(meshGroup);
    raycastTargets.push(meshGroup);

    selectables.push({
      id: info.id,
      kind: 'vehicle',
      name: info.name,
      subtitle: `${info.category} · Balandlik ${Math.round(info.altitude * 6)} m`,
      category: info.category,
      description: info.description,
      accentColor: info.color,
      heightLabel: `${Math.round(info.altitude * 6)} m`,
      targetGroup: meshGroup,
      cameraPosition: [initialPos.x + 12, initialPos.y + 6, initialPos.z + 12],
      cameraTarget: [initialPos.x, initialPos.y, initialPos.z],
      baseHeight: 2.5,
      baseRadius: 2.2,
    });

    instances.push({
      info,
      meshGroup,
      curve,
      progress: idx * 0.23,
    });
  });

  const update = (elapsed: number, delta: number) => {
    for (let i = 0; i < instances.length; i++) {
      const v = instances[i];
      v.progress = (v.progress + delta * v.info.speed * 0.085) % 1;
      v.curve.getPointAt(v.progress, _pos);
      const nextT = (v.progress + 0.008) % 1;
      v.curve.getPointAt(nextT, _look);

      // Gentle hover bob
      _pos.y += Math.sin(elapsed * 2.2 + i * 1.4) * 0.22;
      _look.y += Math.sin(elapsed * 2.2 + i * 1.4) * 0.22;

      v.meshGroup.position.copy(_pos);
      v.meshGroup.lookAt(_look);

      // Keep camera fly-to target synced with moving vehicle position
      const selectable = selectables.find((s) => s.id === v.info.id);
      if (selectable) {
        selectable.cameraTarget = [_pos.x, _pos.y, _pos.z];
        selectable.cameraPosition = [_pos.x + 11, _pos.y + 5.5, _pos.z + 11];
      }
    }
  };

  const dispose = () => {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });
  };

  return { group, update, dispose };
}
