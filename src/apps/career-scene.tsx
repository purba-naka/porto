"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import type { MotionValue } from "motion/react";
import { useRiceStore } from "@/stores/rice-store";
import { buildBinus } from "@/apps/career-models/binus";
import { buildPupuk } from "@/apps/career-models/pupuk";
import { disposeObject, type BuildingModel } from "@/apps/career-models/types";
import type { Chapter } from "@/content/profile";

const FOV = 36;
const START_ANGLE = 0.55;

function Model({ kind, progress, still }: { kind: Chapter["kind"]; progress: MotionValue<number>; still: boolean }) {
  const model: BuildingModel = useMemo(() => (kind === "campus" ? buildBinus() : buildPupuk()), [kind]);
  const rig = useRef<Group>(null);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const { cx, cz, radius, height } = model.focus;

  useEffect(() => () => disposeObject(model.group), [model]);

  useEffect(() => {
    const vfov = (FOV * Math.PI) / 180;
    const aspect = Math.max(0.3, size.width / Math.max(1, size.height));
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    const elev = (16 * Math.PI) / 180;
    const distW = radius / Math.tan(hfov / 2);
    const distH = (height * Math.cos(elev) + radius * Math.sin(elev) * 2) / (2 * Math.tan(vfov / 2));
    const dist = Math.max(distW, distH) * 1.08 + radius * 0.4;
    const cy = height * 0.45;
    camera.position.set(0, cy + dist * Math.sin(elev), dist * Math.cos(elev));
    camera.lookAt(0, cy, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, radius, height, invalidate]);

  useEffect(() => {
    const off = progress.on("change", () => invalidate());
    invalidate();
    return off;
  }, [progress, invalidate]);

  useFrame(() => {
    if (!rig.current) return;
    rig.current.rotation.y = START_ANGLE + (still ? 0 : progress.get() * Math.PI * 2);
  });

  return (
    <group ref={rig}>
      <primitive object={model.group} position={[-cx, 0, -cz]} />
    </group>
  );
}

export default function CareerScene({ kind, progress }: { kind: Chapter["kind"]; progress: MotionValue<number> }) {
  const motion = useRiceStore((s) => s.motion);
  const campus = kind === "campus";
  const sky = campus ? "#6ba6e5" : "#b8c9d7";
  return (
    <Canvas
      shadows
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ fov: FOV, near: 1, far: 600 }}
      gl={{ antialias: true }}
      aria-label={campus ? "3D model of the Binus Alam Sutera campus" : "3D model of the Pupuk Indonesia office"}
    >
      <color attach="background" args={[sky]} />
      <fogExp2 attach="fog" args={[sky, campus ? 0.0035 : 0.004]} />
      <ambientLight intensity={campus ? 0.45 : 0.3} />
      <hemisphereLight args={[campus ? "#8ec5fc" : "#eaf4ff", "#5c4b42", campus ? 0.6 : 1.4]} />
      <directionalLight
        color={campus ? "#ffcc99" : "#ffe4c2"}
        intensity={campus ? 1.5 : 2.2}
        position={campus ? [48, 40, 38] : [-24, 38, 24]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
        shadow-camera-far={200}
        shadow-bias={-0.0005}
      />
      <Model kind={kind} progress={progress} still={motion !== "full"} />
    </Canvas>
  );
}
