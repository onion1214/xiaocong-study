/* 物理九全 第21-22章 知识点动画（电磁波及其应用 / 能源与可持续发展）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff', amber: '#D97706' };
  var FONT = "'Segoe UI', 'Microsoft YaHei', 'PingFang SC', sans-serif";
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };

  function supNum(n) {
    return String(n).split('').map(function (ch) { return SUP[ch] !== undefined ? SUP[ch] : ch; }).join('');
  }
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
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function tag(g, str, x, y, bgc, fg, size, anchor) {
    size = size || 10.5; g.font = '700 ' + size + 'px ' + FONT;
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
  function wave(g, x1, x2, y, amp, k, phase, color, width) {
    g.save(); g.strokeStyle = color || C.blue; g.lineWidth = width || 2; g.lineCap = 'round'; g.beginPath();
    for (var x = x1; x <= x2; x += 2) {
      var yy = y + Math.sin((x - x1) * k + phase) * amp;
      if (x === x1) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke(); g.restore();
  }
  function ring(g, x, y, r, color, t) {
    g.save(); g.globalAlpha = 0.45 + 0.35 * Math.sin(t * 4);
    g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  function fmtDelay(sec) {
    if (sec >= 1) return sec.toFixed(2) + ' s';
    if (sec >= 0.1) return sec.toFixed(2) + ' s';
    return (sec * 1000).toFixed(1) + ' ms';
  }
  function syncOut(api, units) {
    api.elements('[data-out]').forEach(function (out) {
      var id = out.getAttribute('data-out');
      if (api.state[id] === undefined) return;
      out.textContent = String(api.state[id]) + (units[id] || '');
    });
  }

  /* ============================================================
     ph21-l1 电磁波的海洋：调频率，看波长
     ============================================================ */
  DEMOS['ph21-l1'] = function (container, ctx) {
    var BANDS = [
      { key: 'radio', name: '无线电波', from: 5, to: 11.48, color: '#2563EB', lf: 8 },
      { key: 'ir', name: '红外线', from: 11.48, to: 14.6, color: '#EA580C', lf: 12.5 },
      { key: 'vis', name: '可见光', from: 14.6, to: 14.9, color: '#059669', lf: 14.7 },
      { key: 'uv', name: '紫外线', from: 14.9, to: 16.48, color: '#7C3AED', lf: 15.5 },
      { key: 'xray', name: 'X射线', from: 16.48, to: 19.48, color: '#0891B2', lf: 17.5 },
      { key: 'gamma', name: 'γ射线', from: 19.48, to: 20, color: '#DC2626', lf: 19.5 }
    ];
    function fmtF(f) {
      var e = Math.floor(Math.log10(f) + 1e-9), m = f / Math.pow(10, e);
      if (m >= 9.995) { m /= 10; e += 1; }
      return m.toFixed(1) + '×10' + supNum(e) + ' Hz';
    }
    function fmtL(lam) {
      if (lam >= 1000) return (lam / 1000).toFixed(2) + ' km';
      if (lam >= 1) return lam.toFixed(2) + ' m';
      if (lam >= 0.01) return (lam * 100).toFixed(1) + ' cm';
      if (lam >= 0.001) return (lam * 1000).toFixed(2) + ' mm';
      if (lam >= 1e-6) return (lam * 1e6).toFixed(1) + ' μm';
      var nm = lam * 1e9;
      return nm.toFixed(nm >= 10 ? 1 : nm >= 1 ? 2 : 3) + ' nm';
    }
    function bandOf(lf) {
      for (var i = 0; i < BANDS.length; i++) {
        var b = BANDS[i];
        if (i === BANDS.length - 1 || lf < b.to) return b;
      }
      return BANDS[0];
    }
    function calc(s) {
      var lf = clamp(Number(s.lf) || 8, 5, 20);
      var f = Math.pow(10, lf), lam = 3e8 / f, b = bandOf(lf);
      return { lf: lf, f: f, lam: lam, band: b, bandName: b.name, bandColor: b.color, fText: fmtF(f), lamText: fmtL(lam) };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 270, ariaLabel: '拖动频率滑块或点击波段按钮，观察波长随频率的变化以及它在电磁波谱上的位置',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '电磁波家族：频率越高，波长越短', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '真空中 c ≈ 3×10⁸ m/s', 14, 40, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, m.bandName, w - 12, 40, hexA(m.bandColor, 0.12), m.bandColor, 10.5, 'right');

          var wx1 = 62, wx2 = w - 18, wy = 96, amp = 18;
          var cycles = clamp(1 + (m.lf - 5) * 0.55, 1, 9);
          var cycPx = (wx2 - wx1) / cycles;
          rr(g, 10, wy - 28, 30, 28, 8, '#ede9fe', m.bandColor, 1.5);
          txt(g, '波源', 25, wy - 14, 9.5, m.bandColor, 'center', '800');
          for (var i = 0; i < 3; i++) {
            var ph = (t * 1.5 + i / 3) % 1;
            g.save(); g.globalAlpha = (1 - ph) * 0.75; g.strokeStyle = m.bandColor; g.lineWidth = 1.6;
            g.beginPath(); g.arc(42, wy, 6 + ph * 16, -0.65, 0.65); g.stroke(); g.restore();
          }
          ln(g, wx1 - 6, wy, wx2, wy, '#e2e8f0', 1.4);
          wave(g, wx1, wx2, wy, amp, (Math.PI * 2) / cycPx, -t * (2.2 + m.lf * 0.32), m.bandColor, 2.6);
          var bx1 = wx1 + 3, bx2 = bx1 + cycPx;
          ln(g, bx1, wy + amp + 13, bx2, wy + amp + 13, C.muted, 1.4);
          ln(g, bx1, wy + amp + 8, bx1, wy + amp + 18, C.muted, 1.4);
          ln(g, bx2, wy + amp + 8, bx2, wy + amp + 18, C.muted, 1.4);
          halo(g, 'λ = ' + m.lamText, (bx1 + bx2) / 2, wy + amp + 30, 11, m.bandColor, 'center', '800');

          var sx0 = 16, sx1 = w - 16, sy0 = 174, sh = 22, span = sx1 - sx0;
          BANDS.forEach(function (b) {
            var xA = sx0 + (b.from - 5) / 15 * span, xB = sx0 + (b.to - 5) / 15 * span;
            rr(g, xA + 0.5, sy0, Math.max(2, xB - xA - 1), sh, 4, hexA(b.color, 0.82));
          });
          BANDS.forEach(function (b) {
            var cx = sx0 + ((b.from + b.to) / 2 - 5) / 15 * span;
            if (b.key === 'vis' || b.key === 'gamma') {
              ln(g, cx, sy0 - 2, cx, sy0 - 8, hexA(b.color, 0.7), 1.2);
              halo(g, b.name, cx, sy0 - 17, 10, b.color, 'center', '800');
            } else {
              halo(g, b.name, cx, sy0 + sh + 15, 10, b.color, 'center', '800');
            }
          });
          var xm = sx0 + (m.lf - 5) / 15 * span;
          ln(g, xm, sy0 - 4, xm, sy0 + sh + 4, C.ink, 2.2);
          g.save(); g.fillStyle = C.ink; g.beginPath(); g.moveTo(xm - 5, sy0 - 13); g.lineTo(xm + 5, sy0 - 13); g.lineTo(xm, sy0 - 5); g.closePath(); g.fill(); g.restore();
          txt(g, '横轴：频率由低到高，波长由长到短', 14, 242, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'lf', label: '频率 f（10 的几次方 Hz，向右变高）', min: 5, max: 20, step: 0.1, value: 8, unit: '' }
      ],
      actions: [
        { id: 'radio', label: '无线电波', run: function (api) { api.setMany({ lf: 8 }); api.refresh(); } },
        { id: 'ir', label: '红外线', run: function (api) { api.setMany({ lf: 12.5 }); api.refresh(); } },
        { id: 'vis', label: '可见光', run: function (api) { api.setMany({ lf: 14.7 }); api.refresh(); } },
        { id: 'uv', label: '紫外线', run: function (api) { api.setMany({ lf: 15.5 }); api.refresh(); } },
        { id: 'xray', label: 'X射线', run: function (api) { api.setMany({ lf: 17.5 }); api.refresh(); } },
        { id: 'gamma', label: 'γ射线', run: function (api) { api.setMany({ lf: 19.5 }); api.refresh(); } }
      ],
      readouts: [
        { label: '频率 f', value: function (s, m) { return m.fText; } },
        { label: '波长 λ', value: function (s, m) { return m.lamText; } },
        { label: '所属波段', value: function (s, m) { return m.bandName; } },
        { label: '传播速度', value: function () { return 'c ≈ 3×10⁸ m/s'; } }
      ],
      compute: calc,
      onState: function (api) { syncOut(api, { lf: '' }); },
      note: '真空中所有电磁波的速度都相同，由 λ = c/f 可知：频率越高，波长越短。拖动滑块看波长变化，也可以点下面的按钮直接跳到某个波段。X 射线、γ 射线频率高、能量大，医院使用时都有严格防护；手机、Wi-Fi 用的无线电波频率低、功率小。'
    });
  };

  /* ============================================================
     ph21-l2 广播、电视和移动通信：信号怎样“骑”上电磁波
     ============================================================ */
  DEMOS['ph21-l2'] = function (container, ctx) {
    var MODES = {
      radio: { name: '无线电广播', route: '转声 → 调制 → 发射 → 接收 → 解调 → 还原', carrier: '音频信号搭在高频载波上，常用调幅或调频' },
      tv: { name: '电视', route: '图像 + 声音 → 调制 → 发射 → 接收 → 解调 → 还原', carrier: '图像信号和声音信号一起送，频率更高、频带更宽' },
      phone: { name: '移动通信（手机）', route: '手机 A → 基站 → 网络 → 基站 → 手机 B', carrier: '手机既是发射台又是接收台，靠基站转接' }
    };
    function calc(s) {
      var mode = s.mode || 'radio', phase = s.phase || 'both';
      var amp = clamp(Number(s.amp) || 3, 1, 5);
      var info = MODES[mode] || MODES.radio;
      var phaseText;
      if (mode === 'phone') {
        phaseText = phase === 'tx' ? '手机 A → 基站' : phase === 'rx' ? '基站 → 手机 B' : '经基站和网络转接';
      } else {
        phaseText = phase === 'tx' ? '发射端：调制、发射' : phase === 'rx' ? '接收端：调谐、解调与还原' : '全过程：发射 + 接收';
      }
      return { mode: mode, phase: phase, amp: amp, modeName: info.name, route: info.route, carrier: info.carrier, phaseText: phaseText };
    }
    function drawMic(g, cx, cy) {
      rr(g, cx - 7, cy - 14, 14, 20, 7, '#475569');
      for (var i = 0; i < 4; i++) ln(g, cx - 5, cy - 10 + i * 4, cx + 5, cy - 10 + i * 4, '#94a3b8', 1);
      g.save(); g.strokeStyle = '#475569'; g.lineWidth = 2; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, cy + 8, 9, 0.1, Math.PI - 0.1); g.stroke(); g.restore();
      ln(g, cx, cy + 17, cx, cy + 23, '#475569', 2);
      ln(g, cx - 7, cy + 23, cx + 7, cy + 23, '#475569', 2.2);
    }
    function drawCam(g, cx, cy) {
      rr(g, cx - 16, cy - 8, 30, 18, 5, '#334155');
      circ(g, cx - 9, cy + 1, 6, '#3b82f6', '#1d4ed8', 1.5);
      circ(g, cx - 9, cy + 1, 2, '#bfdbfe');
      rr(g, cx + 14, cy - 4, 5, 10, 2, '#334155');
      circ(g, cx + 4, cy - 4, 2.2, '#f87171');
    }
    function drawSpeaker(g, cx, cy, t, amp) {
      rr(g, cx - 16, cy - 11, 22, 22, 4, '#334155');
      g.save(); g.fillStyle = '#475569'; g.beginPath(); g.moveTo(cx + 6, cy - 6); g.lineTo(cx + 16, cy - 14); g.lineTo(cx + 16, cy + 14); g.lineTo(cx + 6, cy + 6); g.closePath(); g.fill(); g.restore();
      for (var i = 0; i < 3; i++) {
        var ph = (t * 0.9 + i / 3) % 1;
        g.save(); g.globalAlpha = 0.25 + 0.6 * (amp / 5) * (1 - ph * 0.6); g.strokeStyle = C.orange; g.lineWidth = 1.6;
        g.beginPath(); g.arc(cx + 14, cy, 5 + ph * 10, -0.6, 0.6); g.stroke(); g.restore();
      }
    }
    function drawTV(g, cx, cy) {
      rr(g, cx - 19, cy - 15, 38, 27, 4, '#1e293b');
      rr(g, cx - 15, cy - 12, 30, 21, 2, '#bae6fd');
      g.save(); g.fillStyle = '#86efac'; g.beginPath(); g.ellipse(cx + 2, cy + 8, 14, 8, 0, Math.PI, 0); g.fill(); g.restore();
      circ(g, cx - 7, cy - 4, 3.2, '#fde047');
      ln(g, cx - 8, cy + 12, cx - 12, cy + 18, '#334155', 2);
      ln(g, cx + 8, cy + 12, cx + 12, cy + 18, '#334155', 2);
    }
    function drawTower(g, x, topY, bottomY, color) {
      ln(g, x, topY, x, topY + 8, color, 2.4);
      ln(g, x - 9, bottomY, x, topY + 4, color, 2);
      ln(g, x + 9, bottomY, x, topY + 4, color, 2);
      var n = 4;
      for (var i = 1; i <= n; i++) {
        var yy = topY + 4 + (bottomY - topY - 4) * i / (n + 1);
        var half = 9 * (yy - topY - 4) / (bottomY - topY - 4);
        if (i < n) ln(g, x - half, yy, x + half, yy, color, 1.2);
      }
      circ(g, x, topY, 3.2, '#f59e0b', color, 1.2);
      for (var k = 0; k < 2; k++) {
        g.save(); g.strokeStyle = hexA(color, 0.55); g.lineWidth = 1.4;
        g.beginPath(); g.arc(x, topY, 8 + k * 6, -2.2, -0.9); g.stroke(); g.restore();
      }
    }
    function drawPhone(g, cx, cy, color) {
      rr(g, cx - 13, cy - 22, 26, 44, 6, '#1e293b');
      rr(g, cx - 10, cy - 18, 20, 34, 3, color);
      circ(g, cx, cy + 19, 1.9, '#94a3b8');
    }
    function boxGlow(g, x, y, w, h, color, t, on) {
      if (!on) return;
      g.save(); g.globalAlpha = 0.35 + 0.3 * Math.sin(t * 4); g.strokeStyle = color; g.lineWidth = 2.4;
      D.rr(g, x - 4, y - 4, w + 8, h + 8, 12); g.stroke(); g.restore();
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '切换广播、电视、手机和发射、接收阶段，观察声音信号被调制到载波上、再被解调还原，以及手机经基站转接的过程',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          var isTx = m.phase === 'tx' || m.phase === 'both';
          var isRx = m.phase === 'rx' || m.phase === 'both';
          txt(g, '信号怎样“骑”上电磁波', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.modeName, 14, 40, '#ede9fe', '#6d28d9', 10.5, 'left');
          tag(g, m.phaseText, w - 12, 40, '#e0f2fe', '#0369a1', 10.5, 'right');

          if (m.mode === 'phone') {
            var ax = Math.max(46, w * 0.13), bx = Math.min(w - 46, w * 0.87), baseX = w / 2, py = 100;
            var baseTop = 62, baseBot = 148;
            drawTower(g, baseX, baseTop, baseBot, '#64748b');
            drawPhone(g, ax, py, '#93c5fd');
            drawPhone(g, bx, py, '#86efac');
            txt(g, '手机 A', ax, 138, 10.5, C.ink, 'center', '800');
            txt(g, '手机 B', bx, 138, 10.5, C.ink, 'center', '800');
            txt(g, '说话 → 电磁波', ax, 153, 9.5, C.muted, 'center', '600');
            txt(g, '电磁波 → 声音', bx, 153, 9.5, C.muted, 'center', '600');
            var upPath = [[ax + 16, py], [baseX - 6, py]];
            var downPath = [[baseX + 6, py], [bx - 16, py]];
            if (isTx) { ln(g, upPath[0][0], py, upPath[1][0], py, '#fcd34d', 2); flowDots(g, upPath, t, 65, 15, '#f59e0b', 2.6); ring(g, ax, py, 26, C.orange, t); }
            if (isRx) { ln(g, downPath[0][0], py, downPath[1][0], py, '#86efac', 2); flowDots(g, downPath, t, 65, 15, C.green, 2.6); ring(g, bx, py, 26, C.green, t); }
            ring(g, baseX, 108, 34, C.purple, t);
            txt(g, '基站', baseX + 16, 158, 10.5, C.sub, 'left', '800');
            ln(g, baseX, baseBot, baseX, 178, '#94a3b8', 2);
            flowDots(g, [[baseX, baseBot], [baseX, 176]], t, 45, 13, '#94a3b8', 2.2);
            var nx = w * 0.24, nw = w * 0.52;
            rr(g, nx, 178, nw, 46, 10, '#ffffff', '#cbd5e1', 1.4);
            txt(g, '通信网络', w / 2, 194, 11.5, C.ink, 'center', '800');
            txt(g, '交换中心 · 光缆 / 微波', w / 2, 210, 9.5, C.sub, 'center', '600');
            txt(g, '手机通话靠基站和网络转接，不是两部手机直接对讲', 14, 254, 10, C.muted, 'left', '600');
            txt(g, '示意：声音先变成电信号，再调制到电磁波上', 14, 272, 9.5, C.muted, 'left', '600');
            return;
          }

          var iconX = 14, iconW = 52, iconCx = iconX + iconW / 2, boxY = 64, boxH = 44;
          var modX = Math.max(iconX + iconW + 34, w * 0.33);
          var modW = Math.min(150, w - modX - 80);
          var towerX = w - 36;
          rr(g, iconX, boxY, iconW, boxH, 10, '#ffffff', '#cbd5e1', 1.2);
          if (m.mode === 'tv') drawCam(g, iconCx, 86); else drawMic(g, iconCx, 85);
          txt(g, m.mode === 'tv' ? '摄像机' : '话筒', iconCx, 56, 10.5, C.sub, 'center', '800');
          arr(g, iconX + iconW + 3, 86, modX - 5, 86, '#94a3b8', 2);
          rr(g, modX, boxY, modW, boxH, 10, '#ffffff', '#c4b5fd', 1.5);
          txt(g, '调制', modX + 8, 73, 9.5, C.purple, 'left', '800');
          g.save(); g.strokeStyle = C.purple; g.lineWidth = 1.8; g.beginPath();
          for (var mx = modX + 8; mx <= modX + modW - 8; mx += 1.5) {
            var env = 0.4 + 0.6 * Math.abs(Math.sin((mx - modX) * 0.045 - t * 2));
            var my = 90 + Math.sin((mx - modX) * 0.6 + t * 9) * env * (3 + m.amp * 1.3);
            if (mx === modX + 8) g.moveTo(mx, my); else g.lineTo(mx, my);
          }
          g.stroke(); g.restore();
          txt(g, '调制器', modX + modW / 2, 56, 10.5, C.sub, 'center', '800');
          arr(g, modX + modW + 4, 86, towerX - 14, 86, '#94a3b8', 2);
          drawTower(g, towerX, 54, 118, '#64748b');
          txt(g, '发射天线', towerX, 132, 10, C.sub, 'center', '800');

          var wx1 = 50, wx2 = towerX - 12, wvy = 162;
          ln(g, towerX, 118, towerX, wvy, '#c4b5fd', 1.4, [4, 4]);
          ln(g, wx2, wvy, towerX, wvy, '#c4b5fd', 1.4, [4, 4]);
          g.save(); g.strokeStyle = '#7C3AED'; g.lineWidth = 2; g.beginPath();
          for (var wx = wx1; wx <= wx2; wx += 2) {
            var wenv = 0.35 + 0.65 * Math.abs(Math.sin((wx - wx1) * 0.024 + t * 1.6));
            var wyy = wvy + Math.sin((wx - wx1) * 0.5 + t * 9) * wenv * (5 + m.amp * 2.2);
            if (wx === wx1) g.moveTo(wx, wyy); else g.lineTo(wx, wyy);
          }
          g.stroke(); g.restore();
          ln(g, 40, wvy, wx1, wvy, '#c4b5fd', 1.4, [4, 4]);
          drawTower(g, 40, 150, 240, '#64748b');
          txt(g, '接收天线', 40, 142, 10, C.sub, 'center', '800');
          halo(g, m.mode === 'tv' ? '电磁波：高频载波带着图像和声音信号' : '电磁波：高频载波带着音频信号', 62, 188, 10, C.purple, 'left', '700');
          var demodX = Math.max(84, w * 0.32);
          var modW2 = Math.min(150, w - demodX - 78);
          var demodCx = demodX + modW2 / 2;
          var dstCx = w - 42;
          arr(g, 50, 227, demodX - 5, 227, '#94a3b8', 2);
          rr(g, demodX, 204, modW2, 46, 10, '#ffffff', '#bbf7d0', 1.5);
          txt(g, '解调', demodX + 8, 214, 9.5, C.green, 'left', '800');
          g.save(); g.strokeStyle = C.orange; g.lineWidth = 2; g.beginPath();
          for (var dx = demodX + 8; dx <= demodX + modW2 - 8; dx += 1.5) {
            var dy = 230 + Math.sin((dx - demodX) * 0.14 + t * 6) * (2 + m.amp * 1.4);
            if (dx === demodX + 8) g.moveTo(dx, dy); else g.lineTo(dx, dy);
          }
          g.stroke(); g.restore();
          arr(g, demodX + modW2 + 4, 227, dstCx - 22, 227, '#94a3b8', 2);
          if (m.mode === 'tv') drawTV(g, dstCx, 227); else drawSpeaker(g, dstCx, 227, t, m.amp);
          txt(g, '解调器', demodCx, 264, 10, C.sub, 'center', '800');
          txt(g, m.mode === 'tv' ? '电视机' : '扬声器', dstCx, 264, 10, C.sub, 'center', '800');
          if (isTx) {
            boxGlow(g, modX, boxY, modW, boxH, C.orange, t, true);
            flowDots(g, [[iconX + iconW + 4, 86], [modX - 2, 86], [modX + modW + 2, 86], [towerX - 16, 86]], t, 65, 15, '#f59e0b', 2.4);
          }
          if (isRx) {
            boxGlow(g, demodX, 204, modW2, 46, C.green, t, true);
            flowDots(g, [[52, 227], [demodX - 2, 227], [demodX + modW2 + 2, 227], [dstCx - 24, 227]], t, 65, 15, C.green, 2.4);
          }
          txt(g, m.mode === 'tv' ? '摄像机 → 调制 → 发射 → 接收 → 解调 → 还原' : '话筒 → 调制 → 发射 → 接收 → 解调 → 还原', 14, 286, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '传输方式', value: 'radio', options: [{ label: '无线电广播', value: 'radio' }, { label: '电视', value: 'tv' }, { label: '手机', value: 'phone' }] },
        { type: 'buttons', id: 'phase', label: '观察哪一段', value: 'both', options: [{ label: '发射', value: 'tx' }, { label: '接收', value: 'rx' }, { label: '全过程', value: 'both' }] },
        { type: 'range', id: 'amp', label: '声音大小（音频幅度）', min: 1, max: 5, step: 1, value: 3, unit: ' 级' }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'radio', phase: 'both', amp: 3 }); api.refresh(); } }
      ],
      readouts: [
        { label: '传输方式', value: function (s, m) { return m.modeName; } },
        { label: '信号路线', value: function (s, m) { return m.route; } },
        { label: '正在观察', value: function (s, m) { return m.phaseText; } },
        { label: '音频幅度', value: function (s, m) { return m.amp; }, unit: '级' }
      ],
      compute: calc,
      onState: function (api) { syncOut(api, { amp: ' 级' }); },
      note: '音频电信号的频率只有几十赫兹到几千赫兹，很难直接远距离发射，所以要“骑”到高频载波上：这就是调制。接收端先调谐选出要听的频率，再解调、还原成声音或画面。手机之间并不直接对讲，声音先到基站，再经通信网络转接。'
    });
  };

  /* ============================================================
     ph21-l3 卫星通信和光纤通信：信号的两条远路
     ============================================================ */
  DEMOS['ph21-l3'] = function (container, ctx) {
    function calc(s) {
      var mode = s.mode === 'fiber' ? 'fiber' : 'sat';
      var alt = clamp(Number(s.alt) || 36000, 5000, 36000);
      var len = clamp(Number(s.len) || 1000, 500, 12000);
      var bend = s.bend === undefined || s.bend === '' ? 2 : clamp(Number(s.bend), 0, 10);
      var satDelay = 2 * alt * 1000 / 3e8;
      var fiberDelay = len * (1 + bend * 0.02) * 1000 / 2e8;
      var delay = mode === 'sat' ? satDelay : fiberDelay;
      return {
        mode: mode, alt: alt, len: len, bend: bend,
        modeName: mode === 'sat' ? '卫星通信' : '光纤通信',
        delayText: fmtDelay(delay),
        satDelayText: fmtDelay(satDelay), fiberDelayText: fmtDelay(fiberDelay),
        capLevel: mode === 'sat' ? 0.28 : 0.95,
        capacityText: mode === 'sat' ? '一颗卫星：转发多路广播、电视和电话' : '一根光纤：可同时传成千上万路',
        pathText: mode === 'sat' ? '地面站 → 卫星 → 地面站（上行 + 下行）' : '激光在纤芯中不断全反射，沿光缆前进'
      };
    }
    function capBar(g, w, h, m) {
      var x = 14, y = h - 34, bw = w - 28;
      rr(g, x, y, bw, 26, 8, 'rgba(255,255,255,0.94)', '#e2e8f0', 1);
      txt(g, '容量（示意）', x + 9, y + 13, 9.5, C.muted, 'left', '700');
      var tx = x + 74, tw = bw - 84;
      rr(g, tx, y + 8, tw, 10, 5, '#e2e8f0');
      rr(g, tx, y + 8, Math.max(6, tw * m.capLevel), 10, 5, m.mode === 'sat' ? C.blue : C.green);
    }
    function drawSatIcon(g, x, y) {
      g.save();
      rr(g, x - 31, y - 6, 18, 12, 2, '#a78bfa', '#6d28d9', 1.2);
      rr(g, x + 13, y - 6, 18, 12, 2, '#a78bfa', '#6d28d9', 1.2);
      ln(g, x - 25, y - 6, x - 25, y + 6, '#6d28d9', 0.8); ln(g, x - 19, y - 6, x - 19, y + 6, '#6d28d9', 0.8);
      ln(g, x + 19, y - 6, x + 19, y + 6, '#6d28d9', 0.8); ln(g, x + 25, y - 6, x + 25, y + 6, '#6d28d9', 0.8);
      rr(g, x - 10, y - 8, 20, 16, 4, '#ede9fe', '#7C3AED', 1.5);
      ln(g, x, y + 8, x, y + 15, '#7C3AED', 1.6);
      circ(g, x, y + 16, 2.6, '#f59e0b');
      g.restore();
    }
    function drawStation(g, x, y, label) {
      ln(g, x, y, x, y - 12, '#475569', 2.4);
      g.save(); g.fillStyle = '#e0f2fe'; g.strokeStyle = C.blue; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(x, y - 14, 9, 5, -0.5, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
      txt(g, label, x, y + 15, 9.5, C.sub, 'center', '700');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 312, ariaLabel: '切换卫星通信和光纤通信，调节卫星高度、光缆长度和弯曲程度，观察信号路径、延迟和传输容量的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '卫星与光纤：信号的两条远路', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.modeName, 14, 40, m.mode === 'sat' ? '#ede9fe' : '#dcfce7', m.mode === 'sat' ? '#6d28d9' : '#166534', 10.5, 'left');
          if (m.mode === 'sat') {
            tag(g, (m.alt >= 35000 ? '同步轨道 ' : '高度 ') + m.alt + ' km', w - 12, 40, '#e0f2fe', '#0369a1', 10.5, 'right');
            var earthY = function (x) { return 280 - 50 * Math.sin(Math.PI * clamp(x / w, 0, 1)); };
            // 地球
            g.save(); g.beginPath(); g.moveTo(0, h); g.lineTo(0, earthY(0));
            for (var xx = 0; xx <= w; xx += 6) g.lineTo(xx, earthY(xx));
            g.lineTo(w, h); g.closePath();
            var eg = g.createLinearGradient(0, 230, 0, 312);
            eg.addColorStop(0, '#dbeafe'); eg.addColorStop(1, '#bfdbfe');
            g.fillStyle = eg; g.fill(); g.restore();
            g.save(); g.strokeStyle = '#93c5fd'; g.lineWidth = 2; g.beginPath();
            for (xx = 0; xx <= w; xx += 6) { if (xx === 0) g.moveTo(xx, earthY(xx)); else g.lineTo(xx, earthY(xx)); }
            g.stroke(); g.restore();
            var sideX = w * 0.22, sideY = earthY(sideX), satY = lerp(152, 78, Math.sqrt(clamp(m.alt / 36000, 0, 1)));
            var satX = w / 2, aX = w * 0.22, aY = earthY(aX), bX = w * 0.78, bY = earthY(bX);
            // 覆盖范围示意
            g.save(); g.fillStyle = 'rgba(124,58,237,0.07)';
            g.beginPath(); g.moveTo(satX, satY); g.lineTo(6, earthY(6)); g.lineTo(w - 6, earthY(w - 6)); g.closePath(); g.fill(); g.restore();
            ln(g, aX, aY, satX, satY, '#c4b5fd', 1.6, [5, 5]);
            ln(g, satX, satY, bX, bY, '#c4b5fd', 1.6, [5, 5]);
            flowDots(g, [[aX, aY], [satX, satY], [bX, bY]], t, 90, 32, '#f59e0b', 2.4);
            flowDots(g, [[bX, bY], [satX, satY], [aX, aY]], t, 90, 36, C.blue, 2.0);
            ring(g, satX, satY, 22, C.purple, t);
            drawSatIcon(g, satX, satY);
            txt(g, '通信卫星', satX, satY - 20, 10.5, '#6d28d9', 'center', '800');
            drawStation(g, aX, aY, '地面站 A');
            drawStation(g, bX, bY, '地面站 B');
            txt(g, '示意，不按比例', w - 14, 62, 9, C.muted, 'right', '600');
            txt(g, '信号：地面站 → 卫星 → 地面站（上行 + 下行）', 14, 84, 10, C.sub, 'left', '700');
          } else {
            tag(g, '光缆 ' + m.len + ' km', w - 12, 40, '#e0f2fe', '#0369a1', 10.5, 'right');
            var fx1 = 52, fx2 = w - 42, fy = 152;
            var centerY = function (x) { var u = (x - fx1) / (fx2 - fx1); return fy + m.bend * 4.5 * Math.sin(u * Math.PI * 2); };
            var trace = function (width, color) {
              g.save(); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
              for (var x = fx1; x <= fx2; x += 4) { var y = centerY(x); if (x === fx1) g.moveTo(x, y); else g.lineTo(x, y); }
              g.stroke(); g.restore();
            };
            trace(34, '#bfdbfe'); trace(30, '#e0f2fe'); trace(12, '#7dd3fc');
            var n = Math.max(6, Math.round((fx2 - fx1) / 20));
            var pts = [];
            for (var k = 0; k <= n; k++) {
              var rx = fx1 + (fx2 - fx1) * k / n;
              pts.push([rx, centerY(rx) + (k % 2 === 0 ? -6 : 6)]);
            }
            g.save(); g.strokeStyle = 'rgba(245,158,11,0.35)'; g.lineWidth = 5; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
            pts.forEach(function (p, i) { if (i === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); });
            g.stroke(); g.restore();
            g.save(); g.strokeStyle = '#f59e0b'; g.lineWidth = 1.8; g.lineJoin = 'round'; g.beginPath();
            pts.forEach(function (p, i) { if (i === 0) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); });
            g.stroke(); g.restore();
            for (var bi = 1; bi < pts.length - 1; bi++) circ(g, pts[bi][0], pts[bi][1], 2.2, '#ffffff', '#f59e0b', 1.2);
            flowDots(g, pts, t, 85, 21, '#f59e0b', 2.4);
            // 激光器和接收端
            rr(g, 10, fy - 18, 36, 36, 8, '#fef3c7', '#f59e0b', 1.5);
            txt(g, '激光', 28, fy, 10, '#b45309', 'center', '800');
            rr(g, w - 40, fy - 18, 32, 36, 8, '#dcfce7', '#059669', 1.5);
            txt(g, '接收', w - 24, fy, 10, '#166534', 'center', '800');
            txt(g, '光导纤维：纤芯在内，包层在外；光在界面不断全反射', 52, 76, 10, C.orange, 'left', '700');
            txt(g, '弯曲越大，光走的路程略长，延迟稍增', 14, 240, 10, C.muted, 'left', '600');
          }
          capBar(g, w, h, m);
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '通信方式', value: 'sat', options: [{ label: '卫星通信', value: 'sat' }, { label: '光纤通信', value: 'fiber' }] },
        { type: 'range', id: 'alt', label: '卫星高度（卫星模式）', min: 5000, max: 36000, step: 1000, value: 36000, unit: ' km' },
        { type: 'range', id: 'len', label: '光缆长度（光纤模式）', min: 500, max: 12000, step: 500, value: 1000, unit: ' km' },
        { type: 'range', id: 'bend', label: '光纤弯曲程度（光纤模式）', min: 0, max: 10, step: 1, value: 2, unit: ' 级' }
      ],
      actions: [
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'sat', alt: 36000, len: 1000, bend: 2 }); api.refresh(); } }
      ],
      readouts: [
        { label: '当前方式延迟', value: function (s, m) { return m.delayText; } },
        { label: '卫星链路延迟', value: function (s, m) { return m.satDelayText; } },
        { label: '光缆链路延迟', value: function (s, m) { return m.fiberDelayText; } },
        { label: '传输容量', value: function (s, m) { return m.capacityText; } }
      ],
      compute: calc,
      onState: function (api) { syncOut(api, { alt: ' km', len: ' km', bend: ' 级' }); },
      note: '卫星通信覆盖广、距离远，但信号要“上天再下地”：同步卫星高度约 3.6×10⁴ km，往返约 0.24 s。光纤通信让激光在纤芯与包层的界面不断全反射，容量大、损耗小、不受电磁干扰；1000 km 光缆的延迟约 5 ms。卫星链路延迟按当前“卫星高度”算往返，光缆延迟按当前长度和弯曲程度估算；图中为示意，不按比例。'
    });
  };

  /* ============================================================
     ph22-l1 能源利用的现状和面临的挑战：能源结构与排放、年限
     ============================================================ */
  DEMOS['ph22-l1'] = function (container, ctx) {
    var SOURCES = [
      { k: 'coal', name: '煤炭', short: '煤', color: '#475569', factor: 2.6, reserve: 1400, def: 55 },
      { k: 'oil', name: '石油', short: '石油', color: '#92400E', factor: 2.0, reserve: 260, def: 18 },
      { k: 'gas', name: '天然气', short: '天然气', color: '#F59E0B', factor: 1.3, reserve: 160, def: 8 },
      { k: 'hydro', name: '水能', short: '水能', color: '#0891B2', factor: 0.05, reserve: 0, def: 7 },
      { k: 'wind', name: '风能', short: '风能', color: '#38BDF8', factor: 0.05, reserve: 0, def: 5 },
      { k: 'solar', name: '光伏', short: '光伏', color: '#EAB308', factor: 0.07, reserve: 0, def: 3 },
      { k: 'nuclear', name: '核能', short: '核能', color: '#7C3AED', factor: 0.05, reserve: 0, def: 4 }
    ];
    var BASE_CO2 = 108.5;
    function calc(s) {
      var d = clamp(Number(s.demand) || 57, 30, 80);
      var raw = SOURCES.map(function (src) { var v = Number(s[src.k]); return isFinite(v) && v > 0 ? v : 0; });
      var sum = 0; raw.forEach(function (v) { sum += v; });
      if (sum <= 0) { raw = SOURCES.map(function (src) { return src.def; }); sum = 0; raw.forEach(function (v) { sum += v; }); }
      var shares = raw.map(function (v) { return v / sum; });
      var clean = 0, fossil = 0, weighted = 0, reserves = 0;
      SOURCES.forEach(function (src, i) {
        var sh = shares[i];
        if (src.reserve > 0) { fossil += sh; reserves += src.reserve; } else { clean += sh; }
        weighted += sh * src.factor;
      });
      var co2 = d * weighted;
      var years = reserves / (d * Math.max(fossil, 0.0001));
      return {
        d: d, shares: shares, cleanPct: clean * 100, co2: co2, co2Text: co2.toFixed(1),
        years: years, yearsText: years >= 300 ? '300+' : years.toFixed(0),
        yearsFrac: clamp(years / 100, 0, 1), deltaCo2: co2 - BASE_CO2,
        shareText: shares.map(function (sh) { return Math.round(sh * 100); })
      };
    }
    var PRESETS = {
      now: { demand: 57, coal: 55, oil: 18, gas: 8, hydro: 7, wind: 5, solar: 3, nuclear: 4 },
      fast: { demand: 54, coal: 35, oil: 15, gas: 8, hydro: 9, wind: 12, solar: 13, nuclear: 8 },
      deep: { demand: 46, coal: 18, oil: 9, gas: 6, hydro: 10, wind: 21, solar: 24, nuclear: 12 }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 280, ariaLabel: '拖动各种能源的比例和总需求，观察清洁能源占比、二氧化碳排放和化石能源可用年限的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '能源结构一变，排放和年限跟着变', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '总需求 ' + m.d + ' 亿吨标准煤', 14, 40, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '清洁能源 ' + m.cleanPct.toFixed(0) + '%', w - 12, 40, '#dcfce7', '#166534', 10.5, 'right');
          var x0 = 14, x1 = w - 14, by = 64, bh = 28, span = x1 - x0, acc = 0;
          SOURCES.forEach(function (src, i) {
            var sx = x0 + span * acc, sw = span * m.shares[i]; acc += m.shares[i];
            if (sw > 0.5) rr(g, sx + 0.5, by, Math.max(1, sw - 1), bh, 4, src.color);
          });
          acc = 0;
          SOURCES.forEach(function (src, i) {
            var sx = x0 + span * acc, sw = span * m.shares[i]; acc += m.shares[i];
            if (sw >= 44) txt(g, src.short + ' ' + m.shareText[i] + '%', sx + sw / 2, by + bh / 2 + 0.5, 10, src.k === 'solar' ? '#422006' : '#ffffff', 'center', '800');
          });
          var colW = (w - 28) / 4;
          SOURCES.forEach(function (src, i) {
            var row = i < 4 ? 0 : 1, col = i < 4 ? i : i - 4;
            var lx = 16 + col * colW, ly = 110 + row * 17;
            circ(g, lx + 4, ly, 4, src.color);
            txt(g, src.short + ' ' + m.shareText[i] + '%', lx + 12, ly + 0.5, 9.5, C.sub, 'left', '700');
          });
          var cardY = 148, cardH = 92, gap = 10, cardW = (w - 28 - gap) / 2;
          var lx0 = 14, rx0 = 14 + cardW + gap;
          rr(g, lx0, cardY, cardW, cardH, 10, '#ffffff', '#e2e8f0', 1.2);
          rr(g, rx0, cardY, cardW, cardH, 10, '#ffffff', '#e2e8f0', 1.2);
          txt(g, '每年 CO₂ 排放', lx0 + 10, cardY + 17, 9.5, C.muted, 'left', '700');
          for (var p = 0; p < 3; p++) {
            var ph = (t * 0.35 + p / 3) % 1;
            g.save(); g.globalAlpha = (1 - ph) * Math.min(1, m.co2 / 110) * 0.45;
            circ(g, lx0 + cardW - 22 + Math.sin(ph * 5 + p) * 4, cardY + 34 - ph * 16, 3 + ph * 3, '#94a3b8');
            g.restore();
          }
          var co2Color = m.deltaCo2 > 0.5 ? C.red : m.deltaCo2 < -0.5 ? C.green : C.ink;
          txt(g, m.co2Text, lx0 + 10, cardY + 49, 22, co2Color, 'left', '800');
          g.font = '800 22px ' + FONT;
          txt(g, '亿吨', lx0 + 14 + g.measureText(m.co2Text).width, cardY + 53, 9.5, C.sub, 'left', '700');
          var deltaText = Math.abs(m.deltaCo2) < 0.5 ? '与现状持平' : m.deltaCo2 > 0 ? '多排 ' + m.deltaCo2.toFixed(1) + ' 亿吨' : '少排 ' + Math.abs(m.deltaCo2).toFixed(1) + ' 亿吨';
          txt(g, deltaText, lx0 + 10, cardY + 82, 9.5, m.deltaCo2 > 0.5 ? C.red : m.deltaCo2 < -0.5 ? C.green : C.muted, 'left', '700');
          txt(g, '化石能源还能用', rx0 + 10, cardY + 17, 9.5, C.muted, 'left', '700');
          var yrColor = m.years >= 60 ? C.green : m.years >= 35 ? C.amber : C.red;
          txt(g, m.yearsText, rx0 + 10, cardY + 49, 22, yrColor, 'left', '800');
          g.font = '800 22px ' + FONT;
          txt(g, '年', rx0 + 14 + g.measureText(m.yearsText).width, cardY + 53, 9.5, C.sub, 'left', '700');
          var barX = rx0 + 10, barW = cardW - 20;
          rr(g, barX, cardY + 65, barW, 7, 3.5, '#e2e8f0');
          rr(g, barX, cardY + 65, Math.max(4, barW * m.yearsFrac), 7, 3.5, yrColor);
          txt(g, '按当前使用速度估算', rx0 + 10, cardY + 84, 9, C.muted, 'left', '600');
          txt(g, '简化示意模型：用来看清结构变化带来的趋势', 14, 264, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'demand', label: '能源总需求', min: 30, max: 80, step: 1, value: 57, unit: ' 亿吨标准煤' },
        { type: 'range', id: 'coal', label: '煤炭（相对份额）', min: 0, max: 100, step: 1, value: 55, unit: ' 份' },
        { type: 'range', id: 'oil', label: '石油（相对份额）', min: 0, max: 100, step: 1, value: 18, unit: ' 份' },
        { type: 'range', id: 'gas', label: '天然气（相对份额）', min: 0, max: 100, step: 1, value: 8, unit: ' 份' },
        { type: 'range', id: 'hydro', label: '水能（相对份额）', min: 0, max: 100, step: 1, value: 7, unit: ' 份' },
        { type: 'range', id: 'wind', label: '风能（相对份额）', min: 0, max: 100, step: 1, value: 5, unit: ' 份' },
        { type: 'range', id: 'solar', label: '光伏（相对份额）', min: 0, max: 100, step: 1, value: 3, unit: ' 份' },
        { type: 'range', id: 'nuclear', label: '核能（相对份额）', min: 0, max: 100, step: 1, value: 4, unit: ' 份' }
      ],
      actions: [
        { id: 'now', label: '回到现状', run: function (api) { api.setMany(PRESETS.now); api.refresh(); } },
        { id: 'fast', label: '加快转型', run: function (api) { api.setMany(PRESETS.fast); api.refresh(); } },
        { id: 'deep', label: '深度低碳', run: function (api) { api.setMany(PRESETS.deep); api.refresh(); } }
      ],
      readouts: [
        { label: '总需求', value: function (s, m) { return m.d; }, unit: '亿吨标准煤' },
        { label: '清洁能源占比', value: function (s, m) { return m.cleanPct.toFixed(0); }, unit: '%' },
        { label: '每年 CO₂ 排放', value: function (s, m) { return m.co2Text; }, unit: '亿吨' },
        { label: '化石能源可用', value: function (s, m) { return m.yearsText; }, unit: '年' }
      ],
      compute: calc,
      onState: function (api) { syncOut(api, { demand: ' 亿吨标准煤', coal: ' 份', oil: ' 份', gas: ' 份', hydro: ' 份', wind: ' 份', solar: ' 份', nuclear: ' 份' }); },
      note: '拖动滑块改变各种能源的相对份额（相加后自动折算成百分比）和总需求。模型里，煤炭、石油、天然气每吨标准煤分别排放约 2.6、2.0、1.3 吨二氧化碳，水能、风能、光伏和核能运行时不排放二氧化碳；化石能源总储量按约 1820 亿吨标准煤估算。“可用年限”= 化石能源储量 ÷ 每年的化石能源消耗量。数值是便于比较的简化估算，不是精确预测。'
    });
  };

  /* ============================================================
     ph22-l2 新能源的发展：新能源家庭（社区微电网）谁在发电
     ============================================================ */
  DEMOS['ph22-l2'] = function (container, ctx) {
    var WEATHER = { sunny: { name: '晴天', f: 1.0 }, cloudy: { name: '多云', f: 0.5 }, rainy: { name: '阴雨', f: 0.15 } };
    var WIND = { strong: { name: '有风', f: 1.0 }, breeze: { name: '微风', f: 0.45 }, calm: { name: '无风', f: 0.08 } };
    var CO2_FACTOR = 0.6, CHARGE_RATE = 2, DISCHARGE_RATE = 2;
    function calc(s) {
      var weather = WEATHER[s.weather] ? s.weather : 'sunny';
      var windiness = WIND[s.windiness] ? s.windiness : 'strong';
      var hv = Number(s.hour); if (!isFinite(hv)) hv = 12;
      var hour = clamp(Math.round(hv), 0, 23);
      var pv = clamp(Number(s.pv) || 0, 0, 10);
      var windcap = clamp(Number(s.windcap) || 0, 0, 10);
      var nuke = clamp(Number(s.nuke) || 0, 0, 10);
      var cap = clamp(Number(s.storage) || 0, 0, 20);
      var load = clamp(Number(s.load) || 3, 1, 8);
      var wf = WEATHER[weather].f, wdf = WIND[windiness].f;
      function sunAt(h) { return h > 6 && h < 18 ? Math.sin(Math.PI * (h - 6) / 12) : 0; }
      function genAt(h) {
        var wind = windcap * wdf * (0.9 + 0.1 * Math.sin(h * 0.7 + 1.2));
        return Math.max(0, pv * sunAt(h) * wf + wind + nuke);
      }
      var batt = 0.25 * cap, totalGen = 0, totalGrid = 0, totalExport = 0, totalLoad = load * 24;
      var perHour = [], curGen = 0, battNow = batt, maxGen = load;
      for (var h = 0; h < 24; h++) {
        var gen = genAt(h), surplus = gen - load, grid = 0, charge = 0, discharge = 0, exp = 0;
        if (surplus >= 0) {
          charge = Math.min(surplus, CHARGE_RATE, cap - batt);
          batt += charge; exp = surplus - charge;
        } else {
          var need = -surplus;
          discharge = Math.min(need, DISCHARGE_RATE, batt);
          batt -= discharge; grid = need - discharge;
        }
        totalGen += gen; totalGrid += grid; totalExport += exp;
        perHour.push(gen);
        if (gen > maxGen) maxGen = gen;
        if (h === hour) { curGen = gen; battNow = batt; }
      }
      var co2 = totalGrid * CO2_FACTOR;
      var cleanPct = totalLoad > 0 ? clamp((totalLoad - totalGrid) / totalLoad * 100, 0, 100) : 0;
      var stability = totalGrid <= 0.5 ? '稳定：清洁电够用' : totalGrid <= totalLoad * 0.15 ? '基本稳定：电网兜底' : '偏紧：依赖电网补充';
      return {
        weather: weather, windiness: windiness, hour: hour, pv: pv, windcap: windcap, nuke: nuke, cap: cap, load: load,
        curGen: curGen, battNow: battNow, totalGen: totalGen, totalGrid: totalGrid, co2: co2, cleanPct: cleanPct,
        stability: stability, perHour: perHour, maxGen: maxGen, wf: wf, wdf: wdf
      };
    }
    function drawCloud(g, x, y, alpha, dark) {
      g.save(); g.globalAlpha = alpha; g.fillStyle = dark ? '#94a3b8' : '#ffffff';
      circ(g, x - 14, y + 4, 10, g.fillStyle); circ(g, x, y - 2, 13, g.fillStyle);
      circ(g, x + 16, y + 4, 10, g.fillStyle); rr(g, x - 22, y + 4, 44, 11, 6, g.fillStyle);
      g.restore();
    }
    function drawTurbine(g, x, baseY, hgt, r, ang) {
      ln(g, x, baseY, x, baseY - hgt, '#e2e8f0', 3);
      g.save(); g.translate(x, baseY - hgt); g.rotate(ang);
      for (var b = 0; b < 3; b++) {
        g.rotate(Math.PI * 2 / 3);
        g.fillStyle = '#f1f5f9'; g.strokeStyle = '#94a3b8'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(r, -3.2); g.lineTo(r, 3.2); g.closePath(); g.fill(); g.stroke();
      }
      circ(g, 0, 0, 3, '#f59e0b'); g.restore();
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '切换天气和风况、调整光伏、风电、稳定电源、储能和用电负荷，观察一天中各小时的发电、储能、碳排放和供电稳定性',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '新能源家庭：谁在发电？', 14, 18, 14, C.ink, 'left', '800');
          var hh = (m.hour < 10 ? '0' : '') + m.hour;
          tag(g, '当前 ' + hh + ':00', 14, 40, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '发电 ' + m.curGen.toFixed(1) + ' kW', w - 12, 40, m.curGen >= m.load ? '#dcfce7' : '#fee2e2', m.curGen >= m.load ? '#166534' : '#b91c1c', 10.5, 'right');
          var sx = 8, sy = 54, sw = w - 16, sh = 150;
          var day = m.hour > 6 && m.hour < 18, groundY = sy + sh - 26;
          g.save(); D.rr(g, sx, sy, sw, sh, 12); g.clip();
          var sky = g.createLinearGradient(0, sy, 0, sy + sh);
          if (day) { sky.addColorStop(0, '#bfdbfe'); sky.addColorStop(1, '#eff6ff'); }
          else { sky.addColorStop(0, '#0f172a'); sky.addColorStop(1, '#334155'); }
          g.fillStyle = sky; g.fillRect(sx, sy, sw, sh);
          if (!day) {
            for (var st = 0; st < 12; st++) {
              g.save(); g.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.5 + st);
              circ(g, sx + 14 + ((st * 47) % (sw - 28)), sy + 10 + ((st * 31) % 46), 1.2, '#e2e8f0'); g.restore();
            }
          }
          if (day) {
            var u = (m.hour - 6) / 12;
            var sunX = sx + sw * (0.10 + 0.80 * u), sunY = sy + sh * 0.62 - Math.sin(Math.PI * u) * sh * 0.40;
            g.save(); g.translate(sunX, sunY); g.rotate(t * 0.3);
            g.strokeStyle = 'rgba(250,204,21,0.9)'; g.lineWidth = 2;
            for (var r = 0; r < 8; r++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(15, 0); g.lineTo(21, 0); g.stroke(); }
            g.restore();
            circ(g, sunX, sunY, 12, '#fde047', '#eab308', 1.5);
          } else {
            var mu = ((m.hour - 18 + 24) % 24) / 12;
            var moonX = sx + sw * (0.15 + 0.70 * clamp(mu, 0, 1));
            circ(g, moonX, sy + 42, 10, '#fef9c3', '#fde68a', 1.2);
            circ(g, moonX - 3, sy + 40, 2, '#fde68a'); circ(g, moonX + 3, sy + 45, 1.6, '#fde68a');
          }
          if (m.weather !== 'sunny') {
            for (var c = 0; c < 3; c++) {
              drawCloud(g, sx + sw * (0.22 + c * 0.28) + Math.sin(t * 0.4 + c) * 9, sy + 34 + (c % 2) * 16, m.weather === 'rainy' ? 0.92 : 0.8, m.weather === 'rainy');
            }
          }
          if (m.weather === 'rainy') {
            for (var rr2 = 0; rr2 < 14; rr2++) {
              var rx2 = sx + 16 + ((rr2 * 37 + t * 70) % (sw - 32));
              var ry2 = sy + 48 + ((rr2 * 29 + t * 120) % 72);
              ln(g, rx2, ry2, rx2 - 3, ry2 + 8, 'rgba(96,165,250,0.7)', 1.3);
            }
          }
          g.fillStyle = day ? '#bbf7d0' : '#166534'; g.fillRect(sx, groundY, sw, sy + sh - groundY);
          var nTurb = m.windcap > 0 ? Math.min(3, Math.ceil(m.windcap / 4)) : 0;
          for (var ti = 0; ti < nTurb; ti++) {
            drawTurbine(g, sx + sw * (0.13 + ti * 0.12), groundY, 42, 13, t * (1 + m.wdf * 2.4) + ti);
          }
          var hx = sx + sw * 0.58, baseY = groundY, bodyW = 56, bodyH = 34;
          rr(g, hx - bodyW / 2, baseY - bodyH, bodyW, bodyH, 3, '#fef3c7', '#d97706', 1.4);
          g.save(); g.fillStyle = '#b45309'; g.beginPath();
          g.moveTo(hx - bodyW / 2 - 6, baseY - bodyH); g.lineTo(hx, baseY - bodyH - 20); g.lineTo(hx + bodyW / 2 + 6, baseY - bodyH); g.closePath(); g.fill(); g.restore();
          var nPanel = m.pv > 0 ? Math.min(4, Math.ceil(m.pv / 2.5)) : 0;
          var sunNow = day ? Math.sin(Math.PI * clamp((m.hour - 6) / 12, 0, 1)) * m.wf : 0;
          for (var pi = 0; pi < nPanel; pi++) {
            g.save(); g.translate(hx - 16 + pi * 10, baseY - bodyH - 6 - pi * 2.4); g.rotate(-0.55);
            rr(g, -5, -7, 10, 9, 1.5, 'rgba(37,99,235,' + (0.45 + 0.5 * clamp(sunNow + 0.25, 0, 1)).toFixed(2) + ')', '#1e3a8a', 1);
            ln(g, 0, -7, 0, 2, 'rgba(191,219,254,0.75)', 0.7);
            g.restore();
          }
          var winColor = day ? '#bae6fd' : '#fde047';
          rr(g, hx - 18, baseY - 26, 12, 12, 2, winColor, '#78350f', 1);
          rr(g, hx + 6, baseY - 26, 12, 12, 2, winColor, '#78350f', 1);
          rr(g, hx - 7, baseY - 21, 14, 21, 2, '#92400e');
          var batX = hx + bodyW / 2 + 8, batY = baseY - 16;
          rr(g, batX, batY, 40, 16, 4, '#ffffff', '#64748b', 1.4);
          rr(g, batX + 40, batY + 5, 4, 6, 1, '#64748b');
          var frac = m.cap > 0 ? clamp(m.battNow / m.cap, 0, 1) : 0;
          if (frac > 0.02) rr(g, batX + 2, batY + 2, 36 * frac, 12, 3, frac > 0.35 ? C.green : C.red);
          txt(g, '储能', batX + 20, batY - 8, 8.5, day ? C.sub : '#e2e8f0', 'center', '700');
          if (m.nuke > 0) tag(g, '稳定电源 ' + m.nuke + ' kW', sx + 8, sy + 16, 'rgba(237,233,254,0.92)', '#6d28d9', 9, 'left');
          g.restore();

          var chX = 14, chY = 214, chW = w - 28, chH = 92;
          rr(g, chX, chY, chW, chH, 10, '#ffffff', '#e2e8f0', 1.2);
          txt(g, '全天发电（柱）与用电（虚线）', chX + 10, chY + 13, 9.5, C.muted, 'left', '700');
          var pL = chX + 24, pR = chX + chW - 12, pT = chY + 26, pB = chY + 72;
          var scale = Math.max(m.maxGen, m.load, 1) * 1.05, pw = pR - pL, phh = pB - pT, bw = pw / 24;
          for (var bi = 0; bi < 24; bi++) {
            var bh = phh * m.perHour[bi] / scale;
            g.fillStyle = bi === m.hour ? C.purple : (m.perHour[bi] >= m.load ? 'rgba(5,150,105,0.55)' : 'rgba(37,99,235,0.45)');
            g.fillRect(pL + bi * bw + 0.8, pB - bh, Math.max(1, bw - 1.6), bh);
          }
          var ly2 = pB - phh * m.load / scale;
          ln(g, pL, ly2, pR, ly2, C.orange, 1.6, [4, 3]);
          txt(g, '用电 ' + m.load + ' kW', pR, ly2 - 6, 8.5, C.orange, 'right', '700');
          [0, 6, 12, 18, 23].forEach(function (hh2) {
            txt(g, hh2 + '时', pL + hh2 * bw + bw / 2, chY + 83, 8, C.muted, 'center', '600');
          });
        }
      },
      controls: [
        { type: 'range', id: 'hour', label: '当前时刻', min: 0, max: 23, step: 1, value: 12, unit: ' 时' },
        { type: 'buttons', id: 'weather', label: '天气', value: 'sunny', options: [{ label: '晴天', value: 'sunny' }, { label: '多云', value: 'cloudy' }, { label: '阴雨', value: 'rainy' }] },
        { type: 'buttons', id: 'windiness', label: '风况', value: 'strong', options: [{ label: '有风', value: 'strong' }, { label: '微风', value: 'breeze' }, { label: '无风', value: 'calm' }] },
        { type: 'range', id: 'pv', label: '光伏装机', min: 0, max: 10, step: 1, value: 5, unit: ' kW' },
        { type: 'range', id: 'windcap', label: '风电装机', min: 0, max: 10, step: 1, value: 2, unit: ' kW' },
        { type: 'range', id: 'nuke', label: '核电等稳定电源', min: 0, max: 10, step: 1, value: 0, unit: ' kW' },
        { type: 'range', id: 'storage', label: '储能容量', min: 0, max: 20, step: 2, value: 10, unit: ' kW·h' },
        { type: 'range', id: 'load', label: '用电负荷', min: 1, max: 8, step: 1, value: 3, unit: ' kW' }
      ],
      actions: [
        { id: 'rain', label: '阴雨 + 无风', run: function (api) { api.setMany({ weather: 'rainy', windiness: 'calm' }); api.refresh(); } },
        { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ hour: 12, weather: 'sunny', windiness: 'strong', pv: 5, windcap: 2, nuke: 0, storage: 10, load: 3 }); api.refresh(); } }
      ],
      readouts: [
        { label: '当前发电功率', value: function (s, m) { return m.curGen.toFixed(1); }, unit: 'kW' },
        { label: '今日发电量', value: function (s, m) { return m.totalGen.toFixed(0); }, unit: 'kW·h' },
        { label: '储能余量', value: function (s, m) { return m.battNow.toFixed(1); }, unit: 'kW·h' },
        { label: '清洁电占比', value: function (s, m) { return m.cleanPct.toFixed(0); }, unit: '%' },
        { label: '今日碳排放', value: function (s, m) { return m.co2.toFixed(1); }, unit: 'kg' },
        { label: '供电稳定性', value: function (s, m) { return m.stability; } }
      ],
      compute: calc,
      onState: function (api) { syncOut(api, { hour: ' 时', pv: ' kW', windcap: ' kW', nuke: ' kW', storage: ' kW·h', load: ' kW' }); },
      note: '以一个小社区的微电网为例（示意）：光伏看光照，风电看风速，核电等稳定电源不受天气影响。电池把中午多出的电存起来供晚上使用，不够的部分由电网补充，按 0.6 kg CO₂/(kW·h) 估算碳排放。切换天气、风况，调整光伏、风电、核电和储能的规模，看看“发得出、存得住、用得稳”需要什么。'
    });
  };

  /* ============================================================
     ph22-l3 跨学科实践：为节约能源设计方案（家庭节能方案模拟）
     ============================================================ */
  DEMOS['ph22-l3'] = function (container, ctx) {
    var MEASURES = [
      { k: 'aircon', name: '空调', icon: '❄', save: 18, kind: 'elec' },
      { k: 'light', name: '照明', icon: '💡', save: 6, kind: 'elec' },
      { k: 'fridge', name: '冰箱', icon: '🧊', save: 4, kind: 'elec' },
      { k: 'standby', name: '待机', icon: '🔌', save: 8, kind: 'elec' },
      { k: 'travel', name: '出行', icon: '🚲', save: 8, kind: 'fuel' }
    ];
    var BASE_ELEC = 260, FUEL_PRICE = 7.5, GRID_CO2 = 0.6, FUEL_CO2 = 2.3;
    function calc(s) {
      var days = clamp(Math.round(Number(s.days) || 30), 7, 90);
      var price = Number(s.price); if (!isFinite(price) || price <= 0) price = 0.6;
      price = clamp(price, 0.4, 1.0);
      var savedElec = 0, savedFuel = 0;
      MEASURES.forEach(function (mm) {
        if (s[mm.k] === 'on') { if (mm.kind === 'elec') savedElec += mm.save; else savedFuel += mm.save; }
      });
      var periodElec = savedElec * days / 30, periodFuel = savedFuel * days / 30;
      var periodCost = periodElec * price + periodFuel * FUEL_PRICE;
      var periodCO2 = periodElec * GRID_CO2 + periodFuel * FUEL_CO2;
      return {
        days: days, price: price, savedElec: savedElec, savedFuel: savedFuel,
        afterMonthly: BASE_ELEC - savedElec, periodElec: periodElec,
        periodCost: periodCost, periodCO2: periodCO2
      };
    }
    var PRESETS = {
      led: { aircon: 'off', light: 'on', fridge: 'off', standby: 'off', travel: 'off' },
      combo: { aircon: 'on', light: 'on', fridge: 'off', standby: 'on', travel: 'off' },
      all: { aircon: 'on', light: 'on', fridge: 'on', standby: 'on', travel: 'on' },
      none: { aircon: 'off', light: 'off', fridge: 'off', standby: 'off', travel: 'off' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 312, ariaLabel: '点选空调、照明、冰箱、待机、出行等节能措施并设定实施天数，观察每月用电量、期间节电、省费用和减少的二氧化碳排放',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '家庭节能方案：改一改，看数据怎么变', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '实施 ' + m.days + ' 天', 14, 40, '#e0f2fe', '#0369a1', 10.5, 'left');
          tag(g, '电价 ' + m.price.toFixed(1) + ' 元/(kW·h)', w - 12, 40, '#dcfce7', '#166534', 10.5, 'right');
          txt(g, '每月用电（kW·h）', 14, 64, 10.5, C.sub, 'left', '800');
          txt(g, '原来 260', w - 14, 64, 9.5, C.muted, 'right', '700');
          var bx = 14, bw2 = w - 28, by = 76, bh = 22;
          rr(g, bx, by, bw2, bh, 6, '#e2e8f0');
          var frac = clamp(m.afterMonthly / BASE_ELEC, 0, 1), fw = Math.max(10, bw2 * frac);
          rr(g, bx, by, fw, bh, 6, C.green);
          g.save(); D.rr(g, bx, by, fw, bh, 6); g.clip();
          var shine = ((t * 70) % (bw2 + 90)) - 45;
          g.fillStyle = 'rgba(255,255,255,0.22)';
          g.beginPath(); g.moveTo(bx + shine, by); g.lineTo(bx + shine + 26, by); g.lineTo(bx + shine + 8, by + bh); g.lineTo(bx + shine - 18, by + bh); g.closePath(); g.fill();
          g.restore();
          txt(g, '方案后 ' + m.afterMonthly + ' kW·h', bx + 12, by + bh / 2 + 0.5, 10.5, '#ffffff', 'left', '800');
          txt(g, '绿色为方案后，灰色为原来 260 kW·h', 14, 108, 9.5, C.muted, 'left', '600');
          txt(g, '点选节能措施（每月大约节省）', 14, 124, 10.5, C.sub, 'left', '800');
          var cw = (w - 28 - 12) / 3;
          MEASURES.forEach(function (mm, i) {
            var row = i < 3 ? 0 : 1, col = i < 3 ? i : i - 3;
            var cx0 = row === 0 ? 14 + col * (cw + 6) : 14 + col * (cw + 6) + (cw + 6) / 2;
            var cy0 = 130 + row * 38, active = s[mm.k] === 'on';
            g.save();
            if (active) { g.shadowColor = hexA(C.green, 0.4); g.shadowBlur = 8 + 3 * Math.sin(t * 3 + i); }
            rr(g, cx0, cy0, cw, 34, 8, active ? '#ecfdf5' : '#ffffff', active ? C.green : '#cbd5e1', active ? 1.8 : 1.2);
            g.restore();
            txt(g, mm.icon + ' ' + mm.name, cx0 + 8, cy0 + 12, 9.5, active ? '#065f46' : C.muted, 'left', '800');
            txt(g, mm.kind === 'fuel' ? '−' + mm.save + ' L 汽油' : '−' + mm.save + ' kW·h', cx0 + 8, cy0 + 25, 8.5, active ? C.green : '#94a3b8', 'left', '700');
          });
          txt(g, '实施 ' + m.days + ' 天的累计效果', 14, 208, 10.5, C.sub, 'left', '800');
          var cardW = (w - 28 - 16) / 3, cardY = 216, cardH = 70;
          var items = [
            { label: '节电', value: m.periodElec.toFixed(1), unit: 'kW·h', color: C.blue },
            { label: '省费用', value: m.periodCost.toFixed(1), unit: '元', color: C.orange },
            { label: '少排 CO₂', value: m.periodCO2.toFixed(1), unit: 'kg', color: C.green }
          ];
          items.forEach(function (it, i) {
            var x = 14 + i * (cardW + 8);
            rr(g, x, cardY, cardW, cardH, 10, '#ffffff', '#e2e8f0', 1.2);
            txt(g, it.label, x + 9, cardY + 16, 9.5, C.muted, 'left', '700');
            txt(g, it.value, x + 9, cardY + 43, 18, it.color, 'left', '800');
            txt(g, it.unit, x + 9, cardY + 59, 8.5, C.muted, 'left', '600');
          });
          txt(g, '把措施组合起来，挑出最适合自己家的方案', 14, 300, 10, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'aircon', label: '空调：26 ℃ + 洗滤网 + 提前关', value: 'off', options: [{ label: '保持原样', value: 'off' }, { label: '实施', value: 'on' }] },
        { type: 'buttons', id: 'light', label: '照明：换 LED 灯 + 随手关灯', value: 'off', options: [{ label: '保持原样', value: 'off' }, { label: '实施', value: 'on' }] },
        { type: 'buttons', id: 'fridge', label: '冰箱：少开门 + 热菜放凉', value: 'off', options: [{ label: '保持原样', value: 'off' }, { label: '实施', value: 'on' }] },
        { type: 'buttons', id: 'standby', label: '待机：带开关插排 + 拔插头', value: 'off', options: [{ label: '保持原样', value: 'off' }, { label: '实施', value: 'on' }] },
        { type: 'buttons', id: 'travel', label: '出行：每周两天步行、骑车或公交', value: 'off', options: [{ label: '保持原样', value: 'off' }, { label: '实施', value: 'on' }] },
        { type: 'range', id: 'days', label: '实施天数', min: 7, max: 90, step: 1, value: 30, unit: ' 天' },
        { type: 'range', id: 'price', label: '居民电价', min: 0.4, max: 1.0, step: 0.1, value: 0.6, unit: ' 元/(kW·h)' }
      ],
      actions: [
        { id: 'led', label: '只换 LED 灯', run: function (api) { api.setMany(PRESETS.led); api.refresh(); } },
        { id: 'combo', label: '节电组合', run: function (api) { api.setMany(PRESETS.combo); api.refresh(); } },
        { id: 'all', label: '全部实施', run: function (api) { api.setMany(PRESETS.all); api.refresh(); } },
        { id: 'none', label: '全部取消', run: function (api) { api.setMany(PRESETS.none); api.refresh(); } }
      ],
      readouts: [
        { label: '方案后每月用电', value: function (s, m) { return m.afterMonthly; }, unit: 'kW·h' },
        { label: '每月节电', value: function (s, m) { return m.savedElec; }, unit: 'kW·h' },
        { label: '期间节电', value: function (s, m) { return m.periodElec.toFixed(1); }, unit: 'kW·h' },
        { label: '期间省费用', value: function (s, m) { return m.periodCost.toFixed(1); }, unit: '元' },
        { label: '期间少排 CO₂', value: function (s, m) { return m.periodCO2.toFixed(1); }, unit: 'kg' }
      ],
      compute: calc,
      onState: function (api) { syncOut(api, { days: ' 天', price: ' 元/(kW·h)' }); },
      note: '各措施每月大约节省：空调 18 kW·h、照明 6 kW·h、冰箱 4 kW·h、待机 8 kW·h、出行 8 L 汽油。计算时电价用滑块设定，汽油按 7.5 元/L 估算；减排按 0.6 kg CO₂/(kW·h) 和 2.3 kg CO₂/L 估算。这些是为便于比较的估算值，每个家庭的情况不同，可以先用自己家的电费单和用电习惯做一轮调查，再确定方案。'
    });
  };
})();
