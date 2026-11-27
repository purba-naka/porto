import type { Group, Object3D, Mesh, Material, Texture } from "three";

export type BuildingModel = {
  group: Group;
  focus: { cx: number; cz: number; radius: number; height: number };
};

export function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function disposeObject(root: Object3D) {
  root.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    for (const mat of mats as Material[]) {
      const tex = (mat as unknown as { map?: Texture | null }).map;
      tex?.dispose();
      mat.dispose();
    }
  });
}
