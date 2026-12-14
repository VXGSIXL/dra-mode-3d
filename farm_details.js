import * as THREE from 'three';

export function buildRichFarmDetails(scene, farmGroup) {
  const butterflies = [];
  const birds = [];
  const pollen = [];
  let waterWheel = null;

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.35 });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });

  // 1. Solar Panel & Elevated Water Reserve Tank
  const solarStand = new THREE.Group();
  solarStand.position.set(5.3, 0, -1.6);
  const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 48), new THREE.MeshStandardMaterial({ color: 0x475569 }));
  sLeg.position.y = 1.1;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 1.15), new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.6, roughness: 0.2 }));
  panel.position.set(0, 2.25, 0); panel.rotation.x = 0.45; panel.castShadow = true;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 1.23), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 }));
  frame.position.set(0, 2.23, 0); frame.rotation.x = 0.45;
  solarStand.add(sLeg, frame, panel);
  scene.add(solarStand);

  const tankTower = new THREE.Group();
  tankTower.position.set(5.4, 0, -3.5);
  [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.14), woodMat);
    leg.position.set(lx, 1.05, lz); leg.castShadow = true; tankTower.add(leg);
  });
  const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.5, 48), new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 }));
  waterTank.position.y = 2.85; waterTank.castShadow = true; tankTower.add(waterTank);
  const tankCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.15, 48), new THREE.MeshStandardMaterial({ color: 0x064e3b }));
  tankCap.position.y = 3.65; tankTower.add(tankCap);
  scene.add(tankTower);

  // 2. Fertilizer Sacks, Watering Can & Shovel near left garden area
  const sackMat = new THREE.MeshStandardMaterial({ color: 0xd6b88d, roughness: 0.9 });
  [[0, 0.25, 0], [0.45, 0.25, 0.1], [0.22, 0.62, 0.05]].forEach(([sx, sy, sz]) => {
    const sack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3, 3), sackMat);
    sack.scale.set(1.1, 0.85, 0.9); sack.position.set(-5.4 + sx, sy, -1.5 + sz); sack.castShadow = true; scene.add(sack);
  });
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.32, 48), pipeMat);
  can.position.set(-4.5, 0.2, -1.9); scene.add(can);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.15, 48), woodMat);
  handle.position.set(-4.9, 0.55, -2.1); handle.rotation.z = -0.25; scene.add(handle);

  // 3. Village Natural Pond, Lily Pads & Arched Wooden Footbridge
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, transparent: true, opacity: 0.85 }));
  pond.position.set(-9.4, 0.03, -2.6); scene.add(pond);
  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x22c55e });
  [[-10.1, -3.1], [-8.8, -2.1], [-9.6, -1.7]].forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 48), lilyMat);
    pad.position.set(lx, 0.08, lz); scene.add(pad);
    const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 48), new THREE.MeshStandardMaterial({ color: 0xf472b6 }));
    lotus.position.set(lx, 0.16, lz); lotus.rotation.x = Math.PI; scene.add(lotus);
  });
  for (let b = -2; b <= 2; b++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 1.3), woodMat);
    plank.position.set(-9.4 + b * 0.58, 0.35 - Math.abs(b) * 0.06, -2.6); plank.castShadow = true; scene.add(plank);
  }

  // 4. House-to-House Food Kit Delivery Cart
  const cart = new THREE.Group();
  cart.position.set(3.4, 0, 3.6); cart.rotation.y = 0.5;
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.75), railMat);
  cartBody.position.y = 0.55; cartBody.castShadow = true; cart.add(cartBody);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
  [[-0.45, 0.42], [-0.45, -0.42], [0.45, 0.42], [0.45, -0.42]].forEach(([wx, wz]) => {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 48), wheelMat);
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.22, wz); cart.add(wh);
  });
  for (let p = -0.3; p <= 0.3; p += 0.3) {
    const veg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 3), new THREE.MeshStandardMaterial({ color: p === 0 ? 0xef4444 : 0x22c55e }));
    veg.position.set(p, 0.85, 0); cart.add(veg);
  }
  scene.add(cart);

  // 5. Fence, Flower Bushes, Butterflies, Lamps, Baskets, Birds & Pollen
  [-7.6, -6.2, -4.8, -3.4, 1.2, 2.6, 4.0, 5.4, 6.8, 8.2].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.95, 0.16), woodMat);
    post.position.set(px, 0.48, 6.9); post.castShadow = true; scene.add(post);
  });
  [[-7.6, -3.4], [1.2, 8.2]].forEach(([x1, x2]) => {
    const len = x2 - x1; const mid = (x1 + x2) / 2;
    [0.36, 0.72].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.09, 0.08), railMat);
      rail.position.set(mid, ry, 6.9); rail.castShadow = true; scene.add(rail);
    });
  });

  const bushMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });
  const flowerCols = [0xf43f5e, 0xfbbf24, 0xec4899, 0xa855f7];
  [[-6.9, 6.5], [-5.5, 6.5], [1.9, 6.5], [7.5, 6.5], [-6.6, 1.2], [7.8, 1.5]].forEach(([bx, bz], bi) => {
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 3), bushMat);
    bush.position.set(bx, 0.35, bz); bush.castShadow = true; scene.add(bush);
    for (let f = 0; f < 3; f++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 36, 28), new THREE.MeshStandardMaterial({ color: flowerCols[(bi + f) % flowerCols.length] }));
      fl.position.set(bx + (f - 1) * 0.2, 0.68, bz + (f % 2 - 0.5) * 0.2); scene.add(fl);
    }
    if (bi % 2 === 0) {
      const bf = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.12), new THREE.MeshStandardMaterial({ color: 0xfde047 }));
      bf.position.set(bx, 1.15, bz); scene.add(bf);
      butterflies.push({ mesh: bf, bx, bz, phase: bi * 1.3 });
    }
  });

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 });
  const lanternMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.2 });
  [[-6.2, 3.8], [3.6, 6.4], [8.2, 3.5]].forEach(([lx, lz]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 48), poleMat);
    pole.position.set(lx, 1.55, lz); pole.castShadow = true; scene.add(pole);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 36, 28), lanternMat);
    head.position.set(lx, 3.18, lz); scene.add(head);
  });

  const crateMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 });
  [
    { x: -1.9, z: 3.1, col: 0xef4444 },
    { x: -1.1, z: 3.3, col: 0x22c55e },
    { x: 0.6, z: 3.2, col: 0xfbbf24 }
  ].forEach((cr) => {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.34, 48), crateMat);
    basket.position.set(cr.x, 0.22, cr.z); basket.castShadow = true; scene.add(basket);
    for (let k = 0; k < 4; k++) {
      const item = new THREE.Mesh(new THREE.SphereGeometry(0.11, 36, 28), new THREE.MeshStandardMaterial({ color: cr.col, roughness: 0.45 }));
      item.position.set(cr.x + (k % 2 - 0.5) * 0.18, 0.42, cr.z + (Math.floor(k / 2) - 0.5) * 0.18);
      scene.add(item);
    }
  });

  const birdMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
  for (let b = 0; b < 4; b++) {
    const bird = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.14), birdMat);
    bird.position.set(0, 13.5 + b * 0.4, 0); scene.add(bird);
    birds.push({ mesh: bird, r: 9 + b * 1.5, speed: 0.35 + b * 0.05, phase: b * 1.6, y: 13.2 + b * 0.5 });
  }

  const pollenMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.8 });
  for (let p = 0; p < 18; p++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 36, 28), pollenMat);
    const px = (Math.sin(p * 2.1) * 6.5);
    const pz = (Math.cos(p * 1.7) * 5.0);
    const py = 1.5 + (p % 5) * 0.9;
    dot.position.set(px, py, pz); scene.add(dot);
    pollen.push({ mesh: dot, bx: px, by: py, bz: pz, phase: p * 0.9 });
  }

  // 6. Rotating Wooden Waterwheel next to the village pond (around x=-7.2, y=0.6, z=-2.6)
  const wheelStand = new THREE.Group();
  wheelStand.position.set(-7.2, 0, -2.6);
  [-0.36, 0.36].forEach((sz) => {
    const legA = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.08), darkWoodMat);
    legA.position.set(-0.18, 0.36, sz); legA.rotation.z = -0.35; legA.castShadow = true;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.08), darkWoodMat);
    legB.position.set(0.18, 0.36, sz); legB.rotation.z = 0.35; legB.castShadow = true;
    wheelStand.add(legA, legB);
  });
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.88, 48), metalMat);
  axle.rotation.x = Math.PI / 2; axle.position.set(0, 0.6, 0);
  wheelStand.add(axle);

  waterWheel = new THREE.Group();
  waterWheel.position.set(0, 0.6, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.52, 48), woodMat);
  hub.rotation.x = Math.PI / 2;
  waterWheel.add(hub);
  [-0.2, 0.2].forEach((rz) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 24, 48), woodMat);
    rim.position.z = rz; rim.castShadow = true;
    waterWheel.add(rim);
  });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.92, 0.04), darkWoodMat);
    spoke.rotation.z = ang;
    waterWheel.add(spoke);

    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.44), railMat);
    paddle.position.set(Math.cos(ang) * 0.5, Math.sin(ang) * 0.5, 0);
    paddle.rotation.z = ang + 0.25;
    paddle.castShadow = true;
    waterWheel.add(paddle);
  }
  wheelStand.add(waterWheel);
  scene.add(wheelStand);

  // 7. Garden Wooden Signposts along the front path & Stone Stepping-Pad Borders around the village pond
  [
    { x: -2.5, z: 6.2, h: 1.55, arrows: [{ y: 1.32, rotY: 0.25, col: 0x16a34a }, { y: 1.04, rotY: -0.55, col: 0x0284c7 }] },
    { x: -2.75, z: 4.55, h: 1.25, arrows: [{ y: 1.05, rotY: -0.8, col: 0xf59e0b }] }
  ].forEach((sp) => {
    const signpost = new THREE.Group();
    signpost.position.set(sp.x, 0, sp.z);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, sp.h, 0.12), woodMat);
    post.position.y = sp.h / 2; post.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.1, 48), darkWoodMat);
    cap.position.y = sp.h + 0.05; cap.rotation.y = Math.PI / 4;
    signpost.add(post, cap);
    sp.arrows.forEach((ar) => {
      const arrowGroup = new THREE.Group();
      arrowGroup.position.y = ar.y;
      arrowGroup.rotation.y = ar.rotY;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.17, 0.045), railMat);
      plank.position.x = 0.12; plank.castShadow = true;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 48), railMat);
      tip.rotation.z = -Math.PI / 2; tip.scale.set(1, 1, 0.35); tip.position.x = 0.5;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.055), new THREE.MeshStandardMaterial({ color: ar.col, roughness: 0.5 }));
      strip.position.x = 0.11;
      arrowGroup.add(plank, tip, strip);
      signpost.add(arrowGroup);
    });
    scene.add(signpost);
  });

  const stoneMats = [
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.88 })
  ];
  for (let s = 0; s < 18; s++) {
    const ang = (s / 18) * Math.PI * 2;
    if (Math.abs(Math.sin(ang)) < 0.28) continue;
    const rad = 2.74 + (s % 2) * 0.08;
    const stone = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24 + (s % 3) * 0.045, 3),
      stoneMats[s % stoneMats.length]
    );
    stone.scale.set(1.25, 0.36, 1.0);
    stone.rotation.y = s * 0.9;
    stone.position.set(-9.4 + Math.cos(ang) * rad, 0.05, -2.6 + Math.sin(ang) * rad);
    stone.receiveShadow = true;
    scene.add(stone);
  }
  [[-6.4, -1.8], [-5.6, -1.2], [-4.8, -0.6]].forEach(([sx, sz], si) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 0.07, 48), stoneMats[si % stoneMats.length]);
    pad.position.set(sx, 0.035, sz); pad.rotation.y = si * 0.5;
    scene.add(pad);
  });

  return function updateRichDetails(t) {
    if (waterWheel) waterWheel.rotation.z = -t * 1.1;
    butterflies.forEach((bf) => {
      bf.mesh.position.x = bf.bx + Math.sin(t * 2.2 + bf.phase) * 0.45;
      bf.mesh.position.y = 1.15 + Math.sin(t * 4.5 + bf.phase) * 0.22;
      bf.mesh.position.z = bf.bz + Math.cos(t * 2.0 + bf.phase) * 0.45;
    });
    birds.forEach((bd) => {
      const ang = t * bd.speed + bd.phase;
      bd.mesh.position.set(Math.cos(ang) * bd.r, bd.y + Math.sin(t * 2 + bd.phase) * 0.3, Math.sin(ang) * bd.r);
      bd.mesh.rotation.y = -ang;
    });
    pollen.forEach((pl) => {
      pl.mesh.position.y = pl.by + Math.sin(t * 1.2 + pl.phase) * 0.35;
      pl.mesh.position.x = pl.bx + Math.cos(t * 0.8 + pl.phase) * 0.25;
    });
  };
}
