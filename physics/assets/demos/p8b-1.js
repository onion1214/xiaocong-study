/* 物理八下 第7-9章 知识点动画（力 / 运动和力 / 压强）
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
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function wave(g, x1, x2, y, amp, t, color, width, phase) {
    g.save(); g.strokeStyle = color || C.blue; g.lineWidth = width || 2; g.beginPath();
    for (var x = x1; x <= x2; x += 4) {
      var yy = y + Math.sin((x - x1) * 0.07 + t * 2.4 + (phase || 0)) * amp;
      if (x === x1) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke(); g.restore();
  }

  /* ============================================================
     ph7-l1 力：力的作用效果与力的相互性
     ============================================================ */
  DEMOS['ph7-l1'] = function (container, ctx) {
    function calc(s) {
      var scene = s.scene || 'door';
      var F = Number(s.force) || 0;
      var dir = s.dir || 'right';
      var point = s.point || 'handle';
      var effect, from, to, tip;
      if (scene === 'door') {
        var lever = point === 'handle' ? 1 : 0.22;
        effect = F <= 0 ? '没有用力，门保持不动' : (lever > 0.5 ? '门被轻松推开' : '作用点靠近门轴，门几乎不动');
        from = '手'; to = '门'; tip = '力的作用点影响力的作用效果';
      } else if (scene === 'boat') {
        effect = F <= 0 ? '没有划水，船静止' : (dir === 'right' ? '船向右前进' : '船向左前进');
        from = '桨'; to = '水'; tip = '力的作用是相互的';
      } else {
        effect = F <= 0 ? '弹簧保持原长' : (dir === 'right' ? '弹簧被拉长，形状改变' : '弹簧被压缩，形状改变');
        from = '手'; to = '弹簧'; tip = '力可以改变物体的形状';
      }
      return { scene: scene, F: F, dir: dir, point: point, effect: effect, from: from, to: to, tip: tip };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '改变力的大小、方向和作用点，观察力的作用效果和物体间力的相互作用',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          var F = m.F, dirSign = m.dir === 'right' ? 1 : -1;
          bg(g, w, h);
          txt(g, '力的作用效果', 14, 20, 14, C.ink, 'left', '800');
          tag(g, m.scene === 'door' ? '推门（俯视）' : (m.scene === 'boat' ? '划船' : '拉弹簧'), w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          tag(g, m.tip, 14, 42, '#fef3c7', '#b45309', 11, 'left');
          if (m.scene === 'door') {
            var hingeX = clamp(w * 0.22, 58, 120), hingeY = 168, L = clamp(w * 0.42, 110, 190);
            var lever = m.point === 'handle' ? 0.9 : 0.18;
            var ang = (F / 20) * lever * 0.55 * dirSign;
            if (F > 0) ang += Math.sin(t * 2.2) * 0.012 * lever;
            ln(g, hingeX - 10, hingeY - 42, hingeX - 10, hingeY + 66, '#94a3b8', 3);
            txt(g, '门轴', hingeX - 14, hingeY + 80, 10.5, C.muted, 'center', '600');
            g.save(); g.translate(hingeX, hingeY); g.rotate(ang);
            rr(g, 0, -8, L, 16, 5, '#dbeafe', '#2563EB', 2);
            circ(g, L - 8, 0, 5, '#f59e0b', '#b45309', 1.5);
            g.restore();
            var px = hingeX + Math.cos(ang) * L * lever;
            var py = hingeY + Math.sin(ang) * L * lever;
            var aLen = 18 + F * 2.6;
            arr(g, px, py - 20, px + dirSign * aLen, py - 20, C.orange, 2.8);
            halo(g, 'F = ' + F.toFixed(0) + ' N', px + dirSign * aLen / 2, py - 36, 12, C.orange, 'center');
            txt(g, '作用点：' + (m.point === 'handle' ? '门把手附近' : '靠近门轴处'), 14, 270, 11.5, C.sub, 'left', '600');
            txt(g, '手推门，门也同时推手', 14, 288, 11, C.muted, 'left', '600');
          } else if (m.scene === 'boat') {
            var waterY = 214, boatX = w / 2 + Math.sin(t * 1.6) * (F / 20) * 16 * dirSign;
            g.fillStyle = 'rgba(56,189,248,0.20)'; g.fillRect(0, waterY, w, 60);
            wave(g, 8, w - 8, waterY, 2, t, '#0284c7', 2.2);
            var bw = 92, bh = 22;
            g.save(); g.translate(boatX, waterY - 6); g.rotate(Math.sin(t * 1.3) * 0.02);
            g.beginPath(); g.moveTo(-bw / 2, -bh); g.lineTo(bw / 2, -bh); g.lineTo(bw / 2 - 12, 0); g.lineTo(-bw / 2 + 12, 0); g.closePath();
            g.fillStyle = '#f59e0b'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 2; g.stroke();
            circ(g, -14, -bh - 12, 8, '#fde68a', '#b45309', 1.6);
            ln(g, 6, -bh - 4, 30 + dirSign * 6, 12, '#78350f', 3);
            g.restore();
            var px2 = boatX + 34 + dirSign * 6, py2 = waterY + 6;
            var aLen2 = 22 + F * 3.0;
            arr(g, px2, py2 + 10, px2 - dirSign * aLen2, py2 + 10, C.blue, 2.8);
            halo(g, '桨对水', px2 - dirSign * aLen2 / 2, py2 + 22, 11.5, C.blue, 'center');
            arr(g, px2, py2 + 32, px2 + dirSign * aLen2, py2 + 32, C.green, 2.8);
            halo(g, '水对桨', px2 + dirSign * aLen2 / 2, py2 + 44, 11.5, C.green, 'center');
            txt(g, '两个力分别作用在“水”和“桨”上', 14, 280, 11.5, C.sub, 'left', '600');
            txt(g, '施力物体同时也是受力物体', 14, 294, 11, C.muted, 'left', '600');
          } else {
            var baseX = clamp(w * 0.18, 50, 100), y0 = 162;
            var ext = dirSign * (F / 20) * 46;
            var freeX = baseX + 80 + ext;
            ln(g, baseX - 10, y0 - 42, baseX - 10, y0 + 42, '#94a3b8', 5);
            for (var i = 0; i < 9; i++) ln(g, baseX - 8, y0 - 36 + i * 9, baseX + 2, y0 - 36 + i * 9, '#94a3b8', 2);
            g.save(); g.strokeStyle = '#475569'; g.lineWidth = 2.4; g.beginPath();
            g.moveTo(baseX, y0);
            for (var k = 1; k <= 18; k++) {
              var xx = baseX + (k / 18) * (freeX - baseX);
              var yy = y0 + (k % 2 === 1 ? -11 : 11);
              g.lineTo(xx, yy);
            }
            g.lineTo(freeX, y0); g.stroke(); g.restore();
            var aLen3 = 16 + F * 2.4;
            arr(g, freeX + 6, y0, freeX + 6 + dirSign * aLen3, y0, C.orange, 2.8);
            halo(g, 'F = ' + F.toFixed(0) + ' N', freeX + 6 + dirSign * aLen3 / 2, y0 - 22, 12, C.orange, 'center');
            txt(g, '弹簧', baseX + 28, y0 + 34, 11, C.muted, 'left', '600');
            txt(g, dirSign > 0 ? '手向右拉弹簧，弹簧被拉长' : '手向左压弹簧，弹簧被压缩', 14, 270, 11.5, C.sub, 'left', '600');
            txt(g, '弹簧形状改变，撤去力后能恢复原状', 14, 288, 11, C.muted, 'left', '600');
          }
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '场景', value: 'door', options: [{ label: '推门', value: 'door' }, { label: '划船', value: 'boat' }, { label: '拉弹簧', value: 'spring' }] },
        { type: 'range', id: 'force', label: '力的大小', min: 0, max: 20, step: 1, value: 10, unit: ' N' },
        { type: 'buttons', id: 'dir', label: '方向', value: 'right', options: [{ label: '向右', value: 'right' }, { label: '向左', value: 'left' }] },
        { type: 'buttons', id: 'point', label: '作用点（推门时）', value: 'handle', options: [{ label: '门把手', value: 'handle' }, { label: '门轴旁', value: 'hinge' }] }
      ],
      readouts: [
        { label: '力的大小', value: function (s, m) { return m.F.toFixed(0); }, unit: 'N' },
        { label: '作用点（推门时）', value: function (s, m) { return m.point === 'handle' ? '门把手附近' : '靠近门轴处'; } },
        { label: '作用效果', value: function (s, m) { return m.effect; } },
        { label: '施力物体 → 受力物体', value: function (s, m) { return m.from + ' → ' + m.to; } }
      ],
      compute: calc,
      note: '力可以改变物体的形状，也可以改变物体的运动状态。力的三要素是大小、方向、作用点；物体间力的作用是相互的，施力物体同时也是受力物体。'
    });
  };

  /* ============================================================
     ph7-l2 弹力：弹簧测力计
     ============================================================ */
  DEMOS['ph7-l2'] = function (container, ctx) {
    var K = 0.8;
    function calc(s) {
      var F = clamp(Number(s.force) || 0, 0, 8);
      var range = Number(s.range) || 5;
      var div = range <= 5 ? 0.2 : 0.5;
      var over = F > range + 1e-9;
      var shown = Math.min(F, range);
      return { F: F, range: range, div: div, over: over, stretch: shown * K, reading: shown };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 312, ariaLabel: '拖动拉力滑块，观察弹簧伸长量和测力计指针读数，切换量程看分度值的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '弹簧测力计', 14, 20, 14, C.ink, 'left', '800');
          tag(g, '量程 0～' + m.range + ' N', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          tag(g, m.over ? '超过量程！弹簧可能损坏' : '伸长量 ' + m.stretch.toFixed(1) + ' cm', 14, 42, m.over ? '#fee2e2' : '#dcfce7', m.over ? '#b91c1c' : '#15803d', 11, 'left');
          txt(g, '在弹性限度内，伸长量与拉力成正比', 14, 64, 11, C.muted, 'left', '600');
          var cx = w * 0.42;
          var plateX = cx - 48, plateY = 82, plateW = 96, plateH = 160;
          circ(g, cx, plateY - 10, 5, null, '#64748b', 2.2);
          rr(g, plateX, plateY, plateW, plateH, 10, '#ffffff', '#94a3b8', 2.2);
          var topY = plateY + 18, botY = plateY + plateH - 18;
          for (var i = 0; i <= 10; i++) {
            var ty = topY + (i / 10) * (botY - topY);
            ln(g, plateX + 10, ty, plateX + (i % 5 === 0 ? 26 : 18), ty, '#94a3b8', 1.2);
            if (i % 5 === 0) txt(g, String(m.range * i / 10), plateX + 32, ty, 9, '#64748b', 'left', '600');
          }
          txt(g, 'N', plateX + 32, botY + 14, 9.5, C.muted, 'left', '700');
          var ptrY = topY + (m.reading / m.range) * (botY - topY);
          g.save(); g.strokeStyle = m.over ? C.red : '#475569'; g.lineWidth = 2.2; g.beginPath();
          g.moveTo(cx, plateY + 4);
          for (var k = 1; k <= 18; k++) {
            var yy = plateY + 4 + (ptrY - plateY - 4) * (k / 18);
            var xx = cx + (k % 2 === 1 ? -9 : 9);
            g.lineTo(xx, yy);
          }
          g.lineTo(cx, ptrY); g.stroke(); g.restore();
          g.beginPath(); g.moveTo(cx + 8, ptrY); g.lineTo(cx + 28, ptrY - 5); g.lineTo(cx + 28, ptrY + 5); g.closePath(); g.fillStyle = C.red; g.fill();
          txt(g, m.reading.toFixed(1) + ' N', cx + 34, ptrY, 12, m.over ? C.red : C.ink, 'left', '800');
          ln(g, cx, plateY + plateH, cx, plateY + plateH + 14, '#64748b', 2);
          var sw = Math.sin(t * 3) * 0.035 * (m.F > 0 ? 1 : 0);
          g.save(); g.translate(cx, plateY + plateH + 14); g.rotate(sw);
          ln(g, 0, 0, 0, 12, '#64748b', 2);
          rr(g, -22, 12, 44, 26, 8, '#fde68a', '#b45309', 2);
          txt(g, '重物', 0, 25, 11, '#92400e', 'center', '800');
          g.restore();
          txt(g, '拉力 F = ' + m.F.toFixed(1) + ' N', 14, 290, 11.5, C.sub, 'left', '700');
        }
      },
      controls: [
        { type: 'range', id: 'force', label: '拉力', min: 0, max: 8, step: 0.2, value: 2, unit: ' N' },
        { type: 'buttons', id: 'range', label: '量程', value: 5, options: [{ label: '0～5 N', value: 5 }, { label: '0～10 N', value: 10 }] }
      ],
      readouts: [
        { label: '拉力 F', value: function (s, m) { return m.F.toFixed(1); }, unit: 'N' },
        { label: '弹簧伸长量', value: function (s, m) { return m.stretch.toFixed(1); }, unit: 'cm' },
        { label: '量程', value: function (s, m) { return '0～' + m.range; }, unit: 'N' },
        { label: '分度值', value: function (s, m) { return m.div.toFixed(1); }, unit: 'N' },
        { label: '状态', value: function (s, m) { return m.over ? '超过量程，读数不可靠' : '在量程内，可以读数'; } }
      ],
      compute: calc,
      note: '在弹性限度内，弹簧的伸长量与所受拉力成正比；伸长量是比原长多出的长度，不是弹簧的总长度。使用前看清量程和分度值，被测力不能超过量程；倒挂使用要重新校零。'
    });
  };

  /* ============================================================
     ph7-l3 重力：G = mg
     ============================================================ */
  DEMOS['ph7-l3'] = function (container, ctx) {
    function calc(s) {
      var m = clamp(Number(s.mass) || 0.5, 0.5, 5);
      var where = s.where || 'earth';
      var g = where === 'moon' ? 1.6 : 9.8;
      var G = m * g;
      return { m: m, where: where, g: g, G: G, earthG: m * 9.8, ratio: where === 'moon' ? '约为地球的 1/6' : '相同' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '改变物体质量并切换地球和月球，观察重力随质量变化、随位置改变',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '重力与质量', 14, 20, 14, C.ink, 'left', '800');
          tag(g, m.where === 'moon' ? '月球' : '地球', w - 12, 20, m.where === 'moon' ? '#e2e8f0' : '#dcfce7', m.where === 'moon' ? '#334155' : '#15803d', 11, 'right');
          var groundY = 250;
          if (m.where === 'earth') {
            g.fillStyle = '#dcfce7'; g.fillRect(0, groundY, w, h - groundY);
            ln(g, 0, groundY, w, groundY, '#16a34a', 3);
            g.fillStyle = 'rgba(34,197,94,0.16)'; g.beginPath(); g.arc(w * 0.2, groundY + 12, 72, Math.PI, 0); g.fill();
          } else {
            g.fillStyle = '#e2e8f0'; g.fillRect(0, groundY, w, h - groundY);
            ln(g, 0, groundY, w, groundY, '#64748b', 3);
            circ(g, w * 0.18, groundY + 24, 16, 'rgba(100,116,139,0.25)');
            circ(g, w * 0.80, groundY + 30, 10, 'rgba(100,116,139,0.22)');
          }
          var cx = w * 0.46, boxY = 112;
          rr(g, cx - 38, boxY, 76, 56, 10, '#fde68a', '#b45309', 2.2);
          txt(g, m.m.toFixed(1) + ' kg', cx, boxY + 28, 13, '#92400e', 'center', '800');
          txt(g, '物体', cx, boxY - 14, 11, C.muted, 'center', '600');
          var len = clamp(m.G * 1.6, 14, 76);
          arr(g, cx, boxY + 56, cx, boxY + 56 + len, C.orange, 3);
          halo(g, 'G = ' + m.G.toFixed(1) + ' N', cx + 10, boxY + 56 + len / 2, 12, C.orange, 'left');
          ln(g, cx, boxY - 26, cx, groundY + 8, '#94a3b8', 1.2, [4, 4]);
          halo(g, '方向：竖直向下', cx - 10, groundY + 20, 11, C.sub, 'right');
          if (m.where === 'moon') {
            tag(g, '地球上 G = ' + m.earthG.toFixed(1) + ' N', 14, 42, '#fff7ed', '#c2410c', 11, 'left');
            tag(g, '月球上 g ≈ 1.6 N/kg', 14, 64, '#f1f5f9', '#334155', 11, 'left');
          } else {
            tag(g, 'g = 9.8 N/kg', 14, 42, '#fff7ed', '#c2410c', 11, 'left');
            tag(g, '质量不随位置改变', 14, 64, '#dcfce7', '#15803d', 11, 'left');
          }
          var ay = 78 + ((t * 44) % 136);
          if (ay < groundY - 8) { circ(g, w - 42, ay, 7, '#ef4444', '#b91c1c', 1.4); ln(g, w - 42, ay - 9, w - 42, ay - 15, '#16a34a', 2); }
          txt(g, 'G = mg', 14, h - 18, 12, C.sub, 'left', '700');
          txt(g, 'g 是比例常数，不是重力', 14, h - 36, 10.5, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'range', id: 'mass', label: '物体质量', min: 0.5, max: 5, step: 0.5, value: 2, unit: ' kg' },
        { type: 'buttons', id: 'where', label: '位置', value: 'earth', options: [{ label: '地球', value: 'earth' }, { label: '月球', value: 'moon' }] }
      ],
      readouts: [
        { label: '质量 m', value: function (s, m) { return m.m.toFixed(1); }, unit: 'kg' },
        { label: '位置', value: function (s, m) { return m.where === 'moon' ? '月球' : '地球'; } },
        { label: 'g', value: function (s, m) { return m.g.toFixed(1); }, unit: 'N/kg' },
        { label: '重力 G = mg', value: function (s, m) { return m.G.toFixed(1); }, unit: 'N' },
        { label: '与地球相比', value: function (s, m) { return m.ratio; } }
      ],
      compute: calc,
      note: 'G = mg，g 约 9.8 N/kg（粗略计算可取 10 N/kg），月球上 g 约 1.6 N/kg。质量不随位置改变，重力随位置改变；重力的方向总是竖直向下，作用点是重心。'
    });
  };

  /* ============================================================
     ph8-l1 牛顿第一定律：阻力对物体运动的影响
     ============================================================ */
  DEMOS['ph8-l1'] = function (container, ctx) {
    var SURF = {
      towel: { name: '毛巾', desc: '阻力大', dist: 10, px: 52, color: '#fecaca', edge: '#ef4444' },
      cloth: { name: '棉布', desc: '阻力较大', dist: 20, px: 94, color: '#fed7aa', edge: '#f97316' },
      board: { name: '木板', desc: '阻力小', dist: 35, px: 152, color: '#fde68a', edge: '#d97706' },
      ideal: { name: '理想光滑面', desc: '没有阻力', dist: Infinity, px: 9999, color: '#bfdbfe', edge: '#3b82f6' }
    };
    var lastKey = '', t0 = 0, runId = 0;
    function calc(s) {
      var u = SURF[s.surface] || SURF.towel;
      var finite = isFinite(u.dist);
      return { name: u.name, desc: u.desc, dist: finite ? u.dist + ' cm' : '一直运动', state: finite ? '最终停下' : '永远做匀速直线运动' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '同一小车从同一高度滑下，改变水平面粗糙程度，比较滑行距离',
        draw: function (g, w, h, s, t) {
          var u = SURF[s.surface] || SURF.towel;
          var key = s.surface + '|' + runId;
          if (key !== lastKey) { lastKey = key; t0 = t; }
          var el = t - t0;
          bg(g, w, h);
          txt(g, '阻力对物体运动的影响', 14, 20, 14, C.ink, 'left', '800');
          tag(g, u.name, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
          tag(g, '同一小车 · 同一高度 · 由静止滑下', 14, 42, '#f1f5f9', '#334155', 11, 'left');
          var baseY = 214;
          var rampX0 = clamp(w * 0.10, 28, 60), rampTopY = 112, rampX1 = clamp(w * 0.34, 100, 170);
          rr(g, rampX1 - 6, baseY, w - rampX1 + 2, 34, 8, u.color, u.edge, 1.5);
          if (s.surface === 'towel') { for (var i = 0; i < 20; i++) ln(g, rampX1 + 6 + i * 18, baseY + 8, rampX1 + 14 + i * 18, baseY + 22, 'rgba(239,68,68,0.35)', 1.5); }
          else if (s.surface === 'cloth') { for (var j = 0; j < 22; j++) circ(g, rampX1 + 10 + j * 16, baseY + 12 + (j % 2) * 8, 1.8, 'rgba(249,115,22,0.45)'); }
          else if (s.surface === 'board') { for (var k = 0; k < 14; k++) ln(g, rampX1 + 8 + k * 22, baseY + 10, rampX1 + 26 + k * 22, baseY + 10, 'rgba(217,119,6,0.35)', 1.5); }
          else { ln(g, rampX1, baseY + 6, w - 6, baseY + 6, 'rgba(59,130,246,0.5)', 2); }
          g.beginPath(); g.moveTo(rampX0, rampTopY); g.lineTo(rampX1, baseY); g.lineTo(rampX0, baseY); g.closePath();
          g.fillStyle = '#e2e8f0'; g.fill(); g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.stroke();
          txt(g, '同一高度', rampX0 + 4, rampTopY - 12, 10.5, C.muted, 'left', '600');
          var rampT = 0.9, carX, carY, ang = 0;
          if (el < rampT) {
            var p = ease(el / rampT);
            carX = lerp(rampX0 + 18, rampX1 - 10, p);
            carY = lerp(rampTopY + 8, baseY - 4, p);
            ang = Math.atan2(baseY - rampTopY, rampX1 - rampX0);
          } else {
            var maxD = Math.max(30, w - rampX1 - 36);
            var dist;
            if (!isFinite(u.dist)) dist = Math.min(maxD, (el - rampT) * 72);
            else dist = Math.min(u.px, maxD) * ease(clamp((el - rampT) / 1.15, 0, 1));
            carX = rampX1 - 10 + dist;
            carY = baseY - 4;
            if (isFinite(u.dist)) {
              var stopX = rampX1 - 10 + Math.min(u.px, maxD);
              if (el > rampT + 1.15) {
                ln(g, stopX, baseY - 36, stopX, baseY + 6, C.red, 1.5, [4, 3]);
                halo(g, '滑行 ' + u.dist + ' cm', clamp(stopX, 50, w - 50), baseY - 46, 11.5, C.red, 'center');
              }
            } else if (dist >= maxD - 0.5) {
              halo(g, '→ 一直匀速运动下去', w - 14, baseY - 44, 11.5, C.blue, 'right');
            }
          }
          g.save(); g.translate(carX, carY); g.rotate(ang);
          rr(g, -20, -18, 40, 18, 5, '#2563EB', '#1d4ed8', 1.8);
          rr(g, -11, -24, 22, 8, 3, '#93c5fd', '#1d4ed8', 1.4);
          circ(g, -11, 0, 5, '#0f172a', '#94a3b8', 1.5); circ(g, 11, 0, 5, '#0f172a', '#94a3b8', 1.5);
          g.restore();
          txt(g, '表面越光滑 → 阻力越小 → 小车滑得越远', 14, 272, 11.5, C.sub, 'left', '600');
          txt(g, '推理：若不受阻力，小车将永远做匀速直线运动', 14, 290, 11, C.muted, 'left', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'surface', label: '水平面', value: 'towel', options: [{ label: '毛巾', value: 'towel' }, { label: '棉布', value: 'cloth' }, { label: '木板', value: 'board' }, { label: '理想光滑面', value: 'ideal' }] }
      ],
      actions: [
        { id: 'release', label: '重新释放小车', primary: true, run: function (api) { runId++; api.refresh(); } }
      ],
      readouts: [
        { label: '水平面', value: function (s, m) { return m.name; } },
        { label: '阻力大小', value: function (s, m) { return m.desc; } },
        { label: '滑行距离', value: function (s, m) { return m.dist; } },
        { label: '小车最终状态', value: function (s, m) { return m.state; } }
      ],
      compute: calc,
      note: '同一小车从同一斜面同一高度由静止滑下，到达水平面时速度相同。表面越光滑，阻力越小，小车滑行越远；推理：若水平面绝对光滑，小车将永远做匀速直线运动。'
    });
  };

    /* ============================================================
       ph8-l2 二力平衡的条件
       ============================================================ */
    DEMOS['ph8-l2'] = function (container, ctx) {
      function calc(s) {
        var mode = s.mode || 'same';
        var f1 = Number(s.f1) || 0;
        var f2raw = Number(s.f2) || 0;
        var f2 = mode === 'mutual' ? -f1 : f2raw;
        var net = f1 + f2;
        var balanced = Math.abs(net) < 1e-9;
        var dir = net > 0 ? '向右' : (net < 0 ? '向左' : '无');
        var state;
        if (mode === 'mutual') state = '分别作用在两个物体上，不是一对平衡力';
        else if (balanced) state = f1 === 0 ? '不受力，保持静止' : '二力平衡，保持静止';
        else state = '不平衡，运动状态改变';
        return { mode: mode, f1: f1, f2: f2, net: net, balanced: balanced, dir: dir, state: state };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
          type: 'canvas', height: 300, ariaLabel: '改变两个力的大小和方向，观察小车是否平衡；切换平衡力和相互作用力，比较作用对象',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            bg(g, w, h);
            txt(g, '二力平衡的条件', 14, 20, 14, C.ink, 'left', '800');
            tag(g, m.mode === 'same' ? '同一个物体受两个力' : '两个物体间的相互作用', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            var groundY = 212;
            ln(g, 14, groundY, w - 14, groundY, '#94a3b8', 2.5);
            function cart(x, y, label, fill) {
              rr(g, x - 28, y - 30, 56, 30, 7, fill, '#1e40af', 2);
              circ(g, x - 16, y, 6, '#0f172a', '#94a3b8', 1.5); circ(g, x + 16, y, 6, '#0f172a', '#94a3b8', 1.5);
              txt(g, label, x, y - 15, 11, '#ffffff', 'center', '800');
            }
            if (m.mode === 'same') {
              var cx = w / 2;
              var bob = m.balanced ? 0 : Math.sin(t * 2.2) * Math.min(14, Math.abs(m.net) * 2.2) * (m.net > 0 ? 1 : -1);
              cart(cx + bob, groundY - 6, '小车', '#2563EB');
              var a1 = 16 + Math.abs(m.f1) * 6, a2 = 16 + Math.abs(m.f2) * 6;
              var s1 = m.f1 >= 0 ? 1 : -1, s2 = m.f2 >= 0 ? 1 : -1;
              var y1 = 118, y2 = 150;
              if (Math.abs(m.f1) > 0.001) { arr(g, cx + s1 * 30, y1, cx + s1 * (30 + a1), y1, C.blue, 2.8); halo(g, 'F1 = ' + Math.abs(m.f1).toFixed(0) + ' N', cx + s1 * (30 + a1 / 2), y1 - 14, 11.5, C.blue, 'center'); }
              else { circ(g, cx, y1, 3, C.blue); halo(g, 'F1 = 0', cx + 8, y1 - 12, 11, C.blue, 'left'); }
              if (Math.abs(m.f2) > 0.001) { arr(g, cx + s2 * 30, y2, cx + s2 * (30 + a2), y2, C.orange, 2.8); halo(g, 'F2 = ' + Math.abs(m.f2).toFixed(0) + ' N', cx + s2 * (30 + a2 / 2), y2 - 14, 11.5, C.orange, 'center'); }
              else { circ(g, cx, y2, 3, C.orange); halo(g, 'F2 = 0', cx + 8, y2 - 12, 11, C.orange, 'left'); }
              tag(g, m.balanced ? '平衡：保持静止' : '不平衡：运动状态改变', 14, 42, m.balanced ? '#dcfce7' : '#fee2e2', m.balanced ? '#15803d' : '#b91c1c', 11, 'left');
              txt(g, '合力 F合 = F1 + F2 = ' + m.net.toFixed(0) + ' N，方向' + m.dir, 14, 272, 11.5, C.sub, 'left', '700');
              txt(g, '二力平衡：同体、等大、反向、共线', 14, 290, 11, C.muted, 'left', '600');
            } else {
              var ax = w * 0.28, bx = w * 0.72, disp = Math.sin(t * 2.2) * 6 * (m.f1 >= 0 ? 1 : -1);
              cart(ax + disp, groundY - 6, 'A', '#2563EB');
              cart(bx - disp, groundY - 6, 'B', '#7C3AED');
            var am = 8 + Math.abs(m.f1) * 2.8;
              var sA = m.f1 >= 0 ? 1 : -1;
              if (Math.abs(m.f1) > 0.001) {
              arr(g, ax + disp + sA * 26, 128, ax + disp + sA * (26 + am), 128, C.blue, 2.8);
              halo(g, 'F1 = ' + Math.abs(m.f1).toFixed(0) + ' N', ax + disp + sA * (26 + am / 2), 112, 11.5, C.blue, 'center');
              arr(g, bx - disp - sA * 26, 158, bx - disp - sA * (26 + am), 158, C.orange, 2.8);
              halo(g, 'F2 = ' + Math.abs(m.f1).toFixed(0) + ' N', bx - disp - sA * (26 + am / 2), 142, 11.5, C.orange, 'center');
              }
              tag(g, 'F1 与 F2 等大、反向、共线', 14, 42, '#fef3c7', '#b45309', 11, 'left');
              txt(g, '但分别作用在 A、B 两个物体上，不能互相平衡', 14, 272, 11.5, C.sub, 'left', '700');
              txt(g, '相互作用力：同时产生、同时消失', 14, 290, 11, C.muted, 'left', '600');
            }
          }
        },
        controls: [
          { type: 'buttons', id: 'mode', label: '对比', value: 'same', options: [{ label: '二力平衡', value: 'same' }, { label: '相互作用力', value: 'mutual' }] },
          { type: 'range', id: 'f1', label: 'F1（正右负左）', min: -10, max: 10, step: 1, value: 5, unit: ' N' },
          { type: 'range', id: 'f2', label: 'F2（正右负左）', min: -10, max: 10, step: 1, value: -5, unit: ' N' }
        ],
        actions: [
          { id: 'balance', label: '让二力平衡', primary: true, run: function (api) { api.setMany({ mode: 'same', f1: 5, f2: -5 }); api.refresh(); } }
        ],
        readouts: [
          { label: '显示模式', value: function (s, m) { return m.mode === 'same' ? '同一个物体受两个力' : '两个物体间的相互作用'; } },
          { label: 'F1', value: function (s, m) { return m.f1.toFixed(0); }, unit: 'N' },
          { label: 'F2', value: function (s, m) { return m.f2.toFixed(0); }, unit: 'N' },
          { label: '合力', value: function (s, m) { return m.mode === 'same' ? (m.net.toFixed(0) + ' N，方向' + m.dir) : '分别作用在两物体上，不合成'; } },
          { label: '结论', value: function (s, m) { return m.state; } }
        ],
        compute: calc,
        note: '二力平衡的条件：作用在同一物体上的两个力，大小相等、方向相反、在同一直线上（同体、等大、反向、共线）。相互作用力分别作用在两个物体上，虽然等大反向，但不是一对平衡力。'
      });
    };

    /* ============================================================
       ph8-l3 摩擦力的大小与什么有关
       ============================================================ */
    DEMOS['ph8-l3'] = function (container, ctx) {
      var SURF = {
        board: { name: '木板', mu: 0.3, color: '#fde68a', edge: '#d97706' },
        towel: { name: '毛巾', mu: 0.5, color: '#fecaca', edge: '#ef4444' },
        glass: { name: '玻璃', mu: 0.2, color: '#bae6fd', edge: '#0284c7' }
      };
      function calc(s) {
        var u = SURF[s.surface] || SURF.board;
        var n = clamp(Number(s.weights) || 1, 1, 3);
        var pressure = 1 + n;
        var f = u.mu * pressure;
        var area = s.area === 'side' ? '较小' : '较大';
        var focus = s.area === 'side' ? '侧放后接触面积变小，拉力读数不变' : '只改变一个条件，比较拉力读数';
        return { name: u.name, pressure: pressure, f: f, area: area, focus: focus };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
          type: 'canvas', height: 300, ariaLabel: '改变压力、接触面粗糙程度和接触面积，匀速拉动木块，观察弹簧测力计读数',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            var u = SURF[s.surface] || SURF.board;
            var n = clamp(Number(s.weights) || 1, 1, 3);
            bg(g, w, h);
            txt(g, '滑动摩擦力的大小', 14, 20, 14, C.ink, 'left', '800');
            tag(g, '匀速拉动', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            tag(g, '只改变一个条件，比较读数', 14, 42, '#f1f5f9', '#334155', 11, 'left');
            var baseY = 206;
            rr(g, 18, baseY, w - 36, 34, 8, u.color, u.edge, 1.5);
            if (s.surface === 'towel') { for (var i = 0; i < 16; i++) ln(g, 28 + i * 20, baseY + 8, 36 + i * 20, baseY + 22, 'rgba(239,68,68,0.35)', 1.5); }
            else if (s.surface === 'glass') { for (var j = 0; j < 8; j++) ln(g, 30 + j * 34, baseY + 9, 46 + j * 34, baseY + 9, 'rgba(2,132,199,0.35)', 1.5); }
            else { for (var k = 0; k < 14; k++) ln(g, 26 + k * 22, baseY + 11, 42 + k * 22, baseY + 11, 'rgba(217,119,6,0.35)', 1.5); }
            var bw = s.area === 'side' ? 44 : 84, bh = s.area === 'side' ? 62 : 42;
            var slide = Math.sin(t * 1.4) * 6;
            var bx = w * 0.36 + slide, by = baseY - bh;
            for (var q = 0; q < n; q++) { circ(g, bx - (n - 1) * 7 + q * 14, by - 9, 7, '#94a3b8', '#475569', 1.4); }
            rr(g, bx - bw / 2, by, bw, bh, 7, '#dbeafe', '#2563EB', 2);
            txt(g, '木块', bx, by + bh / 2, 11, '#1e40af', 'center', '800');
            var aLen = 12 + m.f * 18;
            arr(g, bx + bw / 2, by + bh / 2, bx + bw / 2 + aLen, by + bh / 2, C.blue, 2.8);
            halo(g, '拉力 F', bx + bw / 2 + aLen / 2, by + bh / 2 - 14, 11, C.blue, 'center');
            arr(g, bx - bw / 2, by + bh / 2, bx - bw / 2 - aLen, by + bh / 2, C.orange, 2.8);
            halo(g, '摩擦力 f', bx - bw / 2 - aLen / 2, by + bh / 2 - 14, 11, C.orange, 'center');
            var scX = w - 78, scY = 86, scW = 46, scH = 58;
            txt(g, '弹簧测力计', scX + scW / 2, scY - 14, 10.5, C.muted, 'center', '600');
            rr(g, scX, scY, scW, scH, 8, '#ffffff', '#94a3b8', 2);
            for (var r = 0; r <= 6; r++) { var ty = scY + 8 + r * 7; ln(g, scX + 6, ty, scX + (r % 2 === 0 ? 15 : 11), ty, '#94a3b8', 1); }
            var py = scY + 8 + clamp(m.f / 2.2, 0, 1) * 42;
            g.beginPath(); g.moveTo(scX + 16, py); g.lineTo(scX + 25, py - 4); g.lineTo(scX + 25, py + 4); g.closePath(); g.fillStyle = C.red; g.fill();
            txt(g, m.f.toFixed(1) + ' N', scX + scW / 2, scY + scH + 16, 12, C.ink, 'center', '800');
            ln(g, bx + bw / 2, by + bh * 0.35, scX, scY + scH * 0.7, '#64748b', 1.8);
            txt(g, '拉力与滑动摩擦力平衡，测力计读数 = 摩擦力', 14, 272, 11.5, C.sub, 'left', '600');
            txt(g, '压力越大、接触面越粗糙，滑动摩擦力越大', 14, 290, 11, C.muted, 'left', '600');
          }
        },
        controls: [
          { type: 'range', id: 'weights', label: '钩码个数（改变压力）', min: 1, max: 3, step: 1, value: 1, unit: ' 个' },
          { type: 'buttons', id: 'surface', label: '接触面', value: 'board', options: [{ label: '木板', value: 'board' }, { label: '毛巾', value: 'towel' }, { label: '玻璃', value: 'glass' }] },
          { type: 'buttons', id: 'area', label: '接触面积', value: 'flat', options: [{ label: '平放（大）', value: 'flat' }, { label: '侧放（小）', value: 'side' }] }
        ],
        readouts: [
          { label: '压力大小', value: function (s, m) { return m.pressure.toFixed(0); }, unit: 'N' },
          { label: '接触面', value: function (s, m) { return m.name; } },
          { label: '接触面积', value: function (s, m) { return m.area; } },
          { label: '拉力 = 滑动摩擦力', value: function (s, m) { return m.f.toFixed(1); }, unit: 'N' },
          { label: '观察要点', value: function (s, m) { return m.focus; } }
        ],
        compute: calc,
        note: '用弹簧测力计水平匀速拉木块，拉力与滑动摩擦力平衡，示数就等于摩擦力。滑动摩擦力大小与压力大小、接触面粗糙程度有关：压力越大、接触面越粗糙，滑动摩擦力越大；在初中范围内，与接触面积大小、运动速度无关。'
      });
    };

    /* ============================================================
       ph8-l4 同一直线上二力的合成
       ============================================================ */
    DEMOS['ph8-l4'] = function (container, ctx) {
      function calc(s) {
        var f1 = clamp(Number(s.f1) || 0, 0, 10), f2 = clamp(Number(s.f2) || 0, 0, 10);
        var same = s.dir !== 'opp';
        var net = same ? f1 + f2 : Math.abs(f1 - f2);
        var dir = same ? '向右' : (f1 === f2 ? '无（合力为零）' : (f1 > f2 ? '向右' : '向左'));
        var rule = same ? '同向：F = F1 + F2' : '反向：F = |F1 − F2|';
        return { f1: f1, f2: f2, same: same, net: net, dir: dir, rule: rule };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
          type: 'canvas', height: 300, ariaLabel: '拖动两个力的大小，切换同向和反向，观察合力的大小和方向',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            bg(g, w, h);
            txt(g, '同一直线上二力的合成', 14, 20, 14, C.ink, 'left', '800');
            tag(g, m.rule, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            tag(g, 'F1 = ' + m.f1.toFixed(0) + ' N　F2 = ' + m.f2.toFixed(0) + ' N', 14, 42, '#f1f5f9', '#334155', 11, 'left');
            var groundY = 232, cx0 = w / 2;
            var moving = m.net > 0.001;
            var bob = moving ? Math.sin(t * 2.2) * Math.min(12, m.net * 2) * (m.dir === '向左' ? -1 : 1) : 0;
            var cx = cx0 + bob;
            ln(g, 14, groundY, w - 14, groundY, '#94a3b8', 2.5);
            rr(g, cx - 28, groundY - 36, 56, 28, 7, '#2563EB', '#1e40af', 2);
            circ(g, cx - 16, groundY - 4, 6, '#0f172a', '#94a3b8', 1.5); circ(g, cx + 16, groundY - 4, 6, '#0f172a', '#94a3b8', 1.5);
            txt(g, '小车', cx, groundY - 22, 11, '#ffffff', 'center', '800');
            var y1 = 118, y2 = 146, y3 = 178;
            var l1 = 16 + m.f1 * 6, l2 = 16 + m.f2 * 6;
            if (m.f1 > 0) { arr(g, cx + 32, y1, cx + 32 + l1, y1, C.blue, 2.8); halo(g, 'F1 = ' + m.f1.toFixed(0) + ' N', cx + 32 + l1 / 2, y1 - 14, 11.5, C.blue, 'center'); }
            else { halo(g, 'F1 = 0', cx + 32, y1 - 12, 11, C.blue, 'left'); }
            if (m.f2 > 0) {
              if (m.same) { arr(g, cx + 32, y2, cx + 32 + l2, y2, C.orange, 2.8); halo(g, 'F2 = ' + m.f2.toFixed(0) + ' N', cx + 32 + l2 / 2, y2 - 14, 11.5, C.orange, 'center'); }
              else { arr(g, cx - 32, y2, cx - 32 - l2, y2, C.orange, 2.8); halo(g, 'F2 = ' + m.f2.toFixed(0) + ' N', cx - 32 - l2 / 2, y2 - 14, 11.5, C.orange, 'center'); }
            } else { halo(g, 'F2 = 0', cx + 32, y2 - 12, 11, C.orange, 'left'); }
            if (m.net > 0.001) {
            var l3 = Math.min(18 + m.net * 6, w - cx - 44);
              var dirSign = m.dir === '向左' ? -1 : 1;
              arr(g, cx + dirSign * 32, y3, cx + dirSign * (32 + l3), y3, C.green, 3.2);
              halo(g, 'F合 = ' + m.net.toFixed(0) + ' N', cx + dirSign * (32 + l3 / 2), y3 - 14, 12, C.green, 'center');
            } else {
              circ(g, cx + 40, y3, 5, '#dcfce7', C.green, 2);
              halo(g, 'F合 = 0', cx + 52, y3 - 12, 12, C.green, 'left');
            }
            txt(g, m.net > 0.001 ? '合力方向与' + (m.same ? '两个力' : '较大的力') + '相同' : '两个力大小相等、方向相反，合力为零', 14, 272, 11.5, C.sub, 'left', '600');
            txt(g, '合力与分力是等效替代关系，合力不一定大于分力', 14, 290, 11, C.muted, 'left', '600');
          }
        },
        controls: [
          { type: 'range', id: 'f1', label: '力 F1', min: 0, max: 10, step: 1, value: 6, unit: ' N' },
          { type: 'range', id: 'f2', label: '力 F2', min: 0, max: 10, step: 1, value: 4, unit: ' N' },
          { type: 'buttons', id: 'dir', label: '两个力的方向', value: 'same', options: [{ label: '同向', value: 'same' }, { label: '反向', value: 'opp' }] }
        ],
        readouts: [
          { label: 'F1', value: function (s, m) { return m.f1.toFixed(0); }, unit: 'N' },
          { label: 'F2', value: function (s, m) { return m.f2.toFixed(0); }, unit: 'N' },
          { label: '合力大小', value: function (s, m) { return m.net.toFixed(0); }, unit: 'N' },
          { label: '合力方向', value: function (s, m) { return m.dir; } },
          { label: '合成关系', value: function (s, m) { return m.rule; } }
        ],
        compute: calc,
        note: '同一直线上二力的合成：方向相同时，合力大小等于两力之和，方向与两力相同；方向相反时，合力大小等于两力之差，方向与较大的力相同。合力与分力是等效替代关系，合力不一定大于分力。'
      });
    };

    /* ============================================================
       ph9-l1 压强：压力作用效果与受力面积
       ============================================================ */
    DEMOS['ph9-l1'] = function (container, ctx) {
      var CASE = {
        sponge: { name: '海绵实验', tip: '压力越大、受力面积越小，海绵下陷越深' },
        knife: { name: '生活场景：刀刃', tip: '减小受力面积 → 增大压强' },
        bag: { name: '生活场景：宽背带', tip: '增大受力面积 → 减小压强' }
      };
      function calc(s) {
        var F = clamp(Number(s.force) || 2, 2, 20), A = clamp(Number(s.area) || 10, 10, 100);
        var p = F / (A * 1e-4);
        var depth = 0.06 + 0.94 * clamp(p / 12000, 0, 1);
        var cs = CASE[s.case] || CASE.sponge;
        return { F: F, area: A, p: p, depth: depth, caseName: cs.name, caseTip: cs.tip };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
          type: 'canvas', height: 300, ariaLabel: '改变压力和受力面积，观察海绵下陷程度和压强读数',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            bg(g, w, h);
            txt(g, '压力作用效果', 14, 20, 14, C.ink, 'left', '800');
            tag(g, m.caseName, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            tag(g, m.caseTip, 14, 42, '#fef3c7', '#b45309', 11, 'left');
            var top0 = 186, bottomY = 264, cx = w * 0.5;
            var sw = 150, sx = cx - sw / 2;
            var topY = top0 + m.depth * 22;
            rr(g, sx, topY, sw, bottomY - topY, 10, '#fde68a', '#d97706', 2.2);
            for (var i = 0; i < 7; i++) circ(g, sx + 14 + i * 20, topY + 26 + (i % 2) * 18, 2.4, 'rgba(180,83,9,0.35)');
            var bw = 34 + (m.area - 10) * 0.62;
            var bh = 32;
            var by = topY - bh;
            rr(g, cx - bw / 2, by, bw, bh, 6, '#dbeafe', '#2563EB', 2);
            txt(g, '物块', cx, by + bh / 2, 11, '#1e40af', 'center', '800');
            var aLen = 24 + m.F * 0.9;
            arr(g, cx, by - 8 - aLen, cx, by - 8, C.orange, 3);
            halo(g, 'F = ' + m.F.toFixed(0) + ' N', cx + 10, by - 8 - aLen / 2, 12, C.orange, 'left');
            ln(g, sx - 16, top0, sx - 16, topY, C.red, 1.4, [3, 3]);
            halo(g, '下陷', sx - 20, (top0 + topY) / 2, 10.5, C.red, 'right');
            tag(g, 'S = ' + m.area + ' cm²', 14, 66, '#f1f5f9', '#334155', 11, 'left');
          txt(g, 'p = F / S = ' + m.p.toFixed(0) + ' Pa', w - 12, 270, 13, C.purple, 'right', '800');
            txt(g, 'p = F / S', 14, 270, 12, C.sub, 'left', '700');
            txt(g, '1 Pa = 1 N/m²；受力面积是实际接触的面积', 14, 290, 11, C.muted, 'left', '600');
          }
        },
        controls: [
          { type: 'range', id: 'force', label: '压力 F', min: 2, max: 20, step: 1, value: 10, unit: ' N' },
          { type: 'range', id: 'area', label: '受力面积 S', min: 10, max: 100, step: 10, value: 40, unit: ' cm²' }
        ],
        actions: [
          { id: 'knife', label: '增大压强：刀刃', run: function (api) { api.setMany({ force: 20, area: 10, case: 'knife' }); api.refresh(); } },
          { id: 'bag', label: '减小压强：宽背带', run: function (api) { api.setMany({ force: 5, area: 100, case: 'bag' }); api.refresh(); } },
          { id: 'sponge', label: '回到海绵实验', primary: true, run: function (api) { api.setMany({ force: 10, area: 40, case: 'sponge' }); api.refresh(); } }
        ],
        readouts: [
          { label: '压力 F', value: function (s, m) { return m.F.toFixed(0); }, unit: 'N' },
          { label: '受力面积 S', value: function (s, m) { return m.area.toFixed(0); }, unit: 'cm²' },
          { label: '压强 p = F / S', value: function (s, m) { return m.p.toFixed(0); }, unit: 'Pa' },
          { label: '海绵下陷程度', value: function (s, m) { return m.depth > 0.75 ? '很深' : (m.depth > 0.4 ? '较深' : (m.depth > 0.18 ? '较浅' : '很浅')); } },
          { label: '结论', value: function (s, m) { return m.depth > 0.75 ? '压力大、受力面积小，压强大' : '受力面积越大，压强越小'; } }
        ],
        compute: calc,
        note: '压力作用的效果与压力大小和受力面积有关。压强 p = F / S，单位帕斯卡（Pa），1 Pa = 1 N/m²。压力一定时，受力面积越小，压强越大；受力面积一定时，压力越大，压强越大。'
      });
    };

      /* ============================================================
       ph9-l2 液体的压强：深度与密度
       ============================================================ */
    DEMOS['ph9-l2'] = function (container, ctx) {
      var LIQ = {
        water: { name: '水', rho: 1000, color: '#38bdf8', deep: '#0284c7' },
        salt: { name: '盐水', rho: 1100, color: '#2dd4bf', deep: '#0f766e' },
        alcohol: { name: '酒精', rho: 800, color: '#c4b5fd', deep: '#6d28d9' }
      };
      function calc(s) {
        var L = LIQ[s.liquid] || LIQ.water;
        var h = clamp(Number(s.depth) || 0, 0, 40);
        var p = L.rho * 10 * h / 100;
        var dir = s.dir === 'up' ? '朝上' : (s.dir === 'down' ? '朝下' : '朝右');
        return { name: L.name, rho: L.rho, h: h, p: p, dir: dir, dh: clamp(p / 4400, 0, 1) * 48 };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
          type: 'canvas', height: 300, ariaLabel: '改变探头深度、液体种类和探头方向，观察压强计液面高度差的变化',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            var L = LIQ[s.liquid] || LIQ.water;
            bg(g, w, h);
            txt(g, '液体压强', 14, 20, 14, C.ink, 'left', '800');
            tag(g, L.name + ' · ' + L.rho + ' kg/m³', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            tag(g, '探头' + m.dir, 14, 42, '#f1f5f9', '#334155', 11, 'left');
            tag(g, '同一深度，各方向压强相等', 14, 64, '#dcfce7', '#15803d', 11, 'left');
            var bx0 = clamp(w * 0.08, 20, 44), bx1 = w * 0.58, topY = 96, bottomY = 246, surfY = 122;
            rr(g, bx0, topY, bx1 - bx0, bottomY - topY, 10, 'rgba(255,255,255,0.7)', '#94a3b8', 2.2);
            rr(g, bx0 + 4, surfY, bx1 - bx0 - 8, bottomY - surfY - 4, 8, hexA(L.color, 0.25));
            wave(g, bx0 + 8, bx1 - 8, surfY, 1.6, t, L.deep, 2.2);
            for (var i = 0; i <= 4; i++) {
              var ty = surfY + (i / 4) * (bottomY - 10 - surfY);
              ln(g, bx0 + 6, ty, bx0 + 16, ty, '#64748b', 1.1);
              txt(g, (i * 10) + 'cm', bx0 + 19, ty, 9, '#64748b', 'left', '600');
            }
            var px = (bx0 + bx1) / 2 + 12, py = surfY + (m.h / 40) * (bottomY - 12 - surfY);
            var mx = w * 0.72, midY = 182, baseY = 230;
            g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py); g.bezierCurveTo(px + 34, py, bx1 + 10, 152, mx - 18, 152); g.stroke(); g.restore();
            g.save(); g.translate(px, py);
            var ang = s.dir === 'up' ? -Math.PI / 2 : (s.dir === 'down' ? Math.PI / 2 : 0);
            g.rotate(ang);
            rr(g, -12, -6, 24, 12, 4, '#fde68a', '#b45309', 1.6);
            arr(g, 12, 0, 30, 0, C.orange, 2.2);
            g.restore();
            ln(g, px - 22, surfY, px - 22, py, C.blue, 1.2, [3, 3]);
            halo(g, 'h = ' + m.h + ' cm', px - 26, (surfY + py) / 2, 10.5, C.blue, 'right');
            var yL = midY + m.dh / 2, yR = midY - m.dh / 2;
            g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx - 18, 140); g.lineTo(mx - 18, baseY); g.quadraticCurveTo(mx - 18, baseY + 14, mx, baseY + 14); g.quadraticCurveTo(mx + 18, baseY + 14, mx + 18, baseY); g.lineTo(mx + 18, 140); g.stroke(); g.restore();
            ln(g, mx - 18, yL, mx - 18, baseY + 2, '#f472b6', 7);
            ln(g, mx + 18, yR, mx + 18, baseY + 2, '#f472b6', 7);
            ln(g, mx - 18, baseY + 2, mx + 18, baseY + 2, '#f472b6', 7);
            ln(g, mx - 30, yL, mx - 18, yL, '#f472b6', 1.5); ln(g, mx + 18, yR, mx + 30, yR, '#f472b6', 1.5);
          ln(g, mx + 34, yR, mx + 34, yL, C.red, 1.4); ln(g, mx + 30, yR, mx + 38, yR, C.red, 1.4); ln(g, mx + 30, yL, mx + 38, yL, C.red, 1.4);
          halo(g, '高度差', mx + 40, (yL + yR) / 2, 10.5, C.red, 'left');
            txt(g, '压强计', mx, 126, 11, C.sub, 'center', '700');
            txt(g, 'p = ρgh = ' + m.p.toFixed(0) + ' Pa', 14, 274, 12.5, C.ink, 'left', '800');
            txt(g, '深度 h 从自由液面竖直向下量', 14, 291, 10.5, C.muted, 'left', '600');
          }
        },
        controls: [
          { type: 'range', id: 'depth', label: '探头深度 h', min: 0, max: 40, step: 2, value: 20, unit: ' cm' },
          { type: 'buttons', id: 'liquid', label: '液体', value: 'water', options: [{ label: '水', value: 'water' }, { label: '盐水', value: 'salt' }, { label: '酒精', value: 'alcohol' }] },
          { type: 'buttons', id: 'dir', label: '探头方向', value: 'right', options: [{ label: '朝上', value: 'up' }, { label: '朝下', value: 'down' }, { label: '朝右', value: 'right' }] }
        ],
        readouts: [
          { label: '液体', value: function (s, m) { return m.name; } },
          { label: '深度 h', value: function (s, m) { return m.h.toFixed(0); }, unit: 'cm' },
          { label: '密度 ρ', value: function (s, m) { return m.rho.toFixed(0); }, unit: 'kg/m³' },
          { label: '压强 p = ρgh', value: function (s, m) { return m.p.toFixed(0); }, unit: 'Pa' },
          { label: '探头方向', value: function (s, m) { return m.dir; } }
        ],
        compute: calc,
        note: '液体内部向各个方向都有压强；同种液体，同一深度向各个方向的压强相等；同种液体深度越大，压强越大；同一深度，液体密度越大，压强越大。p = ρgh 中 h 是从自由液面竖直向下的深度，g 取 10 N/kg。'
      });
    };

    /* ============================================================
       ph9-l3 大气压强：海拔、沸点与托里拆利实验
       ============================================================ */
    DEMOS['ph9-l3'] = function (container, ctx) {
      function calc(s) {
        var alt = clamp(Number(s.altitude) || 0, 0, 5000);
        var p = 101.3 * Math.exp(-alt / 8000);
        var mmHg = 760 * p / 101.3;
        var boil = clamp(100 - 0.3 * (101.3 - p), 70, 100);
        var tilt = clamp(Number(s.tilt) || 0, 0, 40);
        return { alt: alt, p: p, mmHg: mmHg, boil: boil, tilt: tilt };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
        type: 'canvas', height: 310, ariaLabel: '改变海拔观察大气压和水的沸点，切换托里拆利实验观察玻璃管倾斜时水银柱的竖直高度差',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            var mode = s.mode || 'altitude';
            bg(g, w, h);
            txt(g, mode === 'torr' ? '托里拆利实验' : '大气压与海拔', 14, 20, 14, C.ink, 'left', '800');
            tag(g, mode === 'torr' ? '玻璃管倾斜' : '海拔 ' + m.alt.toFixed(0) + ' m', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            if (mode !== 'torr') {
              var baseY = 252;
              g.beginPath(); g.moveTo(14, baseY); g.lineTo(w * 0.20, baseY); g.lineTo(w * 0.32, 96); g.lineTo(w * 0.44, 168); g.lineTo(w * 0.50, baseY); g.closePath();
              g.fillStyle = '#e2e8f0'; g.fill(); g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.stroke();
              var my = baseY - (m.alt / 5000) * (baseY - 104);
              var mxp = w * 0.32 + (m.alt / 5000) * 10;
              ln(g, w * 0.06, baseY, w * 0.56, baseY, '#94a3b8', 2);
              var bob = Math.sin(t * 1.8) * 3;
              circ(g, mxp, my - 14 + bob, 11, '#fca5a5', '#ef4444', 1.8);
              ln(g, mxp, my - 3 + bob, mxp, my + 8 + bob, '#94a3b8', 1.4);
              rr(g, mxp - 5, my + 8 + bob, 10, 8, 2, '#fde68a', '#b45309', 1.2);
            halo(g, m.alt.toFixed(0) + ' m', m.alt > 2500 ? mxp - 18 : mxp + 18, my - 12 + bob, 11.5, C.red, m.alt > 2500 ? 'right' : 'left');
              txt(g, '海平面', w * 0.06, baseY + 14, 10, C.muted, 'left', '600');
              var cx0 = w * 0.58, cy0 = 76, cw = w - cx0 - 12;
              rr(g, cx0, cy0, cw, 128, 12, '#ffffff', '#cbd5e1', 1.8);
              txt(g, '大气压', cx0 + 12, cy0 + 22, 11, C.muted, 'left', '600');
              txt(g, m.p.toFixed(1) + ' kPa', cx0 + 12, cy0 + 44, 16, C.blue, 'left', '800');
              rr(g, cx0 + 12, cy0 + 58, cw - 24, 8, 4, '#e2e8f0');
              rr(g, cx0 + 12, cy0 + 58, (cw - 24) * clamp(m.p / 101.3, 0, 1), 8, 4, C.blue);
              txt(g, '水的沸点', cx0 + 12, cy0 + 86, 11, C.muted, 'left', '600');
              txt(g, m.boil.toFixed(1) + ' ℃', cx0 + 12, cy0 + 108, 16, C.orange, 'left', '800');
              tag(g, '海拔越高，气压越低', 14, 42, '#fef3c7', '#b45309', 11, 'left');
            txt(g, '气压越低，水的沸点越低', 14, 282, 11.5, C.sub, 'left', '600');
            txt(g, '高原上要用高压锅煮饭', 14, 298, 11, C.muted, 'left', '600');
            } else {
              var cx = w * 0.44, surfY = 238, troughX0 = 20, troughX1 = w - 20;
              rr(g, troughX0, surfY, troughX1 - troughX0, 38, 8, 'rgba(255,255,255,0.8)', '#94a3b8', 2);
              rr(g, troughX0 + 4, surfY + 8, troughX1 - troughX0 - 8, 26, 5, '#cbd5e1', '#64748b', 1.2);
              txt(g, '水银槽', troughX0 + 8, surfY + 48, 10.5, C.muted, 'left', '600');
              var theta = m.tilt * Math.PI / 180;
              var hVert = 120 * clamp(m.p / 101.3, 0, 1);
              var Lm = hVert / Math.cos(theta);
              g.save(); g.translate(cx, surfY + 4); g.rotate(theta);
            rr(g, -11, -200, 22, 230, 11, 'rgba(255,255,255,0.55)', '#64748b', 2);
              rr(g, -7, -Lm, 14, Lm + 30, 6, '#cbd5e1', '#475569', 1);
            ln(g, -11, -200, -11, 26, '#94a3b8', 1.2); ln(g, 11, -200, 11, 26, '#94a3b8', 1.2);
              g.restore();
              var topX = cx + Math.sin(theta) * Lm, topY = surfY + 4 - Math.cos(theta) * Lm;
              ln(g, topX, topY, topX, surfY + 8, C.red, 1.4, [4, 3]);
              halo(g, '竖直高度差 ' + m.mmHg.toFixed(0) + ' mm', topX - 8, (topY + surfY) / 2, 11.5, C.red, 'right');
              txt(g, '倾角 ' + m.tilt.toFixed(0) + '°', cx - 8, surfY - 40, 10.5, C.muted, 'right', '600');
              tag(g, '760 mm 水银柱', 14, 42, '#fef3c7', '#b45309', 11, 'left');
            tag(g, '高度差不变', 14, 64, '#dcfce7', '#15803d', 11, 'left');
            txt(g, '760 mm 水银柱 ≈ 1 标准大气压', 14, 300, 11, C.sub, 'left', '600');
            }
          }
        },
        controls: [
          { type: 'range', id: 'altitude', label: '海拔高度', min: 0, max: 5000, step: 100, value: 0, unit: ' m' },
          { type: 'buttons', id: 'mode', label: '演示内容', value: 'altitude', options: [{ label: '海拔与沸点', value: 'altitude' }, { label: '托里拆利实验', value: 'torr' }] },
          { type: 'range', id: 'tilt', label: '玻璃管倾角（托里拆利）', min: 0, max: 40, step: 5, value: 0, unit: '°' }
        ],
        readouts: [
          { label: '海拔高度', value: function (s, m) { return m.alt.toFixed(0); }, unit: 'm' },
          { label: '大气压', value: function (s, m) { return m.p.toFixed(1); }, unit: 'kPa' },
          { label: '水的沸点', value: function (s, m) { return m.boil.toFixed(1); }, unit: '℃' },
          { label: '水银柱竖直高度', value: function (s, m) { return m.mmHg.toFixed(0); }, unit: 'mm' },
          { label: '玻璃管倾角', value: function (s, m) { return m.tilt.toFixed(0); }, unit: '°' }
        ],
        compute: calc,
        note: '大气压随海拔升高而减小；液体的沸点随气压减小而降低。托里拆利实验中，管内外水银面的竖直高度差约 760 mm，等于 1 标准大气压（约 1.013×10⁵ Pa）；玻璃管倾斜时，竖直高度差不变。'
      });
    };

    /* ============================================================
       ph9-l4 跨学科实践：活塞式抽水机
       ============================================================ */
    DEMOS['ph9-l4'] = function (container, ctx) {
      var pistonPos = 0.5;
      function calc(s) {
        var move = s.move || 'up';
        var leak = s.leak === 'leak';
        var rev = s.valve === 'rev';
        var inletOpen, pvOpen;
        if (!rev) { inletOpen = move === 'up'; pvOpen = move === 'down'; }
        else { inletOpen = move === 'down'; pvOpen = move === 'up'; }
        var ok = !leak && !rev;
      var status, hint, short;
      if (leak) { status = '抽不上水'; hint = '接口漏气：筒内气压降不下去，大气压压不上水'; short = '接口漏气，筒内气压降不下去'; }
      else if (rev) { status = '抽不上水'; hint = '阀门装反：两个单向阀开闭反了，水不能向上走'; short = '阀门装反，水不能向上走'; }
      else if (move === 'up') { status = '正常抽水'; hint = '上提活塞：进水阀开，活塞阀关，大气压把水压进圆筒'; short = '上提：大气压把水压进圆筒'; }
      else { status = '正常抽水'; hint = '下压活塞：进水阀关，活塞阀开，水被挤到活塞上方流出'; short = '下压：水被挤到活塞上方流出'; }
      return { move: move, leak: leak, rev: rev, inletOpen: inletOpen, pvOpen: pvOpen, ok: ok, status: status, hint: hint, short: short };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
          type: 'canvas', height: 310, ariaLabel: '点击上提或下压活塞，观察两个单向阀的开闭、水被大气压压进圆筒并流出；可切换漏气和阀门装反',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            var target = s.move === 'up' ? 1 : 0;
            pistonPos += (target - pistonPos) * 0.09;
            var pos = clamp(pistonPos, 0, 1);
            bg(g, w, h);
            txt(g, '活塞式抽水机', 14, 20, 14, C.ink, 'left', '800');
            tag(g, m.move === 'up' ? '上提活塞' : '下压活塞', w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            tag(g, m.ok ? '正常抽水' : '抽不上水', 14, 42, m.ok ? '#dcfce7' : '#fee2e2', m.ok ? '#15803d' : '#b91c1c', 11, 'left');
            var cx = w * 0.44, cylTop = 96, cylBot = 240, cylW = 66;
            var bX0 = 14, bX1 = w * 0.22, bTop = 232, bBot = 266;
            rr(g, bX0, bTop, bX1 - bX0, bBot - bTop, 8, 'rgba(255,255,255,0.75)', '#94a3b8', 2);
            rr(g, bX0 + 4, bTop + 8, bX1 - bX0 - 8, bBot - bTop - 12, 5, hexA('#38bdf8', 0.45));
            txt(g, '水盆', (bX0 + bX1) / 2, bBot + 14, 10.5, C.muted, 'center', '600');
            ln(g, bX1, 248, cx - cylW / 2, cylBot - 2, '#94a3b8', 8); ln(g, bX1, 248, cx - cylW / 2, cylBot - 2, '#e2e8f0', 4);
            rr(g, cx - cylW / 2, cylTop, cylW, cylBot - cylTop, 8, 'rgba(255,255,255,0.65)', '#64748b', 2.2);
            var waterTop;
            if (m.ok) waterTop = cylBot - (0.22 + 0.62 * pos) * (cylBot - cylTop - 8);
            else if (m.leak) waterTop = cylBot - (0.12 + 0.08 * pos) * (cylBot - cylTop - 8);
            else waterTop = cylBot - (0.12 + 0.04 * pos) * (cylBot - cylTop - 8);
            rr(g, cx - cylW / 2 + 4, waterTop, cylW - 8, cylBot - waterTop - 4, 5, hexA('#38bdf8', 0.45));
            var py = 112 + (1 - pos) * 82;
            rr(g, cx - cylW / 2 + 3, py, cylW - 6, 9, 4, '#475569', '#1e293b', 1.5);
            ln(g, cx, py, cx, 62, '#64748b', 4);
            rr(g, cx - 26, 58, 52, 9, 4, '#94a3b8', '#475569', 1.5);
            var ivx = cx - cylW / 2 + 14, ivy = cylBot - 10;
            ln(g, ivx - 8, ivy, ivx + 8, ivy, '#334155', 3);
            g.save(); g.translate(ivx, ivy); g.rotate(m.inletOpen ? -0.7 : 0); ln(g, 0, 0, 14, 0, C.orange, 3); g.restore();
            txt(g, '进水阀', cx - cylW / 2 - 4, cylBot - 26, 10, C.orange, 'right', '700');
            g.save(); g.translate(cx, py); g.rotate(m.pvOpen ? -0.7 : 0); ln(g, -12, 0, 12, 0, C.purple, 3); g.restore();
            txt(g, '活塞阀', cx + cylW / 2 + 8, py + 16, 10, C.purple, 'left', '700');
            var outX0 = cx + cylW / 2, outY = 112;
            rr(g, outX0, outY, w - 18 - outX0, 9, 4, '#e2e8f0', '#94a3b8', 1.5);
            txt(g, '出水管', w - 18, outY - 12, 10, C.muted, 'right', '600');
            if (m.ok && s.move === 'down') {
              for (var k = 0; k < 3; k++) {
                var ph = (t * 1.8 + k / 3) % 1;
                circ(g, w - 34 - k * 9, outY + 12 + ph * 26, 2.6, '#38bdf8', '#0284c7', 1);
              }
              halo(g, '水流出', w - 30, outY + 48, 11, C.blue, 'center');
            }
            if (m.ok && s.move === 'up') {
              arr(g, cx, waterTop - 4, cx, Math.max(waterTop - 24, py + 12), C.blue, 2.4);
              halo(g, '水上升', cx + 10, (waterTop + py) / 2, 10.5, C.blue, 'left');
            }
            arr(g, (bX0 + bX1) / 2, bTop - 28, (bX0 + bX1) / 2, bTop - 6, C.orange, 2.6);
            halo(g, '大气压', (bX0 + bX1) / 2, bTop - 40, 11, C.orange, 'center');
            if (m.leak) {
              halo(g, '漏气', cx - cylW / 2 + 2, 82, 11, C.red, 'left');
              for (var q = 0; q < 3; q++) { var lp = (t * 1.4 + q / 3) % 1; circ(g, cx - cylW / 2 - 4 - lp * 18, 92 - lp * 14, 2.4, '#fca5a5', '#ef4444', 1); }
            }
            if (m.rev) halo(g, '阀门装反', cx, 82, 11, C.red, 'center');
          txt(g, m.short, 14, 288, 11, m.ok ? C.sub : C.red, 'left', '600');
            txt(g, '大气压把水压上来，不是活塞把水吸上来', 14, 302, 10.5, C.muted, 'left', '600');
          }
        },
        controls: [
          { type: 'buttons', id: 'move', label: '活塞动作', value: 'up', options: [{ label: '上提活塞', value: 'up' }, { label: '下压活塞', value: 'down' }] },
          { type: 'buttons', id: 'leak', label: '接口密封', value: 'sealed', options: [{ label: '密封良好', value: 'sealed' }, { label: '接口漏气', value: 'leak' }] },
          { type: 'buttons', id: 'valve', label: '阀门方向', value: 'normal', options: [{ label: '阀门正常', value: 'normal' }, { label: '阀门装反', value: 'rev' }] }
        ],
        readouts: [
          { label: '活塞动作', value: function (s, m) { return m.move === 'up' ? '上提' : '下压'; } },
          { label: '进水阀', value: function (s, m) { return m.inletOpen ? '打开' : '关闭'; } },
          { label: '活塞阀', value: function (s, m) { return m.pvOpen ? '打开' : '关闭'; } },
          { label: '抽水情况', value: function (s, m) { return m.status; } },
          { label: '原因', value: function (s, m) { return m.hint; } }
        ],
        compute: calc,
        note: '活塞上提时，筒内气压减小，大气压把水压进圆筒，进水阀开、活塞阀关；活塞下压时，进水阀关、活塞阀开，水被挤到活塞上方流出。密封和阀门方向是抽水成功的关键；抽水高度受大气压限制，理论上不超过约 10 m。'
      });
    };

    /* ============================================================
       ph9-l5 流体压强与流速的关系
       ============================================================ */
    DEMOS['ph9-l5'] = function (container, ctx) {
      var SCENE = { paper: '两张纸', wing: '机翼', platform: '站台', boats: '两船' };
      function calc(s) {
        var v = clamp(Number(s.speed) || 0, 0, 20);
        var scene = s.scene || 'paper';
        var effect = scene === 'paper' ? '两张纸向中间靠拢' : (scene === 'wing' ? '机翼受到向上的升力' : (scene === 'platform' ? '人被推向列车' : '两船向中间靠拢'));
        return { v: v, scene: scene, effect: effect, name: SCENE[scene], rel: v * v / 10 };
      }
      return XC_KIT.ui(container, {
        ctx: ctx, mode: 'demo',
        stage: {
          type: 'canvas', height: 300, ariaLabel: '改变流速，切换两张纸、机翼、站台和两船场景，观察流速大处压强小的现象',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            var v = m.v, factor = v / 20, scene = m.scene;
            bg(g, w, h);
            txt(g, '流速越大，压强越小', 14, 20, 14, C.ink, 'left', '800');
            tag(g, m.name, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
            if (scene === 'paper') {
              var cx = w / 2, gap = 56 - factor * 36, tilt = factor * 0.35;
              for (var k = 0; k < 5; k++) {
                var ph = ((t * (0.35 + factor * 1.1) + k / 5) % 1);
                var x = cx - gap / 2 - 24 + ph * (gap + 48);
                var y = 130 + (k - 2) * 16;
                arr(g, x - 14, y, x + 14, y, hexA(C.blue, 0.35 + 0.55 * factor), 1.8);
              }
              g.save(); g.translate(cx - gap / 2 - 10, 166); g.rotate(tilt); rr(g, -10, -64, 20, 128, 6, '#ffffff', '#64748b', 2); g.restore();
              g.save(); g.translate(cx + gap / 2 + 10, 166); g.rotate(-tilt); rr(g, -10, -64, 20, 128, 6, '#ffffff', '#64748b', 2); g.restore();
              arr(g, cx - gap / 2 - 48, 210, cx - gap / 2 - 24, 210, C.orange, 2.6);
              arr(g, cx + gap / 2 + 48, 210, cx + gap / 2 + 24, 210, C.orange, 2.6);
              halo(g, '外侧压强大', cx - gap / 2 - 54, 230, 10.5, C.orange, 'center');
              halo(g, '外侧压强大', cx + gap / 2 + 54, 230, 10.5, C.orange, 'center');
              tag(g, '中间流速大，压强小', cx, 86, '#e0f2fe', '#0369a1', 11, 'center');
              txt(g, '向两张纸中间吹气：纸间流速大、压强小', 14, 272, 11.5, C.sub, 'left', '600');
              txt(g, '外侧气压把两张纸压向中间', 14, 290, 11, C.muted, 'left', '600');
            } else if (scene === 'wing') {
              var cw = w / 2;
              for (var i = 0; i < 3; i++) {
                var wph = ((t * (0.4 + factor * 1.2) + i / 3) % 1);
                var wx = 20 + wph * (w - 40);
                arr(g, wx - 14, 104 + i * 10, wx + 14, 104 + i * 10, hexA(C.blue, 0.35 + 0.55 * factor), 1.8);
              }
              for (var j = 0; j < 2; j++) {
                var wph2 = ((t * (0.25 + factor * 0.7) + j / 2) % 1);
                var wx2 = 20 + wph2 * (w - 40);
                arr(g, wx2 - 14, 212 + j * 12, wx2 + 14, 212 + j * 12, hexA(C.green, 0.35 + 0.55 * factor), 1.8);
              }
              g.beginPath(); g.moveTo(cw - 88, 178); g.quadraticCurveTo(cw - 24, 104, cw + 88, 172); g.quadraticCurveTo(cw + 22, 188, cw - 88, 178); g.closePath();
              g.fillStyle = '#dbeafe'; g.fill(); g.strokeStyle = '#2563EB'; g.lineWidth = 2.2; g.stroke();
              var lift = 22 + factor * 58;
              arr(g, cw, 156, cw, 156 - lift, C.green, 3.2);
              halo(g, '升力', cw + 12, 156 - lift / 2, 12, C.green, 'left');
              tag(g, '上方流速大、压强小', 14, 42, '#e0f2fe', '#0369a1', 11, 'left');
              tag(g, '下方流速小、压强大', 14, 64, '#dcfce7', '#15803d', 11, 'left');
              txt(g, '机翼上凸下平，上下压强差产生向上的升力', 14, 272, 11.5, C.sub, 'left', '600');
              txt(g, '流速越大，升力越大', 14, 290, 11, C.muted, 'left', '600');
            } else if (scene === 'platform') {
              var floorY = 230, lineX = w * 0.56;
              rr(g, 0, floorY, w, 22, 0, '#e2e8f0');
              ln(g, 0, floorY, w, floorY, '#94a3b8', 2.4);
              ln(g, lineX, floorY - 46, lineX, floorY, '#f59e0b', 3);
              txt(g, '安全线', lineX, floorY - 58, 10.5, '#b45309', 'center', '700');
              var trainX = w * 0.66 + Math.sin(t * 1.8) * 3;
              rr(g, trainX, 142, w - 8 - trainX, 84, 14, '#dbeafe', '#2563EB', 2.2);
              rr(g, trainX + 12, 154, w - 32 - trainX, 26, 6, '#93c5fd');
              circ(g, trainX + 26, floorY - 2, 9, '#0f172a', '#94a3b8', 2); circ(g, w - 34, floorY - 2, 9, '#0f172a', '#94a3b8', 2);
              var px = w * 0.33, lean = factor * 0.22;
              g.save(); g.translate(px, floorY); g.rotate(lean);
              circ(g, 0, -82, 10, '#fde68a', '#b45309', 1.6);
              ln(g, 0, -72, 0, -30, '#2563EB', 5);
              ln(g, 0, -30, -9, 0, '#1e40af', 4); ln(g, 0, -30, 9, 0, '#1e40af', 4);
              ln(g, 0, -62, 16, -46, '#1e40af', 3); ln(g, 0, -62, -16, -46, '#1e40af', 3);
              g.restore();
              for (var b = 0; b < 4; b++) {
                var bph = ((t * (0.5 + factor * 1.2) + b / 4) % 1);
                var bx = px + 24 + bph * (trainX - px - 44);
                arr(g, bx - 14, 176 + (b % 2) * 14, bx + 14, 176 + (b % 2) * 14, hexA(C.blue, 0.35 + 0.55 * factor), 1.8);
              }
              arr(g, px - 62, 196, px - 24, 196, C.orange, 2.8);
              halo(g, '大气压', px - 44, 212, 10.5, C.orange, 'center');
              tag(g, '车与人间流速大、压强小', 14, 42, '#e0f2fe', '#0369a1', 11, 'left');
            txt(g, '不是车吸人，是背后大气压把人推向列车', 14, 272, 11.5, C.sub, 'left', '600');
              txt(g, '等车要站在安全线外，不要靠近轨道', 14, 290, 11, C.muted, 'left', '600');
            } else {
              var wy = 196;
              g.fillStyle = 'rgba(56,189,248,0.20)'; g.fillRect(0, wy, w, 70);
              wave(g, 8, w - 8, wy, 2, t, '#0284c7', 2.2);
              var off = 72 - factor * 44;
              var lx = w / 2 - off, rx = w / 2 + off;
              function boat(x) {
                g.beginPath(); g.moveTo(x - 30, wy - 18); g.lineTo(x + 30, wy - 18); g.lineTo(x + 20, wy); g.lineTo(x - 20, wy); g.closePath();
                g.fillStyle = '#f59e0b'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 2; g.stroke();
                ln(g, x, wy - 18, x, wy - 46, '#78350f', 2.4);
                g.beginPath(); g.moveTo(x, wy - 44); g.lineTo(x + 20, wy - 32); g.lineTo(x, wy - 22); g.closePath(); g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1.2; g.stroke();
              }
              boat(lx); boat(rx);
              for (var q = 0; q < 3; q++) {
                var qph = ((t * (0.4 + factor * 1.2) + q / 3) % 1);
                var qx = lx + 32 + qph * (rx - lx - 64);
                arr(g, qx - 10, 170 + (q - 1) * 10, qx + 10, 170 + (q - 1) * 10, hexA(C.blue, 0.35 + 0.55 * factor), 1.8);
              }
              arr(g, lx - 44, 190, lx - 24, 190, C.orange, 2.6); arr(g, rx + 44, 190, rx + 24, 190, C.orange, 2.6);
              tag(g, '中间水流速大、压强小', w / 2, 96, '#e0f2fe', '#0369a1', 11, 'center');
            txt(g, '中间水流速大、压强小', 14, 272, 11.5, C.sub, 'left', '600');
            txt(g, '外侧水压把两船压向中间', 14, 290, 11, C.muted, 'left', '600');
            }
          }
        },
        controls: [
          { type: 'range', id: 'speed', label: '气流（水流）速度', min: 0, max: 20, step: 2, value: 12, unit: ' m/s' },
          { type: 'buttons', id: 'scene', label: '场景', value: 'paper', options: [{ label: '两张纸', value: 'paper' }, { label: '机翼', value: 'wing' }, { label: '站台', value: 'platform' }, { label: '两船', value: 'boats' }] }
        ],
        readouts: [
          { label: '场景', value: function (s, m) { return m.name; } },
          { label: '流速 v', value: function (s, m) { return m.v.toFixed(0); }, unit: 'm/s' },
          { label: '压强差（相对值）', value: function (s, m) { return m.rel.toFixed(1); } },
          { label: '现象', value: function (s, m) { return m.effect; } }
        ],
        compute: calc,
        note: '在气体和液体中，流速越大的位置压强越小。机翼上凸下平，上方流速大、压强小，下方流速小、压强大，产生向上的升力；站台安全线、两船不能并排高速靠近，都是这个道理。等车时要站在安全线外，注意安全。'
      });
    };

  })();
