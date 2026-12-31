/* 生物七下 第三单元第1-2章、第四单元第1章 知识点动画（被子植物的一生 / 植物体内的物质与能量变化 / 人的生殖和发育）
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
  function card(g, x, y, w, h, label, value, color) {
    rr(g, x, y, w, h, 10, '#ffffff', '#e2e8f0', 1.5);
    txt(g, label, x + 10, y + 14, 10.5, C.muted, 'left', '700');
    wrap(g, value, x + 10, y + 32, w - 20, 15, 12, color || C.ink, '800');
  }
  function callout(g, ax, ay, lx, ly, text, color, align) {
    var tx = align === 'right' ? lx + 4 : lx - 4;
    ln(g, ax, ay, tx, ly, 'rgba(100,116,139,0.55)', 1.2);
    circ(g, ax, ay, 2.5, C.muted);
    halo(g, text, lx, ly, 10.5, color || C.sub, align || 'left', '700');
  }

  /* ============================================================
     b7b-u3-ch1-l1 种子萌发条件探究台
     ============================================================ */
  DEMOS['b7b-u3-ch1-l1'] = function (container, ctx) {
    var lastT = 0;
    function calc(s) {
      var water = Number(s.water) || 0, air = Number(s.air) || 0, temp = Number(s.temp) || 0;
      var waterOk = water >= 3 && water <= 8, airOk = air >= 5 && water <= 8, tempOk = temp >= 15 && temp <= 30;
      var germ = waterOk && airOk && tempOk, status;
      if (water < 3) status = '水分不足，种子不萌发';
      else if (water > 8) status = '水太多，种子缺氧';
      else if (air < 5) status = '空气不足，种子不萌发';
      else if (temp < 15) status = '温度太低，种子不萌发';
      else if (temp > 30) status = '温度太高，种子不萌发';
      else status = '条件适宜，种子正在萌发';
      return { water: water, air: air, temp: temp, germ: germ, status: status, waterText: water < 3 ? '干燥' : (water > 8 ? '水淹没' : '湿润'), seedName: s.seed === 'corn' ? '玉米种子' : '菜豆种子', view: s.view === 'profile' ? '剖面' : '外观', grow: clamp(Number(s.grow) || 0, 0, 1) };
    }
    function drawBean(g, w, s, t) {
      var cx = w / 2, cy = 112, sc = 48;
      g.beginPath(); g.moveTo(cx, cy - 0.95 * sc); g.bezierCurveTo(cx + 0.9 * sc, cy - 0.9 * sc, cx + 0.95 * sc, cy + 0.55 * sc, cx + 0.15 * sc, cy + 0.8 * sc); g.bezierCurveTo(cx - 0.6 * sc, cy + 1.0 * sc, cx - 1.0 * sc, cy + 0.35 * sc, cx - 0.85 * sc, cy - 0.3 * sc); g.bezierCurveTo(cx - 0.75 * sc, cy - 0.8 * sc, cx - 0.4 * sc, cy - 0.95 * sc, cx, cy - 0.95 * sc); g.closePath();
      g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.moveTo(cx + 0.05 * sc, cy - 0.9 * sc); g.quadraticCurveTo(cx + 0.35 * sc, cy - 0.1 * sc, cx + 0.05 * sc, cy + 0.72 * sc); g.strokeStyle = 'rgba(180,83,9,0.45)'; g.lineWidth = 1.8; g.stroke();
      g.save(); g.translate(cx - 0.22 * sc, cy + 0.45 * sc); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, 0.15 * sc, 0.3 * sc, 0, 0, Math.PI * 2); g.fillStyle = '#86efac'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.8; g.stroke(); g.restore();
      circ(g, cx - 0.2 * sc, cy + 0.22 * sc, 0.08 * sc, '#4ade80', '#15803d', 1.4);
      g.beginPath(); g.moveTo(cx - 0.1 * sc, cy + 0.55 * sc); g.quadraticCurveTo(cx + 0.02 * sc, cy + 0.72 * sc, cx + 0.15 * sc, cy + 0.85 * sc); g.strokeStyle = '#15803d'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke();
      callout(g, cx - 0.85 * sc, cy - 0.3 * sc, w * 0.17, 52, '种皮', '#b45309', 'left');
      callout(g, cx + 0.62 * sc, cy - 0.12 * sc, w * 0.84, 72, '子叶', '#b45309', 'right');
      callout(g, cx - 0.2 * sc, cy + 0.22 * sc, w * 0.17, 136, '胚芽', '#15803d', 'left');
      callout(g, cx - 0.05 * sc, cy + 0.62 * sc, w * 0.4, 192, '胚轴', '#15803d', 'left');
      callout(g, cx + 0.12 * sc, cy + 0.82 * sc, w * 0.72, 184, '胚根', '#15803d', 'left');
    }
    function drawCorn(g, w, s, t) {
      var cx = w / 2, cy = 112, sc = 48;
      g.beginPath(); g.moveTo(cx, cy - 0.95 * sc); g.bezierCurveTo(cx + 0.7 * sc, cy - 0.8 * sc, cx + 0.85 * sc, cy + 0.1 * sc, cx + 0.55 * sc, cy + 0.65 * sc); g.bezierCurveTo(cx + 0.3 * sc, cy + 1.0 * sc, cx - 0.35 * sc, cy + 0.95 * sc, cx - 0.65 * sc, cy + 0.55 * sc); g.bezierCurveTo(cx - 0.9 * sc, cy + 0.1 * sc, cx - 0.75 * sc, cy - 0.75 * sc, cx, cy - 0.95 * sc); g.closePath();
      g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = '#d97706'; g.lineWidth = 3.5; g.stroke();
      g.save(); g.globalAlpha = 0.55; g.beginPath(); g.ellipse(cx + 0.2 * sc, cy - 0.18 * sc, 0.42 * sc, 0.48 * sc, 0, 0, Math.PI * 2); g.fillStyle = '#fbbf24'; g.fill(); g.restore();
      g.save(); g.translate(cx - 0.32 * sc, cy + 0.28 * sc); g.rotate(0.2); g.beginPath(); g.ellipse(0, 0, 0.22 * sc, 0.34 * sc, 0, 0, Math.PI * 2); g.fillStyle = '#bbf7d0'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.8; g.stroke(); g.restore();
      circ(g, cx - 0.2 * sc, cy + 0.6 * sc, 0.09 * sc, '#4ade80', '#15803d', 1.4);
      g.beginPath(); g.moveTo(cx - 0.08 * sc, cy + 0.66 * sc); g.quadraticCurveTo(cx + 0.02 * sc, cy + 0.82 * sc, cx + 0.12 * sc, cy + 0.9 * sc); g.strokeStyle = '#15803d'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke();
      callout(g, cx - 0.68 * sc, cy - 0.5 * sc, w * 0.17, 50, '果皮和种皮', '#b45309', 'left');
      callout(g, cx + 0.48 * sc, cy - 0.3 * sc, w * 0.84, 66, '胚乳', '#b45309', 'right');
      callout(g, cx - 0.36 * sc, cy + 0.2 * sc, w * 0.17, 122, '子叶', '#15803d', 'left');
      callout(g, cx - 0.2 * sc, cy + 0.6 * sc, w * 0.17, 166, '胚芽', '#15803d', 'left');
      callout(g, cx - 0.02 * sc, cy + 0.72 * sc, w * 0.4, 194, '胚轴', '#15803d', 'left');
      callout(g, cx + 0.14 * sc, cy + 0.86 * sc, w * 0.72, 186, '胚根', '#15803d', 'left');
    }
    function drawDish(g, w, m, t) {
      var cx = w / 2, dishY = 132, dw = clamp(w * 0.42, 120, 180), dh = 58;
      rr(g, cx - dw / 2, dishY, dw, dh, 16, '#f8fafc', '#cbd5e1', 2);
      if (m.water >= 3) {
        var wl = m.water > 8 ? dishY + 10 : dishY + 28;
        rr(g, cx - dw / 2 + 5, wl, dw - 10, dishY + dh - wl - 5, 10, 'rgba(96,165,250,0.35)');
      }
      var sy = dishY + 26;
      if (m.grow > 0) {
        var rootL = 44 * m.grow, shootL = 58 * m.grow;
        g.save(); g.strokeStyle = '#92400e'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, sy); g.quadraticCurveTo(cx - 8, sy + rootL * 0.5, cx - 4, sy + rootL); g.stroke(); g.restore();
        g.save(); g.strokeStyle = '#16a34a'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, sy); g.quadraticCurveTo(cx + 2, sy - shootL * 0.5, cx, sy - shootL); g.stroke(); g.restore();
        if (m.grow > 0.45) { g.save(); g.translate(cx, sy - shootL); g.rotate(-0.6); g.beginPath(); g.ellipse(-9, 0, 10, 5, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.rotate(1.2); g.beginPath(); g.ellipse(9, 0, 10, 5, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
        if (m.grow > 0.25) { halo(g, '胚根', cx - 18, sy + rootL * 0.7, 10, '#92400e', 'right', '700'); halo(g, '胚芽', cx + 12, sy - shootL * 0.6, 10, '#15803d', 'left', '700'); }
      }
      g.save(); g.beginPath(); g.ellipse(cx, sy, 20, 15, 0, 0, Math.PI * 2); g.fillStyle = m.water > 8 ? '#d6b98c' : '#f4d29c'; g.fill(); g.strokeStyle = '#92400e'; g.lineWidth = 2; g.stroke(); g.restore();
      if (m.water > 8) { g.save(); g.globalAlpha = 0.35; rr(g, cx - dw / 2 + 5, dishY + 8, dw - 10, dh - 13, 10, '#60a5fa'); g.restore(); }
      for (var i = 0; i < 6; i++) { if (m.air >= 5 && m.water <= 8) circ(g, cx - 46 + i * 18 + Math.sin(t * 1.6 + i) * 4, dishY + 16 + (i % 3) * 8, 2.5, 'rgba(96,165,250,0.55)'); }
      var tx = w - 38, ty = 62, th = 58;
      rr(g, tx - 5, ty, 10, th, 5, '#ffffff', '#94a3b8', 1.5);
      var frac = clamp((m.temp - 0) / 40, 0, 1); rr(g, tx - 2.5, ty + th - 4 - frac * (th - 10), 5, frac * (th - 10), 2.5, m.temp >= 15 && m.temp <= 30 ? C.green : (m.temp > 30 ? C.red : C.blue));
      circ(g, tx, ty + th + 8, 8, m.temp >= 15 && m.temp <= 30 ? '#bbf7d0' : (m.temp > 30 ? '#fecaca' : '#bfdbfe'), '#94a3b8', 1.4);
      txt(g, m.temp + '℃', tx, ty - 12, 10.5, C.sub, 'center', '700');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '调节水分、空气和温度，看种子能否萌发；切换剖面，认一认菜豆和玉米种子的胚',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '种子萌发条件探究台', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.seedName + ' · ' + m.view, w - 12, 18, '#fef3c7', '#b45309', 11, 'right');
          if (s.view === 'profile') { if (s.seed === 'corn') drawCorn(g, w, s, t); else drawBean(g, w, s, t); }
          else drawDish(g, w, m, t);
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['水分', m.water + ' · ' + m.waterText], ['空气', m.air + ' / 10'], ['温度', m.temp + '℃'], ['萌发状态', m.status]];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], m.germ && i === 3 ? C.green : (i === 3 ? C.orange : C.ink)); }
          txt(g, '调一调水分、空气和温度；大多数种子萌发不需要光', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'seed', label: '观察哪种种子', value: 'bean', options: [{ label: '菜豆种子', value: 'bean' }, { label: '玉米种子', value: 'corn' }] },
        { type: 'buttons', id: 'view', label: '观察方式', value: 'appearance', options: [{ label: '外观', value: 'appearance' }, { label: '剖面', value: 'profile' }] },
        { type: 'range', id: 'water', label: '水分', min: 0, max: 10, step: 1, value: 6 },
        { type: 'range', id: 'air', label: '空气', min: 0, max: 10, step: 1, value: 8 },
        { type: 'range', id: 'temp', label: '温度', min: 0, max: 40, step: 1, value: 24, unit: '℃' }
      ],
      actions: [
        { id: 'good', label: '给适宜条件', primary: true, run: function (api) { api.setMany({ water: 6, air: 8, temp: 24 }); api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.grow = 0; api.refresh(); } }
      ],
      readouts: [
        { label: '水分', value: function (s, m) { return m.water + '（' + m.waterText + '）'; } },
        { label: '空气', value: function (s, m) { return m.air + ' / 10'; } },
        { label: '温度', value: function (s, m) { return m.temp + '℃'; } },
        { label: '萌发状态', value: function (s, m) { return m.status; } }
      ],
      compute: calc,
      initial: { grow: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        var m = calc(api.state);
        if (m.germ) api.state.grow = Math.min(1, (Number(api.state.grow) || 0) + dt * 0.2);
        else api.state.grow = Math.max(0, (Number(api.state.grow) || 0) - dt * 0.6);
      },
      note: '种子萌发的环境条件是适宜的温度、一定的水分和充足的空气；大多数种子萌发不需要光。自身条件：胚完整、有活力、不在休眠期。萌发时胚根先突破种皮，发育成根。'
    });
  };

  /* ============================================================
     b7b-u3-ch1-l2 根尖与芽的发育观察台
     ============================================================ */
  DEMOS['b7b-u3-ch1-l2'] = function (container, ctx) {
    var PARTS = {
      rootCap: { view: 'root', name: '根冠', feature: '细胞较大，排列不够整齐，像一顶帽子', func: '保护分生区', future: '保护根尖' },
      meristem: { view: 'root', name: '分生区', feature: '细胞小、排列紧密、细胞核大', func: '分裂产生新细胞', future: '增加细胞数量' },
      elongation: { view: 'root', name: '伸长区', feature: '细胞逐渐停止分裂，迅速伸长', func: '使根不断伸长', future: '增大细胞体积' },
      maturation: { view: 'root', name: '成熟区', feature: '表皮细胞向外突出形成根毛', func: '吸收水和无机盐的主要部位', future: '吸收水和无机盐' },
      growingPoint: { view: 'bud', name: '生长点', feature: '细胞分裂旺盛', func: '使芽轴不断伸长', future: '芽轴伸长' },
      leafPrimordium: { view: 'bud', name: '叶原基', feature: '细胞分裂、分化', func: '发育成幼叶', future: '幼叶' },
      youngLeaf: { view: 'bud', name: '幼叶', feature: '幼嫩的叶片', func: '发育成叶', future: '叶' },
      budAxis: { view: 'bud', name: '芽轴', feature: '芽的中央轴', func: '发育成茎', future: '茎' },
      budPrimordium: { view: 'bud', name: '芽原基', feature: '叶腋处的小突起', func: '发育成芽', future: '芽' },
    };
    var order = ['rootCap', 'meristem', 'elongation', 'maturation', 'growingPoint', 'leafPrimordium', 'youngLeaf', 'budAxis', 'budPrimordium'];
    var lastT = 0, autoT = 0;
    function calc(s) {
      var part = PARTS[s.part] || PARTS.meristem;
      return { part: part, name: part.name, view: part.view, feature: part.feature, func: part.func, future: part.future, partKey: s.part || 'meristem' };
    }
    function drawCells(g, cx, cy, pw, part, t) {
      if (part === 'meristem') {
        for (var i = 0; i < 4; i++) { var x = cx - 52 + i * 26; rr(g, x, cy - 14, 22, 28, 5, '#dcfce7', '#16a34a', 1.6); circ(g, x + 11, cy, 4, '#4ade80'); }
        arr(g, cx - 20, cy + 30, cx + 20, cy + 30, C.orange, 2);
        txt(g, '细胞分裂，数量增多', cx, cy + 46, 10.5, C.green, 'center', '700');
      } else if (part === 'elongation') {
        for (var j = 0; j < 3; j++) { var h = 28 + 10 * Math.sin(t * 1.8 + j * 1.2); rr(g, cx - 36 + j * 30, cy - h / 2, 20, h, 5, '#dcfce7', '#16a34a', 1.6); circ(g, cx - 26 + j * 30, cy, 4, '#4ade80'); }
        txt(g, '细胞伸长，体积增大', cx, cy + 46, 10.5, C.green, 'center', '700');
      } else if (part === 'maturation') {
        rr(g, cx - 56, cy - 20, 46, 40, 8, '#dcfce7', '#16a34a', 1.8); circ(g, cx - 36, cy, 5, '#4ade80');
        var hl = 34 + 10 * Math.sin(t * 1.6);
        g.save(); g.strokeStyle = '#16a34a'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 10, cy - 4); g.quadraticCurveTo(cx + 18, cy - 16, cx + hl + 4, cy - 6); g.stroke(); g.restore();
        halo(g, '根毛', cx + hl + 8, cy - 24, 10, C.green, 'center', '700');
        txt(g, '吸收面积增大', cx, cy + 46, 10.5, C.green, 'center', '700');
      } else {
        for (var k = 0; k < 3; k++) { var x2 = cx - 48 + k * 32; rr(g, x2, cy - 18, 28, 36, 8, '#fef9c3', '#ca8a04', 1.8); circ(g, x2 + 14, cy + 4, 5, '#fde047'); }
        txt(g, '保护分生区', cx, cy + 46, 10.5, '#a16207', 'center', '700');
      }
    }
    function drawRoot(g, w, part, t) {
      var cx = w * 0.27, top = 58;
      var zones = [
        { key: 'maturation', name: '成熟区', y: top, h: 42, color: '#bbf7d0' },
        { key: 'elongation', name: '伸长区', y: top + 42, h: 38, color: '#86efac' },
        { key: 'meristem', name: '分生区', y: top + 80, h: 32, color: '#4ade80' },
        { key: 'rootCap', name: '根冠', y: top + 112, h: 28, color: '#d9f99d' }
      ];
      for (var i = 0; i < 4; i++) { var hy = top + 8 + i * 9; ln(g, cx - 15, hy, cx - 26, hy - 5, '#15803d', 1.6); ln(g, cx + 15, hy, cx + 26, hy - 5, '#15803d', 1.6); }
      zones.forEach(function (z) { rr(g, cx - 15, z.y, 30, z.h, 6, z.color, '#15803d', 1.6); if (part === z.key) rr(g, cx - 18, z.y - 2, 36, z.h + 4, 8, null, C.orange, 2.4); });
      g.beginPath(); g.ellipse(cx, top + 126, 16, 12, 0, 0, Math.PI * 2); g.fillStyle = '#d9f99d'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.6; g.stroke();
      zones.forEach(function (z) { var ly = z.y + z.h / 2; callout(g, cx + 18, ly, cx + 42, ly, z.name, part === z.key ? C.orange : C.sub, 'left'); });
      var px = w * 0.53, pw = w * 0.43, py = 55, ph = 140;
      rr(g, px, py, pw, ph, 12, '#ffffff', '#e2e8f0', 1.5);
      txt(g, '放大看细胞', px + 12, py + 18, 11.5, C.ink, 'left', '800');
      drawCells(g, px + pw / 2, py + 82, pw, part, t);
    }
    function drawBud(g, w, part, t) {
      var cx = w * 0.27;
      rr(g, cx - 6, 108, 12, 82, 5, '#bbf7d0', '#16a34a', 1.6);
      if (part === 'budAxis') rr(g, cx - 9, 106, 18, 86, 7, null, C.orange, 2.4);
      g.beginPath(); g.ellipse(cx, 96, 16, 13, 0, 0, Math.PI * 2); g.fillStyle = '#86efac'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.8; g.stroke();
      if (part === 'growingPoint') circ(g, cx, 96, 20 + 2 * Math.sin(t * 4), null, C.orange, 2.2);
      [[-1, -0.55], [1, 0.55]].forEach(function (d) { g.save(); g.translate(cx + d[0] * 17, 112); g.rotate(d[1]); g.beginPath(); g.ellipse(0, 0, 10, 20, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.6; g.stroke(); g.restore(); });
      if (part === 'youngLeaf') { circ(g, cx - 17, 112, 15, null, C.orange, 2); circ(g, cx + 17, 112, 15, null, C.orange, 2); }
      circ(g, cx - 10, 98, 5, '#86efac', '#15803d', 1.2); circ(g, cx + 10, 98, 5, '#86efac', '#15803d', 1.2);
      if (part === 'leafPrimordium') { circ(g, cx - 10, 98, 9, null, C.orange, 2); circ(g, cx + 10, 98, 9, null, C.orange, 2); }
      circ(g, cx - 10, 145, 5, '#86efac', '#15803d', 1.2); circ(g, cx + 10, 145, 5, '#86efac', '#15803d', 1.2);
      if (part === 'budPrimordium') { circ(g, cx - 10, 145, 9, null, C.orange, 2); circ(g, cx + 10, 145, 9, null, C.orange, 2); }
      callout(g, cx, 84, cx, 54, '生长点', part === 'growingPoint' ? C.orange : C.sub, 'center');
      callout(g, cx - 10, 98, cx - 44, 88, '叶原基', part === 'leafPrimordium' ? C.orange : C.sub, 'right');
      callout(g, cx + 18, 112, cx + 44, 106, '幼叶', part === 'youngLeaf' ? C.orange : C.sub, 'left');
      callout(g, cx + 8, 140, cx + 44, 146, '芽轴', part === 'budAxis' ? C.orange : C.sub, 'left');
      callout(g, cx - 10, 145, cx - 44, 162, '芽原基', part === 'budPrimordium' ? C.orange : C.sub, 'right');
      var px = w * 0.53, pw = w * 0.43, py = 55, ph = 140;
      rr(g, px, py, pw, ph, 12, '#ffffff', '#e2e8f0', 1.5);
      txt(g, '将来发育成', px + 12, py + 18, 11.5, C.ink, 'left', '800');
      var target = { growingPoint: ['⬆️', '芽轴伸长'], leafPrimordium: ['🌱', '幼叶'], youngLeaf: ['🍃', '叶'], budAxis: ['🌿', '茎'], budPrimordium: ['🌱', '芽'] }[part] || ['🌱', '芽'];
      bigEmoji(g, target[0], px + pw / 2, py + 68, 40);
      txt(g, target[1], px + pw / 2, py + 116, 14, C.orange, 'center', '800');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '点击根尖的四个区域或芽的各部分，观察细胞分裂、伸长和将来发育成的结构',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var part = m.partKey;
          bg(g, w, h);
          txt(g, '根尖与芽的发育观察台', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.view === 'root' ? '根尖' : '芽', w - 12, 18, m.view === 'root' ? '#dcfce7' : '#fef3c7', m.view === 'root' ? '#166534' : '#b45309', 11, 'right');
          if (m.view === 'root') drawRoot(g, w, part, t); else drawBud(g, w, part, t);
          var cw = (w - 36) / 2, ch = 52, x0 = 14, y0 = 205;
          var items = [['观察部位', m.name], ['细胞特点', m.feature], ['主要功能', m.func], ['将来发育成', m.future]];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], i === 0 ? C.orange : C.ink); }
          txt(g, '点一点根尖的四个区域，再点一点芽的各部分；橙色圈是当前观察的部位', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'part', label: '观察哪个部位', value: 'meristem', options: [
          { label: '根冠', value: 'rootCap' }, { label: '分生区', value: 'meristem' }, { label: '伸长区', value: 'elongation' }, { label: '成熟区', value: 'maturation' },
          { label: '生长点', value: 'growingPoint' }, { label: '叶原基', value: 'leafPrimordium' }, { label: '幼叶', value: 'youngLeaf' }, { label: '芽轴', value: 'budAxis' }, { label: '芽原基', value: 'budPrimordium' }
        ] }
      ],
      actions: [
        { id: 'next', label: '下一个', primary: true, run: function (api) { var i = order.indexOf(api.state.part); if (i < 0) i = 0; api.set('part', order[(i + 1) % order.length]); api.refresh(); } },
        { id: 'auto', label: '自动观察', run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.auto = 0; api.set('part', 'meristem'); api.refresh(); } }
      ],
      readouts: [
        { label: '观察部位', value: function (s, m) { return m.name; } },
        { label: '细胞特点', value: function (s, m) { return m.feature; } },
        { label: '主要功能', value: function (s, m) { return m.func; } },
        { label: '将来发育成', value: function (s, m) { return m.future; } }
      ],
      compute: calc,
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 2.3) { autoT = 0; var i = order.indexOf(api.state.part); if (i < 0) i = 0; api.set('part', order[(i + 1) % order.length]); api.refresh(); } }
      },
      note: '根尖从下到上是根冠、分生区、伸长区、成熟区；幼根生长靠分生区细胞分裂和伸长区细胞伸长。芽轴发育成茎，幼叶发育成叶，芽原基发育成芽，生长点使芽轴伸长。'
    });
  };

  /* ============================================================
     b7b-u3-ch1-l3 花的结构与果实形成
     ============================================================ */
  DEMOS['b7b-u3-ch1-l3'] = function (container, ctx) {
    var PARTS = {
      petal: { name: '花瓣', role: '吸引昆虫传粉、保护花蕾', future: '凋落' },
      anther: { name: '花药', role: '产生花粉', future: '凋落（花粉已散出）' },
      filament: { name: '花丝', role: '支持花药', future: '凋落' },
      stigma: { name: '柱头', role: '接受花粉', future: '凋落' },
      style: { name: '花柱', role: '花粉管穿过', future: '凋落' },
      ovary: { name: '子房', role: '内含胚珠', future: '发育成果实' },
      ovule: { name: '胚珠', role: '内含卵细胞', future: '发育成种子' },
    };
    var STAGES = [
      { name: '花的结构', focus: '雄蕊和雌蕊是花的主要结构', future: '子房→果实，胚珠→种子', tip: '花瓣、花萼主要起保护和吸引作用' },
      { name: '传粉与受精', focus: '花粉落到柱头→萌发花粉管→精子与卵细胞在胚珠内结合', future: '受精卵是新生命的起点', tip: '传粉分自花传粉和异花传粉' },
      { name: '果实形成', focus: '子房发育成果实，子房壁发育成果皮，胚珠发育成种子，受精卵发育成胚', future: '一个胚珠发育成一粒种子', tip: '传粉不足会缺粒、空瘪，可人工辅助授粉' },
    ];
    var lastT = 0, autoT = 0;
    function calc(s) {
      var stage = clamp(Math.round(Number(s.stage) || 0), 0, 2); var part = PARTS[s.part] || PARTS.ovule; var st = STAGES[stage];
      var focus, future, tip;
      if (stage === 0) { focus = part.name + '：' + part.role; future = part.future; tip = '雄蕊和雌蕊是花的主要结构'; }
      else { focus = st.focus; future = st.future; tip = st.tip; }
      return { stage: stage, partKey: s.part || 'ovule', part: part, stageName: st.name, focus: focus, future: future, tip: tip };
    }
    function drawFlower(g, w, part, stage, t) {
      var cx = w / 2, cy = 122;
      ln(g, cx, 198, cx, 164, '#16a34a', 5);
      [-1, 1].forEach(function (d) { g.save(); g.translate(cx + d * 23, 158); g.rotate(d * 0.55); g.beginPath(); g.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2); g.fillStyle = '#86efac'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.5; g.stroke(); g.restore(); });
      for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; var px = cx + Math.cos(a) * 34, py = cy - 12 + Math.sin(a) * 30; g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2); g.beginPath(); g.ellipse(0, 0, 18, 28, 0, 0, Math.PI * 2); g.fillStyle = '#fbcfe8'; g.fill(); g.strokeStyle = '#db2777'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
      g.beginPath(); g.ellipse(cx, 162, 26, 9, 0, 0, Math.PI * 2); g.fillStyle = '#86efac'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 2; g.stroke();
      var anthers = [[-28, 100], [-10, 88], [10, 88], [28, 100]];
      anthers.forEach(function (p) { ln(g, cx, 150, cx + p[0], p[1] + 4, '#65a30d', 2.2); g.save(); g.beginPath(); g.ellipse(cx + p[0], p[1], 7, 4.5, p[0] * 0.02, 0, Math.PI * 2); g.fillStyle = '#facc15'; g.fill(); g.strokeStyle = '#ca8a04'; g.lineWidth = 1.2; g.stroke(); g.restore(); });
      rr(g, cx - 2, 88, 4, 38, 2, '#4ade80', '#15803d', 1.2);
      rr(g, cx - 8, 82, 16, 7, 3.5, '#f9a8d4', '#be185d', 1.2);
      g.beginPath(); g.ellipse(cx, 142, 15, 20, 0, 0, Math.PI * 2); g.fillStyle = '#bbf7d0'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 2; g.stroke();
      circ(g, cx - 4, 138, 4.5, '#fde047', '#ca8a04', 1.2); circ(g, cx + 5, 147, 4.5, '#fde047', '#ca8a04', 1.2);
      if (stage === 0) {
        var anchor = { petal: [cx - 30, cy - 24], anther: [cx - 28, 100], filament: [cx - 16, 128], stigma: [cx, 86], style: [cx, 106], ovary: [cx, 142], ovule: [cx + 5, 147] }[part] || [cx, 142];
        circ(g, anchor[0], anchor[1], 17 + 3 * Math.sin(t * 4), null, C.orange, 2.2);
        callout(g, cx - 28, 100, w * 0.16, 86, '花药', part === 'anther' ? C.orange : C.sub, 'left');
        callout(g, cx - 20, 128, w * 0.16, 118, '花丝', part === 'filament' ? C.orange : C.sub, 'left');
        callout(g, cx - 36, cy - 22, w * 0.16, 150, '花瓣', part === 'petal' ? C.orange : C.sub, 'left');
        callout(g, cx - 30, 158, w * 0.16, 180, '花萼', C.sub, 'left');
        callout(g, cx, 84, w * 0.84, 80, '柱头', part === 'stigma' ? C.orange : C.sub, 'right');
        callout(g, cx + 15, 140, w * 0.84, 132, '子房', part === 'ovary' ? C.orange : C.sub, 'right');
        callout(g, cx + 5, 147, w * 0.84, 166, '胚珠', part === 'ovule' ? C.orange : C.sub, 'right');
      } else if (stage === 1) {
        for (var k = 0; k < 6; k++) { var ph = (t * 0.35 + k * 0.17) % 1; var sx = cx + (k % 2 ? 24 : -24), sy = 96; var qx = sx + (cx - sx) * ph, qy = sy + (84 - sy) * ph - Math.sin(ph * Math.PI) * 18; circ(g, qx, qy, 3, '#facc15', '#ca8a04', 1); }
        var tube = clamp(((t * 0.35) % 1) * 1.5, 0, 1);
        g.save(); g.strokeStyle = '#16a34a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, 86); g.lineTo(cx, 86 + tube * 48); g.stroke(); g.restore();
        if (tube > 0.8) { circ(g, cx - 3, 132, 2.4, '#7c3aed'); circ(g, cx + 3, 136, 2.4, '#7c3aed'); }
        halo(g, '花粉', cx + 40, 86, 10.5, '#b45309', 'left', '700');
        halo(g, '花粉管', cx + 40, 112, 10.5, C.green, 'left', '700');
        halo(g, '胚珠（内有卵细胞）', cx + 40, 148, 10.5, '#b45309', 'left', '700');
      } else {
        g.beginPath(); g.ellipse(w * 0.2, 120, 26, 34, 0, 0, Math.PI * 2); g.fillStyle = '#bbf7d0'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 2.4; g.stroke();
        circ(g, w * 0.2 - 8, 112, 6, '#fde047', '#ca8a04', 1.2); circ(g, w * 0.2 + 8, 124, 6, '#fde047', '#ca8a04', 1.2); circ(g, w * 0.2, 138, 5, '#fde047', '#ca8a04', 1.2);
        txt(g, '子房', w * 0.2, 168, 12, '#15803d', 'center', '800');
        txt(g, '胚珠', w * 0.2, 186, 10.5, '#b45309', 'center', '700');
        arr(g, w * 0.32, 120, w * 0.64, 120, C.orange, 3);
        halo(g, '发育', w * 0.48, 104, 11, C.orange, 'center', '700');
        var fx = w * 0.78, fy = 120;
        g.save(); g.beginPath(); g.ellipse(fx, fy, 38, 42, 0, 0, Math.PI * 2); g.fillStyle = '#fdba74'; g.fill(); g.strokeStyle = '#c2410c'; g.lineWidth = 2.4; g.stroke(); g.restore();
        g.save(); g.beginPath(); g.moveTo(fx - 6, fy - 40); g.quadraticCurveTo(fx + 2, fy, fx - 2, fy + 40); g.strokeStyle = 'rgba(194,65,12,0.5)'; g.lineWidth = 2; g.stroke(); g.restore();
        g.save(); g.translate(fx + 8, fy - 42); g.rotate(-0.5); g.beginPath(); g.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.2; g.stroke(); g.restore();
        g.save(); g.beginPath(); g.ellipse(fx, fy, 12, 18, 0.2, 0, Math.PI * 2); g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1.5; g.stroke(); g.restore();
        txt(g, '果实', fx, 174, 12, '#c2410c', 'center', '800');
        txt(g, '种子', fx, 190, 10.5, '#b45309', 'center', '700');
        halo(g, '子房壁→果皮', w * 0.48, 158, 10.5, '#c2410c', 'center', '700');
        halo(g, '受精卵→胚', w * 0.48, 180, 10.5, '#7c3aed', 'center', '700');
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '点一点花的各部分，切换传粉与受精、果实形成，观察子房和胚珠的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '花的结构与果实形成', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.stageName, w - 12, 18, '#fce7f3', '#be185d', 11, 'right');
          drawFlower(g, w, m.partKey, m.stage, t);
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['当前阶段', m.stageName], ['观察重点', m.focus], ['发育去向', m.future], ['关键提醒', m.tip]];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], i === 1 ? C.pink : C.ink); }
          txt(g, '先认花的结构，再看传粉、受精，最后看子房怎样变成果实', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'stage', label: '看到哪一步', value: 0, options: [{ label: '花的结构', value: 0 }, { label: '传粉与受精', value: 1 }, { label: '果实形成', value: 2 }] },
        { type: 'buttons', id: 'part', label: '观察花的哪个部分', value: 'ovule', options: [
          { label: '花瓣', value: 'petal' }, { label: '花药', value: 'anther' }, { label: '花丝', value: 'filament' }, { label: '柱头', value: 'stigma' }, { label: '花柱', value: 'style' }, { label: '子房', value: 'ovary' }, { label: '胚珠', value: 'ovule' }
        ] }
      ],
      actions: [
        { id: 'auto', label: '自动演示', primary: true, run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.auto = 0; api.setMany({ stage: 0, part: 'ovule' }); api.refresh(); } }
      ],
      readouts: [
        { label: '当前阶段', value: function (s, m) { return m.stageName; } },
        { label: '观察重点', value: function (s, m) { return m.focus; } },
        { label: '发育去向', value: function (s, m) { return m.future; } },
        { label: '关键提醒', value: function (s, m) { return m.tip; } }
      ],
      compute: calc,
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 2.6) { autoT = 0; var st = Number(api.state.stage) || 0; api.set('stage', (st + 1) % 3); api.refresh(); } }
      },
      note: '雄蕊和雌蕊是花的主要结构；传粉后花粉萌发长出花粉管，精子与卵细胞在胚珠内结合形成受精卵；受精后子房发育成果实，子房壁发育成果皮，胚珠发育成种子，受精卵发育成胚。'
    });
  };

  /* ============================================================
     b7b-u3-ch2-l1 水在植物体内怎样运输和散失
     ============================================================ */
  DEMOS['b7b-u3-ch2-l1'] = function (container, ctx) {
    var FOCUS = {
      root: { name: '根', note: '根尖成熟区吸收水和无机盐' },
      stem: { name: '茎', note: '导管自下而上运输水和无机盐' },
      leaf: { name: '叶', note: '气孔是蒸腾作用的门户' },
    };
    var lastT = 0;
    function calc(s) {
      var light = Number(s.light) || 0, hum = Number(s.humidity) || 0;
      var open = clamp((light - 20) / 60, 0, 1) * clamp((90 - hum) / 50, 0, 1);
      var rate = Math.round(open * 100);
      var stoma = rate > 60 ? '张开' : (rate > 25 ? '半开' : '关闭');
      var status = rate > 60 ? '蒸腾旺盛' : (rate > 25 ? '蒸腾较慢' : '蒸腾很弱');
      var f = FOCUS[s.focus] || FOCUS.leaf;
      return { light: light, hum: hum, rate: rate, stoma: stoma, status: status, focus: s.focus || 'leaf', focusName: f.name, focusNote: f.note };
    }
    function drawPlant(g, w, m, t) {
      var cx = w * 0.27, groundY = 168;
      g.fillStyle = 'rgba(253,230,138,0.75)'; g.fillRect(0, groundY, w * 0.52, 34);
      g.fillStyle = 'rgba(180,83,9,0.18)'; g.fillRect(0, groundY, w * 0.52, 5);
      for (var i = 0; i < 5; i++) { var ex = cx - 42 + i * 21, ey = groundY + 20 + (i % 2) * 7; g.save(); g.strokeStyle = '#92400e'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, groundY); g.quadraticCurveTo(cx + (ex - cx) * 0.4, groundY + 10, ex, ey); g.stroke(); g.restore(); }
      ln(g, cx, groundY, cx, 64, '#16a34a', 6);
      ln(g, cx, groundY - 4, cx, 70, 'rgba(37,99,235,0.55)', 1.6, [4, 4]);
      var leaves = [[-1, 82, -0.5], [1, 100, 0.5], [-1, 120, -0.5], [1, 138, 0.5]];
      leaves.forEach(function (L) { g.save(); g.translate(cx + L[0] * 32, L[1]); g.rotate(L[2]); g.beginPath(); g.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.6; g.stroke(); g.restore(); });
      g.save(); g.beginPath(); g.ellipse(cx, 60, 14, 24, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1.6; g.stroke(); g.restore();
      for (var k = 0; k < 6; k++) { var ph = ((t * (0.18 + m.rate * 0.0025) + k / 6) % 1); var y = groundY - ph * (groundY - 80); circ(g, cx + Math.sin(ph * 12 + k) * 2, y, 2.6, 'rgba(37,99,235,0.75)'); }
      var n = Math.round(m.rate / 20);
      for (var v = 0; v < n; v++) { var vp = ((t * 0.5 + v * 0.23) % 1); var side = v % 2 ? 1 : -1; var sx = cx + side * 40, sy = 80 + (v % 4) * 18; circ(g, sx + side * vp * 22, sy - vp * 36, 2.4, 'rgba(56,189,248,' + (0.7 * (1 - vp)) + ')'); }
      if (m.focus === 'root') { g.save(); g.setLineDash([4, 4]); circ(g, cx, groundY + 14, 30, null, C.orange, 2); g.restore(); halo(g, '根：吸收水分', cx, 198, 10.5, C.orange, 'center', '700'); }
      else if (m.focus === 'stem') { g.save(); g.setLineDash([4, 4]); rr(g, cx - 14, 90, 28, 70, 10, null, C.orange, 2); g.restore(); halo(g, '茎：导管向上运输', cx + 70, 112, 10.5, C.orange, 'center', '700'); }
      else { g.save(); g.setLineDash([4, 4]); circ(g, cx + 40, 82, 24, null, C.orange, 2); g.restore(); halo(g, '叶：气孔散失水蒸气', cx + 70, 70, 10.5, C.orange, 'center', '700'); }
    }
    function drawStoma(g, w, m, t) {
      var px = w * 0.56, py = 55, pw = w * 0.4, ph = 128;
      rr(g, px, py, pw, ph, 12, '#ffffff', '#e2e8f0', 1.5);
      txt(g, '气孔：蒸腾作用的门户', px + 12, py + 18, 11.5, C.ink, 'left', '800');
      var cxs = px + pw / 2, cys = py + 74, gap = 2 + (m.rate / 100) * 17;
      g.beginPath(); g.ellipse(cxs, cys, gap + 3, 21, 0, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      [[-1], [1]].forEach(function (d) { g.save(); g.translate(cxs + d[0] * (gap + 13), cys); g.beginPath(); g.ellipse(0, 0, 13, 27, 0, 0, Math.PI * 2); g.fillStyle = '#bbf7d0'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 2; g.stroke(); circ(g, d[0] * 3, 0, 3.5, '#4ade80'); g.restore(); });
      halo(g, '保卫细胞', cxs - gap - 24, cys - 34, 10, C.green, 'center', '700');
      halo(g, '气孔', cxs + gap + 26, cys + 34, 10, C.green, 'center', '700');
      tag(g, m.stoma, cxs, py + 108, m.rate > 60 ? '#dcfce7' : (m.rate > 25 ? '#fef3c7' : '#e0f2fe'), m.rate > 60 ? '#166534' : (m.rate > 25 ? '#b45309' : '#0369a1'), 10.5, 'center');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '点击根、茎、叶，观察水分沿导管向上运输；调节光照和湿度，观察气孔开闭和蒸腾快慢',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '水在植物体内怎样运输和散失', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '光照 ' + m.light + '% · 湿度 ' + m.hum + '%', w - 12, 18, '#e0f2fe', '#0369a1', 11, 'right');
          drawPlant(g, w, m, t);
          drawStoma(g, w, m, t);
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['观察部位', m.focusName + '：' + m.focusNote], ['气孔状态', m.stoma], ['蒸腾快慢', m.status], ['水的去向', '根吸收→导管向上→叶片气孔散失']];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], i === 1 ? C.blue : C.ink); }
          txt(g, '调一调光照和湿度：光照强、湿度低时，气孔张开，蒸腾加快', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'focus', label: '观察哪个部位', value: 'leaf', options: [{ label: '根', value: 'root' }, { label: '茎', value: 'stem' }, { label: '叶', value: 'leaf' }] },
        { type: 'range', id: 'light', label: '光照强度', min: 0, max: 100, step: 1, value: 75, unit: '%' },
        { type: 'range', id: 'humidity', label: '空气湿度', min: 20, max: 100, step: 1, value: 45, unit: '%' }
      ],
      actions: [
        { id: 'reset', label: '恢复默认', primary: true, run: function (api) { api.setMany({ focus: 'leaf', light: 75, humidity: 45 }); api.refresh(); } }
      ],
      readouts: [
        { label: '观察部位', value: function (s, m) { return m.focusName + '：' + m.focusNote; } },
        { label: '气孔状态', value: function (s, m) { return m.stoma; } },
        { label: '蒸腾快慢', value: function (s, m) { return m.status; } },
        { label: '水的去向', value: function () { return '根吸收→导管向上→叶片气孔散失'; } }
      ],
      compute: calc,
      animate: function (api, t) { lastT = t; },
      note: '根尖成熟区吸收水和无机盐，导管自下而上运输；叶片的气孔是蒸腾作用的门户，保卫细胞吸水膨胀时气孔张开，失水时关闭。蒸腾作用促进运输、降低叶温、参与水循环。'
    });
  };

  /* ============================================================
     b7b-u3-ch2-l2 光合作用：光、二氧化碳与淀粉
     ============================================================ */
  DEMOS['b7b-u3-ch2-l2'] = function (container, ctx) {
    function calc(s) {
      var light = Number(s.light) || 0, co2 = Number(s.co2) || 0;
      var mask = s.mask === 'cover' ? 'cover' : 'light', iodine = !!s.iodine;
      var rate = Math.round(light * co2 / 100);
      var o2 = rate >= 65 ? '多' : (rate >= 30 ? '较多' : (rate >= 8 ? '少' : '几乎没有'));
      var starch;
      if (!iodine) starch = '还没滴碘液';
      else if (rate < 8) starch = '叶片不变蓝，没有制造淀粉';
      else if (mask === 'cover') starch = '见光部分变蓝，遮光部分不变蓝';
      else starch = '叶片变蓝，制造了淀粉';
      return { light: light, co2: co2, mask: mask, iodine: iodine, rate: rate, o2: o2, starch: starch };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '调节光照强度和二氧化碳浓度，观察氧气和淀粉的产生；切换遮光与见光，滴加碘液看变蓝区域',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '光合作用：光、二氧化碳与淀粉', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '光照 ' + m.light + '% · CO₂ ' + m.co2 + '%', w - 12, 18, '#dcfce7', '#166534', 11, 'right');
          var sx = w - 54, sy = 64, sr = 20;
          g.save(); g.globalAlpha = 0.25 + m.light / 140; circ(g, sx, sy, sr + 10, '#fde047'); g.restore();
          circ(g, sx, sy, sr, m.light > 5 ? '#fde047' : '#e2e8f0', '#ca8a04', 2);
          for (var r = 0; r < 8; r++) { var a = r * Math.PI / 4 + t * 0.15; ln(g, sx + Math.cos(a) * (sr + 5), sy + Math.sin(a) * (sr + 5), sx + Math.cos(a) * (sr + 5 + 8 + m.light * 0.06), sy + Math.sin(a) * (sr + 5 + 8 + m.light * 0.06), 'rgba(202,138,4,' + (0.25 + m.light / 200) + ')', 2); }
          var cx = w * 0.36, cy = 120, rx = 78, ry = 38;
          g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.clip();
          if (m.iodine && m.rate >= 8) {
            if (m.mask === 'cover') { g.fillStyle = '#fef9c3'; g.fillRect(cx - rx, cy - ry, rx, ry * 2); g.fillStyle = '#60a5fa'; g.fillRect(cx, cy - ry, rx, ry * 2); }
            else { g.fillStyle = '#60a5fa'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); }
          } else if (m.iodine) { g.fillStyle = '#fef9c3'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); }
          else { g.fillStyle = '#86efac'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); }
          if (m.mask === 'cover' && !m.iodine) { g.fillStyle = 'rgba(30,41,59,0.86)'; g.fillRect(cx - rx, cy - ry, rx, ry * 2); }
          g.restore();
          g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.strokeStyle = '#15803d'; g.lineWidth = 2.4; g.stroke(); g.restore();
          ln(g, cx - rx + 8, cy, cx + rx - 8, cy, 'rgba(21,128,61,0.45)', 1.6);
          if (m.rate > 0 && !m.iodine) { for (var sg = 0; sg < Math.round(m.rate / 22); sg++) circ(g, cx - 42 + (sg * 23) % 80, cy - 12 + (sg % 3) * 12, 3.2, '#facc15'); }
          if (m.mask === 'cover') { halo(g, '遮光', cx - 44, cy - ry - 12, 10.5, '#334155', 'center', '700'); halo(g, '见光', cx + 44, cy - ry - 12, 10.5, C.green, 'center', '700'); }
          if (m.iodine) { halo(g, m.rate >= 8 ? (m.mask === 'cover' ? '见光部分变蓝' : '叶片变蓝') : '叶片不变蓝', cx, cy + ry + 14, 10.5, m.rate >= 8 ? C.blue : '#b45309', 'center', '700'); }
          for (var c = 0; c < Math.round(m.co2 / 18); c++) { var ph = ((t * 0.45 + c * 0.21) % 1); var px = 24 + ph * (cx - rx - 30), py = 100 + (c % 3) * 18 + Math.sin(t * 2 + c) * 4; circ(g, px, py, 4, 'rgba(100,116,139,0.75)'); txt(g, 'CO₂', px + 10, py, 8.5, C.muted, 'left', '700'); }
          for (var o = 0; o < Math.round(m.rate / 20); o++) { var op = ((t * 0.5 + o * 0.27) % 1); var ox = cx + 30 + (o % 3) * 16 + Math.sin(t * 2 + o) * 5, oy = cy - ry - 6 - op * 42; circ(g, ox, oy, 4, 'rgba(56,189,248,' + (0.8 * (1 - op * 0.6)) + ')', '#0284c7', 1); }
          halo(g, 'O₂', cx + 66, cy - ry - 22, 10, '#0284c7', 'left', '700');
          halo(g, 'CO₂', 30, 72, 10, C.sub, 'left', '700');
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['光照强度', m.light + '%'], ['二氧化碳浓度', m.co2 + '%'], ['氧气产生', m.o2], ['淀粉检验', m.starch]];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], i === 3 ? (m.iodine && m.rate >= 8 ? C.blue : C.orange) : C.ink); }
          txt(g, '调一调光照和二氧化碳，再点“滴加碘液”，看看哪里变蓝', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'light', label: '光照强度', min: 0, max: 100, step: 1, value: 70, unit: '%' },
        { type: 'range', id: 'co2', label: '二氧化碳浓度', min: 0, max: 100, step: 1, value: 60, unit: '%' },
        { type: 'buttons', id: 'mask', label: '叶片处理', value: 'light', options: [{ label: '见光', value: 'light' }, { label: '遮光', value: 'cover' }] }
      ],
      actions: [
        { id: 'iodine', label: '滴加碘液', primary: true, run: function (api) { api.state.iodine = 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.setMany({ light: 70, co2: 60, mask: 'light', iodine: 0 }); api.refresh(); } }
      ],
      readouts: [
        { label: '光照强度', value: function (s, m) { return m.light + '%'; } },
        { label: '二氧化碳浓度', value: function (s, m) { return m.co2 + '%'; } },
        { label: '氧气产生', value: function (s, m) { return m.o2; } },
        { label: '淀粉检验', value: function (s, m) { return m.starch; } }
      ],
      compute: calc,
      initial: { iodine: 0 },
      note: '光合作用在叶绿体中进行，条件是光，原料是二氧化碳和水，产物是有机物和氧气。暗处理耗尽原有淀粉；遮光与见光对照说明光是条件；碘液遇淀粉变蓝。'
    });
  };

  /* ============================================================
     b7b-u3-ch2-l3 呼吸作用：种子在悄悄释放能量
     ============================================================ */
  DEMOS['b7b-u3-ch2-l3'] = function (container, ctx) {
    function calc(s) {
      var germ = s.seed !== 'boiled';
      var temp = Number(s.temp) || 0, oxy = Number(s.oxygen) || 0;
      var tf = temp < 10 ? 0.2 : (temp < 18 ? 0.5 : (temp <= 32 ? 1 : (temp <= 38 ? 0.6 : 0.25)));
      var strength = germ ? Math.round(tf * (oxy / 100) * 100) : 0;
      var tempNow = germ ? Math.round(20 + strength * 0.12) : 20;
      var tempChange = !germ ? '基本不变' : (strength >= 55 ? '明显升高' : (strength >= 20 ? '略有升高' : '基本不变'));
      var lime = !germ ? '不变浑浊' : (strength >= 25 ? '变浑浊' : '浑浊不明显');
      var candle = !germ ? '继续燃烧' : (strength >= 35 ? '熄灭' : '还能燃烧');
      var status;
      if (!germ) status = '煮熟的种子已失去生命，不进行呼吸作用';
      else if (oxy < 10) status = '氧气不足，呼吸很弱';
      else if (temp < 10) status = '温度太低，呼吸很弱';
      else if (temp > 38) status = '温度过高，呼吸受影响';
      else if (strength >= 60) status = '呼吸旺盛，释放热量和二氧化碳';
      else status = '呼吸较弱';
      return { germ: germ, seedName: germ ? '萌发的种子' : '煮熟的种子', temp: temp, oxy: oxy, strength: strength, tempNow: tempNow, tempChange: tempChange, lime: lime, candle: candle, status: status };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '切换萌发种子和煮熟种子，观察温度、石灰水和蜡烛的变化；调节温度和氧气，看呼吸强弱',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '呼吸作用：种子在悄悄释放能量', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.seedName, w - 12, 18, m.germ ? '#dcfce7' : '#f1f5f9', m.germ ? '#166534' : C.muted, 11, 'right');
          var bx = w * 0.17, bw = 70, tx = bx + bw + 16, lx = w * 0.55, cx = w * 0.82;
          rr(g, bx - 6, 78, bw + 12, 12, 5, '#94a3b8', '#64748b', 1.5);
          rr(g, bx, 86, bw, 92, 14, '#e0f2fe', '#64748b', 2);
          for (var i = 0; i < 3; i++) {
            var sx = bx + 14 + i * 20, sy = 158;
            if (m.germ) { g.save(); g.strokeStyle = '#16a34a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy + 10); g.quadraticCurveTo(sx + 2, sy - 4, sx + (i % 2 ? 7 : -6), sy - 14); g.stroke(); g.restore(); g.save(); g.translate(sx + (i % 2 ? 8 : -6), sy - 16); g.rotate(i % 2 ? 0.5 : -0.5); g.beginPath(); g.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.restore(); }
            else { g.save(); g.beginPath(); g.ellipse(sx, sy, 9, 7, 0, 0, Math.PI * 2); g.fillStyle = '#d6b98c'; g.fill(); g.strokeStyle = '#92400e'; g.lineWidth = 1.2; g.stroke(); g.restore(); }
          }
          txt(g, '种子', bx + bw / 2, 194, 10.5, C.sub, 'center', '700');
          rr(g, tx - 5, 86, 10, 66, 5, '#ffffff', '#94a3b8', 1.5);
          var frac = clamp((m.tempNow - 15) / 25, 0, 1); rr(g, tx - 2.5, 86 + 66 - 4 - frac * 56, 5, frac * 56, 2.5, m.tempNow > 25 ? C.red : C.blue);
          circ(g, tx, 160, 8, m.tempNow > 25 ? '#fecaca' : '#bfdbfe', '#94a3b8', 1.4);
          txt(g, m.tempNow + '℃', tx, 76, 10.5, m.tempNow > 25 ? C.red : C.sub, 'center', '800');
          txt(g, '温度', tx, 196, 10, C.muted, 'center', '700');
          rr(g, lx - 16, 96, 32, 72, 12, '#f0f9ff', '#94a3b8', 2);
          if (m.strength >= 25) { rr(g, lx - 13, 126, 26, 39, 8, 'rgba(255,255,255,0.88)', '#e2e8f0', 1); for (var c = 0; c < 5; c++) circ(g, lx - 7 + (c % 3) * 7, 138 + Math.floor(c / 3) * 12 + Math.sin(t * 2 + c) * 2, 3, 'rgba(255,255,255,0.95)'); }
          else { rr(g, lx - 13, 128, 26, 37, 8, 'rgba(186,230,253,0.55)'); }
          halo(g, m.lime, lx, 190, 10.5, m.lime === '变浑浊' ? C.orange : C.sub, 'center', '700');
          txt(g, '石灰水', lx, 76, 10, C.muted, 'center', '700');
          if (m.strength > 0) { for (var b = 0; b < 4; b++) { var bp = ((t * 0.6 + b * 0.25) % 1); var px = bx + bw - 4 + bp * (lx - 16 - bx - bw + 4), py = 110 - Math.sin(bp * Math.PI) * 18; circ(g, px, py, 3, 'rgba(100,116,139,0.7)'); } }
          rr(g, cx - 24, 96, 48, 72, 10, 'rgba(255,255,255,0.55)', '#94a3b8', 2);
          rr(g, cx - 7, 128, 14, 34, 3, '#fef3c7', '#d6d3d1', 1.5);
          if (m.candle === '熄灭') { ln(g, cx, 128, cx, 118, '#334155', 2); for (var sm = 0; sm < 3; sm++) { g.save(); g.strokeStyle = 'rgba(100,116,139,' + (0.5 - sm * 0.12) + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.sin(t * 2 + sm) * 4, 112 - sm * 8); g.quadraticCurveTo(cx + 8, 104 - sm * 8, cx + Math.sin(t * 2 + sm) * 4, 96 - sm * 8); g.stroke(); g.restore(); } }
          else { g.save(); g.beginPath(); g.ellipse(cx, 118 + Math.sin(t * 8) * 2, 7, 12, 0, 0, Math.PI * 2); g.fillStyle = '#fb923c'; g.fill(); g.beginPath(); g.ellipse(cx, 121 + Math.sin(t * 8) * 2, 3.5, 7, 0, 0, Math.PI * 2); g.fillStyle = '#fde047'; g.fill(); g.restore(); }
          halo(g, m.candle, cx, 190, 10.5, m.candle === '熄灭' ? C.red : C.sub, 'center', '700');
          txt(g, '蜡烛', cx, 76, 10, C.muted, 'center', '700');
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['温度变化', m.tempChange + '（' + m.tempNow + '℃）'], ['石灰水', m.lime], ['蜡烛', m.candle], ['呼吸强弱', m.strength >= 60 ? '旺盛' : (m.strength >= 25 ? '较弱' : '很弱')]];
          for (var k = 0; k < 4; k++) { var x = x0 + (k % 2) * (cw + 8), y = y0 + Math.floor(k / 2) * (ch + 6); card(g, x, y, cw, ch, items[k][0], items[k][1], k === 3 ? (m.germ ? C.green : C.muted) : C.ink); }
          txt(g, '萌发的种子呼吸旺盛；煮熟的种子已经失去生命，不进行呼吸作用', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'seed', label: '瓶里装什么种子', value: 'germ', options: [{ label: '萌发的种子', value: 'germ' }, { label: '煮熟的种子', value: 'boiled' }] },
        { type: 'range', id: 'temp', label: '环境温度', min: 0, max: 40, step: 1, value: 25, unit: '℃' },
        { type: 'range', id: 'oxygen', label: '氧气浓度', min: 0, max: 100, step: 1, value: 60, unit: '%' }
      ],
      actions: [
        { id: 'reset', label: '恢复默认', primary: true, run: function (api) { api.setMany({ seed: 'germ', temp: 25, oxygen: 60 }); api.refresh(); } }
      ],
      readouts: [
        { label: '种子状态', value: function (s, m) { return m.seedName; } },
        { label: '呼吸强弱', value: function (s, m) { return m.strength >= 60 ? '旺盛' : (m.strength >= 25 ? '较弱' : '很弱'); } },
        { label: '温度变化', value: function (s, m) { return m.tempChange + '（' + m.tempNow + '℃）'; } },
        { label: '石灰水', value: function (s, m) { return m.lime; } },
        { label: '蜡烛', value: function (s, m) { return m.candle; } }
      ],
      compute: calc,
      note: '呼吸作用的主要场所是线粒体，所有活细胞昼夜都进行；它消耗氧气，分解有机物，产生二氧化碳和水，释放能量。低温、干燥、低氧可减弱呼吸作用。'
    });
  };

  /* ============================================================
     b7b-u3-ch2-l4 植物怎样守护生物圈
     ============================================================ */
  DEMOS['b7b-u3-ch2-l4'] = function (container, ctx) {
    var SCENES = {
      forest: { name: '森林', color: C.green, action: '节约纸张、不违规用火、参加植树',
        roles: { producer: '树木通过光合作用制造有机物，是森林生态系统的生产者', carbon: '树木吸收二氧化碳、释放氧气，帮助维持碳—氧平衡', water: '树冠截留雨水，枯枝落叶和土壤让水下渗；蒸腾作用把水送回大气，森林是“绿色水库”', soil: '根系和枯枝落叶固定土壤，减少雨水冲刷，保持水土、防风固沙' } },
      grassland: { name: '草原', color: '#65a30d', action: '不随意踩踏草坪、不过度放牧',
        roles: { producer: '牧草通过光合作用制造有机物，养育牛羊等消费者', carbon: '草原植物吸收二氧化碳、释放氧气，参与碳—氧平衡', water: '草被截留雨水，根系涵养水源；蒸腾作用增加空气湿度', soil: '草本植物根系密集，固定表土，防风固沙、保持水土' } },
      ocean: { name: '海洋', color: C.blue, action: '减少塑料垃圾、保护海洋环境',
        roles: { producer: '海洋中的藻类等浮游植物制造有机物，是海洋食物链的起点', carbon: '海洋藻类吸收二氧化碳、释放氧气，海洋也是重要的碳汇', water: '海水蒸发、植物蒸腾参与水循环', soil: '海洋场景主要体现藻类的生产作用；保持水土、防风固沙主要靠森林和草原' } },
    };
    var ROLES = { producer: '制造有机物', carbon: '调节碳—氧平衡', water: '参与水循环', soil: '保持水土' };
    var roleOrder = ['producer', 'carbon', 'water', 'soil'];
    var lastT = 0, autoT = 0;
    function calc(s) {
      var scene = SCENES[s.scene] || SCENES.forest; var role = ROLES[s.role] ? s.role : 'producer';
      return { scene: scene, sceneKey: s.scene || 'forest', role: role, roleName: ROLES[role], note: scene.roles[role], action: scene.action };
    }
    function cloud(g, x, y, s, t) {
      var cx = x + Math.sin(t * 0.25 + x * 0.01) * 6;
      circ(g, cx, y, s * 0.5, 'rgba(255,255,255,0.95)'); circ(g, cx + s * 0.5, y + 2, s * 0.6, 'rgba(255,255,255,0.95)'); circ(g, cx - s * 0.5, y + 3, s * 0.45, 'rgba(255,255,255,0.95)');
    }
    function drawForest(g, w, m, t) {
      var groundY = 158;
      g.fillStyle = '#eff6ff'; g.fillRect(0, 42, w, groundY - 42);
      g.fillStyle = '#dcfce7'; g.fillRect(0, groundY, w, 40);
      g.fillStyle = 'rgba(21,128,61,0.16)'; g.fillRect(0, groundY, w, 5);
      cloud(g, w * 0.2, 66, 22, t); cloud(g, w * 0.55, 58, 18, t);
      for (var i = 0; i < 4; i++) {
        var x = w * (0.16 + i * 0.2), h = 52 + (i % 2) * 10;
        rr(g, x - 4, groundY - h * 0.55, 8, h * 0.55, 3, '#92400e');
        circ(g, x, groundY - h * 0.72, 22, i % 2 ? '#4ade80' : '#22c55e', '#15803d', 1.4); circ(g, x - 14, groundY - h * 0.55, 15, '#4ade80'); circ(g, x + 14, groundY - h * 0.55, 15, '#4ade80');
        for (var r = 0; r < 3; r++) ln(g, x, groundY, x - 14 + r * 14, groundY + 20 + (r % 2) * 5, '#92400e', 1.8);
      }
      g.fillStyle = '#86efac'; for (var k = 0; k < 8; k++) g.fillRect(w * (0.08 + k * 0.11), groundY - 5, 3, 8);
    }
    function drawGrassland(g, w, m, t) {
      var groundY = 158;
      g.fillStyle = '#f0fdf4'; g.fillRect(0, 42, w, groundY - 42);
      g.fillStyle = '#fef9c3'; g.fillRect(0, groundY, w, 40);
      g.fillStyle = 'rgba(101,163,13,0.2)'; g.fillRect(0, groundY, w, 5);
      cloud(g, w * 0.25, 64, 20, t); cloud(g, w * 0.62, 58, 16, t);
      for (var i = 0; i < 14; i++) { var x = w * (0.06 + i * 0.065); for (var j = -1; j <= 1; j++) ln(g, x + j * 3, groundY, x + j * 7, groundY - 16 - (i % 3) * 3, '#16a34a', 1.8); }
      for (var r = 0; r < 8; r++) { var rx = w * (0.1 + r * 0.11); ln(g, rx, groundY, rx - 8 + (r % 2) * 16, groundY + 18, '#ca8a04', 1.4); }
      var sx = w * 0.78, sy = groundY - 18;
      g.save(); g.beginPath(); g.ellipse(sx, sy, 20, 13, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.5; g.stroke(); g.restore();
      circ(g, sx - 18, sy - 6, 7, '#e2e8f0', '#64748b', 1.2); ln(g, sx - 12, sy + 12, sx - 12, sy + 22, '#64748b', 2); ln(g, sx + 12, sy + 12, sx + 12, sy + 22, '#64748b', 2);
    }
    function drawOcean(g, w, m, t) {
      g.fillStyle = '#eff6ff'; g.fillRect(0, 42, w, 70);
      cloud(g, w * 0.2, 64, 20, t); cloud(g, w * 0.58, 58, 16, t);
      g.fillStyle = '#bae6fd'; g.fillRect(0, 112, w, 86);
      D.wave(g, 0, 114, w, 4, 3, t * 1.2, 'rgba(2,132,199,0.5)'); D.wave(g, 0, 150, w, 3, 4, t * 1.6, 'rgba(2,132,199,0.3)');
      for (var i = 0; i < 5; i++) { var x = w * (0.12 + i * 0.19), top = 160 + (i % 2) * 10; g.save(); g.strokeStyle = '#16a34a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (var k = 0; k <= 10; k++) { var yy = 194 - k * (34 - (i % 2) * 8) / 10; var xx = x + Math.sin(k * 0.7 + t * 1.6 + i) * 8; if (k === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); } g.stroke(); g.restore(); }
      for (var b = 0; b < 6; b++) { var bx = (b * 67 + 40) % w, by = 184 - ((t * 16 + b * 23) % 60); circ(g, bx, by, 2.5, 'rgba(255,255,255,0.7)'); }
      for (var f = 0; f < 2; f++) { var fx = w * (0.35 + f * 0.35) + Math.sin(t * 1.2 + f * 2) * 18, fy = 132 + f * 20; g.save(); g.beginPath(); g.ellipse(fx, fy, 12, 6, 0, 0, Math.PI * 2); g.fillStyle = '#fb923c'; g.fill(); g.beginPath(); g.moveTo(fx - 10, fy); g.lineTo(fx - 18, fy - 6); g.lineTo(fx - 18, fy + 6); g.closePath(); g.fillStyle = '#fdba74'; g.fill(); g.restore(); }
    }
    function drawOverlay(g, w, m, t) {
      var role = m.role, scene = m.sceneKey;
      if (role === 'producer') {
        arr(g, w - 66, 72, w * 0.55, 98, C.orange, 2.4);
        halo(g, '太阳能→有机物', w * 0.5, 64, 10.5, C.orange, 'center', '700');
        tag(g, '绿色植物是生产者', w / 2, 192, '#dcfce7', '#166534', 10.5, 'center');
      } else if (role === 'carbon') {
        arr(g, 26, 84, w * 0.34, 84, '#475569', 2.4); halo(g, 'CO₂', 42, 70, 11, C.sub, 'center', '700');
        arr(g, w * 0.62, 84, w - 28, 84, C.green, 2.4); halo(g, 'O₂', w - 44, 70, 11, C.green, 'center', '700');
        tag(g, '光合作用维持碳—氧平衡', w / 2, 192, '#e0f2fe', '#0369a1', 10.5, 'center');
      } else if (role === 'water') {
        for (var r = 0; r < 10; r++) { var rx = w * (0.12 + r * 0.08), ry = 78 + ((t * 40 + r * 17) % 60); if (scene === 'ocean') break; ln(g, rx, ry, rx - 4, ry + 12, 'rgba(37,99,235,0.55)', 1.6); }
        for (var v = 0; v < 6; v++) { var vx = w * (0.16 + v * 0.13), vy = 150 - ((t * 22 + v * 19) % 70); arr(g, vx, vy + 16, vx, vy, 'rgba(56,189,248,0.8)', 1.8); }
        if (scene === 'ocean') { for (var e = 0; e < 6; e++) { var ex = w * (0.15 + e * 0.13), ey = 118 - ((t * 18 + e * 15) % 46); arr(g, ex, ey + 16, ex, ey, 'rgba(56,189,248,0.8)', 1.8); } }
        halo(g, scene === 'ocean' ? '蒸发与蒸腾参与水循环' : '蒸腾作用：水蒸气回到大气', w / 2, 192, 10.5, '#0369a1', 'center', '700');
      } else {
        if (scene === 'ocean') { tag(g, '海洋主要看藻类生产；保持水土靠森林和草原', w / 2, 192, '#e0f2fe', '#0369a1', 10.5, 'center'); return; }
        for (var d = 0; d < 8; d++) { var dx = w * (0.1 + d * 0.1), dy = 80 + ((t * 45 + d * 13) % 58); ln(g, dx, dy, dx - 3, dy + 12, 'rgba(37,99,235,0.5)', 1.6); }
        tag(g, '根系固定土壤：涵养水源、保持水土', w / 2, 192, '#fef3c7', '#b45309', 10.5, 'center');
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '切换森林、草原和海洋，点击植物或切换角色，观察制造有机物、碳氧平衡、水循环和保持水土',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '植物怎样守护生物圈', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.scene.name + ' · ' + m.roleName, w - 12, 18, hexA(m.scene.color, 0.15), m.scene.color, 11, 'right');
          g.save(); g.globalAlpha = 0.25 + 0.5 * (m.role === 'producer' ? 1 : 0.4); circ(g, w - 48, 62, 20, '#fde047'); g.restore();
          if (m.sceneKey === 'forest') drawForest(g, w, m, t); else if (m.sceneKey === 'grassland') drawGrassland(g, w, m, t); else drawOcean(g, w, m, t);
          drawOverlay(g, w, m, t);
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['场景', m.scene.name], ['植物角色', m.roleName], ['过程说明', m.note], ['我的行动', m.action]];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], i === 1 ? m.scene.color : C.ink); }
          txt(g, '切换场景，或点画布切换角色；点一点植物，看它的本领', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '切换场景', value: 'forest', options: [{ label: '森林', value: 'forest' }, { label: '草原', value: 'grassland' }, { label: '海洋', value: 'ocean' }] },
        { type: 'buttons', id: 'role', label: '看植物的哪个作用', value: 'producer', options: [{ label: '制造有机物', value: 'producer' }, { label: '碳—氧平衡', value: 'carbon' }, { label: '水循环', value: 'water' }, { label: '保持水土', value: 'soil' }] }
      ],
      actions: [
        { id: 'auto', label: '自动巡游', primary: true, run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.auto = 0; api.setMany({ scene: 'forest', role: 'producer' }); api.refresh(); } }
      ],
      readouts: [
        { label: '场景', value: function (s, m) { return m.scene.name; } },
        { label: '植物角色', value: function (s, m) { return m.roleName; } },
        { label: '过程说明', value: function (s, m) { return m.note; } },
        { label: '我的行动', value: function (s, m) { return m.action; } }
      ],
      compute: calc,
      initial: { auto: 0 },
      setup: function (api) {
        var c = api.canvas; if (!c) return null; c.style.cursor = 'pointer';
        function onClick() { var r = api.state.role || 'producer'; var i = roleOrder.indexOf(r); api.state.auto = 0; api.set('role', roleOrder[(i + 1) % roleOrder.length]); api.refresh(); }
        c.addEventListener('click', onClick); return function () { c.removeEventListener('click', onClick); c.style.cursor = ''; };
      },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 2.4) { autoT = 0; var r = api.state.role || 'producer'; var i = roleOrder.indexOf(r); api.set('role', roleOrder[(i + 1) % roleOrder.length]); api.refresh(); } }
      },
      note: '绿色植物是生物圈的生产者；通过光合作用维持碳—氧平衡，通过蒸腾作用参与水循环，还能涵养水源、保持水土、防风固沙。保护植被，就是保护生物圈和我们自己。'
    });
  };

  /* ============================================================
     b7b-u3-ch2-l5 阳台栽培实验台
     ============================================================ */
  DEMOS['b7b-u3-ch2-l5'] = function (container, ctx) {
    var PLANTS = {
      bean: { name: '绿豆', opt: { light: [50, 85], water: [40, 75], temp: [18, 28], fert: [20, 55] } },
      tomato: { name: '番茄', opt: { light: [60, 90], water: [45, 80], temp: [20, 28], fert: [30, 65] } },
    };
    var CTRL = { light: 70, water: 60, temp: 24, fert: 40 };
    var NAMES = { light: '光照', water: '水分', temp: '温度', fert: '肥料' };
    function score(v, opt, min, max) {
      if (v < opt[0]) return clamp((v - min) / (opt[0] - min), 0, 1);
      if (v > opt[1]) return clamp((max - v) / (max - opt[1]), 0, 1);
      return 1;
    }
    function calc(s) {
      var plant = PLANTS[s.plant] || PLANTS.bean;
      var exp = { light: Number(s.light) || 0, water: Number(s.water) || 0, temp: Number(s.temp) || 0, fert: Number(s.fertilizer) || 0 };
      function growthOf(c) { var l = score(c.light, plant.opt.light, 0, 100), w = score(c.water, plant.opt.water, 0, 100), t = score(c.temp, plant.opt.temp, 10, 35), f = score(c.fert, plant.opt.fert, 0, 100); return Math.round(100 * l * w * t * f); }
      var ctrlGrowth = growthOf(CTRL), expGrowth = growthOf(exp);
      var diff = [];
      if (Math.abs(exp.light - CTRL.light) >= 15) diff.push('光照');
      if (Math.abs(exp.water - CTRL.water) >= 15) diff.push('水分');
      if (Math.abs(exp.temp - CTRL.temp) >= 3) diff.push('温度');
      if (Math.abs(exp.fert - CTRL.fert) >= 15) diff.push('肥料');
      var count = diff.length;
      var diffText = count === 0 ? '完全相同（没有变量）' : (count === 1 ? '只改变了' + diff[0] : '同时改变了' + diff.join('、'));
      var conclusion = count === 0 ? '两组条件相同，看不出这个变量的影响' : (count === 1 ? (Math.abs(expGrowth - ctrlGrowth) >= 8 ? '只改变了一个条件，两组生长有差异，可以比较' : '只改变了一个条件，但两组生长差异不明显') : '同时改变了多个条件，说不清是哪个条件的作用');
      var issues = [];
      if (exp.light < 30) issues.push('缺光，茎细长、叶色发黄');
      if (exp.water < 25) issues.push('缺水，叶片萎蔫');
      if (exp.water > 85) issues.push('积水，根缺氧');
      if (exp.temp < 14) issues.push('温度过低');
      if (exp.temp > 31) issues.push('温度过高');
      if (exp.fert < 12) issues.push('缺肥，叶片发黄');
      if (exp.fert > 80) issues.push('施肥过多，容易烧苗');
      var expStatus = issues.length ? issues.join('；') : '生长良好';
      return { plant: plant, exp: exp, ctrl: CTRL, ctrlGrowth: ctrlGrowth, expGrowth: expGrowth, diff: diff, count: count, diffText: diffText, conclusion: conclusion, expStatus: expStatus };
    }
    function drawPlant(g, x, baseY, h, growth, status, plant, t, isExp) {
      var etiolated = isExp && status.indexOf('缺光') >= 0;
      var pale = isExp && (status.indexOf('缺光') >= 0 || status.indexOf('缺肥') >= 0);
      var stemH = etiolated ? 74 : 24 + growth * 0.55;
      var stemW = etiolated ? 2 : 4;
      var leafColor = pale ? '#a3e635' : '#22c55e';
      g.save(); g.strokeStyle = pale ? '#84cc16' : '#15803d'; g.lineWidth = stemW; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, baseY); g.quadraticCurveTo(x + Math.sin(t * 1.5 + x) * 3, baseY - stemH * 0.5, x, baseY - stemH); g.stroke(); g.restore();
      var n = Math.max(2, Math.round(2 + growth / 28));
      for (var i = 0; i < n; i++) {
        var ly = baseY - 10 - i * (stemH - 14) / n;
        var dir = i % 2 ? 1 : -1;
        g.save(); g.translate(x + dir * (etiolated ? 8 : 12), ly); g.rotate(dir * 0.55 + Math.sin(t * 2 + i) * 0.06); g.beginPath(); g.ellipse(0, 0, etiolated ? 9 : 14, etiolated ? 4 : 7, 0, 0, Math.PI * 2); g.fillStyle = leafColor; g.fill(); g.strokeStyle = pale ? '#65a30d' : '#15803d'; g.lineWidth = 1.2; g.stroke(); g.restore();
      }
      if (plant === 'tomato' && growth >= 70) { circ(g, x - 9, baseY - stemH * 0.45, 6, '#ef4444', '#b91c1c', 1.2); circ(g, x + 10, baseY - stemH * 0.32, 5, '#ef4444', '#b91c1c', 1.2); }
    }
    function drawPot(g, x, baseY, color) {
      g.save(); g.beginPath(); g.moveTo(x - 24, baseY); g.lineTo(x + 24, baseY); g.lineTo(x + 18, baseY + 22); g.lineTo(x - 18, baseY + 22); g.closePath(); g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = color || '#b45309'; g.lineWidth = 2; g.stroke(); g.restore();
      rr(g, x - 27, baseY - 4, 54, 8, 4, '#d97706', '#92400e', 1.4);
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '选择绿豆或番茄，调节光照、水分、温度和肥料，与对照组比较生长差异',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '阳台栽培实验台', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.plant.name + ' · 对照实验', w - 12, 18, '#dcfce7', '#166534', 11, 'right');
          g.fillStyle = '#f0fdf4'; g.fillRect(0, 60, w, 120);
          g.fillStyle = 'rgba(134,239,172,0.35)'; g.fillRect(0, 168, w, 30);
          var c1 = w * 0.27, c2 = w * 0.73, baseY = 170;
          drawPlant(g, c1, baseY, 70, m.ctrlGrowth, '生长良好', s.plant, t, false); drawPot(g, c1, baseY, '#b45309');
          drawPlant(g, c2, baseY, 70, m.expGrowth, m.expStatus, s.plant, t, true); drawPot(g, c2, baseY, m.count === 1 ? '#b45309' : '#dc2626');
          halo(g, '对照组', c1, 200, 11, C.green, 'center', '800'); halo(g, '实验组', c2, 200, 11, m.count === 1 ? C.orange : C.red, 'center', '800');
          tag(g, '生长 ' + m.ctrlGrowth + ' 分', c1, 74, '#dcfce7', '#166534', 10.5, 'center');
          tag(g, '生长 ' + m.expGrowth + ' 分', c2, 74, m.expGrowth >= 70 ? '#dcfce7' : '#fee2e2', m.expGrowth >= 70 ? '#166534' : '#b91c1c', 10.5, 'center');
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['对照组生长', m.ctrlGrowth + ' 分'], ['实验组生长', m.expGrowth + ' 分'], ['不同的条件', m.diffText], ['结论提示', m.conclusion]];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], i === 2 ? (m.count === 1 ? C.green : C.red) : C.ink); }
          txt(g, '对照组的条件固定；只改变一个条件，才能比较出它的影响', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'plant', label: '栽培哪种植物', value: 'bean', options: [{ label: '绿豆', value: 'bean' }, { label: '番茄', value: 'tomato' }] },
        { type: 'range', id: 'light', label: '光照强度', min: 0, max: 100, step: 1, value: 20, unit: '%' },
        { type: 'range', id: 'water', label: '浇水量', min: 0, max: 100, step: 1, value: 60, unit: '%' },
        { type: 'range', id: 'temp', label: '温度', min: 10, max: 35, step: 1, value: 24, unit: '℃' },
        { type: 'range', id: 'fertilizer', label: '施肥量', min: 0, max: 100, step: 1, value: 40, unit: '%' }
      ],
      actions: [
        { id: 'lightOnly', label: '只改光照', primary: true, run: function (api) { api.setMany({ light: 20, water: 60, temp: 24, fertilizer: 40 }); api.refresh(); } },
        { id: 'same', label: '恢复对照', run: function (api) { api.setMany({ light: 70, water: 60, temp: 24, fertilizer: 40 }); api.refresh(); } }
      ],
      readouts: [
        { label: '对照组生长', value: function (s, m) { return m.ctrlGrowth + ' 分'; } },
        { label: '实验组生长', value: function (s, m) { return m.expGrowth + ' 分'; } },
        { label: '实验组状态', value: function (s, m) { return m.expStatus; } },
        { label: '不同的条件', value: function (s, m) { return m.diffText; } },
        { label: '结论提示', value: function (s, m) { return m.conclusion; } }
      ],
      compute: calc,
      note: '探究一个环境条件时，只改变一个条件，其他条件保持相同；设置对照组、每组多种几株，可以减少偶然因素的影响。记录要真实、具体、连续，结论要用证据支持。'
    });
  };

  /* ============================================================
     b7b-u4-ch1-l1 从受精卵到婴儿的旅程
     ============================================================ */
  DEMOS['b7b-u4-ch1-l1'] = function (container, ctx) {
    var STAGES = [
      { name: '受精', place: '输卵管', change: '精子与卵细胞结合，形成受精卵（新生命的起点）', time: '受精时', banner: '受精在输卵管完成' },
      { name: '胚泡着床', place: '子宫内膜', change: '受精卵不断分裂形成胚泡，植入子宫内膜，怀孕开始', time: '受精后约 1 周', banner: '胚泡植入子宫内膜，怀孕开始' },
      { name: '胚胎发育', place: '子宫', change: '胚胎在子宫内发育，约第 8 周初具人形', time: '第 8 周前', banner: '胚胎在子宫内发育' },
      { name: '胎儿发育', place: '子宫（胎盘、脐带）', change: '胎儿通过胎盘和脐带获得营养物质和氧，排出废物', time: '第 8 周～出生前', banner: '胎盘进行物质交换，脐带负责运输' },
      { name: '分娩', place: '阴道', change: '约 38 周，成熟的胎儿和胎盘从阴道产出', time: '约 38 周', banner: '约 38 周，胎儿和胎盘从阴道产出' },
    ];
    var lastT = 0, autoT = 0;
    function calc(s) {
      var st = clamp(Math.round(Number(s.stage) || 0), 0, 4); var d = STAGES[st];
      return { stage: st, name: d.name, place: d.place, change: d.change, time: d.time, banner: d.banner };
    }
    function drawRepro(g, w, stage, t) {
      var cx = w / 2;
      [-1, 1].forEach(function (d) {
        g.save(); g.strokeStyle = '#f9a8d4'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx + d * 40, 78); g.quadraticCurveTo(cx + d * 78, 64, cx + d * 92, 92); g.quadraticCurveTo(cx + d * 100, 102, cx + d * 98, 110); g.stroke(); g.restore();
        g.save(); g.beginPath(); g.ellipse(cx + d * 100, 114, 15, 11, 0, 0, Math.PI * 2); g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = '#ca8a04'; g.lineWidth = 2; g.stroke(); g.restore();
      });
      g.beginPath(); g.moveTo(cx - 44, 74); g.bezierCurveTo(cx - 56, 112, cx - 34, 158, cx - 15, 178); g.lineTo(cx + 15, 178); g.bezierCurveTo(cx + 34, 158, cx + 56, 112, cx + 44, 74); g.bezierCurveTo(cx + 28, 60, cx - 28, 60, cx - 44, 74); g.closePath(); g.fillStyle = '#fce7f3'; g.fill(); g.strokeStyle = '#be185d'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.moveTo(cx - 30, 84); g.bezierCurveTo(cx - 40, 112, cx - 24, 148, cx - 9, 170); g.lineTo(cx + 9, 170); g.bezierCurveTo(cx + 24, 148, cx + 40, 112, cx + 30, 84); g.bezierCurveTo(cx + 18, 74, cx - 18, 74, cx - 30, 84); g.closePath(); g.fillStyle = '#fbcfe8'; g.fill(); g.strokeStyle = 'rgba(190,24,93,0.35)'; g.lineWidth = 1.5; g.stroke();
      rr(g, cx - 12, 176, 24, 22, 8, '#fce7f3', '#be185d', 2);
      callout(g, cx - 100, 114, w * 0.1, 132, '卵巢', '#b45309', 'left');
      callout(g, cx - 72, 78, w * 0.12, 62, '输卵管', C.pink, 'left');
      callout(g, cx + 46, 120, w * 0.9, 130, '子宫', C.pink, 'right');
      callout(g, cx + 16, 180, w * 0.72, 196, '阴道', C.pink, 'right');
      if (stage === 0) {
        g.save(); g.setLineDash([4, 4]); circ(g, cx - 74, 94, 26, null, C.orange, 2); g.restore();
        circ(g, cx - 74, 94, 8, '#fde047', '#ca8a04', 1.5);
        for (var i = 0; i < 5; i++) { var ph = (t * 0.35 + i * 0.2) % 1; var sx = cx - 30 + (cx - 74 - (cx - 30)) * ph, sy = 118 + (94 - 118) * ph + Math.sin(ph * Math.PI) * 12; circ(g, sx, sy, 3, '#475569'); ln(g, sx, sy, sx + 6, sy + 3, '#475569', 1.4); }
        halo(g, '卵细胞', cx - 74, 68, 10.5, '#b45309', 'center', '700');
        halo(g, '精子', cx - 30, 136, 10.5, C.sub, 'center', '700');
      } else if (stage === 1) {
        for (var c = 0; c < 7; c++) { var a = c * Math.PI * 2 / 7; circ(g, cx - 22 + Math.cos(a) * 9, 136 + Math.sin(a) * 8, 5, '#fde68a', '#ca8a04', 1.2); }
        arr(g, cx - 22, 122, cx - 22, 104, C.orange, 2.2);
        halo(g, '胚泡', cx - 48, 138, 10.5, '#b45309', 'right', '700');
      } else if (stage === 2) {
        circ(g, cx - 2, 122, 9, '#fde7d7', '#d6a27a', 1.5); g.save(); g.beginPath(); g.ellipse(cx + 3, 138, 9, 13, 0.2, 0, Math.PI * 2); g.fillStyle = '#fde7d7'; g.fill(); g.strokeStyle = '#d6a27a'; g.lineWidth = 1.5; g.stroke(); g.restore();
        ln(g, cx - 4, 132, cx - 12, 140, '#d6a27a', 3); ln(g, cx + 8, 132, cx + 15, 140, '#d6a27a', 3);
        halo(g, '胚胎', cx + 32, 124, 10.5, C.pink, 'left', '700');
      } else if (stage === 3) {
        g.save(); g.setLineDash([4, 4]); circ(g, cx, 128, 32, null, 'rgba(190,24,93,0.35)', 1.6); g.restore();
        circ(g, cx - 4, 116, 12, '#fde7d7', '#d6a27a', 1.8); g.save(); g.beginPath(); g.ellipse(cx + 4, 138, 14, 18, 0.2, 0, Math.PI * 2); g.fillStyle = '#fde7d7'; g.fill(); g.strokeStyle = '#d6a27a'; g.lineWidth = 1.8; g.stroke(); g.restore();
        ln(g, cx - 6, 128, cx - 16, 140, '#d6a27a', 3.5); ln(g, cx + 10, 130, cx + 18, 140, '#d6a27a', 3.5); ln(g, cx - 4, 148, cx - 10, 160, '#d6a27a', 3.5); ln(g, cx + 6, 150, cx + 12, 162, '#d6a27a', 3.5);
        circ(g, cx - 34, 100, 10, '#fca5a5', '#dc2626', 2);
        g.save(); g.strokeStyle = '#dc2626'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 28, 104); g.quadraticCurveTo(cx - 14, 124, cx - 6, 118); g.stroke(); g.restore();
        for (var n = 0; n < 4; n++) { var np = ((t * 0.6 + n * 0.25) % 1); var nx = cx - 28 + np * 22, ny = 104 + np * 14 + Math.sin(np * Math.PI) * 6; circ(g, nx, ny, 2.4, 'rgba(37,99,235,0.8)'); }
        halo(g, '胎盘', cx - 54, 86, 10.5, '#dc2626', 'right', '700');
        halo(g, '脐带', cx + 30, 146, 10.5, '#dc2626', 'left', '700');
        halo(g, '羊水', cx + 34, 112, 10, '#0369a1', 'left', '700');
      } else {
        g.save(); g.beginPath(); g.ellipse(cx + 2, 140, 13, 18, 0.15, 0, Math.PI * 2); g.fillStyle = '#fde7d7'; g.fill(); g.strokeStyle = '#d6a27a'; g.lineWidth = 1.8; g.stroke(); g.restore();
        circ(g, cx - 2, 162, 10, '#fde7d7', '#d6a27a', 1.8);
        arr(g, cx, 174, cx, 200, C.orange, 2.6);
        halo(g, '分娩', cx + 32, 188, 10.5, C.orange, 'left', '700');
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '拖动时间线或点下一步，观察精子与卵细胞在输卵管相遇、胚泡着床、胎儿发育和分娩',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '从受精卵到婴儿的旅程', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '第 ' + (m.stage + 1) + ' 步 · ' + m.name, w - 12, 18, '#fce7f3', '#be185d', 11, 'right');
          tag(g, m.banner, w / 2, 40, '#fff1f2', '#be185d', 10.5, 'center');
          drawRepro(g, w, m.stage, t);
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          var items = [['当前阶段', m.name], ['发生地点', m.place], ['关键变化', m.change], ['时间', m.time]];
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, items[i][0], items[i][1], i === 1 ? C.pink : C.ink); }
          txt(g, '点“下一步”、拖动时间线，或点一点画布，看新生命诞生的过程', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'stage', label: '时间线', min: 0, max: 4, step: 1, value: 0, unit: ' 步' }
      ],
      actions: [
        { id: 'next', label: '下一步', primary: true, run: function (api) { var st = Number(api.state.stage) || 0; api.state.playing = 0; api.set('stage', st >= 4 ? 0 : st + 1); api.refresh(); } },
        { id: 'play', label: '自动播放', run: function (api) { if (Number(api.state.stage) >= 4) api.set('stage', 0); api.state.playing = api.state.playing ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.state.playing = 0; api.set('stage', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '当前阶段', value: function (s, m) { return m.name; } },
        { label: '发生地点', value: function (s, m) { return m.place; } },
        { label: '关键变化', value: function (s, m) { return m.change; } },
        { label: '时间', value: function (s, m) { return m.time; } }
      ],
      compute: calc,
      initial: { playing: 0 },
      setup: function (api) {
        var c = api.canvas; if (!c) return null; c.style.cursor = 'pointer';
        function onClick() { var st = Number(api.state.stage) || 0; api.state.playing = 0; api.set('stage', st >= 4 ? 0 : st + 1); api.refresh(); }
        c.addEventListener('click', onClick); return function () { c.removeEventListener('click', onClick); c.style.cursor = ''; };
      },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.playing) { autoT += dt; if (autoT > 1.8) { autoT = 0; var st = Number(api.state.stage) || 0; if (st < 4) { api.set('stage', st + 1); api.refresh(); } else { api.state.playing = 0; api.refresh(); } } }
      },
      note: '精子与卵细胞在输卵管结合形成受精卵；胚泡植入子宫内膜后开始怀孕；胚胎和胎儿在子宫内发育，通过胎盘和脐带获得营养、排出废物；约 38 周后分娩。试管婴儿只是体外受精和早期胚胎培养，胎儿仍在子宫内发育。'
    });
  };

  /* ============================================================
     b7b-u4-ch1-l2 青春期的身体与心理变化
     ============================================================ */
  DEMOS['b7b-u4-ch1-l2'] = function (container, ctx) {
    var SEX = {
      girl: { name: '女孩', color: C.pink, height: function (a) { return 125 + 35 / (1 + Math.exp(-(a - 11.5) * 0.8)); }, weight: function (a) { return 25 + 20 / (1 + Math.exp(-(a - 11.5) * 0.8)); }, repro: function (a) { return clamp((a - 9) / 5, 0, 1); }, milestoneAge: 12, milestone: '可能出现月经初潮', secondAge: 11, second: '乳房增大、声调变高、骨盆变宽' },
      boy: { name: '男孩', color: C.blue, height: function (a) { return 125 + 47 / (1 + Math.exp(-(a - 13.5) * 0.8)); }, weight: function (a) { return 25 + 30 / (1 + Math.exp(-(a - 13.5) * 0.8)); }, repro: function (a) { return clamp((a - 11) / 5, 0, 1); }, milestoneAge: 13, milestone: '可能出现遗精', secondAge: 12, second: '喉结突出、声音变粗、长胡须' },
    };
    var lastT = 0, autoT = 0;
    function calc(s) {
      var age = clamp(Number(s.age) || 12, 8, 18); var sex = SEX[s.sex] || SEX.girl; var view = s.view === 'mind' ? 'mind' : 'body';
      var height = Math.round(sex.height(age)), weight = Math.round(sex.weight(age));
      var repro = Math.round(sex.repro(age) * 100);
      var reproText = repro >= 80 ? '生殖器官发育接近成熟，性激素分泌增多' : (repro >= 40 ? '生殖器官正在迅速发育，性激素分泌增多' : '生殖器官还在发育，性激素分泌较少');
      var milestone = age >= sex.milestoneAge ? sex.milestone : '还没到常见年龄，个体有差异';
      var second = age >= sex.secondAge ? sex.second : '还不明显，继续观察';
      var psych = age < 10 ? '独立意识开始增强' : (age < 14 ? '独立意识增强，情绪容易波动，性意识开始萌动' : '独立意识更强，情绪逐渐稳定，性意识继续发展');
      var advice = '多和父母、老师沟通；参加体育锻炼和集体活动；对异性自然、大方、有分寸地交往；保证充足睡眠，不吸烟、不喝酒';
      var cards, readouts;
      if (view === 'body') {
        cards = [['身高与体重', height + ' cm / ' + weight + ' kg'], ['生殖器官与性激素', reproText], ['第二性征', second], ['生理现象与建议', milestone + '；' + advice]];
      } else {
        cards = [['心理变化', psych], ['常见小烦恼', '学习压力、和父母意见不合、情绪起伏、对异性好奇'], ['可以这样做', '把任务分成小步；深呼吸；找信任的人聊聊；运动、听音乐、写日记'], ['记住', '这些变化都正常，不必自责，也不要嘲笑同学']];
      }
      return { age: age, sexKey: s.sex === 'boy' ? 'boy' : 'girl', sex: sex, view: view, height: height, weight: weight, repro: repro, reproText: reproText, milestone: milestone, second: second, secondText: second, psych: psych, advice: advice, cards: cards, ageText: age + ' 岁', bodyText: height + ' cm / ' + weight + ' kg' };
    }
    function drawPerson(g, cx, feetY, heightCm, sexKey, t) {
      var color = sexKey === 'boy' ? C.blue : C.pink;
      var hpx = 80 + (heightCm - 125) * 1.55, topY = feetY - hpx;
      ln(g, cx - 8, feetY, cx - 6, topY + hpx * 0.46, color, 6); ln(g, cx + 8, feetY, cx + 6, topY + hpx * 0.46, color, 6);
      rr(g, cx - 16, topY + hpx * 0.22, 32, hpx * 0.3, 12, hexA(color, 0.25), color, 2);
      ln(g, cx - 16, topY + hpx * 0.28, cx - 28, topY + hpx * 0.5, color, 5); ln(g, cx + 16, topY + hpx * 0.28, cx + 28, topY + hpx * 0.5, color, 5);
      circ(g, cx, topY + 12, 13, '#fde7d7', '#d6a27a', 1.5);
      g.save(); g.beginPath(); g.arc(cx, topY + 10, 14, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = sexKey === 'boy' ? '#334155' : '#7c3aed'; g.lineWidth = 5; g.stroke(); g.restore();
      circ(g, cx - 4, topY + 12, 1.4, '#334155'); circ(g, cx + 4, topY + 12, 1.4, '#334155'); g.save(); g.beginPath(); g.arc(cx, topY + 16, 4, 0.15, Math.PI - 0.15); g.strokeStyle = '#b45309'; g.lineWidth = 1.4; g.stroke(); g.restore();
    }
    function drawChart(g, w, m) {
      var x0 = w * 0.48, x1 = w - 18, y0 = 70, y1 = 178;
      ln(g, x0, y1, x1, y1, '#cbd5e1', 1.5); ln(g, x0, y0, x0, y1, '#cbd5e1', 1.5);
      txt(g, '身高（cm）', x0 + 4, y0 - 10, 10, C.muted, 'left', '700');
      [8, 10, 12, 14, 16, 18].forEach(function (a) { var x = x0 + (a - 8) / 10 * (x1 - x0); txt(g, a + '岁', x, y1 + 12, 9, C.muted, 'center', '600'); });
      [120, 140, 160, 175].forEach(function (h) { var y = y1 - (h - 120) / 55 * (y1 - y0); ln(g, x0, y, x1, y, 'rgba(203,213,225,0.45)', 1, [3, 3]); txt(g, h, x0 - 4, y, 8.5, C.muted, 'right', '600'); });
      ['girl', 'boy'].forEach(function (key) {
        var sx = SEX[key]; var selected = key === m.sexKey;
        g.save(); g.strokeStyle = selected ? sx.color : '#cbd5e1'; g.lineWidth = selected ? 2.8 : 1.6; g.setLineDash(selected ? [] : [4, 4]); g.beginPath();
        for (var a = 8; a <= 18; a += 0.5) { var x = x0 + (a - 8) / 10 * (x1 - x0); var h = sx.height(a); var y = y1 - (h - 120) / 55 * (y1 - y0); if (a === 8) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke(); g.restore();
      });
      var cxp = x0 + (m.age - 8) / 10 * (x1 - x0), cyp = y1 - (m.height - 120) / 55 * (y1 - y0);
      circ(g, cxp, cyp, 5, m.sex.color, '#ffffff', 2);
      halo(g, m.height + ' cm', cxp, Math.max(y0 + 2, cyp - 14), 9.5, m.sex.color, 'center', '800');
      halo(g, '女孩', x0 + 8, y0 + 6, 9.5, m.sexKey === 'girl' ? C.pink : '#94a3b8', 'left', '700'); halo(g, '男孩', x0 + 44, y0 + 6, 9.5, m.sexKey === 'boy' ? C.blue : '#94a3b8', 'left', '700');
    }
    function drawMind(g, w, m, t) {
      g.fillStyle = '#fff7ed'; g.fillRect(0, 46, w, 152);
      g.fillStyle = '#fde68a'; g.fillRect(0, 188, w, 10);
      rr(g, 16, 58, 64, 54, 8, '#dbeafe', '#93c5fd', 2); ln(g, 48, 58, 48, 112, '#93c5fd', 2); ln(g, 16, 85, 80, 85, '#93c5fd', 2);
      var worries = [['学习压力大', '把任务分成小步，先做眼前的一件；累了就休息一下'], ['和父母意见不合', '先听完再表达，说出自己的感受和理由'], ['情绪忽高忽低', '运动、听音乐、写日记，给情绪找个出口'], ['对异性产生好感', '这是正常的性意识萌动，自然、大方、有分寸地交往']];
      var cw = (w - 36) / 2, ch = 62;
      for (var i = 0; i < 4; i++) {
        var x = 14 + (i % 2) * (cw + 8), y = 58 + Math.floor(i / 2) * (ch + 8) + Math.sin(t * 1.6 + i) * 2;
        rr(g, x, y, cw, ch, 12, '#ffffff', i === 0 ? '#fca5a5' : (i === 1 ? '#fdba74' : (i === 2 ? '#93c5fd' : '#c4b5fd')), 1.8);
        txt(g, worries[i][0], x + 10, y + 16, 11.5, C.ink, 'left', '800');
        wrap(g, worries[i][1], x + 10, y + 34, cw - 20, 14, 10, C.sub, '600');
      }
      halo(g, '心理小屋：这些烦恼都很常见', w / 2, 196, 10.5, '#b45309', 'center', '700');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '拖动年龄时间轴，选择女孩或男孩，观察身高、体重和生殖器官发育；切换到心理小屋，了解成长中的小烦恼',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '青春期的身体与心理变化', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.sex.name + ' · ' + m.ageText + (m.view === 'mind' ? ' · 心理小屋' : ''), w - 12, 18, hexA(m.sex.color, 0.15), m.sex.color, 11, 'right');
          if (m.view === 'body') {
            g.fillStyle = '#f0f9ff'; g.fillRect(0, 46, w, 152);
            drawPerson(g, w * 0.24, 196, m.height, m.sexKey, t);
            txt(g, m.height + ' cm', w * 0.24, 70, 11, m.sex.color, 'center', '800');
            txt(g, m.weight + ' kg', w * 0.24, 86, 10.5, C.sub, 'center', '700');
            drawChart(g, w, m);
          } else drawMind(g, w, m, t);
          var cw = (w - 36) / 2, ch = 50, x0 = 14, y0 = 208;
          for (var i = 0; i < 4; i++) { var x = x0 + (i % 2) * (cw + 8), y = y0 + Math.floor(i / 2) * (ch + 6); card(g, x, y, cw, ch, m.cards[i][0], m.cards[i][1], i === 0 ? m.sex.color : C.ink); }
          txt(g, '青春期一般约 10～20 岁；女孩通常比男孩早 1～2 年进入青春期', w / 2, 330, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'view', label: '看身体变化还是心理小屋', value: 'body', options: [{ label: '身体变化', value: 'body' }, { label: '心理小屋', value: 'mind' }] },
        { type: 'buttons', id: 'sex', label: '选择', value: 'girl', options: [{ label: '女孩', value: 'girl' }, { label: '男孩', value: 'boy' }] },
        { type: 'range', id: 'age', label: '年龄', min: 8, max: 18, step: 1, value: 12, unit: ' 岁' }
      ],
      actions: [
        { id: 'grow', label: '长大一岁', primary: true, run: function (api) { var a = Number(api.state.age) || 8; api.state.auto = 0; api.set('age', Math.min(18, a + 1)); api.refresh(); } },
        { id: 'auto', label: '自动长大', run: function (api) { api.state.auto = api.state.auto ? 0 : 1; api.refresh(); } },
        { id: 'reset', label: '回到 10 岁', run: function (api) { api.state.auto = 0; api.set('age', 10); api.refresh(); } }
      ],
      readouts: [
        { label: '年龄', value: function (s, m) { return m.ageText; } },
        { label: '身高与体重', value: function (s, m) { return m.bodyText; } },
        { label: '生殖器官与性激素', value: function (s, m) { return m.reproText; } },
        { label: '第二性征', value: function (s, m) { return m.second; } },
        { label: '心理变化与建议', value: function (s, m) { return m.psych + '；' + m.advice; } }
      ],
      compute: calc,
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) { autoT += dt; if (autoT > 1.2) { autoT = 0; var a = Number(api.state.age) || 8; if (a < 18) { api.set('age', a + 1); api.refresh(); } else { api.state.auto = 0; } } }
      },
      note: '青春期一般约 10～20 岁，女孩通常比男孩早 1～2 年；身高突增、体重增加、生殖器官发育、遗精和月经、第二性征出现都是正常变化。多沟通、合理作息、注意卫生，不轻信偏方。'
    });
  };
})();
