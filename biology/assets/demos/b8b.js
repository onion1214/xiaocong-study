/* 生物八下 第六单元知识点动画（生物的生殖 / 生物的遗传与变异 / 生物的进化 / 生物多样性及其保护）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff', pink: '#DB2777' };
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  var EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Microsoft YaHei", sans-serif';
  function bg(g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fbfdff'); gr.addColorStop(1, '#eef6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  function txt(g, str, x, y, size, color, align, weight) { g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT; g.fillStyle = color || C.sub; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(String(str), x, y); }
  function halo(g, str, x, y, size, color, align, weight) { g.font = (weight || '800') + ' ' + (size || 12) + 'px ' + FONT; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.94)'; g.strokeText(String(str), x, y); g.fillStyle = color || C.ink; g.fillText(String(str), x, y); }
  function emoji(g, ch, x, y, size) { g.font = (size || 24) + 'px ' + EMOJI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0f172a'; g.fillText(ch, x, y); }
  function rr(g, x, y, w, h, r, fill, stroke, lw) { D.rr(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); } }
  function circ(g, x, y, r, fill, stroke, lw) { D.circle(g, x, y, r, fill, stroke, lw); }
  function ln(g, x1, y1, x2, y2, color, width, dash) { D.line(g, x1, y1, x2, y2, color, width, dash); }
  function arr(g, x1, y1, x2, y2, color, width) { D.arrow(g, x1, y1, x2, y2, color, width); }
  function ellipse(g, x, y, rx, ry, fill, stroke, lw) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); } }
  function leaf(g, x, y, rx, ry, rot, fill, stroke) { g.save(); g.translate(x, y); g.rotate(rot || 0); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = fill || '#86efac'; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } g.restore(); }
  function tag(g, str, x, y, bgc, fg, size, anchor) { size = size || 11; g.font = '700 ' + size + 'px ' + FONT; var tw = g.measureText(str).width, pw = tw + 16, ph = size + 10; var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x); rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe'); txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700'); return pw; }
  function pill(g, str, x, y, ok, anchor) { var size = 10.5; g.font = '700 ' + size + 'px ' + FONT; var tw = g.measureText(str).width, pw = tw + 16, ph = 20; var left = anchor === 'right' ? x - pw : x; rr(g, left, y - ph / 2, pw, ph, ph / 2, ok ? '#dcfce7' : '#fee2e2', ok ? '#86efac' : '#fca5a5', 1.2); txt(g, str, left + pw / 2, y + 0.5, size, ok ? '#166534' : '#b91c1c', 'center', '700'); return pw; }
  function wave(g, x1, x2, y, amp, t, color, width, phase) { g.save(); g.strokeStyle = color || C.blue; g.lineWidth = width || 2; g.beginPath(); for (var x = x1; x <= x2; x += 4) { var yy = y + Math.sin((x - x1) * 0.06 + t * 2.2 + (phase || 0)) * amp; if (x === x1) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); g.restore(); }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function head(g, w, title, sub, tagText) {
    txt(g, title, 14, 20, 14, C.ink, 'left', '800');
    if (tagText) {
      g.font = '700 11px ' + FONT; var tw = g.measureText(tagText).width + 16;
      if (w - tw - 12 > 14 + title.length * 14 + 8) tag(g, tagText, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right');
    }
    if (sub) txt(g, sub, 14, 39, 11, C.sub, 'left', '600');
  }
  function foot(g, str, w, h, color) {
    g.font = '700 11px ' + FONT;
    var lines = [], cur = '';
    for (var i = 0; i < str.length; i++) { var test = cur + str[i]; if (g.measureText(test).width > w - 28 && cur) { lines.push(cur); cur = str[i]; } else cur = test; }
    if (cur) lines.push(cur);
    var y0 = h - 10 - (lines.length - 1) * 15;
    for (var j = 0; j < lines.length; j++) txt(g, lines[j], w / 2, y0 + j * 15, 11, color || C.ink, 'center', '700');
  }
  function fishShape(g, x, y, s, color) { g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, 0, 18 * s, 10 * s, 0, 0, Math.PI * 2); g.fillStyle = color; g.fill(); g.beginPath(); g.moveTo(-16 * s, 0); g.lineTo(-28 * s, -9 * s); g.lineTo(-28 * s, 9 * s); g.closePath(); g.fill(); circ(g, 8 * s, -2 * s, 2.2 * s, '#0f172a'); g.restore(); }

  /* ============================================================
     b8b-u6-ch1-l1 无性生殖：生殖方式对照
     ============================================================ */
  DEMOS['b8b-u6-ch1-l1'] = function (container, ctx) {
    var INFO = {
      bacteria: { way: '分裂生殖', source: '一个母体分裂成两个新个体', trait: '只具有母体的遗传特性' },
      yeast: { way: '出芽生殖', source: '母体上长出芽体，芽体长大后脱离母体', trait: '只具有母体的遗传特性' },
      mushroom: { way: '孢子生殖', source: '母体产生孢子，孢子发育成新个体', trait: '只具有母体的遗传特性' },
      potato: { way: '营养生殖', source: '用茎（块茎）繁殖', trait: '只具有母体的遗传特性' },
      cutting: { way: '营养生殖·扦插', source: '剪取枝条插入土中，生根长成新植株', trait: '与母体性状相同' },
      graft: { way: '营养生殖·嫁接', source: '接穗接到砧木上，两部分长成完整植株', trait: '表现接穗的性状' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '切换细菌、酵母菌、蘑菇、马铃薯、扦插和嫁接，观察无性生殖的方式',
        draw: function (g, w, h, s, t) {
          var info = INFO[s.mode] || INFO.bacteria;
          bg(g, w, h);
          head(g, w, '无性生殖方式对照', '不经过两性生殖细胞结合，由母体直接产生新个体', '无性生殖');
          var cx = w / 2, cy = 142;
          if (s.mode === 'bacteria') {
            txt(g, '细菌', cx, 76, 13, C.ink, 'center', '800');
            var ph = (t * 0.45) % 1;
            if (ph < 0.58) {
              var k = ease(ph / 0.58); var ww = lerp(56, 94, k);
              rr(g, cx - ww / 2, cy - 15, ww, 30, 15, '#86efac', '#15803d', 2);
              circ(g, cx - ww / 4, cy, 2.6, '#15803d'); circ(g, cx + ww / 4, cy, 2.6, '#15803d');
              if (k > 0.5) { ln(g, cx, cy - 13, cx, cy - 4, '#15803d', 2); ln(g, cx, cy + 4, cx, cy + 13, '#15803d', 2); }
              txt(g, '1 个母体', cx, cy + 40, 11, C.sub, 'center', '700');
            } else {
              var sep = ease((ph - 0.58) / 0.42) * 26;
              [-1, 1].forEach(function (d) { var x = cx + d * (26 + sep) - 25; rr(g, x, cy - 14, 50, 28, 14, '#86efac', '#15803d', 2); circ(g, x + 14, cy, 2.4, '#15803d'); circ(g, x + 31, cy, 2.4, '#15803d'); });
              txt(g, '2 个新个体', cx, cy + 40, 11, C.sub, 'center', '700');
            }
          } else if (s.mode === 'yeast') {
            txt(g, '酵母菌', cx, 76, 13, C.ink, 'center', '800');
            var ph = (t * 0.4) % 1;
            var budR = lerp(5, 16, ease(clamp(ph / 0.68, 0, 1)));
            var off = ph > 0.78 ? (ph - 0.78) * 46 : 0;
            g.save(); g.translate(cx - 30, cy); g.beginPath(); g.ellipse(0, 0, 44, 32, 0, 0, Math.PI * 2); g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 2; g.stroke(); circ(g, -8, -2, 7, '#b45309'); g.restore();
            circ(g, cx + 30 + off, cy - 4, budR, '#fef3c7', '#b45309', 2);
            circ(g, cx + 30 + off, cy - 4, Math.max(1.6, budR * 0.34), '#b45309');
            txt(g, off > 0 ? '芽体长大后脱离母体' : '母体上长出芽体', cx, cy + 54, 11, C.sub, 'center', '700');
          } else if (s.mode === 'mushroom') {
            txt(g, '蘑菇（真菌）', cx, 76, 13, C.ink, 'center', '800');
            rr(g, cx - 80, cy + 44, 160, 12, 6, '#e2e8f0');
            rr(g, cx - 11, cy - 4, 22, 50, 9, '#f5f5f4', '#a8a29e', 2);
            g.beginPath(); g.arc(cx, cy - 2, 56, Math.PI, 0); g.closePath(); g.fillStyle = '#fca5a5'; g.fill(); g.strokeStyle = '#b91c1c'; g.lineWidth = 2; g.stroke();
            for (var i = 0; i < 7; i++) { var a = Math.PI + (i + 0.5) * Math.PI / 7; circ(g, cx + Math.cos(a) * 36, cy - 2 + Math.sin(a) * 22, 4, '#fee2e2'); }
            for (var j = 0; j < 12; j++) { var sp = (t * 0.22 + j / 12) % 1; var sx = cx + Math.sin(j * 2.3) * (26 + sp * 80); var sy = cy + 12 + sp * 66; circ(g, sx, sy, 2.2, '#dc2626'); }
            txt(g, '孢子', cx + 84, cy + 64, 11, '#b91c1c', 'center', '700');
          } else if (s.mode === 'potato') {
            txt(g, '马铃薯', cx, 76, 13, C.ink, 'center', '800');
            rr(g, cx - 88, cy + 24, 176, 42, 14, '#d6b98c', '#a16207', 2);
            g.save(); g.translate(cx, cy + 26); g.beginPath(); g.ellipse(0, 0, 46, 27, 0, 0, Math.PI * 2); g.fillStyle = '#d9a066'; g.fill(); g.strokeStyle = '#92400e'; g.lineWidth = 2; g.stroke(); circ(g, -18, -4, 3, '#92400e'); circ(g, 8, 5, 3, '#92400e'); circ(g, 24, -6, 3, '#92400e'); g.restore();
            var k = ease(clamp(((t * 0.3) % 1) / 0.85, 0, 1)); var sy = cy + 10 - 58 * k;
            ln(g, cx - 8, cy + 10, cx - 8, sy, '#15803d', 3);
            leaf(g, cx - 8, sy, 16, 8, -0.5, '#86efac', '#15803d'); leaf(g, cx - 8, sy, 16, 8, 0.5, '#86efac', '#15803d');
            txt(g, '芽眼长出新苗', cx, cy + 84, 11, C.sub, 'center', '700');
          } else if (s.mode === 'cutting') {
            txt(g, '扦插（月季枝条）', cx, 76, 13, C.ink, 'center', '800');
            rr(g, cx - 88, cy + 44, 176, 28, 10, '#d6b98c', '#a16207', 2);
            rr(g, cx - 6, cy - 62, 12, 108, 6, '#15803d', '#166534', 2);
            leaf(g, cx + 8, cy - 44, 18, 8, -0.6, '#86efac', '#15803d'); leaf(g, cx - 8, cy - 28, 18, 8, 0.6, '#86efac', '#15803d');
            var k = ease(clamp(((t * 0.3) % 1) / 0.85, 0, 1));
            for (var i = 0; i < 5; i++) { var a = -0.9 + i * 0.45; var len = 14 + 24 * k; ln(g, cx, cy + 44, cx + Math.sin(a) * len, cy + 44 + Math.cos(a) * len * 0.8, '#a16207', 1.8); }
            ln(g, cx - 8, cy + 44, cx + 8, cy + 38, '#166534', 2.5);
            txt(g, '下端斜切', cx + 14, cy + 58, 10.5, C.sub, 'left', '700');
            txt(g, '上端平切', cx + 14, cy - 64, 10.5, C.sub, 'left', '700');
          } else {
            txt(g, '嫁接', cx, 76, 13, C.ink, 'center', '800');
            rr(g, cx - 90, cy + 52, 180, 24, 10, '#d6b98c', '#a16207', 2);
            rr(g, cx - 11, cy - 6, 22, 62, 8, '#a16207', '#78350f', 2);
            rr(g, cx - 10, cy - 76, 20, 68, 8, '#15803d', '#166534', 2);
            leaf(g, cx + 12, cy - 58, 18, 8, -0.5, '#86efac', '#15803d'); leaf(g, cx - 12, cy - 44, 18, 8, 0.5, '#86efac', '#15803d');
            var pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
            rr(g, cx - 15, cy - 12, 30, 12, 4, hexA('#facc15', 0.65 + 0.35 * pulse), '#ca8a04', 1.5);
            arr(g, cx + 62, cy - 6, cx + 18, cy - 6, C.orange, 2);
            txt(g, '形成层对齐', cx + 66, cy - 6, 10.5, '#b45309', 'left', '800');
            txt(g, '接穗', cx + 14, cy - 62, 11, C.green, 'left', '800');
            txt(g, '砧木', cx + 14, cy + 36, 11, '#92400e', 'left', '800');
          }
          foot(g, info.way + '：' + info.source, w, h, C.green);
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '生殖方式', value: 'bacteria', options: [
          { label: '细菌', value: 'bacteria' }, { label: '酵母菌', value: 'yeast' }, { label: '蘑菇', value: 'mushroom' }, { label: '马铃薯', value: 'potato' }, { label: '扦插', value: 'cutting' }, { label: '嫁接', value: 'graft' }
        ] }
      ],
      readouts: [
        { label: '生殖方式', value: function (s, m) { return m.way; } },
        { label: '新个体来源', value: function (s, m) { return m.source; } },
        { label: '是否经过精卵结合', value: '不经过' },
        { label: '后代遗传特性', value: function (s, m) { return m.trait; } }
      ],
      compute: function (s) { var i = INFO[s.mode] || INFO.bacteria; return { way: i.way, source: i.source, trait: i.trait }; },
      note: '无性生殖不经过两性生殖细胞结合，由母体直接产生新个体；后代只具有母体的遗传特性，繁殖快，能保持母体的优良性状。'
    });
  };

  /* ============================================================
     b8b-u6-ch1-l2 植物的扦插或嫁接：操作台
     ============================================================ */
  DEMOS['b8b-u6-ch1-l2'] = function (container, ctx) {
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '选择扦插或嫁接，调整切口和形成层位置，观察能否成活',
        draw: function (g, w, h, s, t) {
          bg(g, w, h);
          head(g, w, '扦插与嫁接操作台', '切换操作，看看怎样更容易成活', '无性生殖');
          var cx = w / 2, cy = 150;
          if (s.mode === 'graft') {
            var good = s.align === 'good';
            rr(g, cx - 92, cy + 58, 184, 24, 10, '#d6b98c', '#a16207', 2);
            rr(g, cx - 12, cy - 4, 24, 64, 8, '#a16207', '#78350f', 2);
            rr(g, cx - 11, cy - 82, 22, 78, 8, good ? '#15803d' : '#84a36b', '#166534', 2);
            leaf(g, cx + 13, cy - 62, 19, 8, -0.5, good ? '#86efac' : '#c7d2a3', '#15803d');
            leaf(g, cx - 13, cy - 44, 19, 8, 0.5, good ? '#86efac' : '#c7d2a3', '#15803d');
            if (good) {
              var pulse = 0.5 + 0.5 * Math.sin(t * 3);
              rr(g, cx - 15, cy - 12, 30, 12, 4, hexA('#facc15', 0.55 + 0.45 * pulse), '#ca8a04', 1.5);
              arr(g, cx + 66, cy - 6, cx + 20, cy - 6, C.orange, 2);
              txt(g, '形成层对齐', cx + 70, cy - 6, 10.5, '#b45309', 'left', '800');
              var k = ease(clamp(((t * 0.35) % 1) / 0.8, 0, 1));
              ln(g, cx, cy - 82, cx, cy - 82 - 16 * k, '#166534', 3);
              leaf(g, cx, cy - 82 - 16 * k, 12, 6, -0.5, '#86efac', '#15803d'); leaf(g, cx, cy - 82 - 16 * k, 12, 6, 0.5, '#86efac', '#15803d');
            } else {
              ln(g, cx - 15, cy - 8, cx - 2, cy - 8, '#0ea5e9', 3);
              ln(g, cx + 4, cy + 2, cx + 17, cy + 2, '#0ea5e9', 3);
              arr(g, cx + 66, cy - 4, cx + 22, cy + 2, C.red, 2);
              txt(g, '形成层错位', cx + 70, cy - 4, 10.5, C.red, 'left', '800');
              ln(g, cx - 10, cy - 18, cx + 10, cy + 8, C.red, 2.5); ln(g, cx + 10, cy - 18, cx - 10, cy + 8, C.red, 2.5);
            }
            txt(g, '接穗', cx - 16, cy - 64, 11, C.green, 'right', '800');
            txt(g, '砧木', cx - 16, cy + 36, 11, '#92400e', 'right', '800');
            txt(g, good ? '形成层紧密结合 → 易成活' : '形成层没对齐 → 难成活', cx, h - 42, 12, good ? C.green : C.red, 'center', '800');
          } else {
            var good = s.cut === 'good', flat = s.cut === 'flat', flip = s.cut === 'flip';
            rr(g, cx - 94, cy + 46, 188, 30, 10, '#d6b98c', '#a16207', 2);
            rr(g, cx - 7, cy - 64, 14, 114, 7, flip ? '#84a36b' : '#15803d', '#166534', 2);
            if (flip) {
              leaf(g, cx + 12, cy + 20, 20, 8, 1.1, '#c7d2a3', '#84a36b'); leaf(g, cx - 12, cy + 30, 20, 8, -1.1, '#c7d2a3', '#84a36b');
            } else {
              leaf(g, cx + 12, cy - 42, 20, 8, -0.55, good ? '#86efac' : '#c7d2a3', '#15803d'); leaf(g, cx - 12, cy - 24, 20, 8, 0.55, good ? '#86efac' : '#c7d2a3', '#15803d');
            }
            ln(g, cx - 9, cy - 64, cx + 9, cy - 64, '#166534', 2.5);
            if (good) ln(g, cx - 9, cy + 48, cx + 9, cy + 40, '#166534', 2.5); else ln(g, cx - 9, cy + 48, cx + 9, cy + 48, '#166534', 2.5);
            if (good) {
              var k = ease(clamp(((t * 0.3) % 1) / 0.85, 0, 1));
              for (var i = 0; i < 6; i++) { var a = -0.95 + i * 0.38; var len = 10 + 28 * k; ln(g, cx, cy + 46, cx + Math.sin(a) * len, cy + 46 + Math.cos(a) * len * 0.8, '#a16207', 1.8); }
            } else if (flat) {
              for (var j = 0; j < 2; j++) { ln(g, cx - 6 + j * 12, cy + 46, cx - 6 + j * 12, cy + 60, '#a16207', 1.6); }
            }
            txt(g, '上端平切', cx + 16, cy - 64, 10.5, C.sub, 'left', '700');
            txt(g, good ? '下端斜切' : '下端平切', cx + 16, cy + 44, 10.5, C.sub, 'left', '700');
            txt(g, good ? '吸水多、失水少 → 易成活' : (flat ? '吸水少、易失水 → 成活率低' : '芽朝下、难生根 → 难成活'), cx, h - 42, 12, good ? C.green : (flat ? C.orange : C.red), 'center', '800');
          }
          foot(g, s.mode === 'graft' ? '嫁接：接穗与砧木的形成层紧密结合；嫁接后植株表现接穗的性状。' : '扦插：下端斜切吸水多、上端平切失水少，保留少量叶并遮阴保湿。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '操作类型', value: 'cutting', options: [{ label: '扦插', value: 'cutting' }, { label: '嫁接', value: 'graft' }] },
        { type: 'buttons', id: 'cut', label: '扦插切口处理', value: 'good', options: [{ label: '下斜上平', value: 'good' }, { label: '上下平切', value: 'flat' }, { label: '上下颠倒', value: 'flip' }] },
        { type: 'buttons', id: 'align', label: '嫁接管护', value: 'good', options: [{ label: '形成层对齐', value: 'good' }, { label: '形成层错位', value: 'bad' }] }
      ],
      readouts: [
        { label: '当前操作', value: function (s) { return s.mode === 'graft' ? '嫁接' : '扦插'; } },
        { label: '成活判断', value: function (s, m) { return m.status; } },
        { label: '关键原因', value: function (s, m) { return m.reason; } },
        { label: '后代性状', value: function (s, m) { return m.trait; } }
      ],
      compute: function (s) {
        var isCut = s.mode !== 'graft'; var status, reason;
        if (isCut) {
          if (s.cut === 'good') { status = '易成活'; reason = '下端斜切吸水多，上端平切失水少'; }
          else if (s.cut === 'flat') { status = '成活率低'; reason = '下端平切吸水面积小，容易失水'; }
          else { status = '难成活'; reason = '上下端颠倒，芽朝下难生长'; }
        } else {
          if (s.align === 'good') { status = '易成活'; reason = '接穗与砧木的形成层紧密结合'; }
          else { status = '难成活'; reason = '形成层错位，两部分无法愈合'; }
        }
        return { status: status, reason: reason, trait: isCut ? '与母体性状相同' : '表现接穗的性状' };
      },
      note: '扦插：下端斜切、上端平切，保留少量叶并遮阴保湿；嫁接：接穗与砧木的形成层紧密结合，嫁接后植株表现接穗的性状。'
    });
  };

  /* ============================================================
     b8b-u6-ch1-l3 有性生殖：从开花到受精
     ============================================================ */
  DEMOS['b8b-u6-ch1-l3'] = function (container, ctx) {
    var AN = {
      flower: { name: '桃花', fert: '花粉管输送精子，在胚珠内受精', dev: '受精卵→胚→种子', tips: ['传粉是受精的前提：花粉落到柱头上', '花粉管把精子送到胚珠', '精子与卵细胞结合成受精卵'], foot: '桃花：开花→传粉→受精→结果；受精卵发育成胚，子房发育成果实。' },
      frog: { name: '青蛙', fert: '体外受精（水中）', dev: '卵生', tip: '生殖离不开水', foot: '青蛙：体外受精、卵生，生殖过程离不开水。' },
      chicken: { name: '鸡', fert: '体内受精', dev: '卵生（有卵壳保护）', tip: '体内受精、卵生，摆脱对水的依赖', foot: '鸡：体内受精、卵生，卵壳保护胚胎，生殖摆脱了对水的依赖。' },
      pig: { name: '猪', fert: '体内受精', dev: '胎生、哺乳', tip: '胎生、哺乳，后代成活率高', foot: '猪：体内受精、胎生、哺乳，后代成活率高。' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '观察桃花传粉、花粉管和受精过程，并比较青蛙、鸡、猪的受精和发育方式',
        draw: function (g, w, h, s, t) {
          bg(g, w, h);
          head(g, w, '从开花到受精', '点一点环节，看花粉怎样与卵细胞结合', '有性生殖');
          var cx = w / 2, cy = 160;
          if (s.scene === 'flower') {
            var step = Number(s.step) || 0;
            for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; leaf(g, cx + Math.cos(a) * 52, cy - 8 + Math.sin(a) * 42, 34, 18, a, '#fbcfe8', '#f472b6'); }
            ln(g, cx, cy - 56, cx, cy + 18, '#15803d', 5);
            circ(g, cx, cy - 58, 9, '#86efac', '#15803d', 2);
            ellipse(g, cx, cy + 30, 22, 26, '#bbf7d0', '#15803d', 2);
            circ(g, cx, cy + 30, 9, '#fde68a', '#ca8a04', 1.5);
            [-1, 1].forEach(function (d) { ln(g, cx + d * 34, cy + 8, cx + d * 56, cy - 30, '#65a30d', 2.5); circ(g, cx + d * 58, cy - 34, 8, '#facc15', '#ca8a04', 1.5); });
            txt(g, '花药', cx - 70, cy - 42, 10.5, C.sub, 'right', '700');
            txt(g, '柱头', cx + 14, cy - 58, 10.5, C.sub, 'left', '700');
            txt(g, '子房', cx + 26, cy + 30, 10.5, C.sub, 'left', '700');
            txt(g, '胚珠', cx - 26, cy + 34, 10.5, C.sub, 'right', '700');
            if (step === 0) {
              var ph = (t * 0.5) % 1;
              for (var j = 0; j < 4; j++) { var p = (ph + j * 0.25) % 1; circ(g, cx - 58 + p * 58 + Math.sin(j * 2) * 4, cy - 34 + p * 22, 3, '#f59e0b'); }
              txt(g, '传粉：花粉落到柱头上', cx, h - 46, 12, C.purple, 'center', '800');
            } else if (step === 1) {
              var k = ease(clamp(((t * 0.45) % 1) / 0.9, 0, 1));
              ln(g, cx, cy - 50, cx, cy - 50 + 76 * k, '#16a34a', 3);
              circ(g, cx, cy - 50 + 76 * k, 4, '#f59e0b');
              txt(g, '花粉管伸长，把精子送到胚珠', cx, h - 46, 12, C.green, 'center', '800');
            } else {
              var pulse = 0.5 + 0.5 * Math.sin(t * 4);
              circ(g, cx, cy + 30, 14 + pulse * 4, hexA('#f59e0b', 0.25));
              circ(g, cx, cy + 30, 6, '#f59e0b');
              txt(g, '精子 + 卵细胞 → 受精卵', cx, h - 46, 12, C.orange, 'center', '800');
            }
          } else if (s.scene === 'frog') {
            rr(g, 14, 70, w - 28, h - 130, 16, '#dbeafe', '#93c5fd', 2);
            wave(g, 24, w - 24, 96, 3, t, '#60a5fa', 2);
            emoji(g, '🐸', cx - w * 0.22, 150, 44);
            for (var i2 = 0; i2 < 6; i2++) { var ex = cx - 10 + (i2 % 3) * 34, ey = 172 + Math.floor(i2 / 3) * 26; circ(g, ex, ey, 8, '#fef9c3', '#ca8a04', 1.5); circ(g, ex, ey, 2.5, '#92400e'); }
            for (var j2 = 0; j2 < 6; j2++) { var ph2 = (t * 0.4 + j2 / 6) % 1; var sx = cx + 40 + Math.sin(j2 * 1.7) * 30; var sy = 208 - ph2 * 50; ln(g, sx, sy, sx + 6, sy + 5, C.blue, 1.6); }
            txt(g, '青蛙：体外受精（水中）· 卵生', cx, h - 44, 12, C.blue, 'center', '800');
          } else if (s.scene === 'chicken') {
            emoji(g, '🐔', cx - w * 0.22, 152, 48);
            ellipse(g, cx + 18, 160, 54, 66, '#fff7ed', '#d6d3d1', 2.5);
            circ(g, cx + 18, 168, 26, '#fde68a', '#ca8a04', 2);
            circ(g, cx + 30, 158, 7, '#f59e0b'); circ(g, cx + 30, 158, 3, '#b45309');
            txt(g, '卵黄', cx + 18, 208, 10.5, '#b45309', 'center', '700');
            txt(g, '胚盘', cx + 30, 138, 10.5, '#b45309', 'center', '700');
            txt(g, '鸡：体内受精 · 卵生（卵壳保护）', cx, h - 44, 12, C.orange, 'center', '800');
          } else {
            emoji(g, '🐷', cx - w * 0.2, 154, 52);
            circ(g, cx + 22, 164, 40, '#fbcfe8', '#db2777', 2);
            circ(g, cx + 22, 168, 14 + Math.sin(t * 2) * 1.5, '#fce7f3', '#db2777', 1.5);
            txt(g, '胎儿', cx + 22, 168, 10.5, '#9d174d', 'center', '800');
            txt(g, '猪：体内受精 · 胎生、哺乳', cx, h - 44, 12, C.pink, 'center', '800');
          }
          foot(g, AN[s.scene].foot, w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '场景', value: 'flower', options: [{ label: '桃花', value: 'flower' }, { label: '青蛙', value: 'frog' }, { label: '鸡', value: 'chicken' }, { label: '猪', value: 'pig' }] },
        { type: 'buttons', id: 'step', label: '桃花受精环节', value: 0, options: [{ label: '传粉', value: 0 }, { label: '花粉管', value: 1 }, { label: '受精', value: 2 }] }
      ],
      readouts: [
        { label: '当前场景', value: function (s, m) { return m.name; } },
        { label: '受精方式', value: function (s, m) { return m.fert; } },
        { label: '发育方式', value: function (s, m) { return m.dev; } },
        { label: '关键提示', value: function (s, m) { return m.tip; } }
      ],
      compute: function (s) { var a = AN[s.scene] || AN.flower; var step = Number(s.step) || 0; return { name: a.name, fert: a.fert, dev: a.dev, tip: s.scene === 'flower' ? a.tips[step] : a.tip }; },
      note: '有性生殖经过精子与卵细胞结合形成受精卵，后代具有双亲的遗传特性；桃花经过开花、传粉、受精、结果，动物有体外受精与体内受精、卵生与胎生之分。'
    });
  };

  /* ============================================================
     b8b-u6-ch1-l4 设计并制作装置，饲养一种动物
     ============================================================ */
  DEMOS['b8b-u6-ch1-l4'] = function (container, ctx) {
    var CFG = {
      silkworm: { name: '家蚕', tMin: 22, tMax: 28, hMin: 60, hMax: 80, tIdeal: '22~28 ℃', hIdeal: '60%~80%', tip: '通风、避光，喂新鲜桑叶，及时清理蚕粪' },
      fish: { name: '金鱼', tMin: 18, tMax: 26, hMin: null, hMax: null, tIdeal: '18~26 ℃', hIdeal: '—', tip: '清洁的水、足够氧气，定期换水' },
      egg: { name: '鸡卵孵化', tMin: 37, tMax: 38, hMin: 55, hMax: 65, tIdeal: '37~38 ℃', hIdeal: '55%~65%', tip: '恒温恒湿、通风，每天翻蛋 2~3 次' }
    };
    function calc(s) {
      var c = CFG[s.animal] || CFG.silkworm;
      var temp = Number(s.temp), hum = Number(s.humid), vent = s.vent === 'on';
      var issues = [];
      if (temp < c.tMin) issues.push('温度偏低'); else if (temp > c.tMax) issues.push('温度偏高');
      if (c.hMin != null) { if (hum < c.hMin) issues.push('湿度偏低'); else if (hum > c.hMax) issues.push('湿度偏高'); }
      if (!vent) issues.push(s.animal === 'fish' ? '缺氧' : '通风不足');
      return { c: c, temp: temp, hum: hum, vent: vent, ok: issues.length === 0, status: issues.length ? issues.join('、') : '状态良好', advice: issues.length ? '调整：' + issues.join('、') + '；适宜温度 ' + c.tIdeal + (c.hIdeal !== '—' ? '、湿度 ' + c.hIdeal : '') : c.tip };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '选择家蚕、金鱼或鸡卵孵化，调节温度、湿度和通风，看小动物能否健康生长',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var bx = 14, by = 56, bw = w - 28, bh = h - 112; var cx = w / 2;
          bg(g, w, h);
          head(g, w, '饲养装置设计台', '调节温度、湿度和通风，看小动物能否健康生长', '综合实践');
          rr(g, bx, by, bw, bh, 16, '#ffffff', '#cbd5e1', 2);
          for (var i = 0; i < 6; i++) circ(g, bx + 22 + i * (bw - 44) / 5, by + 11, 3.2, m.vent ? '#93c5fd' : '#cbd5e1');
          if (m.vent) { for (var j = 0; j < 4; j++) arr(g, bx + 26 + j * (bw - 52) / 3, by + 2, bx + 26 + j * (bw - 52) / 3, by - 8, '#60a5fa', 1.4); }
          else { ln(g, bx + 10, by + 7, bx + bw - 10, by + 7, '#94a3b8', 4); txt(g, '盖住了', bx + bw - 14, by + 18, 10, C.red, 'right', '800'); }
          pill(g, '温度 ' + m.temp + ' ℃', bx + 12, by + 28, m.temp >= m.c.tMin && m.temp <= m.c.tMax, 'left');
          pill(g, '湿度 ' + (m.c.hMin == null ? '—' : m.hum + ' %'), bx + bw - 12, by + 28, m.c.hMin == null || (m.hum >= m.c.hMin && m.hum <= m.c.hMax), 'right');
          txt(g, m.ok ? '状态良好' : m.status, bx + 14, by + bh - 12, 11, m.ok ? C.green : C.red, 'left', '800');
          if (s.animal === 'fish') {
            rr(g, bx + 12, by + 46, bw - 24, bh - 76, 12, '#dbeafe', '#93c5fd', 2);
            rr(g, bx + 14, by + 54, bw - 28, bh - 88, 10, hexA('#60a5fa', 0.22));
            var fy = by + 88;
            fishShape(g, bx + 40 + Math.sin(t * 1.2) * 10, fy, 0.9, '#fb923c');
            fishShape(g, bx + bw - 54 + Math.sin(t * 1.1 + 2) * 10, fy + 24, 0.75, '#f472b6');
            if (bw > 210) fishShape(g, bx + bw / 2 + Math.sin(t * 1.3 + 4) * 12, fy + 44, 0.65, '#facc15');
            if (m.vent) { for (var b = 0; b < 5; b++) { var bp = (t * 0.5 + b / 5) % 1; circ(g, bx + 26 + b * 14, by + bh - 42 - bp * 46, 2.2, hexA('#3b82f6', 0.7)); } }
            else txt(g, '缺氧', cx, by + 68, 11, C.red, 'center', '800');
            for (var p = 0; p < 3; p++) leaf(g, bx + 30 + p * 12, by + bh - 52, 6, 16, 0.3 * p, '#34d399', '#059669');
          } else if (s.animal === 'egg') {
            rr(g, bx + 12, by + 46, bw - 24, bh - 76, 12, '#fff7ed', '#fed7aa', 2);
            for (var e = 0; e < 6; e++) { var ex = bx + 32 + (e % 3) * (bw - 64) / 2; var ey = by + 78 + Math.floor(e / 3) * 30; ellipse(g, ex, ey, 13, 17, '#fffdf5', '#d6d3d1', 1.5); }
            if (m.temp >= m.c.tMin && m.temp <= m.c.tMax) { circ(g, cx, by + 58, 7, '#fde68a', '#f59e0b', 1.5); for (var r = 0; r < 5; r++) { var ra = Math.PI * (0.15 + r * 0.175); ln(g, cx + Math.cos(ra) * 10, by + 58 + Math.sin(ra) * 10, cx + Math.cos(ra) * 15, by + 58 + Math.sin(ra) * 15, '#f59e0b', 1.5); } }
            if (m.ok && ((t * 0.25) % 1) > 0.35) emoji(g, '🐣', bx + bw - 36, by + bh - 46, 26);
          } else {
            rr(g, bx + 16, by + bh - 42, bw - 32, 12, 5, '#f1f5f9', '#cbd5e1', 1);
            var leafY = by + 92;
            leaf(g, bx + 48, leafY, 30, 13, -0.25, m.ok ? '#86efac' : '#c7d2a3', '#15803d');
            leaf(g, cx, leafY + 14, 32, 14, 0.1, m.ok ? '#86efac' : '#c7d2a3', '#15803d');
            leaf(g, bx + bw - 48, leafY, 30, 13, 0.25, m.ok ? '#86efac' : '#c7d2a3', '#15803d');
            var sws = [[bx + 52, leafY + 15], [cx - 4, leafY + 30], [bx + bw - 52, leafY + 15]];
            for (var k = 0; k < 3; k++) { var sx = sws[k][0] + Math.sin(t * 1.5 + k) * 5; var yy = sws[k][1]; rr(g, sx - 16, yy - 5, 30, 10, 5, '#fefce8', '#a8a29e', 1.5); circ(g, sx + 14, yy, 4.5, '#fefce8', '#a8a29e', 1.2); circ(g, sx + 16, yy - 1, 1.1, '#57534e'); }
            txt(g, '桑叶', bx + 48, leafY - 20, 10, m.ok ? C.green : C.muted, 'center', '700');
            txt(g, '家蚕', cx, leafY + 52, 10, C.sub, 'center', '700');
            if (!m.ok) txt(g, m.status, cx, by + 68, 10.5, C.red, 'center', '800');
          }
          foot(g, '先了解动物习性，再设计装置：通风、温度、湿度、清洁都要合适；发现异常及时改进。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'animal', label: '饲养对象', value: 'silkworm', options: [{ label: '家蚕', value: 'silkworm' }, { label: '金鱼', value: 'fish' }, { label: '鸡卵孵化', value: 'egg' }] },
        { type: 'range', id: 'temp', label: '温度', min: 10, max: 45, step: 1, value: 25, unit: ' ℃' },
        { type: 'range', id: 'humid', label: '湿度', min: 20, max: 95, step: 5, value: 70, unit: ' %' },
        { type: 'buttons', id: 'vent', label: '通风', value: 'on', options: [{ label: '开', value: 'on' }, { label: '关', value: 'off' }] }
      ],
      readouts: [
        { label: '饲养对象', value: function (s, m) { return m.c.name; } },
        { label: '适宜温度', value: function (s, m) { return m.c.tIdeal; } },
        { label: '适宜湿度', value: function (s, m) { return m.c.hIdeal; } },
        { label: '当前状态', value: function (s, m) { return m.status; } },
        { label: '建议', value: function (s, m) { return m.advice; } }
      ],
      compute: function (s) { return calc(s); },
      note: '饲养装置要通风、温度湿度适宜、方便清洁；不同动物习性不同，装置和饲养方法也不同，养之前先了解它。'
    });
  };

  /* ============================================================
     b8b-u6-ch2-l1 基因与生物性状的关系：性状与基因对照
     ============================================================ */
  DEMOS['b8b-u6-ch2-l1'] = function (container, ctx) {
    var TRAITS = {
      peaD: { name: '豌豆（高茎基因 D）', gene: 'D（显性基因）', good: '茎高、叶绿', bad: '植株变弱、发黄，但基因没变' },
      pead: { name: '豌豆（矮茎基因 d）', gene: 'd（隐性基因）', good: '茎矮、叶绿', bad: '植株更矮小、发黄' },
      radish: { name: '萝卜（同一品种）', gene: '基因相同', good: '地上绿色、地下白色', bad: '地上发黄（遮光）、地下白色' },
      mouseT: { name: '转基因小鼠', gene: '转入生长激素基因', good: '体型明显偏大', bad: '体型偏小，但仍比普通小鼠大' },
      mouseN: { name: '普通小鼠', gene: '无生长激素转基因', good: '体型正常', bad: '体型偏小' }
    };
    function envText(s) {
      var good = s.env === 'good';
      if (s.trait === 'radish') return good ? '适宜：光照充足' : '不利：遮光';
      if (s.trait === 'mouseT' || s.trait === 'mouseN') return good ? '适宜：营养充足' : '不利：营养不足';
      return good ? '适宜：光照充足、土壤肥沃' : '不利：缺光、土壤贫瘠';
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '点一点豌豆、萝卜和小鼠，切换环境条件，观察性状怎样变化',
        draw: function (g, w, h, s, t) {
          var info = TRAITS[s.trait] || TRAITS.peaD; var good = s.env === 'good'; var cx = w / 2;
          bg(g, w, h);
          head(g, w, '性状与基因对照', '点一点对象，再切换环境条件', '基因控制性状');
          if (good) { emoji(g, '☀️', w - 30, 68, 24); txt(g, '适宜环境', w - 52, 68, 10.5, C.green, 'right', '700'); }
          else { emoji(g, '☁️', w - 30, 68, 24); txt(g, '不利环境', w - 52, 68, 10.5, C.red, 'right', '700'); }
          if (s.trait === 'peaD' || s.trait === 'pead') {
            var tall = s.trait === 'peaD'; var hgt = (tall ? 108 : 56) * (good ? 1 : 0.72); var baseY = 214;
            rr(g, cx - 36, baseY, 72, 22, 8, good ? '#d6b98c' : '#c9b08a', '#a16207', 2);
            ln(g, cx, baseY, cx, baseY - hgt, good ? '#15803d' : '#a3a35c', 6);
            leaf(g, cx + 8, baseY - hgt * 0.55, 20, 9, -0.5, good ? '#86efac' : '#d9d68a', '#15803d');
            leaf(g, cx - 8, baseY - hgt * 0.35, 20, 9, 0.5, good ? '#86efac' : '#d9d68a', '#15803d');
            leaf(g, cx, baseY - hgt, 16, 8, 0, good ? '#86efac' : '#d9d68a', '#15803d');
            txt(g, tall ? '高茎' : '矮茎', cx + 42, baseY - hgt * 0.6, 11, C.ink, 'left', '800');
            tag(g, tall ? '基因 D（显性）' : '基因 d（隐性）', cx, 92, tall ? '#dcfce7' : '#ffedd5', tall ? '#166534' : '#9a3412', 11, 'center');
          } else if (s.trait === 'radish') {
            var soilY = 176;
            rr(g, 24, soilY, w - 48, 46, 12, good ? '#d6b98c' : '#c9b08a', '#a16207', 2);
            for (var i = -1; i <= 1; i++) leaf(g, cx + i * 22, soilY - 14, 22, 9, -0.9 + i * 0.9, good ? '#22c55e' : '#d9d68a', '#15803d');
            ellipse(g, cx, soilY + 22, 24, 32, '#ffffff', '#a8a29e', 2);
            ln(g, cx, soilY + 54, cx, soilY + 68, '#a8a29e', 2);
            txt(g, good ? '地上：绿色' : '地上：发黄', cx + 44, soilY - 28, 11, good ? C.green : C.orange, 'left', '800');
            txt(g, '地下：白色', cx + 44, soilY + 24, 11, C.sub, 'left', '800');
            tag(g, '同一品种：基因相同', cx, 92, '#e0f2fe', '#0369a1', 11, 'center');
          } else {
            var trans = s.trait === 'mouseT'; var size = (trans ? 1.25 : 0.95) * (good ? 1 : 0.82);
            g.save(); g.setLineDash([4, 4]); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx - 58, 180, 30, 20, 0, 0, Math.PI * 2); g.stroke(); g.restore();
            txt(g, '普通小鼠', cx - 58, 212, 10, C.muted, 'center', '600');
            var mx = cx + 42, my = 180;
            ellipse(g, mx, my, 42 * size, 28 * size, trans ? '#c4b5fd' : '#cbd5e1', '#6d28d9', 2);
            circ(g, mx + 34 * size, my - 14 * size, 16 * size, trans ? '#c4b5fd' : '#cbd5e1', '#6d28d9', 2);
            circ(g, mx + 40 * size, my - 16 * size, 2.5, '#1e1b4b');
            circ(g, mx + 26 * size, my - 30 * size, 8 * size, '#ddd6fe', '#6d28d9', 1.5);
            g.beginPath(); g.moveTo(mx - 40 * size, my); g.quadraticCurveTo(mx - 70 * size, my + 12, mx - 56 * size, my + 28); g.strokeStyle = '#6d28d9'; g.lineWidth = 2; g.stroke();
            txt(g, trans ? '转基因小鼠（生长激素基因）' : '普通小鼠', cx, 238, 11, C.ink, 'center', '800');
          }
          foot(g, '性状表现是基因和环境共同作用的结果：基因是内因，环境是外因。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'trait', label: '观察对象', value: 'peaD', options: [
          { label: '豌豆·高茎基因', value: 'peaD' }, { label: '豌豆·矮茎基因', value: 'pead' }, { label: '萝卜·同一品种', value: 'radish' }, { label: '转基因小鼠', value: 'mouseT' }, { label: '普通小鼠', value: 'mouseN' }
        ] },
        { type: 'buttons', id: 'env', label: '环境条件', value: 'good', options: [{ label: '适宜', value: 'good' }, { label: '不利（缺光/贫瘠）', value: 'bad' }] }
      ],
      readouts: [
        { label: '观察对象', value: function (s, m) { return m.name; } },
        { label: '基因组成', value: function (s, m) { return m.gene; } },
        { label: '性状表现', value: function (s, m) { return m.trait; } },
        { label: '环境影响', value: function (s, m) { return m.env; } }
      ],
      compute: function (s) { var i = TRAITS[s.trait] || TRAITS.peaD; return { name: i.name, gene: i.gene, trait: s.env === 'good' ? i.good : i.bad, env: envText(s) }; },
      note: '基因控制生物的性状，性状也受环境影响；同一品种的萝卜基因相同，光照不同会导致地上部分颜色不同。'
    });
  };

  /* ============================================================
     b8b-u6-ch2-l2 基因在亲子代间的传递
     ============================================================ */
  DEMOS['b8b-u6-ch2-l2'] = function (container, ctx) {
    function chrom(g, x, y, label, color, hi) {
      if (hi) circ(g, x, y, 17, hexA(color, 0.16));
      rr(g, x - 6, y - 16, 12, 32, 6, hi ? color : '#ffffff', color, 2);
      txt(g, label, x, y, 10, hi ? '#ffffff' : color, 'center', '800');
    }
    function drawCell(g, x, y, name, genes, hi, fill, color) {
      rr(g, x - 42, y - 28, 84, 56, 14, fill, color, 2);
      chrom(g, x - 14, y, genes[0], color, hi === 0);
      chrom(g, x + 14, y, genes[1], color, hi === 1);
      txt(g, name, x, y - 40, 11, C.ink, 'center', '800');
    }
    function drawGamete(g, x, y, gene, active, fill, color) {
      circ(g, x, y, 28, active ? fill : '#f8fafc', active ? color : '#cbd5e1', 2);
      if (gene) chrom(g, x, y, gene, color, true); else txt(g, '?', x, y, 16, '#94a3b8', 'center', '800');
    }
    function drawZygote(g, x, y, zyg, active, t) {
      var pulse = active ? 0.5 + 0.5 * Math.sin(t * 3) : 0;
      circ(g, x, y, 36 + pulse * 3, active ? '#ede9fe' : '#f8fafc', active ? C.purple : '#cbd5e1', 2);
      if (active) { chrom(g, x - 14, y, zyg[0], C.purple, true); chrom(g, x + 14, y, zyg[1], C.purple, true); }
      else txt(g, '?', x, y, 16, '#94a3b8', 'center', '800');
      txt(g, '受精卵' + (active ? '（2 条，恢复成对）' : ''), x, y + 46, 10.5, active ? C.purple : C.muted, 'center', '800');
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '随机抽取精子和卵细胞，观察染色体在亲子代间的传递',
        draw: function (g, w, h, s, t) {
          var stage = Number(s.stage) || 0;
          var sperm = ['A', 'a'][Number(s.pickF) || 0];
          var egg = ['A', 'a'][Number(s.pickM) || 0];
          var zyg = [sperm, egg].sort().join('');
          bg(g, w, h);
          head(g, w, '染色体与基因的传递', '随机抽取一条染色体，看受精卵怎样恢复成对', '模型：1 对染色体');
          var cx = w / 2, topY = 100, midY = 180, botY = 250; var lx = w * 0.27, rx = w * 0.73;
          drawCell(g, lx, topY, '父方体细胞', ['A', 'a'], stage >= 1 ? (Number(s.pickF) || 0) : -1, '#dbeafe', C.blue);
          drawCell(g, rx, topY, '母方体细胞', ['A', 'a'], stage >= 1 ? (Number(s.pickM) || 0) : -1, '#fce7f3', C.pink);
          arr(g, lx, topY + 34, lx, midY - 32, stage >= 1 ? C.blue : '#cbd5e1', 2);
          arr(g, rx, topY + 34, rx, midY - 32, stage >= 1 ? C.pink : '#cbd5e1', 2);
          drawGamete(g, lx, midY, stage >= 1 ? sperm : null, stage >= 1, '#dbeafe', C.blue);
          drawGamete(g, rx, midY, stage >= 1 ? egg : null, stage >= 1, '#fce7f3', C.pink);
          txt(g, '精子', lx - 34, midY - 8, 10.5, stage >= 1 ? C.ink : C.muted, 'right', '800');
          txt(g, '1 条', lx - 34, midY + 8, 10, C.muted, 'right', '700');
          txt(g, '卵细胞', rx + 34, midY - 8, 10.5, stage >= 1 ? C.ink : C.muted, 'left', '800');
          txt(g, '1 条', rx + 34, midY + 8, 10, C.muted, 'left', '700');
          arr(g, lx, midY + 32, cx - 26, botY - 26, stage >= 2 ? C.purple : '#cbd5e1', 2);
          arr(g, rx, midY + 32, cx + 26, botY - 26, stage >= 2 ? C.purple : '#cbd5e1', 2);
          drawZygote(g, cx, botY, zyg, stage >= 2, t);
          foot(g, '体细胞中染色体、基因成对；形成生殖细胞时减半；受精后恢复成对，一半来自父方、一半来自母方。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'stage', label: '观察阶段', value: 0, options: [{ label: '亲代体细胞', value: 0 }, { label: '生殖细胞', value: 1 }, { label: '受精卵', value: 2 }] }
      ],
      actions: [
        { id: 'draw', label: '随机抽取精子、卵细胞', primary: true, run: function (api) { api.setMany({ stage: 1, pickF: Math.random() < 0.5 ? 0 : 1, pickM: Math.random() < 0.5 ? 0 : 1 }); api.refresh(); } },
        { id: 'fertilize', label: '精子和卵细胞结合', run: function (api) { api.setMany({ stage: 2 }); api.refresh(); } },
        { id: 'reset', label: '重新开始', run: function (api) { api.setMany({ stage: 0, pickF: 0, pickM: 0 }); api.refresh(); } }
      ],
      readouts: [
        { label: '当前阶段', value: function (s, m) { return m.stageName; } },
        { label: '精子基因', value: function (s, m) { return m.sperm; } },
        { label: '卵细胞基因', value: function (s, m) { return m.egg; } },
        { label: '受精卵基因组成', value: function (s, m) { return m.zyg; } },
        { label: '染色体数变化', value: '2 条（1 对）→ 1 条 → 2 条（1 对）' }
      ],
      compute: function (s) {
        var stage = Number(s.stage) || 0; var sperm = ['A', 'a'][Number(s.pickF) || 0]; var egg = ['A', 'a'][Number(s.pickM) || 0]; var zyg = [sperm, egg].sort().join('');
        return { stageName: ['亲代体细胞', '生殖细胞', '受精卵'][stage], sperm: stage >= 1 ? sperm : '—', egg: stage >= 1 ? egg : '—', zyg: stage >= 2 ? zyg : '—' };
      },
      note: '基因经精子或卵细胞传递给子代；体细胞中染色体、基因成对，生殖细胞中减半，受精卵中恢复成对；受精卵的基因一半来自父方、一半来自母方。'
    });
  };

  /* ============================================================
     b8b-u6-ch2-l3 基因的显性和隐性：豌豆杂交实验
     ============================================================ */
  DEMOS['b8b-u6-ch2-l3'] = function (container, ctx) {
    function gam(g) { return g === 'DD' ? ['D', 'D'] : (g === 'dd' ? ['d', 'd'] : ['D', 'd']); }
    function crossCounts(a, b) { var out = { DD: 0, Dd: 0, dd: 0 }; gam(a).forEach(function (x) { gam(b).forEach(function (y) { var k = (x === 'D' && y === 'D') ? 'DD' : ((x === 'd' && y === 'd') ? 'dd' : 'Dd'); out[k]++; }); }); return out; }
    function toProb(c) { var t = c.DD + c.Dd + c.dd; return { DD: c.DD / t, Dd: c.Dd / t, dd: c.dd / t }; }
    function addP(a, b, f) { a.DD += b.DD * f; a.Dd += b.Dd * f; a.dd += b.dd * f; }
    function calc(s) { var f1 = toProb(crossCounts(s.p1, s.p2)); var f2 = { DD: 0, Dd: 0, dd: 0 }; ['DD', 'Dd', 'dd'].forEach(function (g) { if (f1[g] > 0) addP(f2, toProb(crossCounts(g, g)), f1[g]); }); return { f1: f1, f2: f2 }; }
    function pct(x) { return Math.round(x * 100); }
    function ratio(tall, dwarf) { if (dwarf < 1e-9) return '全部高茎'; if (tall < 1e-9) return '全部矮茎'; var a = Math.round(tall * 16), b = Math.round(dwarf * 16); function gcd(x, y) { return y ? gcd(y, x % y) : x; } var d = gcd(a, b); return (a / d) + ' : ' + (b / d); }
    function distText(p) { var parts = []; if (p.DD > 0.001) parts.push('DD ' + pct(p.DD) + '%'); if (p.Dd > 0.001) parts.push('Dd ' + pct(p.Dd) + '%'); if (p.dd > 0.001) parts.push('dd ' + pct(p.dd) + '%'); return parts.join(' · '); }
    function phenoText(p) { var tall = p.DD + p.Dd, dwarf = p.dd; if (dwarf < 0.001) return '全部高茎'; if (tall < 0.001) return '全部矮茎'; return '高茎 ' + pct(tall) + '% · 矮茎 ' + pct(dwarf) + '%'; }
    function punnett(g, cx, cy, cs, topG, leftG) {
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) {
        var a = topG[j], b = leftG[i]; var gen = (a === 'D' && b === 'D') ? 'DD' : ((a === 'd' && b === 'd') ? 'dd' : 'Dd'); var tall = gen !== 'dd';
        var x = cx + (j - 0.5) * cs, y = cy + (i - 0.5) * cs;
        rr(g, x - cs / 2 + 2, y - cs / 2 + 2, cs - 4, cs - 4, 8, tall ? '#dcfce7' : '#ffedd5', tall ? '#86efac' : '#fdba74', 1.5);
        txt(g, gen, x, y - 3, 13, tall ? '#166534' : '#9a3412', 'center', '800');
        txt(g, tall ? '高茎' : '矮茎', x, y + cs * 0.27, 9, tall ? '#166534' : '#9a3412', 'center', '700');
      }
      for (var k = 0; k < 2; k++) { txt(g, topG[k], cx + (k - 0.5) * cs, cy - cs - 12, 12, C.blue, 'center', '800'); txt(g, leftG[k], cx - cs - 12, cy + (k - 0.5) * cs, 12, C.pink, 'center', '800'); }
      rr(g, cx - cs - 1, cy - cs - 1, cs * 2 + 2, cs * 2 + 2, 10, null, '#94a3b8', 1.5);
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '选择亲代豌豆的基因组成，观察子代基因组合、性状表现和子二代比例',
        draw: function (g, w, h, s, t) {
          var r = calc(s); var cx = w / 2; var self = s.stage === 'self';
          bg(g, w, h);
          head(g, w, '豌豆杂交实验', '选择亲代基因组成，再让子一代自交', '显性基因 D · 隐性基因 d');
          var cs = clamp((w - 110) / 2, 34, 56); var cy = 164;
          if (!self) {
            txt(g, '亲代1：' + s.p1, cx, 64, 11, C.blue, 'center', '800');
            txt(g, '亲代2：' + s.p2, 12, cy, 11, C.pink, 'left', '800');
            punnett(g, cx, cy, cs, gam(s.p1), gam(s.p2));
            txt(g, '子一代基因：' + distText(r.f1), cx, 242, 11, C.ink, 'center', '800');
            txt(g, '子一代性状：' + phenoText(r.f1), cx, 260, 11, C.ink, 'center', '800');
          } else {
            var single = null; ['DD', 'Dd', 'dd'].forEach(function (k) { if (r.f1[k] > 0.999) single = k; });
            if (single) {
              txt(g, '子一代 ' + single + ' 自交 → 子二代', cx, 64, 11, C.purple, 'center', '800');
              punnett(g, cx, cy, cs, gam(single), gam(single));
              txt(g, '子二代高茎 : 矮茎 = ' + ratio(r.f2.DD + r.f2.Dd, r.f2.dd), cx, 242, 11.5, C.orange, 'center', '800');
              txt(g, '子二代性状：' + phenoText(r.f2), cx, 260, 11, C.ink, 'center', '800');
            } else {
              txt(g, '子一代有多个基因组成，自交后汇总 → 子二代', cx, 64, 10.5, C.purple, 'center', '800');
              var tallP = r.f2.DD + r.f2.Dd, dwarfP = r.f2.dd; var base = 240, maxH = 86;
              var x1 = cx - 46, x2 = cx + 46;
              rr(g, x1 - 24, base - maxH * tallP, 48, maxH * tallP, 6, '#86efac', '#15803d', 1.5);
              rr(g, x2 - 24, base - maxH * dwarfP, 48, maxH * dwarfP, 6, '#fdba74', '#c2410c', 1.5);
              txt(g, '高茎 ' + pct(tallP) + '%', x1, base - maxH * tallP - 12, 11, '#166534', 'center', '800');
              txt(g, '矮茎 ' + pct(dwarfP) + '%', x2, base - maxH * dwarfP - 12, 11, '#9a3412', 'center', '800');
              txt(g, '子二代高茎 : 矮茎 = ' + ratio(tallP, dwarfP), cx, base + 14, 11.5, C.orange, 'center', '800');
            }
          }
          foot(g, '纯种高茎豌豆和纯种矮茎豌豆杂交，子一代全是高茎；子一代自交，子二代高茎与矮茎约为 3∶1。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'p1', label: '亲代1（父本）', value: 'DD', options: [{ label: 'DD', value: 'DD' }, { label: 'Dd', value: 'Dd' }, { label: 'dd', value: 'dd' }] },
        { type: 'buttons', id: 'p2', label: '亲代2（母本）', value: 'dd', options: [{ label: 'DD', value: 'DD' }, { label: 'Dd', value: 'Dd' }, { label: 'dd', value: 'dd' }] },
        { type: 'buttons', id: 'stage', label: '实验阶段', value: 'cross', options: [{ label: '亲代杂交', value: 'cross' }, { label: '子一代自交', value: 'self' }] }
      ],
      actions: [{ id: 'reset', label: '恢复孟德尔实验', run: function (api) { api.setMany({ p1: 'DD', p2: 'dd', stage: 'cross' }); api.refresh(); } }],
      readouts: [
        { label: '亲代基因', value: function (s) { return s.p1 + ' × ' + s.p2; } },
        { label: '子一代基因组成', value: function (s, m) { return m.f1Text; } },
        { label: '子一代性状', value: function (s, m) { return m.f1Pheno; } },
        { label: '子二代高茎 : 矮茎', value: function (s, m) { return s.stage === 'self' ? m.f2Ratio : '—（切到“子一代自交”）'; } },
        { label: '子二代性状', value: function (s, m) { return s.stage === 'self' ? m.f2Pheno : '—'; } }
      ],
      compute: function (s) { var r = calc(s); return { f1Text: distText(r.f1), f1Pheno: phenoText(r.f1), f2Ratio: ratio(r.f2.DD + r.f2.Dd, r.f2.dd), f2Pheno: phenoText(r.f2) }; },
      note: '控制相对性状的一对基因有显性和隐性之分：显性基因 D 存在时表现高茎，隐性基因 d 纯合时表现矮茎；子一代的 d 基因没有消失，仍能传给后代。'
    });
  };

  /* ============================================================
     b8b-u6-ch2-l4 人的性别决定：模拟性别决定
     ============================================================ */
  DEMOS['b8b-u6-ch2-l4'] = function (container, ctx) {
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '从精子盒随机抽取含 X 或含 Y 的精子，与卵细胞结合，观察子女性别和男女比例',
        draw: function (g, w, h, s, t) {
          var last = s.last || ''; var cX = Number(s.countX) || 0, cY = Number(s.countY) || 0; var total = cX + cY; var cx = w / 2;
          bg(g, w, h);
          head(g, w, '模拟性别决定', '从精子盒随机抽取一个精子，与卵细胞结合', '生男生女机会均等');
          var boxW = (w - 42) / 2, by = 60, bh = 92; var sx = 14, ex = 14 + boxW + 14;
          rr(g, sx, by, boxW, bh, 14, '#eff6ff', '#93c5fd', 2);
          rr(g, ex, by, boxW, bh, 14, '#fdf2f8', '#f9a8d4', 2);
          txt(g, '精子盒', sx + boxW / 2, by + 12, 11, C.blue, 'center', '800');
          txt(g, '卵细胞', ex + boxW / 2, by + 12, 11, C.pink, 'center', '800');
          var n = boxW > 130 ? 5 : 4;
          for (var i = 0; i < n; i++) {
            var tx = sx + 22 + (i % 3) * ((boxW - 44) / 2) + Math.sin(t * 1.3 + i) * 3; var ty = by + 36 + Math.floor(i / 3) * 24 + Math.cos(t * 1.1 + i * 2) * 2;
            var isY = i % 2 === 1; circ(g, tx, ty, 9, isY ? '#fed7aa' : '#bfdbfe', isY ? '#ea580c' : '#2563eb', 1.5); txt(g, isY ? 'Y' : 'X', tx, ty + 0.5, 9, isY ? '#9a3412' : '#1d4ed8', 'center', '800');
          }
          var eggPulse = 0.5 + 0.5 * Math.sin(t * 2.4);
          circ(g, ex + boxW / 2, by + 56, 26 + eggPulse * 2, '#fbcfe8', C.pink, 2);
          txt(g, 'X', ex + boxW / 2, by + 56, 16, '#9d174d', 'center', '800');
          txt(g, '只产生含 X 的卵细胞', ex + boxW / 2, by + 88, 9.5, C.muted, 'center', '600');
          arr(g, sx + boxW + 1, by + 56, ex - 1, by + 56, last ? (last === 'Y' ? C.orange : C.blue) : '#cbd5e1', 2.5);
          if (last) { var mx = (sx + boxW + ex) / 2; circ(g, mx, by + 40, 11, last === 'Y' ? '#fed7aa' : '#bfdbfe', last === 'Y' ? '#ea580c' : '#2563eb', 1.8); txt(g, last, mx, by + 40.5, 10, last === 'Y' ? '#9a3412' : '#1d4ed8', 'center', '800'); }
          rr(g, 14, 162, w - 28, 40, 12, last ? (last === 'Y' ? '#fff7ed' : '#fdf2f8') : '#f8fafc', last ? (last === 'Y' ? '#fdba74' : '#f9a8d4') : '#cbd5e1', 1.5);
          if (!last) txt(g, '点“抽取一个精子并受精”开始', cx, 182, 11.5, C.muted, 'center', '700');
          else txt(g, '受精卵：' + (last === 'Y' ? 'XY' : 'XX') + ' → ' + (last === 'Y' ? '男孩 👦' : '女孩 👧'), cx, 182, 12.5, last === 'Y' ? '#9a3412' : '#9d174d', 'center', '800');
          var baseY = 274, maxW = w - 120, maxC = Math.max(1, cX, cY);
          txt(g, '女孩', 16, 226, 11, C.pink, 'left', '800'); rr(g, 54, 220, maxW, 12, 6, '#fce7f3'); if (cX) rr(g, 54, 220, Math.max(8, maxW * cX / maxC), 12, 6, '#f472b6'); txt(g, String(cX), 60 + Math.max(8, maxW * cX / maxC), 226, 10.5, '#9d174d', 'left', '700');
          txt(g, '男孩', 16, 250, 11, C.blue, 'left', '800'); rr(g, 54, 244, maxW, 12, 6, '#dbeafe'); if (cY) rr(g, 54, 244, Math.max(8, maxW * cY / maxC), 12, 6, '#60a5fa'); txt(g, String(cY), 60 + Math.max(8, maxW * cY / maxC), 250, 10.5, '#1d4ed8', 'left', '700');
          txt(g, total ? '女孩 : 男孩 = ' + cX + ' : ' + cY : '多抽几次，看男女比例怎样变化', cx, 274, 11, C.ink, 'center', '800');
          foot(g, '男性产生含 X 或含 Y 的两种精子，女性只产生含 X 的卵细胞；两种精子与卵细胞结合机会均等，所以生男生女机会各占一半。', w, h, C.ink);
        }
      },
      actions: [
        { id: 'draw', label: '抽取一个精子并受精', primary: true, run: function (api) { var st = api.state; var isY = Math.random() < 0.5; api.setMany({ last: isY ? 'Y' : 'X', countX: (Number(st.countX) || 0) + (isY ? 0 : 1), countY: (Number(st.countY) || 0) + (isY ? 1 : 0) }); api.refresh(); } },
        { id: 'reset', label: '清空统计', run: function (api) { api.setMany({ last: '', countX: 0, countY: 0 }); api.refresh(); } }
      ],
      readouts: [
        { label: '本次精子', value: function (s, m) { return m.sperm; } },
        { label: '受精卵性染色体', value: function (s, m) { return m.zyg; } },
        { label: '发育成', value: function (s, m) { return m.sex; } },
        { label: '累计 女孩 / 男孩', value: function (s, m) { return m.countX + ' / ' + m.countY; } },
        { label: '女孩 : 男孩', value: function (s, m) { return m.ratio; } }
      ],
      compute: function (s) { var last = s.last || ''; var cX = Number(s.countX) || 0, cY = Number(s.countY) || 0; var total = cX + cY; return { sperm: last === '' ? '—' : '含 ' + last + ' 精子', zyg: last === '' ? '—' : (last === 'Y' ? 'XY' : 'XX'), sex: last === '' ? '—' : (last === 'Y' ? '男孩' : '女孩'), countX: cX, countY: cY, ratio: total ? cX + ' : ' + cY : '—' }; },
      note: '人的性别由性染色体决定：男性 XY，女性 XX；生男生女取决于哪种精子与卵细胞结合，两种精子与卵细胞结合机会均等。'
    });
  };

  /* ============================================================
     b8b-u6-ch2-l5 生物的变异：变异与选择
     ============================================================ */
  DEMOS['b8b-u6-ch2-l5'] = function (container, ctx) {
    var SC = {
      peanut: { name: '花生大小', type: '可遗传变异 + 环境影响', heritable: '大小主要由基因决定；环境引起的差异不可遗传' },
      wheat: { name: '小麦抗倒伏', type: '有利变异 / 不利变异', heritable: '矮秆抗倒伏由遗传物质改变引起，可遗传' },
      pest: { name: '害虫抗药性', type: '可遗传变异', heritable: '抗药性变异可遗传；农药选择定向' },
      select: { name: '人工选择', type: '人类按需求选择', heritable: '逐代选择高产奶牛，高产性状可遗传' }
    };
    function calc(s) {
      var sc = SC[s.scene] || SC.peanut; var e = Number(s.env) || 0; var result;
      if (s.scene === 'peanut') result = e < 35 ? '土壤贫瘠：果实普遍偏小，但大花生品种仍比小花生品种大' : (e > 65 ? '土壤肥沃：果实普遍饱满，大花生品种更大' : '土壤肥力一般：大、小花生品种仍有差异');
      else if (s.scene === 'wheat') result = e > 55 ? '风大：矮秆抗倒伏的小麦站得稳，高秆小麦容易倒伏' : '风小：高秆、矮秆都能站立';
      else if (s.scene === 'pest') result = e > 55 ? '农药用量大：敏感害虫被淘汰，抗药害虫增多' : '农药用量少：敏感害虫仍占多数';
      else result = e > 55 ? '选择强度大：高产奶牛比例上升更快' : '选择强度小：高产奶牛比例上升较慢';
      return { name: sc.name, type: sc.type, heritable: sc.heritable, result: result, env: e };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '选择花生、小麦、害虫或人工选择场景，调节环境强度，观察变异和选择的结果',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var cx = w / 2; var e = m.env;
          bg(g, w, h);
          head(g, w, '变异与选择', '调节环境强度，看变异和选择的结果', '变异不定向 · 选择定向');
          if (s.scene === 'peanut') {
            rr(g, 24, 170, w - 48, 56, 14, e < 35 ? '#c9b08a' : '#d6b98c', '#a16207', 2);
            var f = 0.78 + e / 100 * 0.32;
            for (var i = 0; i < 4; i++) { var bx = 48 + i * (w - 96) / 3; g.save(); g.translate(bx, 188 + (i % 2) * 8); g.beginPath(); g.ellipse(0, 0, 22 * f, 15 * f, 0, 0, Math.PI * 2); g.fillStyle = '#e0b07a'; g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.ellipse(0, 0, 10 * f, 15 * f, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
            for (var j = 0; j < 4; j++) { var sx = 48 + j * (w - 96) / 3; g.save(); g.translate(sx, 222 + (j % 2) * 6); g.beginPath(); g.ellipse(0, 0, 15 * f, 10 * f, 0, 0, Math.PI * 2); g.fillStyle = '#e8c79a'; g.fill(); g.strokeStyle = '#a16207'; g.lineWidth = 1.3; g.stroke(); g.restore(); }
            txt(g, '大花生品种', 48, 154, 10.5, C.ink, 'left', '800');
            txt(g, '小花生品种', 48, 244, 10.5, C.ink, 'left', '800');
            tag(g, e < 35 ? '土壤贫瘠' : (e > 65 ? '土壤肥沃' : '土壤一般'), w - 16, 86, '#fef3c7', '#92400e', 10.5, 'right');
            txt(g, '大小主要由基因决定，环境也有影响', cx, 262, 10.5, C.sub, 'center', '700');
          } else if (s.scene === 'wheat') {
            rr(g, 20, 210, w - 40, 20, 8, '#d6b98c', '#a16207', 2);
            for (var k = 0; k < 4; k++) { var x = 44 + k * (w - 88) / 3; ln(g, x, 212, x, 160, '#15803d', 4); for (var q = 0; q < 3; q++) leaf(g, x + 6, 190 - q * 12, 8, 4, -0.6, '#facc15', '#ca8a04'); }
            for (var p = 0; p < 4; p++) { var x2 = 60 + p * (w - 120) / 3; var bend = (e / 100) * 0.9; var tx = x2 + Math.sin(bend) * 56, ty = 212 - Math.cos(bend) * 56; ln(g, x2, 212, tx, ty, e > 55 ? '#a16207' : '#15803d', 4); for (var q2 = 0; q2 < 3; q2++) leaf(g, tx + (q2 - 1) * 6, ty + 10 + q2 * 8, 8, 4, -0.6 + bend, '#facc15', '#ca8a04'); }
            txt(g, '矮秆抗倒伏', 44, 240, 10.5, '#166534', 'left', '800');
            txt(g, '高秆', w - 44, 240, 10.5, '#9a3412', 'right', '800');
            for (var wv = 0; wv < 3; wv++) ln(g, 24, 96 + wv * 12, 24 + (w - 48) * (0.3 + e / 160), 96 + wv * 12, hexA('#60a5fa', 0.6), 1.5, [6, 5]);
            tag(g, e > 55 ? '风大' : '风小', w - 16, 86, '#e0f2fe', '#0369a1', 10.5, 'right');
          } else if (s.scene === 'pest') {
            rr(g, 22, 130, w - 44, 110, 16, '#dcfce7', '#86efac', 2);
            ln(g, 22, 170, w - 22, 170, '#86efac', 2);
            for (var b = 0; b < 12; b++) {
              var col = b % 3, row = Math.floor(b / 3); var bx2 = 42 + col * (w - 84) / 2 + Math.sin(t * 1.5 + b) * 2; var by2 = 148 + row * 22; var resistant = b >= 8; var alive = resistant || e < 55 || (b % 3 !== 0);
              if (!alive) continue;
              circ(g, bx2, by2, 7, resistant ? '#fca5a5' : '#86efac', resistant ? '#b91c1c' : '#15803d', 1.5);
              ln(g, bx2 - 5, by2 - 6, bx2 - 9, by2 - 10, resistant ? '#b91c1c' : '#15803d', 1.2); ln(g, bx2 + 5, by2 - 6, bx2 + 9, by2 - 10, resistant ? '#b91c1c' : '#15803d', 1.2);
            }
            if (e > 30) { for (var d = 0; d < 8; d++) { var dp = (t * 0.6 + d / 8) % 1; circ(g, 40 + d * (w - 80) / 7, 104 + dp * 28, 2, hexA('#0ea5e9', 0.8)); } }
            txt(g, '敏感害虫', 34, 252, 10.5, '#166534', 'left', '800');
            txt(g, '抗药害虫', w - 34, 252, 10.5, '#b91c1c', 'right', '800');
            tag(g, e > 55 ? '农药用量大' : '农药用量少', w - 16, 86, '#fef3c7', '#92400e', 10.5, 'right');
          } else {
            for (var c = 0; c < 3; c++) {
              var cxp = 54 + c * (w - 108) / 2; var yieldH = (24 + c * 22) * (0.65 + e / 100 * 0.55);
              emoji(g, '🐄', cxp, 176, 34);
              rr(g, cxp - 14, 220 - yieldH, 28, yieldH, 6, c === 2 ? '#86efac' : (c === 1 ? '#fde68a' : '#e2e8f0'), c === 2 ? '#15803d' : '#94a3b8', 1.5);
              txt(g, ['低产', '中产', '高产'][c], cxp, 236, 10.5, C.ink, 'center', '700');
            }
            arr(g, 24, 112, w - 24, 112, C.blue, 2);
            txt(g, '逐代选择、繁育高产奶牛', cx, 100, 10.5, C.blue, 'center', '700');
            tag(g, e > 55 ? '选择强度大' : '选择强度小', w - 16, 86, '#e0f2fe', '#0369a1', 10.5, 'right');
          }
          foot(g, '变异不定向，选择定向；可遗传变异由遗传物质改变引起，不可遗传变异由环境引起。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '场景', value: 'peanut', options: [{ label: '花生大小', value: 'peanut' }, { label: '小麦抗倒伏', value: 'wheat' }, { label: '害虫抗药性', value: 'pest' }, { label: '人工选择', value: 'select' }] },
        { type: 'range', id: 'env', label: '环境强度', min: 0, max: 100, step: 10, value: 50, unit: ' %' }
      ],
      readouts: [
        { label: '场景', value: function (s, m) { return m.name; } },
        { label: '变异类型', value: function (s, m) { return m.type; } },
        { label: '能否遗传', value: function (s, m) { return m.heritable; } },
        { label: '结果', value: function (s, m) { return m.result; } }
      ],
      compute: function (s) { return calc(s); },
      note: '可遗传变异由遗传物质改变引起，不可遗传变异由环境引起；变异是不定向的，自然选择或人工选择是定向的。'
    });
  };

  /* ============================================================
     b8b-u6-ch3-l1 地球上生命的起源：米勒实验模拟
     ============================================================ */
  DEMOS['b8b-u6-ch3-l1'] = function (container, ctx) {
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '模拟米勒实验：原始大气、火花放电和冷凝降雨，观察收集液中的有机物',
        draw: function (g, w, h, s, t) {
          var prim = s.gas === 'primitive'; var spark = Number(s.spark) || 0; var amino = prim ? Math.round(spark * 10) : 0; var cx = w / 2;
          bg(g, w, h);
          head(g, w, '米勒实验模拟', '模拟原始大气、闪电和降雨，观察收集液', '化学起源说');
          var cxR = w * 0.35, cxC = w * 0.74; var cyR = 154, r = clamp(w * 0.17, 42, 56);
          txt(g, prim ? '原始大气（无氧）' : '含氧大气', cxR, 64, 10.5, prim ? C.blue : C.red, 'center', '800');
          txt(g, '冷凝管', cxC, 64, 10.5, C.cyan, 'center', '800');
          ln(g, cxR + r * 0.72, cyR - r * 0.72, cxC, 84, '#94a3b8', 5);
          ln(g, cxC, 184, cxC, 202, '#94a3b8', 5);
          rr(g, cxC - 17, 84, 34, 78, 10, hexA('#93c5fd', 0.28), '#60a5fa', 1.5);
          rr(g, cxC - 8, 84, 16, 96, 6, '#f0f9ff', '#94a3b8', 1.5);
          for (var d = 0; d < 6; d++) { var dp = (t * 0.55 + d / 6) % 1; circ(g, cxC, 90 + dp * 82, 2.2, '#3b82f6'); }
          circ(g, cxR, cyR, r, '#eff6ff', '#64748b', 2.5);
          g.save(); g.beginPath(); g.arc(cxR, cyR, r - 3, 0, Math.PI * 2); g.clip(); g.fillStyle = hexA('#60a5fa', 0.16); g.fillRect(cxR - r, cyR - 6, r * 2, r + 10); g.restore();
          ln(g, cxR - 18, cyR - r - 14, cxR - 6, cyR - r + 12, '#475569', 2.5);
          ln(g, cxR + 18, cyR - r - 14, cxR + 6, cyR - r + 12, '#475569', 2.5);
          if (spark > 0) {
            g.save(); g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 9)) * Math.min(1, spark / 6); g.strokeStyle = '#f59e0b'; g.lineWidth = 2.5; g.beginPath();
            for (var z = 0; z <= 8; z++) { var zx = cxR - 7 + z * 1.8, zy = cyR - r + 22 + (z % 2 ? 9 : -9); if (z === 0) g.moveTo(cxR - 7, cyR - r + 22); else g.lineTo(zx, zy); }
            g.stroke(); g.restore();
            txt(g, '火花放电', cxR, 80, 10.5, C.orange, 'center', '800');
          }
          var gases = ['CH₄', 'NH₃', 'H₂', 'H₂O'];
          for (var gm = 0; gm < 4; gm++) { var ang = t * 0.55 + gm * Math.PI / 2; var gx = cxR + Math.cos(ang) * r * 0.42; var gy = cyR + Math.sin(ang) * r * 0.34; circ(g, gx, gy, 9, gm % 2 ? '#bfdbfe' : '#ddd6fe', gm % 2 ? '#2563eb' : '#7c3aed', 1.2); txt(g, gases[gm], gx, gy + 0.5, 7, '#1e3a8a', 'center', '700'); }
          txt(g, '甲烷、氨、氢、水蒸气', cxR, cyR + r + 16, 10, C.sub, 'center', '700');
          var pulse = s.checked ? 0.5 + 0.5 * Math.sin(t * 4) : 0;
          circ(g, cxC, 226, 25 + pulse * 3, prim ? '#e0f2fe' : '#fee2e2', prim ? '#64748b' : '#f87171', 2.5);
          g.save(); g.beginPath(); g.arc(cxC, 226, 21, 0, Math.PI * 2); g.clip(); g.fillStyle = prim ? hexA('#60a5fa', 0.35) : hexA('#f87171', 0.25); g.fillRect(cxC - 26, 226, 52, 30); g.restore();
          var n = Math.round(amino / 20);
          for (var a = 0; a < n; a++) { circ(g, cxC - 12 + (a % 3) * 12, 230 + Math.floor(a / 3) * 8, 2.6, prim ? '#f59e0b' : '#94a3b8'); }
          txt(g, prim ? (amino > 0 ? '收集液：氨基酸' : '收集液：还没有有机物') : '含氧大气：没有氨基酸', cxC, 260, 10.5, prim ? (amino > 0 ? C.green : C.muted) : C.red, 'center', '800');
          foot(g, '米勒实验：在模拟原始地球条件下，无机物可以转化为氨基酸等有机小分子，支持化学起源说。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'gas', label: '装置内气体', value: 'primitive', options: [{ label: '原始大气（无氧）', value: 'primitive' }, { label: '含氧大气', value: 'oxygen' }] },
        { type: 'range', id: 'spark', label: '放电强度', min: 0, max: 10, step: 1, value: 6, unit: ' 级' }
      ],
      actions: [{ id: 'collect', label: '查看收集液', primary: true, run: function (api) { api.setMany({ checked: 1 }); api.refresh(); if (ctx && ctx.toast) ctx.toast('收集液中出现了氨基酸等有机小分子'); } }],
      readouts: [
        { label: '模拟条件', value: function (s, m) { return m.condition; } },
        { label: '收集液中有机物', value: function (s, m) { return m.aminoText; } },
        { label: '结论', value: function (s, m) { return m.result; } },
        { label: '说明', value: '米勒实验只证明无机物能转化为有机小分子，没有形成原始生命' }
      ],
      compute: function (s) {
        var prim = s.gas === 'primitive'; var spark = Number(s.spark) || 0; var amino = prim ? Math.round(spark * 10) : 0;
        return { condition: (prim ? '甲烷、氨、氢、水蒸气（无氧）' : '含氧大气') + ' + 火花放电', aminoText: prim ? (amino > 0 ? '氨基酸（生成量 ' + amino + '）' : '还没有有机物') : '没有氨基酸', result: prim ? (amino > 0 ? '无机物 → 有机小分子（氨基酸）' : '没有放电，未生成有机物') : '含氧大气中未生成氨基酸' };
      },
      note: '原始大气中没有氧气；米勒实验证明在模拟原始地球条件下，无机物可以转化为氨基酸等有机小分子，为化学起源说提供了重要证据。'
    });
  };

  /* ============================================================
     b8b-u6-ch3-l2 生物进化的历程：化石地层与进化树
     ============================================================ */
  DEMOS['b8b-u6-ch3-l2'] = function (container, ctx) {
    var LAYERS = [
      { name: '甲层（最古老）', short: '三叶虫', fossils: '三叶虫等海洋无脊椎动物', infer: '生物简单、水生；说明海洋中很早就有生物' },
      { name: '乙层', short: '鱼类', fossils: '鱼类、早期蕨类植物', infer: '出现脊椎动物，植物开始登上陆地' },
      { name: '丙层', short: '爬行类', fossils: '两栖类、爬行类、裸子植物', infer: '生物更复杂，逐渐适应陆地生活' },
      { name: '丁层（最晚近）', short: '鸟·哺乳', fossils: '鸟类、哺乳类、被子植物', infer: '生物复杂、陆生；接近现代生物' }
    ];
    var GROUPS = [ { key: 'fish', name: '鱼类' }, { key: 'amph', name: '两栖类' }, { key: 'rep', name: '爬行类' }, { key: 'bird', name: '鸟类' }, { key: 'mamm', name: '哺乳类' } ];
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '切换地层查看化石，再把鱼类、两栖类、爬行类、鸟类和哺乳类放到进化树上',
        draw: function (g, w, h, s, t) {
          var layer = clamp(Number(s.layer) || 0, 0, 3); var cx = w / 2;
          bg(g, w, h);
          head(g, w, '化石地层与进化树', '看地层中的化石，再把动物放到进化树', '化石：直接证据');
          var x0 = 14, gap = 4, colW = (w - 28 - gap * 3) / 4, y0 = 58, ch = 74;
          var fills = ['#e7e5e4', '#d6d3d1', '#e7d8c9', '#f1e4d3'];
          for (var i = 0; i < 4; i++) {
            var x = x0 + i * (colW + gap); var on = i === layer;
            rr(g, x, y0, colW, ch, 8, fills[i], on ? C.blue : '#a8a29e', on ? 2.5 : 1.5);
            txt(g, ['甲', '乙', '丙', '丁'][i], x + colW / 2, y0 + 13, 11, on ? C.blue : C.sub, 'center', '800');
            var mx = x + colW / 2, my = y0 + 38;
            if (i === 0) { ellipse(g, mx, my, 14, 9, '#a8a29e', '#57534e', 1.5); ln(g, mx - 8, my - 4, mx + 8, my - 4, '#57534e', 1.2); ln(g, mx - 8, my + 4, mx + 8, my + 4, '#57534e', 1.2); ln(g, mx - 12, my, mx - 18, my - 5, '#57534e', 1.2); ln(g, mx + 12, my, mx + 18, my - 5, '#57534e', 1.2); }
            else if (i === 1) fishShape(g, mx, my, 0.62, '#64748b');
            else if (i === 2) { ellipse(g, mx, my, 12, 6, '#a8a29e', '#57534e', 1.5); ln(g, mx - 12, my, mx - 22, my + 5, '#57534e', 2); ln(g, mx - 4, my + 5, mx - 8, my + 10, '#57534e', 1.5); ln(g, mx + 4, my + 5, mx + 8, my + 10, '#57534e', 1.5); }
            else { emoji(g, '🐦', mx - 8, my, 16); emoji(g, '🐘', mx + 9, my + 2, 15); }
            txt(g, ['三叶虫', '鱼类', '爬行类', '鸟·哺乳'][i], mx, y0 + ch - 11, 9, on ? C.ink : C.muted, 'center', '700');
          }
          arr(g, 20, 144, w - 20, 144, '#94a3b8', 1.5);
          txt(g, '古老', 20, 154, 9, C.muted, 'left', '600'); txt(g, '晚近', w - 20, 154, 9, C.muted, 'right', '600');
          var ty = 236; var xs = [w * 0.14, w * 0.33, w * 0.5, w * 0.68, w * 0.87];
          var placed = GROUPS.filter(function (gr) { return s['g_' + gr.key] === 1; });
          for (var a = 0; a < 4; a++) { ln(g, xs[a] + 23, ty, xs[a + 1] - 23, ty, '#94a3b8', 2); arr(g, xs[a + 1] - 30, ty, xs[a + 1] - 23, ty, '#94a3b8', 2); }
          ln(g, xs[2], ty - 15, xs[2], ty - 32, '#94a3b8', 2); ln(g, xs[2], ty - 32, xs[4], ty - 32, '#94a3b8', 2); arr(g, xs[4], ty - 38, xs[4], ty - 15, '#94a3b8', 2);
          txt(g, '古代爬行类分支', (xs[2] + xs[4]) / 2, ty - 42, 9.5, C.muted, 'center', '600');
          for (var b = 0; b < GROUPS.length; b++) {
            var gr = GROUPS[b]; var on2 = s['g_' + gr.key] === 1; var sel = s.group === gr.key; var nx = xs[b];
            g.save(); if (!on2) g.setLineDash([4, 3]); rr(g, nx - 22, ty - 15, 44, 30, 8, on2 ? '#dcfce7' : '#ffffff', on2 ? '#15803d' : (sel ? C.blue : '#94a3b8'), sel ? 2.5 : 1.5); g.restore();
            txt(g, gr.name, nx, ty + 0.5, 10, on2 ? '#166534' : (sel ? C.blue : C.muted), 'center', '800');
          }
          if (placed.length === 5) tag(g, '进化树拼装完成', cx, 182, '#dcfce7', '#166534', 10.5, 'center');
          else txt(g, '已放上：' + (placed.length ? placed.map(function (p) { return p.name; }).join('、') : '还没有'), cx, 182, 10, C.sub, 'center', '700');
          foot(g, '越古老的地层中，生物越简单、水生生物越多；进化趋势：简单→复杂、低等→高等、水生→陆生。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'layer', label: '地层（古老→晚近）', value: 0, options: [{ label: '甲（最古老）', value: 0 }, { label: '乙', value: 1 }, { label: '丙', value: 2 }, { label: '丁（最晚近）', value: 3 }] },
        { type: 'buttons', id: 'group', label: '放到进化树', value: 'fish', options: [{ label: '鱼类', value: 'fish' }, { label: '两栖类', value: 'amph' }, { label: '爬行类', value: 'rep' }, { label: '鸟类', value: 'bird' }, { label: '哺乳类', value: 'mamm' }] }
      ],
      actions: [
        { id: 'place', label: '放上进化树', primary: true, run: function (api) { var gr = api.state.group || 'fish'; var o = {}; o['g_' + gr] = 1; api.setMany(o); api.refresh(); } },
        { id: 'reset', label: '清空进化树', run: function (api) { api.setMany({ g_fish: 0, g_amph: 0, g_rep: 0, g_bird: 0, g_mamm: 0 }); api.refresh(); } }
      ],
      readouts: [
        { label: '当前地层', value: function (s, m) { return m.layerName; } },
        { label: '化石证据', value: function (s, m) { return m.fossils; } },
        { label: '推断', value: function (s, m) { return m.infer; } },
        { label: '进化树进度', value: function (s, m) { return m.progress + ' / 5'; } },
        { label: '已放上', value: function (s, m) { return m.placed; } }
      ],
      compute: function (s) {
        var l = LAYERS[clamp(Number(s.layer) || 0, 0, 3)]; var placed = GROUPS.filter(function (gr) { return s['g_' + gr.key] === 1; });
        return { layerName: l.name, fossils: l.fossils, infer: l.infer, progress: placed.length, placed: placed.length ? placed.map(function (p) { return p.name; }).join('、') : '—' };
      },
      note: '化石是研究生物进化最直接、最重要的证据；越古老的地层中生物越简单、水生生物越多；脊椎动物进化：鱼类→两栖类→爬行类→鸟类和哺乳类。'
    });
  };

  /* ============================================================
     b8b-u6-ch3-l3 生物进化的原因：自然选择模拟器
     ============================================================ */
  DEMOS['b8b-u6-ch3-l3'] = function (container, ctx) {
    function calc(s) {
      var p = (Number(s.pressure) || 0) / 100;
      if (s.scene !== 'pest') {
        var dark = s.env === 'dark'; var lf = 0.5, df = 0.5; var ls = dark ? (1 - p * 0.85) : 1, ds = dark ? 1 : (1 - p * 0.85); var tot = lf * ls + df * ds; var light = lf * ls / tot;
        return { sceneName: '桦尺蠖', envName: dark ? '熏黑树干' : '浅色树干', aLabel: '浅色个体', bLabel: '深色个体', a: light, b: 1 - light, result: dark ? '深色与环境相近，不易被鸟发现，比例升高' : '浅色与环境相近，不易被鸟发现，比例升高' };
      }
      var spray = s.env === 'spray'; var res0 = 0.08, sus0 = 0.92; var ss = spray ? (1 - p * 0.9) : 1; var tot2 = sus0 * ss + res0; var res = res0 / tot2;
      return { sceneName: '害虫抗药性', envName: spray ? '喷洒农药' : '不用农药', aLabel: '敏感害虫', bLabel: '抗药害虫', a: 1 - res, b: res, result: spray ? '敏感害虫被淘汰，抗药害虫比例升高' : '不用农药：敏感害虫仍占多数' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 330, ariaLabel: '切换桦尺蠖和害虫场景，调节环境与选择压力，观察种群比例变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var cx = w / 2; var p = (Number(s.pressure) || 0) / 100;
          bg(g, w, h);
          head(g, w, '自然选择模拟器', '调节环境与选择压力，看种群比例怎样变化', '变异不定向 · 选择定向');
          tag(g, '环境：' + m.envName, w - 16, 70, s.env === 'dark' ? '#e4e4e7' : (s.env === 'spray' ? '#fef3c7' : '#e0f2fe'), s.env === 'dark' ? '#27272a' : (s.env === 'spray' ? '#92400e' : '#0369a1'), 10.5, 'right');
          if (s.scene !== 'pest') {
            var dark = s.env === 'dark';
            rr(g, 14, 84, w - 28, 132, 14, dark ? '#3f3f46' : '#e7dcc3', dark ? '#27272a' : '#a8a29e', 2);
            for (var b = 0; b < 6; b++) { ln(g, 24 + b * (w - 48) / 5, 88, 24 + b * (w - 48) / 5 + 6, 212, dark ? '#52525b' : '#cbbfa3', 2); }
            var n = 14;
            for (var i = 0; i < n; i++) { var light = (i + 0.5) / n < m.a; var mx = 34 + (i % 7) * (w - 68) / 6 + Math.sin(t * 1.6 + i) * 2; var my = 112 + Math.floor(i / 7) * 46 + Math.cos(t * 1.3 + i * 2) * 2; var col = light ? '#fafaf9' : '#18181b'; ellipse(g, mx - 5, my, 7, 5, col, light ? '#a8a29e' : '#52525b', 1); ellipse(g, mx + 5, my, 7, 5, col, light ? '#a8a29e' : '#52525b', 1); ln(g, mx, my - 4, mx - 4, my - 9, light ? '#a8a29e' : '#52525b', 1); ln(g, mx, my - 4, mx + 4, my - 9, light ? '#a8a29e' : '#52525b', 1); }
            var birds = 1 + Math.round(p * 2); for (var bd = 0; bd < birds; bd++) emoji(g, '🐦', 28 + bd * 26, 64 + (bd % 2) * 5, 20);
            txt(g, '浅色 ' + Math.round(m.a * 100) + '%', 24, 234, 10.5, '#a8a29e', 'left', '800');
            txt(g, '深色 ' + Math.round(m.b * 100) + '%', w - 24, 234, 10.5, dark ? '#e4e4e7' : '#3f3f46', 'right', '800');
            rr(g, 20, 244, w - 40, 12, 6, '#f1f5f9', '#cbd5e1', 1);
            if (m.a > 0.001) rr(g, 20, 244, (w - 40) * m.a, 12, 6, '#fafaf9', '#a8a29e', 1);
            if (m.b > 0.001) rr(g, 20 + (w - 40) * m.a, 244, (w - 40) * m.b, 12, 6, '#3f3f46', '#27272a', 1);
          } else {
            rr(g, 14, 84, w - 28, 132, 20, '#dcfce7', '#86efac', 2);
            ln(g, 14, 150, w - 14, 150, '#86efac', 2);
            for (var k = 0; k < 14; k++) { var resistant = (k + 0.5) / 14 >= m.a; var bx = 34 + (k % 7) * (w - 68) / 6 + Math.sin(t * 1.5 + k) * 2; var by = 116 + Math.floor(k / 7) * 44; circ(g, bx, by, 7, resistant ? '#fca5a5' : '#86efac', resistant ? '#b91c1c' : '#15803d', 1.5); ln(g, bx - 5, by - 6, bx - 9, by - 10, resistant ? '#b91c1c' : '#15803d', 1.2); ln(g, bx + 5, by - 6, bx + 9, by - 10, resistant ? '#b91c1c' : '#15803d', 1.2); }
            if (s.env === 'spray') { for (var d = 0; d < 8; d++) { var dp = (t * 0.6 + d / 8) % 1; circ(g, 40 + d * (w - 80) / 7, 88 + dp * 28, 2, hexA('#0ea5e9', 0.85)); } }
            txt(g, '敏感 ' + Math.round(m.a * 100) + '%', 24, 234, 10.5, '#166534', 'left', '800');
            txt(g, '抗药 ' + Math.round(m.b * 100) + '%', w - 24, 234, 10.5, '#b91c1c', 'right', '800');
            rr(g, 20, 244, w - 40, 12, 6, '#f1f5f9', '#cbd5e1', 1);
            if (m.a > 0.001) rr(g, 20, 244, (w - 40) * m.a, 12, 6, '#86efac', '#15803d', 1);
            if (m.b > 0.001) rr(g, 20 + (w - 40) * m.a, 244, (w - 40) * m.b, 12, 6, '#fca5a5', '#b91c1c', 1);
          }
          txt(g, m.result, cx, 270, 10.5, C.sub, 'center', '700');
          foot(g, '变异不定向，自然选择定向：环境选择适应者，淘汰不适应者；抗药性变异本来就存在。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '场景', value: 'moth', options: [{ label: '桦尺蠖', value: 'moth' }, { label: '害虫抗药性', value: 'pest' }] },
        { type: 'buttons', id: 'env', label: '环境 / 农药', value: 'light', options: [{ label: '浅色树干', value: 'light' }, { label: '熏黑树干', value: 'dark' }, { label: '不用农药', value: 'none' }, { label: '喷洒农药', value: 'spray' }] },
        { type: 'range', id: 'pressure', label: '选择压力（天敌/农药）', min: 0, max: 100, step: 10, value: 60, unit: ' %' }
      ],
      readouts: [
        { label: '场景', value: function (s, m) { return m.sceneName; } },
        { label: '环境', value: function (s, m) { return m.envName; } },
        { label: '浅色 / 敏感比例', value: function (s, m) { return m.aLabel + ' ' + Math.round(m.a * 100) + '%'; } },
        { label: '深色 / 抗药比例', value: function (s, m) { return m.bLabel + ' ' + Math.round(m.b * 100) + '%'; } },
        { label: '结论', value: function (s, m) { return m.result; } }
      ],
      compute: function (s) { return calc(s); },
      note: '桦尺蠖体色的变化和害虫抗药性的增强，都是自然选择的结果：变异是不定向的，环境的选择是定向的。'
    });
  };

  /* ============================================================
     b8b-u6-ch3-l4 人类的起源：从猿到人的进化
     ============================================================ */
  DEMOS['b8b-u6-ch3-l4'] = function (container, ctx) {
    var STAGES = [
      { name: '森林古猿', change: '树栖生活，四肢行走', detail: '森林减少后，一部分被迫下到地面' },
      { name: '直立行走', change: '前肢解放，直立行走', detail: '人猿分界的重要标志；露西少女化石' },
      { name: '使用和制造工具', change: '前肢越来越灵巧', detail: '使用树枝、石块，后来制造简单工具' },
      { name: '学会用火', change: '用火取暖、驱赶野兽、吃熟食', detail: '熟食有助于大脑发育' },
      { name: '大脑发达、产生语言', change: '大脑发达，产生语言', detail: '在劳动和交往中逐渐发展成现代人类' }
    ];
    var APES = { human: { name: '人类', relation: '人类自身', upright: '能直立行走', icon: '🧍' }, chimp: { name: '黑猩猩', relation: '最近', upright: '不能直立行走', icon: '🐵' }, gorilla: { name: '大猩猩', relation: '较近', upright: '不能直立行走', icon: '🦍' }, orang: { name: '猩猩', relation: '较远', upright: '不能直立行走', icon: '🦧' }, gibbon: { name: '长臂猿', relation: '较远', upright: '不能直立行走', icon: '🐒' } };
    function drawApe(g, fx, ground, step, t) {
      if (step === 0) {
        ellipse(g, fx + 4, ground - 34, 28, 16, '#a16207', '#78350f', 2);
        circ(g, fx + 26, ground - 54, 13, '#f5c99b', '#92400e', 2);
        ln(g, fx - 8, ground - 38, fx - 18, ground, '#92400e', 6); ln(g, fx + 16, ground - 38, fx + 14, ground, '#92400e', 6);
        ln(g, fx - 18, ground - 34, fx - 34, ground, '#92400e', 5); ln(g, fx + 30, ground - 40, fx + 40, ground, '#92400e', 5);
        ln(g, fx - 24, ground - 36, fx - 44, ground - 10, '#a16207', 4);
      } else {
        var headR = 11 + step * 1.6;
        ln(g, fx, ground - 78, fx, ground - 34, '#92400e', 9);
        circ(g, fx, ground - 78 - headR, headR, '#f5c99b', '#92400e', 2);
        ln(g, fx, ground - 34, fx - 12, ground, '#92400e', 6); ln(g, fx, ground - 34, fx + 12, ground, '#92400e', 6);
        ln(g, fx - 6, ground - 70, fx - 22, ground - 46, '#92400e', 5);
        if (step === 2) { ln(g, fx + 6, ground - 70, fx + 24, ground - 52, '#92400e', 5); ellipse(g, fx + 28, ground - 50, 9, 7, '#94a3b8', '#475569', 1.5); }
        else if (step === 3) { ln(g, fx + 6, ground - 70, fx + 26, ground - 64, '#92400e', 5); ln(g, fx + 26, ground - 64, fx + 34, ground - 86, '#78350f', 3); g.save(); g.globalAlpha = 0.75 + 0.25 * Math.sin(t * 8); circ(g, fx + 35, ground - 92, 8, '#f59e0b', '#ea580c', 1.5); circ(g, fx + 35, ground - 94, 4, '#fde047'); g.restore(); }
        else { ln(g, fx + 6, ground - 70, fx + 22, ground - 48, '#92400e', 5); }
        if (step >= 2) { ln(g, fx - 6, ground - 70, fx - 22, ground - 48, '#92400e', 5); }
        if (step === 4) { circ(g, fx + 2, ground - 80 - headR, 4, '#fbbf24', '#b45309', 1); var bp = 0.5 + 0.5 * Math.sin(t * 3); circ(g, fx + 28, ground - 108 - bp * 2, 11, '#ede9fe', '#7c3aed', 1.5); txt(g, '语言', fx + 28, ground - 108 - bp * 2, 8.5, '#5b21b6', 'center', '800'); }
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '拖动进化时间轴，观察从森林古猿到人的姿态、工具和大脑变化，并对比现代类人猿',
        draw: function (g, w, h, s, t) {
          var step = clamp(Math.round(Number(s.step) || 0), 0, 4); var ape = APES[s.ape] || APES.chimp; var cx = w / 2;
          bg(g, w, h);
          head(g, w, '从猿到人的进化', '拖动时间轴，看姿态、工具和大脑的变化', '森林古猿 → 人类');
          var tx0 = 22, tx1 = w - 22, ty = 66; ln(g, tx0, ty, tx1, ty, '#cbd5e1', 3);
          var shortNames = ['古猿', '直立', '工具', '用火', '语言'];
          for (var i = 0; i < 5; i++) { var x = tx0 + i * (tx1 - tx0) / 4; var on = i === step; circ(g, x, ty, on ? 8 : 5, on ? C.orange : '#ffffff', on ? C.orange : '#94a3b8', 2); txt(g, shortNames[i], x, ty + 17, 9.5, on ? C.orange : C.muted, 'center', '800'); }
          var cardW = clamp(w * 0.36, 108, 150); var cardX = w - cardW - 12; var cardY = 98; var fx = Math.min(w * 0.34, cardX - 48);
          drawApe(g, fx, 244, step, t);
          txt(g, STAGES[step].name, fx, 268, 11.5, C.ink, 'center', '800');
          rr(g, cardX, cardY, cardW, 104, 12, '#ffffff', '#cbd5e1', 1.5);
          emoji(g, ape.icon, cardX + 26, cardY + 30, 28);
          txt(g, ape.name, cardX + 48, cardY + 22, 11.5, C.ink, 'left', '800');
          txt(g, '与人类亲缘关系：' + ape.relation, cardX + 12, cardY + 58, 9.5, C.sub, 'left', '700');
          txt(g, '直立行走：' + (ape.upright === '能直立行走' ? '能' : '不能'), cardX + 12, cardY + 78, 9.5, ape.upright === '能直立行走' ? C.green : C.muted, 'left', '700');
          if (step === 4) tag(g, '大脑发达 · 产生语言', cx, 98, '#ede9fe', '#5b21b6', 10, 'center');
          foot(g, '人类和现代类人猿的共同祖先是森林古猿；直立行走是人猿分界的重要标志；使用工具、用火、大脑发达和语言推动了人类进化。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'range', id: 'step', label: '进化时间轴', min: 0, max: 4, step: 1, value: 0, unit: '' },
        { type: 'buttons', id: 'ape', label: '对比现代类人猿', value: 'chimp', options: [{ label: '人类', value: 'human' }, { label: '黑猩猩', value: 'chimp' }, { label: '大猩猩', value: 'gorilla' }, { label: '猩猩', value: 'orang' }, { label: '长臂猿', value: 'gibbon' }] }
      ],
      readouts: [
        { label: '所处阶段', value: function (s, m) { return m.stage; } },
        { label: '关键变化', value: function (s, m) { return m.change; } },
        { label: '对比对象', value: function (s, m) { return m.ape; } },
        { label: '亲缘关系', value: function (s, m) { return m.relation; } },
        { label: '能否直立行走', value: function (s, m) { return m.upright; } }
      ],
      compute: function (s) { var st = STAGES[clamp(Math.round(Number(s.step) || 0), 0, 4)]; var a = APES[s.ape] || APES.chimp; return { stage: st.name, change: st.change, ape: a.name, relation: a.relation, upright: a.upright }; },
      note: '人类和现代类人猿的共同祖先是森林古猿；直立行走是人猿分界的重要标志；黑猩猩与人类亲缘关系最近，但现代类人猿不是人类的祖先。'
    });
  };

  /* ============================================================
     b8b-u6-ch4-l1 进化与生物多样性：生物多样性的三个层次
     ============================================================ */
  DEMOS['b8b-u6-ch4-l1'] = function (container, ctx) {
    var DATA = {
      species: { name: '物种多样性', intro: '我国物种丰富：裸子植物种类最多', key: '物种多样性：生物种类丰富', items: [
        { name: '大熊猫', icon: '🐼', short: '特有珍稀', note: '我国特有珍稀哺乳动物' },
        { name: '朱鹮', icon: '🐦', short: '特有珍稀', note: '我国特有珍稀鸟类' },
        { name: '银杉', icon: '🌲', short: '特有珍稀', note: '我国特有珍稀裸子植物' },
        { name: '珙桐', icon: '🌼', short: '特有珍稀', note: '我国特有珍稀被子植物' }
      ] },
      gene: { name: '遗传多样性', intro: '同一物种的不同品种，基因组成不同', key: '物种多样性实质上是基因的多样性', items: [
        { name: '抗病水稻', icon: '🌾', short: '抗病基因', note: '携带抗病基因的水稻品种' },
        { name: '耐旱水稻', icon: '🌾', short: '耐旱基因', note: '携带耐旱基因的水稻品种' },
        { name: '高产水稻', icon: '🌾', short: '高产基因', note: '携带高产基因的水稻品种' },
        { name: '普通水稻', icon: '🌾', short: '基因不同', note: '与上述品种基因组成不同' }
      ] },
      eco: { name: '生态系统多样性', intro: '不同生态系统为生物提供不同家园', key: '生态系统多样性：生物群落及生存环境多样', items: [
        { name: '森林', icon: '🌳', short: '地球之肺', note: '森林生态系统：调节气候、涵养水源' },
        { name: '湿地', icon: '💧', short: '地球之肾', note: '湿地生态系统：净化水质、鸟类栖息' },
        { name: '草原', icon: '🌾', short: '防风固沙', note: '草原生态系统：牧草丰茂、防风固沙' },
        { name: '海洋', icon: '🌊', short: '物种丰富', note: '海洋生态系统：物种丰富、调节气候' }
      ] }
    };
    var HIT = [];
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '切换物种、基因和生态系统三个场景，点一点卡片，看生物多样性怎样层层展开',
        draw: function (g, w, h, s, t) {
          var d = DATA[s.scene] || DATA.species; var picked = clamp(Number(s.picked) || 0, 0, 3); var cx = w / 2;
          bg(g, w, h);
          head(g, w, '生物多样性的三个层次', '切换层次，点一点卡片，看多样性怎样展开', '物种 · 基因 · 生态系统');
          txt(g, d.intro, cx, 62, 10.5, C.purple, 'center', '700');
          var gap = 10, cw = (w - 28 - gap) / 2, chh = 74; var boxes = [];
          for (var i = 0; i < 4; i++) {
            var x = 14 + (i % 2) * (cw + gap); var y = 78 + Math.floor(i / 2) * (chh + gap); var on = i === picked; var it = d.items[i];
            rr(g, x, y, cw, chh, 12, on ? '#f5f3ff' : '#ffffff', on ? C.purple : '#cbd5e1', on ? 2.5 : 1.5);
            emoji(g, it.icon, x + cw / 2, y + 23 + (on ? Math.sin(t * 3) * 2 : 0), 26);
            txt(g, it.name, x + cw / 2, y + 48, 11.5, on ? '#5b21b6' : C.ink, 'center', '800');
            txt(g, it.short, x + cw / 2, y + 63, 9.5, on ? C.purple : C.muted, 'center', '700');
            boxes.push({ x: x, y: y, w: cw, h: chh });
          }
          HIT = boxes;
          txt(g, d.items[picked].name + '：' + d.items[picked].note, cx, 256, 10.5, C.ink, 'center', '700');
          foot(g, '生物多样性包括物种多样性、遗传多样性和生态系统多样性；保护的根本措施是保护生物的生存环境、保护生态系统多样性。', w, h, C.ink);
        }
      },
      setup: function (api) {
        var c = api.canvas; if (!c) return null;
        function onClick(e) { var r = c.getBoundingClientRect(); var x = e.clientX - r.left, y = e.clientY - r.top; for (var i = 0; i < HIT.length; i++) { var b = HIT[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { api.set('picked', i); api.refresh(); return; } } }
        c.addEventListener('click', onClick);
        return function () { c.removeEventListener('click', onClick); };
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '多样性层次', value: 'species', options: [{ label: '物种多样性', value: 'species' }, { label: '遗传多样性', value: 'gene' }, { label: '生态系统多样性', value: 'eco' }] }
      ],
      readouts: [
        { label: '层次', value: function (s, m) { return m.name; } },
        { label: '点一点', value: function (s, m) { return m.pick; } },
        { label: '关键结论', value: function (s, m) { return m.key; } },
        { label: '保护根本措施', value: '保护生物的生存环境，保护生态系统多样性' }
      ],
      compute: function (s) { var d = DATA[s.scene] || DATA.species; var p = clamp(Number(s.picked) || 0, 0, 3); return { name: d.name, pick: d.items[p].name + '：' + d.items[p].note, key: d.key }; },
      note: '生物多样性是长期自然选择的结果；物种多样性实质上是基因的多样性；保护生物多样性的根本措施是保护生物的生存环境，保护生态系统多样性。'
    });
  };

  /* ============================================================
     b8b-u6-ch4-l2 人与自然和谐共生：生物多样性保护行动
     ============================================================ */
  DEMOS['b8b-u6-ch4-l2'] = function (container, ctx) {
    var THREAT = { none: { name: '无威胁' }, logging: { name: '乱砍滥伐', factor: 0.65 }, pollution: { name: '环境污染', factor: 0.6 }, invasive: { name: '外来物种入侵', factor: 0.55 } };
    var MEASURE = { none: { name: '不采取' }, insitu: { name: '就地保护' }, exsitu: { name: '迁地保护' }, clean: { name: '治理污染' } };
    function calc(s) {
      var t = THREAT[s.threat] || THREAT.none; var m = MEASURE[s.measure] || MEASURE.none; var k = (Number(s.intensity) || 0) / 100; var penalty = (t.factor || 0) * k * 100; var mit = 0;
      if (s.threat === 'logging') { if (s.measure === 'insitu') mit = 0.8; else if (s.measure === 'exsitu') mit = 0.25; else if (s.measure === 'clean') mit = 0.1; }
      else if (s.threat === 'pollution') { if (s.measure === 'clean') mit = 0.85; else if (s.measure === 'insitu') mit = 0.3; else if (s.measure === 'exsitu') mit = 0.15; }
      else if (s.threat === 'invasive') { if (s.measure === 'insitu') mit = 0.6; else if (s.measure === 'exsitu') mit = 0.25; else if (s.measure === 'clean') mit = 0.1; }
      var index = Math.round(100 - penalty * (1 - mit)); var status = index >= 80 ? '良好' : (index >= 50 ? '受到威胁' : '严重下降');
      return { threatName: t.name, measureName: m.name, index: index, status: status, k: k };
    }
    var shown = 100;
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 330, ariaLabel: '切换乱砍滥伐、环境污染、外来物种入侵等场景，选择保护措施，观察生物多样性指数变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s); shown += (m.index - shown) * 0.08; var cx = w / 2; var k = m.k; var threat = s.threat || 'none'; var measure = s.measure || 'none';
          bg(g, w, h);
          head(g, w, '生物多样性保护行动', '切换威胁与保护措施，看生物多样性指数怎样变化', '人与自然和谐共生');
          txt(g, '威胁：' + m.threatName + ' ｜ 措施：' + m.measureName, 14, 68, 10.5, C.sub, 'left', '700');
          var on = measure === 'insitu' || measure === 'exsitu' || measure === 'clean';
          emoji(g, '☀️', w - 30, 68, 22);
          rr(g, 14, 84, w - 28, 128, 14, threat === 'pollution' && !(measure === 'clean') ? '#e2e8f0' : '#e0f2fe', '#cbd5e1', 1.5);
          rr(g, 14, 196, w - 28, 18, 8, threat === 'pollution' && measure !== 'clean' ? '#a8a29e' : (threat === 'logging' ? '#c9b08a' : '#86efac'));
          var trees = 5; if (threat === 'logging') trees = Math.max(1, Math.round(5 * (1 - k * 0.75))); if (measure === 'insitu') trees = Math.min(6, trees + 2);
          for (var i = 0; i < 5; i++) {
            var tx = 34 + i * (w - 68) / 4; var hasTree = i < trees;
            if (hasTree) { ln(g, tx, 200, tx, 172, '#92400e', 4); circ(g, tx, 160, 13, threat === 'pollution' && measure !== 'clean' ? '#a3a35c' : '#22c55e', '#15803d', 1.5); circ(g, tx - 9, 168, 9, threat === 'pollution' && measure !== 'clean' ? '#a3a35c' : '#4ade80', '#15803d', 1.2); circ(g, tx + 9, 168, 9, threat === 'pollution' && measure !== 'clean' ? '#a3a35c' : '#4ade80', '#15803d', 1.2); }
            else { rr(g, tx - 8, 190, 16, 10, 4, '#92400e', '#78350f', 1.5); }
          }
          if (threat === 'pollution') {
            rr(g, w - 74, 156, 34, 40, 4, measure === 'clean' ? '#bbf7d0' : '#cbd5e1', '#64748b', 1.5); rr(g, w - 66, 128, 10, 30, 3, '#64748b');
            for (var sm = 0; sm < 3; sm++) { var sp = (t * 0.35 + sm / 3) % 1; circ(g, w - 61 + Math.sin(sm * 2 + t) * 5, 124 - sp * 26, 5 + sp * 4, measure === 'clean' ? hexA('#86efac', 0.5) : hexA('#64748b', 0.45)); }
            txt(g, measure === 'clean' ? '治理污染' : '污染排放', w - 57, 206, 9.5, measure === 'clean' ? C.green : C.sub, 'center', '700');
          }
          if (threat === 'invasive') { for (var iv = 0; iv < 5; iv++) emoji(g, '🦀', 44 + iv * (w - 88) / 4 + Math.sin(t * 2 + iv) * 3, 192, 18); }
          if (threat === 'none' || measure === 'insitu') { emoji(g, '🐼', 48, 180, 22); emoji(g, '🦌', w * 0.62, 180, 22); }
          if (threat === 'pollution' && measure !== 'clean') { emoji(g, '🐟', w * 0.4, 204, 16); }
          if (measure === 'insitu') { for (var f = 0; f < 8; f++) { var fx = 24 + f * (w - 48) / 7; ln(g, fx, 200, fx, 212, '#92400e', 2.5); } ln(g, 24, 202, w - 24, 202, '#92400e', 2); tag(g, '自然保护区（就地保护）', cx, 92, '#dcfce7', '#166534', 10, 'center'); }
          if (measure === 'exsitu') { rr(g, w - 118, 92, 102, 46, 8, '#ffffff', '#93c5fd', 1.5); txt(g, '动物园 · 种质库', w - 67, 108, 9.5, C.blue, 'center', '800'); txt(g, '迁地保护', w - 67, 124, 9.5, C.blue, 'center', '700'); emoji(g, '🐼', w - 98, 116, 16); }
          if (measure === 'clean' && threat === 'pollution') { for (var b = 0; b < 3; b++) { var bp = (t * 0.7 + b / 3) % 1; circ(g, 36 + b * 12, 186 - bp * 18, 2.2, hexA('#3b82f6', 0.7)); } }
          var barX = 14, barY = 232, barW = w - 28, barH = 14; var col = m.index >= 80 ? '#22c55e' : (m.index >= 50 ? '#f59e0b' : '#ef4444');
          rr(g, barX, barY, barW, barH, 7, '#f1f5f9', '#cbd5e1', 1); if (shown > 0.5) rr(g, barX, barY, barW * clamp(shown / 100, 0, 1), barH, 7, col);
          txt(g, '生物多样性指数 ' + Math.round(shown) + ' · ' + m.status, cx, 260, 11.5, m.index >= 80 ? C.green : (m.index >= 50 ? C.orange : C.red), 'center', '800');
          foot(g, '保护生物多样性的根本措施是保护生物的生存环境、保护生态系统多样性；就地保护是主要措施，迁地保护是补充；还要加强法制和宣传教育。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'threat', label: '威胁场景', value: 'logging', options: [{ label: '无威胁', value: 'none' }, { label: '乱砍滥伐', value: 'logging' }, { label: '环境污染', value: 'pollution' }, { label: '外来物种入侵', value: 'invasive' }] },
        { type: 'buttons', id: 'measure', label: '保护措施', value: 'none', options: [{ label: '不采取', value: 'none' }, { label: '就地保护', value: 'insitu' }, { label: '迁地保护', value: 'exsitu' }, { label: '治理污染', value: 'clean' }] },
        { type: 'range', id: 'intensity', label: '威胁强度', min: 0, max: 100, step: 10, value: 70, unit: ' %' }
      ],
      readouts: [
        { label: '威胁', value: function (s, m) { return m.threatName; } },
        { label: '保护措施', value: function (s, m) { return m.measureName; } },
        { label: '生物多样性指数', value: function (s, m) { return m.index; } },
        { label: '状态', value: function (s, m) { return m.status; } },
        { label: '提示', value: function (s, m) { return s.measure === 'insitu' ? '就地保护：保护生物及其栖息环境' : (s.measure === 'exsitu' ? '迁地保护：动物园、植物园、种质库' : (s.measure === 'clean' ? '治理污染：减少污染物排放' : '不采取保护措施，指数下降')); } }
      ],
      compute: function (s) { return calc(s); },
      note: '生物多样性面临栖息地破坏、污染、外来物种入侵等威胁；保护的主要措施是就地保护和迁地保护，并加强法制建设和宣传教育；保护生物多样性需要人与自然和谐共生。'
    });
  };
})();


