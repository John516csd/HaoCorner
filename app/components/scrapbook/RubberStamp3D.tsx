"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { DeskTheme } from "./DeskContext";
import type { StampPreset } from "./stamp-presets";

export type RubberStamp3DHandle = {
  move: (clientX: number, clientY: number) => void;
  hide: () => void;
  pressDown: (
    clientX: number,
    clientY: number,
    rotationDeg: number,
    onImpact: () => void
  ) => void;
  release: () => void;
  tapStamp: (
    clientX: number,
    clientY: number,
    rotationDeg: number,
    onImpact: () => void
  ) => void;
};

interface RubberStamp3DProps {
  apiRef: React.MutableRefObject<RubberStamp3DHandle | null>;
  preset: StampPreset;
  theme: DeskTheme;
  onFallback?: () => void;
}

type StampMode =
  | "hidden"
  | "hover"
  | "pressing"
  | "holding"
  | "lifting"
  | "tap-in"
  | "tap-hold"
  | "tap-out";

const HOVER_HEIGHT = 54;
const TAP_HEIGHT = 90;
const BASE_PITCH = 0.46;
const BASE_ROLL = -0.07;

function drawWoodBase(ctx: CanvasRenderingContext2D, size: number) {
  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, "#c28a56");
  bg.addColorStop(0.45, "#a36c3e");
  bg.addColorStop(1, "#b47b49");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Cathedral & natural wood grain waves
  for (let i = 0; i < 96; i++) {
    const y = (i / 96) * size;
    const amp = 6 + Math.sin(i * 0.27) * 4.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 16) {
      const wave =
        Math.sin((x / size) * Math.PI * 2 + i * 0.22) * amp +
        Math.cos((x / size) * Math.PI * 4 - i * 0.14) * 1.8;
      ctx.lineTo(x, y + wave);
    }
    ctx.strokeStyle =
      i % 3 === 0
        ? "rgba(68, 34, 14, 0.14)"
        : i % 5 === 0
          ? "rgba(244, 208, 166, 0.11)"
          : "rgba(92, 49, 22, 0.08)";
    ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.1;
    ctx.stroke();
  }

  // Fine wood fiber pores
  for (let i = 0; i < 480; i++) {
    const x = (i * 73) % size;
    const y = (i * 131) % size;
    const len = 12 + (i % 28);
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(54, 24, 9, 0.09)" : "rgba(255, 226, 188, 0.05)";
    ctx.fillRect(x, y, len, 1.1);
  }
}

function createWoodTextures() {
  const size = 512;

  // Color albedo map
  const mapCanvas = document.createElement("canvas");
  mapCanvas.width = size;
  mapCanvas.height = size;
  const mapCtx = mapCanvas.getContext("2d")!;
  drawWoodBase(mapCtx, size);

  // Matching bump & roughness maps
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d")!;
  bumpCtx.fillStyle = "#888888";
  bumpCtx.fillRect(0, 0, size, size);

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext("2d")!;
  roughCtx.fillStyle = "#909090";
  roughCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 96; i++) {
    const y = (i / 96) * size;
    const amp = 6 + Math.sin(i * 0.27) * 4.5;
    bumpCtx.beginPath();
    roughCtx.beginPath();
    bumpCtx.moveTo(0, y);
    roughCtx.moveTo(0, y);
    for (let x = 0; x <= size; x += 16) {
      const wave =
        Math.sin((x / size) * Math.PI * 2 + i * 0.22) * amp +
        Math.cos((x / size) * Math.PI * 4 - i * 0.14) * 1.8;
      bumpCtx.lineTo(x, y + wave);
      roughCtx.lineTo(x, y + wave);
    }
    bumpCtx.strokeStyle =
      i % 3 === 0 ? "rgba(40,40,40,0.22)" : "rgba(220,220,220,0.14)";
    bumpCtx.lineWidth = 1.6;
    bumpCtx.stroke();

    roughCtx.strokeStyle =
      i % 3 === 0 ? "rgba(180,180,180,0.2)" : "rgba(110,110,110,0.15)";
    roughCtx.lineWidth = 1.8;
    roughCtx.stroke();
  }

  const map = new THREE.CanvasTexture(mapCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

function createWoodTopTexture(preset: StampPreset): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  drawWoodBase(ctx, size);

  const isRound = Math.abs(preset.width - preset.height) < 8;
  const burnColor = "rgba(56, 26, 10, 0.72)";
  const softBurn = "rgba(64, 30, 12, 0.45)";

  ctx.save();
  ctx.strokeStyle = burnColor;
  ctx.fillStyle = burnColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (isRound) {
    // Laser-etched concentric ring & curved/horizontal pyrography label on round top
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 256, 206, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = softBurn;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(256, 256, 190, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = "700 22px monospace";
    ctx.fillText("HAO CORNER", 256, 148);
    ctx.font = "800 26px Georgia, serif";
    ctx.fillText(preset.label.toUpperCase(), 256, 368);
  } else {
    // Laser-etched border & label on rectangular wooden top
    ctx.lineWidth = 5;
    ctx.strokeRect(36, 48, 440, 416);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = softBurn;
    ctx.strokeRect(50, 62, 412, 388);

    ctx.font = "700 24px monospace";
    ctx.fillText("CRAFT RUBBER STAMP", 256, 124);
    ctx.font = "800 38px Georgia, serif";
    ctx.fillText(preset.label.toUpperCase(), 256, 392);
  }

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createShadowTexture(isRound: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);

  if (isRound) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 118);
    grad.addColorStop(0, "rgba(18, 11, 6, 0.78)");
    grad.addColorStop(0.5, "rgba(18, 11, 6, 0.4)");
    grad.addColorStop(0.8, "rgba(18, 11, 6, 0.12)");
    grad.addColorStop(1, "rgba(18, 11, 6, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    ctx.save();
    ctx.shadowColor = "rgba(18, 11, 6, 0.82)";
    ctx.shadowBlur = 28;
    ctx.fillStyle = "rgba(18, 11, 6, 0.68)";
    const x = 44;
    const y = 52;
    const w = 168;
    const h = 152;
    const r = 14;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  return new THREE.CanvasTexture(canvas);
}

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export default function RubberStamp3D({
  apiRef,
  preset,
  theme,
  onFallback,
}: RubberStamp3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const presetRef = useRef(preset);
  const themeRef = useRef(theme);
  const rebuildBlockRef = useRef<((p: StampPreset) => void) | null>(null);
  const syncThemeRef = useRef<((t: DeskTheme, p: StampPreset) => void) | null>(
    null
  );

  presetRef.current = preset;
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch (error) {
      console.warn("3D stamp WebGL fallback:", error);
      onFallback?.();
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setClearAlpha(0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    scene.background = null;

    // Studio IBL environment for realistic brass, oiled wood, and enamel reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = themeRef.current === "night" ? 0.55 : 0.85;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(32, 1, 10, 6000);

    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;

    const updateViewport = () => {
      viewWidth = Math.max(1, window.innerWidth);
      viewHeight = Math.max(1, window.innerHeight);
      renderer.setSize(viewWidth, viewHeight, false);
      camera.aspect = viewWidth / viewHeight;
      const camZ = viewHeight / 2 / Math.tan(THREE.MathUtils.degToRad(16));
      camera.position.set(0, 0, camZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    };
    updateViewport();

    // Lighting
    const hemiLight = new THREE.HemisphereLight("#fffaf2", "#47372b", 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#fff8ed", 2.0);
    keyLight.position.set(-420, 520, 900);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#dbeafe", 0.7);
    rimLight.position.set(420, -340, 480);
    scene.add(rimLight);

    // Procedural high-craft materials
    const woodTextures = createWoodTextures();
    const roundShadowTex = createShadowTexture(true);
    const rectShadowTex = createShadowTexture(false);

    const woodMaterial = new THREE.MeshPhysicalMaterial({
      map: woodTextures.map,
      bumpMap: woodTextures.bumpMap,
      bumpScale: 0.65,
      roughnessMap: woodTextures.roughnessMap,
      roughness: 0.54,
      metalness: 0.02,
      clearcoat: 0.28,
      clearcoatRoughness: 0.36,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    let currentTopTexture: THREE.CanvasTexture | null = null;
    const woodTopMaterial = new THREE.MeshPhysicalMaterial({
      map: woodTextures.map,
      bumpMap: woodTextures.bumpMap,
      bumpScale: 0.5,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.25,
      clearcoatRoughness: 0.38,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    const brassMaterial = new THREE.MeshStandardMaterial({
      color: "#dfc07a",
      roughness: 0.24,
      metalness: 0.88,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    const foamMaterial = new THREE.MeshStandardMaterial({
      color: "#2d2926",
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    const rubberMaterial = new THREE.MeshStandardMaterial({
      color: "#9c473d",
      roughness: 0.82,
      metalness: 0.02,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    const inkedRimMaterial = new THREE.MeshStandardMaterial({
      color: "#80342e",
      roughness: 0.72,
      metalness: 0.02,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    const inkDotMaterial = new THREE.MeshPhysicalMaterial({
      color: "#bd3830",
      roughness: 0.22,
      metalness: 0.05,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0,
      depthWrite: true,
    });

    const penumbraShadowMaterial = new THREE.MeshBasicMaterial({
      map: roundShadowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const contactShadowMaterial = new THREE.MeshBasicMaterial({
      map: roundShadowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const aimMaterial = new THREE.LineBasicMaterial({
      color: "#bd3830",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const allOpacityMaterials = [
      woodMaterial,
      woodTopMaterial,
      brassMaterial,
      foamMaterial,
      rubberMaterial,
      inkedRimMaterial,
      inkDotMaterial,
    ];

    // Root stamp transform hierarchy
    const stampAnchor = new THREE.Group();
    const stampBody = new THREE.Group();
    stampAnchor.add(stampBody);
    stampAnchor.visible = false;
    scene.add(stampAnchor);

    // Dynamic mount container (rebuilt when preset changes)
    const mountGroup = new THREE.Group();
    stampBody.add(mountGroup);

    // Stepped antique brass ferrule collar (z: 27.5 .. 34)
    const ferrulePoints = [
      new THREE.Vector2(13.8, 0),
      new THREE.Vector2(14.2, 1.5),
      new THREE.Vector2(13.0, 2.2),
      new THREE.Vector2(12.6, 5.2),
      new THREE.Vector2(11.4, 6.5),
      new THREE.Vector2(0, 6.5),
    ];
    const ferruleGeo = new THREE.LatheGeometry(ferrulePoints, 48);
    const ferruleMesh = new THREE.Mesh(ferruleGeo, brassMaterial);
    ferruleMesh.rotation.x = Math.PI / 2;
    ferruleMesh.position.z = 27.5;
    stampBody.add(ferruleMesh);

    // Ergonomic 48-segment turned wooden handle with decorative lathe grooves (z: 34 .. 101)
    const handlePoints = [
      new THREE.Vector2(11.3, 0),
      new THREE.Vector2(11.8, 3),
      new THREE.Vector2(10.6, 4.2), // lower lathe groove
      new THREE.Vector2(11.4, 5.6),
      new THREE.Vector2(9.4, 15),
      new THREE.Vector2(8.1, 25),
      new THREE.Vector2(9.2, 33),
      new THREE.Vector2(15.2, 42),
      new THREE.Vector2(20.8, 50),
      new THREE.Vector2(21.6, 55.5),
      new THREE.Vector2(18.6, 61.5),
      new THREE.Vector2(16.8, 62.6), // upper crown groove
      new THREE.Vector2(17.2, 63.8),
      new THREE.Vector2(11.5, 66.5),
      new THREE.Vector2(0, 67.2),
    ];
    const handleGeo = new THREE.LatheGeometry(handlePoints, 48);
    const handleMesh = new THREE.Mesh(handleGeo, woodMaterial);
    handleMesh.rotation.x = Math.PI / 2;
    handleMesh.position.z = 34;
    stampBody.add(handleMesh);

    // Machined brass bezel ring + glossy enamel ink cabochon on knob crown
    const bezelGeo = new THREE.TorusGeometry(6.8, 0.9, 14, 36);
    const bezelMesh = new THREE.Mesh(bezelGeo, brassMaterial);
    bezelMesh.position.z = 100.7;
    stampBody.add(bezelMesh);

    const dotGeo = new THREE.SphereGeometry(
      6.4,
      32,
      16,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.46
    );
    const dotMesh = new THREE.Mesh(dotGeo, inkDotMaterial);
    dotMesh.rotation.x = Math.PI / 2;
    dotMesh.scale.set(1, 0.34, 1);
    dotMesh.position.z = 100.2;
    stampBody.add(dotMesh);

    // Dual-layer ground shadow + aiming perimeter on paper plane
    const groundGroup = new THREE.Group();
    groundGroup.visible = false;
    scene.add(groundGroup);

    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const penumbraMesh = new THREE.Mesh(shadowGeo, penumbraShadowMaterial);
    penumbraMesh.position.z = 0.15;
    groundGroup.add(penumbraMesh);

    const contactMesh = new THREE.Mesh(shadowGeo, contactShadowMaterial);
    contactMesh.position.z = 0.25;
    groundGroup.add(contactMesh);

    let aimLine: THREE.LineLoop | null = null;
    const dynamicGeometries: THREE.BufferGeometry[] = [];
    let currentPresetKey = "";

    const clearDynamicMount = () => {
      while (mountGroup.children.length > 0) {
        mountGroup.remove(mountGroup.children[0]);
      }
      if (aimLine) {
        groundGroup.remove(aimLine);
        aimLine = null;
      }
      while (dynamicGeometries.length > 0) {
        dynamicGeometries.pop()?.dispose();
      }
    };

    const buildMountForPreset = (p: StampPreset) => {
      const presetKey = `${p.id}:${p.width}x${p.height}`;
      if (presetKey === currentPresetKey) return;
      currentPresetKey = presetKey;
      clearDynamicMount();

      if (currentTopTexture) {
        currentTopTexture.dispose();
      }
      currentTopTexture = createWoodTopTexture(p);
      woodTopMaterial.map = currentTopTexture;
      woodTopMaterial.needsUpdate = true;

      const isRound = Math.abs(p.width - p.height) < 8;
      const shadowTex = isRound ? roundShadowTex : rectShadowTex;
      penumbraShadowMaterial.map = shadowTex;
      penumbraShadowMaterial.needsUpdate = true;
      contactShadowMaterial.map = shadowTex;
      contactShadowMaterial.needsUpdate = true;

      if (isRound) {
        const radius = p.width / 2;

        // Terracotta carved rubber die (z: 0 .. 5.2)
        const dieGeo = new THREE.CylinderGeometry(
          radius - 1.5,
          radius - 1.5,
          5.2,
          56
        );
        dynamicGeometries.push(dieGeo);
        const dieMesh = new THREE.Mesh(dieGeo, rubberMaterial);
        dieMesh.rotation.x = Math.PI / 2;
        dieMesh.position.z = 2.6;
        mountGroup.add(dieMesh);

        const rimFaceGeo = new THREE.CylinderGeometry(
          radius - 1.4,
          radius - 1.4,
          1.2,
          56
        );
        dynamicGeometries.push(rimFaceGeo);
        const rimFaceMesh = new THREE.Mesh(rimFaceGeo, inkedRimMaterial);
        rimFaceMesh.rotation.x = Math.PI / 2;
        rimFaceMesh.position.z = 0.6;
        mountGroup.add(rimFaceMesh);

        // Dark charcoal EVA cushion foam (z: 5.2 .. 9.2)
        const foamGeo = new THREE.CylinderGeometry(
          radius - 0.8,
          radius - 0.8,
          4,
          56
        );
        dynamicGeometries.push(foamGeo);
        const foamMesh = new THREE.Mesh(foamGeo, foamMaterial);
        foamMesh.rotation.x = Math.PI / 2;
        foamMesh.position.z = 7.2;
        mountGroup.add(foamMesh);

        // Beveled round hardwood block (z: 9.2 .. 28)
        const puckPoints = [
          new THREE.Vector2(0, 0),
          new THREE.Vector2(radius - 2, 0),
          new THREE.Vector2(radius, 2.5),
          new THREE.Vector2(radius, 15.6),
          new THREE.Vector2(radius - 3.6, 18.8),
          new THREE.Vector2(0, 18.8),
        ];
        const woodGeo = new THREE.LatheGeometry(puckPoints, 56);
        dynamicGeometries.push(woodGeo);
        const woodMesh = new THREE.Mesh(woodGeo, woodMaterial);
        woodMesh.rotation.x = Math.PI / 2;
        woodMesh.position.z = 9.2;
        mountGroup.add(woodMesh);

        // Laser-engraved wooden top cap disc (z: 28.05)
        const topDiscGeo = new THREE.CircleGeometry(radius - 3.8, 56);
        dynamicGeometries.push(topDiscGeo);
        const topDiscMesh = new THREE.Mesh(topDiscGeo, woodTopMaterial);
        topDiscMesh.position.z = 28.05;
        mountGroup.add(topDiscMesh);

        // Aiming circle on paper
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          pts.push(
            new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0.4)
          );
        }
        const aimGeo = new THREE.BufferGeometry().setFromPoints(pts);
        dynamicGeometries.push(aimGeo);
        aimLine = new THREE.LineLoop(aimGeo, aimMaterial);
        groundGroup.add(aimLine);
      } else {
        const w = p.width;
        const h = p.height;

        // Terracotta carved rubber die (z: 0 .. 5.2)
        const dieShape = createRoundedRectShape(w - 4, h - 4, 5);
        const dieGeo = new THREE.ExtrudeGeometry(dieShape, {
          depth: 5.2,
          bevelEnabled: false,
          curveSegments: 10,
        });
        dynamicGeometries.push(dieGeo);
        const dieMesh = new THREE.Mesh(dieGeo, rubberMaterial);
        dieMesh.position.z = 0;
        mountGroup.add(dieMesh);

        const rimShape = createRoundedRectShape(w - 3.8, h - 3.8, 5);
        const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
          depth: 1.2,
          bevelEnabled: false,
          curveSegments: 10,
        });
        dynamicGeometries.push(rimGeo);
        const rimMesh = new THREE.Mesh(rimGeo, inkedRimMaterial);
        rimMesh.position.z = 0;
        mountGroup.add(rimMesh);

        // Dark charcoal EVA cushion foam (z: 5.2 .. 9.2)
        const foamShape = createRoundedRectShape(w - 2.5, h - 2.5, 5.5);
        const foamGeo = new THREE.ExtrudeGeometry(foamShape, {
          depth: 4,
          bevelEnabled: false,
          curveSegments: 10,
        });
        dynamicGeometries.push(foamGeo);
        const foamMesh = new THREE.Mesh(foamGeo, foamMaterial);
        foamMesh.position.z = 5.2;
        mountGroup.add(foamMesh);

        // Beveled rectangular hardwood mount (z: 9.2 .. 28)
        const woodShape = createRoundedRectShape(w - 6, h - 6, 6);
        const woodGeo = new THREE.ExtrudeGeometry(woodShape, {
          depth: 12.8,
          bevelEnabled: true,
          bevelThickness: 3,
          bevelSize: 3,
          bevelSegments: 4,
          curveSegments: 12,
        });
        dynamicGeometries.push(woodGeo);
        const woodMesh = new THREE.Mesh(woodGeo, woodMaterial);
        woodMesh.position.z = 12.2;
        mountGroup.add(woodMesh);

        // Laser-engraved wooden top plate with clean 0..1 UVs (z: 28.05)
        const topPlateGeo = new THREE.PlaneGeometry(w - 8, h - 8);
        dynamicGeometries.push(topPlateGeo);
        const topPlateMesh = new THREE.Mesh(topPlateGeo, woodTopMaterial);
        topPlateMesh.position.z = 28.05;
        mountGroup.add(topPlateMesh);

        // Aiming rounded rectangle on paper
        const rectShape = createRoundedRectShape(w, h, 5);
        const pts = rectShape
          .getPoints(6)
          .map((pt) => new THREE.Vector3(pt.x, pt.y, 0.4));
        const aimGeo = new THREE.BufferGeometry().setFromPoints(pts);
        dynamicGeometries.push(aimGeo);
        aimLine = new THREE.LineLoop(aimGeo, aimMaterial);
        groundGroup.add(aimLine);
      }
    };

    const syncThemeAndInk = (t: DeskTheme, p: StampPreset) => {
      const inkHex = t === "night" ? p.inkNight : p.inkDay;
      inkDotMaterial.color.set(inkHex);
      inkedRimMaterial.color.set("#6e2922").lerp(new THREE.Color(inkHex), 0.48);
      aimMaterial.color.set(inkHex);

      if (t === "night") {
        scene.environmentIntensity = 0.55;
        hemiLight.color.set("#ffdfad");
        hemiLight.groundColor.set("#2b1e15");
        hemiLight.intensity = 0.95;
        keyLight.color.set("#ffbe6b");
        keyLight.intensity = 2.4;
        keyLight.position.set(520, 480, 780);
        rimLight.color.set("#8b9dc3");
        rimLight.intensity = 0.48;
        rimLight.position.set(-460, -280, 420);
      } else {
        scene.environmentIntensity = 0.85;
        hemiLight.color.set("#fffaf2");
        hemiLight.groundColor.set("#4a3b30");
        hemiLight.intensity = 1.15;
        keyLight.color.set("#fff8ed");
        keyLight.intensity = 2.05;
        keyLight.position.set(-420, 520, 900);
        rimLight.color.set("#dbeafe");
        rimLight.intensity = 0.7;
        rimLight.position.set(420, -340, 480);
      }
    };

    rebuildBlockRef.current = buildMountForPreset;
    syncThemeRef.current = syncThemeAndInk;

    buildMountForPreset(presetRef.current);
    syncThemeAndInk(themeRef.current, presetRef.current);

    // Physics & animation state
    let mode: StampMode = "hidden";
    let curX = 0;
    let curY = 0;
    let targetX = 0;
    let targetY = 0;
    let prevX = 0;
    let prevY = 0;
    let height = HOVER_HEIGHT;
    let heightVel = 0;
    let pitch = BASE_PITCH;
    let roll = BASE_ROLL;
    let tiltX = 0;
    let tiltY = 0;
    let yaw = 0;
    let targetYaw = 0;
    let opacity = 0;
    let squish = 0;
    let impactFired = false;
    let impactTime = 0;
    let releaseRequested = false;
    let pendingCallback: (() => void) | null = null;
    let canvasVisible = false;

    const toWorld = (clientX: number, clientY: number) => ({
      x: clientX - viewWidth / 2,
      y: -(clientY - viewHeight / 2),
    });

    let rafId = 0;
    let lastNow = performance.now();

    const fireImpactOnce = () => {
      if (impactFired) return;
      impactFired = true;
      impactTime = performance.now();
      squish = 0.095;
      const cb = pendingCallback;
      pendingCallback = null;
      cb?.();
    };

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      const frameScale = dt * 60;

      const followRate =
        mode === "pressing" || mode === "holding"
          ? 0.42
          : mode === "tap-in" || mode === "tap-hold" || mode === "tap-out"
            ? 0.5
            : 0.34;
      const alpha = 1 - Math.pow(1 - followRate, frameScale);
      curX += (targetX - curX) * alpha;
      curY += (targetY - curY) * alpha;

      const vx = (curX - prevX) / Math.max(dt, 0.008);
      const vy = (curY - prevY) / Math.max(dt, 0.008);
      prevX = curX;
      prevY = curY;

      if (mode === "hover") {
        opacity += (1 - opacity) * (1 - Math.pow(1 - 0.28, frameScale));
        height += (HOVER_HEIGHT - height) * (1 - Math.pow(1 - 0.22, frameScale));
        pitch += (BASE_PITCH - pitch) * (1 - Math.pow(1 - 0.2, frameScale));
        roll += (BASE_ROLL - roll) * (1 - Math.pow(1 - 0.2, frameScale));
        yaw += (0 - yaw) * (1 - Math.pow(1 - 0.2, frameScale));

        const desiredTiltY = THREE.MathUtils.clamp(vx * 0.00022, -0.22, 0.22);
        const desiredTiltX = THREE.MathUtils.clamp(-vy * 0.00022, -0.22, 0.22);
        tiltX += (desiredTiltX - tiltX) * (1 - Math.pow(1 - 0.2, frameScale));
        tiltY += (desiredTiltY - tiltY) * (1 - Math.pow(1 - 0.2, frameScale));
      } else if (mode === "pressing") {
        opacity = 1;
        heightVel -= 5.8 * frameScale;
        height += heightVel * frameScale;
        pitch += (0.02 - pitch) * (1 - Math.pow(1 - 0.44, frameScale));
        roll += (0 - roll) * (1 - Math.pow(1 - 0.44, frameScale));
        yaw += (targetYaw - yaw) * (1 - Math.pow(1 - 0.42, frameScale));
        tiltX *= Math.pow(0.7, frameScale);
        tiltY *= Math.pow(0.7, frameScale);

        if (height <= 0.8) {
          height = 0;
          heightVel = 0;
          pitch = 0.02;
          roll = 0;
          yaw = targetYaw;
          fireImpactOnce();
          mode = "holding";
        }
      } else if (mode === "holding") {
        opacity = 1;
        height = 0;
        pitch += (0.015 - pitch) * (1 - Math.pow(1 - 0.35, frameScale));
        roll *= Math.pow(0.65, frameScale);
        yaw += (targetYaw - yaw) * (1 - Math.pow(1 - 0.35, frameScale));
        tiltX *= Math.pow(0.65, frameScale);
        tiltY *= Math.pow(0.65, frameScale);

        if (releaseRequested && now - impactTime >= 85) {
          mode = "lifting";
          heightVel = 9;
          targetYaw = 0;
        }
      } else if (mode === "lifting") {
        opacity = 1;
        const springF = (HOVER_HEIGHT - height) * 0.22;
        heightVel = (heightVel + springF * frameScale) * Math.pow(0.76, frameScale);
        height += heightVel * frameScale;
        pitch += (BASE_PITCH - pitch) * (1 - Math.pow(1 - 0.18, frameScale));
        roll += (BASE_ROLL - roll) * (1 - Math.pow(1 - 0.18, frameScale));
        yaw += (0 - yaw) * (1 - Math.pow(1 - 0.16, frameScale));

        if (Math.abs(HOVER_HEIGHT - height) < 0.8 && Math.abs(heightVel) < 0.4) {
          height = HOVER_HEIGHT;
          mode = "hover";
        }
      } else if (mode === "tap-in") {
        opacity += (1 - opacity) * (1 - Math.pow(1 - 0.45, frameScale));
        heightVel -= 6.5 * frameScale;
        height += heightVel * frameScale;
        pitch += (0.02 - pitch) * (1 - Math.pow(1 - 0.38, frameScale));
        roll += (0 - roll) * (1 - Math.pow(1 - 0.38, frameScale));
        yaw += (targetYaw - yaw) * (1 - Math.pow(1 - 0.38, frameScale));
        tiltX = 0;
        tiltY = 0;

        if (height <= 0.8) {
          height = 0;
          heightVel = 0;
          opacity = 1;
          pitch = 0.02;
          roll = 0;
          yaw = targetYaw;
          fireImpactOnce();
          mode = "tap-hold";
        }
      } else if (mode === "tap-hold") {
        opacity = 1;
        height = 0;
        if (now - impactTime >= 115) {
          mode = "tap-out";
          heightVel = 10;
        }
      } else if (mode === "tap-out") {
        heightVel += 2.2 * frameScale;
        height += heightVel * frameScale;
        pitch += (0.36 - pitch) * (1 - Math.pow(1 - 0.18, frameScale));
        roll += (BASE_ROLL - roll) * (1 - Math.pow(1 - 0.18, frameScale));
        opacity -= 0.095 * frameScale;
        if (opacity <= 0.01) {
          opacity = 0;
          mode = "hidden";
        }
      } else {
        opacity += (0 - opacity) * (1 - Math.pow(1 - 0.3, frameScale));
        tiltX *= Math.pow(0.8, frameScale);
        tiltY *= Math.pow(0.8, frameScale);
      }

      if (opacity > 0.005) {
        if (!canvasVisible) {
          canvas.style.opacity = "1";
          canvasVisible = true;
        }
        stampAnchor.visible = true;
        groundGroup.visible = true;

        squish *= Math.pow(0.74, frameScale);
        const scaleZ = 1 - squish;
        const scaleXY = 1 + squish * 0.35;

        stampAnchor.position.set(curX, curY, Math.max(0, height));
        stampBody.rotation.set(pitch + tiltX, roll + tiltY, yaw, "ZYX");
        stampBody.scale.set(scaleXY, scaleXY, scaleZ);

        for (const mat of allOpacityMaterials) {
          mat.opacity = opacity;
        }

        // Dual-layer shadow: wide soft penumbra + tight contact occlusion core
        const heightRatio = THREE.MathUtils.clamp(height / HOVER_HEIGHT, 0, 1.5);
        const isNightNow = themeRef.current === "night";
        const shadowShiftX = (isNightNow ? -0.34 : 0.28) * height;
        const shadowShiftY = -0.36 * height;

        groundGroup.position.set(curX, curY, 0);
        penumbraMesh.position.set(shadowShiftX, shadowShiftY, 0.15);
        penumbraMesh.rotation.z = yaw;
        const penumbraSpread = 1.0 + heightRatio * 0.32;
        penumbraMesh.scale.set(
          presetRef.current.width * 1.55 * penumbraSpread,
          presetRef.current.height * 1.55 * penumbraSpread,
          1
        );
        penumbraShadowMaterial.opacity =
          opacity * (isNightNow ? 0.38 : 0.28) * (1 - heightRatio * 0.42);

        contactMesh.position.set(shadowShiftX * 0.22, shadowShiftY * 0.22, 0.25);
        contactMesh.rotation.z = yaw;
        const contactSpread = 0.94 + heightRatio * 0.08;
        contactMesh.scale.set(
          presetRef.current.width * 1.18 * contactSpread,
          presetRef.current.height * 1.18 * contactSpread,
          1
        );
        contactShadowMaterial.opacity =
          opacity * (isNightNow ? 0.44 : 0.34) * Math.pow(1 - Math.min(1, heightRatio), 1.5);

        if (aimLine) {
          aimLine.rotation.z = yaw;
          aimMaterial.opacity =
            opacity *
            THREE.MathUtils.clamp(heightRatio * 0.28, 0, 0.24) *
            (mode === "tap-in" || mode === "tap-hold" || mode === "tap-out"
              ? 0
              : 1);
        }

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      } else {
        stampAnchor.visible = false;
        groundGroup.visible = false;
        if (canvasVisible) {
          renderer.setClearColor(0x000000, 0);
          renderer.clear(true, true, true);
          canvas.style.opacity = "0";
          canvasVisible = false;
        }
        if (mode === "hidden") {
          rafId = 0;
          return;
        }
        rafId = requestAnimationFrame(animate);
      }
    };

    const ensureRunning = () => {
      if (rafId !== 0) return;
      lastNow = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    apiRef.current = {
      move(clientX, clientY) {
        const w = toWorld(clientX, clientY);
        targetX = w.x;
        targetY = w.y;

        if (mode === "hidden") {
          curX = w.x;
          curY = w.y;
          prevX = w.x;
          prevY = w.y;
          height = HOVER_HEIGHT;
          pitch = BASE_PITCH;
          roll = BASE_ROLL;
          yaw = 0;
          targetYaw = 0;
          mode = "hover";
        }
        ensureRunning();
      },
      hide() {
        if (mode === "hover" || mode === "lifting") {
          mode = "hidden";
          ensureRunning();
        }
      },
      pressDown(clientX, clientY, rotationDeg, onImpact) {
        const w = toWorld(clientX, clientY);
        targetX = w.x;
        targetY = w.y;
        if (mode === "hidden") {
          curX = w.x;
          curY = w.y;
          prevX = w.x;
          prevY = w.y;
          height = HOVER_HEIGHT;
          opacity = 1;
        }
        targetYaw = -THREE.MathUtils.degToRad(rotationDeg);
        impactFired = false;
        releaseRequested = false;
        pendingCallback = onImpact;
        heightVel = -14;
        mode = "pressing";
        ensureRunning();
      },
      release() {
        releaseRequested = true;
        if (mode === "holding" && performance.now() - impactTime >= 85) {
          mode = "lifting";
          heightVel = 9;
          targetYaw = 0;
        }
        ensureRunning();
      },
      tapStamp(clientX, clientY, rotationDeg, onImpact) {
        const w = toWorld(clientX, clientY);
        curX = w.x;
        curY = w.y;
        prevX = w.x;
        prevY = w.y;
        targetX = w.x;
        targetY = w.y;
        height = TAP_HEIGHT;
        heightVel = -16;
        pitch = 0.34;
        roll = BASE_ROLL * 0.5;
        yaw = -THREE.MathUtils.degToRad(rotationDeg) * 0.6;
        targetYaw = -THREE.MathUtils.degToRad(rotationDeg);
        opacity = 0.05;
        impactFired = false;
        releaseRequested = true;
        pendingCallback = onImpact;
        mode = "tap-in";
        ensureRunning();
      },
    };

    window.addEventListener("resize", updateViewport);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateViewport);
      apiRef.current = null;
      rebuildBlockRef.current = null;
      syncThemeRef.current = null;
      clearDynamicMount();
      if (currentTopTexture) {
        currentTopTexture.dispose();
      }
      ferruleGeo.dispose();
      handleGeo.dispose();
      bezelGeo.dispose();
      dotGeo.dispose();
      shadowGeo.dispose();
      woodTextures.map.dispose();
      woodTextures.bumpMap.dispose();
      woodTextures.roughnessMap.dispose();
      roundShadowTex.dispose();
      rectShadowTex.dispose();
      envRenderTarget.dispose();
      for (const mat of allOpacityMaterials) {
        mat.dispose();
      }
      penumbraShadowMaterial.dispose();
      contactShadowMaterial.dispose();
      aimMaterial.dispose();
      renderer.dispose();
    };
  }, [apiRef, onFallback]);

  useEffect(() => {
    rebuildBlockRef.current?.(preset);
    syncThemeRef.current?.(theme, preset);
  }, [preset, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[46] w-full h-full"
      style={{ background: "transparent", opacity: 0 }}
    />
  );
}
