/* 物理九全 第16-18章 知识点动画（电压 电阻 / 欧姆定律 / 电功率）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f7faff', amber: '#D97706' };
  var FONT = "'Segoe UI', 'Microsoft YaHei', 'PingFang SC', sans-serif";

  function bg(g, w, h) { g.fillStyle = C.bg; g.fillRect(0, 0, w, h); }
  function txt(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = color || C.sub;
    g.textAlign = align || 'left';
    g.textBaseline = 'middle';
    g.fillText(String(str), x, y);
  }
  function halo(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '800') + ' ' + (size || 12) + 'px ' + FONT;
    g.textAlign = align || 'left';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(255,255,255,0.94)';
    g.strokeText(String(str), x, y);
    g.fillStyle = color || C.ink;
    g.fillText(String(str), x, y);
  }
  function rr(g, x, y, w, h, r, fill, stroke, lw) {
    D.rr(g, x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
  }
  function circ(g, x, y, r, fill, stroke, lw) { D.circle(g, x, y, r, fill, stroke, lw); }
  function ln(g, x1, y1, x2, y2, color, width, dash) { D.line(g, x1, y1, x2, y2, color, width, dash); }
  function arr(g, x1, y1, x2, y2, color, width) { D.arrow(g, x1, y1, x2, y2, color, width); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function tag(g, str, x, y, bgc, fg, size, anchor) {
    size = size || 10.5;
    g.font = '700 ' + size + 'px ' + FONT;
    var tw = g.measureText(str).width, pw = tw + 14, ph = size + 10;
    var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x);
    rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe');
    txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700');
    return pw;
  }
  function flowDots(g, pts, t, speed, spacing, color, radius) {
    var total = 0, segs = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1];
      var len = Math.hypot(dx, dy);
      if (len > 0.5) { segs.push({ x: pts[i][0], y: pts[i][1], dx: dx, dy: dy, len: len }); total += len; }
    }
    if (!total) return;
    var step = spacing || 24;
    var off = ((t * (speed || 30)) % step + step) % step;
    for (var d = off; d < total; d += step) {
      var rem = d;
      for (var j = 0; j < segs.length; j++) {
        var sg = segs[j];
        if (rem <= sg.len) {
          D.dot(g, sg.x + sg.dx * (rem / sg.len), sg.y + sg.dy * (rem / sg.len), radius || 2.6, color || '#f59e0b');
          break;
        }
        rem -= sg.len;
      }
    }
  }
  function drawSource(g, cx, cy) {
    rr(g, cx - 17, cy - 26, 34, 52, 8, '#ffffff', '#475569', 2);
    txt(g, '+', cx - 7, cy - 17, 11, C.red, 'center', '800');
    txt(g, '−', cx - 7, cy + 18, 12, C.blue, 'center', '800');
    txt(g, 'U', cx + 5, cy, 13, C.ink, 'center', '800');
  }
  function drawBattery(g, cx, cy, cells, unit) {
    unit = unit || 26;
    var total = cells * unit, top = cy - total / 2;
    rr(g, cx - 17, top, 34, total, 8, '#ffffff', '#475569', 2);
    for (var i = 1; i < cells; i++) ln(g, cx - 17, top + i * unit, cx + 17, top + i * unit, '#cbd5e1', 1.5);
    rr(g, cx - 7, top - 5, 14, 6, 3, '#475569');
    txt(g, '+', cx - 8, top + 13, 10, C.red, 'center', '800');
    txt(g, '−', cx - 8, top + total - 12, 12, C.blue, 'center', '800');
  }
  function drawSwitch(g, x, y, closed) {
    circ(g, x - 13, y, 3.2, '#475569');
    circ(g, x + 13, y, 3.2, '#475569');
    if (closed) ln(g, x - 13, y, x + 13, y, '#475569', 2.8);
    else ln(g, x - 13, y, x + 9, y - 16, '#475569', 2.8);
    txt(g, 'S', x, y - 17, 9.5, C.muted, 'center', '700');
  }
  function drawBulb(g, x, y, r, glow) {
    glow = clamp(glow || 0, 0, 1.3);
    if (glow > 0.03) {
      var gr = g.createRadialGradient(x, y, r * 0.3, x, y, r * 2.2);
      gr.addColorStop(0, 'rgba(253,224,71,' + (0.68 * Math.min(1, glow)).toFixed(2) + ')');
      gr.addColorStop(1, 'rgba(253,224,71,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.2, 0, Math.PI * 2); g.fill();
    }
    circ(g, x, y, r, glow > 0.08 ? '#fef9c3' : '#ffffff', '#475569', 2.2);
    g.save();
    g.strokeStyle = glow > 0.08 ? '#d97706' : '#94a3b8';
    g.lineWidth = 2; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - r * 0.42, y + r * 0.42);
    g.lineTo(x - r * 0.28, y - r * 0.28);
    g.lineTo(x - r * 0.08, y + r * 0.15);
    g.lineTo(x + r * 0.12, y - r * 0.28);
    g.lineTo(x + r * 0.3, y + r * 0.15);
    g.lineTo(x + r * 0.44, y + r * 0.42);
    g.stroke();
    g.restore();
  }
  function drawMeter(g, x, y, r, letter, color) {
    circ(g, x, y, r, '#ffffff', color || C.green, 2.2);
    txt(g, letter, x, y + 1, r * 0.72, color || C.green, 'center', '800');
  }
  function drawDial(g, cx, cy, r, frac, over) {
    var a0 = -Math.PI * 0.86, a1 = -Math.PI * 0.14;
    g.save();
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    for (var i = 0; i <= 6; i++) {
      var a = a0 + (a1 - a0) * i / 6;
      ln(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), '#94a3b8', 1.2);
    }
    var aa = a0 + (a1 - a0) * clamp(frac, 0, 1);
    g.strokeStyle = over ? C.red : C.ink; g.lineWidth = 2.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(aa) * r * 0.88, cy + Math.sin(aa) * r * 0.88); g.stroke();
    D.dot(g, cx, cy, 3.4, over ? C.red : C.ink);
    g.restore();
  }
  function drawZigzag(g, x1, x2, y, amp, n, color, lw) {
    g.save();
    g.strokeStyle = color || C.red; g.lineWidth = lw || 2.4; g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y);
    var steps = n * 2;
    for (var i = 1; i <= steps; i++) {
      g.lineTo(x1 + (x2 - x1) * i / steps, y + (i % 2 ? -amp : amp));
    }
    g.stroke(); g.restore();
  }
  function drawThermo(g, x, yTop, h, frac, color) {
    frac = clamp(frac, 0, 1);
    rr(g, x - 6, yTop, 12, h - 10, 6, '#ffffff', '#94a3b8', 1.8);
    circ(g, x, yTop + h - 8, 9, '#ffffff', '#94a3b8', 1.8);
    var fillH = (h - 28) * frac;
    var yFill = yTop + h - 18 - fillH;
    rr(g, x - 3, yFill, 6, fillH + 10, 3, color || C.red);
    circ(g, x, yTop + h - 8, 6, color || C.red);
  }

  /* ============================================================
     ph16-l1 电压：电压表接法与读数
     ============================================================ */
  DEMOS['ph16-l1'] = function (container, ctx) {
    function calc(s) {
      var cells = Number(s.cells) || 1;
      var U = cells * 1.5;
      var mode = s.connect || 'parallel';
      var range = Number(s.range) || 3;
      var closed = s.sw !== 'open';
      var reading = closed ? U : 0;
      var over = reading > range + 0.001;
      var frac = clamp(reading / range, 0, 1);
      var lampOn = closed && mode === 'parallel';
      var glow = lampOn ? clamp(U / 3, 0.2, 1.25) : 0;
      var state;
      if (!closed) state = '开关断开：没有电流，读数为 0';
      else if (mode === 'series') state = '电压表串联：灯不亮，读数接近电源电压';
      else if (over) state = '被测电压超过量程：指针打到底';
      else state = '电压表并联：读数等于灯两端电压';
      return { cells: cells, U: U, mode: mode, range: range, closed: closed, reading: reading, over: over, frac: frac, lampOn: lampOn, glow: glow, state: state };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 326,
        ariaLabel: '电压表测电压：切换电池节数、量程和电压表接法，观察指针偏转和读数',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '电压表测电压', 14, 18, 14, C.ink, 'left', '800');
          var bx = w - 140, by = 8, bw = 130, bh = 72;
          rr(g, bx, by, bw, bh, 10, '#ffffff', '#cbd5e1', 1.5);
          txt(g, '量程 0～' + m.range + ' V', bx + bw / 2, by + 12, 9.5, C.muted, 'center', '700');
          drawDial(g, bx + bw / 2, by + bh - 8, 40, m.over ? 1 : m.frac, m.over);
          txt(g, m.over ? '指针打到底 · 超出量程' : '读数 ' + (m.closed ? m.reading.toFixed(1) : '0.0') + ' V', bx + bw / 2, by + bh + 12, 10, m.over ? C.red : C.ink, 'center', '800');
          tag(g, '电源 U = ' + m.U.toFixed(1) + ' V', 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, m.mode === 'parallel' ? '接法：并联在灯两端' : '接法：串联进干路（错误）', 14, 66, m.mode === 'parallel' ? '#dcfce7' : '#fee2e2', m.mode === 'parallel' ? '#166534' : '#b91c1c', 10.5, 'left');
          var L = 44, R = w - 40, topY = 112, botY = 264;
          var sx = w * 0.30, lx = w * 0.65, vx = w * 0.56;
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, R, topY, R, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, R, botY, '#475569', 2.4);
          if (m.mode === 'parallel') {
            var ta = lx - 32, tb = lx + 32, vy = 200;
            ln(g, ta, topY, ta, vy, C.purple, 2);
            ln(g, tb, topY, tb, vy, C.purple, 2);
            ln(g, ta, vy, lx - 22, vy, C.purple, 2);
            ln(g, tb, vy, lx + 22, vy, C.purple, 2);
            D.dot(g, ta, topY, 3.4, C.purple);
            D.dot(g, tb, topY, 3.4, C.purple);
          }
          var loop = [[L, topY], [R, topY], [R, botY], [L, botY], [L, topY]];
          if (m.lampOn) flowDots(g, loop, t, 42, 27, '#f59e0b', 2.4);
          else if (m.closed && m.mode === 'series') flowDots(g, loop, t, 5, 32, '#fbbf24', 2.1);
          drawBattery(g, L, (topY + botY) / 2 + 4, m.cells, 26);
          drawSwitch(g, sx, topY, m.closed);
          if (m.mode === 'parallel') {
            drawBulb(g, lx, topY, 18, m.glow);
            txt(g, 'L', lx, topY - 28, 10.5, C.muted, 'center', '800');
            circ(g, lx, 200, 20, '#ffffff', C.purple, 2.4);
            txt(g, 'V', lx, 201, 15, C.purple, 'center', '800');
            txt(g, '电压表并联', lx, 236, 9.5, C.purple, 'center', '700');
          } else {
            drawBulb(g, R, (topY + botY) / 2 + 6, 18, 0);
            txt(g, 'L', R, (topY + botY) / 2 + 6 - 30, 10.5, C.muted, 'center', '800');
            circ(g, vx, topY, 20, '#ffffff', C.purple, 2.4);
            txt(g, 'V', vx, topY + 1, 15, C.purple, 'center', '800');
            txt(g, '电压表串联', vx, topY + 34, 9.5, C.purple, 'center', '700');
          }
          var col = m.over ? C.red : (m.mode === 'parallel' && m.closed ? C.green : C.sub);
          halo(g, m.state, 14, 288, 10.5, col, 'left', '800');
          txt(g, '电压表并联、正进负出，被测电压不能超过量程', 14, 308, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'cells', label: '干电池节数（每节 1.5 V）', min: 1, max: 3, step: 1, value: 2, unit: ' 节' },
        { type: 'buttons', id: 'range', label: '电压表量程', value: 3, options: [{ label: '0～3 V', value: 3 }, { label: '0～15 V', value: 15 }] },
        { type: 'buttons', id: 'connect', label: '电压表接法', value: 'parallel', options: [{ label: '并联在灯两端', value: 'parallel' }, { label: '串联进干路', value: 'series' }] },
        { type: 'buttons', id: 'sw', label: '开关', value: 'closed', options: [{ label: '闭合', value: 'closed' }, { label: '断开', value: 'open' }] }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ cells: 2, range: 3, connect: 'parallel', sw: 'closed' }); api.refresh(); } }
      ],
      readouts: [
        { label: '电源电压', value: function (s, m) { return m.U.toFixed(1); }, unit: 'V' },
        { label: '电压表量程', value: function (s, m) { return String(m.range); }, unit: 'V' },
        { label: '电压表读数', value: function (s, m) { return m.over ? '超出量程' : (m.closed ? m.reading.toFixed(1) + ' V' : '0.0 V'); } },
        { label: '灯泡状态', value: function (s, m) { if (!m.lampOn) return '不亮'; return m.glow >= 1.1 ? '很亮' : m.glow >= 0.55 ? '较亮' : '较暗'; } }
      ],
      compute: calc,
      note: '电压表要并联在被测用电器两端，正进负出，被测电压不能超过量程。把电压表串联进电路时，它相当于一个阻值很大的用电器，电路中电流几乎为零，灯不亮。'
    });
  };

  /* ============================================================
     ph16-l2 串、并联电路中电压的规律
     ============================================================ */
  DEMOS['ph16-l2'] = function (container, ctx) {
    function calc(s) {
      var mode = s.mode || 'series';
      var U = Number(s.supply) || 3;
      var bulbs = s.bulbs || 'same';
      var R1 = 10, R2 = bulbs === 'same' ? 10 : 20;
      var U1, U2, I, I1, I2;
      if (mode === 'series') { I = U / (R1 + R2); I1 = I2 = I; U1 = I * R1; U2 = I * R2; }
      else { U1 = U; U2 = U; I1 = U / R1; I2 = U / R2; I = I1 + I2; }
      function level(u) { return u >= 4.2 ? '很亮' : u >= 2.6 ? '较亮' : u >= 1.4 ? '较暗' : '很暗'; }
      return { mode: mode, U: U, bulbs: bulbs, R1: R1, R2: R2, U1: U1, U2: U2, I: I, I1: I1, I2: I2, g1: clamp(U1 / 3, 0.08, 1.2), g2: clamp(U2 / 3, 0.08, 1.2), light1: level(U1), light2: level(U2), relation: mode === 'series' ? 'U₁ + U₂ = ' + (U1 + U2).toFixed(1) + ' V' : 'U₁ = U₂ = U = ' + U.toFixed(1) + ' V' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 306,
        ariaLabel: '串联和并联电路的电压规律：切换连接方式、电源电压和灯泡规格，观察各灯两端电压',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '串、并联电路的电压规律', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.mode === 'series' ? '串联' : '并联', 14, 42, '#e0f2fe', '#0369a1', 11, 'left');
          tag(g, m.bulbs === 'same' ? '两只相同灯泡' : '10 Ω 与 20 Ω 灯泡', w - 12, 42, '#ede9fe', '#6d28d9', 10.5, 'right');
          tag(g, m.mode === 'series' ? 'U = U₁ + U₂' : 'U = U₁ = U₂', 14, 66, '#fef3c7', '#b45309', 11, 'left');
          tag(g, '电源 U = ' + m.U.toFixed(1) + ' V', w - 12, 66, '#dcfce7', '#166534', 10.5, 'right');
          var L = 44, R = w - 38, topY = 110, botY = 246;
          var sx = w * 0.28;
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, R, topY, R, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, R, botY, '#475569', 2.4);
          var cy = (topY + botY) / 2 + 2;
          var main = [[L, topY], [R, topY], [R, botY], [L, botY], [L, topY]];
          if (m.mode === 'series') {
            flowDots(g, main, t, 34 + m.I * 90, 27, '#f59e0b', 2.3);
            var x1 = w * 0.47, x2 = w * 0.72;
            drawSource(g, L, cy);
            drawSwitch(g, sx, topY, true);
            drawBulb(g, x1, topY, 18, m.g1);
            drawBulb(g, x2, topY, 18, m.g2);
            txt(g, 'L₁', x1, topY - 27, 10.5, C.muted, 'center', '800');
            txt(g, 'L₂', x2, topY - 27, 10.5, C.muted, 'center', '800');
            halo(g, 'U₁=' + m.U1.toFixed(1) + 'V', x1, topY + 38, 10.5, C.blue, 'center', '800');
            halo(g, 'U₂=' + m.U2.toFixed(1) + 'V', x2, topY + 38, 10.5, C.orange, 'center', '800');
            halo(g, 'I=' + m.I.toFixed(2) + 'A', w * 0.44, cy, 10.5, C.sub, 'center', '700');
          } else {
            var b1 = w * 0.54, b2 = w * 0.78;
            ln(g, b1, topY, b1, botY, '#475569', 2.4);
            ln(g, b2, topY, b2, botY, '#475569', 2.4);
            D.dot(g, b1, topY, 3.4, '#475569'); D.dot(g, b1, botY, 3.4, '#475569');
            D.dot(g, b2, topY, 3.4, '#475569'); D.dot(g, b2, botY, 3.4, '#475569');
            flowDots(g, [[b1, topY], [b1, botY]], t, 36, 24, '#f59e0b', 2.3);
            flowDots(g, [[b2, topY], [b2, botY]], t, 36 + m.I2 * 50, 24, '#f59e0b', 2.3);
            flowDots(g, main, t, 26, 30, '#94a3b8', 2);
            drawSource(g, L, cy);
            drawSwitch(g, sx, topY, true);
            drawBulb(g, b1, cy, 17, m.g1);
            drawBulb(g, b2, cy, 17, m.g2);
            txt(g, 'L₁', b1, topY + 24, 10.5, C.muted, 'center', '800');
            txt(g, 'L₂', b2, topY + 24, 10.5, C.muted, 'center', '800');
            halo(g, 'U₁=' + m.U1.toFixed(1) + 'V', b1, topY - 16, 10.5, C.blue, 'center', '800');
            halo(g, 'U₂=' + m.U2.toFixed(1) + 'V', b2, topY - 16, 10.5, C.orange, 'center', '800');
            halo(g, 'I₁=' + m.I1.toFixed(2) + 'A', b1 - 26, botY - 14, 9.5, C.blue, 'right', '700');
            halo(g, 'I₂=' + m.I2.toFixed(2) + 'A', b2 + 26, botY - 14, 9.5, C.orange, 'left', '700');
          }
          halo(g, m.mode === 'series' ? '串联：总电压等于各部分电压之和' : '并联：各支路两端电压相等', 14, 274, 10.5, C.sub, 'left', '800');
          txt(g, '换用不同规格的灯泡多次测量，规律相同', 14, 294, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '连接方式', value: 'series', options: [{ label: '串联', value: 'series' }, { label: '并联', value: 'parallel' }] },
        { type: 'range', id: 'supply', label: '电源电压', min: 3, max: 6, step: 0.5, value: 4.5, unit: ' V' },
        { type: 'buttons', id: 'bulbs', label: '灯泡规格', value: 'different', options: [{ label: '相同规格', value: 'same' }, { label: '不同规格', value: 'different' }] }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'series', supply: 4.5, bulbs: 'different' }); api.refresh(); } }
      ],
      readouts: [
        { label: 'L₁ 两端电压 U₁', value: function (s, m) { return m.U1.toFixed(1); }, unit: 'V' },
        { label: 'L₂ 两端电压 U₂', value: function (s, m) { return m.U2.toFixed(1); }, unit: 'V' },
        { label: '总电压 U', value: function (s, m) { return m.U.toFixed(1); }, unit: 'V' },
        { label: '电压关系', value: function (s, m) { return m.relation; } },
        { label: '灯泡亮度', value: function (s, m) { return 'L₁ ' + m.light1 + ' · L₂ ' + m.light2; } }
      ],
      compute: calc,
      note: '串联电路总电压等于各部分电压之和：U = U₁ + U₂；并联电路各支路两端电压相等：U = U₁ = U₂。换用不同规格的灯泡多次测量，规律相同。'
    });
  };


  /* ============================================================
     ph16-l3 电阻：材料、长度、横截面积与温度
     ============================================================ */
  DEMOS['ph16-l3'] = function (container, ctx) {
    var MAT = {
      copper: { name: '铜', rho: 0.017, alpha: 0.004, color: '#b45309' },
      iron: { name: '铁', rho: 0.10, alpha: 0.006, color: '#475569' },
      nichrome: { name: '镍铬合金', rho: 1.10, alpha: 0.0004, color: '#64748b' },
      tungsten: { name: '钨', rho: 0.053, alpha: 0.0045, color: '#334155' }
    };
    function fmtOhm(v) { return v < 1 ? v.toFixed(3) : (v < 10 ? v.toFixed(2) : v.toFixed(1)); }
    function calc(s) {
      var m = MAT[s.material] || MAT.nichrome;
      var L = Number(s.length) || 2;
      var S = Number(s.area) || 0.5;
      var T = Number(s.temp);
      if (isNaN(T)) T = 20;
      var R = m.rho * L / S * (1 + m.alpha * (T - 20));
      var I = 1.5 / (R + 2);
      var glow = clamp(I / 0.75, 0.04, 1.15);
      var level = glow >= 0.85 ? '很亮' : glow >= 0.5 ? '较亮' : glow >= 0.2 ? '较暗' : '很暗';
      return { mat: m, L: L, S: S, T: T, R: R, I: I, glow: glow, level: level };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320,
        ariaLabel: '电阻的影响因素：改变材料、长度、横截面积和温度，观察电阻、电流和灯泡亮度',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '影响电阻大小的因素', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '材料：' + m.mat.name, 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '控制变量法', w - 12, 42, '#ede9fe', '#6d28d9', 10.5, 'right');
          txt(g, '同种材料：越长、越细，电阻越大', 14, 64, 10.5, C.sub, 'left', '700');
          var Lx = 44, Rx = w - 38, topY = 120, botY = 252;
          ln(g, Lx, topY, Rx, topY, '#475569', 2.4);
          ln(g, Rx, topY, Rx, botY, '#475569', 2.4);
          ln(g, Lx, topY, Lx, botY, '#475569', 2.4);
          ln(g, Lx, botY, Rx, botY, '#475569', 2.4);
          var cx = (Lx + Rx) / 2 + 4;
          var maxSpan = Math.min(clamp(w * 0.50, 70, 240), Rx - Lx - 102);
          var span = Math.max(36, maxSpan * m.L / 6);
          var A = cx - span / 2, B = cx + span / 2;
          var tempFrac = clamp((m.T - 20) / 800, 0, 1);
          /* 测试导线：长度、粗细、颜色随参数变化 */
          ln(g, A, topY, B, topY, '#e2e8f0', 11 + m.S * 8, null);
          ln(g, A, topY, B, topY, m.mat.color, 3 + m.S * 6.5, null);
          if (tempFrac > 0.04) ln(g, A, topY, B, topY, hexA('#f97316', 0.25 + 0.45 * tempFrac), 9 + m.S * 8, null);
          circ(g, A, topY, 5, '#334155');
          circ(g, B, topY, 5, '#334155');
          if (tempFrac > 0.05) {
            g.save();
            g.strokeStyle = hexA('#f97316', 0.25 + 0.6 * tempFrac);
            g.lineWidth = 2; g.lineCap = 'round';
            for (var k = -1; k <= 1; k++) {
              g.beginPath();
              for (var yy = 0; yy <= 20; yy += 2) {
                var wx = cx + k * 15 + Math.sin(yy * 0.55 + t * 4 + k) * 3;
                var wy = topY - 9 - yy;
                if (yy === 0) g.moveTo(wx, wy); else g.lineTo(wx, wy);
              }
              g.stroke();
            }
            g.restore();
          }
          halo(g, 'L = ' + m.L.toFixed(1) + ' m　　S = ' + m.S.toFixed(1) + ' mm²', cx, topY + 22, 10, C.sub, 'center', '800');
          var loop = [[Lx, topY], [Rx, topY], [Rx, botY], [Lx, botY], [Lx, topY]];
          flowDots(g, loop, t, 26 + m.I * 170, 26, '#f59e0b', 2.3);
          var cy = (topY + botY) / 2 + 2;
          drawSource(g, Lx, cy);
          txt(g, '1.5 V', Lx, cy + 42, 9, C.muted, 'center', '700');
          drawSwitch(g, w * 0.28, botY, true);
          drawMeter(g, w * 0.52, botY, 17, 'A', C.green);
          txt(g, 'I=' + m.I.toFixed(2) + 'A', w * 0.52, botY - 27, 9.5, C.green, 'center', '800');
          drawBulb(g, Rx, cy, 17, m.glow);
          txt(g, 'L', Rx - 26, cy, 10.5, C.muted, 'center', '800');
          halo(g, m.level, Rx - 26, cy + 18, 9.5, m.glow >= 0.5 ? C.amber : C.muted, 'center', '800');
          halo(g, '电流表示数反映电阻大小：电流越大，电阻越小', 14, 282, 10.5, C.sub, 'left', '800');
          txt(g, '温度升高，大多数金属导体的电阻增大', 14, 303, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'material', label: '材料', value: 'nichrome', options: [{ label: '铜', value: 'copper' }, { label: '铁', value: 'iron' }, { label: '镍铬合金', value: 'nichrome' }, { label: '钨', value: 'tungsten' }] },
        { type: 'range', id: 'length', label: '导体长度 L', min: 1, max: 6, step: 0.5, value: 2, unit: ' m' },
        { type: 'range', id: 'area', label: '横截面积 S', min: 0.2, max: 1.0, step: 0.1, value: 0.5, unit: ' mm²' },
        { type: 'range', id: 'temp', label: '导体温度', min: 20, max: 820, step: 20, value: 20, unit: ' ℃' }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ material: 'nichrome', length: 2, area: 0.5, temp: 20 }); api.refresh(); } }
      ],
      readouts: [
        { label: '电阻 R', value: function (s, m) { return fmtOhm(m.R); }, unit: 'Ω' },
        { label: '电路电流 I', value: function (s, m) { return m.I.toFixed(2); }, unit: 'A' },
        { label: '灯泡亮度', value: function (s, m) { return m.level; } },
        { label: '导体温度', value: function (s, m) { return m.T.toFixed(0); }, unit: '℃' },
        { label: '材料', value: function (s, m) { return m.mat.name; } }
      ],
      compute: calc,
      note: '电阻是导体本身的性质，由材料、长度、横截面积和温度决定，跟电压、电流无关。同种材料：越长、越细，电阻越大；大多数金属温度升高时电阻增大；铜的导电性能比镍铬合金好。'
    });
  };

  /* ============================================================
     ph16-l4 变阻器：上下接线柱与滑片
     ============================================================ */
  DEMOS['ph16-l4'] = function (container, ctx) {
    function calc(s) {
      var p = clamp(Number(s.slider) / 100, 0, 1);
      var lower = s.lower || 'left', upper = s.upper || 'right';
      var frac = lower === 'left' ? p : 1 - p;
      var Rv = frac * 20;
      var I = 2.5 / (10 + Rv);
      var Ub = I * 10;
      var glow = clamp(I / 0.25, 0.05, 1);
      var level = glow >= 0.85 ? '很亮' : glow >= 0.4 ? '较亮' : '较暗';
      return { p: p, lower: lower, upper: upper, frac: frac, Rv: Rv, I: I, Ub: Ub, glow: glow, level: level };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 322,
        ariaLabel: '滑动变阻器：选择上下接线柱，拖动滑片，观察接入电阻丝长度、电流和灯泡亮度',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '滑动变阻器怎么接', 14, 18, 14, C.ink, 'left', '800');
          var lowerName = m.lower === 'left' ? '左下' : '右下';
          var upperName = m.upper === 'left' ? '左上' : '右上';
          tag(g, '接法：' + lowerName + ' + ' + upperName, 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '电源 2.5 V', w - 12, 42, '#dcfce7', '#166534', 10.5, 'right');
          txt(g, '上接线柱只改变路径，不改变接入电阻', 14, 65, 10.5, C.sub, 'left', '700');
          var L = 44, R = w - 38, topY = 104, botY = 252, rodY = 194, barY = 226;
          var xL = w * 0.34, xR = w * 0.74;
          var lowerX = m.lower === 'left' ? xL : xR;
          var upperX = m.upper === 'left' ? xL : xR;
          var joinY = m.upper === 'left' ? 168 : rodY;
          var sx = xL + m.p * (xR - xL);
          /* 主连线 */
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, R, topY, R, joinY, '#475569', 2.4);
          ln(g, L, botY, lowerX, botY, '#475569', 2.4);
          ln(g, lowerX, botY, lowerX, barY, '#475569', 2.4);
          if (m.upper === 'right') ln(g, xR, rodY, R, rodY, '#475569', 2.4);
          else { ln(g, xL, rodY, xL, joinY, '#475569', 2.4); ln(g, xL, joinY, R, joinY, '#475569', 2.4); }
          /* 电阻丝与金属杆 */
          ln(g, xL, barY, xR, barY, '#cbd5e1', 7);
          var segA = Math.min(lowerX, sx), segB = Math.max(lowerX, sx);
          if (segB - segA > 1) ln(g, segA, barY, segB, barY, C.orange, 7);
          ln(g, xL, rodY, xR, rodY, '#94a3b8', 4);
          /* 电流路径 */
          var path = [[L, topY], [R, topY], [R, joinY]];
          if (m.upper === 'right') { path.push([xR, rodY]); }
          else { path.push([xL, joinY], [xL, rodY]); }
          path.push([sx, rodY], [sx, barY], [lowerX, barY], [lowerX, botY], [L, botY], [L, topY]);
          flowDots(g, path, t, 28 + m.I * 160, 24, '#f59e0b', 2.2);
          /* 元件 */
          drawSource(g, L, 176);
          drawSwitch(g, w * 0.30, topY, true);
          drawMeter(g, w * 0.55, topY, 17, 'A', C.green);
          txt(g, 'I=' + m.I.toFixed(2) + 'A', w * 0.55, topY + 29, 9.5, C.green, 'center', '800');
          drawBulb(g, R, 134, 16, m.glow);
          txt(g, 'L', R - 27, 134, 10.5, C.muted, 'center', '800');
          /* 接线柱 */
          circ(g, xL, rodY, 4.5, m.upper === 'left' ? C.green : '#64748b');
          circ(g, xR, rodY, 4.5, m.upper === 'right' ? C.green : '#64748b');
          circ(g, xL, barY, 4.5, m.lower === 'left' ? C.orange : '#64748b');
          circ(g, xR, barY, 4.5, m.lower === 'right' ? C.orange : '#64748b');
          txt(g, '上左', xL, rodY - 15, 9.5, m.upper === 'left' ? C.green : C.muted, 'center', '700');
          txt(g, '上右', xR, rodY - 15, 9.5, m.upper === 'right' ? C.green : C.muted, 'center', '700');
          txt(g, '下左', xL, barY + 17, 9.5, m.lower === 'left' ? C.orange : C.muted, 'center', '700');
          txt(g, '下右', xR, barY + 17, 9.5, m.lower === 'right' ? C.orange : C.muted, 'center', '700');
          /* 滑片 */
          ln(g, sx, rodY, sx, barY, C.blue, 2.2);
          circ(g, sx, rodY, 6, C.blue);
          arr(g, sx, rodY - 26, sx, rodY - 9, C.blue, 2);
          txt(g, '滑片', sx, rodY - 35, 9.5, C.blue, 'center', '800');
          halo(g, '接入电阻丝：' + (m.lower === 'left' ? '左端 → 滑片' : '滑片 → 右端') + '（' + Math.round(m.frac * 100) + '%）', 14, 284, 10.5, C.orange, 'left', '800');
          txt(g, '接入部分越长，电阻越大；上接线柱接左或接右，电阻不变', 14, 305, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'slider', label: '滑片位置（左 → 右）', min: 0, max: 100, step: 1, value: 50, unit: '%' },
        { type: 'buttons', id: 'lower', label: '下接线柱', value: 'left', options: [{ label: '左下', value: 'left' }, { label: '右下', value: 'right' }] },
        { type: 'buttons', id: 'upper', label: '上接线柱', value: 'right', options: [{ label: '左上', value: 'left' }, { label: '右上', value: 'right' }] }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ slider: 50, lower: 'left', upper: 'right' }); api.refresh(); } }
      ],
      readouts: [
        { label: '接入电阻 R′', value: function (s, m) { return m.Rv.toFixed(1); }, unit: 'Ω' },
        { label: '电路电流 I', value: function (s, m) { return m.I.toFixed(3); }, unit: 'A' },
        { label: '灯泡两端电压 U灯', value: function (s, m) { return m.Ub.toFixed(2); }, unit: 'V' },
        { label: '灯泡亮度', value: function (s, m) { return m.level; } },
        { label: '接入电阻丝', value: function (s, m) { return (m.lower === 'left' ? '左端 → 滑片' : '滑片 → 右端') + '（' + Math.round(m.frac * 100) + '%）'; } }
      ],
      compute: calc,
      note: '滑动变阻器要串联、“一上一下”接入。接入电阻丝的长度由下接线柱到滑片的距离决定；上接线柱接左或接右只改变路径，不改变电阻。闭合开关前，应把滑片移到阻值最大处。'
    });
  };


  /* ============================================================
     ph16-l5 跨学科实践：制作简易调光台灯
     ============================================================ */
  DEMOS['ph16-l5'] = function (container, ctx) {
    var BULBS = {
      a: { name: '2.5 V 0.25 A', ur: 2.5, R: 10 },
      b: { name: '3 V 0.3 A', ur: 3.0, R: 10 }
    };
    function calc(s) {
      var b = BULBS[s.bulb] || BULBS.a;
      var U = Number(s.supply) || 3;
      var Rv = Number(s.rvar);
      if (isNaN(Rv)) Rv = 8;
      Rv = clamp(Rv, 0, 20);
      var I = U / (b.R + Rv);
      var Ub = I * b.R;
      var P = Ub * I;
      var ratio = Ub / b.ur;
      var state;
      if (ratio > 1.12) state = '过亮，可能损坏灯泡';
      else if (ratio >= 0.92) state = '亮度合适';
      else if (ratio >= 0.55) state = '偏暗';
      else state = '很暗';
      return { b: b, U: U, Rv: Rv, I: I, Ub: Ub, P: P, ratio: ratio, glow: clamp(ratio, 0.04, 1.2), state: state };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 322,
        ariaLabel: '简易调光台灯：拖动滑片改变变阻器接入电阻，观察灯泡电压、电流、功率和亮度',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '调光台灯：滑片一移，亮度怎么变', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '电源 ' + m.U.toFixed(1) + ' V', 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '灯泡 ' + m.b.name, w - 12, 42, '#ede9fe', '#6d28d9', 10.5, 'right');
          var stateBg = m.ratio > 1.12 ? '#fee2e2' : (m.ratio >= 0.92 ? '#dcfce7' : '#f1f5f9');
          var stateFg = m.ratio > 1.12 ? '#b91c1c' : (m.ratio >= 0.92 ? '#166534' : '#475569');
          tag(g, '状态：' + m.state, 14, 65, stateBg, stateFg, 10.5, 'left');
          tag(g, 'P实 = ' + m.P.toFixed(2) + ' W', w - 12, 65, '#fef3c7', '#b45309', 10.5, 'right');
          var L = 44, R = w - 38, topY = 108, botY = 248;
          var sx = w * 0.30, lx = w * 0.62;
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, R, topY, R, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, R, botY, '#475569', 2.4);
          var loop = [[L, topY], [R, topY], [R, botY], [L, botY], [L, topY]];
          flowDots(g, loop, t, 22 + m.I * 180, 25, '#f59e0b', 2.3);
          var cy = (topY + botY) / 2 + 2;
          var cells = m.U > 4 ? 3 : 2;
          drawBattery(g, L, cy, cells, 24);
          drawSwitch(g, sx, topY, true);
          drawBulb(g, lx, topY, 18, m.glow);
          txt(g, 'L', lx, topY - 28, 10.5, C.muted, 'center', '800');
          halo(g, 'U灯 = ' + m.Ub.toFixed(2) + ' V', lx, topY + 36, 10, C.blue, 'center', '800');
          drawMeter(g, R, 168, 18, 'A', C.green);
          /* 滑动变阻器 */
          var xR1 = w * 0.32, xR2 = w * 0.74;
          var sx2 = xR1 + (m.Rv / 20) * (xR2 - xR1);
          rr(g, xR1 - 8, botY - 14, xR2 - xR1 + 16, 28, 8, '#ffffff', '#94a3b8', 1.8);
          if (sx2 - xR1 > 2) rr(g, xR1, botY - 11, sx2 - xR1, 22, 4, 'rgba(249,115,22,0.18)');
          drawZigzag(g, xR1, xR2, botY, 5, Math.max(6, Math.round((xR2 - xR1) / 12)), '#94a3b8', 2);
          circ(g, xR1, botY, 4, '#64748b');
          circ(g, xR2, botY, 4, '#64748b');
          arr(g, sx2, botY - 40, sx2, botY - 15, C.blue, 2.2);
          circ(g, sx2, botY - 12, 5.5, C.blue);
          txt(g, '滑动变阻器', (xR1 + xR2) / 2, botY + 24, 9.5, C.muted, 'center', '700');
          var advice = m.ratio > 1.12 ? '过亮——把变阻器接入电阻调大' : (m.ratio >= 0.92 ? '亮度合适——灯泡在额定电压附近工作' : '偏暗——把变阻器接入电阻调小');
          halo(g, advice, 14, 290, 10.5, m.ratio > 1.12 ? C.red : (m.ratio >= 0.92 ? C.green : C.sub), 'left', '800');
          txt(g, '串联：变阻器电阻越大，电流越小，灯越暗', 14, 311, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'rvar', label: '滑动变阻器接入电阻', min: 0, max: 20, step: 0.5, value: 8, unit: ' Ω' },
        { type: 'buttons', id: 'bulb', label: '灯泡规格', value: 'a', options: [{ label: '2.5 V 0.25 A', value: 'a' }, { label: '3 V 0.3 A', value: 'b' }] },
        { type: 'buttons', id: 'supply', label: '电源电压', value: 3, options: [{ label: '3 V（两节干电池）', value: 3 }, { label: '4.5 V（三节干电池）', value: 4.5 }] }
      ],
      actions: [
        { id: 'auto', label: '调到额定亮度', primary: true, run: function (api) {
          var b = BULBS[api.state.bulb] || BULBS.a;
          var U = Number(api.state.supply) || 3;
          var Rv = clamp((U / b.ur - 1) * b.R, 0, 20);
          Rv = Math.round(Rv * 2) / 2;
          api.setMany({ rvar: Rv });
          api.refresh();
          api.toast('已把变阻器调到约 ' + Rv.toFixed(1) + ' Ω');
        } },
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ rvar: 8, bulb: 'a', supply: 3 }); api.refresh(); } }
      ],
      readouts: [
        { label: '灯泡两端电压 U灯', value: function (s, m) { return m.Ub.toFixed(2); }, unit: 'V' },
        { label: '电路电流 I', value: function (s, m) { return m.I.toFixed(2); }, unit: 'A' },
        { label: '灯泡实际功率 P', value: function (s, m) { return m.P.toFixed(2); }, unit: 'W' },
        { label: '灯泡状态', value: function (s, m) { return m.state; } },
        { label: '变阻器接入电阻', value: function (s, m) { return m.Rv.toFixed(1); }, unit: 'Ω' }
      ],
      compute: calc,
      note: '灯泡与滑动变阻器串联。变阻器接入电阻越大，电路电流越小，灯泡两端电压越低、灯越暗；电阻越小，灯越亮。选灯泡和电源要匹配，不能让灯泡长期超过额定电压工作。'
    });
  };


  /* ============================================================
     ph17-l1 电流与电压、电阻的关系
     ============================================================ */
  DEMOS['ph17-l1'] = function (container, ctx) {
    var recorded = [];
    function calc(s) {
      var mode = s.mode || 'U';
      var U = mode === 'U' ? (Number(s.voltage) || 2) : 2;
      var R = mode === 'U' ? 10 : (Number(s.resistance) || 10);
      var I = U / R;
      var list = recorded.filter(function (r) { return r.mode === mode; });
      return { mode: mode, U: U, R: R, I: I, list: list.slice(-6), count: list.length };
    }
    function recText(m) {
      if (!m.list.length) return '还没有记录';
      return m.list.slice(-2).map(function (r) {
        return r.mode === 'U' ? ('U=' + r.U.toFixed(1) + ' V, I=' + r.I.toFixed(2) + ' A') : ('R=' + r.R + ' Ω, I=' + r.I.toFixed(2) + ' A');
      }).join('；');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 334,
        ariaLabel: '探究电流与电压、电阻的关系：切换研究内容，调节电压或电阻，记录数据并观察图像',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '探究电流与电压、电阻的关系', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.mode === 'U' ? '研究 I 与 U' : '研究 I 与 R', 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, m.mode === 'U' ? '电阻保持 10 Ω' : '电压保持 2 V', w - 12, 42, '#ede9fe', '#6d28d9', 10.5, 'right');
          tag(g, 'U = ' + m.U.toFixed(1) + ' V · R = ' + m.R.toFixed(0) + ' Ω · I = ' + m.I.toFixed(2) + ' A', 14, 63, '#fef3c7', '#b45309', 10.5, 'left');
          var L = 44, Rr = w - 38, topY = 90, botY = 188;
          ln(g, L, topY, Rr, topY, '#475569', 2.4);
          ln(g, Rr, topY, Rr, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, Rr, botY, '#475569', 2.4);
          var sx = w * 0.27, rx = w * 0.54, vy = 140;
          var loop = [[L, topY], [Rr, topY], [Rr, botY], [L, botY], [L, topY]];
          ln(g, rx - 40, topY, rx - 40, vy, C.purple, 1.8);
          ln(g, rx + 40, topY, rx + 40, vy, C.purple, 1.8);
          ln(g, rx - 40, vy, rx - 19, vy, C.purple, 1.8);
          ln(g, rx + 40, vy, rx + 19, vy, C.purple, 1.8);
          D.dot(g, rx - 40, topY, 3, C.purple);
          D.dot(g, rx + 40, topY, 3, C.purple);
          flowDots(g, loop, t, 24 + m.I * 150, 24, '#f59e0b', 2.2);
          drawSource(g, L, (topY + botY) / 2 + 2);
          drawSwitch(g, sx, topY, true);
          rr(g, rx - 25, topY - 14, 50, 28, 6, '#ffffff', C.blue, 2.2);
          txt(g, 'R', rx, topY + 1, 12, C.blue, 'center', '800');
          var rx1 = w * 0.36, rx2 = w * 0.72;
          rr(g, rx1 - 8, botY - 12, rx2 - rx1 + 16, 24, 16, '#ffffff', '#94a3b8', 1.8);
          drawZigzag(g, rx1, rx2, botY, 4, 7, '#94a3b8', 1.8);
          txt(g, '滑动变阻器', (rx1 + rx2) / 2, botY + 22, 9.5, C.muted, 'center', '700');
          drawMeter(g, Rr, (topY + botY) / 2 + 2, 18, 'A', C.green);
          circ(g, rx, vy, 19, '#ffffff', C.purple, 2.2);
          txt(g, 'V', rx, vy + 1, 14, C.purple, 'center', '800');
          var gx0 = 58, gx1 = w - 28, gy0 = 228, gy1 = 318;
          var xMax = m.mode === 'U' ? 3 : 20;
          function mapX(v) { return gx0 + (v / xMax) * (gx1 - gx0); }
          function mapY(v) { return gy1 - (v / 0.4) * (gy1 - gy0); }
          ln(g, gx0, gy1, gx1, gy1, '#64748b', 1.4);
          ln(g, gx0, gy1, gx0, gy0 - 8, '#64748b', 1.4);
          for (var j = 1; j <= 4; j++) {
            var yv = j * 0.1;
            ln(g, gx0, mapY(yv), gx1, mapY(yv), '#e2e8f0', 1, [3, 3]);
            txt(g, yv.toFixed(1), gx0 - 6, mapY(yv), 8.5, C.muted, 'right', '600');
          }
          if (m.mode === 'U') {
            for (var k = 1; k <= 3; k++) { ln(g, mapX(k), gy1, mapX(k), gy0, '#e2e8f0', 1, [3, 3]); txt(g, String(k), mapX(k), gy1 + 12, 8.5, C.muted, 'center', '600'); }
            txt(g, 'U / V', gx1, gy1 + 12, 8.5, C.muted, 'right', '700');
          } else {
            [5, 10, 15, 20].forEach(function (k) { ln(g, mapX(k), gy1, mapX(k), gy0, '#e2e8f0', 1, [3, 3]); txt(g, String(k), mapX(k), gy1 + 12, 8.5, C.muted, 'center', '600'); });
            txt(g, 'R / Ω', gx1, gy1 + 12, 8.5, C.muted, 'right', '700');
          }
          txt(g, 'I / A', gx0, gy0 - 8, 8.5, C.muted, 'left', '700');
          txt(g, m.mode === 'U' ? 'I–U 图像（R = 10 Ω）' : 'I–R 图像（U = 2 V）', gx0 + 48, gy0 - 8, 9, C.sub, 'left', '800');
          g.save();
          g.strokeStyle = 'rgba(124,58,237,0.38)'; g.lineWidth = 1.8; g.setLineDash([4, 4]);
          g.beginPath();
          if (m.mode === 'U') {
            for (var uu = 0; uu <= 3.0001; uu += 0.1) { var xx = mapX(uu), yy = mapY(uu / 10); if (uu === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy); }
          } else {
            for (var rr2 = 5; rr2 <= 20.0001; rr2 += 0.5) { var xx2 = mapX(rr2), yy2 = mapY(2 / rr2); if (rr2 === 5) g.moveTo(xx2, yy2); else g.lineTo(xx2, yy2); }
          }
          g.stroke(); g.restore();
          m.list.forEach(function (r) {
            circ(g, mapX(r.mode === 'U' ? r.U : r.R), mapY(r.I), 4, C.orange);
          });
          circ(g, mapX(m.mode === 'U' ? m.U : m.R), mapY(m.I), 5, '#ffffff', C.orange, 2.2);
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '研究内容', value: 'U', options: [{ label: '电流与电压', value: 'U' }, { label: '电流与电阻', value: 'R' }] },
        { type: 'range', id: 'voltage', label: '电压 U（研究 I-U 时拖动）', min: 1, max: 3, step: 0.5, value: 2, unit: ' V' },
        { type: 'range', id: 'resistance', label: '电阻 R（研究 I-R 时拖动）', min: 5, max: 20, step: 1, value: 10, unit: ' Ω' }
      ],
      actions: [
        { id: 'record', label: '记录这组数据', primary: true, run: function (api) {
          var s = api.state, mode = s.mode || 'U';
          var U = mode === 'U' ? Number(s.voltage) : 2;
          var R = mode === 'U' ? 10 : Number(s.resistance);
          var I = U / R;
          recorded.push({ mode: mode, U: U, R: R, I: I });
          var cnt = 0;
          recorded.forEach(function (r) { if (r.mode === mode) cnt++; });
          if (cnt > 6) { for (var i = 0; i < recorded.length; i++) { if (recorded[i].mode === mode) { recorded.splice(i, 1); break; } } }
          api.refresh();
          api.toast('已记录一组数据');
        } },
        { id: 'clear', label: '清空记录', run: function (api) { recorded.length = 0; api.refresh(); } },
        { id: 'reset', label: '恢复初始', run: function (api) { recorded.length = 0; api.setMany({ mode: 'U', voltage: 2, resistance: 10 }); api.refresh(); } }
      ],
      readouts: [
        { label: '电压 U', value: function (s, m) { return m.U.toFixed(1); }, unit: 'V' },
        { label: '电阻 R', value: function (s, m) { return m.R.toFixed(0); }, unit: 'Ω' },
        { label: '电流 I', value: function (s, m) { return m.I.toFixed(2); }, unit: 'A' },
        { label: '保持不变的量', value: function (s, m) { return m.mode === 'U' ? 'R = 10 Ω' : 'U = 2 V'; } },
        { label: '已记录', value: function (s, m) { return m.count + ' 组'; } },
        { label: '最近记录', value: function (s, m) { return recText(m); } }
      ],
      compute: calc,
      note: '研究电流与电压的关系时保持电阻不变：电阻一定，I 与 U 成正比；研究电流与电阻的关系时保持电压不变：电压一定，I 与 R 成反比。换用不同电阻、多次测量，结论更可靠。'
    });
  };

  /* ============================================================
     ph17-l2 欧姆定律
     ============================================================ */
  DEMOS['ph17-l2'] = function (container, ctx) {
    function calc(s) {
      var U = Number(s.voltage) || 3;
      var R = Number(s.resistance) || 10;
      var I = U / R;
      return { U: U, R: R, I: I };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 318,
        ariaLabel: '欧姆定律：调节电压和电阻，观察电流按 I = U/R 变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '欧姆定律', 14, 18, 14, C.ink, 'left', '800');
          tag(g, 'I = U / R', 14, 42, '#ede9fe', '#6d28d9', 11, 'left');
          tag(g, '同一段导体 · 同一时刻', w - 12, 42, '#e0f2fe', '#0369a1', 10, 'right');
          halo(g, 'I = ' + m.U.toFixed(1) + ' V ÷ ' + m.R.toFixed(0) + ' Ω = ' + m.I.toFixed(2) + ' A', 14, 65, 11, C.ink, 'left', '800');
          var L = 44, R = w - 38, topY = 108, botY = 248;
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, R, topY, R, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, R, botY, '#475569', 2.4);
          var sx = w * 0.27, rx = w * 0.53, vy = 182;
          var loop = [[L, topY], [R, topY], [R, botY], [L, botY], [L, topY]];
          ln(g, rx - 42, topY, rx - 42, vy, C.purple, 1.8);
          ln(g, rx + 42, topY, rx + 42, vy, C.purple, 1.8);
          ln(g, rx - 42, vy, rx - 19, vy, C.purple, 1.8);
          ln(g, rx + 42, vy, rx + 19, vy, C.purple, 1.8);
          D.dot(g, rx - 42, topY, 3, C.purple);
          D.dot(g, rx + 42, topY, 3, C.purple);
          flowDots(g, loop, t, 24 + m.I * 100, 24, '#f59e0b', 2.2);
          drawSource(g, L, 178);
          drawSwitch(g, sx, topY, true);
          rr(g, rx - 35, topY - 15, 70, 30, 7, '#ffffff', C.blue, 2.2);
          txt(g, 'R = ' + m.R.toFixed(0) + ' Ω', rx, topY + 1, 10.5, C.blue, 'center', '800');
          halo(g, 'U = ' + m.U.toFixed(1) + ' V', rx, topY - 26, 10, C.blue, 'center', '800');
          drawMeter(g, R, vy, 19, 'A', C.green);
          circ(g, rx, vy, 19, '#ffffff', C.purple, 2.2);
          txt(g, 'V', rx, vy + 1, 14, C.purple, 'center', '800');
          halo(g, 'I = ' + m.I.toFixed(2) + ' A', rx, 218, 10.5, C.orange, 'center', '800');
          halo(g, '电阻一定：电压越大，电流越大', 14, 276, 10.5, C.sub, 'left', '800');
          txt(g, '电压一定：电阻越大，电流越小', 14, 297, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'voltage', label: '电压 U', min: 1, max: 6, step: 0.5, value: 3, unit: ' V' },
        { type: 'range', id: 'resistance', label: '电阻 R', min: 5, max: 20, step: 1, value: 10, unit: ' Ω' }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ voltage: 3, resistance: 10 }); api.refresh(); } }
      ],
      readouts: [
        { label: '电压 U', value: function (s, m) { return m.U.toFixed(1); }, unit: 'V' },
        { label: '电阻 R', value: function (s, m) { return m.R.toFixed(0); }, unit: 'Ω' },
        { label: '电流 I = U / R', value: function (s, m) { return m.I.toFixed(2); }, unit: 'A' },
        { label: '计算式', value: function (s, m) { return 'I = ' + m.U.toFixed(1) + ' V ÷ ' + m.R.toFixed(0) + ' Ω = ' + m.I.toFixed(2) + ' A'; } },
        { label: 'U / I 的比值', value: function (s, m) { return m.R.toFixed(0); }, unit: 'Ω' }
      ],
      compute: calc,
      note: 'I = U/R。电阻一定时，电流与电压成正比；电压一定时，电流与电阻成反比。电阻是导体本身的性质，R = U/I 只是计算式，不能说电阻与电压成正比、与电流成反比。'
    });
  };


  /* ============================================================
     ph17-l3 电阻的测量（伏安法）
     ============================================================ */
  DEMOS['ph17-l3'] = function (container, ctx) {
    var recorded = [];
    function calc(s) {
      var comp = s.comp || 'fixed';
      var U = Number(s.voltage);
      if (isNaN(U)) U = 2;
      U = clamp(U, 0.5, 2.8);
      var R = comp === 'fixed' ? 10 : 5.87 + 0.49 * U * U;
      var I = U / R;
      var recs = recorded.filter(function (r) { return r.comp === comp; });
      var avg = null;
      if (comp === 'fixed' && recs.length) {
        var sum = 0; recs.forEach(function (r) { sum += r.R; });
        avg = sum / recs.length;
      }
      return { comp: comp, U: U, R: R, I: I, recs: recs, avg: avg };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340,
        ariaLabel: '伏安法测电阻：电压表并联、电流表串联，移动滑片记录数据，比较定值电阻和小灯泡',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '伏安法测电阻', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.comp === 'fixed' ? '待测：定值电阻' : '待测：小灯泡', 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, 'R = U / I', w - 12, 42, '#ede9fe', '#6d28d9', 10.5, 'right');
          halo(g, 'U = ' + m.U.toFixed(2) + ' V，I = ' + m.I.toFixed(2) + ' A，R = ' + m.R.toFixed(2) + ' Ω', 14, 64, 10, C.ink, 'left', '800');
          var L = 44, R = w - 38, topY = 94, botY = 200;
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, R, topY, R, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, R, botY, '#475569', 2.4);
          var sx = w * 0.27, cx = w * 0.54, vy = 150;
          var tap = m.comp === 'fixed' ? 40 : 31;
          ln(g, cx - tap, topY, cx - tap, vy, C.purple, 1.8);
          ln(g, cx + tap, topY, cx + tap, vy, C.purple, 1.8);
          ln(g, cx - tap, vy, cx - 19, vy, C.purple, 1.8);
          ln(g, cx + tap, vy, cx + 19, vy, C.purple, 1.8);
          D.dot(g, cx - tap, topY, 3, C.purple);
          D.dot(g, cx + tap, topY, 3, C.purple);
          var loop = [[L, topY], [R, topY], [R, botY], [L, botY], [L, topY]];
          flowDots(g, loop, t, 22 + m.I * 180, 24, '#f59e0b', 2.2);
          drawSource(g, L, (topY + botY) / 2 + 2);
          drawSwitch(g, sx, topY, true);
          if (m.comp === 'fixed') {
            rr(g, cx - 32, topY - 14, 64, 28, 6, '#ffffff', C.blue, 2.2);
            txt(g, 'R = 10 Ω', cx, topY + 1, 10, C.blue, 'center', '800');
          } else {
            drawBulb(g, cx, topY, 18, clamp(m.U / 2.5, 0.05, 1.15));
            txt(g, 'L', cx, topY - 27, 10.5, C.muted, 'center', '800');
          }
          drawMeter(g, R, (topY + botY) / 2 + 2, 18, 'A', C.green);
          circ(g, cx, vy, 19, '#ffffff', C.purple, 2.2);
          txt(g, 'V', cx, vy + 1, 14, C.purple, 'center', '800');
          var rx1 = w * 0.34, rx2 = w * 0.72;
          rr(g, rx1 - 8, botY - 11, rx2 - rx1 + 16, 22, 15, '#ffffff', '#94a3b8', 1.8);
          drawZigzag(g, rx1, rx2, botY, 4, 7, '#94a3b8', 1.8);
          /* 数据表格 */
          var x0 = 30, c0 = w * 0.13, c1 = w * 0.36, c2 = w * 0.58, c3 = w * 0.81;
          txt(g, '次数', c0, 233, 9.5, C.muted, 'center', '800');
          txt(g, 'U / V', c1, 233, 9.5, C.muted, 'center', '800');
          txt(g, 'I / A', c2, 233, 9.5, C.muted, 'center', '800');
          txt(g, 'R / Ω', c3, 233, 9.5, C.muted, 'center', '800');
          ln(g, x0, 243, w - x0, 243, '#cbd5e1', 1.4);
          if (m.recs.length) {
            m.recs.forEach(function (r, i) {
              var yy = 259 + i * 16;
              txt(g, String(i + 1), c0, yy, 10, C.ink, 'center', '700');
              txt(g, r.U.toFixed(2), c1, yy, 10, C.ink, 'center', '700');
              txt(g, r.I.toFixed(2), c2, yy, 10, C.ink, 'center', '700');
              txt(g, r.R.toFixed(2), c3, yy, 10, C.ink, 'center', '700');
            });
          } else {
            txt(g, '移动滑片，点“记录这组数据”', w / 2, 264, 10, C.muted, 'center', '600');
          }
          var footer;
          if (m.comp === 'fixed') footer = m.avg != null ? ('平均 R = ' + m.avg.toFixed(1) + ' Ω（多次测量求平均）') : '多次测量求平均，可以减小误差';
          else footer = '灯丝电阻随温度升高而增大，不求平均值';
          halo(g, footer, w / 2, 326, 9.5, m.comp === 'lamp' ? C.orange : C.sub, 'center', '800');
        }
      },
      controls: [
        { type: 'buttons', id: 'comp', label: '待测元件', value: 'fixed', options: [{ label: '定值电阻', value: 'fixed' }, { label: '小灯泡', value: 'lamp' }] },
        { type: 'range', id: 'voltage', label: '电压表示数（调滑片）', min: 0.5, max: 2.8, step: 0.1, value: 2.0, unit: ' V' }
      ],
      actions: [
        { id: 'record', label: '记录这组数据', primary: true, run: function (api) {
          var cur = calc(api.state);
          recorded.push({ comp: cur.comp, U: cur.U, I: cur.I, R: cur.R });
          var cnt = 0;
          recorded.forEach(function (r) { if (r.comp === cur.comp) cnt++; });
          if (cnt > 4) { for (var i = 0; i < recorded.length; i++) { if (recorded[i].comp === cur.comp) { recorded.splice(i, 1); break; } } }
          api.refresh();
          api.toast('已记录一组数据');
        } },
        { id: 'clear', label: '清空记录', run: function (api) { recorded.length = 0; api.refresh(); } },
        { id: 'reset', label: '恢复初始', run: function (api) { recorded.length = 0; api.setMany({ comp: 'fixed', voltage: 2.0 }); api.refresh(); } }
      ],
      readouts: [
        { label: '电压表读数 U', value: function (s, m) { return m.U.toFixed(2); }, unit: 'V' },
        { label: '电流表读数 I', value: function (s, m) { return m.I.toFixed(2); }, unit: 'A' },
        { label: '算得电阻 R = U/I', value: function (s, m) { return m.R.toFixed(2); }, unit: 'Ω' },
        { label: '平均电阻', value: function (s, m) { return m.comp === 'fixed' ? (m.avg != null ? m.avg.toFixed(1) + ' Ω' : '还没有记录') : '不求平均'; } },
        { label: '已记录', value: function (s, m) { return m.recs.length + ' 组'; } }
      ],
      compute: calc,
      note: '伏安法测电阻：R = U/I。电压表并联在待测电阻两端，电流表串联在电路中。定值电阻多次测量求平均值可以减小误差；小灯泡灯丝电阻随温度升高而增大，不能求平均值。'
    });
  };

  /* ============================================================
     ph17-l4 欧姆定律在串、并联电路中的应用
     ============================================================ */
  DEMOS['ph17-l4'] = function (container, ctx) {
    function calc(s) {
      var mode = s.mode || 'series';
      var U = Number(s.supply) || 6;
      var R1 = Number(s.r1) || 10;
      var R2 = Number(s.r2) || 20;
      var Rt, I, I1, I2, U1, U2;
      if (mode === 'series') {
        Rt = R1 + R2; I = U / Rt; I1 = I2 = I; U1 = I * R1; U2 = I * R2;
      } else {
        Rt = R1 * R2 / (R1 + R2); U1 = U2 = U; I1 = U / R1; I2 = U / R2; I = I1 + I2;
      }
      return { mode: mode, U: U, R1: R1, R2: R2, Rt: Rt, I: I, I1: I1, I2: I2, U1: U1, U2: U2 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 316,
        ariaLabel: '欧姆定律在串联和并联电路中的应用：改变电源电压和两个电阻，观察总电阻、电流和电压',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '串联分压、并联分流', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.mode === 'series' ? '串联' : '并联', 14, 42, '#e0f2fe', '#0369a1', 11, 'left');
          tag(g, '电源 U = ' + m.U.toFixed(0) + ' V', w - 12, 42, '#dcfce7', '#166534', 10.5, 'right');
          tag(g, m.mode === 'series' ? 'R = R₁ + R₂，U = U₁ + U₂' : '1/R = 1/R₁ + 1/R₂，I = I₁ + I₂', 14, 64, '#fef3c7', '#b45309', 10, 'left');
          var L = 44, R = w - 38, topY = 100, botY = 248;
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, R, topY, R, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, R, botY, '#475569', 2.4);
          var sx = w * 0.26, cy = (topY + botY) / 2 + 2;
          var main = [[L, topY], [R, topY], [R, botY], [L, botY], [L, topY]];
          if (m.mode === 'series') {
            var x1 = w * 0.47, x2 = w * 0.72;
            flowDots(g, main, t, 24 + m.I * 160, 25, '#f59e0b', 2.3);
            drawSource(g, L, cy);
            drawSwitch(g, sx, topY, true);
            rr(g, x1 - 25, topY - 14, 50, 28, 6, '#ffffff', C.blue, 2.2);
            txt(g, 'R₁', x1, topY + 1, 11, C.blue, 'center', '800');
            rr(g, x2 - 25, topY - 14, 50, 28, 6, '#ffffff', C.blue, 2.2);
            txt(g, 'R₂', x2, topY + 1, 11, C.blue, 'center', '800');
            arr(g, x2 - 23, topY + 18, x2 + 23, topY - 18, C.orange, 1.7);
            halo(g, 'U₁=' + m.U1.toFixed(1) + 'V', x1, topY + 36, 10.5, C.blue, 'center', '800');
            halo(g, 'U₂=' + m.U2.toFixed(1) + 'V', x2, topY + 36, 10.5, C.orange, 'center', '800');
            halo(g, 'I=' + m.I.toFixed(2) + 'A', w * 0.39, cy, 10.5, C.sub, 'center', '800');
            halo(g, 'R₂ 变大：总电阻变大，电流变小，U₁ 变小、U₂ 变大', 14, 278, 10, C.sub, 'left', '800');
            txt(g, '串联电路中电阻大的分得电压多', 14, 298, 10, C.muted, 'left', '600');
          } else {
            var b1 = w * 0.54, b2 = Math.min(w * 0.78, R - 30);
            ln(g, b1, topY, b1, botY, '#475569', 2.4);
            ln(g, b2, topY, b2, botY, '#475569', 2.4);
            D.dot(g, b1, topY, 3.4, '#475569'); D.dot(g, b1, botY, 3.4, '#475569');
            D.dot(g, b2, topY, 3.4, '#475569'); D.dot(g, b2, botY, 3.4, '#475569');
            flowDots(g, main, t, 24, 30, '#94a3b8', 2);
            flowDots(g, [[b1, topY], [b1, botY]], t, 22 + m.I * 70, 24, '#f59e0b', 2.3);
            flowDots(g, [[b2, topY], [b2, botY]], t, 22 + m.I2 * 70, 24, '#f59e0b', 2.3);
            drawSource(g, L, cy);
            drawSwitch(g, sx, topY, true);
            rr(g, b1 - 23, cy - 14, 46, 28, 6, '#ffffff', C.blue, 2.2);
            txt(g, 'R₁', b1, cy + 1, 11, C.blue, 'center', '800');
            rr(g, b2 - 23, cy - 14, 46, 28, 6, '#ffffff', C.blue, 2.2);
            txt(g, 'R₂', b2, cy + 1, 11, C.blue, 'center', '800');
            arr(g, b2 - 21, cy + 18, b2 + 21, cy - 18, C.orange, 1.7);
            halo(g, 'I₁=' + m.I1.toFixed(2) + 'A', b1, topY - 15, 9.5, C.blue, 'center', '800');
            halo(g, 'I₂=' + m.I2.toFixed(2) + 'A', b2, topY - 15, 9.5, C.orange, 'center', '800');
            halo(g, 'U = ' + m.U.toFixed(0) + ' V', w * 0.33, cy, 10.5, C.sub, 'center', '800');
            halo(g, '各支路电压相等；R₂ 变大，该支路电流变小', 14, 278, 10, C.sub, 'left', '800');
            txt(g, '并联电路中电阻小的支路电流大', 14, 298, 10, C.muted, 'left', '600');
          }
          halo(g, '总电阻 R = ' + m.Rt.toFixed(1) + ' Ω　总电流 I = ' + m.I.toFixed(2) + ' A', 14, 236, 10, C.ink, 'left', '800');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '连接方式', value: 'series', options: [{ label: '串联', value: 'series' }, { label: '并联', value: 'parallel' }] },
        { type: 'range', id: 'supply', label: '电源电压 U', min: 3, max: 12, step: 1, value: 6, unit: ' V' },
        { type: 'range', id: 'r1', label: '电阻 R₁', min: 5, max: 30, step: 1, value: 10, unit: ' Ω' },
        { type: 'range', id: 'r2', label: '电阻 R₂（滑片）', min: 5, max: 30, step: 1, value: 20, unit: ' Ω' }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'series', supply: 6, r1: 10, r2: 20 }); api.refresh(); } }
      ],
      readouts: [
        { label: '总电阻 R', value: function (s, m) { return m.Rt.toFixed(1); }, unit: 'Ω' },
        { label: '总电流 I', value: function (s, m) { return m.I.toFixed(2); }, unit: 'A' },
        { label: '电流 I₁', value: function (s, m) { return m.I1.toFixed(2); }, unit: 'A' },
        { label: '电流 I₂', value: function (s, m) { return m.I2.toFixed(2); }, unit: 'A' },
        { label: '电压 U₁', value: function (s, m) { return m.U1.toFixed(1); }, unit: 'V' },
        { label: '电压 U₂', value: function (s, m) { return m.U2.toFixed(1); }, unit: 'V' }
      ],
      compute: calc,
      note: '串联：I = I₁ = I₂，U = U₁ + U₂，R = R₁ + R₂，电阻大的分压多；并联：U = U₁ = U₂，I = I₁ + I₂，1/R = 1/R₁ + 1/R₂，电阻小的分流多。'
    });
  };


  /* ============================================================
     ph18-l1 电能 电功：电能表与电费
     ============================================================ */
  DEMOS['ph18-l1'] = function (container, ctx) {
    function calc(s) {
      var P = Number(s.power) || 1000;
      var t = Number(s.hours) || 2;
      var price = Number(s.price) || 0.6;
      var E = P / 1000 * t;
      return { P: P, t: t, price: price, E: E, cost: E * price, revs: E * 600, reading: 1280.2 + E };
    }
    function appName(P) {
      if (P <= 70) return '电风扇';
      if (P <= 200) return '电视机';
      if (P <= 1300) return '电热水壶 / 电饭锅';
      return '电热水器 / 空调';
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 332,
        ariaLabel: '电能表转盘与读数：调节用电器功率和使用时间，观察电能、电费和转盘转速',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '电能表转起来，用了多少度电', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '功率 ' + m.P.toFixed(0) + ' W', 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '使用 ' + m.t.toFixed(1) + ' h', w - 12, 42, '#dcfce7', '#166534', 10.5, 'right');
          txt(g, '用电器：' + appName(m.P), 14, 66, 10.5, C.sub, 'left', '700');
          var bx = 14, by = 86, bw = w - 28, bh = 136;
          rr(g, bx, by, bw, bh, 12, '#ffffff', '#cbd5e1', 1.8);
          var winX = 28, winW = Math.min(132, w * 0.44), winY = 108, winH = 40;
          txt(g, '电能表读数', winX, winY - 9, 9, C.muted, 'left', '700');
          rr(g, winX, winY, winW, winH, 6, '#0f172a');
          txt(g, m.reading.toFixed(1), winX + winW / 2, winY + winH / 2 + 1, 21, '#fbbf24', 'center', '800');
          txt(g, 'kW·h', winX + winW + 8, winY + winH / 2, 9, C.muted, 'left', '700');
          var dcx = Math.max(winX + winW + 46, w * 0.74), dcy = 172, dr = 27;
          circ(g, dcx, dcy, dr, '#f8fafc', '#94a3b8', 2.2);
          for (var i = 0; i < 12; i++) {
            var a = i * Math.PI / 6;
            ln(g, dcx + Math.cos(a) * (dr - 5), dcy + Math.sin(a) * (dr - 5), dcx + Math.cos(a) * (dr - 1), dcy + Math.sin(a) * (dr - 1), '#cbd5e1', 1.2);
          }
          var ang = t * (m.P / 1000) * (600 / 3600) * Math.PI * 2;
          g.save(); g.translate(dcx, dcy); g.rotate(ang);
          ln(g, 0, 0, 0, -dr + 6, C.red, 2.5);
          ln(g, 0, 0, 0, dr - 14, '#94a3b8', 1.5);
          g.restore();
          D.dot(g, dcx, dcy, 3.5, '#334155');
          txt(g, '转盘', dcx, 138, 9, C.muted, 'center', '700');
          txt(g, '600 r/(kW·h)', dcx, 212, 8.5, C.muted, 'center', '700');
          tag(g, '消耗电能 E = P t = ' + m.E.toFixed(2) + ' kW·h', 14, 248, '#fef3c7', '#b45309', 11, 'left');
          tag(g, '电费 ≈ ' + m.cost.toFixed(2) + ' 元（' + m.price.toFixed(2) + ' 元/度）', 14, 272, '#ede9fe', '#6d28d9', 10.5, 'left');
          halo(g, '电能表转得越快，用电器功率越大', 14, 298, 10, C.sub, 'left', '800');
          txt(g, '1 kW·h = 1 度 = 3.6×10⁶ J', 14, 318, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'power', label: '用电器功率', min: 100, max: 2000, step: 50, value: 1000, unit: ' W' },
        { type: 'range', id: 'hours', label: '使用时间', min: 0.5, max: 8, step: 0.5, value: 2, unit: ' h' },
        { type: 'range', id: 'price', label: '电价（估算）', min: 0.3, max: 1.2, step: 0.1, value: 0.6, unit: ' 元/度' }
      ],
      actions: [
        { id: 'fan', label: '电风扇 60 W', run: function (api) { api.setMany({ power: 60 }); api.refresh(); } },
        { id: 'tv', label: '电视机 120 W', run: function (api) { api.setMany({ power: 120 }); api.refresh(); } },
        { id: 'kettle', label: '电热水壶 1500 W', run: function (api) { api.setMany({ power: 1500 }); api.refresh(); } },
        { id: 'heater', label: '电热水器 2000 W', run: function (api) { api.setMany({ power: 2000 }); api.refresh(); } },
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ power: 1000, hours: 2, price: 0.6 }); api.refresh(); } }
      ],
      readouts: [
        { label: '用电器功率', value: function (s, m) { return m.P.toFixed(0); }, unit: 'W' },
        { label: '使用时间', value: function (s, m) { return m.t.toFixed(1); }, unit: 'h' },
        { label: '消耗电能', value: function (s, m) { return m.E.toFixed(2); }, unit: 'kW·h' },
        { label: '电费', value: function (s, m) { return m.cost.toFixed(2); }, unit: '元' },
        { label: '转盘转数', value: function (s, m) { return m.revs.toFixed(0); }, unit: '转' }
      ],
      compute: calc,
      note: '消耗的电能 W = P t；1 kW·h = 1 度 = 3.6×10⁶ J。电能表转得越快，说明用电器功率越大；电费 = 电能（度）× 电价。演示中电能表参数取 600 r/(kW·h)。'
    });
  };

  /* ============================================================
     ph18-l2 电功率：额定功率与实际功率
     ============================================================ */
  DEMOS['ph18-l2'] = function (container, ctx) {
    function calc(s) {
      var U = Number(s.voltage);
      if (isNaN(U)) U = 2.5;
      U = clamp(U, 1, 2.8);
      var R = 5.87 + 0.49 * U * U;
      var I = U / R;
      var P = U * I;
      var state;
      if (U > 2.6) state = '高于额定电压：可能损坏灯泡';
      else if (U >= 2.4) state = '正常发光（额定电压附近）';
      else if (U >= 1.8) state = '低于额定电压：偏暗';
      else state = '电压偏低：很暗';
      return { U: U, R: R, I: I, P: P, state: state, glow: clamp(U / 2.5, 0.05, 1.2) };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320,
        ariaLabel: '电功率：改变灯泡两端电压，观察实际电流、实际功率和亮度的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '灯泡的实际功率', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '额定：2.5 V　0.7 W', 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, 'U = ' + m.U.toFixed(2) + ' V', w - 12, 42, '#dcfce7', '#166534', 10.5, 'right');
          var stateBg = m.U > 2.6 ? '#fee2e2' : (m.U >= 2.4 ? '#dcfce7' : '#f1f5f9');
          var stateFg = m.U > 2.6 ? '#b91c1c' : (m.U >= 2.4 ? '#166534' : '#475569');
          tag(g, '状态：' + m.state, 14, 64, stateBg, stateFg, 10.5, 'left');
          var L = 44, R = w - 38, topY = 96, botY = 248;
          ln(g, L, topY, R, topY, '#475569', 2.4);
          ln(g, R, topY, R, botY, '#475569', 2.4);
          ln(g, L, topY, L, botY, '#475569', 2.4);
          ln(g, L, botY, R, botY, '#475569', 2.4);
          var sx = w * 0.27, cx = w * 0.54, vy = 174;
          ln(g, cx - 31, topY, cx - 31, vy, C.purple, 1.8);
          ln(g, cx + 31, topY, cx + 31, vy, C.purple, 1.8);
          ln(g, cx - 31, vy, cx - 19, vy, C.purple, 1.8);
          ln(g, cx + 31, vy, cx + 19, vy, C.purple, 1.8);
          D.dot(g, cx - 31, topY, 3, C.purple);
          D.dot(g, cx + 31, topY, 3, C.purple);
          var loop = [[L, topY], [R, topY], [R, botY], [L, botY], [L, topY]];
          flowDots(g, loop, t, 18 + m.I * 160, 24, '#f59e0b', 2.2);
          drawSource(g, L, (topY + botY) / 2 + 2);
          drawSwitch(g, sx, topY, true);
          drawBulb(g, cx, topY, 19, m.glow);
          txt(g, 'L', cx, topY - 28, 10.5, C.muted, 'center', '800');
          drawMeter(g, R, (topY + botY) / 2 + 2, 18, 'A', C.green);
          circ(g, cx, vy, 19, '#ffffff', C.purple, 2.2);
          txt(g, 'V', cx, vy + 1, 14, C.purple, 'center', '800');
          halo(g, 'P = U I = ' + m.U.toFixed(2) + ' V × ' + m.I.toFixed(3) + ' A = ' + m.P.toFixed(2) + ' W', 14, 274, 10, C.ink, 'left', '800');
          var tip = m.U > 2.6 ? '电压偏高：实际功率变大，可能损坏灯泡' : (m.U >= 2.4 ? '在额定电压下：实际功率等于额定功率' : '电压偏低：实际功率变小，灯变暗');
          txt(g, tip, 14, 297, 10, m.U > 2.6 ? C.red : C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'voltage', label: '灯泡两端电压', min: 1, max: 2.8, step: 0.1, value: 2.5, unit: ' V' }
      ],
      actions: [
        { id: 'rated', label: '调到额定 2.5 V', primary: true, run: function (api) { api.setMany({ voltage: 2.5 }); api.refresh(); } },
        { id: 'low', label: '偏低 1.5 V', run: function (api) { api.setMany({ voltage: 1.5 }); api.refresh(); } },
        { id: 'high', label: '偏高 2.8 V', run: function (api) { api.setMany({ voltage: 2.8 }); api.refresh(); } }
      ],
      readouts: [
        { label: '实际电压 U', value: function (s, m) { return m.U.toFixed(2); }, unit: 'V' },
        { label: '实际电流 I', value: function (s, m) { return m.I.toFixed(3); }, unit: 'A' },
        { label: '实际功率 P = UI', value: function (s, m) { return m.P.toFixed(2); }, unit: 'W' },
        { label: '额定功率', value: '0.70', unit: 'W' },
        { label: '灯泡状态', value: function (s, m) { return m.state; } }
      ],
      compute: calc,
      note: 'P = UI。额定功率只有一个，实际功率随实际电压变化：电压偏低，实际功率小、灯变暗；电压偏高，实际功率大、灯更亮，长时间可能损坏。灯丝电阻会随温度变化，这里用灯丝模型计算。'
    });
  };


  /* ============================================================
     ph18-l3 跨学科实践：为家庭节约用电提建议
     ============================================================ */
  DEMOS['ph18-l3'] = function (container, ctx) {
    var APPS = [
      { id: 'light', name: '照明灯', w: 8, color: '#f59e0b', base: 4 },
      { id: 'tv', name: '电视机', w: 120, color: '#2563EB', base: 3 },
      { id: 'fridge', name: '电冰箱', w: 100, color: '#0891B2', base: 24 },
      { id: 'ac', name: '空调', w: 1200, color: '#7C3AED', base: 3 },
      { id: 'heater', name: '电热水器', w: 2000, color: '#DC2626', base: 1 }
    ];
    var PRICE = 0.6;
    function calc(s) {
      var items = APPS.map(function (a) {
        var h = Number(s[a.id]);
        if (isNaN(h)) h = 0;
        return { id: a.id, name: a.name, w: a.w, color: a.color, hours: h, energy: a.w / 1000 * h * 30 };
      });
      var total = 0, top = items[0];
      items.forEach(function (it) { total += it.energy; if (it.energy > top.energy) top = it; });
      var baseTotal = 0;
      APPS.forEach(function (a) { baseTotal += a.w / 1000 * a.base * 30; });
      return { items: items, total: total, cost: total * PRICE, top: top, saved: baseTotal - total, baseTotal: baseTotal };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 316,
        ariaLabel: '家庭用电调查：调节各电器每天使用时间，比较每月电能和电费，找出最耗电的电器',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '家庭用电调查：谁最耗电', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '每月总电能 ' + m.total.toFixed(1) + ' kW·h', 14, 42, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '电费约 ' + m.cost.toFixed(1) + ' 元 · 最耗电：' + m.top.name, 14, 64, '#ede9fe', '#6d28d9', 10.5, 'left');
          var x0 = 86, barMax = w - 152, rows = [100, 136, 172, 208, 244];
          for (var i = 0; i < m.items.length; i++) {
            var it = m.items[i], yy = rows[i];
            var isTop = it.id === m.top.id && it.energy > 0;
            txt(g, it.name + ' ' + it.w + 'W', 14, yy, 9.5, isTop ? it.color : C.sub, 'left', isTop ? '800' : '700');
            rr(g, x0, yy - 8, barMax, 16, 8, '#eef2f7');
            var bw2 = m.top.energy > 0 ? barMax * it.energy / Math.max(m.top.energy, 0.001) : 0;
            if (bw2 > 1) {
              rr(g, x0, yy - 8, Math.max(4, bw2), 16, 8, it.color);
              if (isTop) {
                g.save();
                g.globalAlpha = 0.55 + 0.35 * Math.sin(t * 3);
                rr(g, x0 - 2, yy - 10, Math.max(4, bw2) + 4, 20, 10, null, it.color, 1.6);
                g.restore();
              }
            }
            txt(g, it.energy.toFixed(1) + ' 度', w - 12, yy, 9.5, isTop ? it.color : C.sub, 'right', '800');
          }
          halo(g, '每月电能 = 功率(kW) × 每天小时数 × 30', 14, 274, 10, C.sub, 'left', '800');
          txt(g, '换 LED 灯、减少待机、空调不低于 26 ℃ 都省电', 14, 295, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'light', label: '照明灯 8 W：每天', min: 0, max: 12, step: 0.5, value: 4, unit: ' h' },
        { type: 'range', id: 'tv', label: '电视机 120 W：每天', min: 0, max: 12, step: 0.5, value: 3, unit: ' h' },
        { type: 'range', id: 'fridge', label: '电冰箱 100 W（平均）：每天', min: 0, max: 24, step: 0.5, value: 24, unit: ' h' },
        { type: 'range', id: 'ac', label: '空调 1200 W：每天', min: 0, max: 12, step: 0.5, value: 3, unit: ' h' },
        { type: 'range', id: 'heater', label: '电热水器 2000 W：每天', min: 0, max: 6, step: 0.5, value: 1, unit: ' h' }
      ],
      actions: [
        { id: 'save', label: '试试节能习惯', primary: true, run: function (api) { api.setMany({ light: 3, tv: 2, fridge: 24, ac: 2, heater: 0.5 }); api.refresh(); } },
        { id: 'reset', label: '恢复日常方案', run: function (api) { api.setMany({ light: 4, tv: 3, fridge: 24, ac: 3, heater: 1 }); api.refresh(); } }
      ],
      readouts: [
        { label: '每月总电能', value: function (s, m) { return m.total.toFixed(1); }, unit: 'kW·h' },
        { label: '每月电费（估算）', value: function (s, m) { return m.cost.toFixed(1); }, unit: '元' },
        { label: '最耗电的电器', value: function (s, m) { return m.top.name; } },
        { label: '它每月耗电', value: function (s, m) { return m.top.energy.toFixed(1); }, unit: 'kW·h' },
        { label: '与日常方案相比', value: function (s, m) { if (m.saved > 0.05) return '少用 ' + m.saved.toFixed(1) + ' 度/月'; if (m.saved < -0.05) return '多用 ' + Math.abs(m.saved).toFixed(1) + ' 度/月'; return '与日常方案相同'; } },
        { label: '电价（估算）', value: '0.60', unit: '元/度' }
      ],
      compute: calc,
      note: '每月电能 = 功率(kW) × 每天使用时间(h) × 30；电费 = 电能（度）× 电价。调查家庭用电时，待机时间也要记；换 LED 灯、减少待机、空调温度不低于 26 ℃、冰箱少开门，都是实用的节电办法。节约用电也要注意安全。'
    });
  };

  /* ============================================================
     ph18-l4 焦耳定律：电热的利用与防止
     ============================================================ */
  DEMOS['ph18-l4'] = function (container, ctx) {
    function calc(s) {
      var I = Number(s.current); if (isNaN(I)) I = 2;
      var R = Number(s.resistance); if (isNaN(R)) R = 4;
      var T = Number(s.time); if (isNaN(T)) T = 60;
      var motor = s.device === 'motor';
      var Q = I * I * R * T;
      var W = motor ? 24 * I * T : Q;
      var mech = Math.max(0, W - Q);
      var temp = 20 + Q / 30;
      return { I: I, R: R, T: T, motor: motor, Q: Q, W: W, mech: mech, temp: temp, ratio: W > 0 ? Q / W : 1 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 322,
        ariaLabel: '焦耳定律：调节电流、电阻、通电时间，比较电热器和电动机的电能转化与发热',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '焦耳定律：电流产生的热量', 14, 18, 14, C.ink, 'left', '800');
          tag(g, 'Q = I² R t', 14, 42, '#fef3c7', '#b45309', 11, 'left');
          tag(g, m.motor ? '电动机（接 24 V）' : '电热器（纯电阻）', w - 12, 42, m.motor ? '#e0f2fe' : '#fee2e2', m.motor ? '#0369a1' : '#b91c1c', 10, 'right');
          txt(g, 'I = ' + m.I.toFixed(1) + ' A　R = ' + m.R.toFixed(1) + ' Ω　t = ' + m.T.toFixed(0) + ' s', 14, 64, 10, C.sub, 'left', '700');
          var boxX = w * 0.14, boxW = Math.min(w * 0.50, 220), boxY = 88, boxH = 64;
          var cxD = boxX + boxW / 2;
          var tempFrac = clamp((m.temp - 20) / 100, 0, 1);
          /* 器件 */
          rr(g, boxX, boxY, boxW, boxH, 10, '#ffffff', '#cbd5e1', 1.8);
          txt(g, m.motor ? '电动机' : '电热器', cxD, boxY + 14, 10.5, C.sub, 'center', '800');
          if (m.motor) {
            circ(g, cxD, boxY + 42, 13, '#eff6ff', C.blue, 2);
            txt(g, 'M', cxD, boxY + 43, 13, C.blue, 'center', '800');
            g.save();
            g.strokeStyle = C.blue; g.lineWidth = 1.8; g.setLineDash([4, 4]);
            g.beginPath(); g.arc(cxD, boxY + 42, 18, t * 2, t * 2 + Math.PI * 1.3); g.stroke();
            g.restore();
          } else {
            drawZigzag(g, boxX + 18, boxX + boxW - 18, boxY + 43, 9, 5, tempFrac > 0.15 ? C.red : C.orange, 2.6);
          }
          if (tempFrac > 0.05) {
            g.save();
            g.strokeStyle = hexA('#f97316', 0.2 + 0.55 * tempFrac);
            g.lineWidth = 2; g.lineCap = 'round';
            for (var k = -1; k <= 1; k++) {
              g.beginPath();
              for (var yy = 0; yy <= 12; yy += 2) {
                var wx = cxD + k * 16 + Math.sin(yy * 0.7 + t * 5 + k) * 3;
                if (yy === 0) g.moveTo(wx, boxY - 4); else g.lineTo(wx, boxY - 4 - yy);
              }
              g.stroke();
            }
            g.restore();
          }
          /* 温度计 */
          var tx = w - 44, tTop = 84, tH = 82;
          drawThermo(g, tx, tTop, tH, clamp((m.temp - 20) / 100, 0, 1), C.red);
          txt(g, m.temp.toFixed(0) + ' ℃', tx, tTop + tH + 8, 10, C.red, 'center', '800');
          /* 能量条 */
          halo(g, '电能 W = ' + m.W.toFixed(0) + ' J', 14, 194, 10.5, C.ink, 'left', '800');
          halo(g, '热量 Q = ' + m.Q.toFixed(0) + ' J', w - 12, 194, 10.5, C.red, 'right', '800');
          var barX0 = 36, barW = w - 72, barY = 206, barH = 26;
          rr(g, barX0, barY, barW, barH, 12, '#eef2f7');
          if (m.motor) {
            var mechW = barW * m.mech / m.W, heatW = barW * m.Q / m.W;
            if (mechW > 1) rr(g, barX0, barY, Math.max(4, mechW), barH, 8, C.blue);
            if (heatW > 1) rr(g, barX0 + mechW, barY, Math.max(4, heatW), barH, 8, C.red);
            if (mechW > 48) txt(g, '机械能', barX0 + mechW / 2, barY + barH / 2, 9.5, '#ffffff', 'center', '800');
            if (heatW > 42) txt(g, '内能', barX0 + mechW + heatW / 2, barY + barH / 2, 9.5, '#ffffff', 'center', '800');
            halo(g, '机械能 ' + m.mech.toFixed(0) + ' J　内能 ' + m.Q.toFixed(0) + ' J', 14, 250, 10, C.sub, 'left', '800');
          } else {
            rr(g, barX0, barY, barW, barH, 12, C.red);
            txt(g, '全部是内能 Q = W', barX0 + barW / 2, barY + barH / 2, 9.5, '#ffffff', 'center', '800');
            halo(g, '全部电能转化为内能，W = Q', 14, 250, 10, C.sub, 'left', '800');
          }
          halo(g, m.motor ? '电动机：W > Q，大部分电能转化为机械能' : '电热器是纯电阻用电器：W = Q', 14, 280, 10, C.sub, 'left', '800');
          txt(g, m.motor ? '线圈发热只能用 Q = I²Rt 计算' : '电流产生的热量 Q = I² R t', 14, 301, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'current', label: '电流 I', min: 0.5, max: 2.0, step: 0.1, value: 2.0, unit: ' A' },
        { type: 'range', id: 'resistance', label: '电阻 R', min: 1, max: 5, step: 0.5, value: 4, unit: ' Ω' },
        { type: 'range', id: 'time', label: '通电时间 t', min: 20, max: 120, step: 10, value: 60, unit: ' s' },
        { type: 'buttons', id: 'device', label: '用电器类型', value: 'heater', options: [{ label: '电热器', value: 'heater' }, { label: '电动机', value: 'motor' }] }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ current: 2.0, resistance: 4, time: 60, device: 'heater' }); api.refresh(); } }
      ],
      readouts: [
        { label: '热量 Q = I²Rt', value: function (s, m) { return m.Q.toFixed(0); }, unit: 'J' },
        { label: '电功 W', value: function (s, m) { return m.W.toFixed(0); }, unit: 'J' },
        { label: '机械能', value: function (s, m) { return m.motor ? m.mech.toFixed(0) : '—'; }, unit: 'J' },
        { label: '导体温度（示意）', value: function (s, m) { return m.temp.toFixed(0); }, unit: '℃' },
        { label: '电能转化', value: function (s, m) { return m.motor ? '大部分转化为机械能，部分为内能' : '全部转化为内能'; } }
      ],
      compute: calc,
      note: '焦耳定律 Q = I²Rt：电流通过导体产生的热量与电流的平方、电阻和通电时间成正比。电热器是纯电阻用电器，W = Q；电动机是非纯电阻用电器，W > Q，线圈发热只能用 Q = I²Rt 计算。演示中电动机接 24 V 电源，W = 24 V × I × t。'
    });
  };

})();