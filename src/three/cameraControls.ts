import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CENTER_CAMERA_VIEW, DEFAULT_CAMERA_VIEW } from '../data/cityData';

export interface CameraRigController {
  controls: OrbitControls;
  flyTo: (position: [number, number, number], target: [number, number, number]) => void;
  resetView: () => void;
  focusCenter: () => void;
  setSpeed: (speed: number) => void;
  setAutoRotate: (enabled: boolean) => void;
  update: (delta: number) => void;
  dispose: () => void;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

export function createCameraRig(
  camera: THREE.PerspectiveCamera,
  domElement: HTMLElement,
  isSoftwareGl: boolean,
): CameraRigController {
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.rotateSpeed = 0.75;
  controls.zoomSpeed = 0.9;
  controls.panSpeed = 0.75;
  controls.minDistance = 12;
  controls.maxDistance = 128;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI * 0.465;
  controls.screenSpacePanning = false;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.45;

  camera.position.set(...DEFAULT_CAMERA_VIEW.position);
  controls.target.set(...DEFAULT_CAMERA_VIEW.target);
  controls.update();

  let transitioning = false;

  const cancelTransition = () => {
    transitioning = false;
  };
  controls.addEventListener('start', cancelTransition);

  const flyTo = (
    position: [number, number, number],
    target: [number, number, number],
  ) => {
    _desiredPos.set(position[0], position[1], position[2]);
    _desiredTarget.set(target[0], target[1], target[2]);
    transitioning = true;
  };

  const resetView = () => {
    flyTo(DEFAULT_CAMERA_VIEW.position, DEFAULT_CAMERA_VIEW.target);
  };

  const focusCenter = () => {
    flyTo(CENTER_CAMERA_VIEW.position, CENTER_CAMERA_VIEW.target);
  };

  const setSpeed = (speed: number) => {
    const clamped = THREE.MathUtils.clamp(speed, 0.3, 2.2);
    controls.rotateSpeed = 0.75 * clamped;
    controls.zoomSpeed = 0.9 * clamped;
    controls.panSpeed = 0.75 * clamped;
  };

  const setAutoRotate = (enabled: boolean) => {
    controls.autoRotate = !isSoftwareGl && enabled;
  };

  const update = (delta: number) => {
    if (transitioning) {
      const lambda = 4.2;
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        _desiredPos.x,
        lambda,
        delta,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        _desiredPos.y,
        lambda,
        delta,
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        _desiredPos.z,
        lambda,
        delta,
      );

      controls.target.x = THREE.MathUtils.damp(
        controls.target.x,
        _desiredTarget.x,
        lambda,
        delta,
      );
      controls.target.y = THREE.MathUtils.damp(
        controls.target.y,
        _desiredTarget.y,
        lambda,
        delta,
      );
      controls.target.z = THREE.MathUtils.damp(
        controls.target.z,
        _desiredTarget.z,
        lambda,
        delta,
      );

      if (
        camera.position.distanceTo(_desiredPos) < 0.25 &&
        controls.target.distanceTo(_desiredTarget) < 0.15
      ) {
        transitioning = false;
      }
    }

    // Clamp target height above ground
    if (controls.target.y < 0.5) controls.target.y = 0.5;
    controls.update();
  };

  const dispose = () => {
    controls.removeEventListener('start', cancelTransition);
    controls.dispose();
  };

  return {
    controls,
    flyTo,
    resetView,
    focusCenter,
    setSpeed,
    setAutoRotate,
    update,
    dispose,
  };
}
