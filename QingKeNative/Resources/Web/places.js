/* 晴课 3.0 · 学习场所：教室 / 飞机 / 家里 / 图书馆 / 咖啡厅
   每个场所都有座位、按座位坐下的视角、可切换清晨 / 黄昏 / 夜晚；
   部分场所有人物（乘客、空姐、同学、顾客），并且会避开你选中的座位。 */
const PLACES = {
  classroom: { name: '教室', note: '老师讲课的教室', hasTutor: true, tutor: '科目老师', seats: 20, defaultSeat: 5, seatLabel: n => 'ABCD'[Math.floor(n / 5)] + String(n % 5 + 1).padStart(2, '0') },
  plane: { name: '飞机', note: '飞机上没有晴师', hasTutor: false, tutor: '', seats: 40, defaultSeat: 34, seatLabel: n => (Math.floor(n / 4) + 1) + 'ABCD'[n % 4] },
  home: { name: '家里', note: '晴师是家长', hasTutor: true, tutor: '家长', seats: 4, defaultSeat: 0, seatLabel: n => ['书桌', '窗边', '床上', '地毯'][n] || '书桌' },
  library: { name: '图书馆', note: '晴师是同学', hasTutor: true, tutor: '同学', seats: 10, defaultSeat: 0, seatLabel: n => '第 ' + (n + 1) + ' 位' },
  cafe: { name: '咖啡厅', note: '咖啡厅没有晴师', hasTutor: false, tutor: '', seats: 9, defaultSeat: 0, seatLabel: n => '第 ' + (n + 1) + ' 位' }
};
const PLACE_LIGHTS = ['清晨', '黄昏', '夜晚'];

function buildPlaces(o) {
  const T = o.T, world = o.world;
  const cube = new T.BoxGeometry(1, 1, 1);
  const plane = new T.PlaneGeometry(1, 1);
  const cyl = new T.CylinderGeometry(1, 1, 1, 18);
  const cone = new T.ConeGeometry(1, 1, 20);
  const sph = new T.SphereGeometry(1, 14, 10);
  const pMats = new Map();
  function pMat(c) { if (!pMats.has(c)) pMats.set(c, new T.MeshLambertMaterial({ color: c })); return pMats.get(c); }
  const SHIRTS = ['#52677d', '#7a5a52', '#4f6b58', '#8a744f', '#63627f', '#8c4f4f', '#496a70', '#a08863'];

  function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }

  // canvas 纹理工具：给地板/墙纸/地毯用
  function tex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return new T.MeshLambertMaterial({ map: t });
  }

  // 坐姿人物（约 1.2m 高，臀部在 0.52m 左右，正好落在 0.45m 的椅面上）
  function seated(parent, x, z, yaw, opt = {}) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
    const shirt = opt.shirt || '#5b6f86', pants = opt.pants || '#3a4450', hair = opt.hair || '#2a211d', skin = opt.skin || '#e3b58f';
    const bx = (c, w, h, d, px, py, pz) => { const m = new T.Mesh(cube, pMat(c)); m.scale.set(w, h, d); m.position.set(px, py, pz); g.add(m); return m; };
    bx(pants, .15, .13, .42, -.11, .52, .19); bx(pants, .15, .13, .42, .11, .52, .19);
    bx(pants, .14, .42, .14, -.11, .30, .38); bx(pants, .14, .42, .14, .11, .30, .38);
    bx(shirt, .38, .46, .22, 0, .82, 0);
    bx(shirt, .11, .38, .12, -.24, .80, .02); bx(shirt, .11, .38, .12, .24, .80, .02);
    const h = new T.Mesh(sph, pMat(skin)); h.scale.setScalar(.105); h.position.set(0, 1.16, 0); g.add(h);
    const hr = new T.Mesh(sph, pMat(hair)); hr.scale.set(.112, .105, .112); hr.position.set(0, 1.2, -.02); g.add(hr);
    if (opt.book) { const b = new T.Mesh(cube, pMat(opt.book)); b.scale.set(.22, .03, .16); b.position.set(0, .80, .28); g.add(b); }
    return g;
  }
  // 站姿人物（空姐）
  function standing(parent, x, z, yaw, opt = {}) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; parent.add(g);
    const shirt = opt.shirt || '#5b6f86', pants = opt.pants || '#34404c', hair = opt.hair || '#2a211d', skin = opt.skin || '#e3b58f';
    const bx = (c, w, h, d, px, py, pz) => { const m = new T.Mesh(cube, pMat(c)); m.scale.set(w, h, d); m.position.set(px, py, pz); g.add(m); return m; };
    bx(pants, .14, .82, .16, -.09, .41, 0); bx(pants, .14, .82, .16, .09, .41, 0);
    bx(shirt, .36, .52, .22, 0, 1.08, 0);
    bx(shirt, .10, .42, .12, -.23, 1.06, .02); bx(shirt, .10, .42, .12, .23, 1.06, .02);
    if (opt.scarf) bx(opt.scarf, .26, .08, .18, 0, 1.33, .03);
    if (opt.skirt) bx(opt.skirt, .40, .26, .26, 0, .80, 0);
    const h = new T.Mesh(sph, pMat(skin)); h.scale.setScalar(.105); h.position.set(0, 1.52, 0); g.add(h);
    const hr = new T.Mesh(sph, pMat(hair)); hr.scale.set(.112, .11, .112); hr.position.set(0, 1.55, -.025); g.add(hr);
    if (opt.bun) { const b = new T.Mesh(sph, pMat(hair)); b.scale.setScalar(.055); b.position.set(0, 1.60, -.12); g.add(b); }
    return g;
  }

  // 窗外天空贴图：0 清晨 / 1 黄昏 / 2 夜晚；qkRain 时画雨；最后叠一层玻璃反光
  let skySeed = 3;
  function skyTex() {
    const c = document.createElement('canvas'); c.width = 768; c.height = 512;
    const g = c.getContext('2d'); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const top = ['#82b3db', '#5a5a92', '#0b1430'], mid = ['#cfe6f2', '#e9a684', '#1c2d58'], bot = ['#fff2d8', '#ffcf94', '#33466e'];
    function draw(i) {
      const r = rng(7);
      const W = c.width, H = c.height;
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, top[i]); gr.addColorStop(.55, mid[i]); gr.addColorStop(1, bot[i]);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      if (i === 2) {
        // 星星：大小与亮度分层，能看到
        for (let k = 0; k < 260; k++) {
          const x = r() * W, y = r() * H * .72, big = r() < .16;
          g.fillStyle = `rgba(226,236,255,${.35 + r() * .6})`;
          g.beginPath(); g.arc(x, y, big ? 1.9 + r() * 1.1 : .7 + r() * .7, 0, 6.283); g.fill();
        }
        // 月亮与光晕
        const mx = 596, my = 98;
        const glow = g.createRadialGradient(mx, my, 8, mx, my, 130);
        glow.addColorStop(0, 'rgba(244,240,220,.42)'); glow.addColorStop(.35, 'rgba(190,205,240,.14)'); glow.addColorStop(1, 'rgba(160,180,230,0)');
        g.fillStyle = glow; g.fillRect(mx - 140, my - 140, 280, 280);
        g.fillStyle = '#f6f1dc'; g.beginPath(); g.arc(mx, my, 34, 0, 6.283); g.fill();
        g.fillStyle = 'rgba(214,206,182,.55)'; g.beginPath(); g.arc(mx - 9, my - 6, 7, 0, 6.283); g.fill(); g.beginPath(); g.arc(mx + 10, my + 9, 5, 0, 6.283); g.fill();
        // 远处的城市天际线与窗口灯
        const base = H * .74;
        let x = -10;
        const bseed = rng(99);
        while (x < W) {
          const bw = 26 + bseed() * 46, bh = 26 + bseed() * 70;
          g.fillStyle = '#0c1526'; g.fillRect(x, base - bh, bw, bh + H - base);
          for (let wy = base - bh + 7; wy < base - 5; wy += 11) for (let wx = x + 4; wx < x + bw - 4; wx += 9) {
            if (bseed() < .36) { g.fillStyle = bseed() < .5 ? 'rgba(255,214,140,.85)' : 'rgba(190,214,255,.8)'; g.fillRect(wx, wy, 4, 5); }
          }
          x += bw + 2 + bseed() * 10;
        }
        g.fillStyle = '#0a1220'; g.fillRect(0, base + 22, W, H - base - 22);
      } else {
        // 云
        g.fillStyle = i ? 'rgba(255,205,180,.5)' : 'rgba(255,255,255,.7)';
        for (let k = 0; k < 11; k++) { const x = r() * W, y = 34 + r() * H * .36; for (let q = 0; q < 7; q++) { g.beginPath(); g.ellipse(x + q * 30, y + Math.sin(q * 1.3) * 7, 46, 13, 0, 0, 6.283); g.fill(); } }
        if (i === 1) { // 黄昏的太阳
          const sx = 120, sy = H * .56; const sg = g.createRadialGradient(sx, sy, 4, sx, sy, 110);
          sg.addColorStop(0, 'rgba(255,236,180,.95)'); sg.addColorStop(.4, 'rgba(255,170,110,.4)'); sg.addColorStop(1, 'rgba(255,150,90,0)');
          g.fillStyle = sg; g.fillRect(sx - 120, sy - 120, 240, 240);
        }
        // 远山与树岸
        g.fillStyle = i ? '#6d5765' : '#8aa6a3';
        g.beginPath(); g.moveTo(0, H * .70);
        for (let x = 0; x <= W; x += 24) g.lineTo(x, H * .68 + Math.sin(x * .012 + i) * 18 + Math.sin(x * .035) * 6);
        g.lineTo(W, H); g.lineTo(0, H); g.fill();
        g.fillStyle = i ? '#514453' : '#6d8b82';
        g.beginPath(); g.moveTo(0, H * .78);
        for (let x = 0; x <= W; x += 20) g.lineTo(x, H * .77 + Math.sin(x * .02 + 2) * 10);
        g.lineTo(W, H); g.lineTo(0, H); g.fill();
        // 近处树冠（清晨）
        if (i === 0) { g.fillStyle = '#55786a'; for (let k = 0; k < 9; k++) { const x = 40 + k * 88 + Math.sin(k) * 16; g.beginPath(); g.arc(x, H * .82, 28 + (k % 3) * 8, 0, 6.283); g.fill(); } }
      }
      if (window.qkRain) {
        g.fillStyle = i === 2 ? 'rgba(52,62,84,.55)' : 'rgba(110,120,134,.62)';
        for (let k = 0; k < 12; k++) { const x = r() * W, y = 24 + r() * H * .3; for (let q = 0; q < 7; q++) { g.beginPath(); g.ellipse(x + q * 34, y + Math.sin(q * 1.3) * 7, 52, 17, 0, 0, 6.283); g.fill(); } }
        const rs = (skySeed = (skySeed + 7919) % 99991); let t = rs;
        const q = () => { t = (t * 1103515245 + 12345) & 0x7fffffff; return t / 0x7fffffff; };
        g.lineCap = 'round';
        for (let k = 0; k < 190; k++) { const x = q() * W, y = q() * H * .9, len = 12 + q() * 22; g.strokeStyle = `rgba(${i === 2 ? '210,222,246' : '236,242,248'},${.22 + q() * .34})`; g.lineWidth = 1 + q() * .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * .3, y + len); g.stroke(); }
      }
      // 窗玻璃反光：斜向亮带 + 左上角柔和反光
      const sheen = g.createLinearGradient(0, 0, W, H);
      sheen.addColorStop(0, 'rgba(255,255,255,.20)'); sheen.addColorStop(.16, 'rgba(255,255,255,.03)');
      sheen.addColorStop(.34, 'rgba(255,255,255,.15)'); sheen.addColorStop(.40, 'rgba(255,255,255,.02)');
      sheen.addColorStop(.52, 'rgba(255,255,255,.09)'); sheen.addColorStop(.56, 'rgba(255,255,255,0)');
      g.fillStyle = sheen; g.fillRect(0, 0, W, H);
      tex.needsUpdate = true;
    }
    draw(0);
    return { tex, draw };
  }

  // 桌上的“学习卡”：写课程名 / 时长 / 距下课，替代教室黑板
  function cardTex() {
    const c = document.createElement('canvas'); c.width = 640; c.height = 420;
    const g = c.getContext('2d'); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    let lastKey = '', lastClock = null, want = -1;
    function base() {
      const gr = g.createLinearGradient(0, 0, c.width, c.height);
      gr.addColorStop(0, '#fcf8ec'); gr.addColorStop(1, '#eee5d1');
      g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = '#d9cdb4'; g.lineWidth = 6; g.strokeRect(10, 10, c.width - 20, c.height - 20);
    }
    function pen(str, x, y, size, color = '#22303a', weight = 600) {
      g.font = `${weight} ${size}px "PingFang SC","Kaiti SC","Songti SC",sans-serif`; g.fillStyle = color; g.fillText(str, x, y);
    }
    function board(name, min, msg) {
      const key = JSON.stringify([name, min, msg]); if (key === lastKey) return; lastKey = key; base();
      pen(name, 46, 106, 60, '#1d2c38');
      pen(min + ' 分钟', 50, 174, 36, '#8a6a2c', 500);
      g.fillStyle = '#b9a78a'; g.fillRect(46, 200, 548, 2);
      if (msg) String(msg).split(/\n/).slice(0, 3).forEach((t, i) => pen(t, 50, 244 + i * 40, 27, '#40505c', 400));
      lastClock = null; if (want >= 0) clock(want); tex.needsUpdate = true;
    }
    function clock(sec) {
      if (sec === lastClock) return; lastClock = sec;
      g.fillStyle = '#f1e8d6'; g.fillRect(46, 328, 548, 76);
      g.fillStyle = '#b9a78a'; g.fillRect(46, 328, 548, 2);
      if (sec < 0) { tex.needsUpdate = true; return; }
      const t = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
      pen('距下课', 50, 382, 30, '#5c6a74', 500);
      pen(t, 190, 388, 60, '#8a3b2a', 700);
      tex.needsUpdate = true;
    }
    return { tex, board, clock };
  }

  // 场景积木工具：同色方块用 InstancedMesh 合批，减少绘制调用
  function kit(group) {
    const mats = new Map(), batches = new Map();
    const mat = c => typeof c !== 'string' ? c : (mats.get(c) || mats.set(c, new T.MeshLambertMaterial({ color: c })).get(c));
    function add(color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
      const m = mat(color); if (!batches.has(m)) batches.set(m, []);
      const q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz));
      batches.get(m).push(new T.Matrix4().compose(new T.Vector3(x, y, z), q, new T.Vector3(w, h, d)));
    }
    function flush() {
      for (const [m, arr] of batches) {
        if (!arr.length) continue;
        const im = new T.InstancedMesh(cube, m, arr.length);
        arr.forEach((mx, i) => im.setMatrixAt(i, mx)); group.add(im);
      }
      batches.clear();
    }
    function mesh(geo, material, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
      const a = new T.Mesh(geo, material); a.position.set(x, y, z); a.scale.set(sx, sy, sz); a.rotation.set(rx, ry, rz); group.add(a); return a;
    }
    return { add, flush, mesh, mat, group };
  }

  function moodLights(group, preset) {
    const hemi = new T.HemisphereLight(0xffffff, 0x444444, 1); group.add(hemi);
    const dir = new T.DirectionalLight(0xffffff, 1); dir.position.set(2, 4, 3); group.add(dir);
    return {
      hemi, dir,
      set(i) {
        const m = preset[i]; hemi.color.set(m.h[0]); hemi.groundColor.set(m.h[1]); hemi.intensity = m.h[2];
        dir.color.set(m.d[0]); dir.intensity = m.d[1]; dir.position.set(m.d[2][0], m.d[2][1], m.d[2][2]);
      }
    };
  }

  // 座位相机辅助：给座位表、隐藏对应人物
  function seatBinder(place, people) {
    place.setSeat = n => {
      for (const [k, g] of people) g.visible = (k !== n);
    };
  }

  const out = {};

  // ════════════════════════════ 飞机 ════════════════════════════
  (function planeScene() {
    const group = new T.Group(); group.visible = false; world.add(group);
    const k = kit(group), sky = skyTex(), card = cardTex();
    const winMat = new T.MeshBasicMaterial({ map: sky.tex });
    const L = 12.8;
    const seats = [];
    for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) seats.push({ x: [-1.05, -.58, .58, 1.05][c], z: -4.5 + r * 0.9 });
    k.add('#364252', 0, -0.05, 0, 3.36, 0.1, L);
    k.add('#e4e8ed', 0, 2.12, 0, 1.34, 0.06, L);
    for (const s of [-1, 1]) {
      k.add('#d6dae2', s * 1.64, 0.62, 0, 0.08, 1.24, L);
      k.add('#e3e6ea', s * 1.70, 1.40, 0, 0.06, 0.34, L);
      k.add('#cdd3db', s * 1.52, 1.64, 0, 0.40, 0.05, L, 0, 0, s * 0.52);
      k.add('#e8ebee', s * 1.20, 1.87, 0, 0.84, 0.42, L);
      k.add('#b4bcc6', s * 0.77, 1.655, 0, 0.03, 0.02, L);
      k.add('#dfe3e9', s * 0.79, 1.70, 0, 0.02, 0.12, L);
    }
    const shadeMat = new T.MeshLambertMaterial({ color: 0xe9e4d8 });
    const shades = [];
    for (let z = -5.4; z <= 5.4; z += 0.82) {
      for (const s of [-1, 1]) {
        k.mesh(plane, winMat, s * 1.668, 1.38, z, 0.34, 0.44, 1, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
        const sh = k.mesh(cube, shadeMat, s * 1.648, 1.60, z, 0.012, 0.02, 0.38);
        shades.push(sh);
      }
    }
    for (let z = -5.8; z <= 5.8; z += 0.82) for (const s of [-1, 1]) k.add('#eef0f3', s * 1.60, 1.38, z, 0.05, 0.50, 0.16);
    const stripMat = new T.MeshBasicMaterial({ color: 0xfff7e6 });
    for (const x of [-0.4, 0.4]) { const m = k.mesh(cube, stripMat, x, 2.085, 0); m.scale.set(0.13, 0.02, 11.6); }
    for (let r = 0; r < 10; r++) {
      const z = -4.5 + r * 0.9;
      for (const s of [-1, 1]) for (const j of [0, 1]) {
        const x = s * (0.58 + j * 0.47);
        k.add('#34485f', x, 0.44, z, 0.43, 0.15, 0.45);
        k.add('#34485f', x, 0.80, z + 0.20, 0.42, 0.64, 0.09, 0.1);
        k.add('#e4e9ee', x, 1.15, z + 0.245, 0.32, 0.15, 0.10, 0.1);
        k.add('#46505d', x - 0.215, 0.62, z - 0.02, 0.05, 0.07, 0.38);
        k.add('#46505d', x + 0.215, 0.62, z - 0.02, 0.05, 0.07, 0.38);
        k.add('#c9ced6', x, 0.84, z + 0.275, 0.32, 0.30, 0.025, 0.1);
      }
    }
    k.flush();
    const screenMat = new T.MeshBasicMaterial({ color: 0x22384f });
    for (let r = 0; r < 10; r++) {
      const z = -4.5 + r * 0.9;
      for (const s of [-1, 1]) for (const j of [0, 1]) {
        const x = s * (0.58 + j * 0.47);
        k.mesh(plane, screenMat, x, 1.02, z + 0.276, 0.2, 0.13, 1, -0.1, 0, 0);
      }
    }
    // 默认座位 34（9C）前方的小桌板与学习卡：在第 8 排正前方（第 7 排）的椅背上
    k.add('#d3d7de', 0.58, 0.845, 1.975, 0.40, 0.025, 0.30);
    k.add('#8f98a3', 0.58, 0.845, 2.125, 0.42, 0.035, 0.03);
    k.flush();
    k.mesh(plane, new T.MeshLambertMaterial({ map: card.tex }), 0.58, 0.862, 1.975, 0.34, 0.235, 1, -Math.PI / 2, 0, 0);

    // 乘客
    const people = new Map();
    const skip = new Set([34, 30, 26, 33, 35, 29, 31]);
    const rand = rng(20261220);
    for (let n = 0; n < 40; n++) {
      if (skip.has(n) || rand() > 0.56) continue;
      const s = seats[n];
      const g = seated(group, s.x, s.z - 0.01, Math.PI, { shirt: SHIRTS[Math.floor(rand() * SHIRTS.length)], hair: rand() < .3 ? '#4a3a2c' : '#221b18', pants: rand() < .5 ? '#3a4450' : '#4b4038', book: rand() < .3 ? '#c9b98e' : null });
      people.set(n, g);
    }
    // 空姐
    const attendant = standing(group, 0, -3.6, Math.PI, { shirt: '#31445f', skirt: '#31445f', scarf: '#c65a4e', bun: true, hair: '#2b1f1a' });
    const lm = moodLights(group, [
      { h: [0xfff4e4, 0x8b94a6, 1.05], d: [0xfff0d8, 1.15, [4, 3.2, 2.5]] },
      { h: [0xffd9b6, 0x8a7a86, 0.82], d: [0xffb178, 1.45, [4, 2.6, 2.2]] },
      { h: [0x8894b6, 0x3a3f52, 0.66], d: [0x6c82ba, 0.34, [4, 2.6, 2.2]] }
    ]);
    const lamp = new T.PointLight(0xffe2bb, 0, 6); lamp.position.set(0.5, 1.62, 3.4); group.add(lamp);

    let shadeWant = 0, shadeNow = -1; // 0 开 / 1 关
    const place = {
      group,
      camera: [0.58, 1.17, 2.78, 0, -0.2],
      seatCam(n) { const s = seats[n] || seats[34]; return [s.x, 1.17, s.z + 0.06, 0, -0.2]; },
      setSeat: n => { for (const [k2, g] of people) g.visible = (k2 !== n); },
      setShade(on) { shadeWant = on ? 1 : 0; },
      animate(t) {
        // 空姐沿过道来回走
        const period = 24, ph = (t % period) / period;
        const u = ph < .5 ? ph * 2 : 2 - ph * 2;
        attendant.position.z = -3.9 + u * 6.6;
        attendant.rotation.y = ph < .5 ? Math.PI : 0;
        // 遮光板滑动
        if (shadeNow < 0) shadeNow = shadeWant;
        if (shadeNow !== shadeWant) {
          shadeNow += (shadeWant - shadeNow) * 0.12;
          if (Math.abs(shadeNow - shadeWant) < 0.01) shadeNow = shadeWant;
        }
        const h = 0.02 + shadeNow * 0.44;
        for (const sh of shades) { sh.scale.y = h; sh.position.y = 1.60 - h / 2; }
      },
      light(i) {
        sky.draw(i); lm.set(i);
        stripMat.color.set(['#fff8e8', '#ffe7c4', '#46516b'][i]);
        screenMat.color.set(['#28445f', '#31465e', '#3f7fa6'][i]);
        lamp.intensity = [0.2, 0.35, 1.9][i];
        lamp.color.set(i === 2 ? 0xffd9a8 : 0xfff0d8);
      },
      board: card.board, countdown: card.clock
    };
    seatBinder(place, people);
    out.plane = place;
  })();

  // ════════════════════════════ 家里（温馨小房间）════════════════════════════
  (function homeScene() {
    const group = new T.Group(); group.visible = false; world.add(group);
    const k = kit(group), sky = skyTex(), card = cardTex();
    const winMat = new T.MeshBasicMaterial({ map: sky.tex });
    const woodFloor = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#b58456'; g.fillRect(0, 0, w, h);
      const r = rng(11);
      for (let row = 0; row < 10; row++) {
        const y0 = row * h / 10, hh = h / 10, off = (row % 2) * w * .32;
        const tint = ['#b98a5c', '#ae7f51', '#c1915f', '#a8794d'][row % 4];
        g.fillStyle = tint; g.fillRect(0, y0, w, hh);
        for (let k = 0; k < 36; k++) { g.strokeStyle = r() < .5 ? 'rgba(255,228,180,.10)' : 'rgba(80,46,18,.16)'; g.lineWidth = .6 + r() * 1.1; g.beginPath(); const yy = y0 + r() * hh; g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + (r() - .5) * 3, w * .7, yy + (r() - .5) * 3, w, yy + (r() - .5) * 2); g.stroke(); }
        g.fillStyle = 'rgba(70,40,15,.55)'; g.fillRect(0, y0 + hh - 1.5, w, 1.5);
        g.fillRect(off, y0, 2, hh);
      }
    });
    const homeFloor = k.mesh(plane, woodFloor, 0, 0, 0, 4.6, 5.6, 1, -Math.PI / 2, 0, 0);
    homeFloor.receiveShadow = true;
    k.add('#f4e3cb', 0, 1.3, -2.84, 4.6, 2.66, 0.08);
    k.add('#f1dfc6', -2.34, 1.3, 0, 0.08, 2.66, 5.6);
    k.add('#f1dfc6', 2.34, 1.3, 0, 0.08, 2.66, 5.6);
    k.add('#c9a37c', 0, 0.12, -2.8, 4.6, 0.24, 0.08);
    k.add('#fbf4e6', 0, 2.66, 0, 4.6, 0.06, 5.6);
    k.add('#c9a37c', 0, 2.52, -2.8, 4.6, 0.1, 0.1);
    k.mesh(plane, winMat, 1.05, 1.78, -2.785, 1.5, 1.12, 1);
    k.add('#e9d9bc', 1.05, 1.16, -2.77, 1.78, 0.1, 0.14);
    k.add('#e9d9bc', 1.05, 2.4, -2.77, 1.78, 0.1, 0.14);
    for (const x of [0.3, 1.8]) k.add('#e9d9bc', x, 1.78, -2.77, 0.09, 1.3, 0.14);
    k.add('#e9d9bc', 1.05, 1.78, -2.775, 0.06, 1.12, 0.08);
    k.add('#e9d9bc', 1.05, 1.78, -2.775, 1.5, 0.06, 0.08);
    k.add('#d8b48e', 0.12, 1.8, -2.7, 0.3, 1.56, 0.12);
    k.add('#d8b48e', 1.98, 1.8, -2.7, 0.3, 1.56, 0.12);
    k.add('#c49a6d', 1.05, 2.5, -2.7, 2.3, 0.05, 0.05);
    k.add('#b07d4e', -0.85, 0.75, -2.42, 1.5, 0.06, 0.62);
    for (const x of [-1.56, -0.14]) for (const z of [-2.68, -2.16]) k.add('#91643c', x, 0.36, z, 0.07, 0.72, 0.07);
    k.add('#91643c', -0.85, 0.60, -2.68, 1.35, 0.2, 0.04);
    k.add('#3f6a86', -0.32, 0.80, -2.52, 0.34, 0.04, 0.25);
    k.add('#b45a48', -0.31, 0.84, -2.52, 0.3, 0.035, 0.22);
    k.add('#d9c27a', -0.3, 0.875, -2.53, 0.27, 0.03, 0.2);
    k.add('#dfe6ea', -1.38, 0.85, -2.58, 0.13, 0.14, 0.13);
    for (let i = 0; i < 5; i++) k.add(['#2e3b46', '#9e3f3f', '#2f6b55', '#3a5f8a', '#c08a2e'][i], -1.38 + (i - 2) * 0.02, 0.96, -2.58 + (i % 2) * 0.02, 0.014, 0.16, 0.014, 0, 0, (i - 2) * 0.1);
    k.add('#e8e2d6', -0.18, 0.82, -2.28, 0.11, 0.12, 0.11);
    k.add('#3b3f45', -1.05, 0.80, -2.62, 0.16, 0.02, 0.13);
    k.add('#4b5057', -1.05, 0.94, -2.63, 0.03, 0.28, 0.03, 0.2);
    k.add('#4b5057', -0.99, 1.07, -2.52, 0.28, 0.03, 0.03, -0.35, 0, 0.2);
    k.add('#4b5057', -0.83, 1.06, -2.45, 0.04, 0.06, 0.04);
    k.flush();
    const shadeMat = new T.MeshBasicMaterial({ color: 0xf6e2bd });
    k.mesh(cone, shadeMat, -0.83, 1.07, -2.45, 0.15, 0.13, 0.15, Math.PI, 0, 0);
    k.mesh(plane, new T.MeshLambertMaterial({ map: card.tex }), -0.85, 0.792, -2.36, 0.42, 0.276, 1, -Math.PI / 2, 0, 0);
    k.add('#a87a52', -0.85, 0.46, -1.62, 0.48, 0.06, 0.48);
    k.add('#a87a52', -0.85, 0.77, -1.38, 0.48, 0.54, 0.07, -0.06);
    for (const x of [-1.05, -0.65]) for (const z of [-1.84, -1.4]) k.add('#86603c', x, 0.23, z, 0.05, 0.46, 0.05);
    k.add('#9a6f47', 1.05, 0.40, -2.44, 1.56, 0.12, 0.5);
    k.add('#ead7bd', 1.05, 0.49, -2.44, 1.5, 0.09, 0.46);
    k.add('#d98f6c', 0.45, 0.66, -2.52, 0.36, 0.32, 0.14, 0.2, 0.2, 0.1);
    k.add('#c9a45e', 1.62, 0.66, -2.52, 0.34, 0.3, 0.14, 0.2, -0.2, -0.1);
    for (const x of [0.35, 1.75]) for (const z of [-2.64, -2.24]) k.add('#86603c', x, 0.18, z, 0.06, 0.36, 0.06);
    k.add('#8a6440', -1.72, 0.22, 0.42, 1.0, 0.44, 2.05);
    k.add('#f0e6d6', -1.72, 0.50, 0.42, 0.98, 0.16, 2.03);
    k.add('#d08062', -1.72, 0.60, 0.86, 0.99, 0.09, 1.1);
    k.add('#c9735a', -1.72, 0.60, 0.86, 0.99, 0.1, 1.1);
    k.add('#f6efe2', -1.72, 0.61, -0.42, 0.72, 0.14, 0.42);
    k.add('#8a6440', -1.72, 0.62, -0.62, 1.02, 1.24, 0.08);
    k.add('#8a6440', -1.72, 0.14, 1.47, 1.0, 0.28, 0.08);
    k.add('#a67a4d', 2.14, 0.9, 0.65, 0.3, 1.8, 1.35);
    for (let j = 0; j < 4; j++) {
      k.add('#8c6440', 1.98, 0.14 + j * 0.44, 0.65, 0.05, 0.03, 1.3);
      let zz = 0.05;
      while (zz < 1.22) { const w = 0.05 + Math.random() * 0.035, h = 0.24 + Math.random() * 0.12; k.add(['#a5483f', '#325a70', '#c79a3c', '#4d6e4b', '#7b5a86', '#d8cfbd', '#2f3e48'][Math.floor(Math.random() * 7)], 1.96, 0.16 + j * 0.44 + h / 2, zz + w / 2, 0.17, h, w); zz += w + 0.012; }
    }
    k.add('#c98c6a', 1.9, 1.72, 0.4, 0.2, 0.2, 0.18);
    k.add('#c98c6a', 1.9, 1.86, 0.4, 0.13, 0.13, 0.13);
    k.add('#c98c6a', 1.8, 1.86, 0.4, 0.05, 0.1, 0.1);
    k.add('#c98c6a', 2.0, 1.86, 0.4, 0.05, 0.1, 0.1);
    k.add('#5d3f2c', 2.08, 1.58, 1.18, 0.03, 0.36, 0.03);
    k.flush();
    k.mesh(sph, k.mat('#3d6c8e'), 2.08, 1.36, 1.18, 0.14, 0.14, 0.14);
    const rugTex = tex(512, 440, (g, w, h) => {
      g.fillStyle = '#d9a98c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#c38d72'; g.lineWidth = 18; g.strokeRect(14, 14, w - 28, h - 28);
      g.strokeStyle = '#eed2bb'; g.lineWidth = 4; g.strokeRect(36, 36, w - 72, h - 72);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
        const cx = 90 + i * 84, cy = 88 + j * 88;
        g.fillStyle = (i + j) % 2 ? 'rgba(198,140,110,.55)' : 'rgba(240,214,190,.6)';
        g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx + 26, cy); g.lineTo(cx, cy + 26); g.lineTo(cx - 26, cy); g.closePath(); g.fill();
      }
      const r = rng(5); for (let k = 0; k < 1400; k++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(90,50,30,.05)'; g.fillRect(r() * w, r() * h, 2, 2); }
    });
    const rugMesh = k.mesh(plane, rugTex, 0.3, 0.014, 0.5, 2.05, 1.75, 1, -Math.PI / 2, 0, 0);
    rugMesh.receiveShadow = true;
    k.add('#c98d78', 0.55, 0.09, 0.25, 0.46, 0.14, 0.46, 0, 0.2, 0);
    k.add('#d8b06a', -0.25, 0.09, 0.85, 0.44, 0.14, 0.44, 0, -0.15, 0);
    k.add('#6d5439', -0.6, 1.95, -2.795, 0.55, 0.72, 0.03);
    k.add('#dfe7e6', -0.6, 1.95, -2.775, 0.44, 0.6, 0.02);
    k.add('#96b3b6', -0.6, 1.85, -2.76, 0.3, 0.26, 0.02);
    k.add('#6d5439', -1.28, 2.1, -2.795, 0.28, 0.34, 0.03);
    k.add('#d8c9a8', -1.28, 2.1, -2.775, 0.2, 0.26, 0.02);
    k.add('#6d5439', 2.3, 1.9, -1.2, 0.03, 0.7, 0.5);
    k.add('#d8c9a8', 2.28, 1.9, -1.2, 0.02, 0.58, 0.38);
    k.flush();
    const fairyMat = new T.MeshBasicMaterial({ color: 0xffe6a8 });
    for (let i = 0; i < 17; i++) {
      const x = -2.15 + i * 0.27;
      k.mesh(sph, fairyMat, x, 2.42 - Math.sin((i / 16) * Math.PI) * 0.16, -2.78, 0.022, 0.022, 0.022);
    }
    // 吸顶灯
    k.mesh(cyl, k.mat('#d9cdb8'), 0, 2.6, 0.2, 0.34, 0.06, 0.34);
    const ceilingMat = new T.MeshBasicMaterial({ color: 0xfff3dc });
    k.mesh(sph, ceilingMat, 0, 2.52, 0.2, 0.24, 0.12, 0.24);
    k.flush();
    const ceilingLight = new T.PointLight(0xffe8c8, 0, 7); ceilingLight.position.set(0, 2.35, 0.4); group.add(ceilingLight);
    const plantMat = k.mat('#5c8a54');
    k.mesh(cyl, k.mat('#b5664a'), 2.02, 0.2, -2.42, 0.17, 0.24, 0.17);
    for (const [dx, dy, dz, s] of [[0, 0.36, 0, 0.19], [0.12, 0.46, 0.04, 0.15], [-0.11, 0.47, -0.03, 0.14], [0.02, 0.58, 0.02, 0.11]])
      k.mesh(sph, plantMat, 2.02 + dx, dy, -2.42 + dz, s, s * 0.95, s);

    const lm = moodLights(group, [
      { h: [0xfff1dc, 0xa8927e, 1.0], d: [0xfff0d2, 1.25, [1.4, 3.4, 2.6]] },
      { h: [0xffd3a8, 0x8d7668, 0.78], d: [0xffa564, 1.65, [2.4, 2.2, 2.2]] },
      { h: [0x8b93b4, 0x3d3a48, 0.68], d: [0x7488c0, 0.32, [1.6, 2.6, 2.2]] }
    ]);
    const lamp = new T.PointLight(0xffd49a, 0, 4.5); lamp.position.set(-0.75, 1.12, -2.3); group.add(lamp);
    const fairyLight = new T.PointLight(0xffcf8e, 0, 5); fairyLight.position.set(0.1, 2.2, -2.2); group.add(fairyLight);

    const place = {
      group,
      camera: [-0.85, 1.14, -1.5, 0, -0.2],
      seatCam(n) {
        return [
          [-0.85, 1.14, -1.5, 0, -0.2],
          [1.05, 1.14, -2.24, 1.83, -0.12],
          [-1.6, 1.06, 0.5, -0.5, -0.12],
          [0.3, 0.78, 0.5, 0.2, -0.05]
        ][n] || [-0.85, 1.14, -1.5, 0, -0.2];
      },
      light(i) {
        sky.draw(i); lm.set(i);
        shadeMat.color.set(['#f4e2c0', '#ffe0ac', '#ffe6b6'][i]);
        lamp.intensity = [0.35, 0.6, 2.1][i];
        fairyMat.color.set(['#6b634f', '#8f7757', '#ffe7aa'][i]);
        fairyLight.intensity = [0, 0.2, 0.9][i];
        ceilingMat.color.set(['#fff3dc', '#ffeccf', '#fff0d6'][i]);
        ceilingLight.intensity = [0.35, 0.55, 1.3][i];
      },
      board: card.board, countdown: card.clock
    };
    out.home = place;
  })();

  // ════════════════════════════ 图书馆 ════════════════════════════
  (function libraryScene() {
    const group = new T.Group(); group.visible = false; world.add(group);
    const k = kit(group), sky = skyTex(), card = cardTex();
    const winMat = new T.MeshBasicMaterial({ map: sky.tex });
    const BOOKS = ['#8b3f35', '#2f5a70', '#b88a3a', '#476a4a', '#6f4f7a', '#b9ae98', '#2c3a44', '#9d5a3c', '#3f6a78', '#c9b06a'];
    const libWood = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#5b4534'; g.fillRect(0, 0, w, h);
      const r = rng(21);
      for (let row = 0; row < 14; row++) {
        const y0 = row * h / 14, hh = h / 14;
        g.fillStyle = ['#614a38', '#584232', '#67503c', '#5d4735'][row % 4]; g.fillRect(0, y0, w, hh);
        for (let k = 0; k < 20; k++) { g.strokeStyle = r() < .5 ? 'rgba(255,220,170,.07)' : 'rgba(30,18,8,.22)'; g.lineWidth = .6 + r(); g.beginPath(); const yy = y0 + r() * hh; g.moveTo(0, yy); g.lineTo(w, yy + (r() - .5) * 2); g.stroke(); }
        g.fillStyle = 'rgba(28,16,8,.6)'; g.fillRect(0, y0 + hh - 1.5, w, 1.5);
      }
    });
    const libFloor = k.mesh(plane, libWood, 0, 0, 0, 8.4, 8.4, 1, -Math.PI / 2, 0, 0); libFloor.receiveShadow = true;
    const libRug = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#3e5a53'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#c7b58c'; g.lineWidth = 14; g.strokeRect(18, 18, w - 36, h - 36);
      g.strokeStyle = '#7f9a8e'; g.lineWidth = 4; g.strokeRect(40, 40, w - 80, h - 80);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        const cx = 70 + i * 62, cy = 70 + j * 62; g.strokeStyle = 'rgba(186,205,190,.35)'; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, cy, 12, 0, 6.283); g.stroke();
      }
    });
    const libRugMesh = k.mesh(plane, libRug, 0, 0.01, 0.2, 6.4, 6.0, 1, -Math.PI / 2, 0, 0); libRugMesh.receiveShadow = true;
    k.add('#e6dccb', 0, 1.7, -4.05, 8.4, 3.4, 0.1);
    k.add('#e2d8c6', -4.05, 1.7, 0, 0.1, 3.4, 8.4);
    k.add('#e2d8c6', 4.05, 1.7, 0, 0.1, 3.4, 8.4);
    k.add('#efe9dd', 0, 3.42, 0, 8.4, 0.08, 8.4);
    k.add('#6d4f38', 0, 0.16, -3.94, 8.2, 0.32, 0.12);
    for (const x of [-2.3, 0, 2.3]) {
      k.mesh(plane, winMat, x, 2.02, -3.99, 1.15, 2.05, 1);
      k.add('#d9cfbd', x, 0.95, -3.95, 1.35, 0.1, 0.16);
      k.add('#d9cfbd', x, 3.08, -3.95, 1.35, 0.1, 0.16);
      for (const sx of [-0.6, 0.6]) k.add('#d9cfbd', x + sx, 2.02, -3.95, 0.09, 2.2, 0.16);
      k.add('#d9cfbd', x, 2.02, -3.95, 0.05, 2.05, 0.08);
      k.add('#d9cfbd', x, 2.55, -3.95, 1.2, 0.05, 0.08);
      k.add('#d9cfbd', x, 1.45, -3.95, 1.2, 0.05, 0.08);
    }
    for (const side of [-1, 1]) {
      const xs = side * 3.74;
      for (let u = 0; u < 5; u++) {
        const zc = -2.4 + u * 1.2;
        k.add('#5a3e2a', xs - side * 0.17, 1.3, zc, 0.04, 2.6, 1.2);
        for (const zz of [-0.6, 0.6]) k.add('#6d4a31', xs, 1.3, zc + zz, 0.36, 2.6, 0.05);
        for (let j = 0; j < 6; j++) {
          k.add('#6d4a31', xs, 0.07 + j * 0.43, zc, 0.36, 0.035, 1.2);
          if (j === 5) break;
          let zz = zc - 0.55;
          while (zz < zc + 0.5) { const w = 0.045 + Math.random() * 0.05, h = 0.25 + Math.random() * 0.1; k.add(BOOKS[Math.floor(Math.random() * BOOKS.length)], xs, 0.09 + j * 0.43 + h / 2, zz + w / 2, 0.23, h, w); zz += w + 0.012; }
        }
      }
      k.add('#6d4a31', xs, 2.61, 0, 0.4, 0.06, 6.2);
    }
    for (const x of [-1.15, 1.15]) {
      k.add('#5a3e2a', x, 1.45, -3.96, 0.9, 2.9, 0.04);
      for (const xx of [-0.45, 0.45]) k.add('#6d4a31', x + xx, 1.45, -3.8, 0.05, 2.9, 0.32);
      for (let j = 0; j < 6; j++) {
        k.add('#6d4a31', x, 0.07 + j * 0.48, -3.8, 0.9, 0.035, 0.32);
        if (j === 5) break;
        let xx = x - 0.4;
        while (xx < x + 0.38) { const w = 0.045 + Math.random() * 0.05, h = 0.26 + Math.random() * 0.12; k.add(BOOKS[Math.floor(Math.random() * BOOKS.length)], xx + w / 2, 0.09 + j * 0.48 + h / 2, -3.8, w, h, 0.23); xx += w + 0.012; }
      }
    }
    // 长阅览桌（加长到 3.9m，可坐 10 人）
    k.add('#7a5438', 0, 0.76, -0.9, 3.9, 0.08, 1.05);
    k.add('#684732', 0, 0.69, -0.9, 3.7, 0.07, 0.86);
    for (const x of [-1.75, 1.75]) for (const z of [-1.33, -0.47]) k.add('#5d3f2c', x, 0.37, z, 0.09, 0.74, 0.09);
    const shadeMat = new T.MeshBasicMaterial({ color: 0x2e6a4c });
    const bulbMat = new T.MeshBasicMaterial({ color: 0xf7e4b0 });
    for (const x of [-1.35, -0.45, 0.45, 1.35]) {
      k.mesh(cyl, k.mat('#b08d4c'), x, 0.815, -0.98, 0.07, 0.03, 0.07);
      k.mesh(cyl, k.mat('#b08d4c'), x, 0.96, -0.98, 0.014, 0.3, 0.014);
      k.mesh(cube, shadeMat, x, 1.115, -0.95, 0.30, 0.085, 0.15);
      k.mesh(cube, bulbMat, x, 1.065, -0.95, 0.24, 0.018, 0.1);
    }
    k.add('#7a3f35', -0.95, 0.815, -0.62, 0.3, 0.045, 0.22);
    k.add('#33566a', -0.93, 0.855, -0.62, 0.27, 0.035, 0.2);
    k.add('#c2a44e', 1.05, 0.815, -1.12, 0.26, 0.04, 0.2);
    k.add('#8a4a3a', 1.5, 0.815, -0.6, 0.26, 0.04, 0.2);
    k.flush();
    k.mesh(plane, new T.MeshLambertMaterial({ map: card.tex }), 0, 0.803, -0.6, 0.48, 0.315, 1, -Math.PI / 2, 0, 0);
    function chair(x, z, yaw) {
      const bx = -Math.sin(yaw), bz = -Math.cos(yaw); // 靠背在面向的反方向
      k.add('#6a4a30', x, 0.45, z, 0.46, 0.05, 0.46);
      k.add('#6a4a30', x + bx * 0.21, 0.74, z + bz * 0.21, 0.46, 0.52, 0.06);
      for (const sx of [-0.2, 0.2]) for (const sz of [-0.2, 0.2]) k.add('#5a3e2a', x + sx, 0.22, z + sz, 0.045, 0.45, 0.045);
    }
    const seatPos = [];
    for (const x of [-1.35, -0.45, 0.45, 1.35]) { chair(x, -1.68, 0); seatPos.push({ x, z: -1.56, yaw: Math.PI, pyaw: 0 }); }
    for (const x of [-1.35, -0.45, 0.45, 1.35]) { chair(x, -0.12, Math.PI); seatPos.push({ x, z: -0.24, yaw: 0, pyaw: Math.PI }); }
    chair(-2.32, -0.9, -Math.PI / 2); seatPos.push({ x: -2.18, z: -0.9, yaw: -Math.PI / 2, pyaw: Math.PI / 2 });
    chair(2.32, -0.9, Math.PI / 2); seatPos.push({ x: 2.18, z: -0.9, yaw: Math.PI / 2, pyaw: -Math.PI / 2 });
    k.add('#5d3f2c', 2.3, 0.72, 1.2, 0.5, 0.05, 0.5);
    k.add('#5d3f2c', 2.3, 0.36, 1.2, 0.07, 0.72, 0.07);
    k.flush();
    k.mesh(sph, k.mat('#3d6c8e'), 2.3, 1.02, 1.2, 0.2, 0.2, 0.2);
    k.mesh(cyl, k.mat('#b08d4c'), 2.3, 0.81, 1.2, 0.12, 0.03, 0.12);

    // 读者（4 人，避开选中的座位）
    const people = new Map();
    const libPeople = [
      [4, '#52677d', '#3d342a', '#c9b98e'], [6, '#7a5a52', '#1f1a16', '#3f6a86'],
      [7, '#4f6b58', '#4a3a2c', null], [2, '#8a744f', '#221b18', '#d9c27a']
    ];
    for (const [idx, shirt, hair, book] of libPeople) {
      const p = seatPos[idx];
      const px = idx === 8 ? p.x - 0.14 : idx === 9 ? p.x + 0.14 : p.x;
      const pz = idx < 4 ? p.z - 0.12 : idx < 8 ? p.z + 0.12 : p.z;
      people.set(idx, seated(group, px, pz, p.pyaw, { shirt, hair, book }));
    }

    const lm = moodLights(group, [
      { h: [0xfff3df, 0xa2937f, 0.95], d: [0xfff0d4, 1.35, [-3, 3.6, 2.4]] },
      { h: [0xffd3a8, 0x8a7468, 0.72], d: [0xffa45e, 1.7, [-3.4, 2.6, 2.2]] },
      { h: [0x8a92b2, 0x3c3a48, 0.62], d: [0x7b90ca, 0.32, [-3.2, 2.6, 2.2]] }
    ]);
    const lamps = [];
    for (const x of [-0.9, 0.9]) { const p = new T.PointLight(0xffd98f, 0, 5.5); p.position.set(x, 1.02, -0.9); group.add(p); lamps.push(p); }

    const place = {
      group,
      camera: [0, 1.2, 1.5, 0, -0.2],
      seatCam(n) {
        const p = seatPos[n] || seatPos[0];
        return [p.x, 1.2, p.z, p.yaw, -0.26];
      },
      light(i) {
        sky.draw(i); lm.set(i);
        shadeMat.color.set(['#2f6a4c', '#2f6a4c', '#3f8a62'][i]);
        bulbMat.color.set(['#f3e2b0', '#f6e0a6', '#ffedb8'][i]);
        lamps.forEach(p => p.intensity = [0.5, 0.85, 2.2][i]);
      },
      board: card.board, countdown: card.clock
    };
    seatBinder(place, people);
    out.library = place;
  })();

  // ════════════════════════════ 咖啡厅 ════════════════════════════
  (function cafeScene() {
    const group = new T.Group(); group.visible = false; world.add(group);
    const k = kit(group), sky = skyTex(), card = cardTex();
    const winMat = new T.MeshBasicMaterial({ map: sky.tex });
    const cafeFloor = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#8c6446'; g.fillRect(0, 0, w, h);
      const r = rng(33);
      for (let row = 0; row < 16; row++) {
        const y0 = row * h / 16, hh = h / 16, off = (row % 2) * w * .25;
        g.fillStyle = ['#93694a', '#865e41', '#9a6f4e', '#805a3e'][row % 4]; g.fillRect(0, y0, w, hh);
        g.fillStyle = 'rgba(50,28,12,.55)'; g.fillRect(0, y0 + hh - 1.6, w, 1.6);
        g.fillRect(off, y0, 2, hh); g.fillRect((off + w * .5) % w, y0, 2, hh);
        for (let k = 0; k < 16; k++) { g.strokeStyle = r() < .5 ? 'rgba(255,220,170,.08)' : 'rgba(40,22,8,.15)'; g.lineWidth = .6 + r(); g.beginPath(); g.moveTo(0, y0 + r() * hh); g.lineTo(w, y0 + r() * hh); g.stroke(); }
      }
    });
    const cafeF = k.mesh(plane, cafeFloor, 0, 0, 0, 6.3, 6.3, 1, -Math.PI / 2, 0, 0); cafeF.receiveShadow = true;
    k.add('#e3cfb4', 0, 1.95, -3.54, 6.3, 1.75, 0.08);
    k.add('#33514a', 0, 0.52, -3.5, 6.3, 1.05, 0.1);
    k.add('#e0ccb1', -3.04, 1.4, 0, 0.08, 2.8, 6.3);
    k.add('#e0ccb1', 3.04, 1.4, 0, 0.08, 2.8, 6.3);
    k.add('#33514a', -3.0, 0.52, 0, 0.08, 1.05, 6.3);
    k.add('#33514a', 3.0, 0.52, 0, 0.08, 1.05, 6.3);
    k.add('#f1e8d8', 0, 2.84, 0, 6.3, 0.07, 6.3);
    k.add('#a67a50', 0, 1.06, -3.44, 6.1, 0.05, 0.06);
    k.mesh(plane, winMat, -2.98, 1.72, -0.55, 3.3, 1.5, 1, 0, Math.PI / 2, 0);
    for (const z of [-2.2, -0.55, 1.1]) k.add('#3a3f3c', -2.95, 1.72, z, 0.08, 1.62, 0.09);
    k.add('#3a3f3c', -2.95, 0.92, -0.55, 0.08, 0.1, 3.3);
    k.add('#3a3f3c', -2.95, 2.5, -0.55, 0.08, 0.1, 3.3);
    k.add('#3a3f3c', -2.95, 1.72, -0.55, 0.05, 1.5, 0.06);
    for (let i = 0; i < 10; i++) k.add(i % 2 ? '#f0e9dc' : '#b5544a', -2.82, 2.62 - Math.sin(0.5) * 0.36, -2.15 + i * 0.34, 0.5, 0.03, 0.34, 0, 0, 0.5);
    k.add('#33514a', 1.4, 0.51, -3.1, 2.8, 0.98, 0.58);
    k.add('#a67a50', 1.4, 1.04, -3.08, 2.92, 0.07, 0.68);
    for (let i = 0; i < 9; i++) k.add('#2b4640', 0.2 + i * 0.3, 0.52, -2.80, 0.03, 0.9, 0.03);
    k.add('#c4c9ce', 2.08, 1.25, -3.12, 0.66, 0.36, 0.44);
    k.add('#9aa1a8', 2.08, 1.455, -3.12, 0.7, 0.05, 0.48);
    k.add('#3b4046', 2.08, 1.3, -2.9, 0.5, 0.2, 0.02);
    for (const x of [1.9, 2.26]) k.add('#4a5058', x, 1.18, -2.88, 0.08, 0.11, 0.07);
    k.add('#8e969e', 1.76, 1.22, -2.86, 0.035, 0.26, 0.035, 0, 0, 0.25);
    k.add('#3b4046', 2.08, 1.09, -2.9, 0.6, 0.03, 0.2);
    const glass = new T.MeshLambertMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.24 });
    k.add('#a67a50', 0.55, 1.12, -3.1, 0.72, 0.09, 0.5);
    k.mesh(cube, glass, 0.55, 1.37, -3.1, 0.68, 0.44, 0.46);
    k.add('#c9924e', 0.4, 1.19, -3.1, 0.16, 0.07, 0.2);
    k.add('#b77b3f', 0.7, 1.19, -3.12, 0.14, 0.06, 0.18);
    k.add('#d8b06a', 0.46, 1.42, -3.1, 0.15, 0.07, 0.16);
    k.add('#c9924e', 0.72, 1.42, -3.12, 0.14, 0.07, 0.16);
    for (const x of [1.28, 1.4, 1.52]) k.add('#eee9df', x, 1.12, -3.18, 0.08, 0.09, 0.08);
    const bulbMat = new T.MeshBasicMaterial({ color: 0xffe6b0 });
    const pendants = [];
    for (const [x, z] of [[-1.45, -1.05], [0.35, -0.95], [1.75, -0.75]]) {
      k.mesh(cyl, k.mat('#2c3a35'), x, 2.42, z, 0.008, 0.8, 0.008);
      k.add('#2c3a35', x, 2.02, z, 0.012, 0.12, 0.012);
      k.mesh(cone, k.mat('#2c3a35'), x, 1.95, z, 0.2, 0.16, 0.2);
      k.mesh(sph, bulbMat, x, 1.89, z, 0.055, 0.055, 0.055);
      pendants.push([x, z]);
    }
    const tables = [[0.35, -1.0], [-1.55, -1.1], [1.85, -0.35]];
    for (const [x, z] of tables) {
      k.mesh(cyl, k.mat('#9a6f48'), x, 0.745, z, 0.4, 0.04, 0.4);
      k.mesh(cyl, k.mat('#3a3f3c'), x, 0.37, z, 0.04, 0.71, 0.04);
      k.mesh(cyl, k.mat('#3a3f3c'), x, 0.02, z, 0.22, 0.035, 0.22);
    }
    function chair(x, z, yaw) {
      const bx = -Math.sin(yaw), bz = -Math.cos(yaw);
      k.add('#7b5838', x, 0.45, z, 0.42, 0.05, 0.42);
      k.add('#7b5838', x + bx * 0.19, 0.72, z + bz * 0.19, 0.42, 0.44, 0.05);
      for (const sx of [-0.18, 0.18]) for (const sz of [-0.18, 0.18]) k.add('#3a3f3c', x + sx, 0.22, z + sz, 0.035, 0.44, 0.035);
    }
    // 9 个座位：每桌 3 把椅子；yaw 是人面向桌心的方向
    const seatDefs = [
      { x: 0.35, z: -1.6, yaw: 0 }, { x: -0.28, z: -0.72, yaw: Math.PI / 2 }, { x: 0.98, z: -0.72, yaw: -Math.PI / 2 },
      { x: -1.55, z: -1.7, yaw: 0 }, { x: -2.18, z: -0.82, yaw: Math.PI / 2 }, { x: -0.92, z: -0.82, yaw: -Math.PI / 2 },
      { x: 1.85, z: -0.95, yaw: 0 }, { x: 1.22, z: -0.07, yaw: Math.PI / 2 }, { x: 2.48, z: -0.07, yaw: -Math.PI / 2 }
    ];
    for (const s of seatDefs) chair(s.x, s.z, s.yaw);
    for (const [x, z, s] of [[-2.55, 1.65, 1.0], [2.55, 1.65, 0.8]]) {
      k.mesh(cyl, k.mat('#b5664a'), x, 0.22 * s, z, 0.2 * s, 0.42 * s, 0.2 * s);
      k.mesh(sph, k.mat('#4b7a4c'), x, 0.62 * s, z, 0.3 * s, 0.34 * s, 0.3 * s);
      k.mesh(sph, k.mat('#568a55'), x + 0.16 * s, 0.78 * s, z + 0.06 * s, 0.22 * s, 0.26 * s, 0.22 * s);
      k.mesh(sph, k.mat('#447044'), x - 0.15 * s, 0.8 * s, z - 0.05 * s, 0.2 * s, 0.24 * s, 0.2 * s);
    }
    k.flush();
    k.mesh(plane, new T.MeshLambertMaterial({ map: card.tex }), 0.28, 0.772, -0.97, 0.46, 0.3, 1, -Math.PI / 2, 0.12, 0);
    k.mesh(cyl, k.mat('#efe9df'), 0.72, 0.80, -0.86, 0.07, 0.09, 0.07);
    k.mesh(cyl, k.mat('#6b4630'), 0.72, 0.845, -0.86, 0.058, 0.012, 0.058);
    const mc = document.createElement('canvas'); mc.width = 640; mc.height = 320; const mg = mc.getContext('2d');
    mg.fillStyle = '#24332f'; mg.fillRect(0, 0, 640, 320); mg.strokeStyle = '#8a6b47'; mg.lineWidth = 12; mg.strokeRect(8, 8, 624, 304);
    mg.fillStyle = '#f0ead8'; mg.font = 'bold 52px Georgia,serif'; mg.fillText('CAFÉ', 36, 78);
    mg.font = '30px "Kaiti SC","PingFang SC",sans-serif'; mg.fillStyle = '#f5e7c4';
    ['拿铁 Latte', '美式 Americano', '手冲 Pour Over', '燕麦拿铁 Oat'].forEach((t, i) => mg.fillText(t, 40, 136 + i * 44));
    mg.fillStyle = '#e8d9b0'; mg.font = '28px Georgia,serif';
    ['28', '22', '32', '30'].forEach((p, i) => mg.fillText(p, 530, 136 + i * 44));
    const menuTex = new T.CanvasTexture(mc); menuTex.colorSpace = T.SRGBColorSpace;
    k.mesh(plane, new T.MeshBasicMaterial({ map: menuTex }), 1.25, 2.05, -3.47, 1.5, 0.75, 1);

    // 顾客（4 人）
    const people = new Map();
    const guests = [[0, '#5a6f86', '#2a211d'], [4, '#8a5a4a', '#3d2c22'], [6, '#4f6b58', '#221b18'], [2, '#9a7a4f', '#4a3a2c']];
    for (const [idx, shirt, hair] of guests) {
      const s = seatDefs[idx];
      people.set(idx, seated(group, s.x, s.z, s.yaw, { shirt, hair, book: idx === 4 ? '#c9b98e' : null }));
    }

    const lm = moodLights(group, [
      { h: [0xfff1dd, 0x9b8a7a, 0.95], d: [0xffefd0, 1.3, [-3.2, 3.4, 2.4]] },
      { h: [0xffd2a4, 0x8d7464, 0.72], d: [0xffa25c, 1.7, [-3.4, 2.4, 2.2]] },
      { h: [0x8a8fac, 0x3c3744, 0.64], d: [0x7688c0, 0.30, [-3.0, 2.6, 2.2]] }
    ]);
    const lamps = pendants.map(([x, z]) => { const p = new T.PointLight(0xffcf8e, 0, 5.5); p.position.set(x, 1.82, z); group.add(p); return p; });

    const place = {
      group,
      camera: [0.35, 1.16, 0.35, 0.04, -0.27],
      seatCam(n) {
        const s = seatDefs[n] || seatDefs[0];
        return [s.x, 1.16, s.z, s.yaw + Math.PI, -0.28];
      },
      light(i) {
        sky.draw(i); lm.set(i);
        bulbMat.color.set(['#f7e3b4', '#ffd995', '#ffdf9e'][i]);
        lamps.forEach(p => p.intensity = [0.6, 0.9, 2.3][i]);
      },
      board: card.board, countdown: card.clock
    };
    seatBinder(place, people);
    out.cafe = place;
  })();

  return out;
}
