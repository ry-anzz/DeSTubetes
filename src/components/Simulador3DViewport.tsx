"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FinishType, PieceType } from "@/data/dsTubetes";

interface Simulador3DViewportProps {
  pieceType: PieceType;
  di: number;
  thickness: number;
  length: number;
  finish: FinishType;
  autoRotate: boolean;
  resetSignal: number;
}

type Paper = "kraft" | "semikraft" | "reciclado" | "branco" | "edge";

interface Surface {
  paper: Paper;
  label?: boolean;
}

/** Define o papel de cada face: externa, interna. */
function surfacesFor(finish: FinishType): { outer: Surface; inner: Surface } {
  switch (finish) {
    case "semikraft":
      return { outer: { paper: "semikraft" }, inner: { paper: "semikraft" } };
    case "reciclado":
      return { outer: { paper: "reciclado" }, inner: { paper: "reciclado" } };
    case "internoBranco":
      return { outer: { paper: "kraft" }, inner: { paper: "branco" } };
    case "externoBranco":
      return { outer: { paper: "branco" }, inner: { paper: "kraft" } };
    case "rotulado":
      return { outer: { paper: "branco", label: true }, inner: { paper: "kraft" } };
    case "rotuladoInterno":
      return { outer: { paper: "kraft" }, inner: { paper: "branco", label: true } };
    default:
      return { outer: { paper: "kraft" }, inner: { paper: "kraft" } };
  }
}

function buildPaperCanvasTexture({ paper, label }: Surface): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  let baseColor = "#C49A6C";
  let darkFleck = "rgba(92, 60, 36, 0.16)";
  let lightFleck = "rgba(245, 232, 214, 0.16)";

  if (paper === "edge") {
    baseColor = "#9B724A";
    darkFleck = "rgba(55, 34, 18, 0.28)";
  } else if (paper === "semikraft") {
    baseColor = "#B38B64";
    darkFleck = "rgba(75, 52, 33, 0.20)";
  } else if (paper === "reciclado") {
    baseColor = "#9E8E7E";
    darkFleck = "rgba(55, 50, 45, 0.24)";
    lightFleck = "rgba(225, 220, 215, 0.20)";
  } else if (paper === "branco") {
    baseColor = "#F8FAFC";
    darkFleck = "rgba(148, 163, 184, 0.10)";
    lightFleck = "rgba(255, 255, 255, 0.5)";
  }

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = Math.random() * 4 + 1;
    const h = Math.random() * 2 + 0.5;
    ctx.fillStyle = Math.random() > 0.5 ? darkFleck : lightFleck;
    ctx.fillRect(x, y, w, h);
  }

  if (paper !== "edge") {
    ctx.strokeStyle = paper === "branco" ? "rgba(148, 163, 184, 0.28)" : "rgba(75, 48, 28, 0.30)";
    ctx.lineWidth = 2;
    for (let y = -512; y < 1024; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y + 256);
      ctx.stroke();
    }

    if (label) {
      ctx.fillStyle = "#2448C8";
      ctx.fillRect(0, 95, 512, 54);
      ctx.fillStyle = "#58AEFA";
      ctx.fillRect(0, 149, 512, 12);

      ctx.fillStyle = "#2448C8";
      ctx.fillRect(0, 345, 512, 54);
      ctx.fillStyle = "#58AEFA";
      ctx.fillRect(0, 399, 512, 12);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText("SUA MARCA AQUI  •  D&S TUBETES", 32, 131);
      ctx.fillText("SUA MARCA AQUI  •  D&S TUBETES", 32, 381);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function disposeGroup(group: THREE.Group) {
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((m) => {
      (m as THREE.MeshStandardMaterial).map?.dispose();
      m.dispose();
    });
  });
  group.clear();
}

export function Simulador3DViewport({
  pieceType,
  di,
  thickness,
  length,
  finish,
  autoRotate,
  resetSignal,
}: Simulador3DViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(13, 10, 15);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 5;
    controls.maxDistance = 42;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.8;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.68));

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
    dirLight.position.set(14, 24, 16);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x58aefa, 0.45);
    fillLight.position.set(-14, -8, -14);
    scene.add(fillLight);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.ShadowMaterial({ opacity: 0.28 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -5.2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    const grid = new THREE.GridHelper(22, 22, 0x2448c8, 0x1e293b);
    grid.position.y = -5.21;
    scene.add(grid);

    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    if (resetSignal > 0 && cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(13, 10, 15);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [resetSignal]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    disposeGroup(group);

    const de = di + thickness * 2;
    const maxDimension = Math.max(de, length);
    const scale = 9.5 / maxDimension;

    const innerRadius = (di / 2) * scale;
    const outerRadius = (de / 2) * scale;
    const depth = length * scale;
    const seg = 96;

    const { outer, inner } = surfacesFor(finish);
    const rough = (sf: Surface) => (sf.paper === "branco" ? 0.55 : 0.78);

    const outerMat = new THREE.MeshStandardMaterial({
      map: buildPaperCanvasTexture(outer),
      roughness: rough(outer),
      metalness: 0.04,
    });
    const innerMap = buildPaperCanvasTexture(inner);
    innerMap.repeat.x = -1; // face interna é vista por dentro: espelha para o texto não ficar invertido
    const innerMat = new THREE.MeshStandardMaterial({
      map: innerMap,
      roughness: rough(inner),
      metalness: 0.04,
      side: THREE.BackSide,
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      map: buildPaperCanvasTexture({ paper: "edge" }),
      roughness: 0.88,
      metalness: 0.03,
    });

    const outerMesh = new THREE.Mesh(new THREE.CylinderGeometry(outerRadius, outerRadius, depth, seg, 1, true), outerMat);
    const innerMesh = new THREE.Mesh(new THREE.CylinderGeometry(innerRadius, innerRadius, depth, seg, 1, true), innerMat);
    const topRing = new THREE.Mesh(new THREE.RingGeometry(innerRadius, outerRadius, seg), edgeMat);
    topRing.rotation.x = -Math.PI / 2;
    topRing.position.y = depth / 2;
    const bottomRing = new THREE.Mesh(new THREE.RingGeometry(innerRadius, outerRadius, seg), edgeMat);
    bottomRing.rotation.x = Math.PI / 2;
    bottomRing.position.y = -depth / 2;

    [outerMesh, innerMesh, topRing, bottomRing].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
    });

    // O tubo é montado com o eixo em Y; gira para o eixo Z (como antes)
    const tube = new THREE.Group();
    tube.rotation.x = Math.PI / 2;
    tube.add(outerMesh, innerMesh, topRing, bottomRing);

    const holder = new THREE.Group();
    if (pieceType === "arruela") {
      holder.rotation.x = Math.PI * 0.25;
    } else {
      holder.rotation.y = Math.PI * 0.25;
      holder.rotation.x = Math.PI * 0.14;
    }
    holder.add(tube);
    group.add(holder);
  }, [pieceType, di, thickness, length, finish]);

  return <div ref={containerRef} className="canvas3d w-full h-full flex-1 min-h-[440px] sm:min-h-[540px]" />;
}