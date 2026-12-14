import * as THREE from 'three';

export function buildExtraVillageDetails(scene, farmGroup) {
  const clock = new THREE.Clock();
  const animatedObjects = [];

  // 1. Greenhouse / seedling nursery shed
  const greenhouse = new THREE.Group();
  greenhouse.position.set(-7.8, 0, 5.2);

  const baseGeo = new THREE.BoxGeometry(3.2, 0.3, 2.4);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.9 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.15;
  greenhouse.add(base);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.8 });
  for (let x = -1.4; x <= 1.4; x += 2.8) {
    for (let z = -1.0; z <= 1.0; z += 2.0) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.0, 48), frameMat);
      post.position.set(x, 1.15, z);
      greenhouse.add(post);
    }
  }

  const roofGeo = new THREE.BoxGeometry(3.4, 0.08, 2.6);
  const roofMat = new THREE.MeshPhysicalMaterial({
    color: 0x88ccee,
    transmission: 0.85,
    thickness: 0.1,
    roughness: 0.1,
    transparent: true,
    opacity: 0.6
  });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 2.2;
  greenhouse.add(roof);

  const trayGeo = new THREE.BoxGeometry(1.2, 0.08, 0.6);
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.7 });
  for (let i = 0; i < 3; i++) {
    const tray = new THREE.Mesh(trayGeo, trayMat);
    tray.position.set(0, 0.5 + i * 0.35, 0);
    greenhouse.add(tray);
    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.04, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x3e2723 })
    );
    soil.position.set(0, 0.52 + i * 0.35, 0);
    greenhouse.add(soil);
    for (let s = 0; s < 8; s++) {
      const sprout = new THREE.Mesh(
        new THREE.ConeGeometry(0.02, 0.06, 48),
        new THREE.MeshStandardMaterial({ color: 0x66bb6a })
      );
      sprout.position.set(-0.5 + (s % 4) * 0.33, 0.58 + i * 0.35, -0.2 + Math.floor(s / 4) * 0.4);
      greenhouse.add(sprout);
    }
  }

  farmGroup.add(greenhouse);

  // 2. Compost & recycling sorting station
  const station = new THREE.Group();
  station.position.set(-6.8, 0, -0.3);

  const binColors = [0x2e7d32, 0xf9a825, 0x1565c0];
  const binLabels = ['Organic', 'Recycle', 'Plastic'];
  binColors.forEach((color, i) => {
    const bin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.275, 0.275, 0.7, 48),
      new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
    );
    bin.position.set((i - 1) * 0.7, 0.35, 0);
    station.add(bin);

    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.29, 0.06, 48),
      new THREE.MeshStandardMaterial({ color: 0x424242, roughness: 0.5 })
    );
    lid.position.set((i - 1) * 0.7, 0.73, 0);
    station.add(lid);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.18),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide
      })
    );
    sign.position.set((i - 1) * 0.7, 0.95, 0.3);
    sign.rotation.x = -Math.PI / 6;
    station.add(sign);
    animatedObjects.push({ mesh: sign, baseY: 0.95, speed: 0.5 + i * 0.2 });
  });

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.2, 48),
    new THREE.MeshStandardMaterial({ color: 0x5d4037 })
  );
  post.position.set(-1.2, 0.6, 0.4);
  station.add(post);

  farmGroup.add(station);

  // 3. Animated ducks in pond
  const ducks = [];
  for (let i = 0; i < 3; i++) {
    const duck = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 36, 28),
      new THREE.MeshStandardMaterial({ color: 0xfff9c4, roughness: 0.5 })
    );
    body.scale.set(1.3, 0.8, 1.0);
    duck.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 36, 28),
      new THREE.MeshStandardMaterial({ color: 0xfff9c4, roughness: 0.5 })
    );
    head.position.set(0.22, 0.1, 0);
    duck.add(head);

    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(0.03, 0.07, 48),
      new THREE.MeshStandardMaterial({ color: 0xffa726 })
    );
    beak.position.set(0.3, 0.1, 0);
    beak.rotation.z = -Math.PI / 2;
    duck.add(beak);

    duck.position.set(-9.4 + i * 0.6, 0.08, -2.6 + i * 0.4);
    duck.userData = { phase: i * 2.1, radius: 0.5 + i * 0.2, speed: 0.4 + i * 0.1 };
    scene.add(duck);
    ducks.push(duck);
  }
  animatedObjects.push(...ducks.map(d => ({ mesh: d, type: 'duck' })));

  // Bench + potted sunflowers near dining area
  const bench = new THREE.Group();
  bench.position.set(3.0, 0, 6.0);

  const seatGeo = new THREE.BoxGeometry(1.8, 0.08, 0.45);
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.8 });
  const seat = new THREE.Mesh(seatGeo, woodMat);
  seat.position.y = 0.45;
  bench.add(seat);

  for (let x = -0.75; x <= 0.75; x += 1.5) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 48), woodMat);
    leg.position.set(x, 0.225, 0.18);
    bench.add(leg);
    const leg2 = leg.clone();
    leg2.position.z = -0.18;
    bench.add(leg2);
  }

  const backGeo = new THREE.BoxGeometry(1.8, 0.5, 0.06);
  const back = new THREE.Mesh(backGeo, woodMat);
  back.position.set(0, 0.7, -0.2);
  bench.add(back);

  farmGroup.add(bench);

  // Potted sunflowers
  for (let i = 0; i < 2; i++) {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.14, 0.25, 48),
      new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.7 })
    );
    pot.position.set(3.0 + (i - 0.5) * 1.2, 0.125, 6.8);
    farmGroup.add(pot);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.6, 48),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
    );
    stem.position.set(pot.position.x, 0.55, pot.position.z);
    farmGroup.add(stem);

    const flower = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.12, 48),
      new THREE.MeshStandardMaterial({ color: 0xffd600 })
    );
    flower.position.set(pot.position.x, 0.85, pot.position.z);
    flower.rotation.x = -Math.PI / 8;
    farmGroup.add(flower);
    animatedObjects.push({ mesh: flower, baseY: 0.85, sway: 0.02, speed: 0.7 + i * 0.3 });
  }

  // 4. Swaying tall grass/reeds around pond edge
  const reeds = [];
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const r = 2.8 + Math.random() * 0.4;
    const x = -9.4 + Math.cos(angle) * r;
    const z = -2.6 + Math.sin(angle) * r;
    const h = 0.8 + Math.random() * 0.5;

    const reed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.025, h, 48, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x558b2f, roughness: 0.6, side: THREE.DoubleSide })
    );
    reed.position.set(x, h / 2, z);
    reed.userData = { baseX: x, baseZ: z, phase: Math.random() * Math.PI * 2, amp: 0.03 + Math.random() * 0.02 };
    scene.add(reed);
    reeds.push(reed);
  }
  animatedObjects.push(...reeds.map(r => ({ mesh: r, type: 'reed' })));

  // Hanging wind-chime / bell on archway
  const chime = new THREE.Group();
  chime.position.set(0, 3.2, 7.5); // assume archway near dining area

  const topBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.6, 48),
    new THREE.MeshStandardMaterial({ color: 0x795548 })
  );
  topBar.rotation.z = Math.PI / 2;
  chime.add(topBar);

  for (let i = 0; i < 5; i++) {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.25 + i * 0.05, 48, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xbdbdbd, metalness: 0.6, roughness: 0.3 })
    );
    tube.position.set((i - 2) * 0.12, -0.15 - i * 0.05, 0);
    tube.userData = { index: i, phase: i * 0.5 };
    chime.add(tube);
    animatedObjects.push({ mesh: tube, type: 'chime', baseY: tube.position.y });
  }

  const bell = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.02, 24, 48),
    new THREE.MeshStandardMaterial({ color: 0xffd600, metalness: 0.7, roughness: 0.2 })
  );
  bell.position.set(0, -0.55, 0);
  bell.rotation.x = Math.PI / 2;
  bell.userData = { phase: 0 };
  chime.add(bell);
  animatedObjects.push({ mesh: bell, type: 'bell' });

  scene.add(chime);

  // Update function
  return function updateExtra(t) {
    const dt = clock.getDelta();
    const time = clock.getElapsedTime();

    animatedObjects.forEach(obj => {
      if (obj.type === 'duck') {
        const d = obj.mesh.userData;
        obj.mesh.position.x = -9.4 + Math.cos(time * d.speed + d.phase) * d.radius;
        obj.mesh.position.z = -2.6 + Math.sin(time * d.speed * 0.7 + d.phase) * d.radius * 0.6;
        obj.mesh.rotation.y = Math.atan2(
          Math.cos(time * d.speed * 0.7 + d.phase) * d.radius * 0.6,
          -Math.sin(time * d.speed + d.phase) * d.radius
        );
      } else if (obj.type === 'reed') {
        const u = obj.mesh.userData;
        obj.mesh.position.x = u.baseX + Math.sin(time * 1.2 + u.phase) * u.amp;
        obj.mesh.position.z = u.baseZ + Math.cos(time * 1.2 + u.phase) * u.amp;
      } else if (obj.type === 'chime') {
        obj.mesh.rotation.z = Math.sin(time * 1.5 + obj.mesh.userData.phase) * 0.08;
      } else if (obj.type === 'bell') {
        obj.mesh.rotation.y = Math.sin(time * 0.8) * 0.1;
        obj.mesh.rotation.x = Math.cos(time * 1.1) * 0.05;
      } else if (obj.sway !== undefined) {
        obj.mesh.position.y = obj.baseY + Math.sin(time * obj.speed) * obj.sway;
        obj.mesh.rotation.z = Math.sin(time * obj.speed * 0.7) * 0.03;
      } else if (obj.baseY !== undefined) {
        obj.mesh.position.y = obj.baseY + Math.sin(time * obj.speed) * 0.015;
      }
    });
  };
}
