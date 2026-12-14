/* High-Detail 3D Architectural & Agricultural Props for DRA MODE Backyard Kit */
(function () {
  window.addAstraExtraDetails = function (scene) {
    var root = new THREE.Group();
    root.name = 'astraExtraDetails';

    function makeShadow(m, cast, recv) {
      m.castShadow = cast !== false;
      m.receiveShadow = recv !== false;
      return m;
    }

    var matAlum = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.72, roughness: 0.28 });
    var matDarkMetal = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.35 });
    var matSolarCell = new THREE.MeshStandardMaterial({ color: 0x0f2b5b, metalness: 0.45, roughness: 0.14 });
    var matPvc = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.05 });
    var matValveRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.1 });
    var matWood = new THREE.MeshStandardMaterial({ color: 0x9a653a, roughness: 0.78 });
    var matBasket = new THREE.MeshStandardMaterial({ color: 0xc2955d, roughness: 0.88 });
    var matLeaf = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
    var matLeafDark = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 });
    var matTomato = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.05 });
    var matEggWhite = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.42 });
    var matEggBrown = new THREE.MeshStandardMaterial({ color: 0xd69e6a, roughness: 0.48 });
    var matWaterCan = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.35, roughness: 0.35 });
    var matBrass = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.25 });

    // 1. ROOFTOP SOLAR PANEL ARRAY + SMART IOT CONTROLLER BOX (Hero Kit at 0,0,0)
    var solarGroup = new THREE.Group();
    solarGroup.position.set(0, 3.22, -0.04);
    solarGroup.rotation.x = 0.22;
    solarGroup.add(makeShadow(new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.045, 0.92), matAlum)));
    for (var sr = 0; sr < 2; sr++) {
      for (var sc = 0; sc < 4; sc++) {
        var cell = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.012, 0.40), matSolarCell);
        cell.position.set(-0.63 + sc * 0.42, 0.025, -0.21 + sr * 0.42);
        solarGroup.add(cell);
      }
    }
    [-0.65, 0.65].forEach(function (sx) {
      var strut = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), matDarkMetal));
      strut.position.set(sx, -0.11, -0.28);
      solarGroup.add(strut);
    });
    root.add(solarGroup);

    // Power conduit down right rear post -> Smart IoT Controller Box + Battery
    var conduitCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.85, 3.12, -0.45),
      new THREE.Vector3(1.10, 2.95, -0.48),
      new THREE.Vector3(1.12, 2.10, -0.48),
      new THREE.Vector3(1.12, 1.56, -0.35)
    ]);
    root.add(makeShadow(new THREE.Mesh(new THREE.TubeGeometry(conduitCurve, 20, 0.016, 8, false), matDarkMetal)));

    var ctrlBox = new THREE.Group();
    ctrlBox.position.set(1.14, 1.42, -0.34);
    ctrlBox.add(makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.24), matAlum)));
    var lcd = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.7, roughness: 0.2 })
    );
    lcd.rotation.y = Math.PI / 2;
    lcd.position.set(0.072, 0.06, 0);
    ctrlBox.add(lcd);
    [0x22c55e, 0x38bdf8, 0xfbbf24].forEach(function (hex, i) {
      var led = new THREE.Mesh(
        new THREE.SphereGeometry(0.011, 8, 8),
        new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.4 })
      );
      led.position.set(0.074, -0.05, -0.055 + i * 0.055);
      ctrlBox.add(led);
    });
    var battery = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.22), matDarkMetal));
    battery.position.set(0, -0.30, 0);
    ctrlBox.add(battery);
    root.add(ctrlBox);

    // 2. AQUAPONICS PVC MANIFOLD, BALL VALVES, BIO-FILTER & ANIMATED AIR BUBBLES
    var plumb = new THREE.Group();
    plumb.position.set(-1.12, 0, 0);
    var mainPipe = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.05, 12), matPvc));
    mainPipe.position.set(0, 1.10, -0.18);
    plumb.add(mainPipe);
    [0.52, 1.18, 1.82].forEach(function (vy) {
      var collar = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.07, 10), matDarkMetal));
      collar.position.set(0, vy, -0.18);
      plumb.add(collar);
      var handle = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.11), matValveRed));
      handle.position.set(-0.04, vy, -0.13);
      plumb.add(handle);
    });
    var bioDrum = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.56, 18), new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42 })));
    bioDrum.position.set(-0.18, 0.28, 0.18);
    plumb.add(bioDrum);
    var bioLid = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.05, 18), matDarkMetal));
    bioLid.position.set(-0.18, 0.57, 0.18);
    plumb.add(bioLid);
    root.add(plumb);

    var bubbles = [];
    var bubbleMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.62, roughness: 0.08, metalness: 0.1 });
    for (var b = 0; b < 16; b++) {
      var bm = new THREE.Mesh(new THREE.SphereGeometry(0.015 + (b % 3) * 0.006, 8, 8), bubbleMat);
      var bx = -0.68 + ((b * 0.37) % 1.36);
      var bz = -0.22 + ((b * 0.29) % 0.44);
      bm.position.set(bx, 0.15 + (b / 16) * 0.52, bz);
      bm.userData = { baseX: bx, baseZ: bz, phase: b * 0.7, speed: 0.22 + (b % 4) * 0.05 };
      root.add(bm);
      bubbles.push(bm);
    }

    // 3. UNDER-SHELF LED GROW-LIGHT STRIPS + CHERRY TOMATO CLUSTERS
    var growLightMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfda4af, emissiveIntensity: 0.95, roughness: 0.2 });
    [1.43, 2.08].forEach(function (ly) {
      var bar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.025, 0.07), matAlum);
      bar.position.set(0, ly, 0);
      root.add(bar);
      var strip = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.012, 0.045), growLightMat);
      strip.position.set(0, ly - 0.015, 0);
      root.add(strip);
    });
    for (var tv = 0; tv < 6; tv++) {
      var tx = -0.75 + tv * 0.30;
      var ty = (tv % 2 === 0) ? 1.12 : 1.77;
      var tuft = makeShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), tv % 2 === 0 ? matLeaf : matLeafDark));
      tuft.position.set(tx, ty + 0.08, 0.26);
      root.add(tuft);
      for (var k = 0; k < 3; k++) {
        var tom = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matTomato);
        tom.position.set(tx + (k - 1) * 0.035, ty + 0.05 + (k % 2) * 0.04, 0.33);
        root.add(tom);
      }
    }

    // 4. COOP EGG HATCH DOOR + SPINNING SOLAR EXHAUST FAN
    var hatch = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.38), matWood));
    hatch.position.set(1.05, 2.48, 0.14);
    root.add(hatch);
    var knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matBrass);
    knob.position.set(1.08, 2.48, 0.26);
    root.add(knob);

    var fanGroup = new THREE.Group();
    fanGroup.position.set(0, 2.86, 0.56);
    fanGroup.add(makeShadow(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 18), matDarkMetal)));
    var fanBlades = new THREE.Group();
    for (var fb = 0; fb < 4; fb++) {
      var blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.17, 0.008), matAlum);
      blade.rotation.z = (fb * Math.PI) / 4;
      fanBlades.add(blade);
    }
    fanGroup.add(fanBlades);
    root.add(fanGroup);

    // 5. COMMUNITY HARVEST BOOTH DETAILS (centered at 4.5, 0, 4.0)
    var booth = new THREE.Group();
    booth.position.set(4.5, 0, 4.0);

    // Warm Edison String Lights along front & side roof eaves
    var bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.5, roughness: 0.15 });
    var bulbs = [];
    for (var li = 0; li < 9; li++) {
      var lx = -0.92 + li * 0.23;
      var sag = Math.sin((li / 8) * Math.PI) * 0.08;
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), bulbMat);
      bulb.position.set(lx, 2.04 - sag, 0.84);
      bulb.userData = { baseY: 2.04 - sag, idx: li };
      booth.add(bulb);
      bulbs.push(bulb);
    }

    // Woven harvest baskets + digital scale on table (y=0.78)
    function addBasket(bx, bz, fillType) {
      var bg = new THREE.Group();
      bg.position.set(bx, 0.85, bz);
      bg.add(makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.14, 14), matBasket)));
      for (var p = 0; p < 6; p++) {
        var ang = (p / 6) * Math.PI * 2;
        var item = fillType === 'tomato'
          ? new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), matTomato)
          : (fillType === 'egg'
            ? new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), p % 2 === 0 ? matEggBrown : matEggWhite)
            : new THREE.Mesh(new THREE.DodecahedronGeometry(0.06, 0), p % 2 === 0 ? matLeaf : matLeafDark));
        item.position.set(Math.cos(ang) * 0.075, 0.075 + (p % 2) * 0.02, Math.sin(ang) * 0.075);
        bg.add(item);
      }
      booth.add(bg);
    }
    addBasket(-0.52, -0.10, 'greens');
    addBasket(-0.10, 0.12, 'tomato');
    addBasket(0.45, -0.14, 'egg');

    // Digital kitchen scale
    var scaleBase = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.24), matAlum));
    scaleBase.position.set(0.55, 0.80, 0.20);
    booth.add(scaleBase);
    var scaleScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.12, 0.045),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.6 })
    );
    scaleScreen.rotation.x = -Math.PI / 2;
    scaleScreen.position.set(0.55, 0.822, 0.27);
    booth.add(scaleScreen);

    // Stacked wooden crates beside booth
    [0.16, 0.49].forEach(function (cy, idx) {
      var crate = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.34), matWood));
      crate.position.set(-1.28, cy, 0.28);
      crate.rotation.y = idx === 1 ? 0.16 : 0.02;
      booth.add(crate);
    });

    // Watering can at right side of booth
    var can = new THREE.Group();
    can.position.set(1.18, 0, 0.42);
    can.add(makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.24, 14), matWaterCan))).position.y = 0.12;
    var spout = makeShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.26, 8), matWaterCan));
    spout.position.set(0.14, 0.18, 0);
    spout.rotation.z = -0.85;
    can.add(spout);
    var rose = makeShadow(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.05, 10), matBrass));
    rose.position.set(0.25, 0.26, 0);
    rose.rotation.z = -0.85;
    can.add(rose);
    booth.add(can);

    // Chalkboard A-frame stand ('สดจากสวนหลังบ้าน')
    var boardCanvas = document.createElement('canvas');
    boardCanvas.width = 256;
    boardCanvas.height = 320;
    var bctx = boardCanvas.getContext('2d');
    bctx.fillStyle = '#1e293b';
    bctx.fillRect(0, 0, 256, 320);
    bctx.strokeStyle = '#d69e6a';
    bctx.lineWidth = 14;
    bctx.strokeRect(7, 7, 242, 306);
    bctx.fillStyle = '#fde047';
    bctx.font = 'bold 26px sans-serif';
    bctx.textAlign = 'center';
    bctx.fillText('สดจากสวนหลังบ้าน', 128, 95);
    bctx.fillStyle = '#ecfdf5';
    bctx.font = 'bold 22px sans-serif';
    bctx.fillText('เก็บกินเองได้', 128, 155);
    bctx.fillText('แบ่งขายก็ได้', 128, 200);
    bctx.fillStyle = '#34d399';
    bctx.font = 'bold 20px sans-serif';
    bctx.fillText('100% ปลอดสารพิษ', 128, 255);
    var boardTex = new THREE.CanvasTexture(boardCanvas);
    boardTex.encoding = THREE.sRGBEncoding;

    var aFrame = new THREE.Group();
    aFrame.position.set(-1.18, 0.42, 1.12);
    aFrame.rotation.y = 0.35;
    var frontPanel = makeShadow(new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.68, 0.03),
      [matWood, matWood, matWood, matWood, new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.75 }), matWood]
    ));
    frontPanel.rotation.x = -0.18;
    aFrame.add(frontPanel);
    var backPanel = makeShadow(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.03), matWood));
    backPanel.position.set(0, 0, -0.22);
    backPanel.rotation.x = 0.18;
    aFrame.add(backPanel);
    booth.add(aFrame);

    root.add(booth);
    scene.add(root);

    return {
      group: root,
      update: function (t) {
        fanBlades.rotation.z = t * 5.2;
        for (var i = 0; i < bubbles.length; i++) {
          var bm = bubbles[i];
          var d = bm.userData;
          var h = 0.14 + ((t * d.speed + d.phase * 0.25) % 0.54);
          bm.position.y = h;
          bm.position.x = d.baseX + Math.sin(t * 2.5 + d.phase) * 0.015;
        }
        for (var j = 0; j < bulbs.length; j++) {
          var bl = bulbs[j];
          bl.position.y = bl.userData.baseY + Math.sin(t * 2.2 + bl.userData.idx) * 0.004;
        }
      }
    };
  };
})();
