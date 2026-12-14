import * as THREE from 'three';

export function buildHighPolyProps(scene, farmGroup) {
  const mats = {
    jar: new THREE.MeshStandardMaterial({ color: 0xc9a876, roughness: 0.5 }),
    rim: new THREE.MeshStandardMaterial({ color: 0xb8956a, roughness: 0.4 }),
    petal: new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.3 }),
    center: new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.6 }),
    water: new THREE.MeshStandardMaterial({ color: 0x0077be, transparent: true, opacity: 0.4, roughness: 0.1, metalness: 0.8, side: THREE.DoubleSide })
  };

  // 1. Thai Clay Water Jar (LatheGeometry 48 segs, SplineCurve 24 points + rim torus)
  const jarCurve = new THREE.SplineCurve([
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.15, 0.1),
    new THREE.Vector2(0.35, 0.4),
    new THREE.Vector2(0.45, 0.7),
    new THREE.Vector2(0.4, 1.0),
    new THREE.Vector2(0.25, 1.2),
    new THREE.Vector2(0.15, 1.3),
    new THREE.Vector2(0.08, 1.35),
    new THREE.Vector2(0, 1.35)
  ]);
  const jarPoints = jarCurve.getPoints(24);
  const jarGeo = new THREE.LatheGeometry(jarPoints, 48);
  const jar = new THREE.Mesh(jarGeo, mats.jar);
  jar.position.set(-3.8, 0, 5.1);
  jar.scale.set(0.8, 0.8, 0.8);
  scene.add(jar);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 24, 48), mats.rim);
  rim.position.set(-3.8, 1.08, 5.1); rim.rotation.x = Math.PI / 2;
  scene.add(rim);

  // 2. Sunflower pots (multi-layered petals)
  const makeSunflower = (x, z) => {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 36), mats.jar);
    pot.position.y = 0.175; g.add(pot);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 36), new THREE.MeshStandardMaterial({ color: 0x228b22 }));
    stem.position.y = 0.5; g.add(stem);
    for (let layer = 0; layer < 3; layer++) {
      const count = 8 + layer * 4;
      const radius = 0.15 + layer * 0.08;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.06, 36, 28), mats.petal);
        petal.scale.set(1.8, 0.4, 1); petal.position.set(Math.cos(angle) * radius, 1.1 + layer * 0.03, Math.sin(angle) * radius);
        petal.rotation.y = angle; petal.rotation.x = -0.3; g.add(petal);
      }
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.1, 36, 28), mats.center);
    center.position.y = 1.1; g.add(center);
    g.position.set(x, 0, z);
    scene.add(g);
  };
  makeSunflower(4.5, 6.2);
  makeSunflower(5.0, 6.5);

  // 3. Animated water ripple rings on the village pond (TorusGeometry 24x48)
  const ripples = [];
  for (let i = 0; i < 5; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.3 + i * 0.4, 0.02, 24, 48), mats.water);
    r.rotation.x = -Math.PI / 2;
    r.position.set(-9.4, 0.08, -2.6);
    r.scale.setScalar(0.01);
    r.userData = { delay: i * 0.4, speed: 0.8 + i * 0.1 };
    scene.add(r);
    ripples.push(r);
  }

  return function updateHighPoly(t) {
    ripples.forEach((r) => {
      const phase = (t * r.userData.speed + r.userData.delay) % 1;
      r.scale.setScalar(phase * 3);
      r.material.opacity = 0.4 * (1 - phase);
    });
  };
}
