import * as THREE from 'three';
import type { SelectableItem } from './cityBuilders';

export interface InteractionController {
  highlightItem: (item: SelectableItem | null) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function createCityInteractions(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  selectables: SelectableItem[],
  raycastTargets: THREE.Object3D[],
  onSelect: (item: SelectableItem | null) => void,
): InteractionController {
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);

  const pointer = new THREE.Vector2();
  const selectableMap = new Map<string, SelectableItem>();
  selectables.forEach((s) => selectableMap.set(s.id, s));

  // Selection highlight ring placed beneath/around selected object
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const selectionRing = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1.0, 48),
    ringMat,
  );
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.visible = false;
  scene.add(selectionRing);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const selectionHalo = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 1.0, 1.0, 32, 1, true),
    haloMat,
  );
  selectionHalo.visible = false;
  scene.add(selectionHalo);

  let activeItem: SelectableItem | null = null;
  let downX = 0;
  let downY = 0;
  let lastHoverCheck = 0;

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  };

  const pickAt = (clientX: number, clientY: number): SelectableItem | null => {
    updatePointer(clientX, clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(raycastTargets, true);
    if (hits.length === 0) return null;

    let obj: THREE.Object3D | null = hits[0].object;
    while (obj) {
      const id = obj.userData?.selectableId as string | undefined;
      if (id && selectableMap.has(id)) {
        return selectableMap.get(id) ?? null;
      }
      obj = obj.parent;
    }
    return null;
  };

  const highlightItem = (item: SelectableItem | null) => {
    activeItem = item;
    if (!item) {
      selectionRing.visible = false;
      selectionHalo.visible = false;
      return;
    }

    const accent = new THREE.Color(item.accentColor);
    ringMat.color.copy(accent);
    haloMat.color.copy(accent);

    const r = Math.max(2.2, item.baseRadius);
    selectionRing.scale.set(r, r, 1);
    selectionRing.visible = true;

    if (item.kind === 'vehicle') {
      selectionHalo.visible = false;
    } else {
      selectionHalo.scale.set(r * 0.92, Math.min(item.baseHeight * 0.45, 10), r * 0.92);
      selectionHalo.visible = true;
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    downX = e.clientX;
    downY = e.clientY;
  };

  const onPointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist > 6) return; // Ignore orbit drags
    const picked = pickAt(e.clientX, e.clientY);
    highlightItem(picked);
    onSelect(picked);
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 55) return;
    lastHoverCheck = now;
    const hit = pickAt(e.clientX, e.clientY);
    domElement.style.cursor = hit ? 'pointer' : 'grab';
  };

  domElement.addEventListener('pointerdown', onPointerDown);
  domElement.addEventListener('pointerup', onPointerUp);
  domElement.addEventListener('pointermove', onPointerMove);

  const update = (elapsed: number) => {
    if (!activeItem) return;
    const pos = activeItem.targetGroup.position;
    const pulse = 1 + Math.sin(elapsed * 3.5) * 0.05;
    const baseR = Math.max(2.2, activeItem.baseRadius);

    selectionRing.position.set(
      pos.x,
      activeItem.kind === 'vehicle' ? pos.y - 0.6 : 0.14,
      pos.z,
    );
    selectionRing.scale.set(baseR * pulse, baseR * pulse, 1);

    if (selectionHalo.visible) {
      const h = Math.min(activeItem.baseHeight * 0.45, 10);
      selectionHalo.position.set(pos.x, h * 0.5, pos.z);
    }
  };

  const dispose = () => {
    domElement.removeEventListener('pointerdown', onPointerDown);
    domElement.removeEventListener('pointerup', onPointerUp);
    domElement.removeEventListener('pointermove', onPointerMove);
    selectionRing.geometry.dispose();
    ringMat.dispose();
    selectionHalo.geometry.dispose();
    haloMat.dispose();
  };

  return {
    highlightItem,
    update,
    dispose,
  };
}
