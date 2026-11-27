import * as THREE from "three";
import { seeded, type BuildingModel } from "./types";

export function buildPupuk(): BuildingModel {
  const root = new THREE.Group();
  const rand = seeded(5);
  const mat = (color: string, roughness = 0.75, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const concrete = mat("#858b91"), edge = mat("#5d6670"), dark = mat("#252c35", 0.35);
  const glass = new THREE.MeshStandardMaterial({ color: "#25394b", roughness: 0.22, metalness: 0.45 });
  const litGlass = new THREE.MeshStandardMaterial({ color: "#5a6872", roughness: 0.3, metalness: 0.25 });
  const white = mat("#d8d8d2"), leaf = mat("#2f7047"), groundMat = mat("#64745e");

  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = root) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = root, seg = 8) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(50, 50, 0.5, 64), groundMat);
  ground.position.set(0, -0.45, 6);
  ground.receiveShadow = true;
  root.add(ground);
  box(90, 0.08, 10, mat("#42494d"), 0, -0.17, 24);
  for (let i = -40; i < 42; i += 8) box(3, 0.02, 0.16, mat("#e7dfb9"), i, -0.11, 24);

  const building = new THREE.Group();
  root.add(building);
  box(26, 17, 10, concrete, 0, 8.5, 0, building);
  box(26.7, 1.0, 10.5, edge, 0, 17.2, 0, building);
  box(26.5, 0.65, 10.3, edge, 0, 0.35, 0, building);

  for (let col = 0; col < 13; col++) {
    const x = -11.8 + col * 1.97;
    for (let row = 0; row < 7; row++) {
      box(1.55, 1.78, 0.12, (row + col) % 4 === 0 ? litGlass : glass, x, 2.0 + row * 2.12, 5.08, building);
    }
  }
  for (let col = 0; col <= 13; col++) box(0.22, 14.8, 0.22, white, -12.95 + col * 1.99, 9, 5.2, building);
  for (let row = 0; row <= 7; row++) box(26, 0.16, 0.24, edge, 0, 1.05 + row * 2.12, 5.22, building);
  for (let row = 0; row < 7; row++) {
    for (const z of [-2.8, 0, 2.8]) box(0.12, 1.65, 1.0, glass, 13.08, 2 + row * 2.12, z, building);
  }

  box(8, 1.4, 3.0, edge, 0, 1.0, 6.0);
  box(10, 0.28, 4.2, white, 0, 1.9, 6.2);
  for (let x = -3.3; x <= 3.31; x += 1.1) cyl(0.09, 0.09, 1.4, edge, x, 1.0, 7.4);

  box(25.5, 0.55, 9.7, edge, 0, 17.95, 0);
  const hvac = mat("#aeb4b6");
  for (let i = 0; i < 4; i++) {
    box(3.0, 1.0, 2.0, hvac, -8 + i * 5, 18.65, -1.5);
    box(0.22, 0.3, 1.4, dark, -8 + i * 5, 19.3, -1.5);
  }
  for (let i = 0; i < 5; i++) {
    cyl(0.045, 0.045, 3.0, edge, -10 + i * 5, 20.1, -3.5);
    cyl(0.13, 0.13, 0.18, white, -10 + i * 5, 21.65, -3.5);
  }

  box(19.5, 1.25, 0.32, mat("#737c83"), 0, 16.95, 5.28);
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 160;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.font = "600 48px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#d9d3b7";
    ctx.fillText("PT PUPUK INDONESIA (PERSERO)", 512, 82);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(15.5, 2.35),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }),
  );
  sign.position.set(0, 17.0, 5.48);
  root.add(sign);

  ["#e9b52f", "#168b68", "#3286c7", "#8cbd42"].forEach((col, i) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), mat(col, 0.35));
    const a = (i * Math.PI) / 2;
    s.position.set(-10.3 + Math.cos(a) * 0.34, 17 + Math.sin(a) * 0.34, 5.52);
    building.add(s);
  });

  cyl(0.055, 0.055, 5.5, edge, -0.2, 3.2, 8.5);
  const flagGeo = new THREE.PlaneGeometry(2.0, 1.25, 24, 12);
  const colors: number[] = [];
  for (let j = 0; j <= 12; j++) {
    for (let i = 0; i <= 24; i++) {
      const col = new THREE.Color(j / 12 < 0.5 ? "#d9272e" : "#f4f0e6");
      colors.push(col.r, col.g, col.b);
    }
  }
  flagGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }));
  const fp = flagGeo.attributes.position;
  for (let j = 0; j <= 12; j++) {
    for (let i = 0; i <= 24; i++) fp.setZ(j * 25 + i, Math.sin((i / 24) * 8 + (j / 12) * 1.3) * 0.12 * (i / 24));
  }
  flagGeo.computeVertexNormals();
  flag.position.set(0.82, 5.1, 8.5);
  root.add(flag);

  const trunk = mat("#624a35");
  const tree = (x: number, z: number, scale: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    root.add(g);
    cyl(0.18, 0.3, 2.0, trunk, 0, 1, 0, g, 7);
    for (let i = 0; i < 4; i++) {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15 - i * 0.08, 1), leaf);
      crown.position.set((rand() - 0.5) * 0.5, 2.0 + i * 0.48, (rand() - 0.5) * 0.5);
      crown.castShadow = true;
      g.add(crown);
    }
  };
  for (let x = -23; x <= 23; x += 3.1) tree(x, 9.2, 0.85 + rand() * 0.35);
  for (let z = -8; z <= 12; z += 4) {
    tree(-18, z, 0.9);
    tree(18, z, 1.0);
  }

  for (let i = 0; i < 7; i++) {
    const h = 8 + rand() * 17;
    const x = -33 + i * 11;
    box(7, h, 7, mat(i % 2 ? "#aeb8c0" : "#8999a6"), x, h / 2, -22);
    for (let y = 1.5; y < h - 1; y += 2.5) box(7.05, 0.12, 7.05, litGlass, x, y, -22);
  }
  for (let i = 0; i < 3; i++) {
    const h = 12 + rand() * 10;
    box(8, h, 8, mat("#c9c8c0"), 24 + i * 8, h / 2, -10);
  }

  for (let i = 0; i < 7; i++) {
    const car = new THREE.Group();
    root.add(car);
    const x = -17 + i * 4.8;
    box(2.0, 0.65, 3.5, mat(i % 2 ? "#d9dfe1" : "#303b48"), x, 0.45, 14, car);
    box(1.55, 0.65, 1.65, litGlass, x, 0.98, 13.85, car);
    for (const wx of [-0.72, 0.72]) {
      for (const wz of [12.9, 15.1]) cyl(0.34, 0.34, 0.18, dark, x + wx, 0.32, wz, car, 12).rotation.z = Math.PI / 2;
    }
  }
  box(29, 0.25, 12.5, mat("#777d78"), 0, -0.05, 0);
  box(28, 0.12, 11.5, mat("#a5a9a4"), 0, 0.12, 0);

  return { group: root, focus: { cx: 0, cz: 6, radius: 27, height: 24 } };
}
