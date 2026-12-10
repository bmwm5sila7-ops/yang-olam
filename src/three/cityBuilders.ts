import * as THREE from 'three';
import {
  CITY_LANDMARKS,
  DISTRICT_BUILDING_PROFILES,
  type CityLandmark,
} from '../data/cityData';
import type { ProceduralTextureSet } from './textures';

export interface SelectableItem {
  id: string;
  kind: 'landmark' | 'building' | 'vehicle';
  name: string;
  subtitle: string;
  category: string;
  description: string;
  accentColor: string;
  heightLabel?: string;
  zoneCode?: string;
  targetGroup: THREE.Object3D;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  baseHeight: number;
  baseRadius: number;
}

export interface CityBuildResult {
  root: THREE.Group;
  selectables: SelectableItem[];
  raycastTargets: THREE.Object3D[];
  windowMaterials: THREE.MeshStandardMaterial[];
  neonMaterials: THREE.MeshStandardMaterial[];
  animatedHolograms: THREE.Object3D[];
  instancedSkyline: THREE.InstancedMesh[];
  stars: THREE.Points;
  particles: THREE.Points;
  particlesBasePositions: Float32Array;
  dispose: () => void;
}

export interface CityBuildOptions {
  isMobile: boolean;
  lowPower: boolean;
  textures: ProceduralTextureSet;
  isSoftwareGl: boolean;
}

function registerSelectableGroup(
  group: THREE.Group,
  meta: SelectableItem,
  selectables: SelectableItem[],
  raycastTargets: THREE.Object3D[],
) {
  group.userData.selectableId = meta.id;
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.selectableId = meta.id;
      child.layers.enable(1);
    }
  });
  selectables.push(meta);
  raycastTargets.push(group);
}

function createContactShadow(
  texture: THREE.CanvasTexture,
  size: number,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(size, size);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  return mesh;
}

function buildNeoTower(
  landmark: CityLandmark,
  textures: ProceduralTextureSet,
  windowMaterials: THREE.MeshStandardMaterial[],
  neonMaterials: THREE.MeshStandardMaterial[],
  animatedHolograms: THREE.Object3D[],
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...landmark.position);

  const darkAlloyMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.85,
    roughness: 0.25,
  });

  const glassBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    map: textures.windowTextures[0],
    emissive: new THREE.Color(0x38bdf8),
    emissiveMap: textures.windowTextures[0],
    emissiveIntensity: 1.2,
    metalness: 0.35,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  windowMaterials.push(glassBodyMat);

  const neonMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.6,
    metalness: 0.2,
    roughness: 0.2,
  });
  neonMaterials.push(neonMat);

  const purpleNeonMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: new THREE.Color(0xa855f7),
    emissiveIntensity: 1.5,
    metalness: 0.2,
    roughness: 0.25,
  });
  neonMaterials.push(purpleNeonMat);

  // 1. Stepped octagonal plaza base
  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 8.4, 1.4, 8),
    darkAlloyMat,
  );
  plinth.position.y = 0.7;
  plinth.castShadow = !isSoftwareGl;
  plinth.receiveShadow = true;
  group.add(plinth);

  // 2. Podium ring glow
  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(7.6, 0.14, 12, 48),
    neonMat,
  );
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 1.42;
  group.add(baseRing);

  // 3. Lower structural shaft
  const lowerShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 5.6, 14, 8),
    glassBodyMat,
  );
  lowerShaft.position.y = 8.4;
  lowerShaft.castShadow = !isSoftwareGl;
  lowerShaft.receiveShadow = true;
  group.add(lowerShaft);

  // 4. Vertical structural ribs (4 architectural fins)
  const finGeo = new THREE.BoxGeometry(0.9, 26, 1.4);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const fin = new THREE.Mesh(finGeo, darkAlloyMat);
    fin.position.set(Math.cos(angle) * 4.5, 14.5, Math.sin(angle) * 4.5);
    fin.rotation.y = -angle;
    fin.castShadow = !isSoftwareGl;
    group.add(fin);
  }

  // 5. Mid-level observation deck
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 4.9, 1.8, 16),
    darkAlloyMat,
  );
  deck.position.y = 16.2;
  group.add(deck);

  const deckGlow = new THREE.Mesh(
    new THREE.TorusGeometry(5.7, 0.16, 12, 48),
    purpleNeonMat,
  );
  deckGlow.rotation.x = Math.PI / 2;
  deckGlow.position.y = 16.2;
  group.add(deckGlow);

  // 6. Upper tapered spire shaft
  const upperShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 3.8, 12, 8),
    glassBodyMat,
  );
  upperShaft.position.y = 23.0;
  upperShaft.castShadow = !isSoftwareGl;
  group.add(upperShaft);

  // 7. Rotating orbital crown ring
  const crownGroup = new THREE.Group();
  crownGroup.position.y = 29.8;
  const crownRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.4, 0.14, 12, 40),
    neonMat,
  );
  crownRing.rotation.x = Math.PI / 2.4;
  crownGroup.add(crownRing);
  animatedHolograms.push(crownGroup);
  group.add(crownGroup);

  // 8. Needle antenna spire + beacon tip
  const spire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.55, 8.5, 8),
    darkAlloyMat,
  );
  spire.position.y = 33.2;
  group.add(spire);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), neonMat);
  beacon.position.y = 37.6;
  group.add(beacon);

  group.add(createContactShadow(textures.contactShadowTexture, 19));
  return group;
}

function buildTechDistrict(
  landmark: CityLandmark,
  textures: ProceduralTextureSet,
  windowMaterials: THREE.MeshStandardMaterial[],
  neonMaterials: THREE.MeshStandardMaterial[],
  animatedHolograms: THREE.Object3D[],
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...landmark.position);

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.78,
    roughness: 0.28,
  });

  const facadeMat = new THREE.MeshStandardMaterial({
    color: 0x172554,
    map: textures.windowTextures[2],
    emissive: new THREE.Color(0x818cf8),
    emissiveMap: textures.windowTextures[2],
    emissiveIntensity: 1.15,
    metalness: 0.3,
    roughness: 0.22,
  });
  windowMaterials.push(facadeMat);

  const indigoNeon = new THREE.MeshStandardMaterial({
    color: 0x818cf8,
    emissive: new THREE.Color(0x818cf8),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  neonMaterials.push(indigoNeon);

  // 1. Tech campus foundation deck
  const base = new THREE.Mesh(new THREE.BoxGeometry(15, 1.0, 13), titaniumMat);
  base.position.y = 0.5;
  base.receiveShadow = true;
  group.add(base);

  // 2. Main stepped research tower
  const towerA = new THREE.Mesh(new THREE.BoxGeometry(5.8, 19, 5.8), facadeMat);
  towerA.position.set(-3.2, 10, -1.8);
  towerA.castShadow = !isSoftwareGl;
  group.add(towerA);

  // 3. Secondary lab tower
  const towerB = new THREE.Mesh(new THREE.BoxGeometry(5.2, 14, 5.2), facadeMat);
  towerB.position.set(3.4, 7.5, 2.0);
  towerB.castShadow = !isSoftwareGl;
  group.add(towerB);

  // 4. Elevated sky-corridor linking the two towers
  const skyLink = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.8, 2.6), titaniumMat);
  skyLink.position.set(0.2, 10.5, 0.2);
  skyLink.rotation.y = -0.45;
  group.add(skyLink);

  const linkStrip = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.25, 2.75), indigoNeon);
  linkStrip.position.copy(skyLink.position);
  linkStrip.rotation.copy(skyLink.rotation);
  group.add(linkStrip);

  // 5. Slanted rooftop solar fin array
  const solarFin = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.3, 4.8), titaniumMat);
  solarFin.position.set(-3.2, 20.1, -1.8);
  solarFin.rotation.x = 0.25;
  group.add(solarFin);

  // 6. Floating holographic cube above lab tower
  const holoCube = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.3, 0),
    indigoNeon,
  );
  holoCube.position.set(3.4, 16.5, 2.0);
  animatedHolograms.push(holoCube);
  group.add(holoCube);

  // 7. Facade digital billboard
  const boardMat = new THREE.MeshStandardMaterial({
    map: textures.billboardTextures[1],
    emissive: new THREE.Color(0x34d399),
    emissiveMap: textures.billboardTextures[1],
    emissiveIntensity: 1.0,
    roughness: 0.25,
  });
  neonMaterials.push(boardMat);
  const billboard = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.4), boardMat);
  billboard.position.set(-3.2, 13.5, 1.15);
  group.add(billboard);

  group.add(createContactShadow(textures.contactShadowTexture, 18));
  return group;
}

function buildSkyBridge(
  landmark: CityLandmark,
  textures: ProceduralTextureSet,
  neonMaterials: THREE.MeshStandardMaterial[],
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...landmark.position);

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.88,
    roughness: 0.22,
  });

  const cyanNeon = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });
  neonMaterials.push(cyanNeon);

  // 1. Twin bridge pylons
  const pylonGeo = new THREE.BoxGeometry(1.8, 12.5, 4.4);
  const leftPylon = new THREE.Mesh(pylonGeo, steelMat);
  leftPylon.position.set(-9, 6.25, 0);
  leftPylon.castShadow = !isSoftwareGl;
  group.add(leftPylon);

  const rightPylon = new THREE.Mesh(pylonGeo, steelMat);
  rightPylon.position.set(9, 6.25, 0);
  rightPylon.castShadow = !isSoftwareGl;
  group.add(rightPylon);

  // 2. Elevated road deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(22, 0.85, 4.6), steelMat);
  deck.position.set(0, 6.0, 0);
  deck.castShadow = !isSoftwareGl;
  deck.receiveShadow = true;
  group.add(deck);

  // 3. Glowing neon deck rails
  const railGeo = new THREE.BoxGeometry(22.2, 0.2, 0.22);
  const railFront = new THREE.Mesh(railGeo, cyanNeon);
  railFront.position.set(0, 6.55, 2.2);
  group.add(railFront);

  const railBack = new THREE.Mesh(railGeo, cyanNeon);
  railBack.position.set(0, 6.55, -2.2);
  group.add(railBack);

  // 4. Twin parabolic TubeGeometry arches
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-10, 6.2, 0),
    new THREE.Vector3(-5, 11.8, 0),
    new THREE.Vector3(0, 13.6, 0),
    new THREE.Vector3(5, 11.8, 0),
    new THREE.Vector3(10, 6.2, 0),
  ]);
  const archGeo = new THREE.TubeGeometry(archCurve, 32, 0.28, 10, false);

  const archFront = new THREE.Mesh(archGeo, cyanNeon);
  archFront.position.z = 2.0;
  group.add(archFront);

  const archBack = new THREE.Mesh(archGeo, cyanNeon);
  archBack.position.z = -2.0;
  group.add(archBack);

  // 5. Vertical suspension cables
  const cableGeo = new THREE.CylinderGeometry(0.05, 0.05, 5.8, 6);
  for (let x = -6; x <= 6; x += 3) {
    const hScale = 1 - Math.abs(x) / 14;
    const cableF = new THREE.Mesh(cableGeo, steelMat);
    cableF.scale.y = hScale;
    cableF.position.set(x, 6.4 + 2.8 * hScale, 2.0);
    group.add(cableF);

    const cableB = new THREE.Mesh(cableGeo, steelMat);
    cableB.scale.y = hScale;
    cableB.position.set(x, 6.4 + 2.8 * hScale, -2.0);
    group.add(cableB);
  }

  // 6. Approach ramps
  const rampGeo = new THREE.BoxGeometry(6.5, 0.7, 4.4);
  const leftRamp = new THREE.Mesh(rampGeo, steelMat);
  leftRamp.position.set(-13.5, 3.3, 0);
  leftRamp.rotation.z = 0.72;
  group.add(leftRamp);

  const rightRamp = new THREE.Mesh(rampGeo, steelMat);
  rightRamp.position.set(13.5, 3.3, 0);
  rightRamp.rotation.z = -0.72;
  group.add(rightRamp);

  group.add(createContactShadow(textures.contactShadowTexture, 24));
  return group;
}

function buildDigitalPlaza(
  landmark: CityLandmark,
  textures: ProceduralTextureSet,
  neonMaterials: THREE.MeshStandardMaterial[],
  animatedHolograms: THREE.Object3D[],
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...landmark.position);

  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.6,
    roughness: 0.35,
  });

  const purpleNeon = new THREE.MeshStandardMaterial({
    color: 0xc084fc,
    emissive: new THREE.Color(0xc084fc),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  neonMaterials.push(purpleNeon);

  // 1. Circular stepped amphitheater floor
  const plazaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(8.8, 9.5, 0.6, 32),
    slateMat,
  );
  plazaBase.position.y = 0.3;
  plazaBase.receiveShadow = true;
  group.add(plazaBase);

  const plazaRing = new THREE.Mesh(
    new THREE.TorusGeometry(8.2, 0.14, 10, 48),
    purpleNeon,
  );
  plazaRing.rotation.x = Math.PI / 2;
  plazaRing.position.y = 0.62;
  group.add(plazaRing);

  // 2. Central kinetic sculpture
  const sculpturePedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 2.2, 2.2, 8),
    slateMat,
  );
  sculpturePedestal.position.y = 1.6;
  group.add(sculpturePedestal);

  const holoRing = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.6, 0.22, 64, 10),
    purpleNeon,
  );
  holoRing.position.y = 5.4;
  animatedHolograms.push(holoRing);
  group.add(holoRing);

  // 3. Three curved digital billboard totems around the square
  const totemPositions: [number, number, number][] = [
    [-5.4, 0, -3.5],
    [5.4, 0, -3.5],
    [0, 0, 5.8],
  ];

  totemPositions.forEach(([tx, , tz], idx) => {
    const totemPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 6.2, 0.6),
      slateMat,
    );
    totemPillar.position.set(tx, 3.4, tz);
    totemPillar.lookAt(0, 3.4, 0);
    group.add(totemPillar);

    const tex = textures.billboardTextures[idx % textures.billboardTextures.length];
    const screenMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    });
    neonMaterials.push(screenMat);

    const screen = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.6, 0.28), screenMat);
    screen.position.set(tx, 5.0, tz);
    screen.lookAt(0, 5.0, 0);
    group.add(screen);
  });

  group.add(createContactShadow(textures.contactShadowTexture, 20));
  return group;
}

function buildTransportHub(
  landmark: CityLandmark,
  textures: ProceduralTextureSet,
  neonMaterials: THREE.MeshStandardMaterial[],
  animatedHolograms: THREE.Object3D[],
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(...landmark.position);

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.8,
    roughness: 0.22,
  });

  const domeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f766e,
    metalness: 0.2,
    roughness: 0.12,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.78,
  });

  const emeraldNeon = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: new THREE.Color(0x34d399),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  neonMaterials.push(emeraldNeon);

  // 1. Terminal apron base
  const apron = new THREE.Mesh(
    new THREE.CylinderGeometry(9.2, 10.0, 0.8, 24),
    hullMat,
  );
  apron.position.y = 0.4;
  apron.receiveShadow = true;
  group.add(apron);

  // 2. Aerodynamic terminal dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    domeGlassMat,
  );
  dome.position.y = 0.8;
  dome.scale.set(1.2, 0.78, 1.0);
  group.add(dome);

  // 3. Structural dome ribs
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(5.3, 0.14, 8, 32, Math.PI),
      hullMat,
    );
    rib.position.y = 0.8;
    rib.rotation.y = (i * Math.PI) / 4;
    rib.scale.set(1.2, 0.78, 1.0);
    group.add(rib);
  }

  // 4. Twin cantilevered skyport landing pads
  const padOffsets: [number, number, number][] = [
    [-6.6, 5.2, 2.2],
    [6.6, 6.4, -2.2],
  ];
  padOffsets.forEach(([px, py, pz]) => {
    const support = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.8, py, 10),
      hullMat,
    );
    support.position.set(px, py / 2, pz);
    support.castShadow = !isSoftwareGl;
    group.add(support);

    const padDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.8, 2.5, 0.35, 24),
      hullMat,
    );
    padDisc.position.set(px, py, pz);
    group.add(padDisc);

    const padGlow = new THREE.Mesh(
      new THREE.TorusGeometry(2.5, 0.12, 8, 32),
      emeraldNeon,
    );
    padGlow.rotation.x = Math.PI / 2;
    padGlow.position.set(px, py + 0.2, pz);
    group.add(padGlow);
  });

  // 5. Rotating radar beacon
  const beaconGroup = new THREE.Group();
  beaconGroup.position.set(0, 5.6, 0);
  const beaconBar = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.25, 0.25),
    emeraldNeon,
  );
  beaconGroup.add(beaconBar);
  animatedHolograms.push(beaconGroup);
  group.add(beaconGroup);

  group.add(createContactShadow(textures.contactShadowTexture, 21));
  return group;
}

function buildDistrictBuilding(
  id: string,
  profileIndex: number,
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  texIndex: number,
  hasBillboard: boolean,
  billboardIndex: number,
  textures: ProceduralTextureSet,
  windowMaterials: THREE.MeshStandardMaterial[],
  neonMaterials: THREE.MeshStandardMaterial[],
  isSoftwareGl: boolean,
): { group: THREE.Group; meta: SelectableItem } {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const profile =
    DISTRICT_BUILDING_PROFILES[profileIndex % DISTRICT_BUILDING_PROFILES.length];

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.78,
    roughness: 0.3,
  });

  const accentHex = texIndex === 0 ? 0x38bdf8 : texIndex === 1 ? 0x22d3ee : 0x818cf8;
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    map: textures.windowTextures[texIndex % textures.windowTextures.length],
    emissive: new THREE.Color(accentHex),
    emissiveMap: textures.windowTextures[texIndex % textures.windowTextures.length],
    emissiveIntensity: 1.05,
    metalness: 0.4,
    roughness: 0.25,
  });
  windowMaterials.push(bodyMat);

  const trimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: new THREE.Color(accentHex),
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  neonMaterials.push(trimMat);

  // 1. Base podium
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.9, 1.4, depth + 0.9),
    frameMat,
  );
  podium.position.y = 0.7;
  podium.receiveShadow = true;
  group.add(podium);

  // 2. Main tower shaft
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    bodyMat,
  );
  shaft.position.y = height / 2 + 1.4;
  shaft.castShadow = !isSoftwareGl;
  shaft.receiveShadow = true;
  group.add(shaft);

  // 3. Stepped crown cap
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.68, 1.6, depth * 0.68),
    frameMat,
  );
  crown.position.y = height + 2.2;
  group.add(crown);

  const crownGlow = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.72, 0.22, depth * 0.72),
    trimMat,
  );
  crownGlow.position.y = height + 1.45;
  group.add(crownGlow);

  // 4. Optional antenna mast
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.14, 3.2, 6),
    frameMat,
  );
  mast.position.y = height + 4.4;
  group.add(mast);

  // 5. Optional illuminated facade billboard
  if (hasBillboard) {
    const tex =
      textures.billboardTextures[billboardIndex % textures.billboardTextures.length];
    const bMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.95,
      roughness: 0.25,
    });
    neonMaterials.push(bMat);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.85, 2.2), bMat);
    board.position.set(0, Math.min(height * 0.55, 11), depth / 2 + 0.08);
    group.add(board);
  }

  group.add(createContactShadow(textures.contactShadowTexture, Math.max(width, depth) * 2.2));

  const camOffset = 14 + height * 0.4;
  const meta: SelectableItem = {
    id,
    kind: 'building',
    name: profile.name,
    subtitle: `${profile.category} · ${Math.round(height * 11)} m`,
    category: profile.category,
    description: profile.description,
    accentColor: `#${accentHex.toString(16).padStart(6, '0')}`,
    heightLabel: `${Math.round(height * 11)} m`,
    targetGroup: group,
    cameraPosition: [x + camOffset, Math.max(12, height * 0.85), z + camOffset],
    cameraTarget: [x, height * 0.5, z],
    baseHeight: height + 4,
    baseRadius: Math.max(width, depth) * 0.85,
  };

  return { group, meta };
}

function buildNeonRoadNetwork(
  root: THREE.Group,
  textures: ProceduralTextureSet,
  neonMaterials: THREE.MeshStandardMaterial[],
) {
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x060a17,
    metalness: 0.35,
    roughness: 0.82,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(170, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  root.add(ground);

  // Subtle radial grid lines on ground (offset Y = 0.02 + polygonOffset)
  const gridMat = new THREE.MeshBasicMaterial({
    color: 0x1e3a8a,
    transparent: true,
    opacity: 0.28,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const ringRadii = [16, 32, 48, 66];
  ringRadii.forEach((r) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r + 0.12, 64), gridMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.025;
    root.add(ring);
  });

  // Main perpendicular avenues
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.roadTexture,
    emissive: new THREE.Color(0x0284c7),
    emissiveMap: textures.roadTexture,
    emissiveIntensity: 0.65,
    roughness: 0.55,
    metalness: 0.25,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  neonMaterials.push(roadMat);

  const roadOffsets = [-12, 12];
  roadOffsets.forEach((offset) => {
    const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 130), roadMat);
    roadNS.rotation.x = -Math.PI / 2;
    roadNS.position.set(offset, 0.04, 0);
    root.add(roadNS);

    const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 130), roadMat);
    roadEW.rotation.x = -Math.PI / 2;
    roadEW.rotation.z = Math.PI / 2;
    roadEW.position.set(0, 0.045, offset);
    root.add(roadEW);
  });

  // Glowing intersection markers
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  neonMaterials.push(nodeMat);

  roadOffsets.forEach((rx) => {
    roadOffsets.forEach((rz) => {
      const nodeRing = new THREE.Mesh(
        new THREE.RingGeometry(2.5, 2.85, 24),
        nodeMat,
      );
      nodeRing.rotation.x = -Math.PI / 2;
      nodeRing.position.set(rx, 0.06, rz);
      root.add(nodeRing);
    });
  });
}

function buildInstancedSkyline(
  root: THREE.Group,
  textures: ProceduralTextureSet,
  windowMaterials: THREE.MeshStandardMaterial[],
  isMobile: boolean,
  lowPower: boolean,
): THREE.InstancedMesh[] {
  const countPerBatch = lowPower ? 26 : isMobile ? 38 : 65;
  const meshes: THREE.InstancedMesh[] = [];
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  for (let batch = 0; batch < 2; batch++) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      map: textures.windowTextures[batch % textures.windowTextures.length],
      emissive: new THREE.Color(batch === 0 ? 0x38bdf8 : 0x818cf8),
      emissiveMap: textures.windowTextures[batch % textures.windowTextures.length],
      emissiveIntensity: 0.9,
      metalness: 0.45,
      roughness: 0.3,
    });
    windowMaterials.push(mat);

    const inst = new THREE.InstancedMesh(boxGeo, mat, countPerBatch);
    let idx = 0;
    let seed = batch * 197 + 13;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    while (idx < countPerBatch) {
      const angle = rand() * Math.PI * 2;
      const radius = 36 + rand() * 58;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      // Avoid main roads and landmarks
      if (Math.abs(Math.abs(x) - 12) < 5.5 || Math.abs(Math.abs(z) - 12) < 5.5) {
        continue;
      }

      const w = 3.2 + rand() * 3.8;
      const d = 3.2 + rand() * 3.8;
      const h = 8 + rand() * (radius > 62 ? 26 : 19);

      dummy.position.set(x, h / 2, z);
      dummy.rotation.set(0, Math.floor(rand() * 4) * (Math.PI / 2), 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);

      tint.setHSL(0.56 + rand() * 0.14, 0.28, 0.55 + rand() * 0.25);
      inst.setColorAt(idx, tint);
      idx++;
    }

    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
    meshes.push(inst);
  }

  return meshes;
}

function buildStarsAndParticles(
  root: THREE.Group,
  isMobile: boolean,
  lowPower: boolean,
) {
  const starCount = lowPower ? 240 : isMobile ? 380 : 720;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.85 + 0.15);
    const r = 130 + Math.random() * 60;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 12;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe0f2fe,
    size: 0.75,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  root.add(stars);

  const pCount = lowPower ? 90 : isMobile ? 160 : 320;
  const pPos = new Float32Array(pCount * 3);
  const pColors = new Float32Array(pCount * 3);
  const c1 = new THREE.Color(0x38bdf8);
  const c2 = new THREE.Color(0xc084fc);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 110;
    pPos[i * 3 + 1] = 2 + Math.random() * 38;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 110;

    const c = i % 2 === 0 ? c1 : c2;
    pColors[i * 3] = c.r;
    pColors[i * 3 + 1] = c.g;
    pColors[i * 3 + 2] = c.b;
  }
  const particlesBasePositions = new Float32Array(pPos);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.42,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  root.add(particles);

  return { stars, particles, particlesBasePositions };
}

export function buildFuturisticCity(options: CityBuildOptions): CityBuildResult {
  const { isMobile, lowPower, textures, isSoftwareGl } = options;
  const root = new THREE.Group();
  const selectables: SelectableItem[] = [];
  const raycastTargets: THREE.Object3D[] = [];
  const windowMaterials: THREE.MeshStandardMaterial[] = [];
  const neonMaterials: THREE.MeshStandardMaterial[] = [];
  const animatedHolograms: THREE.Object3D[] = [];

  buildNeonRoadNetwork(root, textures, neonMaterials);

  // Build the 5 required interactive landmarks
  const landmarkMap: Record<string, THREE.Group> = {
    'neo-tower': buildNeoTower(
      CITY_LANDMARKS[0],
      textures,
      windowMaterials,
      neonMaterials,
      animatedHolograms,
      isSoftwareGl,
    ),
    'tech-district': buildTechDistrict(
      CITY_LANDMARKS[1],
      textures,
      windowMaterials,
      neonMaterials,
      animatedHolograms,
      isSoftwareGl,
    ),
    'sky-bridge': buildSkyBridge(
      CITY_LANDMARKS[2],
      textures,
      neonMaterials,
      isSoftwareGl,
    ),
    'digital-plaza': buildDigitalPlaza(
      CITY_LANDMARKS[3],
      textures,
      neonMaterials,
      animatedHolograms,
    ),
    'transport-hub': buildTransportHub(
      CITY_LANDMARKS[4],
      textures,
      neonMaterials,
      animatedHolograms,
      isSoftwareGl,
    ),
  };

  CITY_LANDMARKS.forEach((lm) => {
    const group = landmarkMap[lm.id];
    if (!group) return;
    root.add(group);
    registerSelectableGroup(
      group,
      {
        id: lm.id,
        kind: 'landmark',
        name: lm.name,
        subtitle: lm.subtitle,
        category: lm.category,
        description: lm.description,
        accentColor: lm.accentColor,
        heightLabel: lm.heightLabel,
        zoneCode: lm.zoneCode,
        targetGroup: group,
        cameraPosition: lm.cameraPosition,
        cameraTarget: lm.cameraTarget,
        baseHeight: lm.id === 'neo-tower' ? 38 : 22,
        baseRadius: lm.id === 'sky-bridge' ? 13 : 9.5,
      },
      selectables,
      raycastTargets,
    );
  });

  // Build clickable mid-city district skyscrapers
  const midCitySpecs: Array<{
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    tex: number;
    board: boolean;
  }> = [
    { x: -24, z: 0, w: 5.2, d: 5.2, h: 21, tex: 0, board: true },
    { x: 24, z: 0, w: 5.5, d: 4.8, h: 23, tex: 1, board: true },
    { x: 0, z: -26, w: 5.8, d: 5.0, h: 24, tex: 2, board: true },
    { x: 0, z: 26, w: 5.0, d: 5.0, h: 19, tex: 0, board: false },
    { x: -34, z: 12, w: 4.6, d: 4.6, h: 16, tex: 1, board: false },
    { x: 34, z: -8, w: 4.8, d: 4.8, h: 18, tex: 2, board: false },
    { x: -16, z: -34, w: 5.0, d: 4.4, h: 20, tex: 0, board: true },
    { x: 18, z: 34, w: 4.6, d: 4.6, h: 17, tex: 1, board: false },
  ];

  midCitySpecs.forEach((spec, idx) => {
    const { group, meta } = buildDistrictBuilding(
      `district-building-${idx}`,
      idx,
      spec.x,
      spec.z,
      spec.w,
      spec.d,
      spec.h,
      spec.tex,
      spec.board,
      idx,
      textures,
      windowMaterials,
      neonMaterials,
      isSoftwareGl,
    );
    root.add(group);
    registerSelectableGroup(group, meta, selectables, raycastTargets);
  });

  const instancedSkyline = buildInstancedSkyline(
    root,
    textures,
    windowMaterials,
    isMobile,
    lowPower,
  );

  const { stars, particles, particlesBasePositions } = buildStarsAndParticles(
    root,
    isMobile,
    lowPower,
  );

  return {
    root,
    selectables,
    raycastTargets,
    windowMaterials,
    neonMaterials,
    animatedHolograms,
    instancedSkyline,
    stars,
    particles,
    particlesBasePositions,
    dispose: () => {
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    },
  };
}
