/* NR-A1 — six independently staged parts, assembled along the local Z axis. */
window.nrAccelerator = function nrAccelerator(T) {
  'use strict';

  const tau = 2 * Math.PI, {sin, cos} = Math;
  const parts = ['Backplate', 'Board', 'Package', 'Heat exchanger', 'Impeller', 'Shroud'].map((name, i) => {
    const part = new T.Group();
    part.name = name;
    part.position.z = [-.57, -.4, -.22, .02, .335, .525][i];
    return part;
  });
  const [back, pcb, chip, cooler, fan, shell] = parts;
  const rotor = new T.Group();
  const axis = -.145;
  rotor.position.x = axis;
  fan.add(rotor);
  const metal = (metalness, roughness) => new T.MeshStandardMaterial({metalness, roughness, vertexColors: true});
  const satin = metal(.72, .48), polished = metal(.88, .2), ceramic = metal(.24, .47);
  const polymer = metal(.23, .29);
  const status = new T.MeshStandardMaterial({color: 0xff691b, emissive: 0xff3800, emissiveIntensity: 1.5});
  const steel = 0x8d949b, nickel = 0x515861, gunmetal = 0x343941, carbon = 0x181b21, black = 0x090a0e;
  const silver = 0xdae2e5, copper = 0xf48650, orange = 0xff4914, gold = 0xfbc675;
  const both = [-1, 1];
  const resources = new Set([satin, polished, ceramic, polymer, status]);
  // Brushed anodizing. Use a repeatable fine grain, projected in part space.
  const grain = new Uint8Array(256 * 512 * 4);
  let seed = 106;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let y = 0; y < 512; y++) {
    let streak = noise();
    for (let x = 0; x < 256; x++) {
      if (noise() < .044) streak = noise();
      const v = 137 + 80 * streak + 75 * (noise() - .5);
      const j = (256 * y + x) * 4;
      grain[j] = grain[j + 1] = grain[j + 2] = v;
      grain[j + 3] = 255;
    }
  }
  const brush = new T.DataTexture(grain, 256, 512);
  brush.magFilter = T.LinearFilter;
  brush.minFilter = T.LinearMipMapLinearFilter;
  brush.generateMipmaps = true;
  brush.wrapS = brush.wrapT = T.RepeatWrapping;
  brush.needsUpdate = true;
  resources.add(brush);
  satin.roughnessMap = brush;
  satin.bumpMap = brush;
  satin.bumpScale = .00037;
  function mesh(group, geo, material) {
    group.add(new T.Mesh(geo, material));
    resources.add(geo);
    resources.add(material);
  }

  // Bake the static detail into one indexed mesh per finish on each movable part.
  const batches = new Map(), vertex = new T.Vector3(), tint = new T.Color();
  const transform = new T.Matrix4(), normalMatrix = new T.Matrix3(), spin = new T.Quaternion();
  const scale = new T.Vector3(), origin = new T.Vector3(), euler = new T.Euler();
  const cube = new T.BoxGeometry();
  const cylinders = new Map();
  function add(group, geo, finish, color, x, y, z, angle = 0, sx = 1, sy = 1, sz = 1) {
    if (!batches.has(group)) batches.set(group, new Map());
    const bucket = batches.get(group);
    if (!bucket.has(finish)) bucket.set(finish, {p: [], n: [], c: [], i: []});
    const {p, n, c, i} = bucket.get(finish);
    const offset = p.length / 3;
    transform.compose(origin.set(x, y, z), spin.setFromEuler(euler.set(0, 0, angle)), scale.set(sx, sy, sz));
    normalMatrix.getNormalMatrix(transform);
    const {position, normal, color: shading} = geo.attributes;
    tint.setHex(color);
    for (let j = 0; j < position.count; j++) {
      vertex.fromBufferAttribute(position, j).applyMatrix4(transform);
      p.push(vertex.x, vertex.y, vertex.z);
      vertex.fromBufferAttribute(normal, j).applyNormalMatrix(normalMatrix);
      n.push(vertex.x, vertex.y, vertex.z);
      if (shading) c.push(tint.r * shading.getX(j), tint.g * shading.getY(j), tint.b * shading.getZ(j));
      else c.push(tint.r, tint.g, tint.b);
    }
    if (geo.index) {
      for (const j of geo.index.array) i.push(offset + j);
    } else {
      for (let j = 0; j < position.count; j++) i.push(offset + j);
    }
  }
  function box(group, finish, color, x, y, z, w, h, d, angle = 0) {
    add(group, cube, finish, color, x, y, z, angle, w, h, d);
  }
  function disc(group, finish, color, x, y, z, r, d, count = 36) {
    if (!cylinders.has(count)) cylinders.set(count, new T.CylinderGeometry(1, 1, 1, count).rotateX(tau / 4));
    add(group, cylinders.get(count), finish, color, x, y, z, 0, r, r, d);
  }
  function ring(group, finish, color, x, y, z, radius, thickness, depth, segments = 96) {
    const geo = new T.TorusGeometry(radius, thickness, 6, segments);
    add(group, geo, finish, color, x, y, z, 0, 1, 1, depth / thickness);
  }
  function outline(w, h, a, b = a) {
    const x = w / 2, y = h / 2;
    return new T.Shape([[-x + a,-y], [x - b,-y], [x,-y + b], [x,y - a], [x - a,y],
      [-x + b,y], [-x,y - b], [-x,-y + a]].map(p => new T.Vector2(...p)));
  }
  function bore(shape, x, y, r, ry = r) {
    const hole = new T.Path();
    hole.absellipse(x, y, r, ry, 0, tau, true);
    shape.holes.push(hole);
  }
  function plate(group, finish, color, shape, x, y, z, d, bevel, angle = 0, segments = 3) {
    const depth = d - 2 * bevel;
    const geo = new T.ExtrudeGeometry(shape, {
      depth, bevelEnabled: !!bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: segments
    });
    add(group, geo, finish, color, x, y, z - depth / 2, angle);
  }
  function bolt(group, x, y, z, scale = 1) {
    const disk = (color, dz, r, sides) => disc(group, satin, color, x, y, z + dz * scale, r * scale, .014 * scale, sides);
    disk(black, 0, .1, 24);
    disk(steel, .009, .08, 24);
    disk(nickel, .018, .065, 24);
    disk(black, .026, .034, 6);
  }
  function mounts(fn) {
    for (const side of both) for (const row of both) fn(side * 1.655, row * 1.405);
  }
  function artwork(group, x, y, z, w, h, width, height, draw, angle = 0, reflective = false) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    resources.add(map);
    const m = new T.MeshStandardMaterial({map, metalness: reflective ? .58 : .2, roughness: reflective ? .19 : .43, alphaTest: .36});
    if (group === chip) {
      m.emissiveMap = map;
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = .18;
    }
    mesh(group, new T.PlaneGeometry(w, h).rotateZ(angle).translate(x, y, z), m);
  }
  function lettering(group, text, x, y, z, w, h, angle = 0, ink = '#edece7') {
    artwork(group, x, y, z, w, h, 512, 84, ctx => {
      ctx.font = 'bold 70px "Courier New", monospace';
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.translate(256, 0);
      ctx.scale(499 / ctx.measureText(text).width, 1);
      ctx.translate(-256, 0);
      ctx.fillText(text, 256, 65);
    }, angle);
  }

  // Die-cast rear pan, stiffening ribs and insulated mounting bosses.
  const pan = outline(3.91, 3.28, .32, .18);
  for (const side of both) for (let j = 0; j < 10; j++) {
    bore(pan, side * (1.11 + (j % 2) * .15), (j - 4.5) * .206, .42, .052);
  }
  plate(back, satin, nickel, pan, 0, 0, -.015, .118, .022, 0, 7);
  plate(back, satin, gunmetal, outline(1.19, 2.66, .16), 0, 0, .05, .04, .014);
  plate(back, satin, carbon, outline(1.03, 1.15, .09), 0, 0, .08, .034, .01);
  for (const side of both) {
    box(back, satin, steel, 0, 1.43 * side, .057, 2.86, .044, .038);
    for (let j = 0; j < 6; j++) box(back, satin, nickel, 0, side * (.73 + .087 * j), .086, .96, .042, .048);
    for (const row of both) bolt(back, side * .39, row * .445, .097, .7);
  }
  mounts((x,y) => {
    disc(back, satin, steel, x, y, .066, .141, .094);
    disc(back, satin, black, x, y, .114, .078, .006);
  });
  lettering(back, 'NR / A1', 0, 0, .098, .71, .15);

  // Six-layer PCB, staggered edge fingers and four banks of memory.
  const board = outline(3.92, 3.35, .3, .17);
  mounts((x,y) => bore(board, x, y, .084));
  plate(pcb, ceramic, 0x0a5147, board, 0, 0, 0, .093, .008, 0, 8);
  for (const [x, n] of [[-1.15, 10], [.362, 39]]) {
    box(pcb, ceramic, 0x10483a, x, -1.74, 0, n * .059 + .05, .18, .084);
    for (let j = 0; j < n; j++) {
      box(pcb, satin, gold, x + (j - (n - 1) / 2) * .059, -1.743, 0, .044, .153, .103);
    }
  }
  mounts((x,y) => {
    disc(pcb, satin, gold, x, y, .047, .143, .014);
    disc(pcb, satin, black, x, y, .054, .085, .004);
  });
  for (const s of both) for (const t of both) {
    for (let j = 0; j < 14; j++) {
      const u = .12 + j * .06;
      const v = 1.17 + j * .018;
      box(pcb, satin, 0x508273, s * u, t * v / 2, .047, .013, v, .004);
      box(pcb, satin, 0x508273, s * (u + .119), t * (v + .119), .047, .014, .34, .005, -s * t * tau / 8);
      disc(pcb, satin, gold, s * (u + .24), t * (v + .24), .051, .018, .007, 8);
      box(pcb, satin, 0x7e9d78, s * .71, t * u, .047, 1.42, .013, .004);
      box(pcb, satin, 0x7e9d78, s * 1.54, t * (u + .119), .047, .34, .012, .005, s * t * tau / 8);
      disc(pcb, satin, gold, s * 1.66, t * (u + .24), .051, .018, .007, 8);
    }
    for (let n = 0; n < 2; n++) {
      const x = s * 1.26, y = t * (.265 + n * .52);
      box(pcb, satin, black, x, y, .066, .445, .469, .046);
      plate(pcb, ceramic, 0x24272a, outline(.396, .434, .02), x, y, .101, .063, .009);
      disc(pcb, ceramic, steel, x - .146, y + .167, .134, .017, .004, 10);
      for (let k = 0; k < 10; k++) for (const d of both) {
        box(pcb, satin, steel, x + d * .223, y + (k - 4.5) * .04, .074, .048, .017, .026);
      }
      for (let k = 0; k < 3; k++) box(pcb, ceramic, nickel, x, y + .033 * k, .133, .157, .009, .003);
    }
    for (let k = 0; k < 9; k++) {
      const x = s * (.09 + .155 * k), y = t * 1.297;
      box(pcb, satin, silver, x, y, .068, .093, .18, .039);
      box(pcb, ceramic, k % 3 ? 0x443433 : 0xcbad84, x, y, .091, .097, .112, .052);
    }
    for (let k = 0; k < 14; k++) {
      const x = s * 1.79, y = t * (.048 + .087 * k);
      box(pcb, satin, silver, x, y, .071, .164, .048, .04);
      box(pcb, ceramic, k % 4 ? carbon : 0xbfab85, x, y, .084, .096, .054, .049);
    }
    disc(pcb, satin, silver, s * 1.3, t * 1.086, .098, .118, .108, 20);
    disc(pcb, ceramic, nickel, s * 1.3, t * 1.086, .153, .099, .005, 20);
    box(pcb, satin, silver, s * 1.3, t * 1.086, .156, .147, .014, .003);
    box(pcb, satin, gold, s * 1.556, t * 1.164, .054, .131, .068, .012);
    box(pcb, satin, gold, s * 1.556, t * 1.064, .054, .131, .068, .012);
  }
  // The gold land grid is printed with the socket to avoid hundreds of tiny meshes.
  artwork(pcb, 0, 0, .051, 1.94, 1.94, 512, 512, (c, w) => {
    c.fillStyle = '#173329';
    c.fillRect(0, 0, w, w);
    c.strokeStyle = '#91b590';
    c.lineWidth = 3;
    c.strokeRect(5, 5, w - 10, w - 10);
    for (let i = 0; i < 25; i++) for (let j = 0; j < 25; j++) {
      if (Math.abs(i - 12) < 5 && Math.abs(j - 12) < 5) continue;
      c.fillStyle = (i + j) % 5 ? '#deaa57' : '#f8dc87';
      c.fillRect(11 + i * 20, 11 + j * 20, 10, 10);
    }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      c.fillStyle = '#b7b5b0';
      c.fillRect(187 + i * 18, 191 + j * 35, 10, 22);
      c.fillStyle = '#715336';
      c.fillRect(187 + i * 18, 195 + j * 35, 10, 14);
    }
  }, 0, true);
  lettering(pcb, 'NR-A1  REV.06', 0, 1.557, .055, .834, .093);

  // Ceramic interposer, contact lattice, lid and iridescent tiled silicon.
  plate(chip, ceramic, 0x095a46, outline(1.945, 1.945, .102), 0, 0, -.074, .085, .009);
  plate(chip, satin, gold, outline(1.57, 1.57, .115), 0, 0, -.026, .02, .006);
  plate(chip, satin, silver, outline(1.48, 1.48, .082), 0, 0, .017, .096, .027);
  plate(chip, satin, carbon, outline(1.21, 1.21, .031), 0, 0, .067, .025, .007);
  box(chip, polished, gold, 0, 0, .082, 1.148, 1.148, .016);
  for (let k = 0; k < 4; k++) {
    const a = k * tau / 4;
    for (let j = 0; j < 21; j++) {
      const x = (j - 10) * .078;
      box(chip, satin, j % 4 ? gold : silver, x * cos(a) - .866 * sin(a), .866 * cos(a) + x * sin(a), -.019, .042, .098, .027, a);
    }
  }
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
    box(chip, satin, gold, i * .124, j * .124, -.125, .068, .068, .026);
  }
  artwork(chip, 0, 0, .091, 1.112, 1.112, 512, 512, (c, w) => {
    const wash = c.createLinearGradient(0, 0, w, w * .64);
    ['#2c1a4f', '#6c65f9', '#43e6f9', '#797de8', '#e588e2', '#ffcf77', '#60ffd0', '#4882cb']
      .forEach((color, i) => wash.addColorStop(i / 7, color));
    c.fillStyle = wash;
    c.fillRect(0, 0, w, w);
    for (let x = 0; x < w; x += 32) for (let y = 0; y < w; y += 64) {
      c.fillStyle = (x / 32 + y / 64) % 3 ? '#18204b74' : '#ffffff44';
      c.fillRect(x, y, 30, 61);
      for (let i = 0; i < 8; i++) c.fillRect(x + 3, y + 5 + i * 7, 22, 3);
    }
    c.fillStyle = '#221932';
    for (let i = 0; i < w; i += 128) c.fillRect(i, 0, 5, w);
    c.fillRect(0, 253, w, 6);
  }, 0, true);

  // Continuous return-bend copper heat pipes behind a stack of sheared fins.
  plate(cooler, satin, carbon, outline(3.42, 2.77, .32), 0, 0, -.109, .062, .013);
  for (let j = -24; j <= 24; j++) {
    const x = j * .067;
    const h = 2.87 - Math.max(0, Math.abs(x) - 1.23) * 1.76;
    box(cooler, satin, nickel, x, 0, .013, .029, h, .234);
    box(cooler, satin, steel, x, 0, .13, .022, h, .006);
  }
  function pipe(points, radius) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    add(cooler, new T.TubeGeometry(path, 88, radius, 12), polished, copper, 0, 0, 0);
  }
  for (const s of both) {
    for (let k = 0; k < 2; k++) {
      const r = 1.69 + k * .149, y = 1.45 + k * .144, e = .256 + k * .22;
      pipe([[-1.25 * s, s * y, -.012], [s, s * y, -.012], [1.35 * s, s * y, -.012],
        [s * r, s * 1.115, -.012], [s * r, -s * e, -.012], [s * (r - .29), -s * (e + .28), -.012],
        [-s * 1.29, -s * (e + .28), -.012]], .069);
      box(cooler, satin, steel, -1.25 * s, s * y, -.012, .148, .13, .126);
    }
    for (const t of both) {
      box(cooler, satin, gunmetal, s * .92, t * 1.51, -.01, .19, .36, .188);
      bolt(cooler, s * .92, t * 1.527, .089, .73);
    }
  }

  // Swept airfoils. Each closed section twists from a steep root to a thin,
  // rounded tip. Baked shading preserves the occlusion under adjacent blades.
  function blade() {
    const p = [], c = [], indices = [];
    const rows = 18, cols = 20;
    for (let i = 0; i <= rows; i++) {
      const u = i / rows;
      for (let j = 0; j < cols; j++) {
        const phi = tau * j / cols;
        const t = .5 * (1 - cos(phi));
        const a = .435 * u * u + .062 * u + (.656 - .212 * u) * (t - .5);
        const r = .345 + u * (1.061 - .049 * Math.pow(2 * t - 1, 6));
        const z = (.236 - .089 * u) * (t - .5) + .062 * sin(Math.PI * t)
          + (.028 - .009 * u) * sin(phi) - .029;
        p.push(r * cos(a), r * sin(a), z);
        const occlusion = (.3 + .7 * Math.min(u * 3.7, 1)) * (.25 + .75 * Math.sqrt(t)) * (1 - .24 * u ** 7);
        c.push(occlusion, occlusion * (.54 + .54 * u), occlusion * (.5 + .5 * u));
        if (i < rows) {
          const a = i * cols + j, b = i * cols + (j + 1) % cols;
          indices.push(a, a + cols, b, b, a + cols, b + cols);
        }
      }
    }
    for (let j = 1; j < cols - 1; j++) {
      const k = rows * cols;
      indices.push(k, k + j + 1, k + j);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }
  const foil = blade();
  for (let j = 0; j < 11; j++) add(rotor, foil, polymer, 0xff5210, 0, 0, 0, j * tau / 11);
  for (let j = 0; j < 4; j++) {
    const a = tau * (j + .5) / 4;
    box(fan, satin, carbon, axis + .842 * cos(a), .842 * sin(a), -.159, 1.244, .103, .046, a);
  }
  disc(fan, satin, carbon, axis, 0, -.124, .4, .091, 64);
  ring(fan, satin, carbon, axis, 0, -.127, 1.464, .054, .057);
  disc(rotor, polymer, 0xdc3510, 0, 0, -.007, .44, .24, 72);
  ring(rotor, polymer, orange, 0, 0, .11, .417, .023, .023, 72);
  disc(fan, satin, black, axis, 0, .108, .395, .045, 72);
  ring(fan, polished, silver, axis, 0, .133, .338, .024, .018, 72);
  disc(fan, satin, gunmetal, axis, 0, .135, .321, .033, 72);
  disc(fan, satin, carbon, axis, 0, .151, .282, .013, 72);
  artwork(fan, axis, 0, .16, .384, .208, 376, 204, c => {
    c.fillStyle = '#f3f2ed';
    c.beginPath();
    c.moveTo(0, 204);
    for (const [x, y] of [[0,0], [50,0], [140,119], [140,0], [189,0], [189,204], [140,204],
      [48,86], [48,204]]) c.lineTo(x,y);
    c.fill();
    c.beginPath();
    c.moveTo(209, 0);
    c.lineTo(303, 0);
    c.bezierCurveTo(383, 0, 391, 105, 327, 128);
    for (const [x, y] of [[376,204], [319,204], [249,95], [302,95]]) c.lineTo(x,y);
    c.bezierCurveTo(335, 95, 334, 45, 302, 45);
    c.lineTo(209,45);
    c.fill();
    c.fillStyle = '#ff560c';
    c.fillRect(209, 155, 49, 49);
  });
  for (let k = 0; k < 42; k++) {
    const a = k * tau / 42;
    box(rotor, polished, k % 7 ? nickel : silver, .375 * cos(a), .375 * sin(a), .133, .022, .009, .009, a);
  }

  // A stepped, open aluminum shroud with a side vent and exposed fasteners.
  function surround(w, h, big, small, eye, z, d, bevel, color, slots = []) {
    const shape = outline(w, h, big, small);
    bore(shape, axis, 0, eye);
    for (const [x, y, width, height, a] of slots) {
      const path = new T.Path();
      for (const [u, v] of [[-1,-1], [-1,1], [1,1], [1,-1]]) {
        const px = x + .5 * (u * width * cos(a) - v * height * sin(a));
        const py = y + .5 * (u * width * sin(a) + v * height * cos(a));
        if (u === -1 && v === -1) path.moveTo(px, py);
        else path.lineTo(px, py);
      }
      path.closePath();
      shape.holes.push(path);
    }
    plate(shell, satin, color, shape, 0, 0, z, d, bevel, 0, 50);
  }
  surround(3.93, 3.38, .363, .218, 1.475, -.175, .331, .021, carbon);
  surround(3.972, 3.464, .366, .22, 1.475, -.022, .062, .014, steel);
  const slots = [];
  ring(shell, satin, black, axis, 0, .056, 1.49, .059, .038, 120);
  ring(shell, polished, steel, axis, 0, .087, 1.495, .022, .016, 120);
  ring(shell, polymer, orange, axis, 0, -.008, 1.446, .014, .023, 120);
  for (const s of both) {
    for (const t of both) {
      bolt(shell, s * 1.646, t * 1.397, .082, 1.17);
      for (let j = 0; j < 4; j++) {
        const x = axis + s * (1.022 + .095 * j), y = t * (1.377 - j * .102);
        slots.push([x, y, .196, .073, s * t * tau / 8]);
      }
    }
    box(shell, satin, black, -.14, s * 1.633, .079, 1.82, .031, .004);
    box(shell, polymer, orange, -.68 * s, s * 1.633, .082, .431, .032, .006);
  }
  plate(shell, satin, black, outline(.384, 2.354, .086), 1.66, 0, .078, .032, .01);
  const side = outline(.321, 2.293, .075);
  for (let j = 0; j < 9; j++) {
    const path = new T.Path(), y = -.957 + .132 * j;
    path.moveTo(-.103, y);
    path.lineTo(-.103, y + .064);
    path.lineTo(.103, y + .113);
    path.lineTo(.103, y + .049);
    path.closePath();
    side.holes.push(path);
  }
  plate(shell, polymer, orange, side, 1.66, 0, .11, .049, .007);
  lettering(shell, 'A1 / 06', 1.66, .593, .136, .659, .188, -tau / 4, '#161714');
  for (let i = -1; i <= 1; i++) {
    disc(shell, satin, black, 1.66 + i * .075, 1.019, .135, .028, .013, 12);
    disc(shell, i === -1 ? status : satin, gunmetal, 1.66 + i * .075, 1.019, .142, .018, .007, 12);
  }
  for (let j = 0; j < 17; j++) {
    slots.push([-1.793, (j - 8) * .128, .194, .083, .29]);
  }
  surround(3.929, 3.415, .361, .212, 1.475, .032, .091, .009, gunmetal, slots);
  for (const [x, y, w, h, angle] of slots) box(shell, satin, black, x, y, .015, w, h, .006, angle);
  for (const s of both) {
    for (let j = 0; j < 18; j++) box(shell, satin, gunmetal, s * 1.97, (j - 8.5) * .141, -.189, .041, .048, .256);
  }

  for (const [group, finishes] of batches) {
    for (const [finish, {p, n, c, i}] of finishes) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      if (finish === satin) {
        const uv = new Float32Array(p.length / 3 * 2);
        for (let j = 0, k = 0; j < p.length; j += 3) {
          uv[k++] = .54 * (p[j] + p[j + 2]);
          uv[k++] = .54 * (p[j + 1] + p[j + 2]);
        }
        geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      }
      geo.setIndex(i);
      mesh(group, geo, finish);
    }
  }
  batches.clear();
  return {
    parts,
    update(seconds, separation = 0) {
      rotor.rotation.z = -.95 * seconds;
      status.emissiveIntensity = 2.1 + .8 * sin(seconds * 4) + .4 * separation;
    },
    dispose() {
      resources.forEach(item => item.dispose());
      resources.clear();
    }
  };
};
