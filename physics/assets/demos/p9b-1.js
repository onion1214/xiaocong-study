/* 物理九全 第19-20章 知识点动画（生活用电 / 电与磁）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', ink: '#0f172a', sub: '#334155', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff' };
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function bg(g, w, h) { g.fillStyle = C.bg; g.fillRect(0, 0, w, h); }
  function txt(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = color || C.sub; g.textAlign = align || 'left'; g.textBaseline = 'middle';
    g.fillText(String(str), x, y);
  }
  function halo(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '800') + ' ' + (size || 12) + 'px ' + FONT;
    g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.94)'; g.strokeText(String(str), x, y);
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
  function tag(g, str, x, y, bgc, fg, size, anchor) {
    size = size || 11; g.font = '700 ' + size + 'px ' + FONT;
    var tw = g.measureText(str).width, pw = tw + 14, ph = size + 9;
    var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x);
    rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe');
    txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700');
    return pw;
  }
  function dotsAlong(g, pts, t, fracs, color, radius, phase) {
    var lens = [], total = 0, i;
    for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
    for (var k = 0; k < fracs; k++) {
      var f = ((t * 0.55 + k / fracs + (phase || 0)) % 1 + 1) % 1; var target = f * total, acc = 0, j;
      for (j = 0; j < lens.length; j++) {
        if (acc + lens[j] >= target) { var r = (target - acc) / (lens[j] || 1); var x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * r; var y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * r; circ(g, x, y, radius, color); break; }
        acc += lens[j];
      }
    }
  }

  /* ============================================================
     ph19-l1 触电是怎样发生的
     ============================================================ */
  DEMOS['ph19-l1'] = function (container, ctx) {
    function calc(s) {
      var mode = s.mode || 'single';
      var power = s.power !== false;
      var R = clamp(Number(s.R) || 10000, 2000, 20000);
      var Reff = mode === 'wet' ? Math.max(300, R / 10) : R;
      var I = power ? 220 / Reff : 0;
      var mA = I * 1000;
      var path = mode === 'double' ? '火线 → 人体 → 零线' : '火线 → 人体 → 大地';
      var level, short;
      if (!power) { level = '已断电，没有电流通过人体'; short = '已断电，I = 0 mA'; }
      else if (mA < 10) { level = '有麻感，危险较小'; short = 'I = ' + mA.toFixed(1) + ' mA · 有麻感'; }
      else if (mA < 30) { level = '肌肉难以摆脱，很危险'; short = 'I = ' + mA.toFixed(1) + ' mA · 难以摆脱'; }
      else { level = '严重伤害心脏，可能危及生命'; short = 'I = ' + mA.toFixed(1) + ' mA · 危及生命'; }
      return { mode: mode, power: power, R: R, Reff: Reff, I: I, mA: mA, path: path, level: level, short: short };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '切换单线触电、双线触电和湿手接触，观察电流路径和通过人体的电流；断开电源后电流为零',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var hx = Math.max(122, w * 0.62), yL = 58, yN = 84, groundY = 238, sw = 64;
          bg(g, w, h);
          txt(g, '触电是怎样发生的', 14, 20, 14, C.ink, 'left', '800');
          tag(g, m.mode === 'double' ? '双线触电' : (m.mode === 'wet' ? '湿手碰火线' : '单线触电'), w - 12, 20, m.mode === 'wet' ? '#dbeafe' : '#fee2e2', m.mode === 'wet' ? '#1d4ed8' : '#b91c1c', 10.5, 'right');
          tag(g, '安全电压一般不高于 36 V', 14, 41, '#ecfdf5', '#047857', 10, 'left');
          ln(g, 28, yL, sw - 10, yL, C.red, 3);
          ln(g, sw + 10, yL, w - 20, yL, m.power ? C.red : '#fca5a5', m.power ? 3 : 2.5);
          ln(g, 28, yN, w - 20, yN, C.blue, 3);
          circ(g, sw - 10, yL, 3.5, '#fff', C.red, 2); circ(g, sw + 10, yL, 3.5, '#fff', C.red, 2);
          ln(g, sw - 10, yL, sw + 10, m.power ? yL : yL - 15, C.ink, 3);
          txt(g, '开关', sw, yL + 18, 9.5, C.muted, 'center', '600');
          txt(g, '火线 L 220 V', w - 16, yL - 14, 10, C.red, 'right', '700');
          txt(g, '零线 N', w - 16, yN + 14, 10, C.blue, 'right', '700');
          ln(g, 36, groundY, w - 18, groundY, '#64748b', 2.5);
          for (var gi = 0; gi < 6; gi++) ln(g, 60 + gi * 22, groundY + 4, 52 + gi * 22, groundY + 15, '#94a3b8', 1.5);
          txt(g, '大地', 14, 258, 10, C.muted, 'left', '600');
          circ(g, hx, 132, 15, '#fde68a', '#b45309', 2);
          ln(g, hx, 147, hx, 190, C.ink, 4);
          ln(g, hx, 190, hx - 13, 231, C.ink, 4); ln(g, hx, 190, hx + 13, 231, C.ink, 4);
          ln(g, hx - 8, 150, hx - 30, yL, C.ink, 3);
          if (m.mode === 'double') ln(g, hx + 8, 150, hx + 30, yN, C.ink, 3); else ln(g, hx + 8, 150, hx + 20, 176, C.ink, 3);
          circ(g, hx - 30, yL, 4.5, C.orange); if (m.mode === 'double') circ(g, hx + 30, yN, 4.5, C.orange);
          if (m.mode === 'wet') {
            for (var di = 0; di < 3; di++) { circ(g, hx - 42 + di * 7, yL + 12 + di * 4, 2.4, '#38bdf8'); circ(g, hx + 8 + di * 6, 108 - di * 3, 2.2, '#38bdf8'); }
            tag(g, '湿手：电阻变小', w - 12, 41, '#dbeafe', '#1d4ed8', 9.5, 'right');
          }
          var pathPts = m.mode === 'double' ? [[hx - 30, yL], [hx - 8, 150], [hx, 180], [hx + 8, 150], [hx + 30, yN]] : [[hx - 30, yL], [hx - 8, 150], [hx, 188], [hx - 8, 230], [hx - 13, groundY]];
          if (m.power) {
            g.save(); g.strokeStyle = 'rgba(245,158,11,0.35)'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath();
            for (var pi = 0; pi < pathPts.length; pi++) { if (pi === 0) g.moveTo(pathPts[pi][0], pathPts[pi][1]); else g.lineTo(pathPts[pi][0], pathPts[pi][1]); }
            g.stroke(); g.restore();
            dotsAlong(g, pathPts, t, 3, '#f59e0b', 3.6, 0);
          }
          var dangerColor = !m.power ? C.green : (m.mA < 10 ? C.orange : C.red);
          tag(g, m.short, w / 2, 274, !m.power ? '#ecfdf5' : '#fff7ed', dangerColor, 10.5, 'center');
          if (!m.power) tag(g, '已断开电源', hx, 96, '#dcfce7', '#047857', 10, 'center');
          txt(g, '电流路径：' + (m.power ? m.path : '已断开'), 14, 293, 9.5, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '触电情景', value: 'single', options: [{ label: '单线触电', value: 'single' }, { label: '双线触电', value: 'double' }, { label: '湿手碰火线', value: 'wet' }] },
        { type: 'range', id: 'R', label: '干手时人体电阻', min: 2000, max: 20000, step: 1000, value: 10000, unit: ' Ω' }
      ],
      actions: [
        { id: 'off', label: '断开电源', run: function (api) { api.state.power = false; api.refresh(); } },
        { id: 'on', label: '合上电源', run: function (api) { api.state.power = true; api.refresh(); } }
      ],
      initial: { power: true },
      readouts: [
        { label: '电流路径', value: function (s, m) { return m.power ? m.path : '已断电，无电流'; } },
        { label: '人体电阻', value: function (s, m) { return m.Reff.toFixed(0); }, unit: 'Ω' },
        { label: '通过人体电流', value: function (s, m) { return m.mA.toFixed(1); }, unit: 'mA' },
        { label: '危险提示', value: function (s, m) { return m.level; } }
      ],
      compute: calc,
      note: '安全电压一般不高于 36 V，家庭电路 220 V 远高于它；湿手、出汗使人体电阻变小，通过人体的电流会大很多。发现有人触电，先切断电源，不能直接用手去拉。'
    });
  };

  /* ============================================================
     ph19-l2 走进家庭电路：开关接火线还是零线
     ============================================================ */
  DEMOS['ph19-l2'] = function (container, ctx) {
    function calc(s) {
      var pos = s.switchPos || 'live';
      var on = s.switchOn !== 'off';
      var probe = s.probe || 'none';
      var lampLive = on || pos === 'neutral';
      var glow = probe === 'lamp' ? lampLive : (probe === 'live' ? true : false);
      var probeText = probe === 'none' ? '未使用' : (glow ? '氖管发光' : '氖管不发光');
      var safety = on ? '灯亮：电流经过开关和灯泡' : (pos === 'neutral' ? '危险：开关断开，灯座仍带电' : '安全：开关断开，灯座不带电');
      return { pos: pos, on: on, probe: probe, lampLive: lampLive, glow: glow, probeText: probeText, safety: safety };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '切换开关接在火线或零线上，闭合或断开开关，用试电笔测量不同位置，比较灯泡和灯座是否带电',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var pos = m.pos, on = m.on;
          var lampX = Math.min(w - 100, Math.max(140, w * 0.52));
          var boxX = w - 76, boxY = 196, socketX = w - 46;
          var retX = lampX + 24, retY = 154;
          bg(g, w, h);
          txt(g, '走进家庭电路', 14, 19, 14, C.ink, 'left', '800');
          tag(g, pos === 'live' ? '开关接火线' : '开关接零线', w - 12, 19, pos === 'live' ? '#ecfdf5' : '#fef2f2', pos === 'live' ? '#047857' : '#b91c1c', 10.5, 'right');
          tag(g, on ? '开关闭合' : '开关断开', 14, 40, on ? '#e0f2fe' : '#f1f5f9', on ? '#0369a1' : '#475569', 10, 'left');
          rr(g, 16, 52, 150, 38, 8, '#eef2ff', '#a5b4fc', 1.5);
          txt(g, '电能表', 28, 64, 10.5, C.ink, 'left', '800'); txt(g, 'kW·h', 28, 78, 9, C.muted, 'left', '600');
          ln(g, 96, 60, 96, 84, '#c7d2fe', 1.5);
          txt(g, '总开关', 106, 64, 10.5, C.ink, 'left', '800'); txt(g, '闭合', 106, 78, 9, C.green, 'left', '700');
          ln(g, 56, 90, 56, 292, C.red, 3);
          ln(g, 84, 90, 84, 292, C.blue, 3);
          txt(g, 'L', 46, 104, 10, C.red, 'right', '800'); txt(g, 'N', 94, 104, 10, C.blue, 'left', '800');
          txt(g, '火线 L 220 V', w - 16, 100, 9.5, C.red, 'right', '700');
          txt(g, '零线 N', w - 16, 116, 9.5, C.blue, 'right', '700');
          /* 灯支路 */
          var yb = 128;
          if (pos === 'live') {
            ln(g, 56, yb, 86, yb, C.red, 2.5);
            ln(g, 86, yb, 106, on ? yb : yb - 14, C.ink, 2.5);
            circ(g, 86, yb, 3.2, '#fff', C.red, 1.8); circ(g, 106, yb, 3.2, '#fff', C.red, 1.8);
            txt(g, '开关', 96, yb - 17, 9.5, C.muted, 'center', '600');
            ln(g, 106, yb, lampX - 15, yb, C.red, 2.5);
          } else {
            ln(g, 56, yb, lampX - 15, yb, C.red, 2.5);
          }
          circ(g, lampX, yb, 15, on ? '#fde68a' : '#e2e8f0', on ? '#d97706' : '#94a3b8', 2.5);
          txt(g, '灯', lampX, yb, 10, on ? '#92400e' : '#64748b', 'center', '800');
          if (on) { for (var ri = 0; ri < 8; ri++) { var a = ri * Math.PI / 4 + t * 0.8; ln(g, lampX + Math.cos(a) * 19, yb + Math.sin(a) * 19, lampX + Math.cos(a) * (24 + Math.sin(t * 5) * 1.5), yb + Math.sin(a) * (24 + Math.sin(t * 5) * 1.5), '#f59e0b', 1.8); } }
          ln(g, lampX + 15, yb, retX, yb, on ? C.red : '#cbd5e1', 2.5);
          ln(g, retX, yb, retX, retY, on ? C.red : '#cbd5e1', 2.5);
          if (pos === 'neutral') {
            ln(g, 84, retY, 96, retY, C.blue, 2.5);
            ln(g, 96, retY, 116, on ? retY : retY - 13, C.ink, 2.5);
            circ(g, 96, retY, 3.2, '#fff', C.blue, 1.8); circ(g, 116, retY, 3.2, '#fff', C.blue, 1.8);
            txt(g, '开关', 106, retY + 16, 9.5, C.muted, 'center', '600');
            ln(g, 116, retY, retX, retY, C.blue, 2.5);
          } else {
            ln(g, 84, retY, retX, retY, C.blue, 2.5);
          }
          if (on) dotsAlong(g, [[56, yb], [lampX, yb], [retX, yb], [retX, retY], [84, retY]], t, 3, '#f59e0b', 3.2, 0);
          /* 三孔插座支路 */
          rr(g, boxX, boxY, 60, 52, 8, '#ffffff', '#94a3b8', 1.8);
          tag(g, '三孔插座', socketX, 185, '#e0f2fe', '#0369a1', 9.5, 'center');
          circ(g, socketX, 208, 4, '#d1fae5', C.green, 1.5); txt(g, '地', socketX + 8, 203, 8.5, C.green, 'left', '700');
          circ(g, socketX - 10, 228, 4, '#dbeafe', C.blue, 1.5); txt(g, '零', socketX - 20, 228, 8.5, C.blue, 'right', '700');
          circ(g, socketX + 10, 228, 4, '#fee2e2', C.red, 1.5); txt(g, '火', socketX + 20, 228, 8.5, C.red, 'left', '700');
          ln(g, 56, 216, boxX, 216, C.red, 2.2);
          ln(g, 84, 240, boxX, 240, C.blue, 2.2);
          ln(g, socketX, 248, socketX, 266, C.green, 2.2);
          ln(g, socketX - 16, 266, socketX + 16, 266, C.green, 2.5);
          ln(g, socketX - 10, 271, socketX + 10, 271, C.green, 2.2); ln(g, socketX - 5, 276, socketX + 5, 276, C.green, 2);
          txt(g, '地线', socketX + 20, 266, 9, C.green, 'left', '700');
          /* 试电笔 */
          if (m.probe !== 'none') {
            var px, py;
            if (m.probe === 'live') { px = 56; py = 176; } else if (m.probe === 'neutral') { px = 84; py = 176; } else { px = lampX - 17; py = yb; }
            var ex = px + 42, ey = py - 28;
            if (m.glow) { g.save(); g.globalAlpha = 0.35 + 0.15 * Math.sin(t * 6); circ(g, px, py, 13, '#fde047'); g.restore(); circ(g, px, py, 7, '#fef08a', '#eab308', 1.5); }
            ln(g, px, py, ex, ey, '#334155', 6); ln(g, px, py, px + 12, py - 8, '#f59e0b', 3);
            txt(g, '试电笔', ex + 6, ey + 15, 9, C.sub, 'left', '700');
          }
          tag(g, m.safety, w / 2, 304, on ? '#e0f2fe' : (pos === 'neutral' ? '#fee2e2' : '#dcfce7'), on ? '#0369a1' : (pos === 'neutral' ? '#b91c1c' : '#047857'), 10.5, 'center');
        }
      },
      controls: [
        { type: 'buttons', id: 'switchPos', label: '开关接在哪根线上', value: 'live', options: [{ label: '火线', value: 'live' }, { label: '零线', value: 'neutral' }] },
        { type: 'buttons', id: 'switchOn', label: '开关状态', value: 'on', options: [{ label: '断开', value: 'off' }, { label: '闭合', value: 'on' }] },
        { type: 'select', id: 'probe', label: '试电笔接触位置', value: 'none', options: [{ label: '不测', value: 'none' }, { label: '火线', value: 'live' }, { label: '零线', value: 'neutral' }, { label: '灯座', value: 'lamp' }] }
      ],
      readouts: [
        { label: '开关接法', value: function (s, m) { return m.pos === 'live' ? '接在火线上' : '接在零线上'; } },
        { label: '灯泡', value: function (s, m) { return m.on ? '亮' : '不亮'; } },
        { label: '灯座是否带电', value: function (s, m) { return m.lampLive ? '带电' : '不带电'; } },
        { label: '试电笔', value: function (s, m) { return m.probeText; } }
      ],
      compute: calc,
      note: '控制电灯的开关必须接在火线上，断开开关后灯座才不带电；开关接在零线上时，灯不亮但灯座仍可能带电。三孔插座按“左零右火上接地”连接，金属外壳要接地。'
    });
  };

  /* ============================================================
     ph19-l3 为一个房间设计电路
     ============================================================ */
  DEMOS['ph19-l3'] = function (container, ctx) {
    var APPLIANCES = [
      { id: 'led', name: 'LED灯', w: 40, ok: ['light'] },
      { id: 'desk', name: '台灯', w: 10, ok: ['socket'] },
      { id: 'pc', name: '电脑', w: 200, ok: ['socket'] },
      { id: 'kettle', name: '电热水壶', w: 1800, ok: ['socket'] },
      { id: 'ac', name: '空调', w: 1500, ok: ['ac'] },
      { id: 'heater', name: '电暖器', w: 2000, ok: ['ac'] }
    ];
    var DEF = {}; APPLIANCES.forEach(function (a) { DEF[a.id] = a; });
    var BR = {
      light: { name: '照明', cap: 10, wire: '1.5 mm² 铜线 · 10 A 空气开关', color: C.orange, bg: '#fff7ed' },
      socket: { name: '普通插座', cap: 16, wire: '2.5 mm² 铜线 · 16 A 空气开关 · 漏电保护', color: C.blue, bg: '#eff6ff' },
      ac: { name: '空调', cap: 20, wire: '4 mm² 铜线 · 20 A 空气开关 · 漏电保护', color: C.purple, bg: '#f5f3ff' }
    };
    var REC = { led: [0.18, 0.2, 'light'], desk: [0.4, 0.76, 'socket'], pc: [0.56, 0.76, 'socket'], kettle: [0.75, 0.76, 'socket'], ac: [0.78, 0.2, 'ac'], heater: [0.78, 0.45, 'ac'] };
    var H = 330;
    function newApps() { return APPLIANCES.map(function (a) { return { id: a.id, placed: false, rx: 0, ry: 0, branch: null }; }); }
    function layout(w) { return { room: { x: 12, y: 48, w: w - 24, h: 190 }, tray: { x: 12, y: 246, w: w - 24, h: 78 } }; }
    function trayTokenPos(i, w) { var tw = (w - 56) / 3; return { x: 20 + (i % 3) * (tw + 8) + tw / 2, y: 278 + Math.floor(i / 3) * 28 }; }
    function roomTokenPos(a, w) { return { x: 12 + a.rx * (w - 24), y: 48 + a.ry * 190 }; }
    function calc(s) {
      var apps = s.apps || [], loads = { light: 0, socket: 0, ac: 0 }, placed = [], warnings = [];
      apps.forEach(function (a) {
        if (!a.placed) return; var def = DEF[a.id]; if (!def) return;
        placed.push(a); loads[a.branch] += def.w;
        if (def.ok.indexOf(a.branch) < 0) warnings.push(def.name + '应接在' + BR[def.ok[0]].name + '回路');
      });
      var totalW = 0; Object.keys(loads).forEach(function (k) { totalW += loads[k]; });
      var totalI = totalW / 220;
      Object.keys(loads).forEach(function (k) { var cur = loads[k] / 220; if (cur > BR[k].cap) warnings.push(BR[k].name + ' ' + cur.toFixed(1) + ' A > ' + BR[k].cap + ' A'); });
      if (totalI > 40) warnings.push('干路 ' + totalI.toFixed(1) + ' A > 总开关 40 A');
      var pass = placed.length > 0 && warnings.length === 0;
      var curKey = s.branch || 'light';
      var safety = placed.length === 0 ? '待设计' : (pass ? '通过：各支路和干路都在额定范围内' : '未通过：' + warnings.join('；'));
      var banner = placed.length === 0 ? { text: '把用电器拖进房间', bg: '#f1f5f9', fg: '#475569' } : (pass ? { text: '安全评价：通过', bg: '#dcfce7', fg: '#047857' } : { text: '未通过：' + warnings[0], bg: '#fee2e2', fg: '#b91c1c' });
      return { totalW: totalW, totalI: totalI, loads: loads, curKey: curKey, curI: loads[curKey] / 220, curCap: BR[curKey].cap, curWire: BR[curKey].wire, safety: safety, pass: pass, banner: banner, placed: placed.length };
    }
    var drag = null;
    function drawChip(g, x, y, def, branch, highlight, scale) {
      var bw = 52 * (scale || 1), bh = 24 * (scale || 1);
      var col = branch ? BR[branch].color : BR[def.ok[0]].color;
      rr(g, x - bw / 2, y - bh / 2, bw, bh, 7, '#ffffff', col, highlight ? 2.4 : 1.5);
      circ(g, x - bw / 2 + 8 * (scale || 1), y, 2.8 * (scale || 1), col);
      txt(g, def.name, x + 3 * (scale || 1), y - 4.5 * (scale || 1), 8.8 * (scale || 1), C.ink, 'center', '700');
      txt(g, def.w + ' W', x + 3 * (scale || 1), y + 6 * (scale || 1), 7.5 * (scale || 1), C.muted, 'center', '600');
    }
    function drawRoomBase(g, room, roomType) {
      rr(g, room.x, room.y, room.w, room.h, 10, '#fffdf8', '#cbd5e1', 1.6);
      g.save(); g.strokeStyle = 'rgba(148,163,184,0.14)'; g.lineWidth = 1;
      for (var gx = room.x + 22; gx < room.x + room.w - 8; gx += 24) { g.beginPath(); g.moveTo(gx, room.y + 8); g.lineTo(gx, room.y + room.h - 8); g.stroke(); }
      g.restore();
      if (roomType === 'study') {
        rr(g, room.x + 14, room.y + room.h - 58, 96, 28, 6, '#fef3c7', '#f59e0b', 1.4);
        txt(g, '书桌', room.x + 62, room.y + room.h - 44, 9, '#92400e', 'center', '700');
        rr(g, room.x + room.w - 46, room.y + 50, 32, 52, 4, '#e2e8f0', '#94a3b8', 1.2);
        for (var bi = 0; bi < 3; bi++) ln(g, room.x + room.w - 42, room.y + 64 + bi * 12, room.x + room.w - 18, room.y + 64 + bi * 12, '#94a3b8', 1.5);
        txt(g, '书架', room.x + room.w - 30, room.y + 42, 8.5, C.muted, 'center', '600');
      } else {
        rr(g, room.x + 14, room.y + room.h - 66, 86, 44, 7, '#e0e7ff', '#a5b4fc', 1.4);
        rr(g, room.x + 20, room.y + room.h - 60, 26, 16, 5, '#ffffff', '#c7d2fe', 1.2);
        txt(g, '床', room.x + 57, room.y + room.h - 38, 8.5, '#4338ca', 'center', '600');
        rr(g, room.x + room.w - 76, room.y + 28, 54, 12, 4, '#e0f2fe', '#7dd3fc', 1.2);
        txt(g, '窗', room.x + room.w - 49, room.y + 46, 8.5, '#0369a1', 'center', '600');
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: H, ariaLabel: '选择房间和支路，把用电器拖进房间，观察总功率、干路电流、导线与保护装置是否匹配，并查看安全评价',
        draw: function (g, w, h, s, t) {
          var m = calc(s), roomType = s.room || 'bedroom', L = layout(w), room = L.room, tray = L.tray;
          bg(g, w, h);
          txt(g, '为一个房间设计电路', 14, 19, 14, C.ink, 'left', '800');
          tag(g, roomType === 'study' ? '书房' : '卧室', w - 12, 19, '#e0f2fe', '#0369a1', 10, 'right');
          var lx = 16, keys = ['light', 'socket', 'ac'];
          keys.forEach(function (k) {
            g.font = '700 9.5px ' + FONT; var tw = g.measureText(BR[k].name).width; var active = k === m.curKey;
            if (active) rr(g, lx - 4, 30, tw + 22, 16, 8, BR[k].bg, BR[k].color, 1.2);
            circ(g, lx + 4, 38, 3.5, BR[k].color);
            txt(g, BR[k].name, lx + 12, 38, 9.5, active ? BR[k].color : C.muted, 'left', '700');
            lx += tw + 26;
          });
          drawRoomBase(g, room, roomType);
          var apps = s.apps || [];
          /* 用电器托盘 */
          rr(g, tray.x, tray.y, tray.w, tray.h, 10, '#f1f5f9', '#e2e8f0', 1.2);
          txt(g, '用电器（先选支路，再拖进房间）', tray.x + 8, tray.y + 11, 8.8, C.muted, 'left', '700');
          apps.forEach(function (a, i) {
            var p = trayTokenPos(i, w);
            if (a.placed) { g.save(); g.setLineDash([3, 3]); rr(g, p.x - 26, p.y - 12, 52, 24, 7, null, '#cbd5e1', 1.2); g.restore(); }
            else if (drag && drag.id === a.id) { g.save(); g.globalAlpha = 0.25; drawChip(g, p.x, p.y, DEF[a.id], null, false); g.restore(); }
            else drawChip(g, p.x, p.y, DEF[a.id], null, false);
          });
          /* 已放入房间的用电器 */
          apps.forEach(function (a) {
            if (!a.placed || (drag && drag.id === a.id)) return;
            var p = roomTokenPos(a, w); drawChip(g, p.x, p.y, DEF[a.id], a.branch, false);
          });
          /* 拖动中的用电器 */
          if (drag) {
            var da = apps.filter(function (a) { return a.id === drag.id; })[0];
            if (da) {
              var br = drag.wasPlaced ? da.branch : (s.branch || 'light');
              var inRoom = drag.x > room.x && drag.x < room.x + room.w && drag.y > room.y && drag.y < room.y + room.h;
              if (inRoom) { g.save(); g.globalAlpha = 0.8; rr(g, drag.x - 28, drag.y - 14, 56, 28, 9, BR[br].bg, BR[br].color, 1.6); g.restore(); }
              drawChip(g, drag.x, drag.y, DEF[da.id], br, true, 1.06);
              if (inRoom) txt(g, '松手放入' + BR[br].name + '回路', drag.x, drag.y + 24, 8.5, BR[br].color, 'center', '700');
            }
          }
          tag(g, m.banner.text, room.x + room.w - 8, room.y + 13, m.banner.bg, m.banner.fg, 9.5, 'right');
        }
      },
      controls: [
        { type: 'buttons', id: 'room', label: '房间', value: 'bedroom', options: [{ label: '卧室', value: 'bedroom' }, { label: '书房', value: 'study' }] },
        { type: 'buttons', id: 'branch', label: '当前支路', value: 'light', options: [{ label: '照明', value: 'light' }, { label: '普通插座', value: 'socket' }, { label: '空调', value: 'ac' }] }
      ],
      actions: [
        { id: 'clear', label: '清空方案', run: function (api) { api.state.apps.forEach(function (a) { a.placed = false; a.branch = null; }); api.refresh(); } },
        { id: 'rec', label: '推荐摆放', run: function (api) { api.state.apps.forEach(function (a) { var r = REC[a.id]; a.placed = true; a.rx = r[0]; a.ry = r[1]; a.branch = r[2]; }); api.set('branch', 'light'); api.refresh(); } }
      ],
      initial: { apps: newApps() },
      setup: function (api) {
        var canvas = api.canvas; if (!canvas) return null;
        canvas.style.touchAction = 'none'; canvas.style.cursor = 'grab';
        function getPos(ev) { var r = canvas.getBoundingClientRect(); var w = canvas.clientWidth || r.width || 600; return { x: (ev.clientX - r.left) * w / (r.width || w), y: (ev.clientY - r.top) * H / (r.height || H), w: w }; }
        function hit(p, w) {
          var apps = api.state.apps || [];
          for (var i = apps.length - 1; i >= 0; i--) {
            var a = apps[i]; var c = a.placed ? roomTokenPos(a, w) : trayTokenPos(i, w);
            if (Math.abs(p.x - c.x) <= 28 && Math.abs(p.y - c.y) <= 14) return a;
          }
          return null;
        }
        function down(ev) {
          var p = getPos(ev); var app = hit(p, p.w); if (!app) return;
          ev.preventDefault(); drag = { id: app.id, x: p.x, y: p.y, wasPlaced: !!app.placed };
          try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        function move(ev) { if (!drag) return; var p = getPos(ev); drag.x = clamp(p.x, 4, p.w - 4); drag.y = clamp(p.y, 4, H - 4); ev.preventDefault(); }
        function up(ev) {
          if (!drag) return; var p = getPos(ev), L = layout(p.w), room = L.room;
          var app = (api.state.apps || []).filter(function (a) { return a.id === drag.id; })[0];
          if (app) {
            var inRoom = p.x > room.x && p.x < room.x + room.w && p.y > room.y && p.y < room.y + room.h;
            if (inRoom) { app.placed = true; app.rx = clamp((p.x - room.x) / room.w, 0.08, 0.92); app.ry = clamp((p.y - room.y) / room.h, 0.1, 0.9); if (!drag.wasPlaced) app.branch = api.state.branch || 'light'; }
            else if (drag.wasPlaced) { app.placed = false; app.branch = null; }
          }
          drag = null; api.refresh();
        }
        canvas.addEventListener('pointerdown', down);
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
        return function () { canvas.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
      },
      readouts: [
        { label: '总功率', value: function (s, m) { return m.totalW; }, unit: 'W' },
        { label: '干路电流', value: function (s, m) { return m.totalI.toFixed(1); }, unit: 'A' },
        { label: '当前支路负荷', value: function (s, m) { return BR[m.curKey].name + ' ' + m.curI.toFixed(2) + ' A / ' + m.curCap + ' A'; } },
        { label: '当前支路配置', value: function (s, m) { return m.curWire; } },
        { label: '安全评价', value: function (s, m) { return m.safety; } }
      ],
      compute: calc,
      note: '先选支路，再把用电器拖进房间；芯片上的彩色圆点提示它适合的支路。大功率电器要单独回路，各支路和总开关的电流都不能超过额定值。设计只是纸面方案，真正施工要请持证电工。'
    });
  };

  /* ============================================================
     ph20-l1 看不见的磁场
     ============================================================ */
  DEMOS['ph20-l1'] = function (container, ctx) {
    var H = 300, dragging = false;
    function wf(ux, uy) {
      var nx = ux - 1, ny = uy, sx = ux + 1, sy = uy;
      var rn = Math.pow(nx * nx + ny * ny + 0.18, 1.5), rs = Math.pow(sx * sx + sy * sy + 0.18, 1.5);
      return { x: nx / rn - sx / rs, y: ny / rn - sy / rs };
    }
    function dirName(dx, dy) {
      if (Math.abs(dx) + Math.abs(dy) < 1e-8) return '无法判断';
      var a = Math.atan2(dy, dx) * 180 / Math.PI, ax = Math.abs(a);
      if (ax < 22.5) return '向右';
      if (ax > 157.5) return '向左';
      if (ax < 67.5) return a > 0 ? '斜向右下' : '斜向右上';
      if (ax < 112.5) return a > 0 ? '向下' : '向上';
      return a > 0 ? '斜向左下' : '斜向左上';
    }
    function posName(ux, uy) {
      if (uy < -0.8) return '磁体上方';
      if (uy > 0.8) return '磁体下方';
      if (ux > 1.7) return 'N 极外侧';
      if (ux < -1.7) return 'S 极外侧';
      return '磁体侧面';
    }
    function calc(s) {
      var ux = Number(s.ux); if (!isFinite(ux)) ux = 0;
      var uy = Number(s.uy); if (!isFinite(uy)) uy = -1.4;
      var b = wf(ux, uy), mag = Math.sqrt(b.x * b.x + b.y * b.y);
      return { ux: ux, uy: uy, mag: mag, dir: dirName(b.x, b.y), level: mag > 0.8 ? '强' : (mag > 0.3 ? '较强' : '弱'), pos: posName(ux, uy) };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: H, ariaLabel: '拖动小磁针绕条形磁体移动，观察 N 极指向和磁场强弱；切换到铁屑视图，看铁屑沿磁感线排列',
        draw: function (g, w, h, s, t) {
          var d = clamp(w * 0.08, 20, 46), cx0 = w / 2, cy0 = h * 0.52, mh = d * 1.8;
          var m = calc(s), view = s.view || 'compass';
          function fp(x, y) { var nx = x - (cx0 + d), ny = y - cy0, sx = x - (cx0 - d), sy = y - cy0; var eps = d * d * 0.05; var rn = Math.pow(nx * nx + ny * ny + eps, 1.5), rs = Math.pow(sx * sx + sy * sy + eps, 1.5); return { x: nx / rn - sx / rs, y: ny / rn - sy / rs }; }
          bg(g, w, h);
          txt(g, '看不见的磁场', 14, 19, 14, C.ink, 'left', '800');
          tag(g, view === 'filings' ? '铁屑视图' : '小磁针视图', w - 12, 19, '#e0f2fe', '#0369a1', 10, 'right');
          tag(g, view === 'filings' ? '铁屑被磁化成小磁针，沿磁感线排列' : '拖动小磁针，N 极指向该点磁场方向', 14, 40, '#f1f5f9', '#475569', 9, 'left');
          if (view === 'filings') {
            var step = clamp(w / 36, 12, 16);
            for (var gx = 20; gx < w - 14; gx += step) {
              for (var gy = 48; gy < h - 26; gy += step) {
                if (Math.abs(gx - cx0) < mh + 6 && Math.abs(gy - cy0) < 16) continue;
                var f = fp(gx, gy), mg = Math.hypot(f.x, f.y), wm = mg * d * d; if (wm < 0.02) continue;
                var len = 1.8 + Math.min(3.2, wm * 3.4), al = clamp(0.2 + wm * 0.65, 0.18, 0.9);
                g.save(); g.strokeStyle = 'rgba(71,85,105,' + al.toFixed(2) + ')'; g.lineWidth = 1.5; g.beginPath();
                g.moveTo(gx - f.x / mg * len, gy - f.y / mg * len); g.lineTo(gx + f.x / mg * len, gy + f.y / mg * len); g.stroke(); g.restore();
              }
            }
          } else {
            g.save(); g.strokeStyle = 'rgba(37,99,235,0.35)'; g.lineWidth = 1.4; g.lineCap = 'round';
            [-105, -80, -55, -30, -8, 8, 30, 55, 80, 105].forEach(function (deg) {
              var a = deg * Math.PI / 180, px = cx0 + d + Math.cos(a) * d * 0.8, py = cy0 + Math.sin(a) * d * 0.8;
              g.beginPath(); g.moveTo(px, py);
              for (var i = 0; i < 80; i++) { var ff = fp(px, py), mm = Math.hypot(ff.x, ff.y); if (mm < 1e-9) break; px += ff.x / mm * 3.5; py += ff.y / mm * 3.5; if (px < 12 || px > w - 12 || py < 48 || py > h - 24) break; g.lineTo(px, py); if (Math.hypot(px - (cx0 - d), py - cy0) < d * 0.3) break; }
              g.stroke();
            });
            g.restore();
          }
          rr(g, cx0 - mh, cy0 - 12, 2 * mh, 24, 7, '#f1f5f9', '#64748b', 1.6);
          g.save(); D.rr(g, cx0 - mh, cy0 - 12, 2 * mh, 24, 7); g.clip();
          g.fillStyle = '#bfdbfe'; g.fillRect(cx0 - mh, cy0 - 12, mh, 24);
          g.fillStyle = '#fecaca'; g.fillRect(cx0, cy0 - 12, mh, 24);
          g.restore();
          D.strokeRR(g, cx0 - mh, cy0 - 12, 2 * mh, 24, 7, '#64748b', 1.6);
          halo(g, 'S', cx0 - mh * 0.52, cy0, 13, '#1d4ed8', 'center');
          halo(g, 'N', cx0 + mh * 0.52, cy0, 13, '#b91c1c', 'center');
          if (view === 'compass') {
            var b = wf(m.ux, m.uy), ang = Math.atan2(b.y, b.x);
            var cxp = clamp(cx0 + m.ux * d, 24, w - 24), cyp = clamp(cy0 + m.uy * d, 46, h - 34);
            circ(g, cxp, cyp, 17, 'rgba(255,255,255,0.94)', '#334155', 2);
            var tx = cxp + Math.cos(ang) * 12, ty = cyp + Math.sin(ang) * 12;
            var bx2 = cxp - Math.cos(ang) * 12, by2 = cyp - Math.sin(ang) * 12;
            var px2 = -Math.sin(ang) * 4.2, py2 = Math.cos(ang) * 4.2;
            g.beginPath(); g.moveTo(tx, ty); g.lineTo(cxp + px2, cyp + py2); g.lineTo(cxp - px2, cyp - py2); g.closePath(); g.fillStyle = '#ef4444'; g.fill();
            g.beginPath(); g.moveTo(bx2, by2); g.lineTo(cxp + px2, cyp + py2); g.lineTo(cxp - px2, cyp - py2); g.closePath(); g.fillStyle = '#3b82f6'; g.fill();
            circ(g, cxp, cyp, 2.6, '#334155');
            txt(g, 'N', cxp + Math.cos(ang) * 25, cyp + Math.sin(ang) * 25, 9.5, C.red, 'center', '800');
            txt(g, '小磁针', cxp, cyp > h - 54 ? cyp - 27 : cyp + 27, 9, C.muted, 'center', '600');
          }
          txt(g, '磁体外部：磁感线从 N 极出发，回到 S 极', 14, h - 10, 9, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'view', label: '显示方式', value: 'compass', options: [{ label: '小磁针', value: 'compass' }, { label: '铁屑', value: 'filings' }] }
      ],
      actions: [
        { id: 'reset', label: '复位小磁针', run: function (api) { api.state.ux = 0; api.state.uy = -1.4; api.refresh(); } }
      ],
      initial: { ux: 0, uy: -1.4 },
      setup: function (api) {
        var canvas = api.canvas; if (!canvas) return null;
        canvas.style.touchAction = 'none'; canvas.style.cursor = 'grab';
        function getP(ev) { var r = canvas.getBoundingClientRect(); var w = canvas.clientWidth || r.width || 600; return { x: (ev.clientX - r.left) * w / (r.width || w), y: (ev.clientY - r.top) * H / (r.height || H), w: w }; }
        function down(ev) {
          if ((api.state.view || 'compass') !== 'compass') return;
          var p = getP(ev), w = p.w, d = clamp(w * 0.08, 20, 46), cx0 = w / 2, cy0 = H * 0.52;
          var ux = Number(api.state.ux); if (!isFinite(ux)) ux = 0; var uy = Number(api.state.uy); if (!isFinite(uy)) uy = -1.4;
          if (Math.hypot(p.x - (cx0 + ux * d), p.y - (cy0 + uy * d)) <= 27) { dragging = true; ev.preventDefault(); try { canvas.setPointerCapture(ev.pointerId); } catch (e) {} }
        }
        function move(ev) {
          if (!dragging) return; var p = getP(ev), w = p.w, d = clamp(w * 0.08, 20, 46), cx0 = w / 2, cy0 = H * 0.52;
          var px = clamp(p.x, 22, w - 22), py = clamp(p.y, 46, H - 34);
          var ux = (px - cx0) / d, uy = (py - cy0) / d;
          if (Math.abs(ux) < 2.0 && Math.abs(uy) < 1.25) uy = uy < 0 ? -1.25 : 1.25;
          api.state.ux = ux; api.state.uy = uy; ev.preventDefault();
        }
        function up() { if (!dragging) return; dragging = false; api.refresh(); }
        canvas.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
        return function () { canvas.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
      },
      readouts: [
        { label: '小磁针 N 极指向', value: function (s, m) { return m.dir; } },
        { label: '该处磁场强弱', value: function (s, m) { return m.level; } },
        { label: '小磁针位置', value: function (s, m) { return m.pos; } }
      ],
      compute: calc,
      note: '磁体外部，磁感线从 N 极出发，回到 S 极；小磁针静止时 N 极所指的方向，就是该点磁场的方向。磁感线是为描述磁场假想的曲线，疏密表示磁场的强弱，不相交。'
    });
  };

  /* ============================================================
     ph20-l2 通电螺线管的磁极
     ============================================================ */
  DEMOS['ph20-l2'] = function (container, ctx) {
    var H = 300, dragging = false;
    function geom(w) { var ccx = w * 0.47, ccy = 160, Lc = clamp(w * 0.3, 50, 130), d = Lc * 0.65; return { ccx: ccx, ccy: ccy, Lc: Lc, d: d }; }
    function dipole(ux, uy, nSide) {
      var r2 = ux * ux + uy * uy + 0.05, r3 = Math.pow(r2, 1.5), r5 = Math.pow(r2, 2.5);
      return { x: 3 * (nSide * ux) * ux / r5 - nSide / r3, y: 3 * (nSide * ux) * uy / r5 };
    }
    function dirName(dx, dy) {
      if (Math.abs(dx) + Math.abs(dy) < 1e-8) return '无法判断';
      var a = Math.atan2(dy, dx) * 180 / Math.PI, ax = Math.abs(a);
      if (ax < 22.5) return '向右';
      if (ax > 157.5) return '向左';
      if (ax < 67.5) return a > 0 ? '斜向右下' : '斜向右上';
      if (ax < 112.5) return a > 0 ? '向下' : '向上';
      return a > 0 ? '斜向左下' : '斜向左上';
    }
    function calc(s) {
      var power = s.power !== 'off';
      var frontUp = (s.current === 'rev' ? -1 : 1) * (s.winding === 'rev' ? -1 : 1);
      var ux = Number(s.ux); if (!isFinite(ux)) ux = 2.0; var uy = Number(s.uy); if (!isFinite(uy)) uy = 0;
      var nSide = frontUp > 0 ? -1 : 1;
      var compass = power ? dirName(dipole(ux, uy, nSide).x, dipole(ux, uy, nSide).y) : '向上（地磁场）';
      return { power: power, frontUp: frontUp, ux: ux, uy: uy, nSide: nSide, nPole: power ? (nSide < 0 ? '左端' : '右端') : '无磁性', compass: compass, face: power ? (frontUp > 0 ? '向上' : '向下') : '无电流' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: H, ariaLabel: '接通电源、改变电流方向或绕线方向，观察通电螺线管的 N 极和周围小磁针的指向；小磁针可以拖动',
        draw: function (g, w, h, s, t) {
          var m = calc(s), G = geom(w), ccx = G.ccx, ccy = G.ccy, Lc = G.Lc, d = G.d;
          bg(g, w, h);
          txt(g, '通电螺线管的磁极', 14, 19, 14, C.ink, 'left', '800');
          tag(g, m.power ? '接通电源' : '断开电源', w - 12, 19, m.power ? '#dcfce7' : '#f1f5f9', m.power ? '#047857' : '#475569', 10, 'right');
          if (m.power) {
            var xN = ccx + m.nSide * Lc * 0.94, xS = ccx - m.nSide * Lc * 0.94;
            g.save(); g.strokeStyle = 'rgba(37,99,235,0.5)'; g.lineWidth = 1.6;
            [1, -1].forEach(function (sg) { g.beginPath(); g.moveTo(xN, ccy + sg * 7); g.quadraticCurveTo(ccx, ccy + sg * 68, xS, ccy + sg * 7); g.stroke(); });
            g.restore();
            var dirS = -m.nSide;
            arr(g, ccx - dirS * 13, ccy - 44, ccx + dirS * 13, ccy - 44, C.blue, 1.9);
            arr(g, ccx - dirS * 13, ccy + 44, ccx + dirS * 13, ccy + 44, C.blue, 1.9);
            txt(g, '磁感线', ccx, ccy - 56, 9, C.blue, 'center', '700');
            tag(g, 'N 极', ccx + m.nSide * (Lc - 2), ccy - 42, '#fee2e2', '#b91c1c', 9.5, 'center');
            tag(g, 'S 极', ccx - m.nSide * (Lc - 2), ccy - 42, '#dbeafe', '#1d4ed8', 9.5, 'center');
          } else {
            tag(g, '无磁性', ccx, ccy - 42, '#f1f5f9', '#64748b', 9.5, 'center');
          }
          rr(g, ccx - Lc, ccy - 17, 2 * Lc, 34, 9, '#e2e8f0', '#94a3b8', 1.4);
          var turns = Math.max(7, Math.round(2 * Lc / 13));
          for (var i = 0; i < turns; i++) { var x = ccx - Lc + 7 + i * (2 * Lc - 14) / (turns - 1); ln(g, x, ccy - 22, x, ccy + 22, '#f59e0b', 2.4); }
          if (m.power) { [-0.38, 0, 0.38].forEach(function (fr) { var x = ccx + fr * 2 * Lc * 0.5; if (m.frontUp > 0) arr(g, x, ccy + 12, x, ccy - 12, '#b45309', 2.4); else arr(g, x, ccy - 12, x, ccy + 12, '#b45309', 2.4); }); }
          tag(g, m.power ? '正面电流' + m.face : '无电流', ccx, ccy + 39, m.power ? '#fff7ed' : '#f1f5f9', m.power ? '#b45309' : '#64748b', 9, 'center');
          var leadY = 254, batW = 84, batX = ccx - batW / 2;
          ln(g, ccx - Lc, ccy + 22, ccx - Lc, 224, '#64748b', 2.2);
          ln(g, ccx - Lc, 238, ccx - Lc, leadY, '#64748b', 2.2);
          ln(g, ccx - Lc, leadY, batX, leadY, '#64748b', 2.2);
          ln(g, ccx + Lc, ccy + 22, ccx + Lc, leadY, '#64748b', 2.2);
          ln(g, ccx + Lc, leadY, batX + batW, leadY, '#64748b', 2.2);
          rr(g, batX, leadY - 12, batW, 24, 6, '#ffffff', '#64748b', 1.5);
          txt(g, '电源', ccx, leadY, 10, C.ink, 'center', '800');
          circ(g, ccx - Lc, 224, 2.7, '#fff', '#64748b', 1.5); circ(g, ccx - Lc, 238, 2.7, '#fff', '#64748b', 1.5);
          ln(g, ccx - Lc, 238, ccx - Lc + 11, m.power ? 224 : 228, C.ink, 2.4);
          txt(g, '开关', ccx - Lc + 17, 231, 9, C.muted, 'left', '700');
          {
            var cxp = clamp(ccx + m.ux * d, 22, w - 22), cyp = clamp(ccy + m.uy * d, 46, h - 34);
            var b = m.power ? dipole(m.ux, m.uy, m.nSide) : { x: 0, y: -1 }, ang = Math.atan2(b.y, b.x);
            circ(g, cxp, cyp, 17, 'rgba(255,255,255,0.94)', '#334155', 2);
            var tx = cxp + Math.cos(ang) * 12, ty = cyp + Math.sin(ang) * 12, bx2 = cxp - Math.cos(ang) * 12, by2 = cyp - Math.sin(ang) * 12;
            var px2 = -Math.sin(ang) * 4.2, py2 = Math.cos(ang) * 4.2;
            g.beginPath(); g.moveTo(tx, ty); g.lineTo(cxp + px2, cyp + py2); g.lineTo(cxp - px2, cyp - py2); g.closePath(); g.fillStyle = '#ef4444'; g.fill();
            g.beginPath(); g.moveTo(bx2, by2); g.lineTo(cxp + px2, cyp + py2); g.lineTo(cxp - px2, cyp - py2); g.closePath(); g.fillStyle = '#3b82f6'; g.fill();
            circ(g, cxp, cyp, 2.6, '#334155');
            txt(g, 'N', cxp + Math.cos(ang) * 25, cyp + Math.sin(ang) * 25, 9.5, C.red, 'center', '800');
            txt(g, '小磁针', cxp, cyp > h - 54 ? cyp - 27 : cyp + 27, 9, C.muted, 'center', '600');
          }
          txt(g, '安培定则：右手握螺线管，四指顺电流，大拇指指 N 极', 14, h - 10, 9, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'power', label: '电源', value: 'on', options: [{ label: '断开', value: 'off' }, { label: '接通', value: 'on' }] },
        { type: 'buttons', id: 'current', label: '电流方向', value: 'fwd', options: [{ label: '正向', value: 'fwd' }, { label: '反向', value: 'rev' }] },
        { type: 'buttons', id: 'winding', label: '绕线方向', value: 'normal', options: [{ label: '正绕', value: 'normal' }, { label: '反绕', value: 'rev' }] }
      ],
      actions: [ { id: 'reset', label: '复位小磁针', run: function (api) { api.state.ux = 2.0; api.state.uy = 0; api.refresh(); } } ],
      initial: { ux: 2.0, uy: 0 },
      setup: function (api) {
        var canvas = api.canvas; if (!canvas) return null;
        canvas.style.touchAction = 'none'; canvas.style.cursor = 'grab';
        function getP(ev) { var r = canvas.getBoundingClientRect(); var w = canvas.clientWidth || r.width || 600; return { x: (ev.clientX - r.left) * w / (r.width || w), y: (ev.clientY - r.top) * H / (r.height || H), w: w }; }
        function down(ev) {
          var p = getP(ev), G = geom(p.w), ux = Number(api.state.ux); if (!isFinite(ux)) ux = 2; var uy = Number(api.state.uy); if (!isFinite(uy)) uy = 0;
          if (Math.hypot(p.x - (G.ccx + ux * G.d), p.y - (G.ccy + uy * G.d)) <= 27) { dragging = true; ev.preventDefault(); try { canvas.setPointerCapture(ev.pointerId); } catch (e) {} }
        }
        function move(ev) {
          if (!dragging) return; var p = getP(ev), G = geom(p.w), px = clamp(p.x, 22, p.w - 22), py = clamp(p.y, 46, H - 34);
          var ux = (px - G.ccx) / G.d, uy = (py - G.ccy) / G.d;
          if (Math.abs(ux) < 1.6 && Math.abs(uy) < 0.85) uy = uy < 0 ? -0.85 : 0.85;
          api.state.ux = ux; api.state.uy = uy; ev.preventDefault();
        }
        function up() { if (!dragging) return; dragging = false; api.refresh(); }
        canvas.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
        return function () { canvas.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
      },
      readouts: [
        { label: '正面电流方向', value: function (s, m) { return m.face; } },
        { label: '螺线管 N 极', value: function (s, m) { return m.nPole; } },
        { label: '小磁针 N 极指向', value: function (s, m) { return m.compass; } },
        { label: '说明', value: function (s, m) { return m.power ? '右手握螺线管，四指顺电流，拇指指向 N 极' : '没有电流，螺线管周围没有磁场'; } }
      ],
      compute: calc,
      note: '通电螺线管外部的磁场与条形磁体相似，极性由电流方向决定，可用安培定则判断：右手握螺线管，四指顺电流环绕方向，大拇指所指的一端是 N 极。改变电流方向或绕线方向，磁极都会改变。'
    });
  };

  /* ============================================================
     ph20-l3 电磁铁与继电器的控制游戏
     ============================================================ */
  DEMOS['ph20-l3'] = function (container, ctx) {
    var H = 320;
    function calc(s) {
      var mode = s.mode || 'manual';
      var cur = Number(s.current) || 1.2, turns = Number(s.turns) || 800, core = Number(s.core); if (!isFinite(core)) core = 80;
      var temp = Number(s.temp); if (!isFinite(temp)) temp = 40;
      var on = mode === 'auto' ? temp >= 80 : s.power !== 'off';
      var S = cur * (turns / 1000) * (0.25 + 0.75 * core / 100);
      var nails = on ? clamp(Math.round(S * 16), 1, 16) : 0;
      var strength = S > 1.0 ? '强' : (S > 0.5 ? '较强' : '较弱');
      return { mode: mode, cur: cur, turns: turns, core: core, temp: temp, on: on, S: S, nails: nails, strength: strength };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: H, ariaLabel: '拖动电流、匝数和铁芯滑块，观察电磁铁吸起大头针的数量；接通控制电路或切换自动报警模式，观察电磁继电器带动工作电路的电铃',
        draw: function (g, w, h, s, t) {
          var m = calc(s), magX = clamp(w * 0.2, 46, 90), sumX = magX + 78, relayX = w * 0.5;
          bg(g, w, h);
          txt(g, '电磁铁与继电器的控制游戏', 14, 19, 14, C.ink, 'left', '800');
          tag(g, m.mode === 'auto' ? '自动报警' : '手动控制', w - 12, 19, m.mode === 'auto' ? '#fef3c7' : '#e0f2fe', m.mode === 'auto' ? '#b45309' : '#0369a1', 10, 'right');
          tag(g, '电磁铁：吸起大头针越多，磁性越强', 14, 38, '#fff7ed', '#b45309', 9, 'left');
          /* 上部：电磁铁吸大头针 */
          if (m.on) { g.save(); g.globalAlpha = 0.25 + 0.08 * Math.sin(t * 3); circ(g, magX, 82, 34, '#fbbf24'); g.restore(); }
          rr(g, magX - 6, 50, 12, 68, 4, '#cbd5e1', '#64748b', 1.4);
          for (var i = 0; i < 7; i++) { g.save(); g.strokeStyle = m.on ? '#f59e0b' : '#cbd5e1'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(magX, 55 + i * 9, 15, 5.2, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
          if (!m.on) txt(g, '无电流', magX, 132, 9, C.muted, 'center', '600');
          for (var n = 0; n < m.nails; n++) { var nx = magX - 28 + (n % 8) * 8, ny = 124 + Math.floor(n / 8) * 11; ln(g, nx, ny, nx, ny + 8, '#475569', 1.7); circ(g, nx, ny + 8, 1.5, '#475569'); }
          txt(g, '电流  ' + m.cur.toFixed(1) + ' A', sumX, 58, 10.5, C.sub, 'left', '700');
          txt(g, '匝数  ' + m.turns + ' 匝', sumX, 78, 10.5, C.sub, 'left', '700');
          txt(g, '铁芯  ' + m.core + '%', sumX, 98, 10.5, C.sub, 'left', '700');
          txt(g, '吸起  ' + m.nails + ' 枚大头针', sumX, 120, 10.5, C.orange, 'left', '800');
          rr(g, sumX, 134, 86, 8, 4, '#e2e8f0');
          rr(g, sumX, 134, Math.max(5, 86 * clamp(m.S / 1.6, 0.05, 1)), 8, 4, C.orange);
          /* 下部：电磁继电器 */
          tag(g, '电磁继电器：低压控制高压', 14, 176, '#eef2ff', '#4338ca', 9, 'left');
          /* 控制电路回路 */
          ln(g, 20, 232, 20, 300, '#64748b', 2.2);
          ln(g, 20, 232, relayX - 20, 232, '#64748b', 2.2);
          ln(g, 20, 300, relayX - 20, 300, '#64748b', 2.2);
          ln(g, relayX - 20, 262, relayX - 20, 300, '#64748b', 2.2);
          rr(g, 32, 291, 32, 18, 5, '#ffffff', '#64748b', 1.4); txt(g, '6 V', 48, 300, 9.5, C.ink, 'center', '800');
          circ(g, 78, 300, 2.6, '#fff', '#64748b', 1.5); circ(g, 94, 300, 2.6, '#fff', '#64748b', 1.5);
          g.save(); g.fillStyle = '#f1f5f9'; g.fillRect(77, 296, 18, 8); g.restore();
          ln(g, 94, 300, 78, m.on ? 300 : 290, C.ink, 2.2);
          txt(g, m.mode === 'auto' ? '温控' : '开关', 86, 286, 9, C.muted, 'center', '700');
          rr(g, relayX - 32, 232, 24, 30, 5, m.on ? '#fde68a' : '#ffffff', m.on ? '#d97706' : '#64748b', 1.6);
          txt(g, '线圈', relayX - 20, 247, 8.5, m.on ? '#92400e' : C.muted, 'center', '700');
          /* 衔铁、弹簧、触点 */
          var armY = 226 + (m.on ? 12 : 0);
          ln(g, relayX - 20, 226, relayX + 66, armY, C.ink, 3.4);
          circ(g, relayX - 20, 226, 3.6, '#334155');
          g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(relayX + 66, armY);
          for (var si = 0; si < 6; si++) g.lineTo(relayX + 66 + (si % 2 === 0 ? 4 : -4), armY - 4 - si * 3.2);
          g.stroke(); g.restore();
          /* 工作电路回路（触点桥接） */
          ln(g, relayX + 20, 238, relayX + 44, 238, '#64748b', 2.2);
          ln(g, relayX + 60, 238, w - 16, 238, '#64748b', 2.2);
          ln(g, relayX + 20, 238, relayX + 20, 300, '#64748b', 2.2);
          ln(g, w - 16, 238, w - 16, 300, '#64748b', 2.2);
          ln(g, relayX + 20, 300, w - 16, 300, '#64748b', 2.2);
          circ(g, relayX + 44, 238, 3.4, m.on ? '#f59e0b' : '#cbd5e1', '#64748b', 1.4);
          circ(g, relayX + 60, 238, 3.4, m.on ? '#f59e0b' : '#cbd5e1', '#64748b', 1.4);
          var bellX = w - 34, bellY = 266, shake = m.on ? Math.sin(t * 22) * 1.4 : 0;
          g.save(); g.translate(bellX + shake, bellY);
          g.beginPath(); g.arc(0, 0, 10, Math.PI, 0); g.closePath(); g.fillStyle = m.on ? '#fbbf24' : '#e2e8f0'; g.fill(); g.strokeStyle = m.on ? '#b45309' : '#94a3b8'; g.lineWidth = 1.6; g.stroke();
          circ(g, 0, -11, 2.4, m.on ? '#b45309' : '#94a3b8');
          if (m.on) { ln(g, -14 - Math.abs(shake), -4, -19 - Math.abs(shake), -4, '#f59e0b', 1.6); ln(g, -13 - Math.abs(shake), 2, -18 - Math.abs(shake), 2, '#f59e0b', 1.6); }
          g.restore();
          txt(g, '电铃', bellX, 284, 9, C.muted, 'center', '700');
          var srcX = (relayX + 20 + w - 16) / 2;
          rr(g, srcX - 22, 291, 44, 18, 5, '#ffffff', '#64748b', 1.4); txt(g, '220 V', srcX, 300, 9.5, C.red, 'center', '800');
          txt(g, '控制电路用低电压、弱电流控制工作电路的高电压、强电流', 14, h - 7, 8.8, C.muted, 'left', '600');
          if (m.mode === 'auto' && m.temp >= 80) tag(g, '温度达到 80 ℃', relayX + 20, 208, '#fee2e2', '#b91c1c', 9, 'left');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '模式', value: 'manual', options: [{ label: '手动控制', value: 'manual' }, { label: '自动报警', value: 'auto' }] },
        { type: 'buttons', id: 'power', label: '控制电路（手动）', value: 'on', options: [{ label: '断开', value: 'off' }, { label: '接通', value: 'on' }] },
        { type: 'range', id: 'current', label: '电流', min: 0.2, max: 2, step: 0.1, value: 1.2, unit: ' A' },
        { type: 'range', id: 'turns', label: '线圈匝数', min: 200, max: 1200, step: 100, value: 800, unit: ' 匝' },
        { type: 'range', id: 'core', label: '铁芯（0 为无铁芯）', min: 0, max: 100, step: 10, value: 80, unit: '%' },
        { type: 'range', id: 'temp', label: '温度（自动模式）', min: 20, max: 100, step: 1, value: 40, unit: ' ℃' }
      ],
      actions: [
        { id: 'auto', label: '自动模式升到 90 ℃', run: function (api) { api.setMany({ mode: 'auto', temp: 90 }); api.refresh(); } },
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'manual', power: 'on', current: 1.2, turns: 800, core: 80, temp: 40 }); api.refresh(); } }
      ],
      readouts: [
        { label: '控制电路', value: function (s, m) { return m.on ? '接通' : '断开'; } },
        { label: '电磁铁吸起', value: function (s, m) { return m.nails + ' 枚大头针'; } },
        { label: '工作电路', value: function (s, m) { return m.on ? '接通，电铃响' : '断开，电铃不响'; } },
        { label: '温度（自动模式）', value: function (s, m) { return m.temp; }, unit: '℃' }
      ],
      compute: calc,
      note: '电磁铁磁性强弱与电流大小、线圈匝数和铁芯有关：电流越大、匝数越多、铁芯磁性越强，吸起的大头针越多。电磁继电器用低电压、弱电流的控制电路去控制高电压、强电流的工作电路，实质是电磁铁控制的开关。自动模式下，温度升到 80 ℃ 时温控开关闭合，电铃报警。'
    });
  };

  /* ============================================================
     ph20-l4 通电线圈怎样持续转动
     ============================================================ */
  DEMOS['ph20-l4'] = function (container, ctx) {
    var H = 320;
    var sim = { theta: 0.55, omega: 0, last: 0, key: '', half: 0, flash: -1 };
    function calc(s) {
      var power = s.power !== 'off', comm = s.comm !== 'off';
      var sgn = (s.cur === 'rev' ? -1 : 1) * (s.field === 'rev' ? -1 : 1);
      var stateText = !power ? '停止' : (comm ? '持续转动' : '来回摆动');
      var dirText = !power ? '—' : (comm ? (sgn > 0 ? '逆时针持续转动' : '顺时针持续转动') : '绕平衡位置来回摆动');
      return {
        power: power, comm: comm, sgn: sgn, stateText: stateText, dirText: dirText,
        currentText: !power ? '无电流' : (comm ? '每半周自动改变' : '保持不变'),
        commText: comm ? '有：线圈刚转过平衡位置时改变电流方向' : '无：电流方向不变，线圈来回摆动'
      };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: H, ariaLabel: '接通电源，比较有换向器和无换向器时线圈的运动；改变电流方向或磁场方向，观察转动方向',
        draw: function (g, w, h, s, t) {
          var power = s.power !== 'off', comm = s.comm !== 'off', Bdir = s.field === 'rev' ? -1 : 1, sgn = (s.cur === 'rev' ? -1 : 1) * Bdir;
          var cx = w / 2, cy = 168, r = clamp(w * 0.17, 40, 58);
          var key = [s.power, s.comm, s.cur, s.field].join('|');
          if (sim.key !== key) { sim.key = key; sim.theta = 0.55; sim.omega = 0; sim.last = t; sim.half = Math.floor((sim.theta + Math.PI) / Math.PI); sim.flash = -1; }
          var dt = Math.min(0.05, Math.max(0, t - sim.last)); sim.last = t;
          for (var si = 0; si < 4; si++) {
            var hs = dt / 4, tq;
            if (power) tq = -sgn * (comm ? Math.abs(Math.sin(sim.theta)) : Math.sin(sim.theta)) * 9.0 - 1.15 * sim.omega;
            else tq = -1.4 * sim.omega;
            sim.omega += tq * hs;
            if (!power && Math.abs(sim.omega) < 0.02) sim.omega = 0;
            sim.theta += sim.omega * hs;
          }
          if (power && comm) { var hn = Math.floor((sim.theta + Math.PI) / Math.PI); if (hn !== sim.half) { sim.half = hn; sim.flash = t + 0.35; } }
          bg(g, w, h);
          txt(g, '通电线圈怎样持续转动', 14, 19, 14, C.ink, 'left', '800');
          tag(g, comm ? '有换向器' : '无换向器', w - 12, 19, comm ? '#fff7ed' : '#f1f5f9', comm ? '#b45309' : '#475569', 10, 'right');
          tag(g, power ? '电源接通' : '电源断开', 14, 40, power ? '#dcfce7' : '#f1f5f9', power ? '#047857' : '#475569', 9.5, 'left');
          if (t < sim.flash) tag(g, '换向器换向！', w - 12, 40, '#fef3c7', '#b45309', 9.5, 'right');
          tag(g, '平衡位置：线圈平面与磁感线垂直', 14, 61, '#f8fafc', '#475569', 9, 'left');
          var leftIsN = s.field !== 'rev';
          rr(g, 14, 100, 34, 136, 8, leftIsN ? '#fecaca' : '#bfdbfe', '#94a3b8', 1.5);
          halo(g, leftIsN ? 'N' : 'S', 31, 168, 18, leftIsN ? '#b91c1c' : '#1d4ed8', 'center');
          rr(g, w - 48, 100, 34, 136, 8, leftIsN ? '#bfdbfe' : '#fecaca', '#94a3b8', 1.5);
          halo(g, leftIsN ? 'S' : 'N', w - 31, 168, 18, leftIsN ? '#1d4ed8' : '#b91c1c', 'center');
          [cy - 42, cy, cy + 42].forEach(function (yy) { if (Bdir > 0) arr(g, 54, yy, w - 54, yy, 'rgba(37,99,235,0.45)', 1.8); else arr(g, w - 54, yy, 54, yy, 'rgba(37,99,235,0.45)', 1.8); });
          txt(g, Bdir > 0 ? '磁场方向 →' : '磁场方向 ←', cx, 88, 9, C.blue, 'center', '700');
          g.save(); g.setLineDash([4, 4]); circ(g, cx, cy, r, null, 'rgba(148,163,184,0.85)', 1.2); g.restore();
          var th = sim.theta, s1x = cx + r * Math.sin(th), s1y = cy - r * Math.cos(th), s2x = cx - r * Math.sin(th), s2y = cy + r * Math.cos(th);
          ln(g, s1x, s1y, s2x, s2y, '#64748b', 2.5);
          var curSide = (s.cur === 'rev' ? -1 : 1) * (comm ? (Math.sin(th) >= 0 ? 1 : -1) : 1);
          if (power) {
            var f1 = curSide * Bdir, dir1 = f1 > 0 ? -1 : 1;
            arr(g, s1x, s1y + dir1 * 10, s1x, s1y + dir1 * 28, C.orange, 2.8);
            halo(g, 'F', s1x + 16, s1y + dir1 * 32, 10, C.orange, 'left');
            arr(g, s2x, s2y - dir1 * 10, s2x, s2y - dir1 * 28, C.orange, 2.8);
            halo(g, 'F', s2x + 16, s2y - dir1 * 32, 10, C.orange, 'left');
          }
          circ(g, s1x, s1y, 7.2, '#ffffff', '#f59e0b', 2.4); circ(g, s2x, s2y, 7.2, '#ffffff', '#f59e0b', 2.4);
          if (power) {
            if (curSide > 0) circ(g, s1x, s1y, 2.6, '#334155'); else { ln(g, s1x - 3, s1y - 3, s1x + 3, s1y + 3, '#334155', 1.6); ln(g, s1x - 3, s1y + 3, s1x + 3, s1y - 3, '#334155', 1.6); }
            if (curSide < 0) circ(g, s2x, s2y, 2.6, '#334155'); else { ln(g, s2x - 3, s2y - 3, s2x + 3, s2y + 3, '#334155', 1.6); ln(g, s2x - 3, s2y + 3, s2x + 3, s2y - 3, '#334155', 1.6); }
          }
          var ringY = 270;
          if (comm) {
            g.save(); g.translate(cx, ringY); g.rotate(th); g.strokeStyle = '#f59e0b'; g.lineWidth = 4; g.lineCap = 'round';
            g.beginPath(); g.arc(0, 0, 15, -Math.PI / 2 + 0.14, Math.PI / 2 - 0.14); g.stroke();
            g.beginPath(); g.arc(0, 0, 15, Math.PI / 2 + 0.14, Math.PI * 1.5 - 0.14); g.stroke(); g.restore();
          } else circ(g, cx, ringY, 15, null, '#94a3b8', 3);
          rr(g, cx - 28, ringY - 3, 9, 6, 2, '#334155'); rr(g, cx + 19, ringY - 3, 9, 6, 2, '#334155');
          tag(g, comm ? '换向器：每半周改变电流方向' : '无换向器：电流方向不变，线圈来回摆动', cx, 296, comm ? '#fff7ed' : '#f1f5f9', comm ? '#b45309' : '#475569', 9.5, 'center');
          txt(g, '电动机把电能转化为机械能', 14, 312, 9, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'power', label: '电源', value: 'on', options: [{ label: '断开', value: 'off' }, { label: '接通', value: 'on' }] },
        { type: 'buttons', id: 'comm', label: '换向器', value: 'on', options: [{ label: '有换向器', value: 'on' }, { label: '无换向器', value: 'off' }] },
        { type: 'buttons', id: 'cur', label: '电流方向', value: 'fwd', options: [{ label: '正向', value: 'fwd' }, { label: '反向', value: 'rev' }] },
        { type: 'buttons', id: 'field', label: '磁场方向', value: 'normal', options: [{ label: '左N右S', value: 'normal' }, { label: '左S右N', value: 'rev' }] }
      ],
      readouts: [
        { label: '线圈状态', value: function (s, m) { return m.stateText; } },
        { label: '线圈中的电流方向', value: function (s, m) { return m.currentText; } },
        { label: '转动方向', value: function (s, m) { return m.dirText; } },
        { label: '换向器', value: function (s, m) { return m.commText; } }
      ],
      compute: calc,
      note: '磁场对通电导体有力的作用，受力方向与电流方向、磁场方向有关；同时改变两者，受力方向不变。没有换向器时，线圈转过平衡位置后受力方向使它往回摆；换向器在线圈刚转过平衡位置时改变电流方向，使线圈持续转动。'
    });
  };

  /* ============================================================
     ph20-l5 让线圈转起来：制作简易直流电动机
     ============================================================ */
  DEMOS['ph20-l5'] = function (container, ctx) {
    var H = 300;
    var sim = { theta: 0.6, omega: 0, last: 0, key: '' };
    function calc(s) {
      var power = s.power !== 'off', scrape = s.scrape || 'half';
      return { power: power, scrape: scrape, state: !power ? '停止' : (scrape === 'half' ? '持续转动' : '来回摆动'), scrapeText: scrape === 'half' ? '一端全刮、一端刮半圈' : '两端全刮' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: H, ariaLabel: '切换两端全刮和一端刮半圈，接通电源，比较线圈是来回摆动还是持续转动；调节磁铁、电流和匝数，观察转速变化',
        draw: function (g, w, h, s, t) {
          var power = s.power !== 'off', scrape = s.scrape || 'half';
          var mag = Number(s.magnet) || 0.8, cur = Number(s.current) || 0.9, turns = Number(s.turns) || 10;
          var cx = w / 2, cy = 150, R = clamp(w * 0.16, 42, 70);
          var key = power + '|' + scrape;
          if (sim.key !== key) { sim.key = key; sim.theta = scrape === 'half' ? 2.6 : 0.6; sim.omega = 0; sim.last = t; }
          var dt = Math.min(0.05, Math.max(0, t - sim.last)); sim.last = t;
          for (var si = 0; si < 4; si++) {
            var hs = dt / 4, tq;
            if (power) { var base = 18 * mag * cur * (turns / 12); var drv = scrape === 'half' ? Math.max(Math.sin(sim.theta), 0) : Math.sin(sim.theta); tq = -base * drv - 0.7 * sim.omega; }
            else { tq = -1.4 * sim.omega; if (Math.abs(sim.omega) < 0.02) sim.omega = 0; }
            sim.omega += tq * hs; sim.theta += sim.omega * hs;
          }
          var rpm = Math.abs(sim.omega) * 60 / (2 * Math.PI);
          bg(g, w, h);
          txt(g, '让线圈转起来', 14, 19, 14, C.ink, 'left', '800');
          tag(g, scrape === 'half' ? '一端刮半圈' : '两端全刮', w - 12, 19, scrape === 'half' ? '#fff7ed' : '#f1f5f9', scrape === 'half' ? '#b45309' : '#475569', 10, 'right');
          tag(g, power ? '电源接通' : '电源断开', 14, 40, power ? '#dcfce7' : '#f1f5f9', power ? '#047857' : '#475569', 9.5, 'left');
          tag(g, power ? '转速约 ' + rpm.toFixed(0) + ' 转/分' : '未通电', w - 12, 40, '#f1f5f9', '#475569', 9.5, 'right');
          var supportX = R + 28, lx = cx - supportX, rx = cx + supportX;
          ln(g, lx, cy, lx, 236, '#64748b', 4); ln(g, rx, cy, rx, 236, '#64748b', 4);
          ln(g, lx, 236, lx, 254, '#64748b', 2); ln(g, rx, 236, rx, 254, '#64748b', 2);
          var bx = cx - 46, bw = 92, by = 246;
          ln(g, lx, 254, bx, 254, '#64748b', 2); ln(g, rx, 254, bx + bw, 254, '#64748b', 2);
          rr(g, bx, by, bw, 20, 6, '#ffffff', '#64748b', 1.5);
          txt(g, '干电池', cx, by + 10, 9.5, C.ink, 'center', '800');
          circ(g, lx, cy, 4.6, '#fff', '#64748b', 2); circ(g, rx, cy, 4.6, '#fff', '#64748b', 2);
          var my = 208;
          rr(g, cx - 62, my, 124, 28, 7, '#e2e8f0', '#64748b', 1.5);
          g.save(); D.rr(g, cx - 62, my, 124, 28, 7); g.clip(); g.fillStyle = '#fecaca'; g.fillRect(cx - 62, my, 124, 14); g.fillStyle = '#bfdbfe'; g.fillRect(cx - 62, my + 14, 124, 14); g.restore();
          D.strokeRR(g, cx - 62, my, 124, 28, 7, '#64748b', 1.5);
          halo(g, 'N', cx, my + 7, 10, '#b91c1c', 'center'); halo(g, 'S', cx, my + 21, 10, '#1d4ed8', 'center');
          txt(g, '磁铁 N 极朝上', cx, 203, 8.5, C.muted, 'center', '600');
          g.save(); g.globalAlpha = 0.25 + 0.4 * mag; [cx - 34, cx, cx + 34].forEach(function (xx) { arr(g, xx, 206, xx, 193, C.blue, 1.6); }); g.restore();
          ln(g, cx - R, cy, lx, cy, '#f59e0b', 3.4); ln(g, cx + R, cy, rx, cy, '#f59e0b', 3.4);
          var ry2 = Math.max(2.6, R * Math.abs(Math.cos(sim.theta)));
          g.save(); g.strokeStyle = '#f59e0b'; g.lineWidth = 4.2; g.beginPath(); g.ellipse(cx, cy, R, ry2, 0, 0, Math.PI * 2); g.stroke(); g.restore();
          txt(g, '线圈（绕水平轴转动）', cx, cy - R - 16, 9, C.muted, 'center', '600');
          txt(g, '刮半圈 = 简易换向器：半周通电，半周靠惯性', 14, 293, 8.8, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'power', label: '电源', value: 'on', options: [{ label: '断开', value: 'off' }, { label: '接通', value: 'on' }] },
        { type: 'buttons', id: 'scrape', label: '漆皮刮法', value: 'half', options: [{ label: '两端全刮', value: 'full' }, { label: '一端刮半圈', value: 'half' }] },
        { type: 'range', id: 'magnet', label: '磁铁强弱', min: 0.6, max: 1, step: 0.1, value: 0.8, unit: ' 倍' },
        { type: 'range', id: 'current', label: '电流', min: 0.6, max: 1.5, step: 0.1, value: 0.9, unit: ' A' },
        { type: 'range', id: 'turns', label: '线圈匝数', min: 8, max: 20, step: 1, value: 10, unit: ' 匝' }
      ],
      readouts: [
        { label: '线圈状态', value: function (s, m) { return m.state; } },
        { label: '瞬时转速', value: function (s, m) { return (Math.abs(sim.omega) * 60 / (2 * Math.PI)).toFixed(0); }, unit: '转/分' },
        { label: '漆皮刮法', value: function (s, m) { return m.scrapeText; } }
      ],
      compute: calc,
      note: '两端全刮：电流方向不变，线圈转过半圈后受力反向，只能来回摆动。一端全刮、一端刮半圈：线圈半周通电、半周靠惯性越过，相当于简易换向器，能持续转动。增强磁场、增大电流、增加匝数或减小摩擦，转速会变大；改变电流方向或磁场方向，转向反转。'
    });
  };

  /* ============================================================
     ph20-l6 磁怎样生出电
     ============================================================ */
  DEMOS['ph20-l6'] = function (container, ctx) {
    var H = 300;
    var live = { dirText: '不偏转', level: '无' };
    function calc(s) {
      var motion = s.motion || 'lr', who = s.who || 'conductor';
      var speed = Number(s.speed) || 3, strength = Number(s.strength) || 0.7;
      var motionText = motion === 'lr' ? (who === 'magnet' ? '磁体左右运动，导体静止' : '导体左右运动') : (motion === 'ud' ? (who === 'magnet' ? '磁体上下运动，导体静止' : '导体上下运动') : '导体和磁体都静止');
      var cutText = motion === 'lr' ? '有相对运动，切割磁感线' : '沿着磁感线方向，不切割';
      return { motion: motion, who: who, speed: speed, strength: strength, motionText: motionText, cutText: cutText };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: H, ariaLabel: '切换导体左右切割、上下运动或静止，切换导体运动或磁体运动，调节运动快慢和磁性强弱，观察灵敏电流计指针的偏转',
        draw: function (g, w, h, s, t) {
          var m = calc(s), motion = m.motion, who = m.who, speed = m.speed, strength = m.strength;
          var mx = w * 0.38, mw = clamp(w * 0.34, 80, 150), gx = w - 50, gy = 150, gR = 22;
          var phase = t * (0.8 + speed * 0.35), vel = Math.cos(phase);
          var amp = motion === 'lr' ? 12 + speed * 2.5 : (motion === 'ud' ? 8 + speed * 2 : 0);
          var shift = Math.sin(phase) * amp;
          var shiftX = motion === 'lr' ? shift : 0, shiftY = motion === 'ud' ? shift : 0;
          var magX = mx + (who === 'magnet' ? shiftX : 0), magY = who === 'magnet' ? shiftY : 0;
          var rodX = mx + (who === 'conductor' ? shiftX : 0), rodY = 145 + (who === 'conductor' ? shiftY : 0);
          var current = motion === 'lr' ? (who === 'magnet' ? -1 : 1) * vel * strength * (0.35 + speed * 0.13) : 0;
          if (motion !== 'lr') { live.dirText = '不偏转'; live.level = '无'; }
          else if (Math.abs(current) < 0.06) { live.dirText = '指针回零'; live.level = '很小'; }
          else { live.dirText = current > 0 ? '指针向右偏' : '指针向左偏'; live.level = Math.abs(current) > 0.62 ? '较大' : (Math.abs(current) > 0.3 ? '中等' : '较小'); }
          bg(g, w, h);
          txt(g, '磁怎样生出电', 14, 19, 14, C.ink, 'left', '800');
          tag(g, who === 'magnet' ? '磁体运动' : '导体运动', w - 12, 19, '#e0f2fe', '#0369a1', 10, 'right');
          tag(g, motion === 'lr' ? '左右运动（切割）' : (motion === 'ud' ? '上下运动（不切割）' : '静止'), 14, 40, motion === 'lr' ? '#dcfce7' : '#f1f5f9', motion === 'lr' ? '#047857' : '#475569', 9.5, 'left');
          var rodHalf = mw / 2 + 10;
          var reX = rodX + rodHalf, reY = rodY, leX = rodX - rodHalf, leY = rodY;
          g.save(); g.strokeStyle = '#64748b'; g.lineWidth = 2; g.lineCap = 'round';
          g.beginPath(); g.moveTo(reX, reY); g.bezierCurveTo(w - 100, reY, w - 100, gy - 10, w - 74, gy - 10); g.stroke();
          g.beginPath(); g.moveTo(leX, leY); g.bezierCurveTo(leX, 252, w - 130, 252, w - 74, gy + 12); g.stroke();
          g.restore();
          var topY = 58 + magY, botY = 206 + magY;
          [magX - mw / 3, magX, magX + mw / 3].forEach(function (xx) { g.save(); g.globalAlpha = 0.32 + 0.36 * strength; arr(g, xx, topY + 38, xx, botY - 6, C.blue, 1.6); g.restore(); });
          rr(g, magX - mw / 2, topY, mw, 30, 7, '#fecaca', '#94a3b8', 1.5);
          halo(g, 'N', magX, topY + 15, 15, '#b91c1c', 'center');
          rr(g, magX - mw / 2, botY, mw, 30, 7, '#bfdbfe', '#94a3b8', 1.5);
          halo(g, 'S', magX, botY + 15, 15, '#1d4ed8', 'center');
          txt(g, '磁体', magX, botY + 43, 9, C.muted, 'center', '600');
          rr(g, rodX - rodHalf, rodY - 6, rodHalf * 2, 12, 6, '#f59e0b', '#b45309', 1.6);
          txt(g, '导体棒', rodX, rodY - 17, 9, '#92400e', 'center', '700');
          circ(g, gx, gy, gR, 'rgba(255,255,255,0.96)', '#334155', 2);
          g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.2; g.beginPath(); g.arc(gx, gy, gR - 5, -Math.PI / 2 - 0.95, -Math.PI / 2 + 0.95); g.stroke(); g.restore();
          for (var k = -2; k <= 2; k++) { var aa = -Math.PI / 2 + k * 0.38; ln(g, gx + Math.cos(aa) * (gR - 8), gy + Math.sin(aa) * (gR - 8), gx + Math.cos(aa) * (gR - 5), gy + Math.sin(aa) * (gR - 5), '#64748b', 1.2); }
          var na = -Math.PI / 2 + clamp(current, -1, 1) * 0.75;
          ln(g, gx, gy, gx + Math.cos(na) * (gR - 7), gy + Math.sin(na) * (gR - 7), C.red, 2.4);
          circ(g, gx, gy, 3.2, '#334155');
          txt(g, '灵敏电流计', gx, gy + gR + 11, 9, C.muted, 'center', '700');
          txt(g, '闭合电路的一部分导体切割磁感线，产生感应电流', 14, h - 10, 8.8, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'motion', label: '运动方式', value: 'lr', options: [{ label: '左右运动', value: 'lr' }, { label: '上下运动', value: 'ud' }, { label: '静止', value: 'none' }] },
        { type: 'buttons', id: 'who', label: '谁在运动', value: 'conductor', options: [{ label: '导体', value: 'conductor' }, { label: '磁体', value: 'magnet' }] },
        { type: 'range', id: 'speed', label: '运动快慢', min: 1, max: 5, step: 1, value: 3, unit: ' 档' },
        { type: 'range', id: 'strength', label: '磁性强弱', min: 0.3, max: 1, step: 0.1, value: 0.7, unit: ' 倍' }
      ],
      readouts: [
        { label: '运动方式', value: function (s, m) { return m.motionText; } },
        { label: '是否切割磁感线', value: function (s, m) { return m.cutText; } },
        { label: '电流计指针（实时）', value: function () { return live.dirText; } },
        { label: '感应电流强弱（实时）', value: function () { return live.level; } }
      ],
      compute: calc,
      note: '产生感应电流的条件：电路闭合，且导体做切割磁感线运动。左右运动时导体切割磁感线，产生感应电流；上下运动时沿磁感线方向，不切割，不产生电流。感应电流方向与导体运动方向、磁场方向有关；运动越快、磁性越强，感应电流越大。'
    });
  };
})();
