import * as THREE from "three";
import { seeded, type BuildingModel } from "./types";

function canvasTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, repeat = false) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function facadeTex(base: string, louver: string, rows: number, cols = 4) {
  return canvasTex(512, 1024, (ctx) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 1024);
    ctx.strokeStyle = "rgba(0,0,0,0.14)";
    ctx.lineWidth = 2;
    for (let y = 0; y <= 1024; y += 1024 / (rows * 2)) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    for (let x = 0; x <= 512; x += 512 / cols) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke();
    }
    let seed = base.charCodeAt(1) * 13 + rows;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    ctx.fillStyle = louver;
    const band = 1024 / rows;
    for (let r = 0; r < rows; r++) {
      for (let line = 0; line < 4; line++) {
        const y = r * band + band * 0.25 + line * 14;
        let x = 28;
        while (x < 472) {
          const sw = 24 + rand() * 85;
          if (rand() > 0.28) ctx.fillRect(x, y, Math.min(sw, 484 - x), 6);
          x += sw + 14 + rand() * 48;
        }
      }
    }
  }, true);
}

const glassTex = () =>
  canvasTex(256, 1024, (ctx) => {
    ctx.fillStyle = "#25313f";
    ctx.fillRect(0, 0, 256, 1024);
    const fh = 1024 / 24;
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(148,180,214,0.14)";
      ctx.fillRect(8, i * fh + 6, 240, fh - 12);
      ctx.fillStyle = "#18202a";
      ctx.fillRect(0, i * fh, 256, 6);
    }
    ctx.fillRect(125, 0, 6, 1024);
  });

const vineTex = () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const greens = ["#3f7d20", "#4f9a28", "#65a30d", "#365314", "#84cc16"];
  return canvasTex(256, 256, (ctx) => {
    for (let x = 0; x < 256; x += 5) {
      const len = 175 + rand() * 80;
      for (let y = 0; y < len; y += 7) {
        ctx.fillStyle = greens[Math.floor(rand() * greens.length)];
        ctx.fillRect(x + (rand() - 0.5) * 3, y, 4 + rand() * 5, 7 + rand() * 6);
      }
    }
  }, true);
};

const bannerTex = () =>
  canvasTex(1024, 160, (ctx) => {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 1024, 160);
    ctx.fillStyle = "#0ea5e9";
    ctx.fillRect(0, 0, 24, 160);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(964, 0, 60, 160);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 34px Arial, sans-serif";
    ctx.fillStyle = "#1e3a8a";
    ctx.fillText("INTEGRITY IS NOT AN OPTION BUT A ", 440, 77);
    ctx.fillStyle = "#ea580c";
    ctx.fillText("FOUNDATION", 830, 77);
    ctx.font = "500 16px Arial, sans-serif";
    ctx.fillStyle = "#64748b";
    ctx.fillText("BINUS UNIVERSITY  |  ALAM SUTERA MAIN CAMPUS", 512, 125);
  });

const LETTERS: Record<string, string[]> = {
  B: ["11110", "10001", "11110", "10001", "11110"],
  I: ["111", "010", "010", "010", "111"],
  N: ["10001", "11001", "10101", "10011", "10001"],
  U: ["10001", "10001", "10001", "10001", "01110"],
  S: ["01111", "10000", "01110", "00001", "11110"],
};

function letter(ch: string, color: string, height: number, depth: number, emissive: number) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({
    color, roughness: 0.35, metalness: 0.1,
    emissive: new THREE.Color(emissive ? color : "#000000"), emissiveIntensity: emissive,
  });
  const grid = LETTERS[ch];
  const cell = height / grid.length;
  const geo = new THREE.BoxGeometry(cell * 1.02, cell * 1.02, depth);
  grid.forEach((row, r) =>
    [...row].forEach((v, c) => {
      if (v !== "1") return;
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set((c - (row.length - 1) / 2) * cell, ((grid.length - 1) / 2 - r) * cell, 0);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
    }),
  );
  return g;
}

export function buildBinus(): BuildingModel {
  const root = new THREE.Group();
  const rand = seeded(11);
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  const matTaupe = std({ map: facadeTex("#a99b91", "#3b3532", 9), roughness: 0.72, metalness: 0.08 });
  const matCream = std({ map: facadeTex("#ebe4dc", "#403b38", 6), roughness: 0.65, metalness: 0.06 });
  const matPodium = std({ map: facadeTex("#dcd4cc", "#3b3532", 4), roughness: 0.7, metalness: 0.06 });
  const matDark = std({ color: "#2b3038", roughness: 0.5, metalness: 0.4 });
  const matConcrete = std({ color: "#c4bcb4", roughness: 0.85 });
  const matGlass = std({ map: glassTex(), roughness: 0.18, metalness: 0.7, emissive: new THREE.Color("#ffcf87"), emissiveIntensity: 0.05 });
  const matVine = std({ map: vineTex(), transparent: true, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.85 });

  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, shadow = true) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) =>
    add(new THREE.BoxGeometry(w, h, d), m, x, y, z);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 64), std({ color: "#475569", roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 6);
  ground.receiveShadow = true;
  root.add(ground);
  box(36, 0.2, 54, std({ color: "#cbd5e1", roughness: 0.85 }), 0, 0.1, 8);
  const grass = std({ color: "#4d7c0f", roughness: 0.9 });
  for (const x of [-5.2, 5.2]) box(7.2, 0.26, 22, grass, x, 0.14, 15);
  box(2.6, 0.27, 24, std({ color: "#e2e8f0", roughness: 0.8 }), 0, 0.14, 15);

  const tz = -16;
  box(17.5, 42, 10, matGlass, 0, 21, tz - 1.2);
  box(5.6, 44.5, 11.5, matTaupe, 0, 22.25, tz);
  box(18.5, 0.8, 12.2, matConcrete, 0, 44.7, tz - 0.5);
  box(5.4, 42, 11, matTaupe, -7.2, 21, tz);
  box(6.2, 11.5, 12.4, matCream, -7.5, 24.5, tz + 0.5);
  box(5.4, 34, 11, matTaupe, 7.2, 17, tz);
  box(6.2, 12.5, 12.4, matCream, 7.5, 31.5, tz + 0.5);

  const topSign = new THREE.Group();
  let ox = -3.8;
  for (const ch of "BINUS") {
    const l = letter(ch, "#ffffff", 2.2, 0.45, 0.25);
    l.position.x = ox;
    topSign.add(l);
    ox += ch === "I" ? 1.5 : 2.05;
  }
  topSign.position.set(0.3, 45.8, tz + 5.7);
  root.add(topSign);

  box(6.4, 18, 6, matTaupe, 0, 9, -7.5);
  box(16, 4.5, 4, std({ color: "#1e293b", roughness: 0.2, metalness: 0.6, emissive: new THREE.Color("#fbbf24"), emissiveIntensity: 0.25 }), 0, 2.25, -6.5);
  box(17.5, 0.45, 5.5, matDark, 0, 4.7, -4.5);

  box(12, 14, 28, matPodium, -16.5, 7, 1);
  box(14, 15, 10, matCream, -18.5, 7.5, 12);
  box(12, 14, 28, matPodium, 16.5, 7, 1);
  box(8, 12, 24, matConcrete, 15.5, 6, 22);

  const rail = std({ color: "#e2e8f0", roughness: 0.4, metalness: 0.6 });
  const postGeo = new THREE.BoxGeometry(0.12, 1.8, 0.12);
  for (let z = 11; z <= 33; z += 1.2) add(postGeo, rail, 11.6, 12.9, z, false);
  box(0.18, 0.15, 22.5, rail, 11.6, 13.8, 22);

  const banner = add(new THREE.PlaneGeometry(16, 2.5), std({ map: bannerTex(), roughness: 0.6 }), 11.42, 6.4, 23, false);
  banner.rotation.y = -Math.PI / 2;

  const vine = (x: number, y: number, z: number, w: number, h: number, ry: number) => {
    const geo = new THREE.PlaneGeometry(w, h, 6, 4);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 0.9) * 0.18 + (p.getY(i) < 0 ? 0.12 : 0));
    geo.computeVertexNormals();
    const mesh = add(geo, matVine, x, y, z, false);
    mesh.rotation.y = ry;
  };
  for (const h of [4.5, 8.5, 12.2]) {
    vine(-10.35, h, 0, 22, 3.0, Math.PI / 2);
    vine(10.35, h, 0, 22, 3.0, -Math.PI / 2);
  }
  for (const h of [9.5, 13.5]) vine(-20.5, h, 17.15, 9, 3.2, 0);
  vine(11.35, 9.6, 22, 23, 3.4, -Math.PI / 2);
  vine(11.35, 3.8, 22, 23, 2.8, -Math.PI / 2);
  for (const h of [8.5, 13.0, 16.5]) vine(0, h, -4.35, 5.2, 2.8, 0);

  box(5.5, 0.35, 28, matDark, -10.5, 4.3, 18);
  const pillar = new THREE.CylinderGeometry(0.14, 0.14, 4.3, 10);
  for (let z = 6; z <= 30; z += 4.8) {
    add(pillar, matDark, -12.8, 2.15, z);
    add(pillar, matDark, -8.2, 2.15, z);
  }

  const statue = new THREE.Group();
  const colors = ["#ea580c", "#facc15", "#2563eb", "#22c55e", "#9333ea"];
  let sx = -3.8;
  [..."BINUS"].forEach((ch, i) => {
    const l = letter(ch, colors[i], 2.1, 0.65, 0);
    l.position.set(sx, 1.25, 0);
    statue.add(l);
    sx += ch === "I" ? 1.5 : 2.05;
  });
  const ped = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 1.6), matConcrete);
  ped.position.set(0.2, 0.25, 0);
  ped.receiveShadow = true;
  statue.add(ped);
  statue.position.set(-0.2, 0.1, 3.2);
  root.add(statue);

  const trunkM = std({ color: "#5c4033", roughness: 0.9 });
  const f1 = std({ color: "#2e6f24", roughness: 0.85 });
  const f2 = std({ color: "#4d7c0f", roughness: 0.85 });
  const tree = (x: number, y: number, z: number, s = 1) => {
    const g = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.26 * s, 2.2 * s, 7), trunkM);
    t.position.y = 1.1 * s;
    t.castShadow = true;
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5 * s, 1), f1);
    c1.position.y = 2.6 * s;
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 * s, 1), f2);
    c2.position.set(0.7 * s, 2.2 * s, 0.4 * s);
    g.add(t, c1, c2);
    g.position.set(x, y, z);
    root.add(g);
  };
  [-21, -17, -14].forEach((x, i) => tree(x, 14.5, 10 - i * 4, 0.9 + (i % 2) * 0.25));
  [14, 17, 20].forEach((x, i) => tree(x, 14.0, 9 - i * 5, 0.95 + (i % 2) * 0.2));
  tree(0, 18.0, -7.5, 0.75);

  const cone = new THREE.ConeGeometry(0.65, 1.8, 8);
  for (let z = 8; z <= 32; z += 2.2) add(cone, f2, 10.2, 1.0, z);
  const round = new THREE.DodecahedronGeometry(0.75, 1);
  for (const x of [-5.2, 5.2]) {
    for (let z = 7; z <= 22; z += 4.5) {
      add(round, f1, x + (rand() - 0.5) * 2.5, 0.65, z).scale.set(1.2, 0.75, 1.2);
    }
  }

  return { group: root, focus: { cx: -2, cz: 6, radius: 34, height: 48 } };
}
