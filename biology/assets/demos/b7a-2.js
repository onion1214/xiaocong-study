/* 生物七上 第二单元 第2-4章 知识点动画（动物的类群 / 微生物 / 生物分类的方法）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', pink: '#DB2777', amber: '#f59e0b', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff', white: '#ffffff' };
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  var EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

  function bg(g, w, h) { g.fillStyle = C.bg; g.fillRect(0, 0, w, h); }
  function txt(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = color || C.sub; g.textAlign = align || 'left'; g.textBaseline = 'middle';
    g.fillText(String(str), x, y);
  }
  function halo(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '800') + ' ' + (size || 12) + 'px ' + FONT;
    g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.strokeText(String(str), x, y);
    g.fillStyle = color || C.ink; g.fillText(String(str), x, y);
  }
  function rr(g, x, y, w, h, r, fill, stroke, lw) {
    D.rr(g, x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
  }
  function circ(g, x, y, r, fill, stroke, lw) { D.circle(g, x, y, r, fill, stroke, lw); }
  function ln(g, x1, y1, x2, y2, color, width, dash) { D.line(g, x1, y1, x2, y2, color, width, dash); }
  function arr(g, x1, y1, x2, y2, color, width) { D.arrow(g, x1, y1, x2, y2, color, width); }
  function bigEmoji(g, emoji, x, y, size) {
    g.save(); g.font = (size || 30) + 'px ' + EMOJI; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(emoji, x, y); g.restore();
  }
  function tag(g, str, x, y, bgc, fg, size, anchor) {
    size = size || 11; g.font = '700 ' + size + 'px ' + FONT;
    var tw = g.measureText(str).width, pw = tw + 14, ph = size + 9;
    var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x);
    rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe');
    txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700');
    return pw;
  }
  function wrap(g, str, x, y, maxW, lh, size, color, weight) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = color || C.sub; g.textAlign = 'left'; g.textBaseline = 'middle';
    var line = '', yy = y;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (line && g.measureText(line + ch).width > maxW) { g.fillText(line, x, yy); line = ch; yy += lh; }
      else line += ch;
    }
    if (line) g.fillText(line, x, yy);
    return yy;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function panel(g, x, y, w, h) { rr(g, x, y, w, h, 12, '#ffffff', '#e2e8f0', 1.5); }
  function rng(seed) {
    var s = seed || 1;
    return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  }
  function card(g, x, y, w, h, label, value, color) {
    rr(g, x, y, w, h, 10, '#ffffff', '#e2e8f0', 1.5);
    txt(g, label, x + 10, y + 14, 10.5, C.muted, 'left', '700');
    wrap(g, value, x + 10, y + 32, w - 20, 15, 12, color || C.ink, '800');
  }

  /* ============================================================
     b7a-u2-ch2-l1 给无脊椎动物找类群
     ============================================================ */
  DEMOS['b7a-u2-ch2-l1'] = function (container, ctx) {
    var ANIMALS = {
      jelly: { name: '水母', group: '刺胞动物', sym: '辐射对称', seg: '不分节', surface: '体表有刺细胞', color: C.cyan },
      worm: { name: '蚯蚓', group: '环节动物', sym: '两侧对称', seg: '由许多体节组成', surface: '靠刚毛辅助运动', color: '#b45309' },
      snail: { name: '蜗牛', group: '软体动物', sym: '两侧对称', seg: '不分节', surface: '身体柔软，有贝壳', color: C.purple },
      locust: { name: '蝗虫', group: '节肢动物（昆虫）', sym: '两侧对称', seg: '身体和附肢分节', surface: '体表有外骨骼', color: C.green },
      star: { name: '海星', group: '棘皮动物', sym: '成体辐射对称', seg: '不分节', surface: '体表有棘，生活在海洋', color: C.orange }
    };
    var order = ['jelly', 'worm', 'snail', 'locust', 'star'];
    var lastT = 0, autoT = 0;
    function calc(s) { return ANIMALS[s.animal] || ANIMALS.jelly; }
    function symLines(g, cx, cy, r, radial) {
      g.save(); g.strokeStyle = 'rgba(37,99,235,0.28)'; g.lineWidth = 1.4; g.setLineDash([4, 4]);
      if (radial) {
        for (var i = 0; i < 4; i++) { var a = i * Math.PI / 4; ln(g, cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 'rgba(37,99,235,0.28)', 1.4, [4, 4]); }
      } else { ln(g, cx, cy - r, cx, cy + r, 'rgba(37,99,235,0.28)', 1.4, [4, 4]); }
      g.restore();
    }
    function drawJelly(g, cx, cy, sc, t) {
      var s = sc; symLines(g, cx, cy, s * 1.1, true);
      for (var i = 0; i < 5; i++) {
        var tx = cx - s * 0.55 + i * s * 0.275;
        g.save(); g.strokeStyle = 'rgba(8,145,178,0.75)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath();
        g.moveTo(tx, cy + s * 0.1);
        for (var k = 1; k <= 10; k++) g.lineTo(tx + Math.sin(t * 2.6 + i * 1.2 + k * 0.55) * s * 0.1, cy + s * 0.1 + k * s * 0.1);
        g.stroke(); g.restore();
      }
      g.save(); g.beginPath(); g.ellipse(cx, cy - s * 0.18, s * 0.78, s * 0.58, 0, Math.PI, 0); g.closePath();
      g.fillStyle = 'rgba(103,232,249,0.72)'; g.fill(); g.strokeStyle = '#0891B2'; g.lineWidth = 2.2; g.stroke(); g.restore();
      g.save(); g.globalAlpha = 0.45; circ(g, cx, cy - s * 0.32, s * 0.3, '#a5f3fc'); g.restore();
      for (var j = 0; j < 5; j++) circ(g, cx - s * 0.45 + j * s * 0.225, cy - s * 0.1, 2.2, '#0e7490');
      halo(g, '伞状体', cx + s * 0.9, cy - s * 0.55, 10.5, C.cyan, 'left', '700');
      halo(g, '触手', cx + s * 0.9, cy + s * 0.45, 10.5, C.cyan, 'left', '700');
    }
    function drawWorm(g, cx, cy, sc, t) {
      var s = sc; symLines(g, cx, cy, s * 1.05, false);
      for (var i = 0; i < 9; i++) {
        var x = cx - s * 0.92 + i * s * 0.23;
        var y = cy + Math.sin(i * 0.72 + t * 2.2) * s * 0.16;
        g.save(); g.translate(x, y); g.rotate(Math.cos(i * 0.72 + t * 2.2) * 0.22);
        g.beginPath(); g.ellipse(0, 0, s * 0.135, s * 0.2, 0, 0, Math.PI * 2);
        g.fillStyle = i === 0 ? '#d97706' : '#f4a261'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1.2; g.stroke(); g.restore();
      }
      circ(g, cx - s * 1.02, cy + Math.sin(t * 2.2) * s * 0.1, s * 0.075, '#7c2d12');
      for (var k = 0; k < 4; k++) ln(g, cx - s * 0.6 + k * s * 0.38, cy + s * 0.2, cx - s * 0.6 + k * s * 0.38, cy + s * 0.28, '#92400e', 1.4);
      halo(g, '体节', cx + s * 0.75, cy - s * 0.5, 10.5, '#b45309', 'left', '700');
      halo(g, '刚毛', cx + s * 0.75, cy + s * 0.55, 10.5, '#b45309', 'left', '700');
    }
    function drawSnail(g, cx, cy, sc, t) {
      var s = sc; symLines(g, cx, cy, s * 1.1, false);
      g.save(); g.beginPath(); g.ellipse(cx, cy + s * 0.5, s * 0.95, s * 0.28, 0, 0, Math.PI * 2);
      g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1.8; g.stroke(); g.restore();
      g.save(); g.beginPath(); g.moveTo(cx - s * 0.1, cy + s * 0.4); g.quadraticCurveTo(cx - s * 0.75, cy + s * 0.4, cx - s * 0.82, cy - s * 0.05);
      g.quadraticCurveTo(cx - s * 0.8, cy - s * 0.38, cx - s * 0.55, cy - s * 0.32); g.lineTo(cx - s * 0.5, cy + s * 0.2); g.closePath();
      g.fillStyle = '#fef3c7'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1.8; g.stroke(); g.restore();
      circ(g, cx - s * 0.82, cy - s * 0.16, s * 0.09, '#78350f');
      ln(g, cx - s * 0.78, cy - s * 0.42, cx - s * 0.9, cy - s * 0.68, '#78350f', 1.8); ln(g, cx - s * 0.72, cy - s * 0.42, cx - s * 0.68, cy - s * 0.72, '#78350f', 1.8);
      circ(g, cx - s * 0.9, cy - s * 0.7, s * 0.045, '#78350f'); circ(g, cx - s * 0.67, cy - s * 0.74, s * 0.045, '#78350f');
      var rot = Math.sin(t * 0.8) * 0.06; g.save(); g.translate(cx + s * 0.18, cy - s * 0.05); g.rotate(rot);
      circ(g, 0, 0, s * 0.55, '#fcd34d', '#b45309', 2.2);
      g.strokeStyle = '#92400e'; g.lineWidth = 2; g.beginPath();
      for (var i = 0; i <= 36; i++) { var a = i * 0.32, r = s * 0.055 + i * s * 0.0125; var px = Math.cos(a) * r, py = Math.sin(a) * r; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.stroke(); g.restore();
      halo(g, '贝壳', cx + s * 0.85, cy - s * 0.55, 10.5, C.purple, 'left', '700');
      halo(g, '足', cx + s * 0.85, cy + s * 0.62, 10.5, C.purple, 'left', '700');
    }
    function drawLocust(g, cx, cy, sc, t) {
      var s = sc; symLines(g, cx, cy, s * 1.1, false);
      var hop = Math.abs(Math.sin(t * 2.4)) * s * 0.12; var y0 = cy - hop;
      for (var i = 0; i < 3; i++) {
        var lx = cx - s * 0.35 + i * s * 0.32;
        ln(g, lx, y0 + s * 0.18, lx - s * 0.12, y0 + s * 0.58, '#166534', 2.2); ln(g, lx - s * 0.12, y0 + s * 0.58, lx + s * 0.06, y0 + s * 0.76, '#166534', 2.2);
      }
      ln(g, cx - s * 0.4, y0 + s * 0.14, cx - s * 0.72, y0 + s * 0.44, '#166534', 2.2); ln(g, cx - s * 0.5, y0 + s * 0.12, cx - s * 0.78, y0 + s * 0.18, '#166534', 2.2);
      g.save(); g.beginPath(); g.ellipse(cx + s * 0.15, y0 + s * 0.08, s * 0.5, s * 0.22, -0.1, 0, Math.PI * 2); g.fillStyle = '#86efac'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.8; g.stroke(); g.restore();
      for (var k = 0; k < 4; k++) ln(g, cx - s * 0.1 + k * s * 0.16, y0 - s * 0.1, cx - s * 0.1 + k * s * 0.16, y0 + s * 0.24, '#15803d', 1.2);
      g.save(); g.beginPath(); g.ellipse(cx + s * 0.12, y0 - s * 0.14, s * 0.46, s * 0.12, -0.32, 0, Math.PI * 2); g.fillStyle = 'rgba(187,247,208,0.8)'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.2; g.stroke(); g.restore();
      circ(g, cx - s * 0.46, y0 - s * 0.02, s * 0.2, '#4ade80', '#15803d', 1.8);
      circ(g, cx - s * 0.54, y0 - s * 0.08, s * 0.055, '#0f172a');
      ln(g, cx - s * 0.6, y0 - s * 0.16, cx - s * 0.95, y0 - s * 0.44, '#166534', 1.8); ln(g, cx - s * 0.58, y0 - s * 0.12, cx - s * 0.9, y0 - s * 0.18, '#166534', 1.8);
      halo(g, '外骨骼', cx + s * 0.85, cy - s * 0.55, 10.5, C.green, 'left', '700');
      halo(g, '三对足', cx + s * 0.85, cy + s * 0.55, 10.5, C.green, 'left', '700');
    }
    function drawStar(g, cx, cy, sc, t) {
      var s = sc; symLines(g, cx, cy, s * 1.15, true);
      var R = s * (0.95 + 0.03 * Math.sin(t * 2)), r = R * 0.42, rot = Math.sin(t * 0.5) * 0.08;
      g.save(); g.beginPath();
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + rot + i * Math.PI / 5; var rad = i % 2 === 0 ? R : r; var px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.closePath(); g.fillStyle = '#fdba74'; g.fill(); g.strokeStyle = '#c2410c'; g.lineWidth = 2.2; g.stroke(); g.restore();
      for (var k = 0; k < 5; k++) { var a2 = -Math.PI / 2 + rot + k * 2 * Math.PI / 5; for (var j = 1; j <= 3; j++) { var rr2 = R * (0.35 + j * 0.18); circ(g, cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2, 2.2, '#c2410c'); } }
      circ(g, cx, cy, s * 0.12, '#fb923c', '#c2410c', 1.6);
      halo(g, '体表有棘', cx + s * 0.9, cy - s * 0.6, 10.5, C.orange, 'left', '700');
    }
    function drawAnimal(g, key, cx, cy, sc, t) {
      if (key === 'jelly') drawJelly(g, cx, cy, sc, t);
      else if (key === 'worm') drawWorm(g, cx, cy, sc, t);
      else if (key === 'snail') drawSnail(g, cx, cy, sc, t);
      else if (key === 'locust') drawLocust(g, cx, cy, sc, t);
      else drawStar(g, cx, cy, sc, t);
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '点击水母、蚯蚓、蜗牛、蝗虫和海星，比较它们的对称方式、身体分节和外骨骼',
        draw: function (g, w, h, s, t) {
          var a = calc(s); var key = ANIMALS[s.animal] ? s.animal : 'jelly';
          bg(g, w, h);
          txt(g, '给无脊椎动物找类群', 14, 18, 14, C.ink, 'left', '800');
          tag(g, a.name, w - 12, 18, hexA(a.color, 0.15), a.color, 11, 'right');
          var sc = clamp(w * 0.14, 40, 56);
          drawAnimal(g, key, w / 2, 92, sc, t);
          txt(g, a.name + ' · ' + a.group, w / 2, 150, 12, a.color, 'center', '800');
          var cw = (w - 36) / 2, ch = 58, x0 = 14, y0 = 166;
          var items = [['类群', a.group], ['对称方式', a.sym], ['身体分节', a.seg], ['体表与运动', a.surface]];
          for (var i = 0; i < 4; i++) {
            var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 8);
            card(g, x, y, cw, ch, items[i][0], items[i][1], a.color);
          }
          txt(g, '点上面的动物按钮换一种；虚线表示身体的对称方式', w / 2, 310, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'animal', label: '选一种无脊椎动物', value: 'jelly', options: [
          { label: '水母', value: 'jelly' }, { label: '蚯蚓', value: 'worm' }, { label: '蜗牛', value: 'snail' }, { label: '蝗虫', value: 'locust' }, { label: '海星', value: 'star' }
        ] }
      ],
      actions: [
        { id: 'next', label: '下一个', primary: true, run: function (api) { var i = order.indexOf(api.state.animal); if (i < 0) i = 0; api.set('animal', order[(i + 1) % order.length]); api.refresh(); } },
        { id: 'auto', label: '自动巡游', run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } }
      ],
      readouts: [
        { label: '类群', value: function (s, m) { return m.group; } },
        { label: '对称方式', value: function (s, m) { return m.sym; } },
        { label: '身体分节', value: function (s, m) { return m.seg; } },
        { label: '体表与运动', value: function (s, m) { return m.surface; } }
      ],
      compute: function (s) { var a = calc(s); return { group: a.group, sym: a.sym, seg: a.seg, surface: a.surface }; },
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 2.4) { autoT = 0; var i = order.indexOf(api.state.animal); if (i < 0) i = 0; api.set('animal', order[(i + 1) % order.length]); api.refresh(); } }
      },
      note: '无脊椎动物身体里没有脊柱。辨认类群时，要看对称方式、身体是否分节、体表有没有外骨骼或贝壳等特征；蜘蛛、蜈蚣、虾是节肢动物，但不是昆虫。'
    });
  };

  /* ============================================================
     b7a-u2-ch2-l2 脊椎动物的“身份卡”
     ============================================================ */
  DEMOS['b7a-u2-ch2-l2'] = function (container, ctx) {
    var GROUPS = {
      fish: { name: '鱼类', animal: '鲫鱼', emoji: '🐟', color: C.blue, skin: '体表常有鳞片', breath: '用鳃呼吸', repro: '卵生，卵产于水中', temp: '变温动物', scene: 'water' },
      amphibian: { name: '两栖动物', animal: '青蛙', emoji: '🐸', color: C.green, skin: '皮肤裸露、湿润', breath: '幼体用鳃；成体用肺，皮肤辅助', repro: '卵生，卵产于水中，幼体水中发育', temp: '变温动物', scene: 'pond' },
      reptile: { name: '爬行动物', animal: '蜥蜴', emoji: '🦎', color: '#a16207', skin: '体表覆盖鳞片或甲', breath: '用肺呼吸', repro: '卵生，卵有坚韧的卵壳', temp: '变温动物', scene: 'land' },
      bird: { name: '鸟类', animal: '家鸽', emoji: '🐦', color: C.purple, skin: '体表覆羽', breath: '用肺呼吸，气囊辅助', repro: '卵生，卵有卵壳', temp: '恒温动物', scene: 'sky' },
      mammal: { name: '哺乳动物', animal: '兔', emoji: '🐰', color: C.orange, skin: '体表被毛', breath: '用肺呼吸', repro: '胎生、哺乳', temp: '恒温动物', scene: 'grass' }
    };
    var order = ['fish', 'amphibian', 'reptile', 'bird', 'mammal'];
    var lastT = 0, autoT = 0;
    function calc(s) { return GROUPS[s.group] || GROUPS.fish; }
    function drawScene(g, w, scene, t) {
      if (scene === 'water') {
        g.fillStyle = '#e0f2fe'; g.fillRect(0, 30, w, 140);
        for (var i = 0; i < 6; i++) { var bx = (i * 97 + 30) % w, by = 150 - ((t * 18 + i * 31) % 110); circ(g, bx, by, 3 + (i % 3), 'rgba(125,211,252,0.5)'); }
        D.wave(g, 0, 168, w, 4, 3, t * 1.2, 'rgba(2,132,199,0.45)');
      } else if (scene === 'pond') {
        g.fillStyle = '#ecfdf5'; g.fillRect(0, 30, w, 140); g.fillStyle = '#bae6fd'; g.fillRect(0, 138, w, 34);
        D.wave(g, 0, 138, w, 3, 3, t * 1.4, 'rgba(2,132,199,0.45)');
        for (var k = 0; k < 4; k++) ln(g, 22 + k * 38, 170, 26 + k * 38, 118, '#16a34a', 2.2);
      } else if (scene === 'land') {
        g.fillStyle = '#fef9c3'; g.fillRect(0, 30, w, 140); circ(g, w - 38, 62, 16, '#fde047');
        g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(0, 158); g.quadraticCurveTo(w * 0.4, 132, w, 158); g.lineTo(w, 170); g.lineTo(0, 170); g.closePath(); g.fill();
        for (var j = 0; j < 5; j++) ln(g, 26 + j * 44, 166, 30 + j * 44, 152, '#ca8a04', 1.8);
      } else if (scene === 'sky') {
        g.fillStyle = '#eff6ff'; g.fillRect(0, 30, w, 140); circ(g, w - 44, 58, 15, '#fde047');
        for (var c = 0; c < 3; c++) { var cx2 = (c * 150 + 50 + t * 6) % (w + 80) - 40; circ(g, cx2, 70 + c * 18, 13, 'rgba(255,255,255,0.95)'); circ(g, cx2 + 14, 68 + c * 18, 16, 'rgba(255,255,255,0.95)'); }
        g.fillStyle = '#dcfce7'; g.fillRect(0, 160, w, 12);
      } else {
        g.fillStyle = '#f0fdf4'; g.fillRect(0, 30, w, 140); circ(g, w - 40, 58, 15, '#fde047');
        g.fillStyle = '#bbf7d0'; g.beginPath(); g.moveTo(0, 160); g.quadraticCurveTo(w * 0.5, 128, w, 160); g.lineTo(w, 170); g.lineTo(0, 170); g.closePath(); g.fill();
        for (var m = 0; m < 7; m++) ln(g, 20 + m * 36, 168, 22 + m * 36, 154, '#16a34a', 2);
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '切换鱼类、两栖动物、爬行动物、鸟类和哺乳动物，比较体表、呼吸、生殖与发育和体温',
        draw: function (g, w, h, s, t) {
          var gr = calc(s); var key = GROUPS[s.group] ? s.group : 'fish';
          bg(g, w, h);
          txt(g, '脊椎动物的“身份卡”', 14, 18, 14, C.ink, 'left', '800');
          tag(g, gr.name, w - 12, 18, hexA(gr.color, 0.15), gr.color, 11, 'right');
          drawScene(g, w, gr.scene, t);
          var bob = Math.sin(t * 2) * 4;
          var ex = w / 2, ey = 98 + bob;
          if (key === 'fish') ex = w / 2 + Math.sin(t * 1.4) * w * 0.13;
          if (key === 'bird') ex = w / 2 + Math.sin(t * 1.1) * w * 0.1;
          if (key === 'mammal') ey = 100 - Math.abs(Math.sin(t * 2.6)) * 10;
          bigEmoji(g, gr.emoji, ex, ey, 62);
          txt(g, '代表动物：' + gr.animal, w / 2, 158, 12, gr.color, 'center', '800');
          var cw = (w - 36) / 2, ch = 60, x0 = 14, y0 = 174;
          var items = [['体表', gr.skin], ['呼吸', gr.breath], ['生殖与发育', gr.repro], ['体温', gr.temp]];
          for (var i = 0; i < 4; i++) {
            var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 8);
            card(g, x, y, cw, ch, items[i][0], items[i][1], gr.color);
          }
          txt(g, '点上面的类群按钮切换；想一想：它凭什么被分到这一类？', w / 2, 326, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'group', label: '选一个脊椎动物类群', value: 'fish', options: [
          { label: '鱼类', value: 'fish' }, { label: '两栖动物', value: 'amphibian' }, { label: '爬行动物', value: 'reptile' }, { label: '鸟类', value: 'bird' }, { label: '哺乳动物', value: 'mammal' }
        ] }
      ],
      actions: [
        { id: 'next', label: '下一个类群', primary: true, run: function (api) { var i = order.indexOf(api.state.group); if (i < 0) i = 0; api.set('group', order[(i + 1) % order.length]); api.refresh(); } },
        { id: 'auto', label: '自动展示', run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } }
      ],
      readouts: [
        { label: '体表', value: function (s, m) { return m.skin; } },
        { label: '呼吸器官', value: function (s, m) { return m.breath; } },
        { label: '生殖与发育', value: function (s, m) { return m.repro; } },
        { label: '体温', value: function (s, m) { return m.temp; } }
      ],
      compute: function (s) { var gr = calc(s); return { skin: gr.skin, breath: gr.breath, repro: gr.repro, temp: gr.temp }; },
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 2.6) { autoT = 0; var i = order.indexOf(api.state.group); if (i < 0) i = 0; api.set('group', order[(i + 1) % order.length]); api.refresh(); } }
      },
      note: '辨认脊椎动物的类群，不能只看生活环境，要看体表、呼吸、生殖和发育方式等特征：鲸、蝙蝠是哺乳动物，企鹅是鸟类，娃娃鱼是两栖动物，甲鱼是爬行动物。'
    });
  };

  /* ============================================================
     b7a-u2-ch3-l1 菌落“长”出来了
     ============================================================ */
  DEMOS['b7a-u2-ch3-l1'] = function (container, ctx) {
    var SAMPLES = {
      before: { name: '洗手前的手指', short: '洗手前', base: 95, mix: 0.2, note: '手上的微生物多，菌落较多' },
      after: { name: '洗手后的手指', short: '洗手后', base: 12, mix: 0.15, note: '洗手后菌落明显减少' },
      air: { name: '教室里的空气', short: '空气', base: 55, mix: 0.35, note: '空气中有细菌和真菌' },
      soil: { name: '花坛里的土壤', short: '土壤', base: 140, mix: 0.55, note: '土壤是微生物的“大本营”' },
    };
    var FUNGUS_COLORS = ['#86efac', '#fca5a5', '#fcd34d', '#c4b5fd', '#f9a8d4', '#94a3b8'];
    var COLONY = {};
    Object.keys(SAMPLES).forEach(function (key) {
      var r = rng(SAMPLES[key].base * 131 + 7), arr = [];
      for (var i = 0; i < SAMPLES[key].base; i++) {
        var ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.8;
        var fungus = r() < SAMPLES[key].mix;
        arr.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, fungus: fungus, phase: r() * 6.28,
          size: fungus ? 0.055 + r() * 0.05 : 0.02 + r() * 0.022,
          color: fungus ? FUNGUS_COLORS[Math.floor(r() * FUNGUS_COLORS.length)] : (r() < 0.72 ? '#f8fafc' : '#fde68a') });
      }
      COLONY[key] = arr;
    });
    function calc(s) {
      var key = SAMPLES[s.sample] ? s.sample : 'before'; var smp = SAMPLES[key];
      var temp = Number(s.temp) || 37, time = Number(s.time) || 24;
      var tf = temp <= 24 ? 0.35 : temp <= 29 ? 0.7 : temp <= 37 ? 1 : temp <= 40 ? 0.65 : 0.12;
      var growth = clamp((time - 4) / 20, 0, 1);
      var n = Math.round(smp.base * growth * tf);
      var sizeFactor = 0.45 + 0.55 * growth * tf;
      var feature = smp.mix > 0.4 ? '菌落较大、颜色多样，可见绒毛状真菌菌落' : (smp.mix > 0.25 ? '菌落大小不一，白色和彩色都有' : '菌落较小，多为白色、表面光滑');
      var tempNote = temp > 40 ? '温度偏高，生长受影响' : (temp < 25 ? '温度偏低，生长很慢' : '温度适宜');
      var timeNote = time < 6 ? '刚接种，菌落还不明显' : (time < 18 ? '菌落正在长出' : '菌落已经长成');
      return { key: key, smp: smp, temp: temp, time: time, n: n, sizeFactor: sizeFactor, feature: feature, tempNote: tempNote, timeNote: timeNote, countText: n === 0 ? '还没有出现' : '约 ' + n + ' 个', condition: temp + '℃ · ' + time + ' 小时' };
    }
    var lastT = 0;
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '切换洗手前后、空气和土壤样本，调节培养温度和培养时间，观察培养皿里菌落的大小、颜色和数量',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '菌落“长”出来了', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.condition, w - 12, 18, '#e0f2fe', '#0369a1', 11, 'right');
          var cx = w / 2, cy = 108, R = clamp(w * 0.2, 56, 80);
          circ(g, cx, cy, R + 9, '#e2e8f0', '#cbd5e1', 2);
          circ(g, cx, cy, R, '#fef9c3', '#d6d3d1', 2);
          circ(g, cx, cy, R - 5, null, 'rgba(202,138,4,0.18)', 1.2);
          var arr = COLONY[m.key] || []; var show = Math.min(m.n, arr.length);
          for (var i = 0; i < show; i++) {
            var c = arr[i]; var px = cx + c.x * R * 0.86, py = cy + c.y * R * 0.86;
            var pr = c.size * R * m.sizeFactor * (1 + 0.06 * Math.sin(t * 2 + c.phase));
            if (c.fungus) {
              g.save(); g.globalAlpha = 0.22; circ(g, px, py, pr * 1.9, c.color); g.restore();
              circ(g, px, py, pr * 1.25, hexA(c.color, 0.5));
              circ(g, px, py, pr * 0.65, c.color);
              for (var k = 0; k < 5; k++) { var a = k * Math.PI * 2 / 5 + c.phase; ln(g, px + Math.cos(a) * pr * 0.8, py + Math.sin(a) * pr * 0.8, px + Math.cos(a) * pr * 1.6, py + Math.sin(a) * pr * 1.6, hexA(c.color, 0.55), 1.2); }
            } else {
              circ(g, px, py, pr, c.color, 'rgba(100,116,139,0.45)', 1);
              circ(g, px - pr * 0.3, py - pr * 0.3, pr * 0.28, 'rgba(255,255,255,0.85)');
            }
          }
          if (show === 0) txt(g, m.time < 6 ? '刚接种，菌落还没长出来' : '条件不合适，菌落很少', cx, cy, 11.5, C.muted, 'center', '700');
          tag(g, m.countText, cx, 200, m.n > 0 ? '#dcfce7' : '#f1f5f9', m.n > 0 ? '#166534' : C.muted, 11, 'center');
          circ(g, 20, 222, 4, '#f8fafc', 'rgba(100,116,139,0.5)', 1); txt(g, '细菌菌落：较小，表面光滑黏稠或粗糙干燥', 30, 222, 10.5, C.sub, 'left', '600');
          circ(g, 20, 240, 4, '#86efac'); txt(g, '真菌菌落：较大，呈绒毛状、絮状或蜘蛛网状', 30, 240, 10.5, C.sub, 'left', '600');
          txt(g, m.smp.note, cx, 266, 11.5, C.ink, 'center', '700');
          txt(g, '调一调温度和培养时间，看看菌落怎样变化', cx, 304, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'sample', label: '从哪里取样', value: 'before', options: [
          { label: '洗手前', value: 'before' }, { label: '洗手后', value: 'after' }, { label: '空气', value: 'air' }, { label: '土壤', value: 'soil' }
        ] },
        { type: 'range', id: 'temp', label: '培养温度', min: 20, max: 45, step: 1, value: 37, unit: '℃' },
        { type: 'range', id: 'time', label: '培养时间', min: 0, max: 48, step: 1, value: 24, unit: ' 小时' }
      ],
      actions: [
        { id: 'auto', label: '自动培养', primary: true, run: function (api) { api.state.auto = 1; api.set('time', 0); api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.auto = 0; api.set('time', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '样本来源', value: function (s, m) { return m.smp.name; } },
        { label: '菌落数量', value: function (s, m) { return m.countText; } },
        { label: '菌落特征', value: function (s, m) { return m.feature; } },
        { label: '培养条件', value: function (s, m) { return m.condition + '（' + m.tempNote + '）'; } }
      ],
      compute: calc,
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) {
          var cur = Number(api.state.time) || 0; var nt = Math.min(48, cur + dt * 14);
          if (Math.round(nt) !== cur) api.set('time', Math.round(nt));
          if (nt >= 48) { api.state.auto = 0; api.refresh(); }
        }
      },
      note: '微生物分布广泛；菌落由一个或多个细菌或真菌繁殖后形成。培养时先高温灭菌，冷却后再接种，最后恒温培养；低温只能抑制微生物繁殖，不能杀菌。'
    });
  };

  /* ============================================================
     b7a-u2-ch3-l2 细菌的“身体”与分裂
     ============================================================ */
  DEMOS['b7a-u2-ch3-l2'] = function (container, ctx) {
    var SHAPES = {
      coccus: { name: '球菌', color: C.blue },
      bacillus: { name: '杆菌', color: C.green },
      spiral: { name: '螺旋菌', color: C.purple },
    };
    var lastT = 0;
    function calc(s) {
      var sh = SHAPES[s.shape] || SHAPES.bacillus; var div = clamp(Number(s.divisions) || 0, 0, 3);
      return { sh: sh, div: div, count: Math.pow(2, div) };
    }
    function spiralY(cx, cy, sc, x) { return cy + Math.sin((x - cx) / sc * 2.2) * sc * 0.34; }
    function drawDNA(g, x, y, len, amp, t) {
      g.save(); g.strokeStyle = '#7c3aed'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath();
      for (var i = 0; i <= 22; i++) { var px = x + (i / 22) * len, py = y + Math.sin(i * 0.82 + t * 2) * amp * 0.5; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.stroke(); g.restore();
    }
    function drawFlagella(g, x, y, len, t) {
      for (var k = 0; k < 2; k++) {
        g.save(); g.strokeStyle = '#64748b'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + (k ? 5 : -5));
        for (var i = 1; i <= 10; i++) g.lineTo(x + i * len / 10, y + (k ? 5 : -5) + Math.sin(i * 0.9 + t * 3 + k * 1.4) * 4);
        g.stroke(); g.restore();
      }
    }
    function drawBigCell(g, cx, cy, sc, shape, color, t) {
      var anchors = [];
      if (shape === 'coccus') {
        g.save(); g.setLineDash([5, 4]); circ(g, cx, cy, sc + 8, null, C.amber, 1.8); g.restore();
        circ(g, cx, cy, sc, hexA(color, 0.22), color, 4);
        circ(g, cx, cy, sc - 5, hexA(color, 0.1), '#93c5fd', 2);
        drawDNA(g, cx - sc * 0.42, cy, sc * 0.84, sc * 0.5, t);
        drawFlagella(g, cx + sc + 8, cy, sc * 0.85, t);
        anchors = [{ x: cx, y: cy - sc, label: '细胞壁' }, { x: cx + sc * 0.55, y: cy - sc * 0.62, label: '细胞膜' }, { x: cx - sc * 0.42, y: cy + sc * 0.35, label: '细胞质' }, { x: cx, y: cy, label: 'DNA 集中的区域（无成形细胞核）' }];
      } else if (shape === 'bacillus') {
        var bw = sc * 2.2, bh = sc * 1.05;
        g.save(); g.setLineDash([5, 4]); rr(g, cx - bw / 2 - 7, cy - bh / 2 - 7, bw + 14, bh + 14, bh / 2 + 7, null, C.amber, 1.8); g.restore();
        rr(g, cx - bw / 2, cy - bh / 2, bw, bh, bh / 2, hexA(color, 0.22), color, 4);
        rr(g, cx - bw / 2 + 5, cy - bh / 2 + 5, bw - 10, bh - 10, (bh - 10) / 2, hexA(color, 0.1), '#93c5fd', 2);
        drawDNA(g, cx - bw * 0.3, cy, bw * 0.6, bh * 0.5, t);
        drawFlagella(g, cx + bw / 2 + 8, cy, sc * 0.85, t);
        anchors = [{ x: cx, y: cy - bh / 2, label: '细胞壁' }, { x: cx + bw * 0.32, y: cy - bh / 2 + 5, label: '细胞膜' }, { x: cx - bw * 0.28, y: cy + bh * 0.18, label: '细胞质' }, { x: cx, y: cy, label: 'DNA 集中的区域（无成形细胞核）' }];
      } else {
        g.save(); g.strokeStyle = C.amber; g.lineWidth = sc * 0.82; g.lineCap = 'round'; g.setLineDash([6, 6]); g.beginPath();
        for (var x0 = cx - sc * 1.2; x0 <= cx + sc * 1.2; x0 += 4) { var y0 = spiralY(cx, cy, sc, x0); if (x0 === cx - sc * 1.2) g.moveTo(x0, y0); else g.lineTo(x0, y0); }
        g.stroke(); g.restore();
        g.save(); g.lineCap = 'round'; g.strokeStyle = color; g.lineWidth = sc * 0.62; g.beginPath();
        for (var x1 = cx - sc * 1.2; x1 <= cx + sc * 1.2; x1 += 4) { var y1 = spiralY(cx, cy, sc, x1); if (x1 === cx - sc * 1.2) g.moveTo(x1, y1); else g.lineTo(x1, y1); }
        g.stroke(); g.strokeStyle = hexA(color, 0.28); g.lineWidth = sc * 0.46; g.beginPath();
        for (var x2 = cx - sc * 1.2; x2 <= cx + sc * 1.2; x2 += 4) { var y2 = spiralY(cx, cy, sc, x2); if (x2 === cx - sc * 1.2) g.moveTo(x2, y2); else g.lineTo(x2, y2); }
        g.stroke(); g.strokeStyle = '#7c3aed'; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath();
        for (var x3 = cx - sc * 0.95; x3 <= cx + sc * 0.95; x3 += 4) { var y3 = spiralY(cx, cy, sc, x3); if (x3 === cx - sc * 0.95) g.moveTo(x3, y3); else g.lineTo(x3, y3); }
        g.stroke(); g.restore();
        drawFlagella(g, cx + sc * 1.25, spiralY(cx, cy, sc, cx + sc * 1.25), sc * 0.7, t);
        anchors = [{ x: cx - sc * 0.55, y: spiralY(cx, cy, sc, cx - sc * 0.55) - sc * 0.26, label: '细胞壁' }, { x: cx + sc * 0.2, y: spiralY(cx, cy, sc, cx + sc * 0.2) - sc * 0.18, label: '细胞膜' }, { x: cx - sc * 0.2, y: spiralY(cx, cy, sc, cx - sc * 0.2), label: '细胞质' }, { x: cx + sc * 0.5, y: spiralY(cx, cy, sc, cx + sc * 0.5), label: 'DNA 集中的区域（无成形细胞核）' }];
      }
      return anchors;
    }
    function drawMini(g, cx, cy, r, shape, color, t) {
      if (shape === 'coccus') circ(g, cx, cy, r, hexA(color, 0.3), color, 2);
      else if (shape === 'bacillus') rr(g, cx - r * 1.2, cy - r * 0.55, r * 2.4, r * 1.1, r * 0.55, hexA(color, 0.3), color, 2);
      else { g.save(); g.strokeStyle = color; g.lineWidth = Math.max(3, r * 0.55); g.lineCap = 'round'; g.beginPath(); for (var i = 0; i <= 12; i++) { var px = cx - r * 1.1 + i * r * 2.2 / 12, py = cy + Math.sin(i * 0.8 + t * 2) * r * 0.45; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); } g.stroke(); g.restore(); }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '切换球菌、杆菌和螺旋菌，观察细菌的结构；点分裂一次，看一个细菌怎样变成两个',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var shape = SHAPES[s.shape] ? s.shape : 'bacillus';
          bg(g, w, h);
          txt(g, '细菌的“身体”与分裂', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.sh.name + ' · 原核生物', w - 12, 18, hexA(m.sh.color, 0.15), m.sh.color, 11, 'right');
          var cx = w * 0.27, cy = 108, sc = clamp(w * 0.11, 32, 50);
          var anchors = drawBigCell(g, cx, cy, sc, shape, m.sh.color, t);
          var lx = Math.max(w * 0.55, cx + sc * 1.2 + 20);
          var ys = [64, 90, 116, 146];
          for (var i = 0; i < anchors.length; i++) {
            var a = anchors[i], ly = ys[i];
            ln(g, a.x, a.y, lx - 8, ly, 'rgba(100,116,139,0.55)', 1.2);
            circ(g, a.x, a.y, 2.5, C.muted);
            if (i === 3) wrap(g, a.label, lx, ly, w - lx - 8, 14, 10.5, C.purple, '700');
            else txt(g, a.label, lx, ly, 10.5, C.sub, 'left', '700');
          }
          halo(g, '荚膜（部分有）', cx, cy - sc * 1.45, 10, C.amber, 'center', '700');
          halo(g, '鞭毛（部分有）', cx + sc * 1.45, cy + sc * 0.92, 10, C.amber, 'center', '700');
          txt(g, '分裂生殖：1 → 2 → 4 → 8', 14, 206, 12.5, C.ink, 'left', '800');
          tag(g, '当前 ' + m.count + ' 个', w - 12, 206, '#ede9fe', C.purple, 11, 'right');
          var n = m.count, gap = Math.min(46, (w - 70) / n), startX = w / 2 - (n - 1) * gap / 2, rowY = 252;
          for (var k = 0; k < n; k++) {
            var x = startX + k * gap;
            if (k === n - 1 && s.pulse > 0) circ(g, x, rowY, 15 + (1 - s.pulse) * 12, null, hexA(m.sh.color, 0.6 * s.pulse), 2);
            drawMini(g, x, rowY, 10, shape, m.sh.color, t + k * 0.4);
          }
          txt(g, '点“分裂一次”，细菌数量就翻一倍；环境恶劣时形成芽孢（休眠体）', w / 2, 304, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'shape', label: '细菌的形态', value: 'bacillus', options: [
          { label: '球菌', value: 'coccus' }, { label: '杆菌', value: 'bacillus' }, { label: '螺旋菌', value: 'spiral' }
        ] }
      ],
      actions: [
        { id: 'split', label: '分裂一次', primary: true, run: function (api) { var d = Number(api.state.divisions) || 0; if (d < 3) { api.state.divisions = d + 1; api.state.pulse = 1; api.refresh(); } else if (api.toast) api.toast('已经分裂出 8 个细菌，点“重新开始”可以再观察一次。'); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.divisions = 0; api.state.pulse = 0; api.refresh(); } }
      ],
      readouts: [
        { label: '形态', value: function (s, m) { return m.sh.name; } },
        { label: '分裂次数', value: function (s, m) { return m.div + ' 次'; } },
        { label: '细菌数量', value: function (s, m) { return m.count + ' 个'; } },
        { label: '结构特点', value: function (s, m) { return '无成形细胞核，属于原核生物'; } }
      ],
      compute: calc,
      initial: { divisions: 0, pulse: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.pulse > 0) api.state.pulse = Math.max(0, api.state.pulse - dt * 1.5);
      },
      note: '细菌是单细胞生物，有细胞壁、细胞膜、细胞质和 DNA 集中的区域，没有成形的细胞核；环境适宜时靠分裂生殖，芽孢是休眠体，不是生殖细胞。'
    });
  };

  /* ============================================================
     b7a-u2-ch3-l3 酵母菌和霉菌
     ============================================================ */
  DEMOS['b7a-u2-ch3-l3'] = function (container, ctx) {
    var KINDS = {
      yeast: { name: '酵母菌', color: C.amber, mode: '出芽生殖', stages: ['单个细胞', '长出芽体', '芽体脱落，形成新个体'], structure: '单细胞，有成形细胞核', nutrition: '异养，无叶绿体', life: '发面、酿酒' },
      penicillium: { name: '青霉', color: C.green, mode: '孢子生殖', stages: ['菌丝生长', '长出孢子梗', '孢子成熟，随空气飘散'], structure: '多细胞，由菌丝构成', nutrition: '异养（腐生）', life: '食物霉变；可提取青霉素' },
      mushroom: { name: '蘑菇', color: '#a16207', mode: '孢子生殖', stages: ['地下菌丝生长', '长出小菇', '菌盖展开，释放孢子'], structure: '多细胞，由菌丝构成', nutrition: '异养（腐生）', life: '食用菌，有些有毒' },
    };
    var order = ['yeast', 'penicillium', 'mushroom'];
    var lastT = 0, autoT = 0;
    function calc(s) {
      var k = KINDS[s.kind] || KINDS.yeast; var st = clamp(Number(s.stage) || 0, 0, 2);
      return { k: k, stage: st, stageName: k.stages[st] };
    }
    function yeastCell(g, x, y, rx, ry, color, t, alpha) {
      g.save(); g.globalAlpha = alpha == null ? 1 : alpha;
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = '#fef3c7'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.ellipse(x, y, rx - 4, ry - 4, 0, 0, Math.PI * 2); g.strokeStyle = 'rgba(180,83,9,0.35)'; g.lineWidth = 1.5; g.stroke();
      circ(g, x - rx * 0.18, y - ry * 0.12, rx * 0.32, '#c4b5fd', '#7c3aed', 1.6);
      circ(g, x + rx * 0.3, y + ry * 0.3, rx * 0.24, 'rgba(147,197,253,0.7)');
      g.restore();
    }
    function drawYeast(g, w, cy, stage, t, color) {
      var cx = w / 2;
      if (stage === 0) { yeastCell(g, cx, cy, 38, 46, color, t); }
      else if (stage === 1) {
        yeastCell(g, cx - 14, cy, 38, 46, color, t);
        var br = 15 + 5 * Math.abs(Math.sin(t * 2));
        g.beginPath(); g.ellipse(cx + 36, cy - 20, br, br * 1.15, 0, 0, Math.PI * 2); g.fillStyle = '#fef3c7'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 3; g.stroke();
        circ(g, cx + 36, cy - 22, br * 0.35, '#c4b5fd', '#7c3aed', 1.4);
      } else {
        yeastCell(g, cx - 46, cy + 4, 34, 42, color, t);
        yeastCell(g, cx + 28, cy + 8, 34, 42, color, t);
        yeastCell(g, cx - 8, cy - 34, 22, 27, color, t, 0.95);
      }
      halo(g, '细胞核', cx - 10, cy - 62, 10.5, C.purple, 'center', '700');
      halo(g, '液泡', cx + 40, cy + 62, 10.5, '#0369a1', 'center', '700');
      if (stage >= 1) halo(g, '芽体', cx + 58, cy - 52, 10.5, C.amber, 'left', '700');
    }
    function drawPenicillium(g, w, cy, stage, t, color) {
      var cx = w / 2, baseY = 164;
      rr(g, cx - 88, baseY, 176, 22, 8, '#fed7aa', '#fb923c', 1.5);
      for (var h = 0; h < 7; h++) {
        g.save(); g.strokeStyle = '#86efac'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath();
        var hx = cx - 76 + h * 25; g.moveTo(hx, baseY); g.quadraticCurveTo(hx + 8, baseY + 8, hx + 20, baseY + 12); g.stroke(); g.restore();
      }
      if (stage >= 1) {
        for (var s = 0; s < 3; s++) {
          var sx = cx - 42 + s * 42, topY = 88;
          g.save(); g.strokeStyle = '#16a34a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(sx, baseY); g.lineTo(sx, topY); g.stroke(); g.restore();
          for (var b = -1; b <= 1; b++) {
            var bx = sx + b * 11, by = topY - 6 - Math.abs(b) * 3;
            g.save(); g.strokeStyle = '#16a34a'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, topY); g.lineTo(bx, by); g.stroke(); g.restore();
            for (var c = 0; c < 4; c++) {
              var alpha = stage >= 2 ? 0.9 : 0.55;
              circ(g, bx + b * c * 4, by - c * 8, 4.2, hexA('#22c55e', alpha), '#15803d', 1);
            }
          }
        }
      }
      if (stage >= 2) {
        for (var f = 0; f < 8; f++) { var fy = ((t * 16 + f * 23) % 70) + 60; circ(g, cx - 60 + f * 17 + Math.sin(t + f) * 5, fy, 2.8, 'rgba(34,197,94,0.65)'); }
      }
      halo(g, '菌丝', cx - 70, baseY + 20, 10.5, C.green, 'center', '700');
      halo(g, '孢子梗', cx + 84, 120, 10.5, C.green, 'left', '700');
      if (stage >= 1) halo(g, '孢子呈扫帚状', cx, 66, 10.5, '#15803d', 'center', '700');
    }
    function drawMushroom(g, w, cy, stage, t, color) {
      var cx = w / 2, groundY = 156;
      ln(g, cx - 100, groundY, cx + 100, groundY, '#a16207', 2);
      for (var h = 0; h < 6; h++) { g.save(); g.strokeStyle = '#d6b37a'; g.lineWidth = 1.8; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(cx - 60 + h * 24, groundY); g.quadraticCurveTo(cx - 50 + h * 24, groundY + 12, cx - 36 + h * 24, groundY + 18); g.stroke(); g.restore(); }
      if (stage >= 1) {
        var stemH = stage >= 2 ? 58 : 30, capW = stage >= 2 ? 92 : 46, capY = groundY - stemH;
        rr(g, cx - 10, capY, 20, stemH, 8, '#fef3c7', '#b45309', 2);
        g.beginPath(); g.ellipse(cx, capY, capW / 2, stage >= 2 ? 24 : 16, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#f59e0b'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 2.2; g.stroke();
        if (stage >= 2) {
          for (var k = -2; k <= 2; k++) ln(g, cx + k * 14, capY + 2, cx + k * 12, capY + 14, '#fde68a', 1.8);
          for (var f = 0; f < 9; f++) { var fy = capY + 18 + ((t * 15 + f * 19) % 60); circ(g, cx - 42 + f * 11 + Math.sin(t + f) * 4, fy, 2.4, 'rgba(180,83,9,0.55)'); }
        }
        halo(g, '菌盖', cx + capW / 2 + 10, capY - 12, 10.5, '#a16207', 'left', '700');
        halo(g, '菌柄', cx - 22, capY + stemH * 0.55, 10.5, '#a16207', 'right', '700');
        if (stage >= 2) halo(g, '孢子', cx, capY + 42, 10.5, '#a16207', 'center', '700');
      }
      halo(g, '菌丝（地下）', cx, groundY + 28, 10.5, '#a16207', 'center', '700');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '切换酵母菌、青霉和蘑菇，点长大一步，观察出芽生殖、菌丝和孢子',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var kind = KINDS[s.kind] ? s.kind : 'yeast';
          bg(g, w, h);
          txt(g, '酵母菌和霉菌', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.k.name + ' · ' + m.k.mode, w - 12, 18, hexA(m.k.color, 0.15), m.k.color, 11, 'right');
          if (kind === 'yeast') drawYeast(g, w, 102, m.stage, t, m.k.color);
          else if (kind === 'penicillium') drawPenicillium(g, w, 102, m.stage, t, m.k.color);
          else drawMushroom(g, w, 102, m.stage, t, m.k.color);
          var cw = (w - 36) / 2, ch = 58, x0 = 14, y0 = 190;
          var items = [['细胞结构', m.k.structure], ['生殖方式', m.k.mode], ['营养方式', m.k.nutrition], ['与生活', m.k.life]];
          for (var i = 0; i < 4; i++) {
            var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 8);
            card(g, x, y, cw, ch, items[i][0], items[i][1], m.k.color);
          }
          txt(g, '点“长大一步”，看看它的菌丝、芽体或孢子怎样变化', w / 2, 326, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'kind', label: '观察哪一种真菌', value: 'yeast', options: [
          { label: '酵母菌', value: 'yeast' }, { label: '青霉', value: 'penicillium' }, { label: '蘑菇', value: 'mushroom' }
        ] }
      ],
      actions: [
        { id: 'grow', label: '长大一步', primary: true, run: function (api) { var st = Number(api.state.stage) || 0; if (st < 2) { api.set('stage', st + 1); api.refresh(); } else if (api.toast) api.toast('已经长到成熟阶段，点“重新开始”可以再看一遍。'); } },
        { id: 'auto', label: '自动生长', run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.auto = 0; api.set('stage', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '观察对象', value: function (s, m) { return m.k.name; } },
        { label: '生殖方式', value: function (s, m) { return m.k.mode; } },
        { label: '当前阶段', value: function (s, m) { return m.stageName; } },
        { label: '与生活', value: function (s, m) { return m.k.life; } }
      ],
      compute: calc,
      initial: { stage: 0, auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 1.8) { autoT = 0; var st = Number(api.state.stage) || 0; if (st < 2) { api.set('stage', st + 1); api.refresh(); } else { api.state.auto = 0; } } }
      },
      note: '酵母菌是单细胞真菌，霉菌和蘑菇是多细胞真菌；它们都有成形的细胞核，没有叶绿体，靠现成的有机物生活。蘑菇不是植物，发霉的食物不能吃。'
    });
  };

  /* ============================================================
     b7a-u2-ch3-l4 病毒怎样“借壳”繁殖
     ============================================================ */
  DEMOS['b7a-u2-ch3-l4'] = function (container, ctx) {
    var KINDS = {
      animal: { name: '动物病毒', virus: '流感病毒', host: '动物细胞', hostLong: '人或动物的活细胞', color: C.red },
      plant: { name: '植物病毒', virus: '烟草花叶病毒', host: '植物细胞', hostLong: '植物的活细胞', color: C.green },
      phage: { name: '细菌病毒（噬菌体）', virus: '大肠杆菌噬菌体', host: '细菌', hostLong: '细菌细胞', color: C.purple },
    };
    var STAGES = [
      { name: '吸附', text: '病毒靠近并吸附在活细胞表面' },
      { name: '注入', text: '遗传物质进入细胞，蛋白质外壳留在外面' },
      { name: '复制', text: '利用细胞内的物质，复制新的遗传物质和蛋白质外壳' },
      { name: '组装', text: '新的遗传物质和蛋白质外壳组装成新的病毒' },
      { name: '释放', text: '细胞破裂，新的病毒释放出来，去感染其他细胞' },
    ];
    var lastT = 0, autoT = 0;
    function calc(s) {
      var k = KINDS[s.kind] || KINDS.animal; var st = clamp(Math.round(Number(s.stage) || 0), 0, 4);
      return { k: k, stage: st, stageName: STAGES[st].name, stageText: STAGES[st].text };
    }
    function drawVirus(g, x, y, r, kind, color, t, capsidOnly) {
      g.save();
      if (kind === 'phage') {
        g.beginPath();
        for (var i = 0; i < 6; i++) { var a = -Math.PI / 2 + i * Math.PI / 3; var px = x + Math.cos(a) * r * 0.75, py = y - r * 0.55 + Math.sin(a) * r * 0.7; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
        g.closePath(); g.fillStyle = hexA(color, 0.28); g.fill(); g.strokeStyle = color; g.lineWidth = 2.4; g.stroke();
        if (!capsidOnly) { g.strokeStyle = '#7c3aed'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.28, y - r * 0.55); g.quadraticCurveTo(x + r * 0.2, y - r * 0.8, x + r * 0.25, y - r * 0.3); g.stroke(); }
        rr(g, x - r * 0.16, y + r * 0.1, r * 0.32, r * 0.55, 3, hexA(color, 0.35), color, 2);
        ln(g, x - r * 0.5, y + r * 0.68, x + r * 0.5, y + r * 0.68, color, 2.4);
        for (var k = 0; k < 4; k++) { ln(g, x - r * 0.5 + k * r * 0.33, y + r * 0.68, x - r * 0.7 + k * r * 0.46, y + r * 1.0, color, 1.8); }
      } else if (kind === 'plant') {
        rr(g, x - r * 1.1, y - r * 0.42, r * 2.2, r * 0.84, r * 0.42, hexA(color, 0.28), color, 2.4);
        if (!capsidOnly) { g.strokeStyle = '#7c3aed'; g.lineWidth = 2; g.beginPath(); for (var j = 0; j <= 12; j++) { var qx = x - r * 0.8 + j * r * 1.6 / 12, qy = y + Math.sin(j * 0.9 + t * 2) * r * 0.2; if (j === 0) g.moveTo(qx, qy); else g.lineTo(qx, qy); } g.stroke(); }
      } else {
        for (var s = 0; s < 10; s++) { var a2 = s * Math.PI / 5 + t * 0.2; ln(g, x + Math.cos(a2) * r * 0.9, y + Math.sin(a2) * r * 0.9, x + Math.cos(a2) * r * 1.28, y + Math.sin(a2) * r * 1.28, color, 2); circ(g, x + Math.cos(a2) * r * 1.3, y + Math.sin(a2) * r * 1.3, 2.6, color); }
        circ(g, x, y, r, hexA(color, 0.25), color, 2.6);
        if (!capsidOnly) { g.strokeStyle = '#7c3aed'; g.lineWidth = 2.2; g.beginPath(); for (var m = 0; m <= 12; m++) { var qx2 = x - r * 0.5 + m * r / 12, qy2 = y + Math.sin(m * 0.9 + t * 2) * r * 0.32; if (m === 0) g.moveTo(qx2, qy2); else g.lineTo(qx2, qy2); } g.stroke(); }
      }
      g.restore();
    }
    function drawHost(g, kind, cx, cy, R, stage, t, color) {
      g.save();
      if (kind === 'plant') {
        var hw = R * 1.15, hh = R * 0.82;
        rr(g, cx - hw, cy - hh, hw * 2, hh * 2, 16, '#f0fdf4', '#16a34a', 5);
        rr(g, cx - hw + 7, cy - hh + 7, hw * 2 - 14, hh * 2 - 14, 11, '#dcfce7', '#86efac', 2);
        g.save(); g.globalAlpha = 0.6; rr(g, cx - hw * 0.5, cy - hh * 0.45, hw * 0.75, hh * 0.7, 16, '#bae6fd', '#7dd3fc', 1.5); g.restore();
        circ(g, cx + hw * 0.42, cy - hh * 0.32, R * 0.2, '#c4b5fd', '#7c3aed', 1.6);
        for (var c = 0; c < 4; c++) { g.save(); g.translate(cx - hw * 0.55 + c * hw * 0.34, cy + hh * 0.5); g.rotate(-0.5 + c * 0.25); g.beginPath(); g.ellipse(0, 0, R * 0.16, R * 0.09, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.restore(); }
        halo(g, '植物细胞', cx, cy + hh + 18, 11, C.green, 'center', '700');
      } else if (kind === 'phage') {
        var bw = R * 1.45, bh = R * 0.72;
        rr(g, cx - bw, cy - bh, bw * 2, bh * 2, bh, '#faf5ff', '#7c3aed', 4.5);
        rr(g, cx - bw + 6, cy - bh + 6, bw * 2 - 12, bh * 2 - 12, bh - 6, '#f3e8ff', '#c4b5fd', 2);
        g.save(); g.strokeStyle = '#7c3aed'; g.lineWidth = 2; g.beginPath(); for (var d = 0; d <= 14; d++) { var qx = cx - bw * 0.45 + d * bw * 0.9 / 14, qy = cy + Math.sin(d * 0.8 + t * 2) * bh * 0.35; if (d === 0) g.moveTo(qx, qy); else g.lineTo(qx, qy); } g.stroke(); g.restore();
        g.save(); g.strokeStyle = '#a78bfa'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx + bw, cy); for (var f = 1; f <= 12; f++) g.lineTo(cx + bw + f * R * 0.12, cy + Math.sin(f * 0.8 + t * 3) * R * 0.16); g.stroke(); g.restore();
        halo(g, '细菌（活细胞）', cx, cy + bh + 20, 11, C.purple, 'center', '700');
      } else {
        circ(g, cx, cy, R, '#fff1f2', color, 4);
        g.save(); g.globalAlpha = 0.5; circ(g, cx, cy, R - 6, null, '#fda4af', 2); g.restore();
        circ(g, cx - R * 0.28, cy - R * 0.18, R * 0.3, '#fecdd3', '#fb7185', 1.8);
        for (var o = 0; o < 3; o++) circ(g, cx + R * 0.35 + o * 4, cy + R * 0.3 - o * 10, R * 0.09, '#fda4af');
        halo(g, '动物细胞', cx, cy + R + 18, 11, C.red, 'center', '700');
      }
      g.restore();
    }
    function drawNewViruses(g, cx, cy, kind, color, t, inside) {
      var pts = inside ? [[-0.35, -0.15], [0.3, -0.25], [-0.15, 0.35], [0.42, 0.28]] : [[-1.2, -0.5], [-0.95, 0.6], [0.85, -0.7], [1.15, 0.45], [0.1, 0.9]];
      for (var i = 0; i < pts.length; i++) {
        var x = cx + pts[i][0] * 62 + (inside ? 0 : Math.sin(t * 2 + i) * 6), y = cy + pts[i][1] * 58 + (inside ? 0 : Math.cos(t * 1.6 + i) * 5);
        drawVirus(g, x, y, 9, kind, color, t, false);
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '切换动物病毒、植物病毒和噬菌体，点画布或拖动感染过程，观察病毒进入活细胞并复制出新病毒',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var kind = KINDS[s.kind] ? s.kind : 'animal'; var st = m.stage;
          bg(g, w, h);
          txt(g, '病毒怎样“借壳”繁殖', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.k.name + ' · 寄主：' + m.k.host, w - 12, 18, hexA(m.k.color, 0.15), m.k.color, 11, 'right');
          var cx = w * 0.6, cy = 116;
          var R = kind === 'plant' ? clamp(w * 0.17, 50, 72) : (kind === 'phage' ? clamp(w * 0.17, 48, 70) : clamp(w * 0.16, 48, 70));
          drawHost(g, kind, cx, cy, R, st, t, m.k.color);
          var leftEdge = kind === 'plant' ? cx - R * 1.15 : (kind === 'phage' ? cx - R * 1.45 : cx - R);
          var vy = cy - 12;
          if (st === 0) {
            var vx = leftEdge - 32 + Math.sin(t * 3) * 5;
            drawVirus(g, vx, vy, 15, kind, m.k.color, t, false);
            arr(g, vx + 20, vy, leftEdge - 8, vy, m.k.color, 2);
            halo(g, '病毒', vx, vy - 28, 11, m.k.color, 'center', '700');
          } else if (st === 1) {
            drawVirus(g, leftEdge - 16, vy, 15, kind, m.k.color, t, true);
            g.save(); g.strokeStyle = '#7c3aed'; g.lineWidth = 2.4; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(leftEdge - 8, vy); g.quadraticCurveTo(leftEdge + 30, vy - 18, cx - 20, cy - 8); g.stroke(); g.restore();
            arr(g, leftEdge + 6, vy, leftEdge + 40, vy - 6, '#7c3aed', 2);
            halo(g, '遗传物质进入', cx, cy - R - 16, 10.5, '#7c3aed', 'center', '700');
          } else if (st === 2) {
            g.save(); g.strokeStyle = '#7c3aed'; g.lineWidth = 2.2; g.beginPath(); for (var i = 0; i <= 14; i++) { var qx = cx - 26 + i * 52 / 14, qy = cy - 10 + Math.sin(i * 0.9 + t * 2) * 9; if (i === 0) g.moveTo(qx, qy); else g.lineTo(qx, qy); } g.stroke(); g.restore();
            for (var p = 0; p < 5; p++) { var a = p * Math.PI * 2 / 5 + t * 0.6; circ(g, cx + Math.cos(a) * 34, cy + Math.sin(a) * 28, 5, hexA(m.k.color, 0.4), m.k.color, 1.6); }
            halo(g, '复制新的遗传物质和外壳', cx, cy - R - 16, 10.5, m.k.color, 'center', '700');
          } else if (st === 3) {
            drawNewViruses(g, cx, cy, kind, m.k.color, t, true);
            halo(g, '组装成新的病毒', cx, cy - R - 16, 10.5, m.k.color, 'center', '700');
          } else {
            g.save(); g.setLineDash([5, 5]); circ(g, cx, cy, R + 3, null, hexA(m.k.color, 0.45), 2); g.restore();
            drawNewViruses(g, cx, cy, kind, m.k.color, t, false);
            halo(g, '细胞破裂，释放新病毒', cx, cy - R - 16, 10.5, C.red, 'center', '700');
          }
          rr(g, 12, 214, w - 24, 86, 12, '#ffffff', '#e2e8f0', 1.5);
          txt(g, '第 ' + (st + 1) + ' 步：' + m.stageName, 26, 236, 13.5, m.k.color, 'left', '800');
          wrap(g, m.stageText, 26, 260, w - 52, 17, 12, C.ink, '700');
          txt(g, '病毒结构：蛋白质外壳 + 内部遗传物质，没有细胞结构', w / 2, 326, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'kind', label: '选一类病毒', value: 'animal', options: [
          { label: '动物病毒', value: 'animal' }, { label: '植物病毒', value: 'plant' }, { label: '噬菌体', value: 'phage' }
        ] },
        { type: 'range', id: 'stage', label: '感染过程', min: 0, max: 4, step: 1, value: 0, unit: ' 步' }
      ],
      actions: [
        { id: 'play', label: '自动播放', primary: true, run: function (api) { if (Number(api.state.stage) >= 4) api.set('stage', 0); api.state.playing = api.state.playing ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.playing = 0; api.set('stage', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '病毒类型', value: function (s, m) { return m.k.name + '（' + m.k.virus + '）'; } },
        { label: '寄主细胞', value: function (s, m) { return m.k.hostLong; } },
        { label: '当前阶段', value: function (s, m) { return m.stageName; } },
        { label: '病毒结构', value: function () { return '蛋白质外壳 + 遗传物质，无细胞结构'; } }
      ],
      compute: calc,
      initial: { playing: 0 },
      setup: function (api) {
        var c = api.canvas; if (!c) return null;
        c.style.cursor = 'pointer';
        function onClick() { var st = Number(api.state.stage) || 0; api.state.playing = 0; api.set('stage', st >= 4 ? 0 : st + 1); api.refresh(); }
        c.addEventListener('click', onClick);
        return function () { c.removeEventListener('click', onClick); c.style.cursor = ''; };
      },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.playing) { autoT += dt; if (autoT > 1.5) { autoT = 0; var st = Number(api.state.stage) || 0; if (st < 4) { api.set('stage', st + 1); api.refresh(); } else { api.state.playing = 0; api.refresh(); } } }
      },
      note: '病毒没有细胞结构，只能寄生在活细胞内；它靠自己的遗传物质中的遗传信息，利用细胞内的物质复制出新病毒。离开活细胞通常会变成结晶体；抗生素对病毒无效。'
    });
  };

  /* ============================================================
     b7a-u2-ch3-l5 发酵条件实验室
     ============================================================ */
  DEMOS['b7a-u2-ch3-l5'] = function (container, ctx) {
    var MICROBES = {
      lactic: { name: '乳酸菌', full: '乳酸菌（细菌）', color: C.green, opt: [40, 43] },
      yeast: { name: '酵母菌', full: '酵母菌（真菌）', color: C.orange, opt: [28, 32] },
    };
    var FOODS = {
      yogurt: { name: '酸奶', emoji: '🥛', microbe: 'lactic', temp: [40, 43], oxygen: '无氧' },
      bun: { name: '馒头', emoji: '🍞', microbe: 'yeast', temp: [28, 32], oxygen: '有氧' },
      wine: { name: '米酒', emoji: '🍶', microbe: 'yeast', temp: [28, 32], oxygen: '无氧' },
    };
    function calc(s) {
      var food = FOODS[s.food] || FOODS.yogurt; var mic = MICROBES[s.microbe] || MICROBES.lactic;
      var temp = Number(s.temp) || 42, oxygen = s.oxygen || '无氧', sugar = Number(s.sugar) || 0;
      var tempOk = temp >= mic.opt[0] && temp <= mic.opt[1];
      var dead = temp > 50, activity = 0, product = '没有产物', stateText = '';
      if (dead) { stateText = '温度过高，菌种被烫死，发酵停止'; }
      else if (sugar <= 0) { stateText = '缺少糖分等有机物，发酵几乎停止'; }
      else if (mic === MICROBES.lactic) {
        if (oxygen === '有氧') { activity = 30; product = '少量乳酸'; stateText = '有氧环境，乳酸菌产酸少，还可能混入杂菌'; }
        else if (!tempOk) { activity = temp < mic.opt[0] ? 30 : 45; product = '乳酸（速度慢）'; stateText = temp < mic.opt[0] ? '温度偏低，乳酸菌活动慢，发酵很慢' : '温度偏高，乳酸菌活动受影响'; }
        else { activity = 100; product = '乳酸'; stateText = '温度适宜、无氧，乳酸菌正在产生乳酸'; }
      } else {
        product = oxygen === '有氧' ? '二氧化碳和水' : '酒精和二氧化碳';
        if (!tempOk) { activity = temp < mic.opt[0] ? 30 : 45; stateText = temp < mic.opt[0] ? '温度偏低，酵母菌活动慢，发酵很慢' : '温度偏高，酵母菌活动受影响'; }
        else { activity = 100; stateText = oxygen === '有氧' ? '温度适宜、有氧，酵母菌产生二氧化碳和水' : '温度适宜、无氧，酵母菌产生酒精和二氧化碳'; }
      }
      var fit = s.microbe === food.microbe && temp >= food.temp[0] && temp <= food.temp[1] && oxygen === food.oxygen && sugar > 0;
      var fitText = fit ? '条件合适，可以做' + food.name : '还不太合适，调一调再看';
      return { food: food, mic: mic, temp: temp, oxygen: oxygen, sugar: sugar, activity: activity, product: product, stateText: stateText, fit: fit, fitText: fitText };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '选择酸奶、馒头或米酒，调节菌种、温度、氧气和糖分，观察发酵产物和发酵状态的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var col = m.mic.color;
          bg(g, w, h);
          txt(g, '发酵条件实验室', 14, 18, 14, C.ink, 'left', '800');
          bigEmoji(g, m.food.emoji, w - 44, 38, 28);
          tag(g, m.food.name + ' · ' + m.mic.name, w - 66, 18, hexA(col, 0.15), col, 11, 'right');
          var jx = w * 0.27, jw = clamp(w * 0.22, 60, 96), jh = 100, jt = 54, jb = jt + jh;
          rr(g, jx - jw / 2 - 6, jt - 10, jw + 12, 12, 5, '#94a3b8', '#64748b', 1.5);
          rr(g, jx - jw / 2, jt, jw, jh, 16, '#ffffff', '#cbd5e1', 2);
          var liquidTop = jt + 30, liquidH = jb - liquidTop - 4;
          rr(g, jx - jw / 2 + 5, liquidTop, jw - 10, liquidH, 10, hexA(col, m.activity > 0 ? 0.28 : 0.12));
          if (m.activity > 0) {
            for (var b = 0; b < 8; b++) { var bx = jx - jw * 0.32 + (b % 4) * jw * 0.2 + Math.sin(t * 2 + b) * 4, by = jb - 10 - ((t * (18 + m.activity * 0.18) + b * 21) % (liquidH - 10)); circ(g, bx, by, 2 + (b % 3), hexA(col, 0.55)); }
            for (var k = 0; k < 6; k++) { var mx = jx - jw * 0.28 + (k % 3) * jw * 0.26 + Math.sin(t * 1.2 + k * 1.7) * 3, my = liquidTop + 16 + Math.floor(k / 3) * 26 + Math.cos(t * 1.4 + k) * 4; g.save(); g.translate(mx, my); g.rotate(Math.sin(t + k) * 0.3); g.beginPath(); g.ellipse(0, 0, 5, 3.2, 0, 0, Math.PI * 2); g.fillStyle = hexA(col, 0.7); g.fill(); g.restore(); }
          } else { txt(g, '发酵停止', jx, jt + jh / 2, 11, C.muted, 'center', '700'); }
          txt(g, m.mic.name + ' · ' + m.oxygen + '环境', jx, jb + 16, 11, col, 'center', '800');
          txt(g, '糖分 ' + m.sugar + ' 勺', jx, jb + 33, 10, C.sub, 'center', '600');
          var tx = w * 0.69, ty = 54, th = 96, tw = 12;
          rr(g, tx - tw / 2, ty, tw, th, tw / 2, '#ffffff', '#94a3b8', 1.8);
          var bulbY = ty + th + 10; circ(g, tx, bulbY, 11, m.temp > 50 ? '#fecaca' : hexA(col, 0.35), m.temp > 50 ? C.red : col, 2);
          var frac = clamp((m.temp - 10) / 45, 0, 1); var fillH = frac * (th - 12);
          rr(g, tx - tw / 2 + 3, ty + th - 6 - fillH, tw - 6, fillH, 3, m.temp > 50 ? C.red : (m.temp >= m.mic.opt[0] && m.temp <= m.mic.opt[1] ? C.green : C.amber));
          var bandTop = ty + th - 6 - clamp((m.mic.opt[1] - 10) / 45, 0, 1) * (th - 12), bandBot = ty + th - 6 - clamp((m.mic.opt[0] - 10) / 45, 0, 1) * (th - 12);
          g.save(); g.strokeStyle = 'rgba(5,150,105,0.75)'; g.lineWidth = 2; g.setLineDash([3, 3]); ln(g, tx - 18, bandTop, tx - 4, bandTop, 'rgba(5,150,105,0.75)', 2, [3, 3]); ln(g, tx - 18, bandBot, tx - 4, bandBot, 'rgba(5,150,105,0.75)', 2, [3, 3]); g.restore();
          txt(g, '适温', tx - 22, (bandTop + bandBot) / 2, 9.5, C.green, 'right', '700');
          txt(g, m.temp + '℃', tx + 16, ty + th - 6 - fillH, 11.5, m.temp > 50 ? C.red : col, 'left', '800');
          txt(g, '温度', tx, ty - 10, 10.5, C.muted, 'center', '700');
          rr(g, 12, 196, w - 24, 106, 12, '#ffffff', '#e2e8f0', 1.5);
          txt(g, '发酵产物：' + m.product, 26, 216, 12.5, col, 'left', '800');
          wrap(g, m.stateText, 26, 240, w - 52, 17, 11.5, C.ink, '700');
          txt(g, m.fitText, 26, 286, 11.5, m.fit ? C.green : C.amber, 'left', '800');
          txt(g, '调一调温度、氧气和糖分，看看发酵会怎样变化', w / 2, 326, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'food', label: '想做什么发酵食品', value: 'yogurt', options: [
          { label: '酸奶', value: 'yogurt' }, { label: '馒头', value: 'bun' }, { label: '米酒', value: 'wine' }
        ] },
        { type: 'buttons', id: 'microbe', label: '用哪种微生物', value: 'lactic', options: [
          { label: '乳酸菌（细菌）', value: 'lactic' }, { label: '酵母菌（真菌）', value: 'yeast' }
        ] },
        { type: 'range', id: 'temp', label: '发酵温度', min: 10, max: 55, step: 1, value: 42, unit: '℃' },
        { type: 'buttons', id: 'oxygen', label: '氧气条件', value: '无氧', options: [
          { label: '无氧（密封）', value: '无氧' }, { label: '有氧（通气）', value: '有氧' }
        ] },
        { type: 'range', id: 'sugar', label: '糖分等原料', min: 0, max: 10, step: 1, value: 5, unit: ' 勺' }
      ],
      actions: [
        { id: 'prep', label: '一键准备', primary: true, run: function (api) { var f = FOODS[api.state.food] || FOODS.yogurt; api.setMany({ microbe: f.microbe, temp: Math.round((f.temp[0] + f.temp[1]) / 2), oxygen: f.oxygen, sugar: 5 }); api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.setMany({ food: 'yogurt', microbe: 'lactic', temp: 42, oxygen: '无氧', sugar: 5 }); api.refresh(); } }
      ],
      readouts: [
        { label: '所选食品', value: function (s, m) { return m.food.name; } },
        { label: '发酵产物', value: function (s, m) { return m.product; } },
        { label: '发酵状态', value: function (s, m) { return m.stateText; } },
        { label: '条件评价', value: function (s, m) { return m.fitText; } }
      ],
      compute: calc,
      note: '乳酸菌是细菌，无氧发酵产生乳酸，适合做酸奶、泡菜；酵母菌是真菌，有氧时产生二氧化碳和水，无氧时产生酒精和二氧化碳，适合做馒头、面包和米酒。温度过高会杀死菌种。'
    });
  };

  /* ============================================================
     b7a-u2-ch4-l1 给生物找类群
     ============================================================ */
  DEMOS['b7a-u2-ch4-l1'] = function (container, ctx) {
    var ITEMS = {
      peach: { name: '桃', emoji: '🍑', kind: 'plant', color: C.pink, q1: '有没有种子？', q2: '种子外面有没有果皮包被？', s1: '有种子，属于种子植物', s2: '种子外有果皮包被', group: '被子植物' },
      pine: { name: '油松', emoji: '🌲', kind: 'plant', color: C.green, q1: '有没有种子？', q2: '种子外面有没有果皮包被？', s1: '有种子，属于种子植物', s2: '种子裸露，没有果皮包被', group: '裸子植物' },
      fern: { name: '肾蕨', emoji: '🌿', kind: 'plant', color: '#15803d', q1: '有没有种子？', q2: '根、茎、叶有什么特点？', s1: '没有种子，用孢子繁殖', s2: '有根、茎、叶，有输导组织', group: '蕨类植物' },
      moss: { name: '葫芦藓', emoji: '🌱', kind: 'plant', color: '#65a30d', q1: '有没有种子？', q2: '根、茎、叶有什么特点？', s1: '没有种子，用孢子繁殖', s2: '有茎、叶，没有真正的根', group: '苔藓植物' },
      algae: { name: '水绵', emoji: '🟢', kind: 'plant', color: C.cyan, q1: '有没有种子？', q2: '根、茎、叶有什么特点？', s1: '没有种子，用孢子繁殖', s2: '没有根、茎、叶的分化', group: '藻类' },
      worm: { name: '蚯蚓', emoji: '🪱', kind: 'animal', color: '#b45309', q1: '有没有脊柱？', q2: '身体有没有体节？', s1: '没有脊柱，属于无脊椎动物', s2: '身体由许多体节组成', group: '环节动物' },
      snail: { name: '蜗牛', emoji: '🐌', kind: 'animal', color: C.purple, q1: '有没有脊柱？', q2: '身体柔软还是有外骨骼？', s1: '没有脊柱，属于无脊椎动物', s2: '身体柔软，有贝壳', group: '软体动物' },
      locust: { name: '蝗虫', emoji: '🦗', kind: 'animal', color: C.green, q1: '有没有脊柱？', q2: '体表有没有外骨骼？附肢分节吗？', s1: '没有脊柱，属于无脊椎动物', s2: '体表有外骨骼，身体和附肢分节', group: '节肢动物（昆虫）' },
      fish: { name: '金鱼', emoji: '🐟', kind: 'animal', color: C.blue, q1: '有没有脊柱？', q2: '用什么呼吸？用什么游泳？', s1: '有脊柱，属于脊椎动物', s2: '用鳃呼吸，用鳍游泳', group: '鱼类' },
      bird: { name: '麻雀', emoji: '🐦', kind: 'animal', color: C.purple, q1: '有没有脊柱？', q2: '体表覆羽吗？前肢变成翼吗？', s1: '有脊柱，属于脊椎动物', s2: '体表覆羽，前肢变成翼，卵生', group: '鸟类' },
      cat: { name: '猫', emoji: '🐱', kind: 'animal', color: C.orange, q1: '有没有脊柱？', q2: '体表被毛吗？怎样繁殖后代？', s1: '有脊柱，属于脊椎动物', s2: '体表被毛，胎生、哺乳', group: '哺乳动物' },
    };
    var order = ['peach', 'pine', 'fern', 'moss', 'algae', 'worm', 'snail', 'locust', 'fish', 'bird', 'cat'];
    var lastT = 0, autoT = 0, lastItem = 'peach';
    function calc(s) {
      var it = ITEMS[s.item] || ITEMS.peach; var st = clamp(Math.round(Number(s.step) || 0), 0, 3);
      return { it: it, step: st, v1: st >= 1 ? it.s1 : '', v2: st >= 2 ? it.s2 : '', vg: st >= 3 ? it.group : '' };
    }
    function drawAlgae(g, cx, cy, t) {
      for (var i = -1; i <= 1; i++) {
        g.save(); g.strokeStyle = '#22c55e'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
        for (var k = 0; k <= 20; k++) { var x = cx - 44 + k * 4.4, y = cy + i * 12 + Math.sin(k * 0.6 + t * 1.6 + i) * 5; if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke(); g.restore();
        for (var j = 0; j < 6; j++) circ(g, cx - 32 + j * 13, cy + i * 12 + Math.sin(j * 2 + t * 1.6 + i) * 5, 2.2, '#16a34a');
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '点一点桃、油松、肾蕨、葫芦藓、水绵或动物，拖动分类进度，按特征一步步找到它所属的类群',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var it = m.it; var st = m.step;
          bg(g, w, h);
          txt(g, '给生物找类群', 14, 18, 14, C.ink, 'left', '800');
          tag(g, it.kind === 'plant' ? '植物' : '动物', w - 12, 18, it.kind === 'plant' ? '#dcfce7' : '#ffedd5', it.kind === 'plant' ? '#166534' : '#c2410c', 11, 'right');
          if (s.item === 'algae') drawAlgae(g, w / 2, 66, t); else bigEmoji(g, it.emoji, w / 2, 66, 42);
          txt(g, it.name, w / 2, 104, 13, it.color, 'center', '800');
          var rows = [['① ' + it.q1, m.v1, st >= 1], ['② ' + it.q2, m.v2, st >= 2], ['③ 所属类群', m.vg, st >= 3]];
          var y0 = 122, rh = 46, gap = 7;
          for (var i = 0; i < 3; i++) {
            var y = y0 + i * (rh + gap), on = rows[i][2], cur = st === i || (st === 3 && i === 2);
            rr(g, 14, y, w - 28, rh, 10, on ? '#ffffff' : '#f8fafc', cur ? it.color : '#e2e8f0', cur ? 2.2 : 1.4);
            txt(g, rows[i][0], 26, y + 14, 10.5, cur ? it.color : C.muted, 'left', '700');
            if (on) txt(g, rows[i][1], 26, y + 32, 12, i === 2 ? it.color : C.ink, 'left', '800');
            else txt(g, '？', 26, y + 32, 12, '#cbd5e1', 'left', '800');
            if (i === 2 && on) tag(g, '找到了', w - 22, y + 23, hexA(it.color, 0.15), it.color, 10.5, 'right');
          }
          txt(g, '点“下一步”或拖动分类进度，一次只看一个特征', w / 2, 304, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'item', label: '选一种生物', value: 'peach', options: [
          { label: '桃', value: 'peach' }, { label: '油松', value: 'pine' }, { label: '肾蕨', value: 'fern' }, { label: '葫芦藓', value: 'moss' }, { label: '水绵', value: 'algae' },
          { label: '蚯蚓', value: 'worm' }, { label: '蜗牛', value: 'snail' }, { label: '蝗虫', value: 'locust' }, { label: '金鱼', value: 'fish' }, { label: '麻雀', value: 'bird' }, { label: '猫', value: 'cat' }
        ] },
        { type: 'range', id: 'step', label: '分类进度', min: 0, max: 3, step: 1, value: 0, unit: ' 步' }
      ],
      actions: [
        { id: 'next', label: '下一步', primary: true, run: function (api) { var st = Number(api.state.step) || 0; if (st < 3) { api.state.auto = 0; api.set('step', st + 1); api.refresh(); } else if (api.toast) api.toast('已经找到类群了，换一种生物或点“重新开始”再试一次。'); } },
        { id: 'auto', label: '自动分类', run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.auto = 0; api.set('step', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '观察对象', value: function (s, m) { return m.it.name; } },
        { label: '第一步', value: function (s, m) { return m.v1; } },
        { label: '第二步', value: function (s, m) { return m.v2; } },
        { label: '所属类群', value: function (s, m) { return m.vg; } }
      ],
      compute: calc,
      initial: { step: 0, auto: 0 },
      onState: function (api) {
        if (api.state.item !== lastItem) { lastItem = api.state.item; api.state.auto = 0; api.set('step', 0); }
      },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 1.25) { autoT = 0; var st = Number(api.state.step) || 0; api.set('step', st < 3 ? st + 1 : 0); api.refresh(); } }
      },
      note: '植物先看有没有种子，再看种子外有没有果皮包被；动物先看有没有脊柱，再看体表、呼吸和生殖方式。分类要一级一级往下分，每一步只看一个主要特征。'
    });
  };

  /* ============================================================
     b7a-u2-ch4-l2 把狼送进分类“地址”
     ============================================================ */
  DEMOS['b7a-u2-ch4-l2'] = function (container, ctx) {
    var ANIMALS = {
      wolf: { name: '狼', emoji: '🐺', color: C.blue, levels: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '犬科', '犬属', '狼'], sci: 'Canis lupus', relation: '它就是狼', note: '同种生物的共同特征最多，亲缘关系最近' },
      coyote: { name: '郊狼', emoji: '🐺', color: C.green, levels: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '犬科', '犬属', '郊狼'], sci: 'Canis latrans', relation: '同属不同种，亲缘关系最近', note: '和狼同属犬属，共同特征很多' },
      fox: { name: '狐', emoji: '🦊', color: C.orange, levels: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '犬科', '狐属', '狐'], sci: 'Vulpes vulpes', relation: '同科不同属，亲缘关系较近', note: '和狼同科（犬科），但不同属' },
      tiger: { name: '虎', emoji: '🐯', color: C.amber, levels: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '猫科', '豹属', '虎'], sci: 'Panthera tigris', relation: '同目不同科，亲缘关系较远', note: '和狼同属食肉目，但不同科' },
    };
    var LEVELS = ['界', '门', '纲', '目', '科', '属', '种'];
    var order = ['wolf', 'coyote', 'fox', 'tiger'];
    var lastT = 0, autoT = 0;
    function calc(s) {
      var a = ANIMALS[s.animal] || ANIMALS.wolf; var lv = clamp(Math.round(Number(s.level) || 0), 0, 6);
      return { a: a, lv: lv, levelName: LEVELS[lv], levelValue: a.levels[lv], sci: a.sci, relation: a.relation, note: a.note };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 330, ariaLabel: '选择狼、郊狼、狐或虎，从界到种逐级展开分类位置，看看谁和狼的亲缘关系更近，并认一认学名',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var a = m.a; var lv = m.lv;
          bg(g, w, h);
          txt(g, '把狼送进分类“地址”', 14, 18, 14, C.ink, 'left', '800');
          tag(g, a.name, w - 48, 18, hexA(a.color, 0.15), a.color, 11, 'right');
          bigEmoji(g, a.emoji, w - 24, 18, 24);
          var x0 = 14, rw = w - 28, y0 = 42, rh = 27, gap = 4;
          ln(g, x0 + 17, y0 + 13, x0 + 17, y0 + 6 * (rh + gap) + 13, '#cbd5e1', 2.5);
          for (var i = 0; i < 7; i++) {
            var y = y0 + i * (rh + gap), on = i <= lv, cur = i === lv;
            rr(g, x0, y, rw, rh, 9, on ? '#ffffff' : '#f8fafc', cur ? a.color : '#e2e8f0', cur ? 2.2 : 1.4);
            circ(g, x0 + 17, y + rh / 2, 10, on ? hexA(a.color, 0.16) : '#f1f5f9', on ? a.color : '#cbd5e1', 1.5);
            txt(g, LEVELS[i], x0 + 17, y + rh / 2 + 0.5, 10.5, on ? a.color : '#94a3b8', 'center', '800');
            if (on) {
              txt(g, a.levels[i], x0 + 36, y + rh / 2 + 0.5, 12, cur ? a.color : C.ink, 'left', cur ? '800' : '700');
              if (i === 6) txt(g, a.sci, x0 + rw - 10, y + rh / 2 + 0.5, 10.5, a.color, 'right', '700');
            } else txt(g, '？', x0 + 36, y + rh / 2 + 0.5, 12, '#cbd5e1', 'left', '800');
          }
          var py = y0 + 7 * (rh + gap) + 2;
          rr(g, 12, py, w - 24, 44, 11, '#ffffff', '#e2e8f0', 1.5);
          if (lv >= 6) { txt(g, '和狼的亲缘关系：' + a.relation, 24, py + 15, 11.5, a.color, 'left', '800'); txt(g, a.note, 24, py + 31, 10.5, C.sub, 'left', '600'); }
          else { txt(g, '继续点“下一级”，把' + a.name + '的分类位置找完整', 24, py + 22, 11.5, C.sub, 'left', '700'); }
          txt(g, '等级越低，共同特征越多，亲缘关系越近', w / 2, 324, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'animal', label: '选一种动物', value: 'wolf', options: [
          { label: '狼', value: 'wolf' }, { label: '郊狼', value: 'coyote' }, { label: '狐', value: 'fox' }, { label: '虎', value: 'tiger' }
        ] },
        { type: 'range', id: 'level', label: '展开到哪一级', min: 0, max: 6, step: 1, value: 0, unit: ' 级' }
      ],
      actions: [
        { id: 'next', label: '下一级', primary: true, run: function (api) { var lv = Number(api.state.level) || 0; if (lv < 6) { api.state.auto = 0; api.set('level', lv + 1); api.refresh(); } else if (api.toast) api.toast('已经展开到“种”了；换一种动物，比一比谁和狼的亲缘关系更近。'); } },
        { id: 'auto', label: '自动展开', run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '回到界', run: function (api) { api.state.auto = 0; api.set('level', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '当前等级', value: function (s, m) { return m.levelName; } },
        { label: '这一级的分类', value: function (s, m) { return m.levelValue; } },
        { label: '学名', value: function (s, m) { return m.sci; } },
        { label: '与狼的亲缘关系', value: function (s, m) { return m.relation; } }
      ],
      compute: calc,
      initial: { level: 0, auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 1.15) { autoT = 0; var lv = Number(api.state.level) || 0; if (lv < 6) { api.set('level', lv + 1); api.refresh(); } else { api.state.auto = 0; } } }
      },
      note: '分类等级从大到小是界、门、纲、目、科、属、种；种是最基本的分类单位。等级越低，共同特征越多，亲缘关系越近。双名法：属名 + 种加词，拉丁文、斜体书写。'
    });
  };
})();
