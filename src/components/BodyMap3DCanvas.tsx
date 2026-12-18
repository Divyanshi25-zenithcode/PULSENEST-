import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { BodyRegionId } from '../types/health';

export type CameraPreset = 'front' | 'back' | 'reset';

interface BodyMap3DCanvasProps {
  selectedRegion: BodyRegionId;
  hoveredRegion: BodyRegionId | null;
  onSelectRegion: (region: BodyRegionId) => void;
  onHoverRegion: (region: BodyRegionId | null) => void;
  cameraPresetSignal: { preset: CameraPreset; seq: number };
  zoomDeltaSignal: { delta: number; seq: number };
  reducedMotion: boolean;
  onWebGLError: () => void;
}

interface RegionMeshEntry {
  region: BodyRegionId;
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  edgeMaterial: THREE.LineBasicMaterial;
}

/**
 * Futuristic holographic 3D human figure rendered with Three.js.
 * Supports 360° drag/touch orbit, zoom, front/back presets, raycast hover (cyan) & select (gold).
 * Loaded lazily only when Body Map is opened.
 */
const BodyMap3DCanvas: React.FC<BodyMap3DCanvasProps> = ({
  selectedRegion,
  hoveredRegion,
  onSelectRegion,
  onHoverRegion,
  cameraPresetSignal,
  zoomDeltaSignal,
  reducedMotion,
  onWebGLError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedRef = useRef<BodyRegionId>(selectedRegion);
  const hoveredRef = useRef<BodyRegionId | null>(hoveredRegion);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const entriesRef = useRef<RegionMeshEntry[]>([]);

  selectedRef.current = selectedRegion;
  hoveredRef.current = hoveredRegion;

  // Apply camera presets smoothly
  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const target = new THREE.Vector3(0, 1.05, 0);
    if (cameraPresetSignal.preset === 'back') {
      cam.position.set(0, 1.35, -4.35);
    } else {
      cam.position.set(0, 1.35, 4.35);
    }
    ctrl.target.copy(target);
    ctrl.update();
  }, [cameraPresetSignal]);

  // Apply zoom buttons
  useEffect(() => {
    if (zoomDeltaSignal.seq === 0) return;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    const currentDist = dir.length();
    const nextDist = Math.min(7.2, Math.max(2.3, currentDist + zoomDeltaSignal.delta));
    dir.normalize().multiplyScalar(nextDist);
    cam.position.copy(ctrl.target).add(dir);
    ctrl.update();
  }, [zoomDeltaSignal]);

  // Update highlight colors whenever selection or hover changes
  useEffect(() => {
    const entries = entriesRef.current;
    for (const item of entries) {
      const isSelected = item.region === selectedRegion;
      const isHovered = item.region === hoveredRegion;

      if (isSelected) {
        item.material.color.setHex(0xf5c66c);
        item.material.emissive.setHex(0xd97706);
        item.material.emissiveIntensity = 0.65;
        item.material.opacity = 0.62;
        item.edgeMaterial.color.setHex(0xfef08a);
        item.edgeMaterial.opacity = 0.95;
      } else if (isHovered) {
        item.material.color.setHex(0x22d3ee);
        item.material.emissive.setHex(0x0891b2);
        item.material.emissiveIntensity = 0.55;
        item.material.opacity = 0.54;
        item.edgeMaterial.color.setHex(0x67e8f9);
        item.edgeMaterial.opacity = 0.9;
      } else {
        item.material.color.setHex(0x38bdf8);
        item.material.emissive.setHex(0x0f172a);
        item.material.emissiveIntensity = 0.25;
        item.material.opacity = 0.26;
        item.edgeMaterial.color.setHex(0x7dd3fc);
        item.edgeMaterial.opacity = 0.42;
      }
    }
  }, [selectedRegion, hoveredRegion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onWebGLError();
      return;
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 520;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 4.35);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.3;
    controls.maxDistance = 7.2;
    controls.target.set(0, 1.05, 0);
    controls.update();
    controlsRef.current = controls;

    // Futuristic clinical lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x7dd3fc, 1.35);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf5c66c, 0.9);
    rimLight.position.set(-3, 2, -4);
    scene.add(rimLight);

    // Holographic base pedestal rings
    const pedestalGroup = new THREE.Group();
    const ringGeo1 = new THREE.RingGeometry(0.75, 0.78, 64);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xe9b464,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.y = -0.78;
    pedestalGroup.add(ring1);

    const ringGeo2 = new THREE.RingGeometry(1.02, 1.04, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = -0.78;
    pedestalGroup.add(ring2);
    scene.add(pedestalGroup);

    const bodyGroup = new THREE.Group();
    scene.add(bodyGroup);

    const entries: RegionMeshEntry[] = [];

    const addPart = (
      region: BodyRegionId,
      geometry: THREE.BufferGeometry,
      position: [number, number, number],
      rotation: [number, number, number] = [0, 0, 0]
    ) => {
      const material = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0f172a,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.26,
        roughness: 0.25,
        metalness: 0.1,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.userData.region = region;

      const edges = new THREE.EdgesGeometry(geometry, 24);
      const edgeMaterial = new THREE.LineBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
      });
      const wireframe = new THREE.LineSegments(edges, edgeMaterial);
      mesh.add(wireframe);

      bodyGroup.add(mesh);
      entries.push({ region, mesh, material, edgeMaterial });
    };

    // Sculpt anatomical holographic figure (approx height ~2.85 units centered around y=1.05)
    // Head
    addPart('head', new THREE.SphereGeometry(0.24, 22, 18), [0, 2.38, 0]);
    // Neck
    addPart('neck', new THREE.CylinderGeometry(0.095, 0.11, 0.22, 14), [0, 2.06, 0]);
    // Shoulders
    addPart('shoulders', new THREE.SphereGeometry(0.145, 16, 14), [-0.36, 1.84, 0]);
    addPart('shoulders', new THREE.SphereGeometry(0.145, 16, 14), [0.36, 1.84, 0]);
    // Chest (anterior upper torso)
    addPart('chest', new THREE.CylinderGeometry(0.27, 0.24, 0.48, 18), [0, 1.66, 0.05]);
    // Back (posterior torso plate so rotating 180° highlights Back distinctly)
    addPart('back', new THREE.BoxGeometry(0.46, 0.62, 0.14), [0, 1.52, -0.14]);
    // Abdomen
    addPart('abdomen', new THREE.CylinderGeometry(0.23, 0.22, 0.36, 18), [0, 1.22, 0.04]);
    // Hips
    addPart('hips', new THREE.CylinderGeometry(0.24, 0.25, 0.24, 18), [0, 0.92, 0]);
    // Arms (upper + forearms)
    addPart('arms', new THREE.CapsuleGeometry(0.085, 0.32, 8, 12), [-0.44, 1.52, 0], [0, 0, 0.14]);
    addPart('arms', new THREE.CapsuleGeometry(0.085, 0.32, 8, 12), [0.44, 1.52, 0], [0, 0, -0.14]);
    addPart('arms', new THREE.CapsuleGeometry(0.072, 0.28, 8, 12), [-0.51, 1.12, 0.04], [0, 0, 0.08]);
    addPart('arms', new THREE.CapsuleGeometry(0.072, 0.28, 8, 12), [0.51, 1.12, 0.04], [0, 0, -0.08]);
    // Hands
    addPart('hands', new THREE.SphereGeometry(0.082, 14, 12), [-0.55, 0.84, 0.06]);
    addPart('hands', new THREE.SphereGeometry(0.082, 14, 12), [0.55, 0.84, 0.06]);
    // Legs (thighs + shins)
    addPart('legs', new THREE.CapsuleGeometry(0.115, 0.44, 8, 14), [-0.17, 0.52, 0]);
    addPart('legs', new THREE.CapsuleGeometry(0.115, 0.44, 8, 14), [0.17, 0.52, 0]);
    // Knees
    addPart('knees', new THREE.SphereGeometry(0.105, 16, 14), [-0.17, 0.16, 0.02]);
    addPart('knees', new THREE.SphereGeometry(0.105, 16, 14), [0.17, 0.16, 0.02]);
    // Lower legs (part of legs)
    addPart('legs', new THREE.CapsuleGeometry(0.088, 0.44, 8, 14), [-0.17, -0.22, 0]);
    addPart('legs', new THREE.CapsuleGeometry(0.088, 0.44, 8, 14), [0.17, -0.22, 0]);
    // Feet
    addPart('feet', new THREE.BoxGeometry(0.15, 0.1, 0.28), [-0.17, -0.62, 0.06]);
    addPart('feet', new THREE.BoxGeometry(0.15, 0.1, 0.28), [0.17, -0.62, 0.06]);

    entriesRef.current = entries;

    // Trigger initial highlight colors
    for (const item of entries) {
      if (item.region === selectedRef.current) {
        item.material.color.setHex(0xf5c66c);
        item.material.emissive.setHex(0xd97706);
        item.material.emissiveIntensity = 0.65;
        item.material.opacity = 0.62;
        item.edgeMaterial.color.setHex(0xfef08a);
        item.edgeMaterial.opacity = 0.95;
      }
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const pickRegion = (clientX: number, clientY: number): BodyRegionId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        entries.map((e) => e.mesh),
        false
      );
      if (hits.length > 0) {
        return (hits[0].object.userData.region as BodyRegionId) ?? null;
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const hit = pickRegion(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      if (hit !== hoveredRef.current) {
        onHoverRegion(hit);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved < 6) {
        const hit = pickRegion(e.clientX, e.clientY);
        if (hit) onSelectRegion(hit);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let clock = 0;
    const animate = () => {
      if (!document.hidden) {
        if (!reducedMotion) {
          clock += 0.015;
          pedestalGroup.rotation.y += 0.003;
          ring1.scale.setScalar(1 + Math.sin(clock) * 0.018);
        }
        controls.update();
        renderer.render(scene, camera);
      }
      rafId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      entries.forEach((e) => {
        e.mesh.geometry.dispose();
        e.material.dispose();
        e.edgeMaterial.dispose();
      });
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      renderer.dispose();
    };
  }, [onHoverRegion, onSelectRegion, onWebGLError, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="h-[460px] sm:h-[540px] w-full rounded-2xl touch-none"
      role="img"
      aria-label="Interactive 3D holographic body map. Drag to rotate 360 degrees or use the accessible region buttons below."
    />
  );
};

export default BodyMap3DCanvas;
