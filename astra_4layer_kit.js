/**
 * DRA MODE 4-Layer Backyard Kit — Standalone Procedural Three.js Model (THREE r128)
 * Footprint: 2.0m wide (x: -1..1) × 1.0m deep (z: -0.5..0.5) × ~2.98m tall
 * Global export: window.AstraKit = { build4LayerKit(textures, scale = 1) }
 */
(function (global) {
  'use strict';

  function createFallbackWoodTexture() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#9a6b3f';
    ctx.fillRect(0, 0, 512, 512);

    const plankCount = 6;
    const plankH = 512 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      const shade = (i % 2 === 0 ? 8 : -8);
      ctx.fillStyle = `rgb(${154 + shade}, ${107 + shade}, ${63 + shade})`;
      ctx.fillRect(0, y + 2, 512, plankH - 4);

      ctx.strokeStyle = 'rgba(65, 38, 16, 0.28)';
      ctx.lineWidth = 2;
      for (let g = 0; g < 10; g++) {
        ctx.beginPath();
        const gy = y + 8 + (g / 10) * (plankH - 16);
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(170, gy + ((g % 3) - 1) * 5, 340, gy - ((g % 3) - 1) * 5, 512, gy);
        ctx.stroke();
      }
      ctx.fillStyle = '#4a2c12';
      ctx.fillRect(0, y, 512, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createFallbackCorrugatedTexture() {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const ribs = 16;
    const ribW = 512 / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * ribW;
      const grad = ctx.createLinearGradient(x, 0, x + ribW, 0);
      grad.addColorStop(0.0, '#64748b');
      grad.addColorStop(0.3, '#cbd5e1');
      grad.addColorStop(0.55, '#94a3b8');
      grad.addColorStop(0.85, '#475569');
      grad.addColorStop(1.0, '#64748b');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, ribW + 1, 512);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createCurvedLeafGeometry(width, length, arch, cup) {
    const segW = 4;
    const segL = 7;
    const geo = new THREE.PlaneGeometry(width, length, segW, segL);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i) + length * 0.5; // shift base to y = 0..length
      const t = Math.max(0, Math.min(1, y / length));
      const u = x / (width * 0.5); // -1..1

      // Taper toward base stem and rounded leaf tip
      const widthProfile = Math.sin(Math.pow(t, 0.72) * Math.PI) * 1.05 + 0.08 * (1 - t);
      const newX = x * widthProfile;

      // Longitudinal arch + lateral cupping + gentle edge wave
      const zArch = -arch * Math.pow(t, 1.65) + cup * (u * u) * Math.sin(t * Math.PI);
      const edgeRipple = 0.004 * Math.sin(t * Math.PI * 3.0) * Math.abs(u);

      pos.setXYZ(i, newX, y, zArch + edgeRipple);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function build4LayerKit(textures, scale = 1) {
    const tex = textures || {};
    const group = new THREE.Group();
    group.name = 'Astra4LayerBackyardKit';

    const woodTex = tex.woodPlanks || createFallbackWoodTexture();
    const metalRoofTex = tex.corrugatedMetal || createFallbackCorrugatedTexture();

    // Shared Materials
    const mats = {
      steel: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.72, roughness: 0.30 }),
      steelDark: new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.38 }),
      bolt: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.82, roughness: 0.22 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.05, roughness: 0.88 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.75, roughness: 0.28 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0xe0f7fa,
        transparent: true,
        opacity: 0.28,
        metalness: 0.1,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        reflectivity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      waterVolume: new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        transparent: true,
        opacity: 0.14,
        roughness: 0.1,
        metalness: 0.05,
        depthWrite: false
      }),
      waterSurface: new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
        roughness: 0.08,
        metalness: 0.22,
        clearcoat: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      gravel: new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.92, metalness: 0.05 }),
      pebbleDark: new THREE.MeshStandardMaterial({ color: 0x3f3a36, roughness: 0.88 }),
      pebbleWarm: new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 }),
      rock: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82, metalness: 0.06 }),
      rockMoss: new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 }),
      airStone: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 }),
      bubble: new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.48,
        roughness: 0.05,
        metalness: 0.1,
        clearcoat: 1.0
      }),
      pumpBody: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.45, roughness: 0.35 }),
      pumpHead: new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.35, roughness: 0.45 }),
      pvcPipe: new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.28,
        metalness: 0.12,
        transparent: true,
        opacity: 0.84
      }),
      pvcJoint: new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3, metalness: 0.15 }),
      valveRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.2 }),
      droplet: new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x06b6d4,
        emissiveIntensity: 1.5,
        roughness: 0.15,
        transparent: true,
        opacity: 0.95
      }),
      trayOuter: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.08 }),
      trayInner: new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.5 }),
      netPot: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 }),
      hydroton: new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88 }),
      dripTube: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }),
      emitter: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }),
      stemGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 }),
      tomatoRed: new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.22, metalness: 0.08 }),
      wood: new THREE.MeshStandardMaterial({
        map: woodTex || null,
        color: woodTex ? 0xf5ebe0 : 0x9a6b3f,
        roughness: 0.78,
        metalness: 0.04
      }),
      woodTrim: new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }),
      straw: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.92 }),
      wireMesh: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.28 }),
      corrugatedRoof: new THREE.MeshStandardMaterial({
        map: metalRoofTex || null,
        color: metalRoofTex ? 0xe2e8f0 : 0x94a3b8,
        metalness: 0.68,
        roughness: 0.34,
        side: THREE.DoubleSide
      }),
      feederRed: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36, metalness: 0.15 }),
      feedGrain: new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.9 }),
      watererWhite: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, transparent: true, opacity: 0.92 }),
      chuteMetal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }),
      bioFilter: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.2 })
    };

    const leafMaterials = [
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.52, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.50, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.48, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.56, side: THREE.DoubleSide }),
      new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.54, side: THREE.DoubleSide })
    ];

    function addMesh(parent, geo, mat, x, y, z, rx, ry, rz, castShadow) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
      m.castShadow = castShadow !== false;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    // =========================================================================
    // 1. STRUCTURAL FRAME (Footprint: x in [-1, 1], z in [-0.5, 0.5], y: 0..2.98)
    // =========================================================================
    const frameGroup = new THREE.Group();
    frameGroup.name = 'StructuralFrame';
    group.add(frameGroup);

    const postX = 0.97;
    const postZ = 0.47;
    const postSize = 0.06;
    const cornerCoords = [
      [-postX, -postZ, -1, -1, 2.86],
      [ postX, -postZ,  1, -1, 2.86],
      [-postX,  postZ, -1,  1, 2.94],
      [ postX,  postZ,  1,  1, 2.94]
    ];

    const rubberPadGeo = new THREE.CylinderGeometry(0.044, 0.050, 0.024, 18);
    const stemGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.036, 12);
    const basePlateGeo = new THREE.BoxGeometry(0.085, 0.012, 0.085);
    const boltHeadGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.010, 6);
    const bracketSideGeo = new THREE.BoxGeometry(0.075, 0.068, 0.008);
    const bracketFrontGeo = new THREE.BoxGeometry(0.008, 0.068, 0.075);

    cornerCoords.forEach(([px, pz, sx, sz, topY]) => {
      // Rubber leveling foot
      addMesh(frameGroup, rubberPadGeo, mats.rubber, px, 0.012, pz);
      addMesh(frameGroup, stemGeo, mats.steelDark, px, 0.036, pz);
      addMesh(frameGroup, basePlateGeo, mats.steelDark, px, 0.054, pz);

      // Corner vertical post (outer corner aligns exactly with ±1.0, ±0.5)
      const postH = topY - 0.055;
      addMesh(frameGroup, new THREE.BoxGeometry(postSize, postH, postSize), mats.steel, px, 0.055 + postH * 0.5, pz);

      // Post cap
      addMesh(frameGroup, new THREE.BoxGeometry(0.066, 0.014, 0.066), mats.steelDark, px, topY + 0.004, pz);
    });

    // Horizontal steel rails at each tier
    const tierLevels = [0.06, 0.77, 0.90, 1.58, 2.24];
    const railXGeo = new THREE.BoxGeometry(1.94, 0.038, 0.038);
    const railZGeo = new THREE.BoxGeometry(0.038, 0.038, 0.94);

    tierLevels.forEach((ty) => {
      // Front & back rails
      addMesh(frameGroup, railXGeo, mats.steel, 0, ty, -postZ);
      addMesh(frameGroup, railXGeo, mats.steel, 0, ty,  postZ);
      // Left & right rails
      addMesh(frameGroup, railZGeo, mats.steel, -postX, ty, 0);
      addMesh(frameGroup, railZGeo, mats.steel,  postX, ty, 0);

      // Bolted corner L-brackets with bolt heads
      cornerCoords.forEach(([px, pz, sx, sz]) => {
        const bx = px - sx * 0.036;
        const bz = pz - sz * 0.036;
        addMesh(frameGroup, bracketSideGeo, mats.steelDark, bx, ty, pz + sz * 0.031);
        addMesh(frameGroup, bracketFrontGeo, mats.steelDark, px + sx * 0.031, ty, bz);

        // 2 bolt heads per bracket face
        addMesh(frameGroup, boltHeadGeo, mats.bolt, px - sx * 0.018, ty + 0.016, pz + sz * 0.037, Math.PI / 2, 0, 0);
        addMesh(frameGroup, boltHeadGeo, mats.bolt, px - sx * 0.054, ty - 0.014, pz + sz * 0.037, Math.PI / 2, 0, 0);
        addMesh(frameGroup, boltHeadGeo, mats.bolt, px + sx * 0.037, ty + 0.016, pz - sz * 0.018, 0, 0, Math.PI / 2);
        addMesh(frameGroup, boltHeadGeo, mats.bolt, px + sx * 0.037, ty - 0.014, pz - sz * 0.054, 0, 0, Math.PI / 2);
      });
    });

    // Helper for diagonal tension cross-braces with turnbuckles
    function addTensionBrace(p1, p2) {
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 10), mats.steel);
      rod.position.copy(mid);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      rod.castShadow = true;
      frameGroup.add(rod);

      const turnbuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.08, 10), mats.brass);
      turnbuckle.position.copy(mid);
      turnbuckle.quaternion.copy(rod.quaternion);
      frameGroup.add(turnbuckle);
    }

    // Back X-brace across mid-section (y: 0.77..2.24)
    addTensionBrace(new THREE.Vector3(-postX, 0.78, -postZ), new THREE.Vector3(postX, 2.22, -postZ));
    addTensionBrace(new THREE.Vector3(postX, 0.78, -postZ), new THREE.Vector3(-postX, 2.22, -postZ));
    // Left & right side diagonal braces
    addTensionBrace(new THREE.Vector3(-postX, 0.92, -postZ), new THREE.Vector3(-postX, 2.22, postZ));
    addTensionBrace(new THREE.Vector3(postX, 0.92, postZ), new THREE.Vector3(postX, 2.22, -postZ));

    // =========================================================================
    // 2. LAYER 1 (y=0.05..0.78) — FISH TANK + PUMP + 6 SWIMMING FISH + BUBBLES
    // =========================================================================
    const fishGroup = new THREE.Group();
    fishGroup.name = 'Layer1FishTank';
    group.add(fishGroup);

    // Reinforced base frame & cross joists
    addMesh(fishGroup, new THREE.BoxGeometry(1.94, 0.045, 0.94), mats.steelDark, 0, 0.085, 0);
    [-0.58, 0, 0.58].forEach((jx) => {
      addMesh(fishGroup, new THREE.BoxGeometry(0.04, 0.05, 0.92), mats.steelDark, jx, 0.085, 0);
    });

    // Dark gravel substrate bed
    addMesh(fishGroup, new THREE.BoxGeometry(1.86, 0.048, 0.86), mats.gravel, 0, 0.132, 0);

    // Scattered pebbles on substrate
    const pebbleGeo = new THREE.DodecahedronGeometry(0.022, 1);
    for (let i = 0; i < 36; i++) {
      const px = -0.84 + ((i * 73) % 100) / 100 * 1.68;
      const pz = -0.36 + ((i * 41) % 100) / 100 * 0.72;
      const p = addMesh(
        fishGroup,
        pebbleGeo,
        i % 2 === 0 ? mats.pebbleDark : mats.pebbleWarm,
        px,
        0.156,
        pz,
        i * 0.6,
        i * 1.1,
        i * 0.4
      );
      p.scale.set(1.1 + (i % 3) * 0.35, 0.55, 0.9 + (i % 2) * 0.3);
    }

    // Submerged rocks + small aquatic moss tufts
    const rockGeo = new THREE.DodecahedronGeometry(0.09, 1);
    const rockSpecs = [
      [-0.55, 0.19, -0.16, 1.3, 0.85, 1.0, 0.4],
      [-0.42, 0.17, -0.04, 0.9, 0.65, 0.8, 1.2],
      [ 0.12, 0.19, -0.22, 1.4, 0.95, 1.1, 2.1],
      [ 0.28, 0.17, -0.10, 0.85, 0.6, 0.85, 0.9],
      [ 0.60, 0.19,  0.14, 1.2, 0.8, 0.95, 1.7],
      [-0.18, 0.17,  0.22, 1.0, 0.6, 0.9, 2.5],
      [ 0.46, 0.17,  0.24, 0.75, 0.55, 0.75, 0.2]
    ];
    rockSpecs.forEach(([rx, ry, rz, sx, sy, sz, rot], idx) => {
      const r = addMesh(fishGroup, rockGeo, mats.rock, rx, ry, rz, 0.1, rot, 0.05);
      r.scale.set(sx, sy, sz);
      if (idx % 2 === 0) {
        const moss = addMesh(fishGroup, new THREE.SphereGeometry(0.036, 10, 8), mats.rockMoss, rx + 0.02, ry + 0.05 * sy, rz);
        moss.scale.set(1.3, 0.45, 1.1);
      }
    });

    // Aquatic plants tufts in tank corners
    const aquaLeafGeo = createCurvedLeafGeometry(0.032, 0.16, 0.025, 0.008);
    [[-0.78, -0.28], [0.74, -0.28], [-0.25, -0.32]].forEach(([ax, az]) => {
      for (let l = 0; l < 6; l++) {
        const ang = (l / 6) * Math.PI * 2;
        addMesh(fishGroup, aquaLeafGeo, leafMaterials[l % 2], ax, 0.15, az, 0.18, ang, 0.1);
      }
    });

    // Aeration air-stone + airline + 14 rising bubbles
    addMesh(fishGroup, new THREE.CylinderGeometry(0.028, 0.028, 0.12, 18), mats.airStone, -0.70, 0.182, 0.16, 0, 0, Math.PI / 2);
    const airTubeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.76, 0.182, 0.16),
      new THREE.Vector3(-0.88, 0.22, 0.12),
      new THREE.Vector3(-0.90, 0.68, -0.35),
      new THREE.Vector3(-0.94, 0.79, -0.42),
      new THREE.Vector3(-1.02, 0.65, -0.44)
    ]);
    addMesh(fishGroup, new THREE.TubeGeometry(airTubeCurve, 24, 0.005, 8, false), mats.dripTube);

    const bubbles = [];
    const bubbleGeo = new THREE.SphereGeometry(0.013, 12, 10);
    for (let i = 0; i < 14; i++) {
      const b = addMesh(fishGroup, bubbleGeo, mats.bubble, -0.70, 0.22, 0.16, 0, 0, 0, false);
      b.userData = {
        phase: i / 14,
        speed: 0.26 + (i % 4) * 0.045,
        offsetX: ((i % 5) - 2) * 0.018,
        offsetZ: (((i * 3) % 5) - 2) * 0.014,
        wobbleFreq: 3.5 + (i % 3) * 0.9,
        baseScale: 0.65 + (i % 4) * 0.22
      };
      bubbles.push(b);
    }

    // 6 Detailed Multi-Part Animated Swimming Fish
    const fishes = [];
    const fishBodyCurve = [
      new THREE.Vector2(0.001, -0.10),
      new THREE.Vector2(0.016, -0.085),
      new THREE.Vector2(0.032, -0.05),
      new THREE.Vector2(0.044, -0.01),
      new THREE.Vector2(0.046,  0.03),
      new THREE.Vector2(0.038,  0.065),
      new THREE.Vector2(0.022,  0.09),
      new THREE.Vector2(0.001,  0.105)
    ];
    const sharedFishBodyGeo = new THREE.LatheGeometry(fishBodyCurve, 20);
    // Align fish body forward along +X (Lathe is around Y; rotate Z by -PI/2 so +Y becomes +X)
    sharedFishBodyGeo.rotateZ(-Math.PI / 2);

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.lineTo(-0.065, 0.044);
    tailShape.quadraticCurveTo(-0.045, 0.0, -0.065, -0.044);
    tailShape.closePath();
    const sharedTailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.004, bevelEnabled: false });
    sharedTailGeo.translate(0, 0, -0.002);

    const dorsalShape = new THREE.Shape();
    dorsalShape.moveTo(-0.035, 0);
    dorsalShape.quadraticCurveTo(0.0, 0.034, 0.032, 0.008);
    dorsalShape.lineTo(0.028, 0);
    dorsalShape.closePath();
    const sharedDorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, { depth: 0.003, bevelEnabled: false });
    sharedDorsalGeo.translate(0, 0, -0.0015);

    const pecFinGeo = new THREE.ConeGeometry(0.016, 0.036, 8);
    pecFinGeo.scale(0.35, 1, 1);

    const fishPalettes = [
      [0xf97316, 0xfef3c7],
      [0xfbbf24, 0xfef08a],
      [0x38bdf8, 0xe0f2fe],
      [0xef4444, 0xfecaca],
      [0xfb923c, 0xffedd5],
      [0x94a3b8, 0xf1f5f9]
    ];

    const eyeWhiteGeo = new THREE.SphereGeometry(0.0075, 10, 8);
    const eyePupilGeo = new THREE.SphereGeometry(0.0042, 8, 8);
    const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const eyePupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });

    for (let i = 0; i < 6; i++) {
      const [bodyCol, finCol] = fishPalettes[i];
      const bodyMat = new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.32, metalness: 0.12 });
      const finMat = new THREE.MeshStandardMaterial({ color: finCol, roughness: 0.42, transparent: true, opacity: 0.88, side: THREE.DoubleSide });

      const fg = new THREE.Group();
      const bodyMesh = addMesh(fg, sharedFishBodyGeo, bodyMat, 0, 0, 0);
      bodyMesh.scale.set(1.0, 1.0, 0.62);

      // Tail fin pivot
      const tailPivot = new THREE.Group();
      tailPivot.position.set(-0.095, 0, 0);
      addMesh(tailPivot, sharedTailGeo, finMat, 0, 0, 0);
      fg.add(tailPivot);

      // Dorsal fin
      addMesh(fg, sharedDorsalGeo, finMat, -0.005, 0.040, 0);

      // Pectoral fins (left & right)
      const pecL = addMesh(fg, pecFinGeo, finMat, 0.025, -0.012, 0.028, 0.5, 0.2, 1.1);
      const pecR = addMesh(fg, pecFinGeo, finMat, 0.025, -0.012, -0.028, -0.5, -0.2, 1.1);

      // Eyes
      addMesh(fg, eyeWhiteGeo, eyeWhiteMat, 0.068, 0.012, 0.018);
      addMesh(fg, eyePupilGeo, eyePupilMat, 0.072, 0.012, 0.022);
      addMesh(fg, eyeWhiteGeo, eyeWhiteMat, 0.068, 0.012, -0.018);
      addMesh(fg, eyePupilGeo, eyePupilMat, 0.072, 0.012, -0.022);

      const s = 0.85 + (i % 3) * 0.16;
      fg.scale.setScalar(s);

      fg.userData = {
        tailPivot,
        pecL,
        pecR,
        speed: 0.32 + (i % 3) * 0.07,
        phase: (i / 6) * Math.PI * 2,
        ampX: 0.52 + (i % 2) * 0.18,
        ampZ: 0.20 + (i % 3) * 0.04,
        baseY: 0.29 + (i % 3) * 0.12,
        ampY: 0.045,
        figure8: i % 2 === 0
      };

      fishGroup.add(fg);
      fishes.push(fg);
    }

    // Water volume & surface film
    addMesh(fishGroup, new THREE.BoxGeometry(1.86, 0.55, 0.86), mats.waterVolume, 0, 0.435, 0, 0, 0, 0, false);
    const waterSurface = addMesh(fishGroup, new THREE.PlaneGeometry(1.86, 0.86, 20, 10), mats.waterSurface, 0, 0.71, 0, -Math.PI / 2, 0, 0, false);

    // Crystal-clear glass walls (4 sides)
    const glassH = 0.64;
    const glassY = 0.12 + glassH * 0.5;
    addMesh(fishGroup, new THREE.BoxGeometry(1.88, glassH, 0.014), mats.glass, 0, glassY,  0.44, 0, 0, 0, false);
    addMesh(fishGroup, new THREE.BoxGeometry(1.88, glassH, 0.014), mats.glass, 0, glassY, -0.44, 0, 0, 0, false);
    addMesh(fishGroup, new THREE.BoxGeometry(0.014, glassH, 0.88), mats.glass, -0.94, glassY, 0, 0, 0, 0, false);
    addMesh(fishGroup, new THREE.BoxGeometry(0.014, glassH, 0.88), mats.glass,  0.94, glassY, 0, 0, 0, 0, false);

    // Tank top rim trim
    addMesh(fishGroup, new THREE.BoxGeometry(1.90, 0.025, 0.03), mats.steelDark, 0, 0.765,  0.44);
    addMesh(fishGroup, new THREE.BoxGeometry(1.90, 0.025, 0.03), mats.steelDark, 0, 0.765, -0.44);
    addMesh(fishGroup, new THREE.BoxGeometry(0.03, 0.025, 0.88), mats.steelDark, -0.94, 0.765, 0);
    addMesh(fishGroup, new THREE.BoxGeometry(0.03, 0.025, 0.88), mats.steelDark,  0.94, 0.765, 0);

    // External Cylindrical Water Pump + Intake Filter + Bio-Filter Canister
    // Internal intake strainer
    addMesh(fishGroup, new THREE.CylinderGeometry(0.035, 0.035, 0.15, 16), mats.pumpHead, 0.82, 0.25, -0.26);
    for (let r = 0; r < 4; r++) {
      addMesh(fishGroup, new THREE.TorusGeometry(0.036, 0.004, 8, 16), mats.steelDark, 0.82, 0.20 + r * 0.032, -0.26, Math.PI / 2, 0, 0);
    }
    const intakeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.82, 0.32, -0.26),
      new THREE.Vector3(0.82, 0.76, -0.26),
      new THREE.Vector3(1.04, 0.76, -0.26),
      new THREE.Vector3(1.04, 0.36, -0.18)
    ]);
    addMesh(fishGroup, new THREE.TubeGeometry(intakeCurve, 28, 0.018, 12, false), mats.pvcPipe);

    // External pump housing on right side
    addMesh(fishGroup, new THREE.BoxGeometry(0.14, 0.018, 0.20), mats.steelDark, 1.04, 0.16, -0.18);
    addMesh(fishGroup, new THREE.CylinderGeometry(0.075, 0.075, 0.18, 22), mats.pumpBody, 1.04, 0.25, -0.18, Math.PI / 2, 0, 0);
    for (let f = 0; f < 5; f++) {
      addMesh(fishGroup, new THREE.CylinderGeometry(0.082, 0.082, 0.006, 22), mats.steelDark, 1.04, 0.25, -0.24 + f * 0.025, Math.PI / 2, 0, 0);
    }
    addMesh(fishGroup, new THREE.CylinderGeometry(0.068, 0.082, 0.07, 20), mats.pumpHead, 1.04, 0.25, -0.07, Math.PI / 2, 0, 0);
    addMesh(fishGroup, new THREE.BoxGeometry(0.055, 0.055, 0.07), mats.pumpHead, 1.04, 0.33, -0.20);

    // Bio-filter drum beside Layer 1
    addMesh(fishGroup, new THREE.CylinderGeometry(0.105, 0.105, 0.34, 24), mats.bioFilter, 1.08, 0.56, -0.30);
    addMesh(fishGroup, new THREE.CylinderGeometry(0.112, 0.112, 0.032, 24), mats.steelDark, 1.08, 0.72, -0.30);
    addMesh(fishGroup, new THREE.TorusGeometry(0.107, 0.006, 8, 24), mats.steel, 1.08, 0.44, -0.30, Math.PI / 2, 0, 0);

    // =========================================================================
    // 3. PLUMBING LOOP + VALVE WHEEL + 12 ANIMATED CYAN FLOW DROPLETS
    // =========================================================================
    const pipeGroup = new THREE.Group();
    pipeGroup.name = 'PlumbingLoop';
    group.add(pipeGroup);

    // Supply loop: Pump -> Valve Wheel -> Layer 3 -> Layer 2
    const supplyCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.04, 0.31, -0.05),
      new THREE.Vector3(1.04, 0.35,  0.22),
      new THREE.Vector3(1.04, 1.32,  0.22),
      new THREE.Vector3(1.04, 1.78,  0.22),
      new THREE.Vector3(0.92, 1.78, -0.36),
      new THREE.Vector3(-0.88, 1.78, -0.36)
    ]);
    addMesh(pipeGroup, new THREE.TubeGeometry(supplyCurve, 64, 0.020, 12, false), mats.pvcPipe);

    // Branch tee down into Layer 2 drip header
    const layer2FeedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.04, 1.12, 0.22),
      new THREE.Vector3(0.95, 1.12, 0.0),
      new THREE.Vector3(0.90, 1.10, -0.36),
      new THREE.Vector3(-0.88, 1.10, -0.36)
    ]);
    addMesh(pipeGroup, new THREE.TubeGeometry(layer2FeedCurve, 36, 0.017, 12, false), mats.pvcPipe);

    // Overflow return loop: Layer 3 overflow -> Layer 2 overflow -> Layer 1 tank
    const overflowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.86, 1.66,  0.34),
      new THREE.Vector3(-1.03, 1.66,  0.34),
      new THREE.Vector3(-1.03, 0.98,  0.34),
      new THREE.Vector3(-0.86, 0.98,  0.34),
      new THREE.Vector3(-1.03, 0.95,  0.18),
      new THREE.Vector3(-1.03, 0.77,  0.18),
      new THREE.Vector3(-0.86, 0.74,  0.18)
    ]);
    addMesh(pipeGroup, new THREE.TubeGeometry(overflowCurve, 56, 0.020, 12, false), mats.pvcPipe);

    // Elbow joints, coupling collars, and pipe clamps
    const elbowPositions = [
      [1.04, 0.35, 0.22],
      [1.04, 1.12, 0.22],
      [1.04, 1.78, 0.22],
      [0.92, 1.78, -0.36],
      [-1.03, 1.66, 0.34],
      [-1.03, 0.98, 0.34],
      [-1.03, 0.77, 0.18]
    ];
    const collarGeo = new THREE.SphereGeometry(0.028, 14, 12);
    elbowPositions.forEach(([ex, ey, ez]) => {
      addMesh(pipeGroup, collarGeo, mats.pvcJoint, ex, ey, ez);
    });

    // Valve wheel at (1.04, 1.32, 0.22)
    addMesh(pipeGroup, new THREE.CylinderGeometry(0.032, 0.032, 0.09, 16), mats.brass, 1.04, 1.32, 0.22);
    addMesh(pipeGroup, new THREE.CylinderGeometry(0.010, 0.010, 0.06, 12), mats.steel, 1.08, 1.32, 0.22, 0, 0, Math.PI / 2);
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(1.11, 1.32, 0.22);
    wheelGroup.rotation.y = Math.PI / 2;
    addMesh(wheelGroup, new THREE.TorusGeometry(0.062, 0.010, 10, 24), mats.valveRed);
    addMesh(wheelGroup, new THREE.CylinderGeometry(0.014, 0.014, 0.018, 12), mats.valveRed, 0, 0, 0, Math.PI / 2, 0, 0);
    for (let s = 0; s < 4; s++) {
      addMesh(wheelGroup, new THREE.CylinderGeometry(0.005, 0.005, 0.12, 8), mats.valveRed, 0, 0, 0, 0, 0, (s * Math.PI) / 4);
    }
    pipeGroup.add(wheelGroup);

    // 12 Animated Glowing Cyan Water-Flow Droplets
    const droplets = [];
    const dropletGeo = new THREE.SphereGeometry(0.023, 12, 10);
    for (let i = 0; i < 12; i++) {
      const d = addMesh(pipeGroup, dropletGeo, mats.droplet, 0, 0, 0, 0, 0, 0, false);
      const lane = i < 6 ? supplyCurve : (i < 9 ? layer2FeedCurve : overflowCurve);
      const countInLane = i < 6 ? 6 : (i < 9 ? 3 : 3);
      const idxInLane = i < 6 ? i : (i < 9 ? i - 6 : i - 9);
      d.userData = {
        curve: lane,
        offset: idxInLane / countInLane,
        speed: i < 6 ? 0.22 : 0.26
      };
      droplets.push(d);
    }

    // =========================================================================
    // HELPER: HYDRO TRAY + 12 NET POTS + DRIP RAIL
    // =========================================================================
    const potX = [-0.66, -0.22, 0.22, 0.66];
    const potZ = [-0.25, 0.0, 0.25];
    const netPotRimGeo = new THREE.CylinderGeometry(0.066, 0.058, 0.022, 18);
    const netPotCupGeo = new THREE.CylinderGeometry(0.055, 0.042, 0.055, 16);
    const hydrotonGeo = new THREE.DodecahedronGeometry(0.012, 0);

    function buildHydroTrayAndPots(parent, baseY, dripRailY) {
      // Tray body
      addMesh(parent, new THREE.BoxGeometry(1.90, 0.13, 0.90), mats.trayOuter, 0, baseY + 0.065, 0);
      addMesh(parent, new THREE.BoxGeometry(1.82, 0.02, 0.82), mats.trayInner, 0, baseY + 0.125, 0);
      addMesh(parent, new THREE.PlaneGeometry(1.80, 0.80), mats.waterSurface, 0, baseY + 0.136, 0, -Math.PI / 2, 0, 0, false);

      // Top cover raft deck
      addMesh(parent, new THREE.BoxGeometry(1.88, 0.016, 0.88), mats.trayOuter, 0, baseY + 0.145, 0);

      // Main drip rail along back of tray
      addMesh(parent, new THREE.CylinderGeometry(0.014, 0.014, 1.78, 14), mats.pvcJoint, 0, dripRailY, -0.36, 0, 0, Math.PI / 2);

      // 12 Net Pots (4 × 3 grid) + micro-emitter tubes
      const plantCoords = [];
      let idx = 0;
      potZ.forEach((pz) => {
        potX.forEach((px) => {
          const potY = baseY + 0.155;
          addMesh(parent, netPotRimGeo, mats.netPot, px, potY, pz);
          addMesh(parent, netPotCupGeo, mats.netPot, px, potY - 0.03, pz);

          // Hydroton clay pebbles
          for (let h = 0; h < 6; h++) {
            const ang = (h / 6) * Math.PI * 2;
            addMesh(parent, hydrotonGeo, mats.hydroton, px + Math.cos(ang) * 0.026, potY + 0.010, pz + Math.sin(ang) * 0.026, h, h * 0.5, 0);
          }

          // Micro-drip emitter tube from rail to net pot
          const dripCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(px, dripRailY, -0.36),
            new THREE.Vector3(px + 0.02, dripRailY + 0.03, (pz - 0.36) * 0.5),
            new THREE.Vector3(px + 0.038, potY + 0.035, pz - 0.02)
          ]);
          addMesh(parent, new THREE.TubeGeometry(dripCurve, 12, 0.0035, 6, false), mats.dripTube);
          addMesh(parent, new THREE.CylinderGeometry(0.004, 0.007, 0.028, 8), mats.emitter, px + 0.038, potY + 0.022, pz - 0.02);

          plantCoords.push({ x: px, y: potY + 0.012, z: pz, idx });
          idx++;
        });
      });
      return plantCoords;
    }

    // =========================================================================
    // 4. LAYER 2 (y=0.90..1.48) — HYDROPONIC GREENS TIER 1 (12 LUSH PLANTS)
    // =========================================================================
    const plant1Group = new THREE.Group();
    plant1Group.name = 'Layer2HydroGreens';
    group.add(plant1Group);

    const p1Coords = buildHydroTrayAndPots(plant1Group, 0.90, 1.10);
    const outerLeafGeo = createCurvedLeafGeometry(0.115, 0.21, 0.055, 0.022);
    const innerLeafGeo = createCurvedLeafGeometry(0.088, 0.155, 0.035, 0.025);

    p1Coords.forEach(({ x, y, z, idx }) => {
      const pg = new THREE.Group();
      pg.position.set(x, y, z);

      // 4-5 outer spreading curved leaves
      const outerCount = 5;
      for (let l = 0; l < outerCount; l++) {
        const yaw = (l / outerCount) * Math.PI * 2 + idx * 0.4;
        const leafPivot = new THREE.Group();
        leafPivot.rotation.y = yaw;
        const leaf = addMesh(leafPivot, outerLeafGeo, leafMaterials[(idx + l) % leafMaterials.length], 0, 0, 0, 0.72 + (l % 2) * 0.12, 0, 0);
        leaf.scale.setScalar(0.95 + (idx % 3) * 0.08);
        pg.add(leafPivot);
      }
      // 3 inner upright cupped leaves (total 8 curved leaves per plant)
      for (let l = 0; l < 3; l++) {
        const yaw = (l / 3) * Math.PI * 2 + 0.5 + idx * 0.3;
        const leafPivot = new THREE.Group();
        leafPivot.rotation.y = yaw;
        addMesh(leafPivot, innerLeafGeo, leafMaterials[(idx + l + 2) % leafMaterials.length], 0, 0.01, 0, 0.36, 0, 0);
        pg.add(leafPivot);
      }
      plant1Group.add(pg);
    });

    // =========================================================================
    // 5. LAYER 3 (y=1.58..2.16) — HYDROPONIC HERBS & CHERRY TOMATOES
    // =========================================================================
    const plant2Group = new THREE.Group();
    plant2Group.name = 'Layer3HydroTomatoesHerbs';
    group.add(plant2Group);

    const p2Coords = buildHydroTrayAndPots(plant2Group, 1.58, 1.78);
    const tomatoLeafGeo = createCurvedLeafGeometry(0.075, 0.145, 0.04, 0.012);
    const herbLeafGeo = createCurvedLeafGeometry(0.062, 0.105, 0.03, 0.018);
    const cherryTomatoGeo = new THREE.SphereGeometry(0.022, 14, 12);
    const calyxGeo = new THREE.ConeGeometry(0.009, 0.008, 5);
    const stakeGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.42, 8);
    const blossomGeo = new THREE.SphereGeometry(0.008, 8, 6);
    const blossomMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.4 });

    p2Coords.forEach(({ x, y, z, idx }) => {
      const pg = new THREE.Group();
      pg.position.set(x, y, z);

      const isTomato = (idx < 8); // Back & middle 8 pots: cherry tomatoes; front 4 pots: lush herbs
      if (isTomato) {
        // Bamboo/steel support stake
        addMesh(pg, stakeGeo, mats.woodTrim, -0.025, 0.21, -0.02);

        // Main stem + branching stems
        addMesh(pg, new THREE.CylinderGeometry(0.008, 0.011, 0.38, 10), mats.stemGreen, 0, 0.19, 0);
        addMesh(pg, new THREE.CylinderGeometry(0.005, 0.007, 0.18, 8), mats.stemGreen, 0.045, 0.22, 0.02, 0.2, 0, -0.55);
        addMesh(pg, new THREE.CylinderGeometry(0.005, 0.007, 0.18, 8), mats.stemGreen, -0.045, 0.26, -0.02, -0.2, 0, 0.55);

        // Layered leaves along stem
        for (let l = 0; l < 7; l++) {
          const ly = 0.06 + l * 0.046;
          const yaw = l * 1.9 + idx;
          const leafPivot = new THREE.Group();
          leafPivot.position.set(0, ly, 0);
          leafPivot.rotation.y = yaw;
          addMesh(leafPivot, tomatoLeafGeo, leafMaterials[l % 4], 0, 0, 0, 0.85, 0, 0);
          pg.add(leafPivot);
        }

        // Clusters of bright red cherry tomatoes
        const tomatoOffsets = [
          [ 0.055, 0.22,  0.035],
          [ 0.072, 0.19,  0.012],
          [ 0.048, 0.17,  0.048],
          [-0.055, 0.28, -0.028],
          [-0.070, 0.25, -0.005],
          [ 0.012, 0.34,  0.042]
        ];
        tomatoOffsets.forEach(([tx, ty, tz]) => {
          addMesh(pg, cherryTomatoGeo, mats.tomatoRed, tx, ty, tz);
          addMesh(pg, calyxGeo, mats.stemGreen, tx, ty + 0.022, tz);
        });
      } else {
        // Lush culinary herbs (basil/mint multi-stem bush)
        for (let s = 0; s < 3; s++) {
          const ang = (s / 3) * Math.PI * 2 + idx;
          addMesh(pg, new THREE.CylinderGeometry(0.005, 0.007, 0.16, 8), mats.stemGreen, Math.cos(ang) * 0.02, 0.08, Math.sin(ang) * 0.02, Math.sin(ang) * 0.2, 0, -Math.cos(ang) * 0.2);
        }
        for (let l = 0; l < 8; l++) {
          const tier = l < 4 ? 0 : 1;
          const yaw = (l / 4) * Math.PI * 2 + tier * 0.6 + idx;
          const lp = new THREE.Group();
          lp.position.set(0, 0.04 + tier * 0.065, 0);
          lp.rotation.y = yaw;
          addMesh(lp, herbLeafGeo, leafMaterials[(idx + l) % 4], 0, 0, 0, 0.55 + tier * 0.15, 0, 0);
          pg.add(lp);
        }
        addMesh(pg, blossomGeo, blossomMat, 0.01, 0.18, 0.01);
        addMesh(pg, blossomGeo, blossomMat, -0.02, 0.16, -0.01);
      }

      plant2Group.add(pg);
    });

    // =========================================================================
    // 6. LAYER 4 (y=2.24..2.98) — CHICKEN COOP + DROP CHUTE + 3 CHICKENS
    // =========================================================================
    const coopGroup = new THREE.Group();
    coopGroup.name = 'Layer4ChickenCoop';
    group.add(coopGroup);

    // Sloped galvanized waste-collection sub-tray + coop floor slats (y=2.22..2.29)
    addMesh(coopGroup, new THREE.BoxGeometry(1.92, 0.016, 0.92), mats.chuteMetal, 0, 2.24, 0, 0, 0, -0.015);
    addMesh(coopGroup, new THREE.BoxGeometry(1.90, 0.022, 0.90), mats.woodTrim, 0, 2.28, 0);
    // Straw bedding layer inside left/center coop
    addMesh(coopGroup, new THREE.BoxGeometry(1.05, 0.018, 0.78), mats.straw, -0.35, 2.298, -0.02);

    // Waste-to-nutrient drop chute leading down from coop floor (0.85, 2.22, -0.30) into bio-filter (1.08, 0.72, -0.30)
    const hopperGeo = new THREE.CylinderGeometry(0.14, 0.045, 0.16, 4);
    addMesh(coopGroup, hopperGeo, mats.chuteMetal, 0.84, 2.15, -0.30, 0, Math.PI / 4, 0);
    const chuteCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.84, 2.08, -0.30),
      new THREE.Vector3(1.06, 1.92, -0.30),
      new THREE.Vector3(1.08, 1.35, -0.30),
      new THREE.Vector3(1.08, 0.74, -0.30)
    ]);
    addMesh(coopGroup, new THREE.TubeGeometry(chuteCurve, 32, 0.032, 14, false), mats.chuteMetal);
    addMesh(coopGroup, new THREE.CylinderGeometry(0.042, 0.042, 0.04, 14), mats.steelDark, 1.08, 0.74, -0.30);

    // Wooden-slatted coop walls (back, left, right, front kickboard) using textures.woodPlanks
    // Back slatted wall (4 planks with small vent gap near roof)
    for (let p = 0; p < 5; p++) {
      addMesh(coopGroup, new THREE.BoxGeometry(1.92, 0.095, 0.026), mats.wood, 0, 2.34 + p * 0.105, -0.465);
    }
    // Left slatted wall
    for (let p = 0; p < 5; p++) {
      addMesh(coopGroup, new THREE.BoxGeometry(0.026, 0.095, 0.90), mats.wood, -0.965, 2.34 + p * 0.105, 0);
    }
    // Right slatted wall (upper 4 planks + ventilation frame)
    for (let p = 0; p < 5; p++) {
      addMesh(coopGroup, new THREE.BoxGeometry(0.026, 0.095, 0.90), mats.wood, 0.965, 2.34 + p * 0.105, 0);
    }
    // Front lower kickboard & top header beam & side stiles
    addMesh(coopGroup, new THREE.BoxGeometry(1.92, 0.10, 0.028), mats.wood, 0, 2.34, 0.465);
    addMesh(coopGroup, new THREE.BoxGeometry(1.92, 0.06, 0.032), mats.wood, 0, 2.86, 0.465);
    addMesh(coopGroup, new THREE.BoxGeometry(0.08, 0.56, 0.032), mats.wood, -0.91, 2.58, 0.465);
    addMesh(coopGroup, new THREE.BoxGeometry(0.08, 0.56, 0.032), mats.wood,  0.91, 2.58, 0.465);
    addMesh(coopGroup, new THREE.BoxGeometry(0.05, 0.46, 0.028), mats.woodTrim, 0, 2.61, 0.465);

    // Wire-mesh front viewing grille (x: -0.86..0.86, y: 2.39..2.83, z: 0.465)
    const vWireGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.44, 6);
    for (let wx = -0.84; wx <= 0.85; wx += 0.084) {
      if (Math.abs(wx) < 0.03) continue;
      addMesh(coopGroup, vWireGeo, mats.wireMesh, wx, 2.61, 0.465, 0, 0, 0, false);
    }
    const hWireGeo = new THREE.CylinderGeometry(0.003, 0.003, 1.72, 6);
    for (let wy = 2.43; wy <= 2.80; wy += 0.072) {
      addMesh(coopGroup, hWireGeo, mats.wireMesh, 0, wy, 0.465, 0, 0, Math.PI / 2, false);
    }

    // Slanted overhanging corrugated metal roof (y ~ 2.96 front -> 2.85 back)
    const roofTilt = -0.105; // slopes down toward back (-Z)
    const roofGroup = new THREE.Group();
    roofGroup.position.set(0, 2.915, 0);
    roofGroup.rotation.x = roofTilt;

    // 3D sinusoidal corrugated roof geometry
    const roofW = 2.14;
    const roofD = 1.14;
    const roofGeo = new THREE.PlaneGeometry(roofW, roofD, 56, 6);
    const rPos = roofGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const rx = rPos.getX(i);
      const rz = rPos.getY(i); // PlaneGeometry is XY before rotation
      const wave = 0.015 * Math.sin((rx / roofW) * Math.PI * 26);
      rPos.setZ(i, wave);
    }
    roofGeo.computeVertexNormals();
    addMesh(roofGroup, roofGeo, mats.corrugatedRoof, 0, 0.025, 0, -Math.PI / 2, 0, 0);
    // Roof purlins underneath
    addMesh(roofGroup, new THREE.BoxGeometry(2.04, 0.032, 0.04), mats.woodTrim, 0, 0, -0.42);
    addMesh(roofGroup, new THREE.BoxGeometry(2.04, 0.032, 0.04), mats.woodTrim, 0, 0,  0.0);
    addMesh(roofGroup, new THREE.BoxGeometry(2.04, 0.032, 0.04), mats.woodTrim, 0, 0,  0.42);
    coopGroup.add(roofGroup);

    // Wooden perch bar + brackets inside coop
    addMesh(coopGroup, new THREE.BoxGeometry(0.04, 0.14, 0.04), mats.woodTrim, -0.62, 2.35, -0.16);
    addMesh(coopGroup, new THREE.BoxGeometry(0.04, 0.14, 0.04), mats.woodTrim,  0.18, 2.35, -0.16);
    addMesh(coopGroup, new THREE.CylinderGeometry(0.018, 0.018, 0.90, 14), mats.wood, -0.22, 2.42, -0.16, 0, 0, Math.PI / 2);

    // Red Feeder Trough + golden feed grain
    const feederGroup = new THREE.Group();
    feederGroup.position.set(0.48, 2.30, 0.18);
    addMesh(feederGroup, new THREE.BoxGeometry(0.46, 0.055, 0.14), mats.feederRed, 0, 0.028, 0);
    addMesh(feederGroup, new THREE.BoxGeometry(0.42, 0.025, 0.10), mats.feedGrain, 0, 0.048, 0);
    addMesh(feederGroup, new THREE.CylinderGeometry(0.008, 0.008, 0.46, 8), mats.steel, 0, 0.088, 0, 0, 0, Math.PI / 2);
    addMesh(feederGroup, new THREE.BoxGeometry(0.02, 0.06, 0.14), mats.feederRed, -0.22, 0.06, 0);
    addMesh(feederGroup, new THREE.BoxGeometry(0.02, 0.06, 0.14), mats.feederRed,  0.22, 0.06, 0);
    coopGroup.add(feederGroup);

    // Bell Poultry Waterer
    const watererGroup = new THREE.Group();
    watererGroup.position.set(-0.22, 2.295, 0.22);
    addMesh(watererGroup, new THREE.CylinderGeometry(0.11, 0.125, 0.036, 20), mats.feederRed, 0, 0.018, 0);
    addMesh(watererGroup, new THREE.CylinderGeometry(0.068, 0.075, 0.17, 20), mats.watererWhite, 0, 0.11, 0);
    addMesh(watererGroup, new THREE.CylinderGeometry(0.072, 0.072, 0.02, 20), mats.feederRed, 0, 0.195, 0);
    coopGroup.add(watererGroup);

    // 3 Detailed Multi-Part Animated Chickens
    const chickens = [];
    const chickenBodyGeo = new THREE.SphereGeometry(0.10, 20, 16);
    const chickenHeadGeo = new THREE.SphereGeometry(0.048, 16, 14);
    const chickenNeckGeo = new THREE.CylinderGeometry(0.032, 0.048, 0.075, 14);
    const chickenWingGeo = new THREE.SphereGeometry(0.072, 14, 12);
    const chickenCombGeo = new THREE.SphereGeometry(0.016, 10, 8);
    const chickenWattleGeo = new THREE.SphereGeometry(0.011, 8, 8);
    const chickenBeakGeo = new THREE.ConeGeometry(0.015, 0.042, 10);
    const chickenTailGeo = new THREE.ConeGeometry(0.026, 0.095, 8);
    const chickenLegGeo = new THREE.CylinderGeometry(0.007, 0.006, 0.085, 8);
    const chickenToeGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.035, 6);

    const chickenSpecs = [
      { x: 0.18, y: 2.38, z: 0.16, rotY: 0.25, bodyCol: 0xb45309, wingCol: 0x92400e, mode: 'peck' },
      { x: -0.58, y: 2.38, z: 0.08, rotY: -0.7, bodyCol: 0xfef3c7, wingCol: 0xfde68a, mode: 'strut' },
      { x: -0.25, y: 2.51, z: -0.16, rotY: 0.1, bodyCol: 0xd97706, wingCol: 0xb45309, mode: 'perch' }
    ];

    const combMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 });

    chickenSpecs.forEach((spec, idx) => {
      const featherMat = new THREE.MeshStandardMaterial({ color: spec.bodyCol, roughness: 0.72 });
      const wingMat = new THREE.MeshStandardMaterial({ color: spec.wingCol, roughness: 0.75 });

      const cg = new THREE.Group();
      cg.position.set(spec.x, spec.y, spec.z);
      cg.rotation.y = spec.rotY;

      // Upper body group (for pecking/bobbing)
      const upperGroup = new THREE.Group();
      cg.add(upperGroup);

      // Plump torso (facing +X)
      const body = addMesh(upperGroup, chickenBodyGeo, featherMat, 0, 0, 0);
      body.scale.set(1.25, 0.94, 0.86);

      // Folded wings
      const wingL = addMesh(upperGroup, chickenWingGeo, wingMat, -0.01, 0.01, 0.075, 0.15, -0.15, -0.2);
      wingL.scale.set(1.25, 0.72, 0.35);
      const wingR = addMesh(upperGroup, chickenWingGeo, wingMat, -0.01, 0.01, -0.075, -0.15, 0.15, -0.2);
      wingR.scale.set(1.25, 0.72, 0.35);

      // Fanned tail feathers
      for (let t = -1; t <= 1; t++) {
        addMesh(upperGroup, chickenTailGeo, wingMat, -0.12, 0.065, t * 0.022, t * 0.22, 0, 0.75 + Math.abs(t) * 0.1);
      }

      // Neck & head pivot
      const headPivot = new THREE.Group();
      headPivot.position.set(0.085, 0.045, 0);
      upperGroup.add(headPivot);

      addMesh(headPivot, chickenNeckGeo, featherMat, 0.012, 0.032, 0, 0, 0, -0.22);
      addMesh(headPivot, chickenHeadGeo, featherMat, 0.028, 0.082, 0);

      // Scalloped red comb (3 lobes)
      for (let c = 0; c < 3; c++) {
        addMesh(headPivot, chickenCombGeo, combMat, 0.012 + c * 0.016, 0.128 - c * 0.004, 0);
      }
      // Red wattle
      addMesh(headPivot, chickenWattleGeo, combMat, 0.060, 0.056, 0.008);
      addMesh(headPivot, chickenWattleGeo, combMat, 0.060, 0.056, -0.008);

      // Yellow beak
      addMesh(headPivot, chickenBeakGeo, beakMat, 0.086, 0.078, 0, 0, 0, -Math.PI / 2);

      // Eyes
      addMesh(headPivot, eyePupilGeo, eyePupilMat, 0.052, 0.092, 0.038);
      addMesh(headPivot, eyePupilGeo, eyePupilMat, 0.052, 0.092, -0.038);

      // Legs & 3-toed feet
      [-0.036, 0.036].forEach((lz) => {
        addMesh(cg, chickenLegGeo, beakMat, -0.005, -0.052, lz);
        [-0.28, 0, 0.28].forEach((toeYaw) => {
          addMesh(cg, chickenToeGeo, beakMat, 0.010, -0.092, lz + Math.sin(toeYaw) * 0.012, 0, toeYaw, Math.PI / 2);
        });
      });

      cg.userData = {
        upperGroup,
        headPivot,
        wingL,
        wingR,
        baseX: spec.x,
        baseY: spec.y,
        baseZ: spec.z,
        baseRotY: spec.rotY,
        mode: spec.mode,
        phase: idx * 2.1
      };
      coopGroup.add(cg);
      chickens.push(cg);
    });

    // Apply uniform scale to root group
    if (scale !== 1) {
      group.scale.setScalar(scale);
    }

    // Local THREE.Vector3 layer anchors (in group's local coordinate space)
    const layerAnchors = {
      fish: new THREE.Vector3(0, 0.44, 0),
      plant1: new THREE.Vector3(0, 1.18, 0),
      plant2: new THREE.Vector3(0, 1.88, 0),
      chicken: new THREE.Vector3(0, 2.55, 0),
      pipes: new THREE.Vector3(1.04, 1.32, 0.22)
    };

    // Pre-allocated temp vectors for zero-GC update loop
    const tmpPos = new THREE.Vector3();
    const tmpNext = new THREE.Vector3();
    const tmpTan = new THREE.Vector3();

    function evalFishCurve(u, t, out) {
      if (u.figure8) {
        out.set(
          Math.sin(t) * u.ampX,
          u.baseY + Math.sin(t * 2.1 + u.phase) * u.ampY,
          Math.sin(t * 2.0) * u.ampZ
        );
      } else {
        out.set(
          Math.cos(t) * u.ampX,
          u.baseY + Math.cos(t * 1.7 + u.phase) * u.ampY,
          Math.sin(t) * u.ampZ
        );
      }
      return out;
    }

    function update(timeSec) {
      const t = timeSec || 0;

      // 1. Animate 6 swimming fish along figure-8 / elliptical paths
      for (let i = 0; i < fishes.length; i++) {
        const fg = fishes[i];
        const u = fg.userData;
        const angle = t * u.speed + u.phase;

        evalFishCurve(u, angle, tmpPos);
        evalFishCurve(u, angle + 0.02, tmpNext);
        tmpTan.subVectors(tmpNext, tmpPos);

        fg.position.copy(tmpPos);
        fg.rotation.y = Math.atan2(-tmpTan.z, tmpTan.x);
        fg.rotation.z = Math.atan2(tmpTan.y, Math.hypot(tmpTan.x, tmpTan.z)) * 0.6;

        // Tail & pectoral fin flutter
        const wag = Math.sin(t * 10.5 + u.phase * 3.0);
        u.tailPivot.rotation.y = wag * 0.42;
        u.pecL.rotation.y = 0.2 + wag * 0.18;
        u.pecR.rotation.y = -0.2 - wag * 0.18;
      }

      // 2. Animate 14 rising translucent bubbles
      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        const u = b.userData;
        const life = (t * u.speed + u.phase) % 1;
        b.position.set(
          -0.70 + u.offsetX + Math.sin(t * u.wobbleFreq + i) * 0.016,
          0.20 + life * 0.50,
          0.16 + u.offsetZ + Math.cos(t * u.wobbleFreq + i) * 0.014
        );
        b.scale.setScalar(u.baseScale * (0.7 + life * 0.65));
      }

      // 3. Animate 12 glowing cyan water-flow droplets along pipe splines
      for (let i = 0; i < droplets.length; i++) {
        const d = droplets[i];
        const u = d.userData;
        const progress = (t * u.speed + u.offset) % 1;
        u.curve.getPointAt(progress, tmpPos);
        d.position.copy(tmpPos);
        const pulse = 0.85 + 0.25 * Math.sin(t * 6.0 + i);
        d.scale.setScalar(pulse);
      }

      // 4. Subtle water surface shimmer
      waterSurface.position.y = 0.71 + Math.sin(t * 2.2) * 0.0025;

      // 5. Animate 3 chickens gently bobbing & pecking
      for (let i = 0; i < chickens.length; i++) {
        const cg = chickens[i];
        const u = cg.userData;
        const ph = t + u.phase;

        if (u.mode === 'peck') {
          const peckWave = Math.max(0, Math.sin(ph * 2.4));
          const peckDip = Math.pow(peckWave, 3);
          u.upperGroup.rotation.z = -0.18 * peckDip;
          u.headPivot.rotation.z = -0.58 * peckDip;
          cg.rotation.y = u.baseRotY + Math.sin(ph * 0.8) * 0.12;
        } else if (u.mode === 'strut') {
          cg.position.x = u.baseX + Math.sin(ph * 0.7) * 0.11;
          cg.position.z = u.baseZ + Math.cos(ph * 0.7) * 0.05;
          cg.rotation.y = u.baseRotY + Math.sin(ph * 0.7) * 0.45;
          cg.position.y = u.baseY + Math.abs(Math.sin(ph * 3.2)) * 0.012;
          u.headPivot.position.x = 0.085 + Math.sin(ph * 3.2) * 0.012;
          u.headPivot.rotation.z = -0.15 * Math.max(0, Math.sin(ph * 1.3));
        } else {
          // Perching gentle bob & look-around
          u.upperGroup.position.y = Math.sin(ph * 2.1) * 0.008;
          u.headPivot.rotation.y = Math.sin(ph * 1.4) * 0.32;
          u.headPivot.rotation.z = Math.sin(ph * 2.1) * 0.08;
        }
        // Subtle wing flutter
        const flutter = Math.sin(ph * 3.5) * 0.04;
        u.wingL.rotation.x = 0.15 + flutter;
        u.wingR.rotation.x = -0.15 - flutter;
      }
    }

    // Initialize animated positions at t=0
    update(0);

    return {
      group,
      layerAnchors,
      update
    };
  }

  global.AstraKit = {
    build4LayerKit
  };
})(typeof window !== 'undefined' ? window : globalThis);
