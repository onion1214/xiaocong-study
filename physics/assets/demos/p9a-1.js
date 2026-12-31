/* 物理九全 第13-15章知识点动画（内能 / 内能的利用 / 电流和电路）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', amber: '#D97706', yellow: '#F59E0B', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff' };
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';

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
    if (w <= 0 || h <= 0) return;
    D.rr(g, x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
  }
  function circ(g, x, y, r, fill, stroke, lw) { D.circle(g, x, y, r, fill, stroke, lw); }
  function ln(g, x1, y1, x2, y2, color, width, dash) { D.line(g, x1, y1, x2, y2, color, width, dash); }
  function arr(g, x1, y1, x2, y2, color, width) { D.arrow(g, x1, y1, x2, y2, color, width); }
  function tag(g, str, x, y, bgc, fg, size, anchor) {
    size = size || 11;
    g.font = '700 ' + size + 'px ' + FONT;
    var tw = g.measureText(String(str)).width, pw = tw + 16, ph = size + 10;
    var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x);
    rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe');
    txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700');
    return pw;
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sci(v) {
    if (!v) return '0';
    var e = Math.floor(Math.log10(Math.abs(v)));
    var m = v / Math.pow(10, e);
    if (m >= 9.995) { m /= 10; e++; }
    var sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    var es = String(e).split('').map(function (d) { return d === '-' ? '⁻' : sup.charAt(Number(d)); }).join('');
    return m.toFixed(2) + '×10' + es;
  }
  function flame(g, x, y, s, t, ph) {
    s = s || 1;
    var k = 1 + Math.sin(t * 9 + (ph || 0)) * 0.12;
    g.save();
    g.fillStyle = '#f97316';
    g.beginPath(); g.moveTo(x, y - 22 * s * k);
    g.bezierCurveTo(x + 11 * s, y - 10 * s, x + 8 * s, y - 2 * s, x, y + 2 * s);
    g.bezierCurveTo(x - 8 * s, y - 2 * s, x - 11 * s, y - 10 * s, x, y - 22 * s * k);
    g.fill();
    g.fillStyle = '#fde047';
    g.beginPath(); g.moveTo(x, y - 12 * s * k);
    g.bezierCurveTo(x + 6 * s, y - 6 * s, x + 4 * s, y - 1 * s, x, y + 1 * s);
    g.bezierCurveTo(x - 4 * s, y - 1 * s, x - 6 * s, y - 6 * s, x, y - 12 * s * k);
    g.fill();
    g.restore();
  }
  function steamLine(g, x, y1, y2, t, ph, color) {
    g.save(); g.strokeStyle = color || 'rgba(148,163,184,0.85)'; g.lineWidth = 2; g.beginPath();
    for (var y = y1; y >= y2; y -= 3) {
      var xx = x + Math.sin(y * 0.32 + t * 3 + (ph || 0)) * 4;
      if (y === y1) g.moveTo(xx, y); else g.lineTo(xx, y);
    }
    g.stroke(); g.restore();
  }
  function bulb(g, x, y, r, on, t) {
    on = clamp(Number(on) || 0, 0, 1);
    if (on > 0.05) {
      var gr = g.createRadialGradient(x, y, 2, x, y, r * 2.7);
      gr.addColorStop(0, 'rgba(253,224,71,' + (0.6 * on) + ')');
      gr.addColorStop(1, 'rgba(253,224,71,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.7, 0, Math.PI * 2); g.fill();
    }
    circ(g, x, y, r, on > 0.4 ? '#fde047' : '#f8fafc', on > 0.4 ? '#ca8a04' : '#94a3b8', 2);
    g.save(); g.strokeStyle = on > 0.4 ? '#92400e' : '#94a3b8'; g.lineWidth = 1.5; g.beginPath();
    g.moveTo(x - r * 0.45, y + r * 0.4); g.lineTo(x - r * 0.2, y - r * 0.25); g.lineTo(x + r * 0.15, y + r * 0.25); g.lineTo(x + r * 0.45, y - r * 0.4);
    g.stroke(); g.restore();
    if (on > 0.55) {
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3 + 0.35 + Math.sin(t * 2 + i) * 0.05;
        ln(g, x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9), 'rgba(234,179,8,' + (0.65 * on) + ')', 1.8);
      }
    }
  }
  function polyPoint(points, frac) {
    var total = 0, i, seg = [], d;
    for (i = 0; i < points.length - 1; i++) {
      d = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
      seg.push(d); total += d;
    }
    if (!total) return { x: points[0][0], y: points[0][1] };
    var target = (((frac % 1) + 1) % 1) * total, acc = 0;
    for (i = 0; i < seg.length; i++) {
      if (acc + seg[i] >= target || i === seg.length - 1) {
        var u = seg[i] ? (target - acc) / seg[i] : 0;
        return { x: points[i][0] + (points[i + 1][0] - points[i][0]) * u, y: points[i][1] + (points[i + 1][1] - points[i][1]) * u };
      }
      acc += seg[i];
    }
    return { x: points[0][0], y: points[0][1] };
  }
  function flowDots(g, points, phase, color, n, r) {
    n = n || 6; r = r || 3;
    for (var i = 0; i < n; i++) {
      var p = polyPoint(points, phase + i / n);
      circ(g, p.x, p.y, r, color || '#f59e0b');
    }
  }

  /* ============================================================
     ph13-l1 热量 比热容：水和食用油，谁升温更快？
     ============================================================ */
  DEMOS['ph13-l1'] = function (container, ctx) {
    var CW = 4200, CO = 2000, P = 300, T0 = 20, RISE = 30;
    var an = { tw: T0, to: T0, init: false };
    function calc(s) {
      var m = Number(s.mass) || 1;
      var mode = s.mode === 'sameRise' ? 'sameRise' : 'sameTime';
      if (mode === 'sameRise') {
        var Qw = CW * m * RISE, Qo = CO * m * RISE;
        return { mode: mode, m: m, time: 0, dtw: RISE, dto: RISE, Qw: Qw, Qo: Qo, tw: Qw / P / 60, to: Qo / P / 60, tempW: T0 + RISE, tempO: T0 + RISE };
      }
      var tm = Math.max(0, Number(s.time) || 0);
      var Q = P * tm * 60;
      var dtw = Q / (CW * m), dto = Q / (CO * m);
      return { mode: mode, m: m, time: tm, dtw: dtw, dto: dto, Qw: Q, Qo: Q, tw: tm, to: tm, tempW: T0 + dtw, tempO: T0 + dto };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 302, ariaLabel: '相同质量的水和食用油用相同热源加热，比较升高的温度；也可以都升高 30 摄氏度，比较加热时间',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          if (!an.init) { an.tw = m.tempW; an.to = m.tempO; an.init = true; }
          an.tw += (m.tempW - an.tw) * 0.12; an.to += (m.tempO - an.to) * 0.12;
          bg(g, w, h);
          txt(g, '水和食用油，谁升温更快？', 14, 19, 13, C.ink, 'left', '800');
          tag(g, 'Q = cmΔt', w - 12, 19, '#e0f2fe', '#0369a1', 10.5, 'right');
          txt(g, m.mode === 'sameRise' ? '两种液体都升高 30℃，看谁需要加热更久' : '相同质量、相同热源，加热相同时间（吸收相同热量）', 14, 40, 10.5, C.sub, 'left', '600');
          var items = [
            { cx: w * 0.28, col: '#38bdf8', deep: '#0284c7', temp: an.tw, name: '水', c: '4.2×10³', bgc: '#e0f2fe', fg: '#0369a1' },
            { cx: w * 0.72, col: '#fbbf24', deep: '#b45309', temp: an.to, name: '油', c: '2.0×10³', bgc: '#fef3c7', fg: '#92400e' }
          ];
          var topY = 94, bh = 102, bw = clamp(w * 0.24, 64, 102);
          items.forEach(function (it, idx) {
            tag(g, it.name + ' c=' + it.c + ' J/(kg·℃)', it.cx, 78, it.bgc, it.fg, 10, 'center');
            var x = it.cx - bw / 2;
            rr(g, x, topY, bw, bh, 10, 'rgba(255,255,255,0.86)', '#94a3b8', 2);
            g.save(); D.rr(g, x + 3, topY + 3, bw - 6, bh - 6, 8); g.clip();
            var liqTop = topY + 24;
            g.fillStyle = hexA(it.col, 0.36); g.fillRect(x + 3, liqTop, bw - 6, topY + bh - liqTop - 3);
            g.beginPath();
            for (var px = 0; px <= bw - 6; px += 4) {
              var yy = liqTop + Math.sin(px * 0.12 + t * 2.2 + idx * 1.4) * 1.4;
              if (px === 0) g.moveTo(x + 3, yy); else g.lineTo(x + 3 + px, yy);
            }
            g.strokeStyle = it.deep; g.lineWidth = 1.5; g.stroke();
            g.restore();
            halo(g, it.temp.toFixed(1) + '℃', x + 8, topY + 15, 11.5, it.deep, 'left', '800');
            var tx = it.cx + bw / 2 - 15, ty = topY + 14, th = 66;
            rr(g, tx - 5, ty - 4, 10, th + 8, 5, 'rgba(255,255,255,0.92)', '#94a3b8', 1.2);
            var frac = clamp((it.temp - 20) / 105, 0, 1);
            var colH = Math.max(3, (th - 6) * frac);
            rr(g, tx - 2, ty + th - 2 - colH, 4, colH, 2, '#ef4444');
            circ(g, tx, ty + th + 6, 5, '#ef4444');
          });
          rr(g, w * 0.11, 210, w * 0.78, 10, 5, '#334155');
          var heating = (m.mode === 'sameRise') || m.time > 0;
          if (heating) {
            items.forEach(function (it, idx) {
              flame(g, it.cx - 9, 210, 0.55, t, idx * 1.3);
              flame(g, it.cx, 210, 0.72, t, idx * 1.3 + 0.8);
              flame(g, it.cx + 9, 210, 0.55, t, idx * 1.3 + 1.7);
            });
          }
          txt(g, m.mode === 'sameRise' ? '升高相同温度，所需加热时间' : '吸收的热量（相同热源、相同时间）', w / 2, 231, 10.3, C.muted, 'center', '700');
          var barY = 242, barH = 9, barW = clamp(w * 0.24, 64, 102);
          items.forEach(function (it, idx) {
            var v = idx === 0 ? m.Qw : m.Qo;
            var tm = idx === 0 ? m.tw : m.to;
            var frac = m.mode === 'sameRise' ? clamp(tm / 14, 0, 1) : clamp(v / 180000, 0, 1);
            var bx = it.cx - barW / 2;
            rr(g, bx, barY, barW, barH, 4, '#e2e8f0');
            rr(g, bx, barY, Math.max(4, barW * frac), barH, 4, idx === 0 ? C.blue : '#f59e0b');
            var label = m.mode === 'sameRise'
              ? (idx === 0 ? '水需 ' : '油需 ') + tm.toFixed(1) + ' min'
              : (idx === 0 ? '水 ' : '油 ') + sci(v) + ' J';
            txt(g, label, it.cx, 264, 10.2, idx === 0 ? '#0369a1' : '#92400e', 'center', '700');
          });
          halo(g, m.mode === 'sameRise' ? '升高相同温度：水吸热多、加热久 → 水的比热容大' : '吸收相同热量：水升温少 → 水的比热容大', w / 2, 288, 10.6, C.green, 'center', '800');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '比较方式', value: 'sameTime', options: [{ label: '加热相同时间', value: 'sameTime' }, { label: '升高相同温度', value: 'sameRise' }] },
        { type: 'range', id: 'time', label: '加热时间', min: 0, max: 10, step: 1, value: 5, unit: ' min' },
        { type: 'range', id: 'mass', label: '液体质量', min: 1, max: 2, step: 0.25, value: 1, unit: ' kg' }
      ],
      actions: [{ id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'sameTime', time: 5, mass: 1 }); an.init = false; api.refresh(); } }],
      readouts: [
        { label: '水升高的温度', value: function (s, m) { return m.dtw.toFixed(1); }, unit: '℃' },
        { label: '食用油升高的温度', value: function (s, m) { return m.dto.toFixed(1); }, unit: '℃' },
        { label: '水吸收的热量', value: function (s, m) { return sci(m.Qw); }, unit: 'J' },
        { label: '食用油吸收的热量', value: function (s, m) { return sci(m.Qo); }, unit: 'J' },
        { label: '水 / 油所需加热时间', value: function (s, m) { return m.mode === 'sameRise' ? m.tw.toFixed(1) + ' / ' + m.to.toFixed(1) : ''; }, unit: 'min' }
      ],
      compute: calc,
      onState: function (api) {
        var row = api.element('[data-control="time"]');
        if (row) row.style.opacity = api.state.mode === 'sameRise' ? '0.45' : '1';
      },
      note: '质量相同的水和食用油：加热相同时间（吸收相同热量），水升温少；升高相同温度，水吸热多、需要加热更久。比热容是物质的特性，水的比热容是 4.2×10³ J/(kg·℃)。切到“升高相同温度”后，加热时间滑块不再影响结果。'
    });
  };

  /* ============================================================
     ph13-l2 分子动理论的初步知识：分子在怎样运动？
     ============================================================ */
  DEMOS['ph13-l2'] = function (container, ctx) {
    var st = { diff: 0, mix: 0, last: 0, seeds: [] };
    for (var i = 0; i < 30; i++) st.seeds.push({ x: Math.abs(Math.sin(i * 12.9898 + 4.1)), y: Math.abs(Math.sin(i * 78.233 + 1.7)), ph: i * 1.7, sp: 0.6 + (i % 5) * 0.18 });
    function calc(s) {
      var temp = clamp(Number(s.temp) || 0, 0, 100);
      var word = temp < 35 ? '较慢' : (temp < 70 ? '较快' : '很快');
      return { temp: temp, motion: word, diff: word, mixVol: s.mixed ? '约 96 mL' : '—' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 322, ariaLabel: '拖动温度滑块，观察分子运动快慢和红墨水扩散快慢；点击混合水与酒精，观察总体积变小',
        draw: function (g, w, h, s, t) {
          var dt = clamp(t - st.last, 0, 0.05); st.last = t;
          var temp = clamp(Number(s.temp) || 0, 0, 100);
          var rate = 0.16 + temp / 100 * 0.55;
          st.diff = clamp(st.diff + dt * rate, 0, 1);
          st.mix += ((s.mixed ? 1 : 0) - st.mix) * Math.min(1, dt * 5 + 0.06);
          bg(g, w, h);
          txt(g, '扩散：分子在不停地做无规则运动', 14, 19, 13, C.ink, 'left', '800');
          tag(g, temp + '℃', w - 12, 19, temp > 60 ? '#fee2e2' : '#e0f2fe', temp > 60 ? '#b91c1c' : '#0369a1', 10.5, 'right');
          var bx = 14, by = 54, bw = w - 28, bh = 102;
          rr(g, bx, by, bw, bh, 12, '#eff6ff', '#bfdbfe', 1.5);
          g.save(); D.rr(g, bx + 2, by + 2, bw - 4, bh - 4, 10); g.clip();
          g.fillStyle = 'rgba(239,68,68,' + (0.08 + st.diff * 0.22) + ')';
          g.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
          var jig = 1.4 + temp / 100 * 4.6, jsp = 1 + temp / 100 * 2.4;
          for (var a = 0; a < 14; a++) {
            var q = st.seeds[a];
            var wx = bx + 18 + q.x * (bw - 36) + Math.sin(t * jsp * q.sp + q.ph) * jig;
            var wy = by + 18 + q.y * (bh - 36) + Math.cos(t * jsp * 0.85 * q.sp + q.ph) * jig * 0.8;
            circ(g, wx, wy, 2.2, 'rgba(37,99,235,0.55)');
          }
          for (var r = 14; r < 30; r++) {
            var k = st.seeds[r];
            var startX = bx + 18 + k.x * 24, endX = bx + 18 + k.x * (bw - 36);
            var startY = by + 20 + k.y * (bh - 40), endY = by + 20 + k.y * (bh - 40);
            var rx = lerp(startX, endX, st.diff) + Math.sin(t * jsp * k.sp + k.ph) * (1.2 + temp / 100 * 3.4);
            var ry = lerp(startY, endY, st.diff) + Math.cos(t * jsp * 0.8 * k.sp + k.ph) * (1.2 + temp / 100 * 2.8);
            circ(g, rx, ry, 2.7, 'rgba(220,38,38,0.84)');
          }
          g.restore();
          txt(g, '红墨水扩散到清水中', bx + 10, by + bh - 12, 10.3, '#1e3a8a', 'left', '700');
          if (w > 360) {
            circ(g, w - 150, by + bh - 12, 2.5, 'rgba(37,99,235,0.6)'); txt(g, '水分子', w - 143, by + bh - 12, 9.5, C.sub, 'left', '600');
            circ(g, w - 92, by + bh - 12, 2.7, 'rgba(220,38,38,0.85)'); txt(g, '红墨水分子', w - 85, by + bh - 12, 9.5, C.sub, 'left', '600');
          }
          txt(g, '温度越高，分子运动越剧烈，扩散越快', w / 2, 171, 10.6, C.sub, 'center', '700');
          txt(g, '水 + 酒精混合：总体积变小', 14, 194, 12.5, C.ink, 'left', '800');
          var x0 = 62, x1 = w - 62;
          ln(g, x1, 208, x1, 270, 'rgba(220,38,38,0.55)', 1.3, [3, 3]);
          txt(g, '100 mL', x1, 203, 9, '#b91c1c', 'center', '700');
          var rows = [
            { label: '水', v: 50, color: C.blue, val: '50 mL' },
            { label: '酒精', v: 50, color: '#f59e0b', val: '50 mL' },
            { label: '混合后', v: 96 * st.mix, color: C.purple, val: st.mix > 0.1 ? '约 96 mL' : '待混合' }
          ];
          rows.forEach(function (r, idx) {
            var y = 218 + idx * 22;
            txt(g, r.label, 12, y, 10.6, C.sub, 'left', '700');
            rr(g, x0, y - 8, x1 - x0, 15, 5, '#e2e8f0');
            if (r.v > 1) rr(g, x0, y - 8, Math.max(6, (x1 - x0) * r.v / 100), 15, 5, hexA(r.color, idx === 2 ? 0.85 : 0.72));
            txt(g, r.val, x1 + 6, y, 9.6, C.muted, 'left', '600');
          });
          if (st.mix > 0.15) {
            halo(g, '混合后少了约 4 mL，总体积小于 100 mL', w / 2, 286, 10.4, '#6d28d9', 'center', '800');
          } else {
            txt(g, '点“混合水与酒精”，看看总体积怎样变', w / 2, 286, 10.4, C.muted, 'center', '600');
          }
          halo(g, '分子之间有间隙：小分子钻进了对方的空隙', w / 2, 306, 10.4, C.green, 'center', '800');
        }
      },
      controls: [{ type: 'range', id: 'temp', label: '温度', min: 0, max: 100, step: 5, value: 60, unit: '℃' }],
      actions: [
        { id: 'mix', label: '混合水与酒精', primary: true, run: function (api) { api.set('mixed', 1); api.refresh(); } },
        { id: 'split', label: '重新分开', run: function (api) { api.set('mixed', 0); api.refresh(); } },
        { id: 'drop', label: '重新滴红墨水', run: function (api) { st.diff = 0; api.refresh(); } }
      ],
      initial: { mixed: 0 },
      readouts: [
        { label: '温度', value: function (s, m) { return m.temp.toFixed(0); }, unit: '℃' },
        { label: '分子热运动', value: function (s, m) { return m.motion; } },
        { label: '扩散快慢', value: function (s, m) { return m.diff; } },
        { label: '混合后总体积', value: function (s, m) { return m.mixVol; } }
      ],
      compute: calc,
      note: '温度越高，分子无规则运动越剧烈，扩散越快；尘土飞扬、烟雾飘动是宏观颗粒的运动，不是分子运动。50 mL 水与 50 mL 酒精混合后总体积约 96 mL，说明分子之间有间隙。'
    });
  };

  /* ============================================================
     ph13-l3 内能：内能能被“搓”出来吗？
     ============================================================ */
  DEMOS['ph13-l3'] = function (container, ctx) {
    var an = { temp: 20, inner: 30 };
    var MODE = {
      rub: { label: '搓手', way: '做功（摩擦）', change: '增大', conv: '机械能 → 内能', phen: '手变暖了', desc: '摩擦做功：机械能转化为内能', color: C.orange },
      heat: { label: '热传递', way: '热传递', change: '增大', conv: '内能转移（高温 → 低温）', phen: '物体吸热升温', desc: '热传递：内能从一个物体转移到另一个物体', color: C.red },
      expand: { label: '气体膨胀', way: '做功（气体膨胀）', change: '减小', conv: '内能 → 机械能', phen: '气体膨胀，温度降低', desc: '气体对外做功：内能转化为机械能', color: C.blue },
      fire: { label: '压缩引火', way: '做功（压缩空气）', change: '增大', conv: '机械能 → 内能', phen: '硝化棉燃烧了', desc: '压缩空气做功：机械能转化为内能，温度升高到燃点', color: C.red }
    };
    function calc(s) {
      var time = clamp(Number(s.time) || 0, 0, 10);
      var mode = s.fire ? 'fire' : (s.mode || 'rub');
      var temp = 20, inner = 30;
      if (mode === 'rub' || mode === 'heat') { temp = 20 + time * 5; inner = 30 + time * 6; }
      else if (mode === 'expand') { temp = 20 - time * 1.8; inner = 30 - time * 2.2; }
      else if (mode === 'fire') { temp = 260; inner = 100; }
      temp = Math.max(0, temp); inner = clamp(inner, 4, 100);
      var d = MODE[mode] || MODE.rub;
      return { mode: mode, time: time, temp: temp, inner: inner, label: d.label, way: d.way, change: d.change, conv: d.conv, phen: d.phen, desc: d.desc, color: d.color };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '切换搓手、热传递、气体膨胀，或点击压缩引火，观察温度、内能和能量转化的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          an.temp += (m.temp - an.temp) * 0.12; an.inner += (m.inner - an.inner) * 0.12;
          bg(g, w, h);
          txt(g, '内能能被“搓”出来吗？', 14, 19, 13, C.ink, 'left', '800');
          tag(g, m.label, w - 12, 19, hexA(m.color, 0.14), m.color, 10.5, 'right');
          var gx = w * 0.64, sx = Math.max(62, gx * 0.47), sy = 140;
          if (m.mode === 'rub') {
            var off = Math.sin(t * 10) * 6;
            var hand = function (x, y, flip, col) {
              g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.rotate(-0.08);
              rr(g, -30, -13, 60, 26, 13, col, '#c2410c', 1.6);
              for (var k = 0; k < 3; k++) rr(g, 24, -11 + k * 8, 15, 7, 3.5, col, '#c2410c', 1.2);
              g.restore();
            };
            hand(sx - off, sy - 15, false, '#fdba74');
            hand(sx + off, sy + 15, true, '#fdba74');
            for (var a = 0; a < 3; a++) {
              ln(g, sx - 44 - a * 5, sy - 30 + a * 5, sx - 34 - a * 5, sy - 26 + a * 5, 'rgba(234,88,12,0.75)', 2);
              ln(g, sx + 36 + a * 5, sy + 24 - a * 5, sx + 44 + a * 5, sy + 28 - a * 5, 'rgba(234,88,12,0.75)', 2);
            }
            halo(g, '摩擦生热', sx, sy - 2, 11, '#c2410c', 'center', '800');
          } else if (m.mode === 'heat') {
            flame(g, sx, sy + 42, 0.9, t, 0.3);
            rr(g, sx - 31, sy - 38, 62, 58, 10, 'rgba(255,255,255,0.9)', '#64748b', 2);
            g.save(); D.rr(g, sx - 28, sy - 14, 56, 32, 7); g.clip();
            g.fillStyle = 'rgba(56,189,248,0.45)'; g.fillRect(sx - 28, sy - 14, 56, 32); g.restore();
            for (var q = 0; q < 3; q++) {
              g.beginPath();
              for (var yy = 0; yy <= 26; yy += 3) {
                var xx = sx - 22 + q * 18 + Math.sin(yy * 0.35 + t * 3 + q) * 3;
                if (yy === 0) g.moveTo(xx, sy - 44 - yy); else g.lineTo(xx, sy - 44 - yy);
              }
              g.strokeStyle = 'rgba(220,38,38,0.7)'; g.lineWidth = 1.8; g.stroke();
            }
            halo(g, '吸热', sx, sy - 3, 11, '#0369a1', 'center', '800');
          } else {
            var isFire = m.mode === 'fire';
            var cylTop = sy - 48, cylBot = sy + 46;
            rr(g, sx - 28, cylTop, 56, cylBot - cylTop, 8, 'rgba(241,245,249,0.95)', '#64748b', 2);
            var pY = isFire ? sy + 14 : lerp(sy + 20, sy - 20, clamp(m.time / 10, 0, 1));
            g.save(); D.rr(g, sx - 25, cylTop + 3, 50, cylBot - cylTop - 6, 6); g.clip();
            g.fillStyle = isFire ? 'rgba(249,115,22,0.28)' : 'rgba(37,99,235,0.16)';
            if (isFire) g.fillRect(sx - 25, pY, 50, cylBot - pY); else g.fillRect(sx - 25, pY, 50, cylBot - pY);
            for (var d = 0; d < 9; d++) {
              var mx = sx - 18 + (d % 3) * 15 + Math.sin(t * 4 + d * 1.9) * 3;
              var my = lerp(pY + 10, cylBot - 8, ((d * 37) % 10) / 10) + Math.cos(t * 5 + d) * 2.5;
              if (my > pY + 4) circ(g, mx, my, 2.2, isFire ? 'rgba(194,65,12,0.8)' : 'rgba(37,99,235,0.7)');
            }
            if (isFire) {
              for (var f = 0; f < 4; f++) {
                var fx = sx - 15 + f * 10;
                circ(g, fx, cylBot - 8 + Math.sin(t * 8 + f) * 1.5, 4.5, f % 2 ? '#fde047' : '#fb923c');
              }
            }
            g.restore();
            rr(g, sx - 24, pY - 5, 48, 10, 3, '#cbd5e1', '#475569', 1.6);
            ln(g, sx, pY - 5, sx, cylTop - 10, '#475569', 3);
            if (isFire) {
              arr(g, sx + 40, cylTop - 4, sx + 40, cylTop + 34, C.red, 2.6);
              halo(g, '压缩', sx + 40, cylTop - 16, 10.5, C.red, 'center', '800');
              for (var sp = 0; sp < 8; sp++) {
                var sa = sp * Math.PI / 4 + t * 3;
                ln(g, sx + Math.cos(sa) * 8, cylBot - 12 + Math.sin(sa) * 8, sx + Math.cos(sa) * 15, cylBot - 12 + Math.sin(sa) * 15, '#f59e0b', 2);
              }
            } else {
              arr(g, sx + 40, sy - 30, sx + 40, sy - 66, C.blue, 2.6);
              halo(g, '膨胀', sx + 40, sy - 78, 10.5, C.blue, 'center', '800');
            }
            halo(g, isFire ? '压缩引火' : '气体膨胀', sx, cylBot + 14, 10.5, m.color, 'center', '800');
          }
          /* 右侧：温度计和内能条 */
          txt(g, '温度', gx, 58, 10.5, C.muted, 'left', '700');
          halo(g, m.temp < 100 ? an.temp.toFixed(0) + '℃' : an.temp.toFixed(0) + '℃', gx, 80, 17, C.ink, 'left', '800');
          var th = 84, ty = 100, tx = gx + 9;
          rr(g, tx - 6, ty - 2, 13, th + 14, 6, '#ffffff', '#94a3b8', 1.5);
          var tf = clamp(an.temp / 280, 0.02, 1);
          rr(g, tx - 2.6, ty + th - 6 - (th - 8) * tf, 5, (th - 8) * tf, 2.5, '#ef4444');
          circ(g, tx, ty + th + 10, 7.5, '#ef4444', '#b91c1c', 1.2);
          [20, 100, 180, 260].forEach(function (v) {
            var y = ty + th - 6 - (th - 8) * clamp(v / 280, 0, 1);
            ln(g, tx + 9, y, tx + 14, y, '#94a3b8', 1.2);
            txt(g, String(v), tx + 17, y, 8, C.muted, 'left', '600');
          });
          txt(g, '内能', gx, 208, 10.5, C.muted, 'left', '700');
          var ibY = 218, ibW = w - 14 - gx;
          rr(g, gx, ibY, ibW, 12, 6, '#e2e8f0');
          rr(g, gx, ibY, Math.max(5, ibW * an.inner / 100), 12, 6, m.change === '增大' ? C.orange : C.blue);
          txt(g, m.change === '增大' ? '↑ 内能增大' : '↓ 内能减小', gx, 246, 10.3, m.change === '增大' ? '#c2410c' : '#1d4ed8', 'left', '800');
          halo(g, m.conv, w / 2, 274, 14, m.color, 'center', '800');
          txt(g, m.desc, w / 2, 299, 10.1, C.sub, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '改变内能的方式', value: 'rub', options: [{ label: '搓手', value: 'rub' }, { label: '热传递', value: 'heat' }, { label: '气体膨胀', value: 'expand' }] },
        { type: 'range', id: 'time', label: '过程持续的时间', min: 0, max: 10, step: 1, value: 5, unit: ' s' }
      ],
      actions: [
        { id: 'fire', label: '压缩引火', primary: true, run: function (api) { api.set('fire', 1); api.refresh(); } },
        { id: 'reset', label: '恢复', run: function (api) { api.setMany({ fire: 0, mode: 'rub', time: 5 }); api.refresh(); } }
      ],
      initial: { fire: 0 },
      readouts: [
        { label: '温度', value: function (s, m) { return m.temp.toFixed(0); }, unit: '℃' },
        { label: '改变方式', value: function (s, m) { return m.way; } },
        { label: '内能变化', value: function (s, m) { return m.change; } },
        { label: '能量转化', value: function (s, m) { return m.conv; } },
        { label: '看到的现象', value: function (s, m) { return m.phen; } }
      ],
      compute: calc,
      note: '做功和热传递都能改变内能，效果等效：做功是能量的转化，热传递是能量的转移。气体对外做功，内能减小、温度降低；外界对气体做功，内能增大、温度升高。压缩空气引火，就是机械能转化为内能。'
    });
  };

  /* ============================================================
     ph14-l1 能量的转化与守恒：能量在怎样转化？
     ============================================================ */
  DEMOS['ph14-l1'] = function (container, ctx) {
    var SCENES = {
      kettle: { name: '电热水壶', chain: '电能 → 内能', inputLabel: '电能', input: 1000, usefulLabel: '水吸热', useful: 850, lossLabel: '散失', loss: 150, result: '账本平衡：能量守恒', color: C.orange, usefulColor: C.green, msg1: '收入 1000 J = 支出 1000 J：能量总量守恒', msg2: '电热丝把电能转化为内能，一部分热散失到空气中' },
      lamp: { name: '电灯', chain: '电能 → 光能 + 内能', inputLabel: '电能', input: 100, usefulLabel: '光能', useful: 30, lossLabel: '内能', loss: 70, result: '账本平衡：能量守恒', color: C.amber, usefulColor: C.yellow, msg1: '收入 100 J = 支出 100 J：能量总量守恒', msg2: '电灯发光时，电能主要转化为内能，只有一部分变成光能' },
      coaster: { name: '过山车', chain: '重力势能 → 动能 → 内能', inputLabel: '重力势能', input: 1000, usefulLabel: '机械能', useful: 850, lossLabel: '摩擦生热', loss: 150, result: '账本平衡：能量守恒', color: C.green, usefulColor: C.blue, msg1: '收入 1000 J = 支出 1000 J：能量总量守恒', msg2: '摩擦和空气阻力把一部分机械能变成内能，但能量没有消失' },
      pm: { name: '永动机', chain: '没有能量输入，却不断对外做功', inputLabel: '输入能量', input: 0, usefulLabel: '对外做功', useful: 100, lossLabel: '—', loss: 0, result: '账本不平：少了 100 J', color: C.red, usefulColor: C.red, pm: true, msg1: '0 J 的输入，做 100 J 的功：账本不平！', msg2: '永动机违背能量守恒定律，不可能制成' }
    };
    function calc(s) {
      var key = s.scene || 'kettle';
      var sc = SCENES[key] || SCENES.kettle;
      var out = sc.pm ? sc.useful : sc.useful + sc.loss;
      return { key: key, name: sc.name, chain: sc.chain, inputLabel: sc.inputLabel, input: sc.input, usefulLabel: sc.usefulLabel, useful: sc.useful, lossLabel: sc.lossLabel, loss: sc.loss, out: out, result: sc.result, color: sc.color, usefulColor: sc.usefulColor, pm: !!sc.pm, msg1: sc.msg1, msg2: sc.msg2 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 302, ariaLabel: '切换电热水壶、电灯、过山车和永动机，观察能量的转化和守恒',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '能量在怎样转化？', 14, 19, 13, C.ink, 'left', '800');
          tag(g, m.name, w - 12, 19, hexA(m.color, 0.13), m.color, 10.5, 'right');
          var cx = w / 2, cy = 96;
          if (m.key === 'kettle') {
            var kx = cx, ky = 98;
            for (var s1 = 0; s1 < 3; s1++) steamLine(g, kx - 12 + s1 * 12, ky - 30, ky - 52, t, s1 * 1.4, 'rgba(148,163,184,0.8)');
            g.save(); g.strokeStyle = '#64748b'; g.lineWidth = 5; g.lineCap = 'round';
            g.beginPath(); g.arc(kx - 31, ky + 6, 19, Math.PI * 0.58, Math.PI * 1.42); g.stroke(); g.restore();
            ln(g, kx + 30, ky - 6, kx + 47, ky - 19, '#64748b', 4);
            rr(g, kx - 30, ky - 17, 60, 52, 12, '#e2e8f0', '#64748b', 2);
            rr(g, kx - 22, ky - 23, 44, 10, 5, '#cbd5e1', '#64748b', 1.5);
            rr(g, kx - 36, ky + 34, 72, 10, 5, '#334155');
            circ(g, kx, ky + 8, 6, Math.sin(t * 5) > 0 ? '#f97316' : '#fdba74');
            txt(g, '电热水壶', kx, ky + 58, 9.8, C.muted, 'center', '600');
          } else if (m.key === 'lamp') {
            var lx = cx, ly = 92;
            var gr = g.createRadialGradient(lx, ly, 3, lx, ly, 58);
            gr.addColorStop(0, 'rgba(253,224,71,0.65)'); gr.addColorStop(1, 'rgba(253,224,71,0)');
            g.fillStyle = gr; g.beginPath(); g.arc(lx, ly, 58, 0, Math.PI * 2); g.fill();
            for (var r1 = 0; r1 < 10; r1++) {
              var a1 = r1 * Math.PI / 5 + 0.2;
              ln(g, lx + Math.cos(a1) * 36, ly + Math.sin(a1) * 36, lx + Math.cos(a1) * 48, ly + Math.sin(a1) * 48, 'rgba(234,179,8,0.75)', 2.2);
            }
            circ(g, lx, ly, 25, 'rgba(254,249,195,0.95)', '#ca8a04', 2);
            g.save(); g.strokeStyle = '#b45309'; g.lineWidth = 2; g.beginPath();
            g.moveTo(lx - 10, ly + 9); g.lineTo(lx - 4, ly - 6); g.lineTo(lx + 3, ly + 6); g.lineTo(lx + 10, ly - 9); g.stroke(); g.restore();
            rr(g, lx - 11, ly + 24, 22, 17, 5, '#cbd5e1', '#64748b', 1.5);
            ln(g, lx, ly + 41, lx, ly + 52, '#64748b', 2);
            txt(g, '电灯', lx, ly + 64, 9.8, C.muted, 'center', '600');
          } else if (m.key === 'coaster') {
            var x0 = w * 0.10, x1 = w * 0.90;
            var trackY = function (x) { var u = (x - x0) / (x1 - x0); return 138 - 42 * Math.sin(u * Math.PI) + 10 * Math.sin(u * Math.PI * 2); };
            g.save(); g.strokeStyle = '#64748b'; g.lineWidth = 3.2; g.lineJoin = 'round'; g.beginPath();
            for (var tx = x0; tx <= x1; tx += 4) { var ty = trackY(tx); if (tx === x0) g.moveTo(tx, ty); else g.lineTo(tx, ty); }
            g.stroke(); g.restore();
            for (var sp = 1; sp <= 3; sp++) { var sxp = x0 + (x1 - x0) * sp / 4; ln(g, sxp, trackY(sxp), sxp, 152, '#cbd5e1', 2); }
            var u2 = (t * 0.2) % 1; var cxp = x0 + u2 * (x1 - x0), cyp = trackY(cxp) - 10;
            rr(g, cxp - 12, cyp - 7, 24, 13, 4, '#f97316', '#c2410c', 1.5);
            circ(g, cxp - 6, cyp + 7, 3.2, '#334155'); circ(g, cxp + 6, cyp + 7, 3.2, '#334155');
            txt(g, '高处：重力势能大', x0 + 4, 74, 9.4, C.muted, 'left', '600');
            txt(g, '低处：动能大', x1 - 4, 74, 9.4, C.muted, 'right', '600');
            txt(g, '过山车', cx, 158, 9.8, C.muted, 'center', '600');
          } else {
            var px = cx - 22, py = 96;
            g.save(); g.translate(px, py); g.rotate(t * 1.3);
            for (var w1 = 0; w1 < 8; w1++) { var aw = w1 * Math.PI / 4; ln(g, Math.cos(aw) * 7, Math.sin(aw) * 7, Math.cos(aw) * 34, Math.sin(aw) * 34, '#94a3b8', 3.4); }
            g.restore();
            circ(g, px, py, 34, null, '#64748b', 3); circ(g, px, py, 7, '#64748b');
            ln(g, px, py + 34, px, 150, '#64748b', 3); rr(g, px - 24, 148, 48, 7, 3.5, '#64748b');
            g.save(); g.strokeStyle = C.red; g.lineWidth = 4; g.lineCap = 'round';
            g.beginPath(); g.moveTo(px - 18, py - 18); g.lineTo(px + 18, py + 18); g.moveTo(px + 18, py - 18); g.lineTo(px - 18, py + 18); g.stroke(); g.restore();
            halo(g, '不可能', px + 56, py - 6, 15, C.red, 'left', '800');
            txt(g, '不消耗能量，却一直做功？', cx, 126, 10.2, C.red, 'center', '700');
            txt(g, '永动机', px, 164, 9.8, C.muted, 'center', '600');
          }
          txt(g, m.chain, 14, 174, 10.8, C.sub, 'left', '700');
          var bx = 14, bxx = w - 14, bwid = bxx - bx;
          var maxVal = Math.max(m.input, m.out, 1);
          txt(g, '能量收入：' + m.inputLabel + ' ' + m.input + ' J', bx, 192, 10.4, m.pm ? C.red : C.ink, 'left', '700');
          rr(g, bx, 200, bwid, 14, 5, '#e2e8f0');
          if (m.input > 0) rr(g, bx, 200, bwid * m.input / maxVal, 14, 5, C.blue);
          if (m.pm) txt(g, '0 J', bx + 6, 207, 9.6, C.red, 'left', '800');
          txt(g, m.pm ? ('能量支出：' + m.usefulLabel + ' ' + m.useful + ' J') : ('能量支出：' + m.usefulLabel + ' ' + m.useful + ' J + ' + m.lossLabel + ' ' + m.loss + ' J'), bx, 231, 10.2, m.pm ? C.red : C.ink, 'left', '700');
          rr(g, bx, 239, bwid, 14, 5, '#e2e8f0');
          var uw = bwid * m.useful / maxVal, lw = bwid * m.loss / maxVal;
          if (uw > 0) rr(g, bx, 239, Math.max(3, uw), 14, 5, m.usefulColor);
          if (lw > 0) rr(g, bx + uw, 239, Math.max(3, lw), 14, 5, '#94a3b8');
          halo(g, m.msg1, w / 2, 268, 10.6, m.pm ? C.red : C.green, 'center', '800');
          txt(g, m.msg2, w / 2, 290, 10.1, m.pm ? '#b45309' : C.sub, 'center', '600');
        }
      },
      controls: [{ type: 'buttons', id: 'scene', label: '选择场景', value: 'kettle', options: [{ label: '电热水壶', value: 'kettle' }, { label: '电灯', value: 'lamp' }, { label: '过山车', value: 'coaster' }, { label: '永动机（试试看）', value: 'pm' }] }],
      readouts: [
        { label: '能量转化', value: function (s, m) { return m.chain; } },
        { label: '能量收入', value: function (s, m) { return m.input + ' J'; } },
        { label: '能量支出', value: function (s, m) { return m.out + ' J'; } },
        { label: '能量账本', value: function (s, m) { return m.result; } }
      ],
      compute: calc,
      note: '能量既不会凭空产生，也不会凭空消灭：它只会从一种形式转化为其他形式，或者从一个物体转移到其他物体，总量保持不变。永动机不消耗能量却要不断对外做功，违背能量守恒定律，不可能制成。能量守恒不等于“没有损失”：散失的内能仍然存在，只是不易再利用。'
    });
  };

  /* ============================================================
     ph14-l2 热机：汽油机的四个冲程
     ============================================================ */
  DEMOS['ph14-l2'] = function (container, ctx) {
    var ST = [
      { name: '吸气冲程', intake: '开', exhaust: '关', piston: '向下', energy: '—', desc: '吸气冲程：进气门打开，汽油和空气的混合物进入汽缸', color: C.cyan, fill: 'rgba(8,145,178,0.14)' },
      { name: '压缩冲程', intake: '关', exhaust: '关', piston: '向上', energy: '机械能 → 内能', desc: '压缩冲程：两个气门关闭，机械能转化为内能', color: C.purple, fill: 'rgba(124,58,237,0.18)' },
      { name: '做功冲程', intake: '关', exhaust: '关', piston: '向下', energy: '内能 → 机械能', desc: '做功冲程：火花塞点火，内能转化为机械能', color: C.orange, fill: 'rgba(234,88,12,0.26)' },
      { name: '排气冲程', intake: '关', exhaust: '开', piston: '向上', energy: '—', desc: '排气冲程：排气门打开，把废气排出汽缸', color: C.muted, fill: 'rgba(100,116,139,0.18)' }
    ];
    var an = { stroke: -1, phase: 0, last: 0 };
    function calc(s) {
      var st = clamp(Math.round(Number(s.stroke) || 0), 0, 3);
      var d = ST[st];
      return { stroke: st, name: d.name, intake: d.intake, exhaust: d.exhaust, piston: d.piston, energy: d.energy, desc: d.desc, color: d.color, fill: d.fill, valves: '进气门' + d.intake + '，排气门' + d.exhaust, cycle: Math.max(0, Math.round(Number(s.cycle) || 0)) };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 336, ariaLabel: '汽油机的四个冲程：点下一个冲程，观察气门、活塞、曲轴和能量转化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = clamp(t - an.last, 0, 0.05); an.last = t;
          if (an.stroke !== m.stroke) { an.stroke = m.stroke; an.phase = 0; }
          var speed = Number(s.speed) || 1;
          an.phase = Math.min(1, an.phase + dt * 0.55 * speed);
          bg(g, w, h);
          txt(g, '汽油机的四个冲程', 14, 19, 13, C.ink, 'left', '800');
          tag(g, '当前：' + m.name.replace('冲程', ''), w - 12, 19, hexA(m.color, 0.14), m.color, 10.5, 'right');
          txt(g, '进气门：' + m.intake, 14, 43, 10.2, m.intake === '开' ? '#059669' : C.muted, 'left', '700');
          txt(g, '火花塞', w / 2, 43, 10.2, m.stroke === 2 ? '#c2410c' : C.muted, 'center', '700');
          txt(g, '排气门：' + m.exhaust, w - 14, 43, 10.2, m.exhaust === '开' ? '#b45309' : C.muted, 'right', '700');
          var cx = w / 2, bw = clamp(w * 0.30, 96, 140), left = cx - bw / 2, right = cx + bw / 2;
          var cTop = 66, cBot = 204, crankY = 240, cr = 25;
          var angle = m.stroke * Math.PI + an.phase * Math.PI;
          var pistonCY = 146 - 27 * Math.cos(angle), pistonTop = pistonCY - 6;
          rr(g, left, cTop, bw, cBot - cTop, 9, 'rgba(248,250,252,0.95)', '#94a3b8', 2);
          g.save(); D.rr(g, left + 4, cTop + 3, bw - 8, cBot - cTop - 6, 7); g.clip();
          g.fillStyle = m.fill; g.fillRect(left + 5, cTop + 4, bw - 10, Math.max(0, pistonTop - cTop - 4));
          if (m.stroke === 2) {
            var fg = g.createRadialGradient(cx, cTop + 16, 2, cx, cTop + 16, 46);
            fg.addColorStop(0, 'rgba(253,224,71,0.9)'); fg.addColorStop(0.5, 'rgba(249,115,22,0.55)'); fg.addColorStop(1, 'rgba(249,115,22,0)');
            g.fillStyle = fg; g.fillRect(left + 5, cTop + 4, bw - 10, Math.max(0, pistonTop - cTop - 4));
          }
          var n = m.stroke === 1 ? 18 : 14;
          for (var i = 0; i < n; i++) {
            var fx = (i * 37 + 11) % 100 / 100, fy = (i * 53 + 17) % 100 / 100;
            var mx = left + 11 + fx * (bw - 22) + Math.sin(t * 3 + i * 1.7) * 2.2;
            var my = 74 + fy * Math.max(8, pistonTop - 78) + Math.cos(t * 4 + i) * 2;
            if (my < pistonTop - 3) circ(g, mx, my, 2.1, m.stroke === 0 ? 'rgba(8,145,178,0.8)' : (m.stroke === 1 ? 'rgba(124,58,237,0.8)' : (m.stroke === 2 ? 'rgba(194,65,12,0.85)' : 'rgba(100,116,139,0.7)')));
          }
          g.restore();
          var portL = cx - bw * 0.27, portR = cx + bw * 0.27;
          var vLy = cTop + (m.intake === '开' ? 6 : 1), vRy = cTop + (m.exhaust === '开' ? 6 : 1);
          ln(g, portL, 48, portL, vLy, m.intake === '开' ? '#059669' : '#64748b', 2.6);
          ln(g, portL - 8, vLy, portL + 8, vLy, m.intake === '开' ? '#059669' : '#64748b', 3.4);
          ln(g, portR, 48, portR, vRy, m.exhaust === '开' ? '#b45309' : '#64748b', 2.6);
          ln(g, portR - 8, vRy, portR + 8, vRy, m.exhaust === '开' ? '#b45309' : '#64748b', 3.4);
          rr(g, cx - 4, 51, 8, 15, 2, '#f1f5f9', '#475569', 1.2);
          if (m.stroke === 2 && an.phase < 0.4) {
            g.save(); g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.beginPath();
            g.moveTo(cx, 67); g.lineTo(cx - 6, 73); g.lineTo(cx + 1, 77); g.lineTo(cx - 5, 84);
            g.moveTo(cx, 67); g.lineTo(cx + 6, 73); g.lineTo(cx - 1, 78); g.lineTo(cx + 5, 84);
            g.stroke(); g.restore();
          }
          if (m.intake === '开') {
            for (var a = 0; a < 4; a++) {
              var q = (t * 0.9 + a * 0.25) % 1;
              circ(g, portL + Math.sin(t * 4 + a) * 3, 48 + q * 24, 2.3, 'rgba(8,145,178,0.85)');
            }
            arr(g, portL - 18, 48, portL - 18, 68, C.cyan, 2);
          }
          if (m.exhaust === '开') {
            for (var e = 0; e < 4; e++) {
              var q2 = (t * 0.9 + e * 0.25) % 1;
              circ(g, portR + Math.sin(t * 4 + e) * 3, 70 - q2 * 22, 2.3, 'rgba(100,116,139,0.8)');
            }
            arr(g, portR + 18, 66, portR + 18, 46, C.muted, 2);
          }
          rr(g, left + 4, pistonTop, bw - 8, 12, 3, '#cbd5e1', '#475569', 1.5);
          ln(g, left + 9, pistonTop + 4, right - 9, pistonTop + 4, '#94a3b8', 1);
          txt(g, '活塞', left - 8, pistonCY, 9.6, C.muted, 'right', '600');
          var pinX = cx, pinY = pistonCY, ckx = cx + cr * Math.sin(angle), cky = crankY - cr * Math.cos(angle);
          ln(g, pinX, pinY, ckx, cky, '#64748b', 5);
          circ(g, cx, crankY, 27, 'rgba(241,245,249,0.85)', '#64748b', 3);
          ln(g, cx, crankY, ckx, cky, '#475569', 5);
          circ(g, ckx, cky, 4.5, C.orange, '#9a3412', 1.2);
          circ(g, cx, crankY, 5.5, '#475569');
          txt(g, '曲轴', cx + 36, crankY - 2, 9.8, C.muted, 'left', '600');
          halo(g, m.desc, w / 2, 285, 10.4, m.color, 'center', '800');
          var labels = ['吸气', '压缩', '做功', '排气'];
          var xs = [w * 0.16, w * 0.38, w * 0.62, w * 0.84];
          for (var k = 0; k < 4; k++) tag(g, labels[k], xs[k], 318, k === m.stroke ? hexA(m.color, 0.16) : '#f1f5f9', k === m.stroke ? m.color : '#94a3b8', 10, 'center');
        }
      },
      controls: [{ type: 'range', id: 'speed', label: '动画快慢', min: 0.5, max: 2, step: 0.5, value: 1, unit: '×' }],
      actions: [
        { id: 'next', label: '下一个冲程', primary: true, run: function (api) {
            var cur = clamp(Math.round(Number(api.get('stroke')) || 0), 0, 3);
            var nxt = (cur + 1) % 4;
            var cyc = Math.max(0, Math.round(Number(api.get('cycle')) || 0));
            if (nxt === 0) cyc++;
            an.stroke = nxt; an.phase = 0;
            api.setMany({ stroke: nxt, cycle: cyc }); api.refresh();
          } },
        { id: 'reset', label: '回到吸气冲程', run: function (api) { an.stroke = 0; an.phase = 0; api.setMany({ stroke: 0, cycle: 0 }); api.refresh(); } }
      ],
      initial: { stroke: 0, cycle: 0 },
      readouts: [
        { label: '当前冲程', value: function (s, m) { return m.name; } },
        { label: '气门状态', value: function (s, m) { return m.valves; } },
        { label: '活塞运动', value: function (s, m) { return m.piston; } },
        { label: '能量转化', value: function (s, m) { return m.energy; } },
        { label: '完成工作循环', value: function (s, m) { return m.cycle; }, unit: '个' }
      ],
      compute: calc,
      note: '汽油机一个工作循环包括吸气、压缩、做功、排气四个冲程，活塞往复两次、曲轴转两周、对外做功一次。压缩冲程：机械能转化为内能；做功冲程：内能转化为机械能。汽油机靠火花塞点火，柴油机靠喷油嘴喷油、压燃。'
    });
  };

  /* ============================================================
     ph14-l3 热机的效率：热机效率能到 100% 吗？
     ============================================================ */
  DEMOS['ph14-l3'] = function (container, ctx) {
    var FUEL = {
      gasoline: { name: '汽油', q: 4.6e7 },
      diesel: { name: '柴油', q: 4.3e7 },
      alcohol: { name: '酒精', q: 3.0e7 }
    };
    var an = { u: 26, ex: 50, h: 12, f: 12, init: false };
    function calc(s) {
      var f = FUEL[s.fuel] || FUEL.gasoline;
      var ex = clamp(Number(s.exhaust) || 0, 0, 60);
      var heat = clamp(Number(s.heat) || 0, 0, 20);
      var fric = clamp(Number(s.friction) || 0, 0, 20);
      var loss = ex + heat + fric;
      var useful = Math.max(0, 100 - loss);
      var msg = useful >= 100 ? '理想极限：实际做不到' : (useful <= 0 ? '没有有用功：损失合计达到 100%' : (ex >= heat && ex >= fric ? '废气带走的热量最多' : (heat >= fric ? '散热损失较多' : '摩擦损失较多')));
      return { fuel: f.name, q: f.q, ex: ex, heat: heat, fric: fric, loss: loss, useful: useful, Qin: f.q, W: f.q * useful / 100, eta: useful, msg: msg };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '拖动废气、散热、摩擦损失滑块，观察有用的能量和热机效率怎样变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          if (!an.init) { an.u = m.useful; an.ex = m.ex; an.h = m.heat; an.f = m.fric; an.init = true; }
          an.u += (m.useful - an.u) * 0.12; an.ex += (m.ex - an.ex) * 0.12; an.h += (m.heat - an.h) * 0.12; an.f += (m.fric - an.f) * 0.12;
          bg(g, w, h);
          txt(g, '热机效率能到 100% 吗？', 14, 19, 13, C.ink, 'left', '800');
          tag(g, 'η = W有用 / Q放', w - 12, 19, '#e0f2fe', '#0369a1', 10, 'right');
          txt(g, m.fuel + ' 1 kg 完全燃烧放热 Q放 = ' + sci(m.Qin) + ' J', 14, 43, 10.5, C.sub, 'left', '700');
          var x0 = 16, x1 = w - 16, bwid = x1 - x0, by = 62, bh = 36;
          var segs = [
            { label: '有用', pct: m.useful, cur: an.u, color: '#059669' },
            { label: '废气', pct: m.ex, cur: an.ex, color: '#64748b' },
            { label: '散热', pct: m.heat, cur: an.h, color: '#f97316' },
            { label: '摩擦', pct: m.fric, cur: an.f, color: '#7C3AED' }
          ];
          g.save(); D.rr(g, x0, by, bwid, bh, 8); g.clip();
          var xx = x0;
          segs.forEach(function (sg) {
            var sw = bwid * sg.cur / 100;
            if (sw > 0.5) { rr(g, xx, by, sw, bh, 0, sg.color); if (sw > 48) txt(g, sg.label + ' ' + Math.round(sg.pct) + '%', xx + sw / 2, by + bh / 2 + 1, 9.6, '#ffffff', 'center', '800'); }
            xx += sw;
          });
          g.fillStyle = 'rgba(255,255,255,0.3)';
          var shineX = x0 + ((t * 60) % 100) / 100 * bwid;
          g.fillRect(shineX, by, 2, bh);
          g.restore();
          rr(g, x0, by, bwid, bh, 8, null, '#94a3b8', 1.2);
          var legend = [
            { label: '有用功', pct: m.useful, color: '#059669' },
            { label: '废气带走', pct: m.ex, color: '#64748b' },
            { label: '散热损失', pct: m.heat, color: '#f97316' },
            { label: '摩擦损失', pct: m.fric, color: '#7C3AED' }
          ];
          for (var i = 0; i < 4; i++) {
            var lx = 16 + (i % 2) * (w * 0.47), ly = 118 + Math.floor(i / 2) * 19;
            circ(g, lx + 4, ly, 4, legend[i].color);
            txt(g, legend[i].label + ' ' + legend[i].pct + '%', lx + 13, ly, 10, C.sub, 'left', '600');
          }
          txt(g, '热机效率 η =', 16, 170, 11.5, C.sub, 'left', '700');
          halo(g, m.eta.toFixed(0) + '%', 106, 170, 21, m.eta >= 100 ? C.red : C.green, 'left', '800');
          if (m.eta >= 100) tag(g, '理想模型', w - 16, 170, '#fee2e2', '#b91c1c', 10, 'right');
          rr(g, x0, 190, bwid, 12, 6, '#e2e8f0');
          rr(g, x0, 190, Math.max(3, bwid * m.eta / 100), 12, 6, m.eta >= 100 ? C.red : C.green);
          circ(g, x0 + bwid * m.eta / 100, 196, 5.5, '#ffffff', m.eta >= 100 ? C.red : C.green, 2);
          txt(g, '0', x0, 213, 8.8, C.muted, 'left', '600');
          txt(g, '50%', x0 + bwid / 2, 213, 8.8, C.muted, 'center', '600');
          txt(g, '100%', x1, 213, 8.8, C.muted, 'right', '600');
          if (m.eta >= 100) {
            halo(g, '损失全为 0 → 模型里 η = 100%', w / 2, 234, 10.8, C.orange, 'center', '800');
            halo(g, '理想极限！真实热机做不到', w / 2, 257, 12, C.red, 'center', '800');
            txt(g, '废气、散热、摩擦损失无法全部消除；能量守恒', w / 2, 280, 9.8, C.sub, 'center', '600');
          } else {
            halo(g, m.msg, w / 2, 234, 10.8, C.amber, 'center', '800');
            txt(g, '提高效率：充分燃烧、减少散热和废气带走、减小摩擦', w / 2, 257, 9.9, C.sub, 'center', '600');
            txt(g, '损失的能量没有消失，只是变成不易再利用的内能', w / 2, 280, 9.9, C.sub, 'center', '600');
          }
        }
      },
      controls: [
        { type: 'buttons', id: 'fuel', label: '燃料（1 kg）', value: 'gasoline', options: [{ label: '汽油', value: 'gasoline' }, { label: '柴油', value: 'diesel' }, { label: '酒精', value: 'alcohol' }] },
        { type: 'range', id: 'exhaust', label: '废气带走', min: 0, max: 60, step: 10, value: 50, unit: '%' },
        { type: 'range', id: 'heat', label: '散热损失', min: 0, max: 20, step: 4, value: 12, unit: '%' },
        { type: 'range', id: 'friction', label: '摩擦损失', min: 0, max: 20, step: 4, value: 12, unit: '%' }
      ],
      actions: [
        { id: 'zero', label: '损失全部调为 0', primary: true, run: function (api) { api.setMany({ exhaust: 0, heat: 0, friction: 0 }); api.refresh(); } },
        { id: 'default', label: '恢复常见值', run: function (api) { api.setMany({ fuel: 'gasoline', exhaust: 50, heat: 12, friction: 12 }); api.refresh(); } }
      ],
      readouts: [
        { label: '燃料放热 Q放', value: function (s, m) { return sci(m.Qin); }, unit: 'J' },
        { label: '有用功 W有用', value: function (s, m) { return sci(m.W); }, unit: 'J' },
        { label: '损失合计', value: function (s, m) { return m.loss.toFixed(0); }, unit: '%' },
        { label: '热机效率 η', value: function (s, m) { return m.eta.toFixed(0); }, unit: '%' },
        { label: '说明', value: function (s, m) { return m.msg; } }
      ],
      compute: calc,
      note: '热值是燃料的特性，Q放 = mq。热机效率 η = W有用 / Q放 × 100%，总小于 100%。把所有损失都调成 0 只会得到理想模型里的 100%：真实热机中废气带走的热量、散热和摩擦损失不可能全部消除。提高效率：让燃料充分燃烧、减少散热和废气带走的热量、减小摩擦；损失的能量并没有消失。'
    });
  };

  /* ============================================================
     ph14-l4 跨学科实践：制作简易热机模型
     ============================================================ */
  DEMOS['ph14-l4'] = function (container, ctx) {
    var an = { boil: 0, rot: 0, last: 0 };
    function calc(s) {
      var heat = s.heat ? 1 : 0;
      var boil = clamp(Number(s.boil) || 0, 0, 1);
      var steamSet = clamp(Number(s.steam) || 0, 0, 100);
      var nozzle = clamp(Number(s.nozzle) || 3, 1, 5);
      var load = clamp(Number(s.load) || 0, 0, 10);
      var thermal = clamp((boil - 0.22) / 0.78, 0, 1);
      var effSteam = steamSet * thermal * (heat ? 1 : 0.35);
      var rpm = Math.round(effSteam * (6 - nozzle) * 6 / (2 + load));
      var status = (!heat && boil < 0.05) ? '未加热' : (boil < 0.22 ? (heat ? '水正在升温' : '余热渐散') : (boil < 0.98 ? (heat ? '快沸腾了' : '停止加热，蒸汽渐少') : (heat ? '水沸腾，产生蒸汽' : '停止加热，蒸汽渐少')));
      return { heat: heat, boil: boil, steamSet: steamSet, nozzle: nozzle, load: load, effSteam: effSteam, rpm: rpm, status: status, temp: 20 + boil * 80 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 312, ariaLabel: '简易热机模型：点加热，看水沸腾后蒸汽推动叶轮转动，调节喷口粗细、蒸汽量和叶轮阻力',
        draw: function (g, w, h, s, t) {
          var dt = clamp(t - an.last, 0, 0.05); an.last = t;
          if (s.heat) an.boil = Math.min(1, an.boil + dt * 0.26); else an.boil = Math.max(0, an.boil - dt * 0.32);
          s.boil = an.boil;
          var m = calc(s);
          an.rot += dt * Math.min(2.8, m.rpm / 110) * Math.PI * 2;
          bg(g, w, h);
          txt(g, '简易热机模型转起来', 14, 19, 13, C.ink, 'left', '800');
          tag(g, '化学能→内能→机械能', w - 12, 19, '#ffedd5', '#9a3412', 9.8, 'right');
          ln(g, 16, 228, w - 16, 228, '#cbd5e1', 2);
          var tx = w * 0.26, wx = w * 0.79, wy = 132, R = clamp(w * 0.12, 30, 42);
          var nx = wx - R - clamp(w * 0.06, 12, 34), ny = wy - R * 0.35;
          /* 支架 */
          ln(g, tx - 44, 74, tx - 44, 228, '#64748b', 3);
          ln(g, tx - 44, 118, tx - 14, 118, '#64748b', 3);
          rr(g, tx - 56, 223, 52, 6, 3, '#64748b');
          /* 试管 */
          rr(g, tx - 13, 94, 26, 94, 12, 'rgba(255,255,255,0.88)', '#64748b', 2);
          g.save(); D.rr(g, tx - 11, 96, 22, 90, 10); g.clip();
          var waterTop = 146 + Math.sin(t * 3) * 1.2;
          g.fillStyle = 'rgba(56,189,248,0.5)'; g.fillRect(tx - 11, waterTop, 22, 94 - (waterTop - 94));
          if (an.boil > 0.22) {
            for (var b = 0; b < 5; b++) {
              var bw2 = ((t * (0.7 + an.boil * 0.8) + b * 0.23) % 1);
              circ(g, tx - 6 + (b * 7) % 12, 182 - bw2 * 32, 1.8 + (b % 2) * 0.8, 'rgba(255,255,255,0.85)');
            }
          }
          g.restore();
          rr(g, tx - 15, 88, 30, 12, 4, '#a16207', '#78350f', 1.5);
          g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(tx, 90); g.lineTo(tx, 80); g.lineTo(nx, ny); g.stroke(); g.restore();
          circ(g, nx, ny, 3, '#64748b');
          /* 酒精灯 */
          if (m.heat) flame(g, tx, 196, 0.95, t, 0.2);
          rr(g, tx - 18, 198, 36, 26, 7, '#e0f2fe', '#64748b', 1.5);
          rr(g, tx - 7, 193, 14, 6, 2, '#94a3b8');
          txt(g, '酒精灯', tx, 244, 9.4, C.muted, 'center', '600');
          txt(g, '试管', tx - 20, 104, 9.4, C.muted, 'right', '600');
          /* 叶轮 */
          ln(g, wx, wy, wx, 228, '#64748b', 4);
          rr(g, wx - 16, 224, 32, 6, 3, '#64748b');
          circ(g, wx, wy, R + 5, null, 'rgba(8,145,178,0.25)', 1.2);
          for (var i = 0; i < 6; i++) {
            var a = an.rot + i * Math.PI / 3;
            ln(g, wx + Math.cos(a) * 7, wy + Math.sin(a) * 7, wx + Math.cos(a) * (R - 3), wy + Math.sin(a) * (R - 3), '#0891B2', 7);
            circ(g, wx + Math.cos(a) * (R - 2), wy + Math.sin(a) * (R - 2), 4, '#06b6d4');
          }
          circ(g, wx, wy, 8, '#0e7490', '#ffffff', 1.6);
          txt(g, '叶轮', wx, wy - R - 16, 9.8, C.muted, 'center', '700');
          if (m.effSteam > 1) {
            var gap = Math.max(9, wx - R - nx);
            for (var p = 0; p < 5; p++) {
              var u3 = (t * 1.7 + p * 0.2) % 1;
              var px = nx + gap * u3, py = ny + Math.sin(u3 * Math.PI) * -2 + Math.sin(t * 8 + p) * 2;
              circ(g, px, py, 2.2 + u3 * 2.4, 'rgba(255,255,255,' + (0.8 - u3 * 0.45) + ')');
              circ(g, px, py, 1.1 + u3 * 1.1, 'rgba(100,116,139,' + (0.55 - u3 * 0.3) + ')');
            }
            for (var j = 0; j < 3; j++) ln(g, nx, ny - 3 + j * 3, nx + gap * 0.35, ny - 1 + j * 2, 'rgba(148,163,184,0.55)', 1.1);
          }
          halo(g, '化学能 → 内能 → 叶轮的机械能', w / 2, 270, 11.6, '#9a3412', 'center', '800');
          txt(g, m.status + ' · 叶轮 ' + m.rpm + ' r/min', w / 2, 294, 10.4, C.sub, 'center', '700');
        }
      },
      controls: [
        { type: 'range', id: 'steam', label: '蒸汽量（火力）', min: 0, max: 100, step: 5, value: 60, unit: '%' },
        { type: 'range', id: 'nozzle', label: '喷口粗细', min: 1, max: 5, step: 1, value: 3, unit: ' mm' },
        { type: 'range', id: 'load', label: '叶轮阻力', min: 0, max: 10, step: 1, value: 3, unit: ' 级' }
      ],
      actions: [
        { id: 'heat', label: '加热', primary: true, run: function (api) { api.set('heat', 1); api.refresh(); } },
        { id: 'stop', label: '停止加热', run: function (api) { api.set('heat', 0); api.refresh(); } },
        { id: 'reset', label: '恢复初始', run: function (api) { an.boil = 0; an.rot = 0; api.setMany({ heat: 0, steam: 60, nozzle: 3, load: 3 }); api.refresh(); } }
      ],
      initial: { heat: 0, boil: 0 },
      readouts: [
        { label: '水温（估算）', value: function (s, m) { return m.temp.toFixed(0); }, unit: '℃' },
        { label: '水的状态', value: function (s, m) { return m.status; } },
        { label: '有效蒸汽量', value: function (s, m) { return m.effSteam.toFixed(0); }, unit: '%' },
        { label: '叶轮转速', value: function (s, m) { return m.rpm; }, unit: 'r/min' },
        { label: '能量转化', value: function (s, m) { return '化学能 → 内能 → 机械能'; } }
      ],
      compute: calc,
      note: '加热使水沸腾，水蒸气从细喷口喷出推动叶轮：燃料的化学能转化为内能，再转化为叶轮的机械能。喷口越细、蒸汽越足，叶轮转得越快；阻力越大，转得越慢。模型效率低，散热、摩擦、漏气都会损失能量；改进要减少漏气、摩擦和散热。安全提醒：加热容器不能密封，喷口不能对着人，防止烫伤。'
    });
  };

  /* ============================================================
     ph15-l1 两种电荷：摩擦起电与两种电荷
     ============================================================ */
  DEMOS['ph15-l1'] = function (container, ctx) {
    var an = { approach: 0, rub: 2, swing: 0, leaves: 0, rise: 0, last: 0, rod: '', target: '' };
    function calc(s) {
      var charged = s.charged ? 1 : 0;
      var rod = s.rod === 'rubber' ? 'rubber' : 'glass';
      var target = s.target || 'paper';
      var sign = rod === 'glass' ? '+' : '−';
      var targetSign = target === 'glass' ? '+' : (target === 'rubber' ? '−' : '');
      var mode = 'none';
      if (charged) {
        if (target === 'paper') mode = 'attract';
        else if (target === 'foil') mode = 'foil';
        else mode = sign === targetSign ? 'repel' : 'attract';
      }
      var targetName = target === 'paper' ? '纸屑' : (target === 'glass' ? '悬挂的玻璃棒' : (target === 'rubber' ? '悬挂的橡胶棒' : '验电器'));
      var phenomenon = '还没有带电，先摩擦一下';
      var result = '摩擦起电后，再靠近目标';
      if (charged) {
        if (target === 'paper') { phenomenon = '纸屑被吸了起来'; result = '带电体吸引轻小物体'; }
        else if (target === 'foil') { phenomenon = '验电器的金属箔张开了'; result = '同种电荷相互排斥'; }
        else if (sign === targetSign) { phenomenon = targetName + '被推开'; result = '同种电荷相互排斥'; }
        else { phenomenon = targetName + '被吸了过来'; result = '异种电荷相互吸引'; }
      }
      return { charged: charged, rod: rod, target: target, sign: sign, targetSign: targetSign, mode: mode, phenomenon: phenomenon, result: result, rodName: rod === 'glass' ? '玻璃棒' : '橡胶棒', cloth: rod === 'glass' ? '丝绸' : '毛皮', targetName: targetName, rubWay: rod === 'glass' ? '丝绸摩擦玻璃棒 → 带正电' : '毛皮摩擦橡胶棒 → 带负电' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '选择玻璃棒或橡胶棒，点击摩擦起电，再靠近纸屑、悬挂的带电棒或验电器，观察吸引和排斥',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = clamp(t - an.last, 0, 0.05); an.last = t;
          an.approach += ((m.charged ? 1 : 0) - an.approach) * Math.min(1, dt * 5 + 0.06);
          an.rub = Math.min(1.2, an.rub + dt * 1.5);
          var wantSwing = 0, wantLeaves = 0, wantRise = 0;
          if (m.charged && an.approach > 0.55) {
            if (m.mode === 'repel') wantSwing = 0.3;
            else if (m.target === 'glass' || m.target === 'rubber') wantSwing = -0.24;
            if (m.target === 'paper') wantRise = 1;
            if (m.target === 'foil') wantLeaves = 1;
          }
          an.swing += (wantSwing - an.swing) * Math.min(1, dt * 6 + 0.04);
          an.leaves += (wantLeaves - an.leaves) * Math.min(1, dt * 6 + 0.04);
          an.rise += (wantRise - an.rise) * Math.min(1, dt * 6 + 0.04);
          bg(g, w, h);
          txt(g, '摩擦起电与两种电荷', 14, 19, 13, C.ink, 'left', '800');
          tag(g, '同种相斥，异种相吸', w - 12, 19, '#e0f2fe', '#0369a1', 9.8, 'right');
          ln(g, 12, 207, w - 12, 207, '#e2e8f0', 2);
          var targetX = w * 0.76, rodLen = clamp(w * 0.28, 68, 118), rodY = 128;
          var tipTarget = m.target === 'paper' ? w * 0.64 : targetX - 12;
          var rodX = 18 + an.approach * Math.max(0, tipTarget - 18 - rodLen);
          if (m.target === 'paper') {
            for (var i = 0; i < 8; i++) {
              var bx = targetX - 38 + i * 11;
              var by = 199 - 52 * an.rise * (0.65 + 0.35 * Math.sin(t * 7 + i * 1.3));
              g.save(); g.translate(bx + Math.sin(t * 3 + i) * an.rise * 5, by); g.rotate(Math.sin(t * 4 + i) * 0.2 * an.rise);
              rr(g, -5, -3, 10, 6, 2, '#fef3c7', '#d6b56d', 1); g.restore();
            }
            txt(g, '纸屑', targetX, 218, 9.6, C.muted, 'center', '600');
          } else if (m.target === 'foil') {
            circ(g, targetX, 128, 8, '#cbd5e1', '#64748b', 1.6);
            rr(g, targetX - 2, 136, 4, 32, 2, '#cbd5e1', '#64748b', 1.2);
            var aL = an.leaves * 0.36;
            g.save(); g.translate(targetX, 168);
            ln(g, 0, 0, -Math.sin(aL) * 34, Math.cos(aL) * 34, '#94a3b8', 3.6);
            ln(g, 0, 0, Math.sin(aL) * 34, Math.cos(aL) * 34, '#94a3b8', 3.6);
            g.restore();
            rr(g, targetX - 13, 201, 26, 6, 3, '#cbd5e1', '#64748b', 1.2);
            txt(g, '验电器', targetX, 218, 9.6, C.muted, 'center', '600');
          } else {
            var pivY = 76;
            ln(g, targetX, 30, targetX, pivY, '#94a3b8', 1.6); circ(g, targetX, 30, 2.5, '#64748b');
            g.save(); g.translate(targetX, pivY); g.rotate(an.swing);
            var tcol = m.target === 'glass' ? 'rgba(186,230,253,0.96)' : '#334155';
            rr(g, -5, 6, 10, 86, 5, tcol, m.target === 'glass' ? '#0284c7' : '#0f172a', 1.5);
            for (var k = 0; k < 4; k++) txt(g, m.targetSign, 0, 23 + k * 18, 11, m.target === 'glass' ? '#0369a1' : '#ffffff', 'center', '800');
            g.restore();
          }
          /* 被摩擦的棒 */
          var rcol = m.rod === 'glass' ? 'rgba(186,230,253,0.96)' : '#334155';
          var redge = m.rod === 'glass' ? '#0284c7' : '#0f172a';
          rr(g, rodX, rodY - 6, rodLen, 12, 5, rcol, redge, 1.6);
          if (m.charged) { for (var q = 0; q < 4; q++) txt(g, m.sign, rodX + 16 + q * (rodLen - 32) / 3, rodY, 11, m.rod === 'glass' ? '#0369a1' : '#ffffff', 'center', '800'); }
          halo(g, m.rodName + '（' + (m.charged ? m.sign : '未带电') + '）', rodX + rodLen / 2, 108, 9.8, m.rod === 'glass' ? '#0369a1' : '#334155', 'center', '800');
          /* 丝绸 / 毛皮 */
          var rubbing = an.rub < 1.1;
          var clothX = rubbing ? 18 + Math.min(1, an.rub) * rodLen * 0.7 : 14;
          var clothY = rubbing ? 118 : 146;
          rr(g, clothX, clothY, 30, 16, 8, m.rod === 'glass' ? '#f9a8d4' : '#d6d3d1', m.rod === 'glass' ? '#be185d' : '#78716c', 1.3);
          for (var c = 0; c < 3; c++) ln(g, clothX + 7 + c * 7, clothY + 4, clothX + 9 + c * 7, clothY + 12, 'rgba(255,255,255,0.7)', 1.2);
          halo(g, m.cloth, clothX + 15, clothY + 26, 9.4, C.sub, 'center', '700');
          if (rubbing) { for (var sp = 0; sp < 4; sp++) circ(g, clothX + 6 + sp * 6, clothY - 6 - (sp % 2) * 4, 2, 'rgba(253,224,71,0.95)'); }
          /* 文字说明 */
          var setup = m.rodName + '（' + (m.charged ? m.sign : '未带电') + '）' + (m.target === 'foil' ? ' 接触 验电器的金属球' : ' 靠近 ' + m.targetName + (m.targetSign ? '（' + m.targetSign + '）' : ''));
          txt(g, setup, w / 2, 238, 10.1, C.sub, 'center', '700');
          halo(g, m.charged ? ('现象：' + m.phenomenon) : '先点“摩擦起电”，让棒带上电荷', w / 2, 260, 11, m.charged ? '#b45309' : C.muted, 'center', '800');
          halo(g, m.charged ? ('结论：' + m.result) : '摩擦起电的实质：电子发生转移', w / 2, 284, 12.4, m.charged ? C.blue : C.ink, 'center', '800');
        }
      },
      controls: [
        { type: 'buttons', id: 'rod', label: '带电的棒', value: 'glass', options: [{ label: '玻璃棒（丝绸摩擦）', value: 'glass' }, { label: '橡胶棒（毛皮摩擦）', value: 'rubber' }] },
        { type: 'buttons', id: 'target', label: '把它靠近', value: 'paper', options: [{ label: '纸屑', value: 'paper' }, { label: '玻璃棒', value: 'glass' }, { label: '橡胶棒', value: 'rubber' }, { label: '验电器', value: 'foil' }] }
      ],
      actions: [
        { id: 'rub', label: '摩擦起电', primary: true, run: function (api) { an.rub = 0; api.set('charged', 1); api.refresh(); } },
        { id: 'discharge', label: '放电重置', run: function (api) { api.set('charged', 0); api.refresh(); } }
      ],
      initial: { charged: 0 },
      readouts: [
        { label: '摩擦方式', value: function (s, m) { return m.rubWay; } },
        { label: '带电情况', value: function (s, m) { return m.charged ? ('已带电（' + m.sign + '）') : '未带电'; } },
        { label: '观察到的现象', value: function (s, m) { return m.charged ? m.phenomenon : '—'; } },
        { label: '结论', value: function (s, m) { return m.charged ? m.result : '先摩擦起电'; } }
      ],
      compute: calc,
      onState: function (api) {
        if (an.rod !== api.state.rod || an.target !== api.state.target) {
          an.rod = api.state.rod; an.target = api.state.target;
          an.approach = 0; an.swing = 0; an.leaves = 0; an.rise = 0;
        }
      },
      note: '丝绸摩擦过的玻璃棒带正电，毛皮摩擦过的橡胶棒带负电。同种电荷相互排斥，异种电荷相互吸引；带电体还能吸引轻小物体。摩擦起电的实质是电子发生转移，不是创造电荷；验电器利用同种电荷相互排斥来检验物体是否带电。'
    });
  };

  /* ============================================================
     ph15-l2 电流和电路：让电流动起来
     ============================================================ */
  DEMOS['ph15-l2'] = function (container, ctx) {
    var an = { flow: 0, last: 0, heat: 0 };
    function calc(s) {
      var closed = s.sw === 'on';
      var short = s.short ? 1 : 0;
      var state, lamp, path, current, color, line1, line2;
      if (short) {
        state = '电源短路'; lamp = '不亮'; path = '正极 → 短路线 → 负极'; current = '很大（危险）'; color = C.red;
        line1 = '电源短路：电流不经过灯泡，直接从正极回到负极';
        line2 = '电流很大，会烧坏电源甚至引起火灾，绝不允许！';
      } else if (closed) {
        state = '通路'; lamp = '亮'; path = '正极 → 开关 → 灯泡 → 负极'; current = '正常'; color = C.green;
        line1 = '通路：电流从正极出发，经开关、灯泡，回到负极';
        line2 = '灯泡发光；金属中自由电子移动方向与电流方向相反';
      } else {
        state = '断路'; lamp = '不亮'; path = '电路断开，没有电流'; current = '无'; color = C.muted;
        line1 = '断路：开关断开，电路中没有电流';
        line2 = '灯泡不亮；闭合开关才能形成通路';
      }
      return { closed: closed, short: short, state: state, lamp: lamp, path: path, current: current, color: color, line1: line1, line2: line2 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 304, ariaLabel: '点击开关，让电路从断路变成通路；再试试用导线直接连接电源两极，观察短路',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = clamp(t - an.last, 0, 0.05); an.last = t;
          var speed = m.short ? 1.15 : (m.closed ? 0.32 : 0);
          an.flow += dt * speed;
          an.heat += ((m.short ? 1 : 0) - an.heat) * Math.min(1, dt * 6 + 0.04);
          bg(g, w, h);
          txt(g, '让电流动起来', 14, 19, 13, C.ink, 'left', '800');
          tag(g, m.state, w - 12, 19, hexA(m.color, 0.14), m.color, 10.5, 'right');
          var left = w * 0.17, right = w * 0.83, top = 84, bottom = 206;
          var batTop = top + 38, batBot = top + 84, swX = w * 0.46;
          var bulbY = top + 62;
          var wire = '#475569';
          ln(g, left, top, swX - 15, top, wire, 3); ln(g, swX + 15, top, right, top, wire, 3);
          ln(g, right, top, right, bottom, wire, 3); ln(g, right, bottom, left, bottom, wire, 3);
          ln(g, left, top, left, batTop, wire, 3); ln(g, left, batBot, left, bottom, wire, 3);
          /* 电源 */
          if (an.heat > 0.05) {
            var hg = g.createRadialGradient(left, (batTop + batBot) / 2, 4, left, (batTop + batBot) / 2, 46);
            hg.addColorStop(0, 'rgba(239,68,68,' + (0.45 * an.heat) + ')'); hg.addColorStop(1, 'rgba(239,68,68,0)');
            g.fillStyle = hg; g.beginPath(); g.arc(left, (batTop + batBot) / 2, 46, 0, Math.PI * 2); g.fill();
          }
          rr(g, left - 12, batTop, 24, batBot - batTop, 6, '#f1f5f9', '#334155', 2);
          rr(g, left - 4, batTop - 4, 8, 5, 2, '#334155');
          txt(g, '+', left + 18, batTop + 5, 12, C.red, 'left', '800');
          txt(g, '−', left + 18, batBot - 5, 12, C.sub, 'left', '800');
          /* 开关 */
          circ(g, swX - 15, top, 3.2, '#334155'); circ(g, swX + 15, top, 3.2, '#334155');
          if (m.closed) ln(g, swX - 15, top, swX + 15, top, '#0f172a', 3.4);
          else ln(g, swX - 15, top, swX + 10, top - 14, '#0f172a', 3.4);
          txt(g, '开关', swX, top - 22, 9.8, C.muted, 'center', '700');
          /* 灯泡 */
          var lit = m.closed && !m.short ? 1 : 0;
          bulb(g, right, bulbY, 16, lit, t);
          txt(g, '灯泡', right, bottom + 18, 9.8, C.muted, 'center', '700');
          txt(g, '电源', left, bottom + 18, 9.8, C.muted, 'center', '700');
          /* 短路线 */
          var bulge = clamp(left * 0.8, 20, 44), midY = (batTop + batBot) / 2;
          var shortPath = [[left, batTop], [left - bulge, midY], [left, batBot]];
          if (m.short) {
            g.save(); g.strokeStyle = C.red; g.lineWidth = 3.6; g.lineCap = 'round';
            g.beginPath(); g.moveTo(left, batTop); g.quadraticCurveTo(left - bulge * 2, midY, left, batBot); g.stroke(); g.restore();
            flowDots(g, shortPath, an.flow * 1.6, '#fde047', 4, 3.2);
            halo(g, '短路！', left - bulge * 0.9, midY - 26, 11, C.red, 'center', '800');
          }
          /* 电流方向 */
          if (m.closed && !m.short) {
            flowDots(g, [[left, batTop], [left, top], [right, top], [right, bottom], [left, bottom], [left, batBot]], an.flow, '#fbbf24', 9, 3.2);
            arr(g, w * 0.67, top - 11, w * 0.78, top - 11, C.amber, 2.2);
            txt(g, '电流方向', w * 0.725, top - 24, 9.2, C.amber, 'center', '700');
          }
          halo(g, m.line1, w / 2, 254, 10.8, m.color, 'center', '800');
          txt(g, m.line2, w / 2, 279, 10, m.short ? C.red : C.sub, 'center', m.short ? '800' : '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'sw', label: '开关', value: 'off', options: [{ label: '断开', value: 'off' }, { label: '闭合', value: 'on' }] }
      ],
      actions: [
        { id: 'shortOn', label: '用导线直接连电源两极', run: function (api) { api.set('short', 1); api.refresh(); } },
        { id: 'shortOff', label: '撤掉短路线', run: function (api) { api.set('short', 0); api.refresh(); } }
      ],
      initial: { short: 0 },
      readouts: [
        { label: '电路状态', value: function (s, m) { return m.state; } },
        { label: '小灯泡', value: function (s, m) { return m.lamp; } },
        { label: '电流路径', value: function (s, m) { return m.path; } },
        { label: '电流大小（示意）', value: function (s, m) { return m.current; } }
      ],
      compute: calc,
      note: '电荷的定向移动形成电流，规定正电荷定向移动的方向为电流方向；金属导体中自由电子移动方向与电流方向相反。电路由电源、用电器、开关、导线组成；有电源且电路闭合，才有持续电流。用导线直接连电源两极会造成短路，电流很大，绝不允许。'
    });
  };

  /* ============================================================
     ph15-l3 串联电路和并联电路：串联还是并联？
     ============================================================ */
  DEMOS['ph15-l3'] = function (container, ctx) {
    var an = { l1: 0, l2: 0, flow: 0, last: 0 };
    function calc(s) {
      var conn = s.conn === 'parallel' ? 'parallel' : 'series';
      var on = s.sw !== 'off';
      var off1 = s.off1 ? 1 : 0;
      var l1 = false, l2 = false, paths = 0, effect = '', pathText = '';
      if (conn === 'series') {
        if (on && !off1) { l1 = l2 = true; paths = 1; effect = '串联接通：一条路径，两灯都亮'; }
        else if (!on) effect = '开关断开：串联电路断开，两灯都不亮';
        else effect = 'L₁ 取下：串联电路断开，L₂ 也不亮';
        pathText = paths ? '1 条' : '0 条（断路）';
      } else {
        if (!on) { effect = '干路开关断开：两灯都不亮'; pathText = '0 条（断路）'; }
        else if (off1) { l1 = false; l2 = true; paths = 1; effect = 'L₁ 支路断开：L₂ 仍亮，互不影响'; pathText = '1 条（支路断开）'; }
        else { l1 = l2 = true; paths = 2; effect = '并联接通：两条路径，两灯都亮'; pathText = '2 条（干路 + 支路）'; }
      }
      return { conn: conn, connName: conn === 'series' ? '串联' : '并联', on: on, off1: off1, l1: l1, l2: l2, paths: paths, effect: effect, pathText: pathText, principle: conn === 'series' ? '串联：电流只有一条路径，用电器互相影响' : '并联：电流有多条路径，各支路互不影响' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '切换串联和并联，点击开关或取下 L₁，观察电流路径和灯泡是否还亮',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = clamp(t - an.last, 0, 0.05); an.last = t;
          an.l1 += ((m.l1 ? 1 : 0) - an.l1) * Math.min(1, dt * 8 + 0.06);
          an.l2 += ((m.l2 ? 1 : 0) - an.l2) * Math.min(1, dt * 8 + 0.06);
          if (m.paths > 0) an.flow += dt * 0.34;
          bg(g, w, h);
          txt(g, '串联还是并联？', 14, 19, 13, C.ink, 'left', '800');
          tag(g, m.connName + (m.conn === 'series' ? '：一条路径' : '：多条路径'), w - 12, 19, m.conn === 'series' ? '#e0f2fe' : '#dcfce7', m.conn === 'series' ? '#0369a1' : '#15803d', 9.8, 'right');
          var left = w * 0.12, right = w * 0.82, top = 102, bottom = 216;
          var bx = w * 0.27, sx = w * 0.48, x1 = w * 0.58;
          var wire = '#475569';
          ln(g, left, top, right, top, wire, 3);
          ln(g, left, top, left, bottom, wire, 3);
          ln(g, right, top, right, bottom, wire, 3);
          ln(g, left, bottom, bx - 9, bottom, wire, 3);
          ln(g, bx + 9, bottom, sx - 13, bottom, wire, 3);
          ln(g, sx + 13, bottom, right, bottom, wire, 3);
          if (m.conn === 'parallel') {
            ln(g, x1, top, x1, bottom, wire, 3);
            circ(g, x1, top, 3.2, '#334155'); circ(g, x1, bottom, 3.2, '#334155');
          }
          /* 电源 */
          ln(g, bx - 6, bottom - 11, bx - 6, bottom + 11, '#334155', 3.2);
          ln(g, bx + 6, bottom - 6, bx + 6, bottom + 6, '#334155', 3.2);
          txt(g, '+', bx - 17, bottom - 13, 11, C.red, 'center', '800');
          txt(g, '−', bx + 17, bottom - 13, 12, C.sub, 'center', '800');
          txt(g, '电源', bx, bottom + 18, 9.6, C.muted, 'center', '700');
          /* 开关 */
          circ(g, sx - 13, bottom, 3.2, '#334155'); circ(g, sx + 13, bottom, 3.2, '#334155');
          if (m.on) ln(g, sx - 13, bottom, sx + 13, bottom, '#0f172a', 3.4);
          else ln(g, sx - 13, bottom, sx + 9, bottom - 13, '#0f172a', 3.4);
          txt(g, '开关', sx, bottom + 18, 9.6, C.muted, 'center', '700');
          /* 灯泡 */
          var lx1 = w * 0.40, lx2 = w * 0.66;
          var lampAt = function (x, y, r, on, removed) {
            if (removed) {
              circ(g, x, y, r + 2, '#f8fbff');
              g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.6; g.setLineDash([4, 3]); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.restore();
              ln(g, x - 6, y - 6, x + 6, y + 6, C.red, 2.2); ln(g, x + 6, y - 6, x - 6, y + 6, C.red, 2.2);
            } else bulb(g, x, y, r, on, t);
          };
          if (m.conn === 'series') {
            lampAt(lx1, top, 14, an.l1, m.off1 === 1);
            lampAt(lx2, top, 14, an.l2, 0);
            txt(g, 'L₁', lx1, top - 20, 9.8, C.sub, 'center', '700');
            txt(g, 'L₂', lx2, top - 20, 9.8, C.sub, 'center', '700');
          } else {
            lampAt(x1, 160, 14, an.l1, m.off1 === 1);
            lampAt(right, 160, 14, an.l2, 0);
            txt(g, 'L₁', x1 + 17, 160, 9.8, C.sub, 'left', '700');
            txt(g, 'L₂', right + 14, 160, 9.8, C.sub, 'left', '700');
          }
          /* 电流路径动画 */
          if (m.paths > 0) {
            if (m.conn === 'series') {
              flowDots(g, [[bx - 9, bottom], [left, bottom], [left, top], [right, top], [right, bottom], [bx + 9, bottom]], an.flow, '#fbbf24', 10, 3.1);
            } else {
              flowDots(g, [[bx - 9, bottom], [left, bottom], [left, top], [right, top]], an.flow, '#fbbf24', 7, 3.1);
              if (m.off1 !== 1) flowDots(g, [[x1, top], [x1, bottom]], an.flow, '#fbbf24', 4, 3.1);
              flowDots(g, [[right, top], [right, bottom]], an.flow, '#fbbf24', 4, 3.1);
              flowDots(g, [[right, bottom], [bx + 9, bottom]], an.flow, '#fbbf24', 6, 3.1);
            }
          }
          halo(g, m.effect, w / 2, 256, 10.8, m.paths > 0 ? C.green : C.red, 'center', '800');
          txt(g, m.principle, w / 2, 281, 9.9, C.sub, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'conn', label: '连接方式', value: 'series', options: [{ label: '串联', value: 'series' }, { label: '并联', value: 'parallel' }] },
        { type: 'buttons', id: 'sw', label: '开关', value: 'on', options: [{ label: '闭合', value: 'on' }, { label: '断开', value: 'off' }] }
      ],
      actions: [
        { id: 'off', label: '取下 L₁', run: function (api) { api.set('off1', 1); api.refresh(); } },
        { id: 'on', label: '装回 L₁', primary: true, run: function (api) { api.set('off1', 0); api.refresh(); } }
      ],
      initial: { off1: 0 },
      readouts: [
        { label: '连接方式', value: function (s, m) { return m.connName; } },
        { label: '电流路径', value: function (s, m) { return m.pathText; } },
        { label: '灯泡 L₁', value: function (s, m) { return m.l1 ? '亮' : '不亮'; } },
        { label: '灯泡 L₂', value: function (s, m) { return m.l2 ? '亮' : '不亮'; } },
        { label: '现象', value: function (s, m) { return m.effect; } }
      ],
      compute: calc,
      note: '串联：用电器逐个顺次连接，电流只有一条路径，用电器互相影响，开关控制整个电路；并联：用电器并列连接，电流有多条路径，各支路互不影响，干路开关控制整个电路，支路开关只控制本支路。家庭电路中的用电器是并联的；一个开关同时控制所有灯，不一定就是串联。'
    });
  };

  /* ============================================================
     ph15-l4 电流的测量：电流表怎样读数？
     ============================================================ */
  DEMOS['ph15-l4'] = function (container, ctx) {
    var an = { needle: 0.5, last: 0 };
    function calc(s) {
      var range = s.range === '3' ? 3 : 0.6;
      var div = range / 30;
      var pct = clamp(Number(s.needle) || 0, 0, 100);
      var conn = s.conn === 'parallel' ? 'parallel' : (s.conn === 'direct' ? 'direct' : 'series');
      var fault = conn !== 'series';
      var rangeText = range === 3 ? '0～3 A' : '0～0.6 A';
      var reading = range * pct / 100;
      var connText = conn === 'parallel' ? '并联在灯两端（错误）' : (conn === 'direct' ? '直接接电源两极（危险）' : '串联（正确）');
      var line1, line2, line3;
      if (conn === 'parallel') {
        line1 = '接法错误：电流表并联在灯泡两端'; line2 = '灯泡被短路，电流表可能超量程而损坏'; line3 = '电流表电阻很小，在电路中相当于导线';
      } else if (conn === 'direct') {
        line1 = '危险：电流表直接接在电源两极'; line2 = '造成电源短路，可能烧坏电流表和电源'; line3 = '电流表电阻很小，在电路中相当于导线';
      } else {
        line1 = '正确接法：电流表串联在电路中，正进负出'; line2 = '当前量程 ' + rangeText + '，每小格 ' + div.toFixed(2) + ' A'; line3 = '先看量程，再算分度值，最后读数';
      }
      return { range: range, rangeText: rangeText, div: div, pct: pct, conn: conn, fault: fault, reading: reading, connText: connText, line1: line1, line2: line2, line3: line3 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 334, ariaLabel: '切换量程，拨动指针，观察电流表示数；也可以切换电流表的接法，看错误接法会有什么后果',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = clamp(t - an.last, 0, 0.05); an.last = t;
          var target = m.fault ? 1.15 + Math.sin(t * 24) * 0.025 : m.pct / 100;
          an.needle += (target - an.needle) * Math.min(1, dt * 8 + 0.08);
          bg(g, w, h);
          txt(g, '电流表怎样读数？', 14, 19, 13, C.ink, 'left', '800');
          tag(g, '量程 ' + m.rangeText, w - 12, 19, m.fault ? '#fee2e2' : '#e0f2fe', m.fault ? '#b91c1c' : '#0369a1', 10, 'right');
          var cx = w / 2;
          rr(g, w * 0.06, 46, w * 0.88, 190, 16, '#f8fafc', '#cbd5e1', 2);
          circ(g, cx, 68, 11, '#0f172a'); txt(g, 'A', cx, 69, 12.5, '#ffffff', 'center', '800');
          txt(g, '电流表', cx, 89, 9, C.muted, 'center', '700');
          var py = 222, R = clamp(w * 0.27, 68, 94);
          var a0 = Math.PI * 1.12, a1 = Math.PI * 1.88;
          g.save(); g.strokeStyle = '#475569'; g.lineWidth = 2.2; g.beginPath(); g.arc(cx, py, R, a0, a1); g.stroke(); g.restore();
          for (var i = 0; i <= 30; i++) {
            var f = i / 30, a = a0 + (a1 - a0) * f, major = i % 5 === 0;
            ln(g, cx + Math.cos(a) * (R - (major ? 9 : 5)), py + Math.sin(a) * (R - (major ? 9 : 5)), cx + Math.cos(a) * R, py + Math.sin(a) * R, '#475569', major ? 1.6 : 1);
            if (major) {
              var j = i / 5;
              txt(g, j === 0 ? '0' : (j * 0.1).toFixed(1), cx + Math.cos(a) * (R + 12), py + Math.sin(a) * (R + 12), 8.4, m.range === 0.6 ? C.ink : '#94a3b8', 'center', m.range === 0.6 ? '800' : '600');
              txt(g, j === 0 ? '0' : (j * 0.5).toFixed(1), cx + Math.cos(a) * (R + 25), py + Math.sin(a) * (R + 25), 8.4, m.range === 3 ? C.ink : '#94a3b8', 'center', m.range === 3 ? '800' : '600');
            }
          }
          var ang = a0 + (a1 - a0) * an.needle;
          g.save(); g.strokeStyle = m.fault ? C.red : '#b91c1c'; g.lineWidth = 2.5; g.lineCap = 'round';
          g.beginPath(); g.moveTo(cx + Math.cos(ang) * 8, py + Math.sin(ang) * 8); g.lineTo(cx + Math.cos(ang) * (R - 5), py + Math.sin(ang) * (R - 5)); g.stroke(); g.restore();
          circ(g, cx, py, 7.5, '#334155', '#0f172a', 1.2); circ(g, cx, py, 3, '#f8fafc');
          if (m.fault) halo(g, '指针冲出满刻度！', cx, 152, 11.2, C.red, 'center', '800');
          var posts = [{ x: cx - 34, label: '−', on: true }, { x: cx, label: '0.6', on: m.range === 0.6 }, { x: cx + 34, label: '3', on: m.range === 3 }];
          posts.forEach(function (p) {
            circ(g, p.x, 236, 5.2, p.on ? C.blue : '#e2e8f0', p.on ? '#1d4ed8' : '#94a3b8', 1.4);
            txt(g, p.label, p.x, 251, 8.6, p.on ? C.blue : C.muted, 'center', '700');
          });
          halo(g, m.line1, cx, 273, 10.6, m.fault ? C.red : C.green, 'center', '800');
          txt(g, m.line2, cx, 295, 10, m.fault ? C.red : C.sub, 'center', m.fault ? '800' : '600');
          txt(g, m.line3, cx, 317, 9.6, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'range', label: '量程', value: '0.6', options: [{ label: '0～0.6 A', value: '0.6' }, { label: '0～3 A', value: '3' }] },
        { type: 'buttons', id: 'conn', label: '电流表的接法', value: 'series', options: [{ label: '正确串联', value: 'series' }, { label: '并联在灯两端', value: 'parallel' }, { label: '直接接电源两极', value: 'direct' }] },
        { type: 'range', id: 'needle', label: '拨动指针（改变电流）', min: 0, max: 100, step: 5, value: 50, unit: '%' }
      ],
      actions: [{ id: 'zero', label: '指针回到零刻度', run: function (api) { api.set('needle', 0); api.refresh(); } }],
      readouts: [
        { label: '使用的量程', value: function (s, m) { return m.rangeText; } },
        { label: '分度值（每小格）', value: function (s, m) { return m.div.toFixed(2); }, unit: 'A' },
        { label: '指针位置', value: function (s, m) { return m.fault ? '冲出满刻度' : (m.pct.toFixed(0) + '%'); } },
        { label: '电流表示数', value: function (s, m) { return m.fault ? '超量程，危险！' : (m.reading.toFixed(2) + ' A'); } },
        { label: '电流表接法', value: function (s, m) { return m.connText; } }
      ],
      compute: calc,
      note: '电流表必须与被测用电器串联，电流从“+”接线柱流入、从“−”接线柱流出，被测电流不能超过量程；不能把电流表直接接到电源两极。读数先看量程、再算分度值：0～0.6 A 每小格 0.02 A，0～3 A 每小格 0.1 A。同一指针位置，量程不同，读数不同；小量程分度值小，读数更精确。'
    });
  };

  /* ============================================================
     ph15-l5 串、并联电路中电流的规律
     ============================================================ */
  DEMOS['ph15-l5'] = function (container, ctx) {
    var an = { flow: 0, last: 0 };
    function calc(s) {
      var conn = s.conn === 'parallel' ? 'parallel' : 'series';
      var supply = clamp(Number(s.supply) || 0.8, 0.4, 1.2);
      var spec = s.spec === 'diff' ? 'diff' : 'same';
      var pos = s.pos === 'B' ? 'B' : (s.pos === 'C' ? 'C' : 'A');
      var iA, iB, iC;
      if (conn === 'series') { iA = iB = iC = supply; }
      else {
        iA = supply;
        if (spec === 'same') { iB = supply / 2; iC = supply / 2; }
        else { iB = Math.round(supply * 0.6 * 100) / 100; iC = Math.round((supply - iB) * 100) / 100; }
      }
      var cur = pos === 'A' ? iA : (pos === 'B' ? iB : iC);
      var rule = conn === 'series' ? '串联：各处电流相等' : '并联：干路电流等于各支路电流之和';
      var formula = conn === 'series' ? 'I = I₁ = I₂' : 'I = I₁ + I₂';
      var legend = conn === 'series' ? 'A：L₁ 前　B：L₁、L₂ 之间　C：L₂ 后' : 'A：干路　B：L₁ 支路　C：L₂ 支路';
      var eq = conn === 'series' ? ('A、B、C 三处都是 ' + supply.toFixed(2) + ' A') : (iA.toFixed(2) + ' A = ' + iB.toFixed(2) + ' A + ' + iC.toFixed(2) + ' A');
      var posMeaning = conn === 'series' ? (pos === 'A' ? 'L₁ 前' : (pos === 'B' ? 'L₁、L₂ 之间' : 'L₂ 后')) : (pos === 'A' ? '干路' : (pos === 'B' ? 'L₁ 支路' : 'L₂ 支路'));
      return { conn: conn, connName: conn === 'series' ? '串联' : '并联', supply: supply, spec: spec, pos: pos, posMeaning: posMeaning, iA: iA, iB: iB, iC: iC, cur: cur, rule: rule, formula: formula, legend: legend, eq: eq };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 332, ariaLabel: '切换串联和并联，把电流表接到 A、B、C 不同位置，改变灯泡规格和总电流，比较各处电流',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = clamp(t - an.last, 0, 0.05); an.last = t;
          an.flow += dt * 0.34;
          bg(g, w, h);
          txt(g, '串联和并联的电流规律', 14, 19, 13, C.ink, 'left', '800');
          tag(g, m.connName + ' · ' + m.formula, w - 12, 19, m.conn === 'series' ? '#e0f2fe' : '#dcfce7', m.conn === 'series' ? '#0369a1' : '#15803d', 9.8, 'right');
          var left = w * 0.10, right = w * 0.84, top = 96, bottom = 210, bx = w * 0.28, x1 = w * 0.60;
          var wire = '#475569';
          ln(g, left, top, right, top, wire, 3);
          ln(g, left, top, left, bottom, wire, 3);
          ln(g, right, top, right, bottom, wire, 3);
          ln(g, left, bottom, bx - 9, bottom, wire, 3);
          ln(g, bx + 9, bottom, right, bottom, wire, 3);
          if (m.conn === 'parallel') { ln(g, x1, top, x1, bottom, wire, 3); circ(g, x1, top, 3.2, '#334155'); circ(g, x1, bottom, 3.2, '#334155'); }
          ln(g, bx - 6, bottom - 10, bx - 6, bottom + 10, '#334155', 3.2);
          ln(g, bx + 6, bottom - 6, bx + 6, bottom + 6, '#334155', 3.2);
          txt(g, '+', bx - 17, bottom - 12, 11, C.red, 'center', '800');
          txt(g, '−', bx + 17, bottom - 12, 12, C.sub, 'center', '800');
          txt(g, '电源', bx, bottom + 18, 9.6, C.muted, 'center', '700');
          if (m.conn === 'series') {
            flowDots(g, [[bx - 9, bottom], [left, bottom], [left, top], [right, top], [right, bottom], [bx + 9, bottom]], an.flow, '#fbbf24', 11, 3);
          } else {
            flowDots(g, [[bx - 9, bottom], [left, bottom], [left, top], [right, top]], an.flow, '#fbbf24', 8, 3);
            flowDots(g, [[x1, top], [x1, bottom]], an.flow, '#fbbf24', 4, 3);
            flowDots(g, [[right, top], [right, bottom]], an.flow, '#fbbf24', 4, 3);
            flowDots(g, [[right, bottom], [bx + 9, bottom]], an.flow, '#fbbf24', 6, 3);
          }
          if (m.conn === 'series') {
            bulb(g, w * 0.40, top, 14, 1, t); bulb(g, w * 0.66, top, 14, 1, t);
            txt(g, 'L₁', w * 0.40, top + 26, 9.6, C.sub, 'center', '700');
            txt(g, 'L₂', w * 0.66, top + 26, 9.6, C.sub, 'center', '700');
          } else {
            bulb(g, x1, 158, 14, 1, t); bulb(g, right, 158, 14, 1, t);
            txt(g, 'L₁', x1 - 18, 158, 9.6, C.sub, 'right', '700');
            txt(g, 'L₂', right + 14, 158, 9.6, C.sub, 'left', '700');
          }
          var posDefs = m.conn === 'series'
            ? [{ k: 'A', x: w * 0.24, y: top, lx: w * 0.24, ly: top - 24, align: 'center' }, { k: 'B', x: w * 0.53, y: top, lx: w * 0.53, ly: top - 24, align: 'center' }, { k: 'C', x: w * 0.79, y: top, lx: w * 0.79, ly: top - 24, align: 'center' }]
            : [{ k: 'A', x: w * 0.26, y: top, lx: w * 0.26, ly: top - 24, align: 'center' }, { k: 'B', x: x1, y: 128, lx: x1 - 19, ly: 128, align: 'right' }, { k: 'C', x: right, y: 128, lx: right + 15, ly: 128, align: 'left' }];
          posDefs.forEach(function (p) {
            if (p.k === m.pos) {
              circ(g, p.x, p.y, 18, null, hexA(C.blue, 0.22), 1.6);
              circ(g, p.x, p.y, 13.5, '#ffffff', C.blue, 2.4);
              txt(g, 'A', p.x, p.y + 0.5, 12.5, C.blue, 'center', '800');
            } else {
              circ(g, p.x, p.y, 3.6, '#f8fbff', C.muted, 1.5);
            }
            txt(g, p.k, p.lx, p.ly, 9.8, p.k === m.pos ? C.blue : C.muted, p.align, '800');
          });
          txt(g, m.legend, w / 2, 246, 9.6, C.sub, 'center', '700');
          var chips = [{ k: 'A', v: m.iA }, { k: 'B', v: m.iB }, { k: 'C', v: m.iC }];
          var centers = [w * 0.2, w * 0.5, w * 0.8];
          chips.forEach(function (ch, i) {
            tag(g, ch.k + '  ' + ch.v.toFixed(2) + ' A', centers[i], 266, ch.k === m.pos ? C.blue : '#e2e8f0', ch.k === m.pos ? '#ffffff' : C.sub, 10, 'center');
          });
          halo(g, m.eq, w / 2, 292, 12, C.green, 'center', '800');
          txt(g, '换不同规格灯泡、改变电源，多测几次，结论更可靠', w / 2, 314, 9.4, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'conn', label: '电路连接', value: 'series', options: [{ label: '串联', value: 'series' }, { label: '并联', value: 'parallel' }] },
        { type: 'buttons', id: 'pos', label: '电流表接在', value: 'A', options: [{ label: 'A 处', value: 'A' }, { label: 'B 处', value: 'B' }, { label: 'C 处', value: 'C' }] },
        { type: 'buttons', id: 'spec', label: '两个灯泡', value: 'same', options: [{ label: '规格相同', value: 'same' }, { label: '规格不同', value: 'diff' }] },
        { type: 'range', id: 'supply', label: '调节总电流（换电源）', min: 0.4, max: 1.2, step: 0.2, value: 0.8, unit: ' A' }
      ],
      readouts: [
        { label: 'A 处电流', value: function (s, m) { return m.iA.toFixed(2); }, unit: 'A' },
        { label: 'B 处电流', value: function (s, m) { return m.iB.toFixed(2); }, unit: 'A' },
        { label: 'C 处电流', value: function (s, m) { return m.iC.toFixed(2); }, unit: 'A' },
        { label: '所选位置示数', value: function (s, m) { return m.pos + ' 处：' + m.cur.toFixed(2) + ' A'; } },
        { label: '规律', value: function (s, m) { return m.rule; } }
      ],
      compute: calc,
      note: '串联电路中各处电流相等：I = I₁ = I₂；并联电路中干路电流等于各支路电流之和：I = I₁ + I₂。换用不同规格的灯泡、改变电源电压，多测几次，结论更可靠。串联时灯泡亮度不同是因为灯泡规格不同，不是因为电流不同；并联时规格相同的灯泡支路电流相等，规格不同时支路电流不相等。'
    });
  };

})();
