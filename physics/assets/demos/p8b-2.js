/* 物理八下 第10-12章知识点动画（浮力 / 功和机械能 / 简单机械）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff' };
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';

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
  function tag(g, str, x, y, bgc, fg, size, anchor) {
    size = size || 11;
    g.font = '700 ' + size + 'px ' + FONT;
    var tw = g.measureText(str).width, pw = tw + 16, ph = size + 10;
    var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x);
    rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe');
    txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700');
    return pw;
  }
  function wave(g, x1, x2, y, amp, t, color, width, phase) {
    g.save();
    g.strokeStyle = color || C.blue;
    g.lineWidth = width || 2;
    g.beginPath();
    for (var x = x1; x <= x2; x += 4) {
      var yy = y + Math.sin((x - x1) * 0.06 + t * 2.2 + (phase || 0)) * amp;
      if (x === x1) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
    g.restore();
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rot2(x, y, a) { var c = Math.cos(a), s = Math.sin(a); return { x: x * c - y * s, y: x * s + y * c }; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  /* 两端带箭头的尺寸线 */
  function dimLine(g, x1, y1, x2, y2, color, label, lx, ly, align) {
    ln(g, x1, y1, x2, y2, color, 1.3, [3, 3]);
    arr(g, x1, y1, x2, y2, color, 1.5);
    arr(g, x2, y2, x1, y1, color, 1.5);
    if (label) halo(g, label, lx, ly, 12, color, align || 'center', '800');
  }

  /* ============================================================
     ph10-l1 浮力：称重法测浮力
     ============================================================ */
  DEMOS['ph10-l1'] = function (container, ctx) {
    var LIQ = {
      water: { rho: 1.0, name: '水', color: '#38bdf8', deep: '#0284c7' },
      salt: { rho: 1.2, name: '盐水', color: '#2dd4bf', deep: '#0f766e' },
      alcohol: { rho: 0.8, name: '酒精', color: '#c4b5fd', deep: '#6d28d9' }
    };
    var G = 2.6, V = 100;
    function calc(s) {
      var L = LIQ[s.liquid] || LIQ.water;
      var sub = clamp(Number(s.sub) / 100, 0, 1);
      var Fb = L.rho * sub;
      return { name: L.name, rho: L.rho, sub: sub, G: G, Fb: Fb, Fshow: G - Fb, Vdisp: V * sub };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 304, ariaLabel: '称重法测浮力：石块浸入液体后，弹簧测力计示数变小',
        draw: function (g, w, h, s, t) {
          var L = LIQ[s.liquid] || LIQ.water;
          var m = calc(s);
          bg(g, w, h);
          txt(g, '称重法测浮力', 14, 20, 14, C.ink, 'left', '800');
          tag(g, L.name + ' · ρ液 = ' + L.rho.toFixed(1) + ' g/cm³', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          txt(g, 'F浮 = G − F示', 14, 40, 12, C.sub, 'left', '700');
          var cx = w / 2;
          var bw = clamp(w * 0.56, 150, 190);
          var bx = cx - bw / 2;
          var topY = 122, surfY = 176, botY = 278;
          var BW = 46, BH = 54;
          var blockTop = surfY - BH * (1 - m.sub) + Math.sin(t * 1.7) * 0.8;
          var cyB = blockTop + BH / 2;
          rr(g, bx, topY, bw, botY - topY, 12, 'rgba(255,255,255,0.78)', '#cbd5e1', 2);
          rr(g, bx + 4, surfY, bw - 8, botY - surfY - 4, 10, hexA(L.color, 0.22));
          /* 弹簧测力计 */
          var scW = 50, scH = 62, scX = cx - scW / 2, scY = 46;
          circ(g, cx, scY - 6, 4, null, '#94a3b8', 2);
          rr(g, scX, scY, scW, scH, 8, '#ffffff', '#94a3b8', 2);
          ln(g, cx, scY - 2, cx, scY + 4, '#94a3b8', 2);
          var innerTop = scY + 8, innerBot = scY + scH - 8;
          for (var i = 0; i <= 6; i++) {
            var ty = innerBot - (i / 6) * (innerBot - innerTop);
            ln(g, scX + 8, ty, scX + (i % 2 === 0 ? 17 : 13), ty, '#94a3b8', 1.3);
            if (i % 2 === 0) txt(g, String(i / 2), scX + 20, ty, 8.5, '#94a3b8', 'left', '600');
          }
          var py = innerBot - clamp(m.Fshow / 3, 0, 1) * (innerBot - innerTop);
          g.beginPath();
          g.moveTo(scX + scW - 4, py);
          g.lineTo(scX + scW - 14, py - 4);
          g.lineTo(scX + scW - 14, py + 4);
          g.closePath();
          g.fillStyle = C.red;
          g.fill();
          txt(g, '示数', cx + 36, 60, 11, C.muted, 'left', '600');
          txt(g, m.Fshow.toFixed(2) + ' N', cx + 36, 78, 14, C.ink, 'left', '800');
          ln(g, cx, scY + scH, cx, blockTop, '#64748b', 1.6);
          /* 石块 */
          rr(g, cx - BW / 2, blockTop, BW, BH, 9, '#9aa7b8', '#475569', 2);
          rr(g, cx - BW / 2 + 5, blockTop + 6, BW - 10, 8, 4, 'rgba(255,255,255,0.25)');
          /* 液体覆盖浸入部分 */
          g.save();
          D.rr(g, bx + 4, surfY, bw - 8, botY - surfY - 4, 10);
          g.clip();
          g.fillStyle = hexA(L.color, 0.42);
          g.fillRect(bx, surfY, bw, botY - surfY);
          g.restore();
          wave(g, bx + 8, bx + bw - 8, surfY, 1.6, t, L.deep, 2.4);
          rr(g, cx - BW / 2, blockTop, BW, BH, 9, null, '#475569', 2);
          txt(g, '石块', cx, cyB, 13, '#ffffff', 'center', '800');
          rr(g, bx, topY, bw, botY - topY, 12, null, '#94a3b8', 2.2);
          ln(g, bx - 4, topY, bx + bw + 4, topY, '#64748b', 3);
          /* 力的箭头 */
          var FbLen = 8 + m.Fb * 36, GLen = 16 + G * 22;
          arr(g, cx - 15, cyB, cx - 15, cyB - FbLen, C.blue, 2.6);
          halo(g, 'F浮', cx - 15, cyB - FbLen - 10, 12, C.blue, 'center');
          arr(g, cx + 15, cyB, cx + 15, cyB + GLen, C.orange, 2.6);
          halo(g, 'G', cx + 15, cyB + GLen + 10, 12, C.orange, 'center');
          txt(g, '浸入越多，浮力越大；全部浸没后浮力不再增大', w / 2, 293, 11.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'liquid', label: '液体', value: 'water', options: [{ label: '水', value: 'water' }, { label: '盐水', value: 'salt' }, { label: '酒精', value: 'alcohol' }] },
        { type: 'range', id: 'sub', label: '浸入体积（占石块体积）', min: 0, max: 100, step: 5, value: 60, unit: '%' }
      ],
      actions: [
        { id: 'full', label: '全部浸没', primary: true, run: function (api) { api.set('sub', 100); api.refresh(); } },
        { id: 'out', label: '提出水面', run: function (api) { api.set('sub', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '石块重力 G', value: function (s, m) { return m.G.toFixed(2); }, unit: 'N' },
        { label: '弹簧测力计示数 F示', value: function (s, m) { return m.Fshow.toFixed(2); }, unit: 'N' },
        { label: '浮力 F浮 = G − F示', value: function (s, m) { return m.Fb.toFixed(2); }, unit: 'N' },
        { label: '排开液体的体积 V排', value: function (s, m) { return m.Vdisp.toFixed(0); }, unit: 'cm³' }
      ],
      compute: calc,
      note: '石块重 2.6 N、体积 100 cm³，g 取 10 N/kg。称重法：<strong>F浮 = G − F示</strong>。物体浸入液体的体积越大、液体密度越大，浮力越大；全部浸没后，浮力就不再随深度增大了。'
    });
  };

  /* ============================================================
     ph10-l2 阿基米德原理：溢水杯
     ============================================================ */
  DEMOS['ph10-l2'] = function (container, ctx) {
    var OBJ = {
      al: { name: '铝块', rho: 2.7, color: '#cbd5e1', edge: '#64748b' },
      fe: { name: '铁块', rho: 7.9, color: '#94a3b8', edge: '#475569' },
      stone: { name: '石块', rho: 2.5, color: '#a8a29e', edge: '#57534e' }
    };
    var LIQ = {
      water: { rho: 1.0, name: '水', color: '#38bdf8', deep: '#0284c7' },
      salt: { rho: 1.2, name: '盐水', color: '#2dd4bf', deep: '#0f766e' },
      alcohol: { rho: 0.8, name: '酒精', color: '#c4b5fd', deep: '#6d28d9' }
    };
    var V = 100;
    function calc(s) {
      var o = OBJ[s.obj] || OBJ.al;
      var L = LIQ[s.liquid] || LIQ.water;
      var sub = clamp(Number(s.sub) / 100, 0, 1);
      var G = o.rho;
      var Fb = L.rho * sub;
      return { objName: o.name, liqName: L.name, G: G, Fb: Fb, Fshow: G - Fb, Gdisp: Fb, Vdisp: V * sub };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '溢水杯实验：物体浸入溢水杯，排开的水流入小桶，浮力等于排开水的重力',
        draw: function (g, w, h, s, t) {
          var o = OBJ[s.obj] || OBJ.al;
          var L = LIQ[s.liquid] || LIQ.water;
          var m = calc(s);
          var sub = clamp(Number(s.sub) / 100, 0, 1);
          bg(g, w, h);
          txt(g, '阿基米德原理', 14, 20, 14, C.ink, 'left', '800');
          tag(g, o.name + ' · ' + L.name, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          txt(g, 'F浮 = G排 = ρ液 g V排', 14, 40, 11.5, C.sub, 'left', '700');
          tag(g, 'F浮 = G排', w - 12, 40, '#dcfce7', '#15803d', 11, 'right');
          var cupCx = w * 0.28;
          var cupL = w * 0.06, cupR = w * 0.06 + w * 0.44;
          var topY = 126, surfY = 160, botY = 282;
          var bucketCx = w * 0.72;
          var bucketW = 44;
          var btopY = 206, bbotY = 286;
          var BW = 42, BH = 40;
          var blockTop = surfY - BH * (1 - sub);
          var blockCy = blockTop + BH / 2;
          var scW = 48, scH = 56, scX = cupCx - scW / 2, scY = 62;
          /* 溢水杯玻璃 */
          rr(g, cupL, topY, cupR - cupL, botY - topY, 10, 'rgba(255,255,255,0.75)', '#cbd5e1', 2);
          /* 液体（杯内到杯口） */
          rr(g, cupL + 4, surfY, cupR - cupL - 8, botY - surfY - 4, 8, hexA(L.color, 0.25));
          /* 弹簧测力计 */
          circ(g, cupCx, scY - 6, 4, null, '#94a3b8', 2);
          rr(g, scX, scY, scW, scH, 8, '#ffffff', '#94a3b8', 2);
          ln(g, cupCx, scY - 2, cupCx, scY + 4, '#94a3b8', 2);
          var innerTop = scY + 8, innerBot = scY + scH - 8;
          for (var i = 0; i <= 8; i++) {
            var ty = innerBot - (i / 8) * (innerBot - innerTop);
            ln(g, scX + 7, ty, scX + (i % 2 === 0 ? 15 : 11), ty, '#94a3b8', 1.2);
            if (i % 4 === 0) txt(g, String(i), scX + 18, ty, 8, '#94a3b8', 'left', '600');
          }
          var py = innerBot - clamp(m.Fshow / 8, 0, 1) * (innerBot - innerTop);
          g.beginPath();
          g.moveTo(scX + 14, py);
          g.lineTo(scX + 24, py - 4);
          g.lineTo(scX + 24, py + 4);
          g.closePath();
          g.fillStyle = C.red;
          g.fill();
          txt(g, '弹簧测力计', cupCx + 32, 68, 11, C.muted, 'left', '600');
          txt(g, m.Fshow.toFixed(2) + ' N', cupCx + 32, 86, 14, C.ink, 'left', '800');
          ln(g, cupCx, scY + scH, cupCx, Math.max(scY + scH + 1, blockTop), '#64748b', 1.6);
          /* 物体 */
          rr(g, cupCx - BW / 2, blockTop, BW, BH, 7, o.color, o.edge, 2);
          /* 液体覆盖 */
          g.save();
          D.rr(g, cupL + 4, surfY, cupR - cupL - 8, botY - surfY - 4, 8);
          g.clip();
          g.fillStyle = hexA(L.color, 0.42);
          g.fillRect(cupL, surfY, cupR - cupL, botY - surfY);
          g.restore();
          wave(g, cupL + 8, cupR - 8, surfY, 1.5, t, L.deep, 2.4);
          rr(g, cupCx - BW / 2, blockTop, BW, BH, 7, null, o.edge, 2);
          txt(g, o.name, cupCx, blockCy, 12, '#ffffff', 'center', '800');
          /* 溢水杯轮廓 */
          rr(g, cupL, topY, cupR - cupL, botY - topY, 10, null, '#94a3b8', 2.2);
          ln(g, cupL - 4, topY, cupR + 4, topY, '#64748b', 3);
          /* 溢水口 */
          var tipX = bucketCx - 10, tipY = 172;
          ln(g, cupR - 2, 154, tipX, tipY, '#94a3b8', 8);
          ln(g, cupR - 2, 154, tipX, tipY, '#e2e8f0', 4.5);
          /* 小桶 */
          rr(g, bucketCx - bucketW / 2, btopY, bucketW, bbotY - btopY, 8, 'rgba(255,255,255,0.8)', '#cbd5e1', 2);
          var lvl = clamp(m.Fb / 1.2, 0, 1) * 34 + (sub > 0 ? 3 : 0);
          if (lvl > 1) rr(g, bucketCx - bucketW / 2 + 4, bbotY - 3 - lvl, bucketW - 8, lvl, 5, hexA(L.color, 0.62));
          rr(g, bucketCx - bucketW / 2, btopY, bucketW, bbotY - btopY, 8, null, '#94a3b8', 2.2);
          ln(g, bucketCx - bucketW / 2 - 3, btopY, bucketCx + bucketW / 2 + 3, btopY, '#64748b', 2.5);
          /* 流出的水滴 */
          if (sub > 0) {
            for (var k = 0; k < 3; k++) {
              var ph = (t * 1.6 + k / 3) % 1;
              var dx = tipX + (bucketCx - 4 - tipX) * ph;
              var dy = tipY + 4 + ph * (btopY - tipY - 2);
              circ(g, dx, dy, 2.6, L.color, L.deep, 1);
            }
          }
          label_overflow(g, w, h, m, L);
        }
      },
      controls: [
        { type: 'buttons', id: 'obj', label: '物体', value: 'al', options: [{ label: '铝块', value: 'al' }, { label: '铁块', value: 'fe' }, { label: '石块', value: 'stone' }] },
        { type: 'buttons', id: 'liquid', label: '液体', value: 'water', options: [{ label: '水', value: 'water' }, { label: '盐水', value: 'salt' }, { label: '酒精', value: 'alcohol' }] },
        { type: 'range', id: 'sub', label: '浸入体积', min: 0, max: 100, step: 5, value: 100, unit: '%' }
      ],
      actions: [
        { id: 'lift', label: '把物体提起', run: function (api) { api.set('sub', 0); api.refresh(); } },
        { id: 'full', label: '完全浸没', primary: true, run: function (api) { api.set('sub', 100); api.refresh(); } }
      ],
      readouts: [
        { label: '物体重力 G', value: function (s, m) { return m.G.toFixed(2); }, unit: 'N' },
        { label: '弹簧测力计示数 F示', value: function (s, m) { return m.Fshow.toFixed(2); }, unit: 'N' },
        { label: '浮力 F浮 = G − F示', value: function (s, m) { return m.Fb.toFixed(2); }, unit: 'N' },
        { label: '排开液体的重力 G排', value: function (s, m) { return m.Gdisp.toFixed(2); }, unit: 'N' },
        { label: '比较 F浮 与 G排', value: function (s, m) { return '相等'; } }
      ],
      compute: calc,
      note: '物体体积取 100 cm³，g 取 10 N/kg。溢出的水全部流进小桶，<strong>G排</strong> 就是这些水的重力。比较发现：<strong>F浮 = G排</strong>，即 F浮 = ρ液 g V排。换物体、换液体，这个关系都不变；阿基米德原理对气体同样适用。'
    });
    function label_overflow(g, w, h, m, L) {
      txt(g, '溢水杯', w * 0.06 + w * 0.22, 298, 11, C.muted, 'center', '600');
      txt(g, '小桶', w * 0.72, 298, 11, C.muted, 'center', '600');
    }
  };

  /* ============================================================
     ph10-l3 物体的浮沉条件
     ============================================================ */
  DEMOS['ph10-l3'] = function (container, ctx) {
    var V = 100, lastT = 0, lastScene = '', animY = null;
    function calc(s) {
      var rhoL = clamp(Number(s.rhoL), 0.6, 1.4), rhoO = clamp(Number(s.rhoO), 0.4, 2.0);
      var G = rhoO * 1.0;
      var floating = rhoO < rhoL - 0.001;
      var suspend = Math.abs(rhoO - rhoL) <= 0.001;
      var Fb = floating ? G : rhoL;
      var frac = floating ? rhoO / rhoL : 1;
      return {
        rhoL: rhoL, rhoO: rhoO, G: G, Fb: Fb, frac: frac, Vdisp: V * frac,
        state: floating ? '漂浮' : (suspend ? '悬浮' : '下沉'),
        relation: floating || suspend ? 'F浮 = G' : 'F浮 < G'
      };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '改变液体密度和物体密度，观察物体上浮、悬浮或下沉',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = Math.min(0.05, Math.max(0, t - lastT));
          lastT = t;
          bg(g, w, h);
          txt(g, '物体的浮沉条件', 14, 20, 14, C.ink, 'left', '800');
          tag(g, 'ρ液 = ' + m.rhoL.toFixed(2) + ' g/cm³', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          var col = m.state === '漂浮' ? C.green : (m.state === '悬浮' ? C.purple : C.orange);
          txt(g, m.state + ' · ' + m.relation, 14, 44, 14, col, 'left', '800');
          tag(g, 'ρ物 = ' + m.rhoO.toFixed(2) + ' g/cm³', w - 12, 44, '#f1f5f9', '#475569', 11, 'right');
          var cx = w / 2;
          var bw = clamp(w * 0.5, 150, 220);
          var bx = cx - bw / 2;
          var beakerTop = 96, surfY = 134, beakerBot = 286;
          var S = 46;
          var targetTop;
          if (m.state === '漂浮') targetTop = surfY - S * (1 - m.frac) + Math.sin(t * 1.8) * 1.5;
          else if (m.state === '悬浮') targetTop = surfY + 64 + Math.sin(t * 1.6) * 3;
          else targetTop = beakerBot - 10 - S;
          if (animY === null || lastScene !== m.state) { animY = targetTop; lastScene = m.state; }
          animY += (targetTop - animY) * Math.min(1, dt * 7);
          var topY = animY;
          /* 烧杯与液体 */
          rr(g, bx, beakerTop, bw, beakerBot - beakerTop, 12, 'rgba(255,255,255,0.75)', '#cbd5e1', 2);
          rr(g, bx + 4, surfY, bw - 8, beakerBot - surfY - 4, 10, hexA('#38bdf8', 0.28));
          wave(g, bx + 8, bx + bw - 8, surfY, 1.6, t, '#0284c7', 2.4);
          /* 物块 */
          var blockCol = m.state === '漂浮' ? '#34d399' : (m.state === '悬浮' ? '#a78bfa' : '#94a3b8');
          var blockEdge = m.state === '漂浮' ? '#059669' : (m.state === '悬浮' ? '#6d28d9' : '#475569');
          rr(g, cx - S / 2, topY, S, S, 9, blockCol, blockEdge, 2);
          txt(g, '物块', cx, topY + S / 2, 12, '#ffffff', 'center', '800');
          /* 力的箭头 */
          var cyB = topY + S / 2;
          var GLen = 10 + m.G * 30, FLen = 10 + m.Fb * 30;
          arr(g, cx - 15, cyB, cx - 15, cyB - FLen, C.blue, 2.6);
          halo(g, 'F浮', cx - 15, cyB - FLen - 10, 12, C.blue, 'center');
          arr(g, cx + 15, cyB, cx + 15, cyB + GLen, C.orange, 2.6);
          halo(g, 'G', cx + 15, cyB + GLen + 10, 12, C.orange, 'center');
          /* 烧杯轮廓 */
          rr(g, bx, beakerTop, bw, beakerBot - beakerTop, 12, null, '#94a3b8', 2.2);
          ln(g, bx - 4, beakerTop, bx + bw + 4, beakerTop, '#64748b', 3);
          txt(g, m.state === '下沉' ? '沉到底部，还受到容器底的支持力' : (m.state === '漂浮' ? '一部分露出液面：V排 < V物' : '全部浸没，可在液体中任意位置停留'), w / 2, 299, 11.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'rhoL', label: '液体密度 ρ液', min: 0.6, max: 1.4, step: 0.05, value: 1.0, unit: ' g/cm³' },
        { type: 'range', id: 'rhoO', label: '物体密度 ρ物', min: 0.4, max: 2.0, step: 0.05, value: 0.8, unit: ' g/cm³' }
      ],
      actions: [
        { id: 'wood', label: '木块（ρ物=0.6）', run: function (api) { api.set('rhoO', 0.6); api.refresh(); } },
        { id: 'suspend', label: '让物体悬浮', primary: true, run: function (api) { api.setMany({ rhoO: Number(api.get('rhoL')) }); api.refresh(); } },
        { id: 'iron', label: '铁块（ρ物=2.0）', run: function (api) { api.set('rhoO', 2.0); api.refresh(); } }
      ],
      readouts: [
        { label: '状态', value: function (s, m) { return m.state; } },
        { label: '重力 G', value: function (s, m) { return m.G.toFixed(2); }, unit: 'N' },
        { label: '浮力 F浮', value: function (s, m) { return m.Fb.toFixed(2); }, unit: 'N' },
        { label: '浮力与重力的关系', value: function (s, m) { return m.relation; } },
        { label: '排开液体的体积 V排', value: function (s, m) { return m.Vdisp.toFixed(0); }, unit: 'cm³' }
      ],
      compute: calc,
      note: '物体体积取 100 cm³，g 取 10 N/kg。浸没时比较 F浮 与 G：<strong>F浮 &gt; G 上浮，F浮 = G 悬浮，F浮 &lt; G 下沉</strong>。ρ液 &gt; ρ物 时最终漂浮，漂浮时 F浮 = G、V排 &lt; V物；ρ液 = ρ物 时悬浮；ρ液 &lt; ρ物 时下沉。上浮是过程，漂浮是最终状态。'
    });
  };

  /* ============================================================
     ph10-l4 吸管密度计
     ============================================================ */
  DEMOS['ph10-l4'] = function (container, ctx) {
    var STRAW = { thin: { name: '细吸管', srel: 1.0, w: 9 }, thick: { name: '粗吸管', srel: 1.3, w: 14 } };
    var K = 3.0, LEN = 5.0;
    function hOf(rho, srel) { return K / (rho * srel); }
    function calc(s) {
      var st = STRAW[s.straw] || STRAW.thin;
      var rho = clamp(Number(s.rho), 0.7, 1.3);
      return {
        rho: rho, h: hOf(rho, st.srel), read: rho,
        gap: (hOf(0.9, st.srel) - hOf(1.1, st.srel)) * 10,
        straw: st.name, srel: st.srel
      };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '吸管密度计漂浮在液体中，液体密度越大，吸管浸入越浅',
        draw: function (g, w, h, s, t) {
          var st = STRAW[s.straw] || STRAW.thin;
          var m = calc(s);
          var cx = w * 0.44;
          var half = clamp(w * 0.27, 78, 118);
          var beakerTop = 108, beakerBot = 292, surfY = 168, scale = 28;
          var sw = st.w;
          var hpx = m.h * scale;
          var strawBottom = surfY + hpx;
          var strawTop = strawBottom - LEN * scale;
          bg(g, w, h);
          txt(g, '吸管密度计', 14, 20, 14, C.ink, 'left', '800');
          tag(g, st.name + ' · 漂浮时 F浮 = G', w - 12, 20, '#ede9fe', '#6d28d9', 11, 'right');
          txt(g, '浸入深度 h = G / (ρ液 g S)', 14, 40, 11.5, C.sub, 'left', '700');
          /* 烧杯 */
          rr(g, cx - half, beakerTop, half * 2, beakerBot - beakerTop, 12, 'rgba(255,255,255,0.78)', '#cbd5e1', 2);
          rr(g, cx - half + 4, surfY, half * 2 - 8, beakerBot - surfY - 4, 10, '#bae6fd');
          /* 吸管 */
          rr(g, cx - sw / 2, strawTop, sw, strawBottom - strawTop, sw / 2, '#f8fafc', '#64748b', 1.8);
          rr(g, cx - sw / 2, strawTop + 2, sw, 9, 3, '#fda4af');
          rr(g, cx - sw / 2 + 1.5, strawBottom - 16, sw - 3, 15, 3, '#334155');
          /* 刻度 */
          for (var k = 0; k <= 12; k++) {
            var rv = Math.round((0.7 + k * 0.05) * 100) / 100;
            var yy = strawBottom - hOf(rv, st.srel) * scale;
            var major = k % 2 === 0;
            var lab = Math.abs(rv - 0.7) < 0.001 || Math.abs(rv - 1.0) < 0.001 || Math.abs(rv - 1.3) < 0.001;
            ln(g, cx + sw / 2, yy, cx + sw / 2 + (lab ? 9 : (major ? 6 : 3.5)), yy, lab ? '#0f172a' : '#64748b', lab ? 1.8 : 1.1);
            if (lab) halo(g, rv.toFixed(1), cx + sw / 2 + 14, yy, 10.5, '#0f172a', 'left');
          }
          /* 浸入部分着色 */
          g.save();
          D.rr(g, cx - sw / 2, surfY, sw, Math.max(1, strawBottom - surfY), 2);
          g.clip();
          g.fillStyle = 'rgba(56,189,248,0.28)';
          g.fillRect(cx - sw / 2, surfY, sw, strawBottom - surfY);
          g.restore();
          /* 液面与读数标记 */
          wave(g, cx - half + 8, cx + half - 8, surfY, 1.5, t, '#0284c7', 2.6);
          g.beginPath();
          g.moveTo(cx - sw / 2 - 2, surfY);
          g.lineTo(cx - sw / 2 - 11, surfY - 5);
          g.lineTo(cx - sw / 2 - 11, surfY + 5);
          g.closePath();
          g.fillStyle = C.red;
          g.fill();
          halo(g, '液面', cx - half + 10, surfY - 14, 11, '#0369a1', 'left');
          /* 烧杯轮廓 */
          rr(g, cx - half, beakerTop, half * 2, beakerBot - beakerTop, 12, null, '#94a3b8', 2.2);
          ln(g, cx - half - 4, beakerTop, cx + half + 4, beakerTop, '#64748b', 3);
          txt(g, '液体越密，浸入越浅；刻度上小下大、上疏下密', w / 2, 307, 11, C.sub, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'rho', label: '液体密度 ρ液', min: 0.7, max: 1.3, step: 0.02, value: 1.0, unit: ' g/cm³' },
        { type: 'buttons', id: 'straw', label: '吸管', value: 'thin', options: [{ label: '细吸管', value: 'thin' }, { label: '粗吸管', value: 'thick' }] }
      ],
      actions: [
        { id: 'water', label: '水（1.0）', primary: true, run: function (api) { api.set('rho', 1.0); api.refresh(); } },
        { id: 'salt', label: '盐水（1.1）', run: function (api) { api.set('rho', 1.1); api.refresh(); } },
        { id: 'alcohol', label: '酒精（0.8）', run: function (api) { api.set('rho', 0.8); api.refresh(); } }
      ],
      readouts: [
        { label: '液体密度 ρ液', value: function (s, m) { return m.rho.toFixed(2); }, unit: 'g/cm³' },
        { label: '吸管浸入深度 h', value: function (s, m) { return m.h.toFixed(2); }, unit: 'cm' },
        { label: '液面对应的刻度', value: function (s, m) { return m.read.toFixed(2); }, unit: 'g/cm³' },
        { label: '刻度间距（0.9 → 1.1）', value: function (s, m) { return m.gap.toFixed(1); }, unit: 'mm' }
      ],
      compute: calc,
      note: '同一支密度计漂浮时 <strong>F浮 = G</strong> 不变。由 F浮 = ρ液 g S h = G 得 h = G / (ρ液 g S)，浸入深度与液体密度成反比：液体密度越大，浸入越浅；刻度上小下大、上疏下密，不能等分。吸管越粗（S 越大），浸入越浅，相邻刻度越密。'
    });
  };
  /* 小木箱（实心 / 虚线残影） */
  function crate(g, x, y, w, h, ghost) {
    if (ghost) {
      rr(g, x, y, w, h, 6, 'rgba(148,163,184,0.13)');
      g.save();
      g.setLineDash([5, 4]);
      rr(g, x, y, w, h, 6, null, '#94a3b8', 1.6);
      g.restore();
      return;
    }
    rr(g, x, y, w, h, 6, '#fbbf24', '#b45309', 2);
    ln(g, x + 6, y + 8, x + w - 6, y + h - 8, 'rgba(180,83,9,0.32)', 1.5);
    ln(g, x + w - 6, y + 8, x + 6, y + h - 8, 'rgba(180,83,9,0.32)', 1.5);
    rr(g, x + 5, y + 5, w - 10, 4, 2, 'rgba(255,255,255,0.34)');
  }
  /* 爬楼的小人：feetY 是脚的位置 */
  function climber(g, x, feetY, color, t) {
    var bob = Math.sin(t * 7 + x) * 1.2;
    ln(g, x, feetY - 12, x - 5, feetY, color, 2.6);
    ln(g, x, feetY - 12, x + 5, feetY, color, 2.6);
    ln(g, x, feetY - 12, x, feetY - 24, color, 3);
    ln(g, x, feetY - 21, x - 7, feetY - 15, color, 2.2);
    ln(g, x, feetY - 21, x + 7, feetY - 15, color, 2.2);
    circ(g, x, feetY - 30 + bob * 0.3, 5.2, color);
  }

  /* ============================================================
     ph11-l1 功：哪些情况做了功
     ============================================================ */
  DEMOS['ph11-l1'] = function (container, ctx) {
    var SC = {
      push: { name: '水平推箱子' }, lift: { name: '竖直提箱子' },
      walk: { name: '提着箱子水平走' }, still: { name: '用力推箱子没推动' }
    };
    function calc(s) {
      var kind = s.scene || 'push';
      var F = Number(s.F), d = Number(s.s);
      var moving = kind === 'push' || kind === 'lift' || kind === 'walk';
      var moved = kind === 'still' ? 0 : d;
      var along = (kind === 'push' || kind === 'lift') ? d : 0;
      var W = F * along;
      return { kind: kind, name: SC[kind].name, F: F, dist: moved, along: along, W: W, works: W > 0.001 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 288, ariaLabel: '切换水平推、竖直提、提着水平走等场景，观察力是否做功',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '力做功了吗？', 14, 20, 14, C.ink, 'left', '800');
          tag(g, m.name, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          tag(g, m.works ? '做功  W = ' + m.W.toFixed(0) + ' J' : '不做功  W = 0 J', w / 2, 46, m.works ? '#dcfce7' : '#f1f5f9', m.works ? '#15803d' : '#475569', 12, 'center');
          var groundY = 226, BW = 42, BH = 40, startX = 62;
          ln(g, 16, groundY, w - 16, groundY, '#cbd5e1', 3);
          for (var hx = 22; hx < w - 20; hx += 16) ln(g, hx, groundY + 4, hx - 6, groundY + 11, '#e2e8f0', 1.6);
          var FLen = 16 + m.F * 0.28;
          var kind = m.kind;
          if (kind === 'push' || kind === 'walk') {
            var raised = kind === 'walk';
            var y0 = groundY - BH - (raised ? 46 : 0);
            var pxPerM = clamp((w - 130) / 5, 24, 50);
            var dPx = m.dist * pxPerM;
            crate(g, startX, y0, BW, BH, true);
            var bx = startX + dPx;
            if (dPx > 4) {
              for (var k = 0; k < 3; k++) {
                var ph = (t * 0.55 + k / 3) % 1;
                circ(g, startX + BW / 2 + ph * dPx, groundY - 11, 3, 'rgba(37,99,235,0.42)');
              }
            }
            crate(g, bx, y0, BW, BH, false);
            var fy = y0 + BH / 2;
            if (kind === 'push') {
              arr(g, bx - 6 - FLen, fy, bx - 6, fy, C.orange, 2.8);
              halo(g, 'F', bx - 6 - FLen / 2, fy - 12, 12, C.orange, 'center');
            } else {
              arr(g, bx + BW / 2, y0, bx + BW / 2, y0 - FLen, C.orange, 2.8);
              halo(g, 'F', bx + BW / 2 + 12, y0 - FLen / 2, 12, C.orange, 'left');
              tag(g, '力与移动方向垂直', w - 12, 72, '#fef3c7', '#b45309', 11, 'right');
            }
            var ry = 252;
            var c0 = startX + BW / 2, c1 = bx + BW / 2;
            dimLine(g, c0, ry, c1, ry, C.blue, 's = ' + m.dist.toFixed(1) + ' m', (c0 + c1) / 2, ry + 15, 'center');
          } else if (kind === 'lift') {
            var yL = groundY - BH;
            var pxPerMV = clamp((groundY - 150) / 5, 14, 24);
            var dPxV = m.dist * pxPerMV;
            var bcx = w * 0.34;
            var bxL = bcx - BW / 2;
            crate(g, bxL, yL, BW, BH, true);
            crate(g, bxL, yL - dPxV, BW, BH, false);
            if (dPxV > 4) {
              for (var k2 = 0; k2 < 3; k2++) {
                var ph2 = (t * 0.55 + k2 / 3) % 1;
                circ(g, bcx + 30, yL - 8 - ph2 * dPxV, 3, 'rgba(37,99,235,0.42)');
              }
            }
            arr(g, bcx, yL - dPxV, bcx, yL - dPxV - FLen, C.orange, 2.8);
            halo(g, 'F', bcx, yL - dPxV - FLen - 11, 12, C.orange, 'center');
            var rx = bcx + 46;
            dimLine(g, rx, yL + BH / 2, rx, yL + BH / 2 - dPxV, C.blue, '', 0, 0);
            halo(g, 's = ' + m.dist.toFixed(1) + ' m', rx + 12, yL + BH / 2 - dPxV / 2, 11.5, C.blue, 'left');
          } else {
            var yS = groundY - BH;
            var pulse = Math.sin(t * 4) * 2;
            crate(g, startX, yS, BW, BH, false);
            arr(g, startX - 8 - FLen - pulse, yS + BH / 2, startX - 8, yS + BH / 2, C.orange, 2.8);
            halo(g, 'F', startX - 8 - FLen / 2 - pulse, yS + BH / 2 - 13, 12, C.orange, 'center');
            circ(g, startX + BW / 2, yS + BH - 3, 0, null);
            tag(g, '有力，但没有距离', w - 12, 74, '#fef3c7', '#b45309', 11, 'right');
            txt(g, '用了力，箱子没有移动：s = 0，W = 0 J', w / 2, 260, 12.5, '#b45309', 'center', '700');
          }
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '场景', value: 'push', options: [{ label: '水平推', value: 'push' }, { label: '竖直提', value: 'lift' }, { label: '提着水平走', value: 'walk' }, { label: '推而未动', value: 'still' }] },
        { type: 'range', id: 'F', label: '力 F', min: 10, max: 100, step: 10, value: 50, unit: ' N' },
        { type: 'range', id: 's', label: '物体移动的距离 s', min: 0, max: 5, step: 0.5, value: 3, unit: ' m' }
      ],
      readouts: [
        { label: '力 F', value: function (s, m) { return m.F.toFixed(0); }, unit: 'N' },
        { label: '物体移动的距离 s', value: function (s, m) { return m.dist.toFixed(1); }, unit: 'm' },
        { label: '沿力方向的距离', value: function (s, m) { return m.along.toFixed(1); }, unit: 'm' },
        { label: '功 W = Fs', value: function (s, m) { return m.W.toFixed(0); }, unit: 'J' },
        { label: '判断', value: function (s, m) { return m.works ? '做了功' : '没有做功'; } }
      ],
      compute: calc,
      note: '做功的两个必要因素：①作用在物体上的力；②物体在<strong>这个力的方向上</strong>通过的距离。功 <strong>W = Fs</strong>，单位焦耳（J），1 J = 1 N·m。有力无距离、有距离无力、力与距离垂直，都不做功。'
    });
  };

  /* ============================================================
     ph11-l2 功率：谁做功更快 / P = Fv
     ============================================================ */
  DEMOS['ph11-l2'] = function (container, ctx) {
    var P_CAR = 40000;
    function calc(s) {
      if (s.mode === 'car') {
        var v = Number(s.v);
        return { mode: 'car', v: v, F: P_CAR / v, P: P_CAR };
      }
      var W = Number(s.W), tt = Number(s.t);
      return { mode: 'up', W: W, t: tt, tB: tt / 2, P1: W / tt, P2: W / (tt / 2) };
    }
    var NOTES = {
      up: '功率表示做功的快慢：<strong>P = W/t</strong>。小从和小华搬同样的书，做功 W 相同；小华用时只有小从的一半，所以功率是小从的 2 倍。做功相同，用时越短，功率越大；相同时间，做功越多，功率越大。<br>本场景用“功 W”和“时间 t”两个滑块；“速度 v”只在汽车场景使用。',
      car: '汽车发动机的功率保持 40 kW 不变。由 <strong>P = Fv</strong> 得 F = P/v：速度越小，牵引力越大。所以爬坡时要换低速挡，牺牲速度换取更大的牵引力。<br>本场景用“速度 v”滑块；“功 W”和“时间 t”只在上楼场景使用。'
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 296, ariaLabel: '比较两人上楼的功率；切换汽车场景观察功率一定时牵引力与速度的关系',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          if (m.mode === 'car') {
            txt(g, '汽车爬坡：P = Fv', 14, 20, 14, C.ink, 'left', '800');
            tag(g, 'P = 40 kW 不变', w - 12, 20, '#dcfce7', '#15803d', 11, 'right');
            txt(g, '功率一定时，速度 v 越小，牵引力 F 越大', 14, 42, 11.5, C.sub, 'left', '600');
            var roadY = 228, carX = w * 0.42, carY = roadY;
            ln(g, 14, roadY, w - 14, roadY, '#94a3b8', 3);
            var off = (t * m.v * 4) % 34;
            for (var x = 20 - off; x < w - 6; x += 34) ln(g, x, roadY + 20, x + 16, roadY + 20, '#cbd5e1', 3);
            for (var k = 0; k < 3; k++) {
              var L = 12 + m.v * 1.0;
              ln(g, carX - 42 - L - k * 7, carY - 34 + k * 10, carX - 46 - k * 7, carY - 34 + k * 10, 'rgba(37,99,235,' + (0.55 - k * 0.13) + ')', 2.2);
            }
            rr(g, carX - 34, carY - 40, 68, 26, 8, '#2563eb', '#1d4ed8', 2);
            rr(g, carX - 22, carY - 54, 36, 18, 7, '#3b82f6', '#1d4ed8', 2);
            rr(g, carX - 16, carY - 51, 14, 11, 3, '#dbeafe');
            rr(g, carX + 1, carY - 51, 13, 11, 3, '#dbeafe');
            circ(g, carX - 20, carY - 12, 8, '#0f172a', '#e2e8f0', 2.5);
            circ(g, carX + 20, carY - 12, 8, '#0f172a', '#e2e8f0', 2.5);
            var FLen = 18 + (m.F / 8000) * 66;
            arr(g, carX + 38, carY - 26, carX + 38 + FLen, carY - 26, C.orange, 3);
            halo(g, 'F = ' + m.F.toFixed(0) + ' N', carX + 38 + FLen / 2, carY - 44, 12, C.orange, 'center');
            halo(g, 'v = ' + m.v + ' m/s', carX, carY - 72, 12, C.blue, 'center');
            txt(g, '爬坡需要更大的牵引力 → 换低速挡', w / 2, 284, 11.5, C.muted, 'center', '600');
            return;
          }
          txt(g, '比一比：谁做功更快', 14, 20, 14, C.ink, 'left', '800');
          tag(g, '功率 P = W/t', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          txt(g, '两人搬同样的书，做功相同：W = ' + m.W.toFixed(0) + ' J', 14, 42, 11.5, C.sub, 'left', '600');
          var sx0 = 22, sx1 = w * 0.52, groundY = 244, topY = 102, steps = 8;
          var sw = (sx1 - sx0) / steps, sh = (groundY - topY) / steps;
          g.beginPath();
          g.moveTo(sx0, groundY);
          for (var i = 0; i < steps; i++) {
            g.lineTo(sx0 + i * sw, groundY - i * sh);
            g.lineTo(sx0 + (i + 1) * sw, groundY - i * sh);
          }
          g.lineTo(sx1, topY);
          g.lineTo(sx1, groundY);
          g.closePath();
          g.fillStyle = 'rgba(219,234,254,0.65)';
          g.fill();
          g.beginPath();
          g.moveTo(sx0, groundY);
          for (var j = 0; j < steps; j++) {
            g.lineTo(sx0 + j * sw, groundY - j * sh);
            g.lineTo(sx0 + (j + 1) * sw, groundY - j * sh);
          }
          g.strokeStyle = '#93c5fd';
          g.lineWidth = 2;
          g.stroke();
          var cycleA = 1.5 + m.t * 0.05;
          var progA = (t / cycleA) % 1, progB = (t / (cycleA / 2)) % 1;
          var xA = sx0 + (sx1 - sx0) * 0.26, xB = sx0 + (sx1 - sx0) * 0.62;
          climber(g, xA, groundY - progA * (groundY - topY), C.blue, t);
          climber(g, xB, groundY - progB * (groundY - topY), C.orange, t);
          halo(g, '小从', xA, groundY + 15, 11.5, C.blue, 'center');
          halo(g, '小华', xB, groundY + 15, 11.5, C.orange, 'center');
          var baseY = 244, maxH = 116;
          var maxP = Math.max(60, m.P2) * 1.1;
          var hA = m.P1 / maxP * maxH, hB = m.P2 / maxP * maxH;
          var b1 = w * 0.62 + 10, b2 = w * 0.62 + 46;
          txt(g, '功率 / W', w * 0.62, 100, 11, C.muted, 'left', '700');
          ln(g, w * 0.62 + 2, baseY, w - 20, baseY, '#cbd5e1', 2);
          rr(g, b1, baseY - hA, 20, hA, 5, '#93c5fd');
          rr(g, b2, baseY - hB, 20, hB, 5, '#fdba74');
          halo(g, m.P1.toFixed(0) + ' W', b1 + 10, baseY - hA - 10, 11, '#1d4ed8', 'center');
          halo(g, m.P2.toFixed(0) + ' W', b2 + 10, baseY - hB - 10, 11, '#c2410c', 'center');
          halo(g, '小从', b1 + 10, baseY + 14, 11, '#1d4ed8', 'center');
          halo(g, '小华', b2 + 10, baseY + 14, 11, '#c2410c', 'center');
          txt(g, '相同时间比做功，做相同的功比时间', w / 2, 282, 11, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '场景', value: 'up', options: [{ label: '上楼比功率', value: 'up' }, { label: '汽车 P = Fv', value: 'car' }] },
        { type: 'range', id: 'W', label: '功 W', min: 200, max: 1000, step: 50, value: 600, unit: ' J' },
        { type: 'range', id: 't', label: '小从用的时间 t', min: 5, max: 20, step: 1, value: 10, unit: ' s' },
        { type: 'range', id: 'v', label: '汽车速度 v', min: 5, max: 30, step: 1, value: 20, unit: ' m/s' }
      ],
      readouts: [
        { label: '', value: function (s, m) { return m.mode === 'car' ? '40 kW' : m.W.toFixed(0) + ' J'; } },
        { label: '', value: function (s, m) { return m.mode === 'car' ? m.v + ' m/s' : m.t.toFixed(0) + ' s'; } },
        { label: '', value: function (s, m) { return m.mode === 'car' ? m.F.toFixed(0) + ' N' : m.P1.toFixed(0) + ' W'; } },
        { label: '', value: function (s, m) { return m.mode === 'car' ? 'v 越小，F 越大' : m.P2.toFixed(0) + ' W'; } }
      ],
      compute: calc,
      onState: function (api) {
        var s = api.state;
        var labels = s.mode === 'car'
          ? ['发动机功率 P', '速度 v', '牵引力 F = P/v', '功率一定时']
          : ['两人做的功 W', '小从用时 t', '小从功率 P₁ = W/t', '小华功率 P₂（用时 t/2）'];
        var els = api.root.querySelectorAll('.xkit-panel .readout-label');
        for (var i = 0; i < els.length; i++) if (labels[i]) els[i].textContent = labels[i];
        var n = api.root.querySelector('.xkit-note');
        if (n) n.innerHTML = s.mode === 'car' ? NOTES.car : NOTES.up;
      },
      note: NOTES.up
    });
  };

  /* ============================================================
     ph11-l3 动能和势能：小球撞木块
     ============================================================ */
  DEMOS['ph11-l3'] = function (container, ctx) {
    function calc(s) {
      var mm = Number(s.mass), hh = Number(s.height);
      var Ek = mm * 10 * hh;
      return { m: mm, h: hh, Ek: Ek, v: Math.sqrt(2 * 10 * hh), d: Ek / 5 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 304, ariaLabel: '小球从斜面滚下撞击木块，木块被推动的距离越远说明小球动能越大',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          var trackY = 238, topX = 24, baseX = w * 0.36;
          var ballR = 7 + m.m * 5;
          var rampTopY = trackY - (30 + m.h * 220);
          var pxPerM = clamp(w * 0.36, 70, 210);
          var xB0 = baseX + 2 * ballR + 6;
          var dPx = m.d * pxPerM;
          txt(g, '小球撞木块', 14, 20, 14, C.ink, 'left', '800');
          tag(g, 'm = ' + m.m.toFixed(1) + ' kg · h = ' + m.h.toFixed(2) + ' m', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          txt(g, '转换法：木块被推得越远，小球动能越大', 14, 42, 11.5, C.sub, 'left', '600');
          tag(g, '木块被推动 ' + m.d.toFixed(2) + ' m', w / 2, 64, '#dcfce7', '#15803d', 12, 'center');
          var cyc = 4.4, p = (t % cyc) / cyc;
          var rollEnd = 0.26, slideEnd = 0.56, holdEnd = 0.92;
          var roll = 0, blockOff = 0, burst = 0;
          if (p < rollEnd) { roll = p / rollEnd; }
          else if (p < slideEnd) { roll = 1; var q = (p - rollEnd) / (slideEnd - rollEnd); blockOff = dPx * (1 - Math.pow(1 - q, 3)); burst = Math.max(0, 1 - q * 3); }
          else if (p < holdEnd) { roll = 1; blockOff = dPx; }
          else { roll = 1; blockOff = dPx * (1 - (p - holdEnd) / (1 - holdEnd)); }
          /* 桌面 */
          ln(g, 14, trackY, w - 14, trackY, '#cbd5e1', 3);
          for (var hx = 20; hx < w - 16; hx += 16) ln(g, hx, trackY + 4, hx - 6, trackY + 11, '#e2e8f0', 1.6);
          /* 斜面 */
          g.beginPath();
          g.moveTo(topX, rampTopY);
          g.lineTo(topX, trackY);
          g.lineTo(baseX, trackY);
          g.closePath();
          g.fillStyle = 'rgba(191,219,254,0.55)';
          g.fill();
          g.strokeStyle = '#93c5fd';
          g.lineWidth = 2;
          g.stroke();
          ln(g, topX, rampTopY, baseX, trackY, '#60a5fa', 3);
          /* 高度标注 */
          dimLine(g, topX + 12, rampTopY + 6, topX + 12, trackY - 6, '#0891b2', '', 0, 0);
          halo(g, 'h', topX + 22, (rampTopY + trackY) / 2, 12, '#0891b2', 'left');
          /* 木块 */
          crate(g, xB0, trackY - 38, 34, 38, true);
          var bx = xB0 + blockOff;
          rr(g, bx, trackY - 38, 34, 38, 5, '#e2b07a', '#92400e', 2);
          ln(g, bx + 6, trackY - 30, bx + 28, trackY - 30, 'rgba(146,64,14,0.25)', 1.4);
          ln(g, bx + 6, trackY - 20, bx + 28, trackY - 20, 'rgba(146,64,14,0.25)', 1.4);
          txt(g, '木块', bx + 17, trackY - 19, 10.5, '#78350f', 'center', '800');
          /* 小球 */
          var A = { x: topX, y: rampTopY }, B = { x: baseX, y: trackY };
          var dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy);
          var dir = { x: dx / len, y: dy / len }, nor = { x: dy / len, y: -dx / len };
          var S0 = { x: A.x + dir.x * ballR * 1.3 + nor.x * ballR, y: A.y + dir.y * ballR * 1.3 + nor.y * ballR };
          var S1 = { x: baseX + ballR, y: trackY - ballR };
          var eased = Math.pow(roll, 1.35);
          var bxp = S0.x + (S1.x - S0.x) * eased, byp = S0.y + (S1.y - S0.y) * eased;
          var rot = -(len * eased) / ballR;
          circ(g, bxp, byp, ballR, C.purple, '#5b21b6', 2);
          g.save();
          g.translate(bxp, byp);
          g.rotate(rot);
          ln(g, -ballR * 0.7, 0, ballR * 0.7, 0, 'rgba(255,255,255,0.8)', 2);
          ln(g, 0, -ballR * 0.7, 0, ballR * 0.7, 'rgba(255,255,255,0.8)', 2);
          g.restore();
          /* 碰撞的“小火花” */
          if (burst > 0.02) {
            var ix = xB0 + blockOff, iy = trackY - 18;
            for (var k = 0; k < 6; k++) {
              var a = -Math.PI * 0.5 + (k - 2.5) * 0.45;
              var r1 = 9 + (1 - burst) * 12, r2 = r1 + 6 * burst + 2;
              ln(g, ix + Math.cos(a) * r1, iy + Math.sin(a) * r1, ix + Math.cos(a) * r2, iy + Math.sin(a) * r2, 'rgba(234,88,12,' + (0.35 + 0.6 * burst) + ')', 2.2);
            }
          }
          /* 距离标尺 */
          var rulerY = trackY + 28;
          ln(g, xB0, rulerY, xB0 + Math.max(40, dPx), rulerY, '#cbd5e1', 1.5, [3, 3]);
          for (var gx = 0; gx <= 4; gx++) {
            var xx = xB0 + dPx * gx / 4;
            ln(g, xx, rulerY - 4, xx, rulerY + 4, '#94a3b8', 1.2);
          }
          if (dPx > 2) {
            arr(g, xB0, rulerY, xB0 + blockOff, rulerY, C.blue, 2);
            arr(g, xB0 + blockOff, rulerY, xB0, rulerY, C.blue, 2);
          }
          halo(g, 'd = ' + m.d.toFixed(2) + ' m', xB0 + dPx / 2, rulerY + 15, 12, C.blue, 'center');
          txt(g, 'g 取 10 N/kg；木块受到的阻力取 5 N，d = Ek / f', w / 2, 296, 10.5, C.muted, 'center', '500');
        }
      },
      controls: [
        { type: 'range', id: 'mass', label: '小球质量 m', min: 0.2, max: 1.0, step: 0.1, value: 0.4, unit: ' kg' },
        { type: 'range', id: 'height', label: '下滑高度 h', min: 0.2, max: 0.5, step: 0.05, value: 0.3, unit: ' m' }
      ],
      readouts: [
        { label: '小球动能 Ek = mgh', value: function (s, m) { return m.Ek.toFixed(2); }, unit: 'J' },
        { label: '到达底端的速度 v', value: function (s, m) { return m.v.toFixed(2); }, unit: 'm/s' },
        { label: '木块被推动的距离 d', value: function (s, m) { return m.d.toFixed(2); }, unit: 'm' },
        { label: '小球质量 m', value: function (s, m) { return m.m.toFixed(1); }, unit: 'kg' },
        { label: '下滑高度 h', value: function (s, m) { return m.h.toFixed(2); }, unit: 'm' }
      ],
      compute: calc,
      note: '小球从高处由静止滚下，重力势能转化为动能，到达底端时 Ek = mgh，速度 v = √(2gh)。<strong>质量越大、高度越高（速度越大），动能越大</strong>。木块被推得越远，说明小球动能越大——这是转换法。木块受到的阻力取 5 N，所以滑行距离 d = Ek / f。'
    });
  };

  /* ============================================================
     ph11-l4 机械能及其转化：滚摆 / 过山车 / 卫星
     ============================================================ */
  DEMOS['ph11-l4'] = function (container, ctx) {
    var SC = {
      wheel: { name: '滚摆', E0: 4.0, T: 3.0 },
      coaster: { name: '过山车', E0: 6.0, T: 3.6 },
      satellite: { name: '卫星', E0: 8.0, T: 5.0 }
    };
    var startT = null, restAt = null, lastT = 0;
    var live = { e: 1, u: 1, down: true, scene: '', theta: 0 };
    function replay() { startT = null; restAt = null; }
    function stateText(scene, u, down) {
      if (scene === 'satellite') {
        if (u > 0.93) return '远地点：势能最大，动能最小';
        if (u < 0.07) return '近地点：动能最大，势能最小';
        return down ? '靠近地球：势能 → 动能' : '远离地球：动能 → 势能';
      }
      if (u > 0.93) return '最高点：势能最大，动能最小';
      if (u < 0.07) return '最低点：动能最大，势能最小';
      return down ? '下降：势能 → 动能' : '上升：动能 → 势能';
    }
    function calc(s) {
      var scene = s.scene || 'wheel';
      var sc = SC[scene] || SC.wheel;
      var damp = s.resist === 'on' && scene !== 'satellite';
      var e = scene === 'satellite' ? 1 : (live.scene === scene ? live.e : 1);
      var u = live.scene === scene ? live.u : 1;
      var down = live.scene === scene ? live.down : true;
      var E = sc.E0 * e;
      return { scene: scene, Ek: E * (1 - u), Ep: E * u, E: E, E0: sc.E0, damp: damp, state: stateText(scene, u, down) };
    }
    var NOTES = {
      wheel: '滚摆下降时，高度降低、速度增大，<strong>重力势能转化为动能</strong>；上升时，动能又转化为重力势能。最高点动能为 0、重力势能最大；最低点动能最大、重力势能最小。',
      coaster: '过山车从高处俯冲，高度降低、速度增大，<strong>重力势能转化为动能</strong>；冲上另一侧时，动能又转化为重力势能。最高点势能最大，最低点动能最大。',
      satellite: '卫星从远地点向近地点运动时，势能转化为动能，<strong>近地点动能最大</strong>；从近地点向远地点运动时，动能转化为势能，<strong>远地点势能最大</strong>。太空中阻力很小，机械能近似守恒。'
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '切换滚摆、过山车和卫星，观察动能、势能和机械能的变化，并打开阻力看机械能是否减少',
        draw: function (g, w, h, s, t) {
          var scene = s.scene || 'wheel';
          var sc = SC[scene] || SC.wheel;
          var damp = s.resist === 'on' && scene !== 'satellite';
          var dt = Math.min(0.05, Math.max(0, t - lastT));
          lastT = t;
          if (startT === null) { startT = t; restAt = null; }
          var el = t - startT;
          var e = damp ? Math.exp(-0.5 * el) : 1;
          if (damp && e < 0.04) {
            if (restAt === null) restAt = t;
            else if (t - restAt > 1.8) { startT = t; el = 0; e = 1; restAt = null; }
          } else {
            restAt = null;
          }
          var theta = 2 * Math.PI * (el / sc.T);
          var u = 0.5, down = true;
          bg(g, w, h);
          txt(g, '动能与势能的转化', 14, 20, 14, C.ink, 'left', '800');
          tag(g, scene === 'satellite' ? '卫星 · 机械能近似守恒' : (sc.name + (damp ? ' · 有阻力' : ' · 无阻力')), w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          if (scene === 'wheel') {
            u = (1 + Math.cos(theta)) / 2;
            down = Math.sin(theta) > 0;
            var cx = w * 0.5, yBottom = 202, A = 78;
            var cy = yBottom - A * e * u;
            ln(g, cx - 54, 64, cx + 54, 64, '#64748b', 4);
            for (var k = -48; k <= 48; k += 12) ln(g, cx + k, 60, cx + k - 7, 52, '#cbd5e1', 1.5);
            ln(g, cx - 12, 64, cx - 8, cy, '#475569', 1.8);
            ln(g, cx + 12, 64, cx + 8, cy, '#475569', 1.8);
            circ(g, cx, cy, 24, '#e2e8f0', '#64748b', 2.5);
            circ(g, cx, cy, 18, null, '#94a3b8', 1.5);
            var rot = -(yBottom - cy) / 24;
            g.save();
            g.translate(cx, cy);
            g.rotate(rot);
            for (var a = 0; a < 3; a++) {
              var aa = a * Math.PI / 3;
              ln(g, -Math.cos(aa) * 17, -Math.sin(aa) * 17, Math.cos(aa) * 17, Math.sin(aa) * 17, '#64748b', 2);
            }
            circ(g, 12, 0, 4, C.blue);
            g.restore();
            circ(g, cx, cy, 5, C.blue, '#1d4ed8', 1.5);
            ln(g, cx - 34, yBottom, cx + 34, yBottom, '#cbd5e1', 1.4, [4, 4]);
          } else if (scene === 'coaster') {
            var cx2 = w * 0.5, yC = 108, R = Math.min(100, w * 0.3), phiMax = 68 * Math.PI / 180;
            var beta = phiMax * Math.sqrt(e);
            var phi = beta * Math.cos(theta);
            u = beta > 0.001 ? clamp((1 - Math.cos(phi)) / (1 - Math.cos(beta)), 0, 1) : 0.5;
            down = Math.sin(theta) > 0;
            g.save();
            g.lineCap = 'round';
            g.strokeStyle = '#cbd5e1';
            g.lineWidth = 9;
            g.beginPath();
            g.arc(cx2, yC, R, Math.PI / 2 - phiMax, Math.PI / 2 + phiMax, false);
            g.stroke();
            g.strokeStyle = '#64748b';
            g.lineWidth = 2.2;
            g.beginPath();
            g.arc(cx2, yC, R, Math.PI / 2 - phiMax, Math.PI / 2 + phiMax, false);
            g.stroke();
            for (var q = -phiMax; q <= phiMax + 0.001; q += 0.2) {
              ln(g, cx2 + Math.sin(q) * (R - 6), yC + Math.cos(q) * (R - 6), cx2 + Math.sin(q) * (R - 12), yC + Math.cos(q) * (R - 12), 'rgba(100,116,139,0.5)', 1.6);
            }
            g.restore();
            var carX = cx2 + R * Math.sin(phi), carY = yC + R * Math.cos(phi);
            g.save();
            g.translate(carX, carY - 9);
            g.rotate(-phi);
            rr(g, -15, -10, 30, 15, 5, '#2563eb', '#1d4ed8', 2);
            rr(g, -8, -17, 16, 8, 3, '#60a5fa', '#1d4ed8', 1.5);
            circ(g, -9, 6, 4, '#0f172a');
            circ(g, 9, 6, 4, '#0f172a');
            g.restore();
            halo(g, '高处：势能大', cx2 - R * Math.sin(phiMax) - 2, yC + R * Math.cos(phiMax) + 22, 11, C.muted, 'center');
            halo(g, '低处：动能大', cx2, yC + R + 22, 11, C.muted, 'center');
          } else {
            u = (1 + Math.cos(theta)) / 2;
            down = Math.sin(theta) > 0;
            var cx3 = w * 0.5, cy3 = 118;
            var Rx = clamp(w * 0.3, 76, 116), Ry = 52;
            var ex = cx3 - 34;
            g.save();
            g.strokeStyle = '#93c5fd';
            g.lineWidth = 1.8;
            g.setLineDash([5, 5]);
            g.beginPath();
            g.ellipse(cx3, cy3, Rx, Ry, 0, 0, Math.PI * 2);
            g.stroke();
            g.restore();
            var eg = g.createRadialGradient(ex - 6, cy3 - 6, 3, ex, cy3, 28);
            eg.addColorStop(0, '#60a5fa');
            eg.addColorStop(1, '#1d4ed8');
            circ(g, ex, cy3, 24, eg, '#1e40af', 1.5);
            g.save();
            g.fillStyle = 'rgba(34,197,94,0.85)';
            g.beginPath();
            g.ellipse(ex - 6, cy3 - 5, 9, 5, 0.5, 0, Math.PI * 2);
            g.fill();
            g.beginPath();
            g.ellipse(ex + 8, cy3 + 8, 7, 4, -0.4, 0, Math.PI * 2);
            g.fill();
            g.restore();
            halo(g, '地球', ex, cy3 + 36, 11, '#1e40af', 'center');
            var sx = cx3 + Rx * Math.cos(theta), sy = cy3 + Ry * Math.sin(theta);
            g.save();
            g.translate(sx, sy);
            rr(g, -9, -5, 18, 10, 3, '#e2e8f0', '#475569', 1.6);
            rr(g, -22, -5, 10, 10, 2, '#60a5fa', '#2563eb', 1.2);
            rr(g, 12, -5, 10, 10, 2, '#60a5fa', '#2563eb', 1.2);
            circ(g, 0, 0, 2.4, C.orange);
            g.restore();
            halo(g, '远地点', cx3 + Rx + 4, cy3 - 14, 11, C.orange, 'center');
            halo(g, '近地点', cx3 - Rx - 10, cy3 + 18, 11, C.blue, 'center');
          }
          live.e = e; live.u = u; live.down = down; live.scene = scene; live.theta = theta;
          var E = sc.E0 * e;
          var stCol = u > 0.93 ? '#c2410c' : (u < 0.07 ? '#1d4ed8' : '#475569');
          txt(g, stateText(scene, u, down), 14, 42, 13, stCol, 'left', '800');
          /* 能量条 */
          var barX = 34, barW = w - 68, barY = 246, barH = 20;
          rr(g, barX, barY, barW, barH, 10, '#e2e8f0');
          var tw = Math.max(2, barW * e);
          g.save();
          D.rr(g, barX, barY, tw, barH, 10);
          g.clip();
          var wBlue = tw * (1 - u);
          g.fillStyle = '#60a5fa';
          g.fillRect(barX, barY, wBlue, barH);
          g.fillStyle = '#fdba74';
          g.fillRect(barX + wBlue, barY, tw - wBlue, barH);
          g.restore();
          D.strokeRR(g, barX, barY, barW, barH, 10, 'rgba(148,163,184,0.55)', 1);
          txt(g, '动能 ' + (E * (1 - u)).toFixed(1) + ' J', barX, barY - 14, 11.5, '#1d4ed8', 'left', '800');
          txt(g, '势能 ' + (E * u).toFixed(1) + ' J', barX + barW, barY - 14, 11.5, '#c2410c', 'right', '800');
          txt(g, '机械能 E = ' + E.toFixed(1) + ' J', w / 2, 283, 12.5, C.green, 'center', '800');
          txt(g, scene === 'satellite' ? '太空中阻力很小，机械能近似守恒' : (damp ? '减少的机械能转化为内能，能量总量守恒' : '只有动能和势能相互转化，机械能守恒'), w / 2, 299, 11, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '场景', value: 'wheel', options: [{ label: '滚摆', value: 'wheel' }, { label: '过山车', value: 'coaster' }, { label: '卫星', value: 'satellite' }] },
        { type: 'buttons', id: 'resist', label: '阻力', value: 'off', options: [{ label: '无阻力（理想）', value: 'off' }, { label: '有阻力（实际）', value: 'on' }] }
      ],
      actions: [{ id: 'replay', label: '重新开始', primary: true, run: function (api) { replay(); api.refresh(); } }],
      readouts: [
        { label: '动能 Ek', value: function (s, m) { return m.Ek.toFixed(1); }, unit: 'J' },
        { label: '势能 Ep', value: function (s, m) { return m.Ep.toFixed(1); }, unit: 'J' },
        { label: '机械能 E', value: function (s, m) { return m.E.toFixed(1); }, unit: 'J' },
        { label: '当前状态', value: function (s, m) { return m.state; } }
      ],
      compute: calc,
      onState: function (api) {
        var s = api.state;
        var scene = s.scene || 'wheel';
        if (scene !== onState.lastScene || s.resist !== onState.lastResist) {
          onState.lastScene = scene;
          onState.lastResist = s.resist;
          replay();
        }
        var damp = s.resist === 'on' && scene !== 'satellite';
        var extra = '';
        if (damp) extra = '<br><strong>有阻力</strong>时，一部分机械能转化为内能，机械能总量减少，但能量的总量守恒。';
        else if (scene !== 'satellite') extra = '<br>不计阻力时，动能和势能相互转化，机械能总量保持不变（机械能守恒）。';
        var n = api.root.querySelector('.xkit-note');
        if (n) n.innerHTML = NOTES[scene] + extra;
      },
      note: NOTES.wheel
    });
  };
  /* 小滑轮 */
  function pulley(g, x, y, r) {
    circ(g, x, y, r, '#e2e8f0', '#475569', 2.4);
    circ(g, x, y, r - 3.5, null, '#94a3b8', 1.4);
    circ(g, x, y, 3.2, '#475569');
  }

  /* ============================================================
     ph12-l1 杠杆：平衡条件与力臂
     ============================================================ */
  DEMOS['ph12-l1'] = function (container, ctx) {
    var DIRS = { v: { deg: 90, name: '竖直向下' }, s60: { deg: 60, name: '斜向下 60°' }, s30: { deg: 30, name: '斜向下 30°' } };
    var lastT = 0, tiltCur = 0;
    function calc(s) {
      var F1 = Number(s.F1), L1 = Number(s.L1), F2 = Number(s.F2), L2 = Number(s.L2);
      var dir = DIRS[s.dir] || DIRS.v;
      var rad = dir.deg * Math.PI / 180;
      var L1e = L1 * Math.sin(rad);
      var tau1 = F1 * L1e, tau2 = F2 * L2;
      var net = tau1 - tau2;
      var balanced = Math.abs(net) < 0.006;
      return {
        F1: F1, L1: L1, F2: F2, L2: L2, dir: s.dir, deg: dir.deg, dirName: dir.name,
        L1e: L1e, tau1: tau1, tau2: tau2, net: net, balanced: balanced,
        state: balanced ? '平衡' : (net > 0 ? '右端下沉' : '左端下沉'),
        need: tau2 / Math.max(0.0001, L1e)
      };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '调节杠杆两侧的力和力臂，观察杠杆是否平衡；改变拉力方向，观察力臂变短',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = Math.min(0.05, Math.max(0, t - lastT));
          lastT = t;
          var target = m.balanced ? 0 : clamp(m.net * 32, -9, 9);
          tiltCur += (target - tiltCur) * Math.min(1, dt * 7);
          var ang = tiltCur * Math.PI / 180;
          bg(g, w, h);
          txt(g, '杠杆的平衡条件', 14, 20, 14, C.ink, 'left', '800');
          tag(g, m.dirName, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          var stCol = m.balanced ? C.green : (m.net > 0 ? C.orange : C.blue);
          txt(g, m.state, 14, 44, 14, stCol, 'left', '800');
          var px = w / 2, py = 152;
          var sc = clamp((w / 2 - 26) / 0.42, 240, 460);
          var half = 0.43 * sc;
          /* 支架 */
          g.beginPath();
          g.moveTo(px - 16, py + 16);
          g.lineTo(px, py + 2);
          g.lineTo(px + 16, py + 16);
          g.closePath();
          g.fillStyle = '#e2e8f0';
          g.fill();
          g.strokeStyle = '#64748b';
          g.lineWidth = 2;
          g.stroke();
          ln(g, px - 36, py + 17, px + 36, py + 17, '#94a3b8', 3);
          halo(g, 'O', px + 9, py + 27, 11, '#475569', 'left');
          g.save();
          g.translate(px, py);
          g.rotate(ang);
          /* 杠杆 */
          rr(g, -half, -5, half * 2, 10, 5, '#e2c08d', '#92400e', 2);
          for (var d = 0.1; d <= 0.4001; d += 0.1) {
            ln(g, d * sc, -5, d * sc, -9, '#92400e', 1.2);
            ln(g, -d * sc, 5, -d * sc, 9, '#92400e', 1.2);
          }
          var rx = m.L1 * sc, lx = -m.L2 * sc;
          var rad = m.deg * Math.PI / 180;
          var dv = { x: Math.cos(rad), y: Math.sin(rad) };
          var FL1 = 16 + m.F1 * 9, FL2 = 16 + m.F2 * 9;
          /* 左侧阻力 F2 竖直向下 */
          arr(g, lx, 0, lx, FL2, C.orange, 2.8);
          halo(g, 'F₂', lx - 13, FL2 * 0.55, 12, C.orange, 'right');
          /* 右侧拉力 F1 */
          arr(g, rx, 0, rx + dv.x * FL1, dv.y * FL1, C.blue, 2.8);
          if (m.deg === 90) {
            halo(g, 'F₁', rx + 14, FL1 * 0.55, 12, C.blue, 'left');
            dimLine(g, 0, -14, lx, -14, '#0891b2', '', 0, 0);
            halo(g, 'L₂', lx / 2, -28, 12, '#0f766e', 'center');
            dimLine(g, 0, -14, rx, -14, '#0891b2', '', 0, 0);
            halo(g, 'L₁', rx / 2, -28, 12, '#0f766e', 'center');
          } else {
            halo(g, 'F₁', rx + dv.x * FL1 * 0.65 + dv.y * 15, dv.y * FL1 * 0.65 - dv.x * 15, 12, C.blue, 'center');
            dimLine(g, 0, -14, lx, -14, '#0891b2', '', 0, 0);
            halo(g, 'L₂', lx / 2, -28, 12, '#0f766e', 'center');
            /* 有效动力臂：支点到拉力作用线的垂线 */
            var foot = { x: rx * dv.y * dv.y, y: -rx * dv.x * dv.y };
            ln(g, rx, 0, foot.x, foot.y, '#94a3b8', 1.4, [4, 4]);
            dimLine(g, 0, 0, foot.x, foot.y, '#0891b2', '', 0, 0);
            var ux = -foot.x, uy = -foot.y, ul = Math.hypot(ux, uy) || 1;
            ux /= ul;
            uy /= ul;
            var qx = foot.x + ux * 8, qy = foot.y + uy * 8;
            ln(g, qx, qy, qx + dv.x * 8, qy + dv.y * 8, '#64748b', 1.3);
            ln(g, qx + dv.x * 8, qy + dv.y * 8, foot.x + dv.x * 8, foot.y + dv.y * 8, '#64748b', 1.3);
            halo(g, 'L₁', foot.x / 2 + 10, foot.y / 2 - 15, 12, '#0f766e', 'center');
          }
          circ(g, rx, 0, 4.5, '#ffffff', '#1d4ed8', 2);
          circ(g, lx, 0, 4.5, '#ffffff', '#b45309', 2);
          g.restore();
          txt(g, 'F₁L₁ = F₂L₂ 时杠杆平衡；斜拉时力臂变短', w / 2, 286, 11.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'F1', label: '右侧拉力 F₁', min: 0.5, max: 4, step: 0.1, value: 2.0, unit: ' N' },
        { type: 'range', id: 'L1', label: '动力作用点到支点的距离 L₁', min: 0.1, max: 0.4, step: 0.05, value: 0.3, unit: ' m' },
        { type: 'range', id: 'F2', label: '左侧阻力 F₂', min: 0.5, max: 4, step: 0.1, value: 3.0, unit: ' N' },
        { type: 'range', id: 'L2', label: '阻力作用点到支点的距离 L₂', min: 0.1, max: 0.4, step: 0.05, value: 0.2, unit: ' m' },
        { type: 'buttons', id: 'dir', label: '右侧拉力的方向', value: 'v', options: [{ label: '竖直向下', value: 'v' }, { label: '斜向下 60°', value: 's60' }, { label: '斜向下 30°', value: 's30' }] }
      ],
      actions: [{ id: 'balance', label: '回到平衡状态', primary: true, run: function (api) { api.setMany({ F1: 2.0, L1: 0.3, F2: 3.0, L2: 0.2, dir: 'v' }); api.refresh(); } }],
      readouts: [
        { label: '左侧 F₂L₂', value: function (s, m) { return m.tau2.toFixed(2); }, unit: 'N·m' },
        { label: '右侧 F₁L₁', value: function (s, m) { return m.tau1.toFixed(2); }, unit: 'N·m' },
        { label: '有效动力臂 L₁', value: function (s, m) { return m.L1e.toFixed(2); }, unit: 'm' },
        { label: '保持平衡需要的 F₁', value: function (s, m) { return m.need.toFixed(2); }, unit: 'N' },
        { label: '杠杆状态', value: function (s, m) { return m.state; } }
      ],
      compute: calc,
      note: '杠杆平衡条件：<strong>F₁L₁ = F₂L₂</strong>。力臂是支点到力的作用线的距离，不是支点到作用点的距离。右侧拉力竖直向下时，动力臂等于 L₁；拉力斜向下时，力臂变短（L₁′ = L₁ × sin θ），要维持平衡就需要更大的拉力。左侧阻力竖直向下，阻力臂就是 L₂。'
    });
  };

  /* ============================================================
     ph12-l2 跨学科实践：制作简易杆秤
     ============================================================ */
  DEMOS['ph12-l2'] = function (container, ctx) {
    var L = 10, X0 = 4, MT = 100;
    var lastT = 0, tiltCur = 0;
    function calc(s) {
      var m = clamp(Number(s.m), 0, 360), x = clamp(Number(s.x), 4, 40);
      var left = m * L, right = MT * (x - X0);
      var diff = right - left;
      var balanced = Math.abs(diff) < 1;
      return {
        m: m, x: x, left: left, right: right, diff: diff, balanced: balanced,
        read: MT * (x - X0) / L,
        state: balanced ? '平衡' : (diff > 0 ? '右端下沉' : '左端下沉'),
        needX: X0 + m * L / MT
      };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '在秤盘里放上物体，移动秤砣，直到秤杆水平平衡，观察刻度和质量的关系',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var dt = Math.min(0.05, Math.max(0, t - lastT));
          lastT = t;
          var target = m.balanced ? 0 : clamp(m.diff * 0.025, -6.5, 6.5);
          tiltCur += (target - tiltCur) * Math.min(1, dt * 7);
          var ang = tiltCur * Math.PI / 180;
          bg(g, w, h);
          txt(g, '杆秤', 14, 20, 14, C.ink, 'left', '800');
          tag(g, '秤砣 100 g · 秤盘到提纽 10 cm', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          var stCol = m.balanced ? C.green : (m.diff > 0 ? C.orange : C.blue);
          txt(g, m.balanced ? '平衡 · 读数 ' + m.read.toFixed(1) + ' g' : m.state + '（' + (m.diff > 0 ? '读数偏大' : '读数偏小') + '）', 14, 44, 13.5, stCol, 'left', '800');
          var sc = clamp(w / 62, 4.4, 8.2);
          var total = 52 * sc;
          var leftEnd = (w - total) / 2;
          var px = leftEnd + 10 * sc;
          var py = 148;
          /* 提纽与支架 */
          ln(g, px, 64, px, py, '#64748b', 2);
          ln(g, px - 26, 64, px + 26, 64, '#64748b', 3.5);
          for (var k = -22; k <= 22; k += 9) ln(g, px + k, 60, px + k - 5, 52, '#cbd5e1', 1.4);
          halo(g, '提纽', px - 10, 104, 11, '#475569', 'right');
          /* 秤盘（悬挂，保持竖直） */
          var lp = rot2(-L * sc, 0, ang);
          var panX = px + lp.x + Math.sin(t * 1.7) * 1.5;
          var panY = py + lp.y;
          ln(g, panX - 9, panY + 2, panX - 12, panY + 52, '#64748b', 1.4);
          ln(g, panX + 9, panY + 2, panX + 12, panY + 52, '#64748b', 1.4);
          g.beginPath();
          g.moveTo(panX - 24, panY + 52);
          g.quadraticCurveTo(panX - 22, panY + 70, panX, panY + 70);
          g.quadraticCurveTo(panX + 22, panY + 70, panX + 24, panY + 52);
          g.closePath();
          g.fillStyle = '#e2e8f0';
          g.fill();
          g.strokeStyle = '#64748b';
          g.lineWidth = 2;
          g.stroke();
          if (m.m > 0) {
            var ow = 22 + (m.m / 360) * 16, oh = 10 + (m.m / 360) * 12;
            rr(g, panX - ow / 2, panY + 52 - oh, ow, oh, 5, '#f59e0b', '#b45309', 1.8);
            txt(g, '物', panX, panY + 52 - oh / 2, 10, '#78350f', 'center', '800');
            halo(g, '物体 ' + m.m.toFixed(0) + ' g', panX + 30, panY + 62, 11, '#92400e', 'left');
          } else {
            halo(g, '空盘', panX + 30, panY + 62, 11, C.muted, 'left');
          }
          /* 秤杆与刻度 */
          g.save();
          g.translate(px, py);
          g.rotate(ang);
          rr(g, -(L * sc + 8), -5, 52 * sc + 14, 10, 5, '#e2c08d', '#92400e', 2);
          for (var mg = 0; mg <= 360; mg += 20) {
            var xcm = X0 + mg * L / MT;
            var lx2 = xcm * sc;
            var lab = mg % 60 === 0;
            ln(g, lx2, -5, lx2, lab ? -12 : -9, lab ? '#78350f' : '#a16207', lab ? 1.8 : 1.2);
            if (lab) halo(g, String(mg), lx2, -21, 9.5, '#78350f', 'center');
          }
          /* 秤砣所在位置的红色标记 */
          g.beginPath();
          g.moveTo(m.x * sc, -6);
          g.lineTo(m.x * sc - 5, -14);
          g.lineTo(m.x * sc + 5, -14);
          g.closePath();
          g.fillStyle = C.red;
          g.fill();
          circ(g, 0, 0, 5, '#ffffff', '#334155', 2.2);
          g.restore();
          /* 秤砣 */
          var wp = rot2(m.x * sc, 0, ang);
          var wx = px + wp.x + Math.sin(t * 2.1) * 0.9, wy = py + wp.y;
          ln(g, wx, wy, wx, wy + 16, '#475569', 1.6);
          rr(g, wx - 9, wy + 16, 18, 26, 5, '#475569', '#1e293b', 1.8);
          rr(g, wx - 9, wy + 20, 18, 4, 2, 'rgba(255,255,255,0.22)');
          halo(g, '秤砣', wx + 14, wy + 30, 11, '#334155', 'left');
          txt(g, 'm物 L = m砣 (x − x₀)：m物 与 (x − x₀) 成正比，刻度均匀', w / 2, 288, 11, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'm', label: '秤盘里物体的质量 m物', min: 0, max: 360, step: 10, value: 100, unit: ' g' },
        { type: 'range', id: 'x', label: '秤砣到提纽的距离 x', min: 4, max: 40, step: 0.5, value: 20, unit: ' cm' }
      ],
      actions: [
        { id: 'auto', label: '让秤砣移到平衡位置', primary: true, run: function (api) { var mm = Number(api.get('m')); api.set('x', Math.round((X0 + mm * L / MT) * 2) / 2); api.refresh(); } },
        { id: 'zero', label: '把秤砣移回零刻度', run: function (api) { api.set('x', 4); api.refresh(); } }
      ],
      readouts: [
        { label: '物体质量 m物', value: function (s, m) { return m.m.toFixed(0); }, unit: 'g' },
        { label: '秤砣位置 x', value: function (s, m) { return m.x.toFixed(1); }, unit: 'cm' },
        { label: '刻度读数', value: function (s, m) { return m.read.toFixed(1); }, unit: 'g' },
        { label: '左端 m物L', value: function (s, m) { return m.left.toFixed(0); }, unit: 'g·cm' },
        { label: '右端 m砣(x − x₀)', value: function (s, m) { return m.right.toFixed(0); }, unit: 'g·cm' },
        { label: '杠杆状态', value: function (s, m) { return m.state; } }
      ],
      compute: calc,
      note: '杆秤是杠杆：提纽处是支点。空盘平衡时秤砣所在位置就是<strong>零刻度 x₀ = 4 cm</strong>，它抵消了秤盘和秤杆自重的影响。称量时 m物 g L = m砣 g (x − x₀)，所以<strong>读数 = m砣(x − x₀) / L</strong>，m物 与 (x − x₀) 成正比，刻度均匀。这里 L = 10 cm、秤砣质量 100 g。'
    });
  };

  /* ============================================================
     ph12-l3 滑轮：定滑轮、动滑轮、滑轮组
     ============================================================ */
  DEMOS['ph12-l3'] = function (container, ctx) {
    var GM = 2;
    var TYPES = {
      fixed: { name: '定滑轮', n: 1, dir: '向下', F: function (G) { return G; } },
      moving: { name: '动滑轮', n: 2, dir: '向上', F: function (G) { return (G + GM) / 2; } },
      block: { name: '滑轮组', n: 2, dir: '向下', F: function (G) { return (G + GM) / 2; } }
    };
    function calc(s) {
      var G = Number(s.G), hh = Number(s.h);
      var tp = TYPES[s.type] || TYPES.fixed;
      var n = tp.n;
      return { G: G, h: hh, type: s.type, name: tp.name, n: n, F: tp.F(G), s: n * hh, dir: tp.dir };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '切换定滑轮、动滑轮和滑轮组，比较弹簧测力计示数、绳子段数和移动距离',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          var type = m.type;
          var topY = 64, r = 13, cx = w * 0.52;
          var p = (t % 4.6) / 4.6;
          var lf;
          if (p < 0.42) lf = ease(p / 0.42);
          else if (p < 0.62) lf = 1;
          else if (p < 0.9) lf = 1 - ease((p - 0.62) / 0.28);
          else lf = 0;
          var hPx = 14 + m.h * 50;
          var lift = lf * hPx;
          var objW = 42, objH = 38, y0 = 248;
          var objCx = (type === 'fixed') ? cx - r : cx;
          var objCy = y0 - lift;
          var freeX, freeY, freeY0;
          txt(g, '滑轮：省力情况比一比', 14, 20, 14, C.ink, 'left', '800');
          tag(g, m.name, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          txt(g, 'F = (G + G动)/n，s = n h（不计绳重和摩擦）', 14, 42, 11, C.sub, 'left', '600');
          /* 支架 */
          ln(g, w * 0.16, topY, w * 0.84, topY, '#64748b', 4);
          for (var k = w * 0.18; k < w * 0.84; k += 14) ln(g, k, topY - 4, k - 6, topY - 12, '#cbd5e1', 1.5);
          /* 先画滑轮，再把绳子画在轮缘上 */
          if (type === 'fixed') {
            freeX = cx + r; freeY0 = 156; freeY = freeY0 + lift;
            ln(g, cx, topY, cx, 99 - r, '#64748b', 2);
            pulley(g, cx, 99, r);
            ln(g, cx - r, objCy - objH / 2, cx - r, 99, '#475569', 2);
            g.beginPath();
            g.arc(cx, 99, r, Math.PI, Math.PI * 2, false);
            g.strokeStyle = '#475569';
            g.lineWidth = 2;
            g.stroke();
            ln(g, cx + r, 99, freeX, freeY - 14, '#475569', 2);
          } else if (type === 'moving') {
            var yM = 190 - lift;
            freeX = cx + r; freeY0 = 178; freeY = freeY0 - 2 * lift;
            circ(g, cx - r, topY + 4, 3.5, '#475569');
            pulley(g, cx, yM, r);
            ln(g, cx - r, topY + 4, cx - r, yM, '#475569', 2);
            g.beginPath();
            g.arc(cx, yM, r, Math.PI, 0, true);
            g.strokeStyle = '#475569';
            g.lineWidth = 2;
            g.stroke();
            ln(g, cx + r, yM, freeX, freeY + 14, '#475569', 2);
            ln(g, cx, yM + r, cx, objCy - objH / 2, '#64748b', 1.8);
          } else {
            var yM2 = 190 - lift;
            var fx = cx - 2 * r;
            freeX = cx - 3 * r; freeY0 = 152; freeY = freeY0 + 2 * lift;
            ln(g, fx, topY, fx, 99 - r, '#64748b', 2);
            pulley(g, fx, 99, r);
            pulley(g, cx, yM2, r);
            circ(g, cx + r, topY + 4, 3.5, '#475569');
            ln(g, cx + r, topY + 4, cx + r, yM2, '#475569', 2);
            g.beginPath();
            g.arc(cx, yM2, r, Math.PI, 0, true);
            g.strokeStyle = '#475569';
            g.lineWidth = 2;
            g.stroke();
            ln(g, cx - r, yM2, cx - r, 99, '#475569', 2);
            g.beginPath();
            g.arc(fx, 99, r, 0, -Math.PI, true);
            g.strokeStyle = '#475569';
            g.lineWidth = 2;
            g.stroke();
            ln(g, fx - r, 99, freeX, freeY - 14, '#475569', 2);
            ln(g, cx, yM2 + r, cx, objCy - objH / 2, '#64748b', 1.8);
          }
          /* 物体 */
          rr(g, objCx - objW / 2, objCy - objH / 2, objW, objH, 7, '#fbbf24', '#b45309', 2);
          txt(g, '重物', objCx, objCy, 11.5, '#78350f', 'center', '800');
          arr(g, objCx, objCy + objH / 2, objCx, objCy + objH / 2 + 8 + m.G * 1.1, C.orange, 2.4);
          halo(g, 'G = ' + m.G.toFixed(0) + ' N', objCx + 9, objCy + objH / 2 + 10 + m.G * 0.55, 11, C.orange, 'left');
          /* 弹簧测力计 */
          var sy = freeY;
          var ringY = type === 'moving' ? sy - 18 : sy - 16;
          ln(g, freeX, type === 'moving' ? sy - 28 : sy - 28, freeX, ringY, '#475569', 1.6);
          rr(g, freeX - 9, sy - 14, 18, 28, 5, '#ffffff', '#475569', 1.8);
          for (var j = 0; j < 4; j++) ln(g, freeX - 5, sy - 8 + j * 4.5, freeX + 5, sy - 8 + j * 4.5, '#cbd5e1', 1);
          circ(g, freeX, sy + 14, 3, null, '#475569', 1.6);
          if (type === 'moving') arr(g, freeX, sy - 22, freeX, sy - 44, C.orange, 2.8);
          else arr(g, freeX, sy + 20, freeX, sy + 42, C.orange, 2.8);
          halo(g, 'F', freeX + (type === 'block' ? -10 : 10), type === 'moving' ? sy - 36 : sy + 34, 12, C.orange, type === 'block' ? 'right' : 'left');
          /* 高度 h 与绳端距离 s */
          var hx = objCx - 34;
          dimLine(g, hx, y0 - objH / 2, hx, objCy - objH / 2, '#0891b2', '', 0, 0);
          halo(g, 'h', hx - 9, (y0 + objCy) / 2 - objH / 2, 12, '#0891b2', 'right');
          var sx2 = type === 'block' ? freeX - 30 : freeX + 32;
          ln(g, sx2 - 7, freeY0, sx2 + 7, freeY0, '#cbd5e1', 1.2, [3, 3]);
          ln(g, sx2 - 7, freeY, sx2 + 7, freeY, '#cbd5e1', 1.2, [3, 3]);
          dimLine(g, sx2, freeY0, sx2, freeY, '#2563eb', '', 0, 0);
          halo(g, 's', sx2 + (type === 'block' ? -10 : 10), (freeY0 + freeY) / 2, 12, C.blue, type === 'block' ? 'right' : 'left');
          txt(g, '拉力方向：' + m.dir + '　弹簧测力计示数 F = ' + m.F.toFixed(1) + ' N', w / 2, 326, 11.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'type', label: '滑轮', value: 'fixed', options: [{ label: '定滑轮', value: 'fixed' }, { label: '动滑轮', value: 'moving' }, { label: '滑轮组', value: 'block' }] },
        { type: 'range', id: 'G', label: '物重 G', min: 6, max: 20, step: 2, value: 10, unit: ' N' },
        { type: 'range', id: 'h', label: '物体升高的高度 h', min: 0.2, max: 0.6, step: 0.1, value: 0.5, unit: ' m' }
      ],
      readouts: [
        { label: '弹簧测力计示数 F', value: function (s, m) { return m.F.toFixed(1); }, unit: 'N' },
        { label: '承担物重的绳子段数 n', value: function (s, m) { return String(m.n); } },
        { label: '物体升高的高度 h', value: function (s, m) { return m.h.toFixed(1); }, unit: 'm' },
        { label: '绳端移动的距离 s = nh', value: function (s, m) { return m.s.toFixed(1); }, unit: 'm' },
        { label: '拉力方向', value: function (s, m) { return m.dir; } }
      ],
      compute: calc,
      note: '不计动滑轮重、绳重和摩擦时：定滑轮 <strong>F = G</strong>，不省力但能改变力的方向，s = h；动滑轮 <strong>F = (G + G动)/2</strong>，省一半力但费一倍距离，不能改变力的方向，s = 2h；滑轮组 <strong>F = (G + G动)/n</strong>，s = nh，既能省力又能改变方向。图中 G动 = 2 N，不计绳重和摩擦。'
    });
  };

  /* ============================================================
     ph12-l4 机械效率：物重、动滑轮重、摩擦
     ============================================================ */
  DEMOS['ph12-l4'] = function (container, ctx) {
    var N = 2, H = 2;
    function calc(s) {
      var G = Number(s.G), Gm = Number(s.Gm), f = Number(s.f);
      var F = (G + Gm + f) / N;
      var Wuse = G * H, Wtot = F * (N * H);
      return { G: G, Gm: Gm, f: f, F: F, Wuse: Wuse, Wtot: Wtot, Wextra: Wtot - Wuse, eta: Wuse / Wtot * 100, h: H, n: N };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 330, ariaLabel: '改变物重、动滑轮重和摩擦，观察有用功、额外功、总功和机械效率的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '机械效率', 14, 20, 14, C.ink, 'left', '800');
          tag(g, 'n = 2 · h = 2 m', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          txt(g, 'η = W有 / W总 × 100%', 14, 42, 11.5, C.sub, 'left', '700');
          var topY = 58, r = 13, cx = w * 0.52, fx = cx - 2 * r;
          var p = (t % 4.6) / 4.6;
          var lf;
          if (p < 0.42) lf = ease(p / 0.42);
          else if (p < 0.6) lf = 1;
          else if (p < 0.86) lf = 1 - ease((p - 0.6) / 0.26);
          else lf = 0;
          var lift = lf * 46;
          var yM = 160 - lift;
          var freeX = cx - 3 * r, freeY = 122 + 2 * lift;
          var objW = 42, objH = 38, objCy = 200 - lift;
          ln(g, w * 0.18, topY, w * 0.82, topY, '#64748b', 4);
          for (var k = w * 0.2; k < w * 0.82; k += 14) ln(g, k, topY - 4, k - 6, topY - 12, '#cbd5e1', 1.5);
          ln(g, fx, topY, fx, 88 - r, '#64748b', 2);
          pulley(g, fx, 88, r);
          pulley(g, cx, yM, r);
          circ(g, cx + r, topY + 4, 3.5, '#475569');
          ln(g, cx + r, topY + 4, cx + r, yM, '#475569', 2);
          g.beginPath();
          g.arc(cx, yM, r, Math.PI, 0, true);
          g.strokeStyle = '#475569';
          g.lineWidth = 2;
          g.stroke();
          ln(g, cx - r, yM, cx - r, 88, '#475569', 2);
          g.beginPath();
          g.arc(fx, 88, r, 0, -Math.PI, true);
          g.strokeStyle = '#475569';
          g.lineWidth = 2;
          g.stroke();
          ln(g, fx - r, 88, freeX, freeY - 14, '#475569', 2);
          ln(g, cx, yM + r, cx, objCy - objH / 2, '#64748b', 1.8);
          /* 物体 */
          rr(g, cx - objW / 2, objCy - objH / 2, objW, objH, 7, '#fbbf24', '#b45309', 2);
          txt(g, '重物', cx, objCy, 11.5, '#78350f', 'center', '800');
          arr(g, cx, objCy + objH / 2, cx, objCy + objH / 2 + 8 + m.G * 0.085, C.orange, 2.4);
          halo(g, 'G = ' + m.G.toFixed(0) + ' N', cx + 9, objCy + objH / 2 + 10 + m.G * 0.042, 11, C.orange, 'left');
          /* 弹簧测力计 */
          ln(g, freeX, freeY - 28, freeX, freeY - 16, '#475569', 1.6);
          rr(g, freeX - 9, freeY - 14, 18, 28, 5, '#ffffff', '#475569', 1.8);
          for (var j = 0; j < 4; j++) ln(g, freeX - 5, freeY - 8 + j * 4.5, freeX + 5, freeY - 8 + j * 4.5, '#cbd5e1', 1);
          circ(g, freeX, freeY + 14, 3, null, '#475569', 1.6);
          arr(g, freeX, freeY + 20, freeX, freeY + 42, C.orange, 2.8);
          halo(g, 'F', freeX - 10, freeY + 34, 12, C.orange, 'right');
          halo(g, 'F = ' + m.F.toFixed(1) + ' N', freeX - 20, freeY, 11.5, C.ink, 'right');
          /* 能量条 */
          var barX = 30, barW = w - 60, barY = 262, barH = 22;
          var wGreen = barW * (m.Wuse / m.Wtot);
          rr(g, barX, barY, barW, barH, 11, '#e2e8f0');
          g.save();
          D.rr(g, barX, barY, barW, barH, 11);
          g.clip();
          g.fillStyle = '#34d399';
          g.fillRect(barX, barY, wGreen, barH);
          g.fillStyle = '#fdba74';
          g.fillRect(barX + wGreen, barY, barW - wGreen, barH);
          g.restore();
          D.strokeRR(g, barX, barY, barW, barH, 11, 'rgba(148,163,184,0.5)', 1);
          txt(g, '有用功 ' + m.Wuse.toFixed(0) + ' J', barX, barY - 15, 11.5, '#047857', 'left', '800');
          txt(g, '额外功 ' + m.Wextra.toFixed(0) + ' J', barX + barW, barY - 15, 11.5, '#c2410c', 'right', '800');
          txt(g, 'W总 = ' + m.Wtot.toFixed(0) + ' J　　η = ' + m.eta.toFixed(1) + '%', w / 2, 302, 13, C.ink, 'center', '800');
          txt(g, '物重越大、动滑轮越轻、摩擦越小，机械效率越高', w / 2, 319, 11, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'G', label: '物重 G', min: 100, max: 500, step: 50, value: 300, unit: ' N' },
        { type: 'range', id: 'Gm', label: '动滑轮重 G动', min: 10, max: 60, step: 5, value: 20, unit: ' N' },
        { type: 'range', id: 'f', label: '摩擦与绳重（等效）', min: 0, max: 40, step: 5, value: 10, unit: ' N' }
      ],
      readouts: [
        { label: '拉力 F', value: function (s, m) { return m.F.toFixed(1); }, unit: 'N' },
        { label: '有用功 W有 = Gh', value: function (s, m) { return m.Wuse.toFixed(0); }, unit: 'J' },
        { label: '总功 W总 = Fs', value: function (s, m) { return m.Wtot.toFixed(0); }, unit: 'J' },
        { label: '额外功 W额 = W总 − W有', value: function (s, m) { return m.Wextra.toFixed(0); }, unit: 'J' },
        { label: '机械效率 η', value: function (s, m) { return m.eta.toFixed(1); }, unit: '%' }
      ],
      compute: calc,
      note: 'W有 = Gh，W总 = Fs，W额 = W总 − W有，<strong>η = W有/W总 × 100%</strong>。图中 n = 2、h = 2 m、s = 4 m，F = (G + G动 + f)/2（f 是摩擦与绳重的等效作用）。同一滑轮组，<strong>提升的物体越重，机械效率越高</strong>；动滑轮越重、摩擦越大，额外功越多，机械效率越低。机械效率总小于 100%，与提升高度无关。'
    });
  };
})();
