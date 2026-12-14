/**
 * astra_textures_env.js
 * Standalone browser module for Three.js r128 (global THREE, no ES import/export).
 * Provides procedural PBR CanvasTextures and a golden-hour Thai neighborhood backyard environment.
 * Exposes: window.AstraEnv = { createPBRTextures, buildEnvironment }
 */
(function (global) {
  'use strict';

  // Deterministic PRNG (Mulberry32) so procedural textures and placement are reproducible
  function createRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeCanvas(size) {
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  }

  function configureTexture(canvas, repeatX, repeatY, isSRGB) {
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    tex.anisotropy = 8;
    if (isSRGB !== false) {
      if (typeof THREE.SRGBColorSpace !== 'undefined' && 'colorSpace' in tex) {
        tex.colorSpace = THREE.SRGBColorSpace;
      } else if (typeof THREE.sRGBEncoding !== 'undefined') {
        tex.encoding = THREE.sRGBEncoding;
      }
    }
    tex.needsUpdate = true;
    return tex;
  }

  function clampByte(v) {
    return v < 0 ? 0 : (v > 255 ? 255 : v | 0);
  }

  // ---------------------------------------------------------------------------
  // 1. Procedural PBR CanvasTextures
  // ---------------------------------------------------------------------------

  function buildWoodPlanksTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(101);

    // Base warm teak tone
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(0, 0, size, size);

    var plankCount = 8;
    var plankH = size / plankCount;

    for (var p = 0; p < plankCount; p++) {
      var y0 = p * plankH;
      var baseR = 132 + (rng() - 0.5) * 26;
      var baseG = 84 + (rng() - 0.5) * 18;
      var baseB = 42 + (rng() - 0.5) * 12;

      var grad = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
      grad.addColorStop(0, 'rgb(' + clampByte(baseR + 8) + ',' + clampByte(baseG + 6) + ',' + clampByte(baseB + 4) + ')');
      grad.addColorStop(0.5, 'rgb(' + clampByte(baseR) + ',' + clampByte(baseG) + ',' + clampByte(baseB) + ')');
      grad.addColorStop(1, 'rgb(' + clampByte(baseR - 10) + ',' + clampByte(baseG - 8) + ',' + clampByte(baseB - 5) + ')');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y0, size, plankH);

      // Fine teak wood grain lines
      for (var g = 0; g < 36; g++) {
        var gy = y0 + 2 + rng() * (plankH - 4);
        var alpha = 0.06 + rng() * 0.14;
        ctx.strokeStyle = rng() > 0.45
          ? 'rgba(58, 30, 10, ' + alpha.toFixed(3) + ')'
          : 'rgba(196, 142, 84, ' + (alpha * 0.7).toFixed(3) + ')';
        ctx.lineWidth = 0.7 + rng() * 1.6;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        var wave = (rng() - 0.5) * 6;
        ctx.bezierCurveTo(size * 0.33, gy + wave, size * 0.66, gy - wave, size, gy + (rng() - 0.5) * 3);
        ctx.stroke();
      }

      // Occasional subtle knot
      if (rng() > 0.55) {
        var kx = 40 + rng() * (size - 80);
        var ky = y0 + plankH * (0.3 + rng() * 0.4);
        ctx.fillStyle = 'rgba(52, 26, 8, 0.25)';
        ctx.beginPath();
        ctx.ellipse(kx, ky, 10 + rng() * 8, 3 + rng() * 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Plank horizontal seam
      ctx.fillStyle = 'rgba(34, 18, 6, 0.75)';
      ctx.fillRect(0, y0, size, 2.5);
      ctx.fillStyle = 'rgba(215, 165, 110, 0.22)';
      ctx.fillRect(0, y0 + 2.5, size, 1.2);

      // Staggered vertical end joint
      var jointX = ((p * 173 + 90) % (size - 60)) + 30;
      ctx.fillStyle = 'rgba(34, 18, 6, 0.65)';
      ctx.fillRect(jointX, y0, 2, plankH);
    }

    return configureTexture(canvas, 1, 1, true);
  }

  function buildCorrugatedMetalTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(202);

    var ridges = 16;
    var img = ctx.createImageData(size, size);
    var data = img.data;

    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var idx = (y * size + x) * 4;
        var phase = (x / size) * ridges * Math.PI * 2;
        var wave = Math.sin(phase);
        var ridgeHighlight = Math.pow(Math.max(0, wave), 2) * 38;
        var valleyShadow = Math.pow(Math.max(0, -wave), 1.5) * 46;
        var spangle = ((Math.sin(x * 0.37 + y * 0.29) + Math.cos(x * 0.71 - y * 0.53)) * 0.5) * 7;
        var streak = (rng() - 0.5) * 6;

        var base = 168 + ridgeHighlight - valleyShadow + spangle + streak;
        data[idx] = clampByte(base - 4);
        data[idx + 1] = clampByte(base);
        data[idx + 2] = clampByte(base + 8);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Subtle horizontal zinc sheet overlap seam + rivets
    ctx.fillStyle = 'rgba(60, 72, 82, 0.45)';
    ctx.fillRect(0, size * 0.5, size, 3);
    for (var r = 0; r < ridges; r++) {
      var rx = (r + 0.25) * (size / ridges);
      ctx.fillStyle = 'rgba(235, 244, 252, 0.7)';
      ctx.beginPath();
      ctx.arc(rx, size * 0.5 - 5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    return configureTexture(canvas, 2, 2, true);
  }

  function buildHouseStuccoTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(303);

    // Warm Thai cream plaster base
    ctx.fillStyle = '#f5ead6';
    ctx.fillRect(0, 0, size, size);

    var img = ctx.getImageData(0, 0, size, size);
    var data = img.data;
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var idx = (y * size + x) * 4;
        var blotch =
          Math.sin(x * 0.025) * Math.cos(y * 0.025) * 5 +
          Math.sin((x + y) * 0.06) * 3;
        var grit = (rng() - 0.5) * 14;
        data[idx] = clampByte(245 + blotch + grit);
        data[idx + 1] = clampByte(234 + blotch + grit * 0.95);
        data[idx + 2] = clampByte(212 + blotch * 0.8 + grit * 0.85);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Subtle trowel arcs
    ctx.strokeStyle = 'rgba(205, 185, 152, 0.16)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 48; i++) {
      var ax = rng() * size;
      var ay = rng() * size;
      ctx.beginPath();
      ctx.arc(ax, ay, 18 + rng() * 28, rng() * Math.PI, rng() * Math.PI + 1.4);
      ctx.stroke();
    }

    return configureTexture(canvas, 2, 2, true);
  }

  function buildRoofTilesTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(404);

    ctx.fillStyle = '#9e3e26';
    ctx.fillRect(0, 0, size, size);

    var rows = 8;
    var cols = 10;
    var tileH = size / rows;
    var tileW = size / cols;

    for (var r = 0; r < rows; r++) {
      var y = r * tileH;
      var offset = (r % 2) * (tileW * 0.5);
      for (var c = -1; c <= cols; c++) {
        var x = c * tileW + offset;
        var shade = (rng() - 0.5) * 24;
        var cr = clampByte(174 + shade);
        var cg = clampByte(72 + shade * 0.55);
        var cb = clampByte(44 + shade * 0.4);

        var grad = ctx.createLinearGradient(x, y, x + tileW, y + tileH);
        grad.addColorStop(0, 'rgb(' + clampByte(cr + 16) + ',' + clampByte(cg + 10) + ',' + clampByte(cb + 6) + ')');
        grad.addColorStop(0.6, 'rgb(' + cr + ',' + cg + ',' + cb + ')');
        grad.addColorStop(1, 'rgb(' + clampByte(cr - 26) + ',' + clampByte(cg - 16) + ',' + clampByte(cb - 10) + ')');

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, tileW, tileH);

        // Barrel tile highlight curve
        ctx.fillStyle = 'rgba(255, 200, 165, 0.14)';
        ctx.fillRect(x + tileW * 0.2, y + 2, tileW * 0.28, tileH - 6);

        // Side overlap line
        ctx.fillStyle = 'rgba(65, 20, 12, 0.45)';
        ctx.fillRect(x, y, 2, tileH);
      }

      // Horizontal lip shadow between tile courses
      ctx.fillStyle = 'rgba(55, 16, 10, 0.55)';
      ctx.fillRect(0, y + tileH - 4, size, 4);
      ctx.fillStyle = 'rgba(235, 145, 110, 0.2)';
      ctx.fillRect(0, y, size, 2);
    }

    return configureTexture(canvas, 3, 2, true);
  }

  function buildLushGrassTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(505);

    ctx.fillStyle = '#4e8c44';
    ctx.fillRect(0, 0, size, size);

    // Soft organic lawn patches
    for (var p = 0; p < 80; p++) {
      var px = rng() * size;
      var py = rng() * size;
      var pr = 25 + rng() * 65;
      var gShift = (rng() - 0.5) * 32;
      ctx.fillStyle = 'rgba(' + clampByte(72 + gShift * 0.5) + ',' + clampByte(138 + gShift) + ',' + clampByte(58 + gShift * 0.4) + ', 0.26)';
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp grass blade strokes
    for (var b = 0; b < 3200; b++) {
      var bx = rng() * size;
      var by = rng() * size;
      var len = 4 + rng() * 9;
      var lean = (rng() - 0.5) * 5;
      var tone = rng();
      if (tone < 0.35) {
        ctx.strokeStyle = 'rgba(42, 92, 36, 0.55)';
      } else if (tone < 0.78) {
        ctx.strokeStyle = 'rgba(98, 164, 72, 0.55)';
      } else {
        ctx.strokeStyle = 'rgba(154, 198, 92, 0.45)';
      }
      ctx.lineWidth = 1 + rng() * 1.1;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + lean, by - len);
      ctx.stroke();
    }

    return configureTexture(canvas, 16, 16, true);
  }

  function buildStonePathTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(606);

    // Warm sandy gravel bed
    ctx.fillStyle = '#c8bca6';
    ctx.fillRect(0, 0, size, size);

    // Fine gravel speckles
    for (var i = 0; i < 4500; i++) {
      var gx = rng() * size;
      var gy = rng() * size;
      var gr = 1 + rng() * 2.5;
      var v = 160 + (rng() - 0.5) * 70;
      ctx.fillStyle = 'rgb(' + clampByte(v + 12) + ',' + clampByte(v + 4) + ',' + clampByte(v - 12) + ')';
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm flat stepping stones
    var stones = [
      [110, 110, 72, 52, 0.18],
      [330, 125, 84, 58, -0.14],
      [215, 255, 86, 62, 0.08],
      [115, 395, 76, 56, -0.22],
      [365, 380, 80, 58, 0.15]
    ];
    for (var s = 0; s < stones.length; s++) {
      var st = stones[s];
      ctx.save();
      ctx.translate(st[0], st[1]);
      ctx.rotate(st[4]);

      ctx.fillStyle = 'rgba(70, 58, 45, 0.35)';
      ctx.beginPath();
      ctx.ellipse(3, 5, st[2], st[3], 0, 0, Math.PI * 2);
      ctx.fill();

      var sGrad = ctx.createRadialGradient(-10, -10, 6, 0, 0, st[2]);
      sGrad.addColorStop(0, '#ebe3d3');
      sGrad.addColorStop(0.7, '#d5cab6');
      sGrad.addColorStop(1, '#b5a894');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, st[2], st[3], 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(110, 96, 78, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    return configureTexture(canvas, 1, 4, true);
  }

  function buildWaterNormalTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(707);

    // Subtle blue-teal water base with gentle caustics
    var bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#1e88a8');
    bg.addColorStop(0.5, '#29a3be');
    bg.addColorStop(1, '#197b99');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Ripple caustic rings & wave ribbons
    for (var w = 0; w < 42; w++) {
      var wx = rng() * size;
      var wy = rng() * size;
      var rx = 24 + rng() * 52;
      var ry = 10 + rng() * 24;
      ctx.strokeStyle = 'rgba(180, 245, 255, ' + (0.12 + rng() * 0.18).toFixed(3) + ')';
      ctx.lineWidth = 1.5 + rng() * 2;
      ctx.beginPath();
      ctx.ellipse(wx, wy, rx, ry, rng() * 0.6, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (var c = 0; c < 18; c++) {
      var cy = (c / 18) * size;
      ctx.strokeStyle = 'rgba(215, 252, 255, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.bezierCurveTo(size * 0.25, cy + 12, size * 0.75, cy - 12, size, cy);
      ctx.stroke();
    }

    return configureTexture(canvas, 2, 2, true);
  }

  function buildBrushedSteelTexture() {
    var size = 512;
    var canvas = makeCanvas(size);
    var ctx = canvas.getContext('2d');
    var rng = createRng(808);

    var grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#cfd6de');
    grad.addColorStop(0.5, '#e2e8ef');
    grad.addColorStop(1, '#bcc5cf');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Fine directional brushed streaks
    for (var i = 0; i < 900; i++) {
      var y = rng() * size;
      var alpha = 0.04 + rng() * 0.1;
      ctx.strokeStyle = rng() > 0.5
        ? 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')'
        : 'rgba(95, 108, 122, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 0.8 + rng() * 1.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (rng() - 0.5) * 2);
      ctx.stroke();
    }

    return configureTexture(canvas, 1, 1, true);
  }

  function createPBRTextures() {
    return {
      woodPlanks: buildWoodPlanksTexture(),
      corrugatedMetal: buildCorrugatedMetalTexture(),
      houseStucco: buildHouseStuccoTexture(),
      roofTiles: buildRoofTilesTexture(),
      lushGrass: buildLushGrassTexture(),
      stonePath: buildStonePathTexture(),
      waterNormal: buildWaterNormalTexture(),
      brushedSteel: buildBrushedSteelTexture()
    };
  }

  // ---------------------------------------------------------------------------
  // 2. Environment Builder Helpers
  // ---------------------------------------------------------------------------

  function makeBox(w, h, d, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) {
      m.rotation.set(rx || 0, ry || 0, rz || 0);
    }
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function buildSkyAndSun(scene, sunPos) {
    var skyCanvas = document.createElement('canvas');
    skyCanvas.width = 32;
    skyCanvas.height = 512;
    var sctx = skyCanvas.getContext('2d');

    // Vertical golden-hour sunset-to-sky-blue gradient
    var grad = sctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#2b6cb0');   // Zenith deep sky blue
    grad.addColorStop(0.32, '#5fa8e6');  // Mid upper sky
    grad.addColorStop(0.5, '#a8d5f2');   // Soft daylight blue
    grad.addColorStop(0.62, '#f9dcb4');  // Warm golden-hour horizon band
    grad.addColorStop(0.72, '#f7be7c');  // Sunset peach-amber glow
    grad.addColorStop(1.0, '#c8d9c0');   // Lower ground bounce haze
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 32, 512);

    var skyTex = configureTexture(skyCanvas, 1, 1, true);
    skyTex.wrapS = THREE.ClampToEdgeWrapping;
    skyTex.wrapT = THREE.ClampToEdgeWrapping;

    var skyGeo = new THREE.SphereGeometry(140, 32, 24);
    var skyMat = new THREE.MeshBasicMaterial({
      map: skyTex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    var skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // Glowing sun disc + soft golden halo
    var sunGroup = new THREE.Group();
    var sunDir = sunPos.clone().normalize().multiplyScalar(118);
    sunGroup.position.copy(sunDir);
    sunGroup.lookAt(0, 0, 0);

    var discMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      fog: false,
      depthWrite: false
    });
    var sunDisc = new THREE.Mesh(new THREE.CircleGeometry(4.6, 32), discMat);
    sunGroup.add(sunDisc);

    // Radial halo texture
    var haloCanvas = makeCanvas(256);
    var hctx = haloCanvas.getContext('2d');
    var hGrad = hctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    hGrad.addColorStop(0, 'rgba(255, 242, 185, 0.85)');
    hGrad.addColorStop(0.35, 'rgba(255, 212, 130, 0.36)');
    hGrad.addColorStop(1, 'rgba(255, 195, 110, 0.0)');
    hctx.fillStyle = hGrad;
    hctx.fillRect(0, 0, 256, 256);

    var haloTex = configureTexture(haloCanvas, 1, 1, true);
    haloTex.wrapS = THREE.ClampToEdgeWrapping;
    haloTex.wrapT = THREE.ClampToEdgeWrapping;
    var haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    var haloPlane = new THREE.Mesh(new THREE.PlaneGeometry(28, 28), haloMat);
    haloPlane.position.z = -0.2;
    sunGroup.add(haloPlane);

    scene.add(sunGroup);
    return { skyDome: skyDome, sunGroup: sunGroup };
  }

  function buildFenceSegment(x1, z1, x2, z2, woodMat) {
    var group = new THREE.Group();
    var dx = x2 - x1;
    var dz = z2 - z1;
    var len = Math.sqrt(dx * dx + dz * dz);
    if (len < 0.2) return group;

    var angle = Math.atan2(dx, dz);
    group.position.set(x1, 0, z1);
    group.rotation.y = angle;

    var postSpacing = 2.4;
    var postCount = Math.max(2, Math.round(len / postSpacing) + 1);

    // Horizontal rails along local +Z
    group.add(makeBox(0.06, 0.08, len, woodMat, 0, 0.35, len * 0.5));
    group.add(makeBox(0.06, 0.08, len, woodMat, 0, 0.92, len * 0.5));

    // Vertical posts
    for (var i = 0; i < postCount; i++) {
      var pz = (i / (postCount - 1)) * len;
      group.add(makeBox(0.11, 1.25, 0.11, woodMat, 0, 0.625, pz));
      // Post cap
      group.add(makeBox(0.14, 0.04, 0.14, woodMat, 0, 1.27, pz));
    }

    // Pickets between posts
    var picketCount = Math.floor(len / 0.28);
    for (var p = 0; p < picketCount; p++) {
      var zp = (p + 0.5) * (len / picketCount);
      group.add(makeBox(0.03, 1.05, 0.14, woodMat, 0.04, 0.56, zp));
    }

    return group;
  }

  function buildThaiHouse(textures, options) {
    var g = new THREE.Group();
    var w = options.width || 6.4;
    var d = options.depth || 5.2;
    var h = options.height || 3.2;

    var stuccoMat = new THREE.MeshStandardMaterial({
      map: textures.houseStucco,
      roughness: 0.85,
      metalness: 0.02
    });
    var plinthMat = new THREE.MeshStandardMaterial({
      color: 0x8f8a82,
      roughness: 0.9
    });
    var roofMat = new THREE.MeshStandardMaterial({
      map: textures.roofTiles,
      roughness: 0.68,
      metalness: 0.05
    });
    var woodMat = new THREE.MeshStandardMaterial({
      map: textures.woodPlanks,
      roughness: 0.72,
      metalness: 0.04
    });
    var porchRoofMat = new THREE.MeshStandardMaterial({
      map: textures.corrugatedMetal,
      roughness: 0.42,
      metalness: 0.55
    });
    var steelMat = new THREE.MeshStandardMaterial({
      map: textures.brushedSteel,
      roughness: 0.35,
      metalness: 0.65
    });
    var glassMat = new THREE.MeshStandardMaterial({
      color: 0xffe4a8,
      emissive: 0xffb84d,
      emissiveIntensity: 0.52,
      roughness: 0.2,
      metalness: 0.1
    });

    // Raised concrete plinth + porch slab
    g.add(makeBox(w + 0.5, 0.36, d + 0.5, plinthMat, 0, 0.18, 0));
    g.add(makeBox(w + 0.5, 0.3, 2.1, plinthMat, 0, 0.15, d * 0.5 + 1.15));

    // Porch entry steps
    g.add(makeBox(1.8, 0.16, 0.45, plinthMat, 0, 0.08, d * 0.5 + 2.35));

    // Main stucco walls
    g.add(makeBox(w, h, d, stuccoMat, 0, 0.36 + h * 0.5, 0));

    // Subtle dark trim band around base
    g.add(makeBox(w + 0.06, 0.16, d + 0.06, plinthMat, 0, 0.44, 0));

    // Pitched overhanging Thai terracotta roof (2 sloped planes + ridge beam)
    var roofPeakY = 0.36 + h + 1.55;
    var eaveDrop = 1.65;
    var halfSpan = d * 0.5 + 0.85;
    var slopeLen = Math.sqrt(halfSpan * halfSpan + eaveDrop * eaveDrop);
    var slopeAngle = Math.atan2(eaveDrop, halfSpan);
    var roofWidth = w + 1.5;

    var frontSlope = makeBox(roofWidth, 0.12, slopeLen, roofMat,
      0, roofPeakY - eaveDrop * 0.5, halfSpan * 0.5,
      slopeAngle, 0, 0);
    var backSlope = makeBox(roofWidth, 0.12, slopeLen, roofMat,
      0, roofPeakY - eaveDrop * 0.5, -halfSpan * 0.5,
      -slopeAngle, 0, 0);
    g.add(frontSlope);
    g.add(backSlope);

    // Gable end triangular fills (approximated cleanly with stepped/rotated stucco prism via Extrude or CylinderGeometry(3-sided))
    var gableShape = new THREE.Shape();
    gableShape.moveTo(-d * 0.5, 0);
    gableShape.lineTo(d * 0.5, 0);
    gableShape.lineTo(0, eaveDrop - 0.1);
    gableShape.closePath();
    var gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: w - 0.04, bevelEnabled: false });
    gableGeo.rotateY(Math.PI * 0.5);
    var gableMesh = new THREE.Mesh(gableGeo, stuccoMat);
    gableMesh.position.set(-(w - 0.04) * 0.5, 0.36 + h - 0.02, 0);
    gableMesh.castShadow = true;
    gableMesh.receiveShadow = true;
    g.add(gableMesh);

    // Ridge beam & bargeboards
    g.add(makeBox(roofWidth + 0.18, 0.18, 0.18, woodMat, 0, roofPeakY + 0.04, 0));
    g.add(makeBox(roofWidth + 0.12, 0.1, 0.1, woodMat, 0, roofPeakY - eaveDrop + 0.02, halfSpan));
    g.add(makeBox(roofWidth + 0.12, 0.1, 0.1, woodMat, 0, roofPeakY - eaveDrop + 0.02, -halfSpan));

    // Front porch overhang (corrugated metal awning) & teak porch columns
    var porchZ = d * 0.5 + 1.95;
    g.add(makeBox(w + 0.5, 0.06, 2.2, porchRoofMat, 0, 0.36 + h - 0.35, d * 0.5 + 1.05, 0.18, 0, 0));

    var colPositions = [-w * 0.44, -w * 0.15, w * 0.15, w * 0.44];
    for (var c = 0; c < colPositions.length; c++) {
      g.add(makeBox(0.16, h - 0.55, 0.16, woodMat, colPositions[c], 0.3 + (h - 0.55) * 0.5, porchZ));
      g.add(makeBox(0.24, 0.18, 0.24, plinthMat, colPositions[c], 0.39, porchZ));
    }

    // Porch wooden railing on left and right sides
    g.add(makeBox(w * 0.28, 0.07, 0.08, woodMat, -w * 0.3, 1.08, porchZ));
    g.add(makeBox(w * 0.28, 0.07, 0.08, woodMat, w * 0.3, 1.08, porchZ));
    for (var b = 0; b < 5; b++) {
      var bxL = -w * 0.41 + b * (w * 0.055);
      var bxR = w * 0.19 + b * (w * 0.055);
      g.add(makeBox(0.05, 0.72, 0.05, woodMat, bxL, 0.72, porchZ));
      g.add(makeBox(0.05, 0.72, 0.05, woodMat, bxR, 0.72, porchZ));
    }

    // Front teak door + warm glowing windows with wooden frames
    g.add(makeBox(1.15, 2.25, 0.09, woodMat, 0, 0.36 + 1.125, d * 0.5 + 0.03));
    g.add(makeBox(0.75, 0.7, 0.11, glassMat, 0, 0.36 + 1.55, d * 0.5 + 0.04));

    function addWindow(wx, wy, wz, rotY) {
      var wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY || 0;
      wg.add(makeBox(1.25, 1.25, 0.1, woodMat, 0, 0, 0));
      wg.add(makeBox(1.02, 1.02, 0.12, glassMat, 0, 0, 0.01));
      // Cross muntins
      wg.add(makeBox(0.05, 1.04, 0.14, woodMat, 0, 0, 0.02));
      wg.add(makeBox(1.04, 0.05, 0.14, woodMat, 0, 0, 0.02));
      // Window sill
      wg.add(makeBox(1.38, 0.08, 0.18, woodMat, 0, -0.65, 0.04));
      g.add(wg);
    }

    addWindow(-w * 0.28, 0.36 + 1.65, d * 0.5 + 0.02, 0);
    addWindow(w * 0.28, 0.36 + 1.65, d * 0.5 + 0.02, 0);
    addWindow(-w * 0.26, 0.36 + 1.65, -d * 0.5 - 0.02, Math.PI);
    addWindow(w * 0.26, 0.36 + 1.65, -d * 0.5 - 0.02, Math.PI);
    addWindow(w * 0.5 + 0.02, 0.36 + 1.65, 0, Math.PI * 0.5);
    addWindow(-w * 0.5 - 0.02, 0.36 + 1.65, 0, -Math.PI * 0.5);

    // Outdoor AC condenser unit on side wall
    var acGroup = new THREE.Group();
    acGroup.position.set(w * 0.5 + 0.22, 0.36 + 1.9, -d * 0.24);
    acGroup.add(makeBox(0.36, 0.56, 0.78, steelMat, 0, 0, 0));
    var fanDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.04, 18),
      new THREE.MeshStandardMaterial({ color: 0x2d3748, roughness: 0.7 })
    );
    fanDisc.rotation.z = Math.PI * 0.5;
    fanDisc.position.set(0.18, 0, -0.12);
    acGroup.add(fanDisc);
    // Wall brackets
    acGroup.add(makeBox(0.42, 0.05, 0.05, steelMat, -0.04, -0.3, -0.25));
    acGroup.add(makeBox(0.42, 0.05, 0.05, steelMat, -0.04, -0.3, 0.25));
    g.add(acGroup);

    // Warm porch lantern
    var lanternGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffe49e })
    );
    lanternGlow.position.set(0.85, 0.36 + 2.35, d * 0.5 + 0.22);
    g.add(lanternGlow);

    g.position.set(options.x || 0, 0, options.z || 0);
    g.rotation.y = options.rotY || 0;
    return g;
  }

  function buildTropicalTree(x, z, scale, seed, woodMat) {
    var rng = createRng(seed);
    var tree = new THREE.Group();
    tree.position.set(x, 0, z);

    var trunkH = (2.8 + rng() * 1.3) * scale;
    var rBottom = 0.24 * scale;
    var rTop = 0.1 * scale;

    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBottom, trunkH, 10),
      woodMat
    );
    trunk.position.y = trunkH * 0.5;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    // Secondary branch forks
    var branchMat = woodMat;
    for (var b = 0; b < 3; b++) {
      var ang = (b / 3) * Math.PI * 2 + rng() * 0.6;
      var brLen = 1.15 * scale;
      var br = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05 * scale, 0.09 * scale, brLen, 8),
        branchMat
      );
      br.position.set(Math.cos(ang) * 0.35 * scale, trunkH * 0.82, Math.sin(ang) * 0.35 * scale);
      br.rotation.z = -Math.cos(ang) * 0.55;
      br.rotation.x = Math.sin(ang) * 0.55;
      br.castShadow = true;
      tree.add(br);
    }

    // Multi-tier lush foliage canopy clusters
    var leafColors = [0x2d6a32, 0x3b823e, 0x4e9b47, 0x62af52];
    var tierSpecs = [
      { y: trunkH * 0.88, r: 1.45 * scale, ox: 0.45 * scale, oz: 0.25 * scale, c: 0 },
      { y: trunkH * 0.92, r: 1.35 * scale, ox: -0.5 * scale, oz: 0.3 * scale, c: 1 },
      { y: trunkH * 0.96, r: 1.3 * scale, ox: 0.05 * scale, oz: -0.5 * scale, c: 2 },
      { y: trunkH * 1.18, r: 1.2 * scale, ox: 0, oz: 0, c: 3 },
      { y: trunkH * 1.36, r: 0.85 * scale, ox: 0.1 * scale, oz: -0.05 * scale, c: 2 }
    ];

    for (var t = 0; t < tierSpecs.length; t++) {
      var sp = tierSpecs[t];
      var lMat = new THREE.MeshStandardMaterial({
        color: leafColors[sp.c],
        roughness: 0.82,
        metalness: 0.02
      });
      var cluster = new THREE.Mesh(new THREE.DodecahedronGeometry(sp.r, 1), lMat);
      cluster.position.set(sp.ox, sp.y, sp.oz);
      cluster.scale.set(1.08, 0.78, 1.05);
      cluster.rotation.set(rng() * 0.5, rng() * Math.PI, rng() * 0.5);
      cluster.castShadow = true;
      cluster.receiveShadow = true;
      tree.add(cluster);
    }

    return tree;
  }

  function buildGardenBush(x, z, scale, seed) {
    var rng = createRng(seed);
    var bush = new THREE.Group();
    bush.position.set(x, 0, z);
    var colors = [0x357a38, 0x4a9443, 0x65ad4f];
    var count = 3 + Math.floor(rng() * 2);

    for (var i = 0; i < count; i++) {
      var r = (0.35 + rng() * 0.22) * scale;
      var mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        roughness: 0.88
      });
      var puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
      puff.position.set((rng() - 0.5) * 0.5 * scale, r * 0.65, (rng() - 0.5) * 0.5 * scale);
      puff.scale.y = 0.78;
      puff.castShadow = true;
      puff.receiveShadow = true;
      bush.add(puff);
    }
    return bush;
  }

  // ---------------------------------------------------------------------------
  // 3. Main Environment Entry Point
  // ---------------------------------------------------------------------------

  function buildEnvironment(scene, textures) {
    var tex = textures || createPBRTextures();
    var envGroup = new THREE.Group();
    envGroup.name = 'AstraEnvironment';

    // Golden-hour atmosphere: background + gentle FogExp2
    scene.background = new THREE.Color(0xdceef8);
    scene.fog = new THREE.FogExp2(0xdceef8, 0.012);

    // 1. Warm golden-hour sunlit lighting rig
    var hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x3b5e3a, 0.85);
    hemiLight.position.set(0, 30, 0);
    scene.add(hemiLight);

    var sunLight = new THREE.DirectionalLight(0xffe7c2, 1.35);
    sunLight.position.set(22, 18, 16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 95;
    sunLight.shadow.camera.left = -28;
    sunLight.shadow.camera.right = 28;
    sunLight.shadow.camera.top = 28;
    sunLight.shadow.camera.bottom = -28;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    // Cool sky fill light from opposite direction
    var fillLight = new THREE.DirectionalLight(0xaad4f5, 0.36);
    fillLight.position.set(-18, 14, -14);
    scene.add(fillLight);

    // 2. Sky dome + glowing golden-hour sun disc
    var skyRig = buildSkyAndSun(scene, sunLight.position);

    // 3. Lush 80x80 backyard ground plane receiving shadows
    var grassMat = new THREE.MeshStandardMaterial({
      map: tex.lushGrass,
      roughness: 0.92,
      metalness: 0.02
    });
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), grassMat);
    ground.rotation.x = -Math.PI * 0.5;
    ground.position.y = 0;
    ground.receiveShadow = true;
    envGroup.add(ground);

    // Stone stepping path leading to the hero backyard kit (clear center at 0,0,0)
    var pathMat = new THREE.MeshStandardMaterial({
      map: tex.stonePath,
      roughness: 0.88,
      metalness: 0.03
    });

    // Gravel base strip + individual raised warm stepping stones
    var mainPathStrip = makeBox(1.85, 0.04, 10.5, pathMat, 0, 0.02, 7.6);
    mainPathStrip.castShadow = false;
    envGroup.add(mainPathStrip);

    // Subtle stone pad border under/around hero kit
    var heroPadMat = new THREE.MeshStandardMaterial({
      map: tex.stonePath,
      color: 0xe8dfd0,
      roughness: 0.9
    });
    var heroApron = makeBox(4.8, 0.03, 3.6, heroPadMat, 0, 0.015, 0);
    heroApron.castShadow = false;
    envGroup.add(heroApron);

    var stoneMat = new THREE.MeshStandardMaterial({
      color: 0xd8cebc,
      roughness: 0.85
    });
    for (var s = 0; s < 11; s++) {
      var sz = 2.4 + s * 0.95;
      var sx = Math.sin(s * 0.65) * 0.28;
      var slab = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.06, 12), stoneMat);
      slab.scale.set(1.15, 1, 0.82);
      slab.position.set(sx, 0.045, sz);
      slab.rotation.y = (s % 2 === 0 ? 0.12 : -0.14);
      slab.receiveShadow = true;
      slab.castShadow = true;
      envGroup.add(slab);
    }

    // 4. Wooden perimeter fences around the hero yard & neighboring yards
    var woodMat = new THREE.MeshStandardMaterial({
      map: tex.woodPlanks,
      roughness: 0.78,
      metalness: 0.04
    });

    // Hero yard fence (x: -8.5..8.5, z: -7.5..7.5) with front gate opening around x in [-1.4, 1.4]
    envGroup.add(buildFenceSegment(-8.5, -7.5, 8.5, -7.5, woodMat));   // Back fence
    envGroup.add(buildFenceSegment(-8.5, -7.5, -8.5, 7.5, woodMat));   // Left fence
    envGroup.add(buildFenceSegment(8.5, -7.5, 8.5, 7.5, woodMat));     // Right fence
    envGroup.add(buildFenceSegment(-8.5, 7.5, -1.4, 7.5, woodMat));    // Front-left fence
    envGroup.add(buildFenceSegment(1.4, 7.5, 8.5, 7.5, woodMat));      // Front-right fence

    // Neighboring yard dividing fences extending outward
    envGroup.add(buildFenceSegment(-8.5, -7.5, -22, -7.5, woodMat));
    envGroup.add(buildFenceSegment(8.5, -7.5, 22, -7.5, woodMat));
    envGroup.add(buildFenceSegment(-8.5, 7.5, -22, 7.5, woodMat));
    envGroup.add(buildFenceSegment(8.5, 7.5, 22, 7.5, woodMat));

    // 5. Three detailed Thai-style neighborhood houses around the backyards
    envGroup.add(buildThaiHouse(tex, {
      x: -14.5,
      z: -1.5,
      rotY: Math.PI * 0.42,
      width: 6.8,
      depth: 5.2,
      height: 3.3
    }));

    envGroup.add(buildThaiHouse(tex, {
      x: 0.5,
      z: -15.0,
      rotY: 0.06,
      width: 7.4,
      depth: 5.4,
      height: 3.4
    }));

    envGroup.add(buildThaiHouse(tex, {
      x: 15.0,
      z: -1.0,
      rotY: -Math.PI * 0.44,
      width: 6.6,
      depth: 5.0,
      height: 3.2
    }));

    // 6. Multi-tier procedural tropical trees & garden bushes
    var barkMat = new THREE.MeshStandardMaterial({
      color: 0x5c4028,
      roughness: 0.92
    });
    var treePlacements = [
      [-10.8, -11.5, 1.25, 11],
      [11.2, -12.0, 1.32, 22],
      [-18.5, -12.5, 1.45, 33],
      [18.8, -11.0, 1.38, 44],
      [-11.8, 10.5, 1.18, 55],
      [11.6, 10.2, 1.22, 66],
      [-7.2, -6.2, 0.92, 77],
      [7.1, -6.0, 0.95, 88],
      [0.2, -23.5, 1.5, 99],
      [-21.0, 5.5, 1.35, 110],
      [21.5, 6.2, 1.3, 121]
    ];
    for (var t = 0; t < treePlacements.length; t++) {
      var tp = treePlacements[t];
      envGroup.add(buildTropicalTree(tp[0], tp[1], tp[2], tp[3], barkMat));
    }

    var bushPlacements = [
      [-6.8, 6.8, 1.0, 201],
      [-2.2, 6.9, 0.85, 202],
      [2.2, 6.9, 0.88, 203],
      [6.6, 6.7, 1.05, 204],
      [-7.8, 0.8, 0.95, 205],
      [7.8, -1.2, 1.0, 206],
      [-4.6, -6.7, 0.92, 207],
      [4.8, -6.6, 0.96, 208],
      [-1.5, 4.2, 0.65, 209],
      [1.6, 5.4, 0.68, 210],
      [-10.2, 3.2, 1.1, 211],
      [10.4, 3.6, 1.15, 212]
    ];
    for (var b = 0; b < bushPlacements.length; b++) {
      var bp = bushPlacements[b];
      envGroup.add(buildGardenBush(bp[0], bp[1], bp[2], bp[3]));
    }

    scene.add(envGroup);

    return {
      group: envGroup,
      sunLight: sunLight,
      hemiLight: hemiLight,
      fillLight: fillLight,
      skyDome: skyRig.skyDome,
      sunDisc: skyRig.sunGroup,
      textures: tex
    };
  }

  global.AstraEnv = {
    createPBRTextures: createPBRTextures,
    buildEnvironment: buildEnvironment
  };
})(typeof window !== 'undefined' ? window : globalThis);
