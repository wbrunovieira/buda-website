"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  DoubleSide,
  Group,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
} from "three";
import { createBeltGeometry, FLAT_TIP_X } from "./belt-geometry";
import { beltFragment, beltVertex, shadowFragment } from "./belt-shader";
import { createEmbroidery } from "./embroidery";
import { CAMERA, FIGURE, opening, STACKED, VIEW_HEIGHT, WIDE_ASPECT } from "./state";

const FIGURE_WIDTH = (FIGURE.worldHeight * FIGURE.width) / FIGURE.height;

/** Scale and height that place the fighters in the free area of any screen. */
function useFit() {
  const { width: px, height: py } = useThree((s) => s.size);
  const unit = VIEW_HEIGHT / py;
  if (px / py >= STACKED.below) {
    const fit = Math.min(1, px / py / WIDE_ASPECT);
    return { fit, y: (1 - fit) * 0.9 };
  }
  const top = STACKED.top * py;
  const area = Math.max(py - top - STACKED.bottomPx, 120);
  const fit = Math.min(
    (px * 0.96 * unit) / FIGURE_WIDTH,
    (area * unit) / FIGURE.worldHeight,
  );
  const center = VIEW_HEIGHT / 2 - (top + area / 2) * unit;
  return { fit, y: center - FIGURE.worldY * fit };
}

function Belt() {
  const materials = useRef<(ShaderMaterial | null)[]>([]);
  const geometry = useMemo(() => createBeltGeometry(), []);
  const { fit, y } = useFit();
  const viewWidth = useThree((s) => s.viewport.width);
  const name = useMemo(() => createEmbroidery("BUDA"), []);
  const screenHeight = useThree((s) => s.size.height);
  const layers = useMemo(() => {
    const uniforms = (halfWidth: number, front: number, offset: Vector3) => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uRank: { value: 0 },
      uFlat: { value: 0 },
      uSway: { value: 1 },
      uFlatScale: { value: 1 },
      uFlatShift: { value: new Vector2() },
      uHalfWidth: { value: halfWidth },
      uFront: { value: front },
      uName: { value: name },
      uOffset: { value: offset },
    });
    const shadow = (front: number) => ({
      uniforms: uniforms(0.42, front, new Vector3(0.1, -0.2, -0.25)),
      vertexShader: beltVertex,
      fragmentShader: shadowFragment,
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    return [
      {
        order: 0,
        args: {
          uniforms: uniforms(0.27, 0, new Vector3()),
          vertexShader: beltVertex,
          fragmentShader: beltFragment,
          side: DoubleSide,
        },
      },
      { order: 1, args: shadow(0) },
      // Drawn after the fighters, so the belt casts onto them.
      { order: 3, args: shadow(1) },
    ];
  }, [name]);
  useEffect(
    () => () => {
      geometry.dispose();
      name.dispose();
    },
    [geometry, name],
  );

  useFrame((_, delta) => {
    // Undo the group's fit: the flat belt is sized by the screen instead.
    const flatScale = Math.min(1.25, Math.max(0.62, viewWidth / 9.5)) / fit;
    // Keep the tip, with its six degrees, inside the right edge.
    const flatShift = (viewWidth * 0.43) / fit - FLAT_TIP_X * flatScale;
    const slotY = (0.5 - opening.slot / screenHeight) * VIEW_HEIGHT;
    for (const material of materials.current) {
      if (!material) continue;
      const u = material.uniforms;
      u.uTime.value += Math.min(delta, 0.05);
      u.uReveal.value = opening.reveal;
      u.uRank.value = opening.rank;
      u.uFlat.value = opening.flat;
      u.uSway.value = opening.sway;
      u.uFlatScale.value = flatScale;
      u.uFlatShift.value.set(flatShift, (slotY - y) / fit);
    }
  });

  return layers.map(({ order, args }, i) => (
    <mesh
      key={order}
      geometry={geometry}
      frustumCulled={false}
      renderOrder={order}
    >
      <shaderMaterial
        ref={(m) => {
          materials.current[i] = m;
        }}
        args={[args]}
      />
    </mesh>
  ));
}

type Props = { figure: string; onReady: () => void };

function Fighters({ figure, onReady }: Props) {
  const source = useLoader(TextureLoader, figure);
  const group = useRef<Group>(null);
  const { fit } = useFit();
  const map = useMemo(() => {
    const texture = source.clone();
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, [source]);

  useEffect(() => {
    onReady();
    return () => map.dispose();
  }, [map, onReady]);

  useFrame(() => {
    if (!group.current) return;
    const e = opening.exit;
    group.current.position.y = FIGURE.worldY - (e * 7) / fit;
    group.current.scale.setScalar(1 + e * 0.12);
    group.current.visible = e < 0.999;
  });

  return (
    <group ref={group} position-y={FIGURE.worldY}>
      <mesh renderOrder={2}>
        <planeGeometry args={[FIGURE_WIDTH, FIGURE.worldHeight]} />
        <meshBasicMaterial map={map} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function World({ figure, onReady }: Props) {
  const { fit, y } = useFit();
  const tilt = useRef<Group>(null);
  useFrame(({ pointer }, delta) => {
    if (!tilt.current) return;
    const k = 1 - Math.exp(-delta * 4);
    const r = tilt.current.rotation;
    r.y += (pointer.x * 0.09 * opening.sway - r.y) * k;
    r.x += (-pointer.y * 0.05 * opening.sway - r.x) * k;
  });
  return (
    <group ref={tilt} scale={fit} position-y={y}>
      <Belt />
      <Fighters figure={figure} onReady={onReady} />
    </group>
  );
}

export default function Scene({
  active,
  figure,
  onReady,
}: Props & { active: boolean }) {
  return (
    <Canvas
      className="touch-pan-y"
      aria-hidden
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, CAMERA.z], fov: CAMERA.fov }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      eventSource={typeof document === "undefined" ? undefined : document.body}
      eventPrefix="client"
      flat
    >
      <World figure={figure} onReady={onReady} />
    </Canvas>
  );
}
