/* ==========================================================================
   CHERIÉ BOX V2.5 — Interactive 3D Gift Box Studio Configurator (Three.js)
   Features:
   - Rigid Warm Ivory Box modeled on reference photo with lush Blush-Pink
     shredded crinkle paper (1024px bump-textured cushion + 260 3D curled strands)
   - Unmistakable Petite (1–4 items) vs Grand (5–8 items, ~49% wider) 3D scale
   - Instant 3D spawning & spring-pop animation for all 27 Studio items
   - Custom-fitted 3D Box Lid with sculpted Burgundy Silk Bow & live Gold-Foil
     'Allison' (Cindy Chen style) calligraphy name engraving
   - 24/7 unrestricted 360° mouse & touch OrbitControls (even at 0 items)
   ========================================================================== */

import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { RoundedBoxGeometry } from '../vendor/three/RoundedBoxGeometry.js';

export const BOX_3D_DIMENSIONS = {
  petite: {
    id: 'petite',
    width: 2.68,
    height: 0.92,
    depth: 2.18,
    wall: 0.105,
    paperY: 0.34,
    defaultDistance: 5.05
  },
  grand: {
    id: 'grand',
    width: 3.98,
    height: 1.08,
    depth: 2.90,
    wall: 0.115,
    paperY: 0.38,
    defaultDistance: 5.55
  }
};

/* Tailored 3D silhouette & dimensions for all 15 Everyday + 12 Seasonal items */
export const STUDIO_ITEM_3D_SPECS = {
  // Everyday Picks (15)
  'ep-scented-candle':   { shape: 'candle',    r: 0.29, h: 0.52, bodyColor: '#FBF5EA', accentColor: '#E8D9C0' },
  'ep-room-spray':       { shape: 'spray',     r: 0.18, h: 0.62, bodyColor: '#F5EFE6', accentColor: '#D6C5A9', tiltZ: 0.38 },
  'ep-reed-diffuser':    { shape: 'diffuser',  r: 0.23, h: 0.44, bodyColor: '#F3ECE2', accentColor: '#2B221E' },
  'ep-hand-cream':       { shape: 'tube',      w: 0.34, h: 0.58, d: 0.20, bodyColor: '#FAF2E8', accentColor: '#2C221E', tiltX: -0.28 },
  'ep-lip-balm':         { shape: 'tin',       r: 0.25, h: 0.18, bodyColor: '#E5DDD2', accentColor: '#CBBBA6' },
  'ep-sheet-mask':       { shape: 'flatpack',  w: 0.62, h: 0.12, d: 0.72, bodyColor: '#F7F1E8', accentColor: '#E3D7C7' },
  'ep-ceramic-mug':      { shape: 'mug',       r: 0.29, h: 0.52, bodyColor: '#F8F3EB', accentColor: '#4A352B' },
  'ep-mini-notebook':    { shape: 'flatpack',  w: 0.56, h: 0.16, d: 0.72, bodyColor: '#B8B59E', accentColor: '#8D8A73' },
  'ep-tumbler':          { shape: 'tumbler',   r: 0.23, h: 0.68, bodyColor: '#EFE5D8', accentColor: '#8D857E', tiltZ: -0.45 },
  'ep-chocolate-box':    { shape: 'flatpack',  w: 0.68, h: 0.22, d: 0.54, bodyColor: '#DFCDBE', accentColor: '#8D6951' },
  'ep-butter-cookies':   { shape: 'tin',       r: 0.35, h: 0.24, bodyColor: '#DFC7A7', accentColor: '#B99668' },
  'ep-candy-jar':        { shape: 'jar',       r: 0.26, h: 0.52, bodyColor: '#FDF9F3', accentColor: '#C9C4BE' },
  'ep-mini-plushie':     { shape: 'keepsake',  w: 0.56, h: 0.56, d: 0.26, bodyColor: '#E8D3BA', accentColor: '#8C6849' },
  'ep-keychain':         { shape: 'keepsake',  w: 0.44, h: 0.48, d: 0.14, bodyColor: '#F5ECE0', accentColor: '#D4AF6A' },
  'ep-hair-clip':        { shape: 'keepsake',  w: 0.52, h: 0.42, d: 0.20, bodyColor: '#EFE4D4', accentColor: '#D5C0A5' },

  // Seasonal Picks — Christmas Collection (12)
  'sp-candy-cane':       { shape: 'keepsake',  w: 0.46, h: 0.56, d: 0.16, bodyColor: '#FDF6F0', accentColor: '#B3242E' },
  'sp-gingerbread':      { shape: 'keepsake',  w: 0.56, h: 0.52, d: 0.18, bodyColor: '#B8743B', accentColor: '#8F5322' },
  'sp-choco-tin':        { shape: 'tin',       r: 0.35, h: 0.25, bodyColor: '#A91E29', accentColor: '#D6AE58' },
  'sp-hot-cocoa':        { shape: 'flatpack',  w: 0.66, h: 0.24, d: 0.58, bodyColor: '#AD202B', accentColor: '#F5E7D3' },
  'sp-xmas-candle':      { shape: 'candle',    r: 0.29, h: 0.52, bodyColor: '#F8E6C8', accentColor: '#9E202B' },
  'sp-xmas-mug':         { shape: 'mug',       r: 0.29, h: 0.52, bodyColor: '#F6EFE4', accentColor: '#9E1E28' },
  'sp-santa-plush':      { shape: 'keepsake',  w: 0.56, h: 0.58, d: 0.26, bodyColor: '#B8212D', accentColor: '#FAF5EE' },
  'sp-snowman-plush':    { shape: 'keepsake',  w: 0.54, h: 0.58, d: 0.26, bodyColor: '#FAF7F2', accentColor: '#B2222E' },
  'sp-snow-globe':       { shape: 'snowglobe', r: 0.28, h: 0.56, bodyColor: '#A81F2A', accentColor: '#D6AF5C' },
  'sp-stocking':         { shape: 'keepsake',  w: 0.50, h: 0.56, d: 0.18, bodyColor: '#B51F2C', accentColor: '#FAF6F0' },
  'sp-ornaments':        { shape: 'flatpack',  w: 0.68, h: 0.20, d: 0.54, bodyColor: '#9E1D27', accentColor: '#D5AC54' },
  'sp-reindeer-keychain':{ shape: 'keepsake',  w: 0.46, h: 0.50, d: 0.16, bodyColor: '#C89562', accentColor: '#A9212C' }
};

/* Balanced slot layout inside box interior (normalized [-1..1] coordinates) */
function computeSlotCoords(count) {
  if (count <= 0) return [];
  if (count === 1) return [{ nx: 0, nz: 0, rotY: 0.04 }];
  if (count === 2) {
    return [
      { nx: -0.46, nz: 0.02, rotY: 0.08 },
      { nx: 0.46, nz: -0.02, rotY: -0.07 }
    ];
  }
  if (count === 3) {
    return [
      { nx: -0.48, nz: -0.36, rotY: 0.09 },
      { nx: 0.48, nz: -0.34, rotY: -0.08 },
      { nx: 0.0, nz: 0.42, rotY: 0.04 }
    ];
  }
  if (count === 4) {
    return [
      { nx: -0.48, nz: -0.40, rotY: 0.07 },
      { nx: 0.48, nz: -0.40, rotY: -0.07 },
      { nx: -0.46, nz: 0.42, rotY: -0.05 },
      { nx: 0.46, nz: 0.42, rotY: 0.06 }
    ];
  }
  // 5 to 8 items (Grand box: 2 rows of 3 or 4)
  const topCount = Math.ceil(count / 2);
  const botCount = count - topCount;
  const slots = [];
  for (let i = 0; i < topCount; i++) {
    const nx = topCount === 1 ? 0 : -0.68 + (1.36 * i) / (topCount - 1);
    slots.push({ nx, nz: -0.42, rotY: ((i % 2 === 0 ? 1 : -1) * 0.06) });
  }
  for (let i = 0; i < botCount; i++) {
    const nx = botCount === 1 ? 0 : -0.64 + (1.28 * i) / Math.max(1, botCount - 1);
    slots.push({ nx, nz: 0.44, rotY: ((i % 2 === 0 ? -1 : 1) * 0.06) });
  }
  return slots;
}

/* Generate high-res Blush-Pink Shredded Crinkle Paper Texture & Bump Map */
let cachedPaperTextures = null;
function getCrinklePaperTextures() {
  if (cachedPaperTextures) return cachedPaperTextures;

  const size = 768;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#F2A3B3';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#606060';
  bctx.fillRect(0, 0, size, size);

  const pinkShades = [
    '#F9BDC8',
    '#F5A8B7',
    '#FDD5DD',
    '#EC96A7',
    '#FCC8D2',
    '#FFE3E8',
    '#F09FB0'
  ];

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 950; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 70 + rand() * 130;
    const angle = rand() * Math.PI * 2;
    const width = 4.5 + rand() * 5.5;
    const shade = pinkShades[i % pinkShades.length];

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Subtle paper strip drop shadow for rich depth
    ctx.strokeStyle = 'rgba(138, 52, 70, 0.22)';
    ctx.lineWidth = width + 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 2);
    for (let s = 1; s <= 5; s++) {
      const px = -len * 0.5 + (len * s) / 5;
      const py = (s % 2 === 0 ? 1 : -1) * (4 + rand() * 5) + 2;
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Crisp crinkle strip body
    ctx.strokeStyle = shade;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, 0);
    for (let s = 1; s <= 5; s++) {
      const px = -len * 0.5 + (len * s) / 5;
      const py = (s % 2 === 0 ? 1 : -1) * (4 + rand() * 5);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Corresponding bump height stroke
    bctx.save();
    bctx.translate(x, y);
    bctx.rotate(angle);
    const lum = Math.floor(135 + rand() * 115);
    bctx.strokeStyle = `rgb(${lum},${lum},${lum})`;
    bctx.lineWidth = width;
    bctx.lineCap = 'round';
    bctx.beginPath();
    bctx.moveTo(-len * 0.5, 0);
    bctx.lineTo(0, 5);
    bctx.lineTo(len * 0.5, -3);
    bctx.stroke();
    bctx.restore();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  cachedPaperTextures = { map, bumpMap };
  return cachedPaperTextures;
}

/* Build a crinkled 3D paper ribbon strip geometry for volumetric InstancedMesh curls */
function createCrinkleStripGeometry() {
  const pts = [
    new THREE.Vector3(-0.22, 0.0, 0.0),
    new THREE.Vector3(-0.11, 0.045, 0.03),
    new THREE.Vector3(0.0, -0.02, -0.035),
    new THREE.Vector3(0.12, 0.05, 0.025),
    new THREE.Vector3(0.24, 0.01, -0.015)
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 10, 0.014, 4, false);
  geo.scale(1, 0.42, 1.35);
  return geo;
}

/* Crop away the bottom caption pill from Drive item photos so 3D decals look studio-clean */
const productTextureCache = new Map();
function loadCleanItemTexture(url, onReady) {
  if (productTextureCache.has(url)) {
    const cached = productTextureCache.get(url);
    if (onReady) onReady(cached);
    return cached;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FAF5EE';
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  productTextureCache.set(url, tex);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.fillStyle = '#FAF5EE';
    ctx.fillRect(0, 0, 512, 512);
    // Crop top 84% of source image to omit the bottom catalog label pill cleanly
    const srcH = Math.round(img.height * 0.84);
    const srcW = img.width;
    const scale = Math.max(512 / srcW, 512 / srcH);
    const dw = srcW * scale;
    const dh = srcH * scale;
    ctx.drawImage(img, 0, 0, srcW, srcH, (512 - dw) * 0.5, (512 - dh) * 0.5, dw, dh);
    tex.needsUpdate = true;
    if (onReady) onReady(tex);
  };
  img.src = url;
  return tex;
}

/* Construct a tailored multi-part 3D gift item mesh */
function buildItem3DMesh(item, spec, requestRender) {
  const group = new THREE.Group();
  const tex = loadCleanItemTexture(item.image, requestRender);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: spec.bodyColor || '#F7F1E8',
    roughness: 0.48,
    metalness: 0.05
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: spec.accentColor || '#C89B4B',
    roughness: 0.34,
    metalness: 0.28
  });
  const photoMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.42,
    metalness: 0.03
  });

  if (spec.shape === 'candle' || spec.shape === 'jar') {
    const r = spec.r;
    const h = spec.h;
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: spec.bodyColor,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.65
    });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, h, 28), glassMat);
    jar.position.y = h * 0.5;
    jar.castShadow = true;
    jar.receiveShadow = true;
    group.add(jar);

    // Curved front photo label wrapped cleanly around cylinder
    const labelGeo = new THREE.CylinderGeometry(r + 0.004, r * 0.96 + 0.004, h * 0.72, 24, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    const label = new THREE.Mesh(labelGeo, photoMat);
    label.position.y = h * 0.48;
    group.add(label);

    if (spec.shape === 'candle') {
      const wax = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.04, 24),
        new THREE.MeshStandardMaterial({ color: '#FFFDF7', roughness: 0.6 })
      );
      wax.position.y = h - 0.02;
      group.add(wax);
      const wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8),
        new THREE.MeshStandardMaterial({ color: '#2B1F1A' })
      );
      wick.position.y = h + 0.02;
      group.add(wick);
      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 10),
        new THREE.MeshBasicMaterial({ color: '#FFBE55' })
      );
      flame.scale.set(0.7, 1.45, 0.7);
      flame.position.y = h + 0.065;
      group.add(flame);
    } else {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.09, 24), accentMat);
      cap.position.y = h + 0.04;
      cap.castShadow = true;
      group.add(cap);
    }
  } else if (spec.shape === 'mug') {
    const r = spec.r;
    const h = spec.h;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, h, 28), bodyMat);
    cup.position.y = h * 0.5;
    cup.castShadow = true;
    cup.receiveShadow = true;
    group.add(cup);

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.86, r * 0.82, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.35 })
    );
    inner.position.y = h - 0.01;
    group.add(inner);

    const decalGeo = new THREE.CylinderGeometry(r + 0.004, r * 0.92 + 0.004, h * 0.78, 24, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    const decal = new THREE.Mesh(decalGeo, photoMat);
    decal.position.y = h * 0.48;
    group.add(decal);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(h * 0.27, 0.036, 12, 24, Math.PI * 1.05), bodyMat);
    handle.rotation.z = -Math.PI * 0.5;
    handle.position.set(r - 0.01, h * 0.5, 0);
    handle.castShadow = true;
    group.add(handle);
  } else if (spec.shape === 'tumbler' || spec.shape === 'spray') {
    const r = spec.r;
    const h = spec.h;
    const pivot = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.86, h, 26), bodyMat);
    cyl.position.y = h * 0.5;
    cyl.castShadow = true;
    pivot.add(cyl);

    const decalGeo = new THREE.CylinderGeometry(r + 0.004, r * 0.86 + 0.004, h * 0.7, 22, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    const decal = new THREE.Mesh(decalGeo, photoMat);
    decal.position.y = h * 0.48;
    pivot.add(decal);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.09, 24), accentMat);
    lid.position.y = h + 0.04;
    pivot.add(lid);

    if (spec.shape === 'spray') {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.11, 16), accentMat);
      nozzle.position.y = h + 0.12;
      pivot.add(nozzle);
    }

    if (spec.tiltZ) {
      pivot.rotation.z = spec.tiltZ;
      pivot.position.y = 0.06;
    }
    group.add(pivot);
  } else if (spec.shape === 'diffuser') {
    const r = spec.r;
    const h = spec.h;
    const bottle = new THREE.Mesh(new RoundedBoxGeometry(r * 1.75, h * 0.72, r * 1.45, 3, 0.05), bodyMat);
    bottle.position.y = h * 0.36;
    bottle.castShadow = true;
    group.add(bottle);

    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.45, h * 0.56), photoMat);
    frontFace.position.set(0, h * 0.36, r * 0.73 + 0.004);
    group.add(frontFace);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.11, 16), accentMat);
    collar.position.y = h * 0.76;
    group.add(collar);

    const stickMat = new THREE.MeshStandardMaterial({ color: '#3B2C24', roughness: 0.7 });
    const angles = [-0.22, -0.1, 0, 0.11, 0.23];
    angles.forEach((ang, idx) => {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.44, 6), stickMat);
      stick.position.set(Math.sin(ang) * 0.06, h * 0.88, (idx - 2) * 0.018);
      stick.rotation.z = -ang;
      stick.rotation.x = (idx - 2) * 0.06;
      group.add(stick);
    });
  } else if (spec.shape === 'tin') {
    const r = spec.r;
    const h = spec.h;
    const sideMat = new THREE.MeshStandardMaterial({ color: spec.bodyColor, roughness: 0.35, metalness: 0.25 });
    const tin = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), [sideMat, photoMat, sideMat]);
    tin.position.y = h * 0.5;
    tin.castShadow = true;
    tin.receiveShadow = true;
    group.add(tin);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 10, 32), accentMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = h;
    group.add(rim);
  } else if (spec.shape === 'snowglobe') {
    const r = spec.r;
    const baseH = 0.18;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.82, r * 0.94, baseH, 26), bodyMat);
    ped.position.y = baseH * 0.5;
    ped.castShadow = true;
    group.add(ped);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.83, 0.018, 10, 28), accentMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = baseH;
    group.add(ring);

    // Inner pine tree & snow
    const tree = new THREE.Mesh(
      new THREE.ConeGeometry(r * 0.42, r * 0.95, 14),
      new THREE.MeshStandardMaterial({ color: '#2F6644', roughness: 0.6 })
    );
    tree.position.y = baseH + r * 0.52;
    group.add(tree);

    const glassGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(r * 0.88, 24, 24),
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        transparent: true,
        opacity: 0.36,
        roughness: 0.06,
        clearcoat: 1.0
      })
    );
    glassGlobe.position.y = baseH + r * 0.72;
    group.add(glassGlobe);
  } else if (spec.shape === 'tube') {
    const pivot = new THREE.Group();
    const tubeGeo = new RoundedBoxGeometry(spec.w, spec.h, spec.d, 3, 0.06);
    const tube = new THREE.Mesh(tubeGeo, bodyMat);
    tube.position.y = spec.h * 0.5 + 0.07;
    tube.castShadow = true;
    pivot.add(tube);

    const face = new THREE.Mesh(new THREE.PlaneGeometry(spec.w * 0.86, spec.h * 0.82), photoMat);
    face.position.set(0, spec.h * 0.5 + 0.07, spec.d * 0.5 + 0.004);
    pivot.add(face);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.09, 16), accentMat);
    cap.position.y = 0.045;
    pivot.add(cap);

    pivot.rotation.x = spec.tiltX || -0.26;
    pivot.position.y = 0.03;
    group.add(pivot);
  } else if (spec.shape === 'flatpack') {
    const { w, h, d } = spec;
    const boxGeo = new RoundedBoxGeometry(w, h, d, 3, 0.035);
    const pack = new THREE.Mesh(boxGeo, bodyMat);
    pack.position.y = h * 0.5;
    pack.castShadow = true;
    pack.receiveShadow = true;
    group.add(pack);

    const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, d * 0.9), photoMat);
    topPlate.rotation.x = -Math.PI * 0.5;
    topPlate.position.y = h + 0.003;
    group.add(topPlate);
  } else {
    // 'keepsake' (Plushies, Candy Cane, Gingerbread, Stocking, Keychains, Hair Clip)
    const { w, h, d } = spec;
    const pivot = new THREE.Group();
    const cushionGeo = new RoundedBoxGeometry(w, h, d, 4, 0.065);
    const cushion = new THREE.Mesh(cushionGeo, bodyMat);
    cushion.position.y = h * 0.5;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    pivot.add(cushion);

    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, h * 0.88), photoMat);
    frontFace.position.set(0, h * 0.5, d * 0.5 + 0.004);
    pivot.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, h * 0.88), photoMat);
    backFace.rotation.y = Math.PI;
    backFace.position.set(0, h * 0.5, -d * 0.5 - 0.004);
    pivot.add(backFace);

    // Gentle recline into the pink crinkle paper so keepsake faces both overhead & front cameras!
    pivot.rotation.x = -0.36;
    pivot.position.y = 0.04;
    group.add(pivot);
  }

  return group;
}

/* Render high-DPI 4:3 Warm Ivory Lid Top Texture with Cindy Chen ('Allison') Gold Foil Engraving */
function drawEngravedLidCanvas(canvas, recipientName) {
  const W = 1200;
  const H = 900;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Matte Warm Ivory fine gift-box paper surface
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#FDFBF6');
  bgGrad.addColorStop(0.55, '#FAF5EC');
  bgGrad.addColorStop(1, '#F2EAE0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle recessed gold-champagne hairline border
  ctx.strokeStyle = 'rgba(196, 154, 78, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(44, 44, W - 88, H - 88);

  const clean = (recipientName || '').trim();
  const displayStr = clean || 'Your Engraved Name';
  const isPlaceholder = !clean;

  ctx.save();
  // Shift slightly left of the right-side burgundy ribbon band (x = 0.42W) so name sits centered in the open ivory field
  ctx.translate(W * 0.425, H * 0.49);
  ctx.rotate(-0.105); // Graceful diagonal calligraphic flow matching Cindy Chen reference

  // Dynamic auto-fit font size in 'Allison' signature script
  let fontSize = isPlaceholder ? 116 : 168;
  ctx.font = `400 ${fontSize}px 'Allison', 'Birthstone', 'Great Vibes', cursive`;
  while (ctx.measureText(displayStr).width > W * 0.62 && fontSize > 62) {
    fontSize -= 6;
    ctx.font = `400 ${fontSize}px 'Allison', 'Birthstone', 'Great Vibes', cursive`;
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Soft deboss highlight & shadow for authentic hot-foil stamping feel
  ctx.shadowColor = isPlaceholder ? 'rgba(150, 106, 30, 0.16)' : 'rgba(92, 58, 8, 0.34)';
  ctx.shadowBlur = isPlaceholder ? 2 : 4;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;

  const foilGrad = ctx.createLinearGradient(-W * 0.28, -55, W * 0.28, 55);
  if (isPlaceholder) {
    foilGrad.addColorStop(0, 'rgba(164, 118, 38, 0.56)');
    foilGrad.addColorStop(0.5, 'rgba(192, 146, 62, 0.72)');
    foilGrad.addColorStop(1, 'rgba(154, 108, 32, 0.56)');
  } else {
    foilGrad.addColorStop(0, '#784C0A');
    foilGrad.addColorStop(0.28, '#B8821F');
    foilGrad.addColorStop(0.52, '#D39F38');
    foilGrad.addColorStop(0.76, '#9F6B14');
    foilGrad.addColorStop(1, '#734708');
  }

  ctx.fillStyle = foilGrad;
  ctx.fillText(displayStr, 0, 0);
  if (!isPlaceholder) {
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = 'rgba(120, 76, 10, 0.42)';
    ctx.strokeText(displayStr, 0, 0);
  }
  ctx.restore();
}

export function createGiftBox3DStage(containerEl, initialOpts = {}) {
  let currentSizeId = initialOpts.boxSize === 'grand' ? 'grand' : 'petite';
  let currentEngravedName = initialOpts.lidName || '';
  let isLidClosed = Boolean(initialOpts.lidClosed);
  let lidProgress = isLidClosed ? 1 : 0; // 0 = open, 1 = closed on box
  let disposed = false;

  const scene = new THREE.Scene();

  const width = Math.max(280, containerEl.clientWidth || 380);
  const height = Math.max(240, containerEl.clientHeight || 315);

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 45);
  camera.position.set(0.38, 4.15, 4.45);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  // OrbitControls — Active 24/7 for mouse drag, wheel zoom & 1-finger/2-finger touch!
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.42, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.rotateSpeed = 0.85;
  controls.zoomSpeed = 0.85;
  controls.minDistance = 2.55;
  controls.maxDistance = 7.9;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI * 0.465;
  controls.update();

  // Warm Boutique Studio Lighting
  const hemiLight = new THREE.HemisphereLight('#FFFDF9', '#EADFD2', 1.15);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFF9F0', 1.35);
  keyLight.position.set(3.8, 6.4, 4.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -3.6;
  keyLight.shadow.camera.right = 3.6;
  keyLight.shadow.camera.top = 3.6;
  keyLight.shadow.camera.bottom = -3.6;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#FCE8DA', 0.55);
  rimLight.position.set(-4.2, 3.5, -3.2);
  scene.add(rimLight);

  // Soft Ground Shadow Catcher
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.13 })
  );
  shadowPlane.rotation.x = -Math.PI * 0.5;
  shadowPlane.position.y = -0.01;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const boxShellGroup = new THREE.Group();
  const itemsGroup = new THREE.Group();
  const lidGroup = new THREE.Group();
  rootGroup.add(boxShellGroup);
  rootGroup.add(itemsGroup);
  rootGroup.add(lidGroup);

  // Shared Rigid Box & Lid Materials
  const ivoryWallMat = new THREE.MeshStandardMaterial({
    color: '#FCF9F4',
    roughness: 0.6,
    metalness: 0.02
  });
  const ivoryInnerRimMat = new THREE.MeshStandardMaterial({
    color: '#F4EDE3',
    roughness: 0.68,
    metalness: 0.01
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: '#772C36',
    roughness: 0.34,
    metalness: 0.08
  });

  // Dynamic Engraved Lid Top Texture
  const lidCanvas = document.createElement('canvas');
  drawEngravedLidCanvas(lidCanvas, currentEngravedName);
  const lidTopTexture = new THREE.CanvasTexture(lidCanvas);
  lidTopTexture.colorSpace = THREE.SRGBColorSpace;

  const lidTopMat = new THREE.MeshStandardMaterial({
    map: lidTopTexture,
    roughness: 0.52,
    metalness: 0.06
  });

  function refreshEngravedTexture() {
    drawEngravedLidCanvas(lidCanvas, currentEngravedName);
    lidTopTexture.needsUpdate = true;
  }

  // Ensure once Google Font 'Allison' finishes downloading, the 3D lid re-renders cleanly
  if (document.fonts && document.fonts.load) {
    document.fonts.load("120px 'Allison'").then(() => {
      if (!disposed) refreshEngravedTexture();
    }).catch(() => {});
  }

  const crinkleGeo = createCrinkleStripGeometry();

  /* Rebuild rigid box walls, pink crinkle paper bed & matching custom 3D lid for Petite vs Grand */
  function buildBoxAndLidGeometry(sizeId) {
    const dim = BOX_3D_DIMENSIONS[sizeId] || BOX_3D_DIMENSIONS.petite;
    const { width: W, height: H, depth: D, wall: t, paperY } = dim;

    boxShellGroup.clear();
    lidGroup.clear();

    // 1. Rigid Box Floor
    const floor = new THREE.Mesh(new RoundedBoxGeometry(W, 0.09, D, 2, 0.02), ivoryWallMat);
    floor.position.y = 0.045;
    floor.castShadow = true;
    floor.receiveShadow = true;
    boxShellGroup.add(floor);

    // 2. Four Double-Layered Rigid Cardboard Walls (matching image_4.png crisp folded rim)
    const frontBackGeo = new RoundedBoxGeometry(W, H, t, 3, 0.022);
    const frontWall = new THREE.Mesh(frontBackGeo, ivoryWallMat);
    frontWall.position.set(0, H * 0.5, (D - t) * 0.5);
    frontWall.castShadow = true;
    frontWall.receiveShadow = true;

    const backWall = new THREE.Mesh(frontBackGeo, ivoryWallMat);
    backWall.position.set(0, H * 0.5, -(D - t) * 0.5);
    backWall.castShadow = true;
    backWall.receiveShadow = true;

    const sideGeo = new RoundedBoxGeometry(t, H, D - t * 1.8, 3, 0.022);
    const leftWall = new THREE.Mesh(sideGeo, ivoryWallMat);
    leftWall.position.set(-(W - t) * 0.5, H * 0.5, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;

    const rightWall = new THREE.Mesh(sideGeo, ivoryWallMat);
    rightWall.position.set((W - t) * 0.5, H * 0.5, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;

    boxShellGroup.add(frontWall, backWall, leftWall, rightWall);

    // Subtle inner folded lip crease along walls
    const innerW = W - t * 2;
    const innerD = D - t * 2;
    const lipLedge = new THREE.Mesh(
      new THREE.BoxGeometry(innerW, 0.02, innerD),
      ivoryInnerRimMat
    );
    lipLedge.position.y = 0.095;
    boxShellGroup.add(lipLedge);

    // 3. Blush-Pink Shredded Crinkle Paper Bed (Modeled directly on image_4.png!)
    const { map: paperMap, bumpMap: paperBump } = getCrinklePaperTextures();
    paperMap.repeat.set(W * 0.52, D * 0.52);
    paperBump.repeat.set(W * 0.52, D * 0.52);

    const paperBedGeo = new THREE.PlaneGeometry(innerW - 0.03, innerD - 0.03, 18, 18);
    const posAttr = paperBedGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const px = posAttr.getX(i);
      const py = posAttr.getY(i);
      const wave = Math.sin(px * 4.5) * Math.cos(py * 4.5) * 0.026 + Math.cos((px + py) * 7.0) * 0.014;
      posAttr.setZ(i, wave);
    }
    paperBedGeo.computeVertexNormals();

    const paperBedMat = new THREE.MeshStandardMaterial({
      map: paperMap,
      bumpMap: paperBump,
      bumpScale: 0.045,
      roughness: 0.78,
      metalness: 0.0
    });
    const paperBed = new THREE.Mesh(paperBedGeo, paperBedMat);
    paperBed.rotation.x = -Math.PI * 0.5;
    paperBed.position.y = paperY;
    paperBed.receiveShadow = true;
    boxShellGroup.add(paperBed);

    // Volumetric 3D Curled Pink Paper Strands (strictly bounded inside inner walls!)
    const strandCount = sizeId === 'grand' ? 280 : 195;
    const strandMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.72,
      metalness: 0.0
    });
    const instancedStrands = new THREE.InstancedMesh(crinkleGeo, strandMat, strandCount);
    instancedStrands.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color('#F9BEC9'),
      new THREE.Color('#F4A5B5'),
      new THREE.Color('#FDD6DE'),
      new THREE.Color('#EC96A8'),
      new THREE.Color('#FFE3E9')
    ];

    let sSeed = sizeId === 'grand' ? 9021 : 4019;
    const srand = () => {
      sSeed = (sSeed * 16807) % 2147483647;
      return (sSeed - 1) / 2147483646;
    };

    const safeSpanX = Math.max(0.4, innerW - 0.58);
    const safeSpanZ = Math.max(0.4, innerD - 0.58);
    for (let i = 0; i < strandCount; i++) {
      const sx = (srand() - 0.5) * safeSpanX;
      const sz = (srand() - 0.5) * safeSpanZ;
      const edgeBoost = (Math.abs(sx) / (safeSpanX * 0.5) + Math.abs(sz) / (safeSpanZ * 0.5)) * 0.025;
      dummy.position.set(sx, paperY + 0.016 + srand() * 0.04 + edgeBoost, sz);
      dummy.rotation.set((srand() - 0.5) * 0.48, srand() * Math.PI * 2, (srand() - 0.5) * 0.48);
      const sc = 0.72 + srand() * 0.52;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      instancedStrands.setMatrixAt(i, dummy.matrix);
      instancedStrands.setColorAt(i, palette[i % palette.length]);
    }
    instancedStrands.instanceMatrix.needsUpdate = true;
    if (instancedStrands.instanceColor) instancedStrands.instanceColor.needsUpdate = true;
    boxShellGroup.add(instancedStrands);

    // 4. Custom-Fitted Matching 3D Box Lid + Signature Burgundy Silk Ribbon & Bow
    const lidW = W + 0.13;
    const lidD = D + 0.13;
    const lidSkirtH = 0.30;
    const lidWall = 0.068;

    // Lid top slab (with live engraved CanvasTexture on top face)
    const lidTopSlab = new THREE.Mesh(
      new THREE.BoxGeometry(lidW, 0.068, lidD),
      [ivoryWallMat, ivoryWallMat, lidTopMat, ivoryInnerRimMat, ivoryWallMat, ivoryWallMat]
    );
    lidTopSlab.position.y = lidSkirtH;
    lidTopSlab.castShadow = true;
    lidTopSlab.receiveShadow = true;
    lidGroup.add(lidTopSlab);

    // Lid 4 overhanging skirt rims
    const skirtFB = new RoundedBoxGeometry(lidW, lidSkirtH, lidWall, 2, 0.018);
    const sFront = new THREE.Mesh(skirtFB, ivoryWallMat);
    sFront.position.set(0, lidSkirtH * 0.5, (lidD - lidWall) * 0.5);
    const sBack = new THREE.Mesh(skirtFB, ivoryWallMat);
    sBack.position.set(0, lidSkirtH * 0.5, -(lidD - lidWall) * 0.5);

    const skirtLR = new RoundedBoxGeometry(lidWall, lidSkirtH, lidD - lidWall * 1.6, 2, 0.018);
    const sLeft = new THREE.Mesh(skirtLR, ivoryWallMat);
    sLeft.position.set(-(lidW - lidWall) * 0.5, lidSkirtH * 0.5, 0);
    const sRight = new THREE.Mesh(skirtLR, ivoryWallMat);
    sRight.position.set((lidW - lidWall) * 0.5, lidSkirtH * 0.5, 0);
    lidGroup.add(sFront, sBack, sLeft, sRight);

    // Elegant Corner Burgundy Satin Ribbon Band & 3D Sculpted Bow (leaves center clear for Cindy Chen engraving!)
    const ribX = lidW * 0.33;
    const ribBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.018, lidD + 0.03),
      ribbonMat
    );
    ribBand.position.set(ribX, lidSkirtH + 0.038, 0);
    lidGroup.add(ribBand);

    const sideRibF = new THREE.Mesh(new THREE.BoxGeometry(0.22, lidSkirtH + 0.02, 0.02), ribbonMat);
    sideRibF.position.set(ribX, lidSkirtH * 0.5, lidD * 0.5 + 0.008);
    const sideRibB = sideRibF.clone();
    sideRibB.position.z = -lidD * 0.5 - 0.008;
    lidGroup.add(sideRibF, sideRibB);

    // 3D Sculpted Satin Bow on Front-Right Ribbon Line
    const bowAnchor = new THREE.Group();
    bowAnchor.position.set(ribX, lidSkirtH + 0.058, lidD * 0.24);

    const knot = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.09, 0.14, 3, 0.035), ribbonMat);
    bowAnchor.add(knot);

    const loopGeo = new THREE.TorusGeometry(0.18, 0.048, 12, 24);
    loopGeo.scale(1.25, 0.55, 0.85);
    const leftLoop = new THREE.Mesh(loopGeo, ribbonMat);
    leftLoop.position.set(-0.18, 0.02, 0);
    leftLoop.rotation.z = 0.22;
    leftLoop.castShadow = true;

    const rightLoop = new THREE.Mesh(loopGeo, ribbonMat);
    rightLoop.position.set(0.18, 0.02, 0);
    rightLoop.rotation.z = -0.22;
    rightLoop.castShadow = true;

    const tailGeo = new THREE.BoxGeometry(0.13, 0.014, 0.34);
    const tailL = new THREE.Mesh(tailGeo, ribbonMat);
    tailL.position.set(-0.1, -0.01, 0.2);
    tailL.rotation.y = -0.32;
    const tailR = new THREE.Mesh(tailGeo, ribbonMat);
    tailR.position.set(0.1, -0.01, 0.2);
    tailR.rotation.y = 0.32;

    bowAnchor.add(leftLoop, rightLoop, tailL, tailR);
    lidGroup.add(bowAnchor);
  }

  // Active spawned 3D item entries: Map<instanceKey, { mesh, targetPos, targetRotY, scaleVal }>
  const activeItemRecords = new Map();

  function syncItems(itemsMap = {}) {
    const dim = BOX_3D_DIMENSIONS[currentSizeId] || BOX_3D_DIMENSIONS.petite;
    const innerSpanX = (dim.width - dim.wall * 2) * 0.36;
    const innerSpanZ = (dim.depth - dim.wall * 2) * 0.34;

    const expanded = [];
    for (const [itemId, qty] of Object.entries(itemsMap)) {
      const count = Math.max(0, Number(qty) || 0);
      const spec = STUDIO_ITEM_3D_SPECS[itemId];
      const itemObj = initialOpts.catalogById?.[itemId];
      if (!spec || !itemObj || count <= 0) continue;
      for (let idx = 0; idx < count; idx++) {
        expanded.push({
          key: `${itemId}__${idx}`,
          item: itemObj,
          spec
        });
      }
    }

    const desiredKeys = new Set(expanded.map((e) => e.key));
    for (const [key, rec] of activeItemRecords.entries()) {
      if (!desiredKeys.has(key)) {
        itemsGroup.remove(rec.mesh);
        activeItemRecords.delete(key);
      }
    }

    const slots = computeSlotCoords(expanded.length);
    expanded.forEach((entry, i) => {
      const slot = slots[i] || { nx: 0, nz: 0, rotY: 0 };
      const tx = slot.nx * innerSpanX;
      const tz = slot.nz * innerSpanZ;
      const ty = dim.paperY - 0.02;

      if (activeItemRecords.has(entry.key)) {
        const rec = activeItemRecords.get(entry.key);
        rec.targetPos.set(tx, ty, tz);
        rec.targetRotY = slot.rotY;
      } else {
        const mesh = buildItem3DMesh(entry.item, entry.spec, () => {});
        mesh.position.set(tx, ty + 0.42, tz);
        mesh.rotation.y = slot.rotY;
        mesh.scale.setScalar(0.08);
        itemsGroup.add(mesh);
        activeItemRecords.set(entry.key, {
          mesh,
          targetPos: new THREE.Vector3(tx, ty, tz),
          targetRotY: slot.rotY,
          scaleVal: 0.08
        });
      }
    });
  }

  buildBoxAndLidGeometry(currentSizeId);
  if (initialOpts.itemsMap) {
    syncItems(initialOpts.itemsMap);
  }

  // ResizeObserver keeps 3D aspect ratio razor-sharp across desktop, tablet & mobile
  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = Math.max(240, containerEl.clientWidth);
    const h = Math.max(220, containerEl.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(containerEl);

  // Frame-rate independent animation loop using wall-clock delta time
  const spherical = new THREE.Spherical();
  let prevTime = performance.now();

  function animate(now = performance.now()) {
    if (disposed) return;
    requestAnimationFrame(animate);

    const dt = Math.min(0.1, Math.max(0.001, (now - prevTime) / 1000));
    prevTime = now;
    const stepAlpha = 1 - Math.exp(-11 * dt);
    const lidAlpha = 1 - Math.exp(-9.5 * dt);

    controls.update();

    // Smoothly animate items settling into their slots
    for (const rec of activeItemRecords.values()) {
      rec.mesh.position.lerp(rec.targetPos, stepAlpha);
      rec.mesh.rotation.y += (rec.targetRotY - rec.mesh.rotation.y) * stepAlpha;
      if (rec.scaleVal < 0.999) {
        rec.scaleVal += (1.0 - rec.scaleVal) * stepAlpha;
        rec.mesh.scale.setScalar(rec.scaleVal);
      }
    }

    // Smoothly animate custom 3D lid closing snugly onto the box or lifting open
    const targetLid = isLidClosed ? 1 : 0;
    lidProgress += (targetLid - lidProgress) * lidAlpha;
    if (Math.abs(targetLid - lidProgress) < 0.004) lidProgress = targetLid;

    const dim = BOX_3D_DIMENSIONS[currentSizeId] || BOX_3D_DIMENSIONS.petite;
    if (lidProgress <= 0.005 && !isLidClosed) {
      lidGroup.visible = false;
      itemsGroup.visible = true;
    } else {
      lidGroup.visible = true;
      // Hide interior items once lid is fully seated so zero tall tips ever poke through
      itemsGroup.visible = lidProgress < 0.96;
      const closedY = dim.height - 0.24;
      const openY = dim.height + 1.85;
      lidGroup.position.set(0, openY + (closedY - openY) * lidProgress, -0.32 * (1 - lidProgress));
      lidGroup.rotation.x = -0.3 * (1 - lidProgress);
    }

    renderer.render(scene, camera);

    // Expose live telemetry for deterministic testing & debugging
    spherical.setFromVector3(camera.position.clone().sub(controls.target));
    window.__cherieStudio3D = {
      boxSize: currentSizeId,
      boxWidth: dim.width,
      boxDepth: dim.depth,
      itemMeshCount: activeItemRecords.size,
      lidClosed: isLidClosed,
      lidProgress: Number(lidProgress.toFixed(3)),
      engravedName: currentEngravedName,
      azimuthDeg: Number(THREE.MathUtils.radToDeg(spherical.theta).toFixed(2)),
      polarDeg: Number(THREE.MathUtils.radToDeg(spherical.phi).toFixed(2)),
      distance: Number(spherical.radius.toFixed(2))
    };
  }
  animate();

  return {
    setBoxSize(nextSizeId, currentItemsMap = {}) {
      const normalized = nextSizeId === 'grand' ? 'grand' : 'petite';
      if (normalized !== currentSizeId) {
        currentSizeId = normalized;
        buildBoxAndLidGeometry(currentSizeId);
      }
      syncItems(currentItemsMap);
    },
    syncItems(itemsMap = {}) {
      syncItems(itemsMap);
    },
    setEngravedName(name = '') {
      currentEngravedName = name;
      refreshEngravedTexture();
    },
    setLidClosed(closed) {
      isLidClosed = Boolean(closed);
    },
    getLidClosed() {
      return isLidClosed;
    },
    resetCamera() {
      camera.position.set(0.38, 4.15, 4.45);
      controls.target.set(0, 0.42, 0);
      controls.update();
    },
    dispose() {
      disposed = true;
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    }
  };
}
