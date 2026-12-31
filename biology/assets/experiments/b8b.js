/* 小从同学的生物互动实验模块 · 八年级下册 第六单元（exp19–exp22） */
(function () {
  'use strict';
  var EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  var KIT = window.XC_KIT;
  var D = KIT && KIT.D;
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  /* ---------- 通用绘图小工具 ---------- */
  function fitText(g, str, x, y, maxW, size, color, weight, align) {
    if (str == null) return;
    str = String(str);
    g.save();
    var fs = size || 12;
    g.textBaseline = 'middle';
    g.textAlign = align || 'left';
    g.font = (weight || 600) + ' ' + fs + 'px ' + FONT;
    while (g.measureText(str).width > maxW && fs > 8.5) {
      fs -= 0.5;
      g.font = (weight || 600) + ' ' + fs + 'px ' + FONT;
    }
    g.fillStyle = color || '#475569';
    g.fillText(str, x, y);
    g.restore();
  }

  function leftTag(g, str, x, y, bg, fg, size) {
    var fs = size || 12;
    g.save();
    g.font = '800 ' + fs + 'px ' + FONT;
    var tw = Math.ceil(g.measureText(str).width) + 20;
    var th = fs + 12;
    D.fillRR(g, x, y, tw, th, th / 2, bg);
    g.fillStyle = fg || '#1d4ed8';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(str, x + 10, y + th / 2 + 0.5);
    g.restore();
    return tw;
  }

  function pillTag(g, str, cx, cy, bg, fg, size) {
    var fs = size || 11;
    g.save();
    g.font = '700 ' + fs + 'px ' + FONT;
    var tw = Math.ceil(g.measureText(str).width) + 16;
    var th = fs + 10;
    D.fillRR(g, cx - tw / 2, cy - th / 2, tw, th, th / 2, bg);
    g.fillStyle = fg || '#334155';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(str, cx, cy + 0.5);
    g.restore();
  }

  function leafShape(g, x, y, len, ang, color, alpha) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(len * 0.45, -len * 0.55, len, 0);
    g.quadraticCurveTo(len * 0.45, len * 0.55, 0, 0);
    g.closePath();
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.fillStyle = color || '#22c55e';
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(2, 0);
    g.lineTo(len * 0.82, 0);
    g.stroke();
    g.restore();
  }

  /* 一株豌豆：高度区分高茎、矮茎，可开花、结荚 */
  function peaPlant(g, x, baseY, height, opt) {
    opt = opt || {};
    var sway = opt.sway || 0;
    var tone = opt.tone || '#22c55e';
    var stem = opt.stem || '#15803d';
    var n = opt.leaves == null ? 3 : opt.leaves;
    g.save();
    g.translate(x, baseY);
    g.strokeStyle = stem;
    g.lineWidth = opt.stemW || 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(sway * 0.5, -height * 0.5, sway, -height);
    g.stroke();
    for (var i = 0; i < n; i++) {
      var k = (i + 1) / (n + 1);
      var px = sway * k * k;
      var py = -height * k;
      var side = i % 2 === 0 ? -1 : 1;
      var ll = (opt.leafLen || 15) * (0.82 + 0.18 * ((i % 3) / 2));
      leafShape(g, px, py, ll, side > 0 ? -0.52 : Math.PI + 0.52, tone);
    }
    if (opt.flower) {
      g.beginPath();
      g.arc(sway, -height - 2, 5.5, 0, Math.PI * 2);
      g.fillStyle = opt.flower;
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.5;
      g.stroke();
      D.dot(g, sway, -height - 2, 1.6, '#fde68a');
    }
    if (opt.pod) {
      g.save();
      g.translate(sway + 7, -height + 10);
      g.rotate(0.55);
      D.fillRR(g, -3.5, -10, 7, 21, 3.5, opt.pod);
      g.restore();
    }
    g.restore();
  }

  function progressHeader(g, w, label, bg, fg, days, maxDays, barColor) {
    leftTag(g, label, 14, 12, bg, fg, 12);
    fitText(g, '第 ' + days + ' 天', w - 16, 24, 78, 11.5, '#475569', 700, 'right');
    var bx = w - 90, by = 41, bw = 74;
    D.fillRR(g, bx, by, bw, 4, 2, '#e2e8f0');
    D.fillRR(g, bx, by, Math.max(3, bw * clamp(days / maxDays, 0, 1)), 4, 2, barColor || '#38bdf8');
  }

  function statusBar(g, w, h, msg, tone) {
    var y = h - 40, bh = 28;
    var bg = tone === 'good' ? '#ecfdf5' : (tone === 'warn' ? '#fff7ed' : '#f8fafc');
    var fg = tone === 'good' ? '#065f46' : (tone === 'warn' ? '#9a3412' : '#475569');
    var dot = tone === 'good' ? '#059669' : (tone === 'warn' ? '#ea580c' : '#64748b');
    D.fillRR(g, 12, y, w - 24, bh, 10, bg);
    D.dot(g, 26, y + bh / 2, 3.5, dot);
    fitText(g, msg, 36, y + bh / 2, w - 58, 11.5, fg, 700);
  }

  function cultureCup(g, cx, cupY, cw, ch, soil, wet, t) {
    g.save();
    g.beginPath();
    g.ellipse(cx, cupY + ch + 2, cw * 0.55, 6, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(15,23,42,0.07)';
    g.fill();
    g.restore();
    D.fillRR(g, cx - cw / 2, cupY, cw, ch, 12, soil);
    var pebbles = [[0.18, 0.32, 3], [0.32, 0.62, 2.4], [0.55, 0.28, 2.8], [0.72, 0.58, 3.2], [0.84, 0.36, 2.2], [0.2, 0.78, 2.6], [0.48, 0.82, 2.2], [0.66, 0.8, 2.4]];
    for (var i = 0; i < pebbles.length; i++) {
      var p = pebbles[i];
      D.dot(g, cx - cw / 2 + cw * p[0], cupY + ch * p[1], p[2], wet ? '#a9c1cf' : '#cbb58e');
    }
    if (wet) {
      g.save();
      g.beginPath();
      g.ellipse(cx, cupY + ch - 9, cw * 0.36, 7, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(56,189,248,0.45)';
      g.fill();
      g.strokeStyle = 'rgba(14,165,233,0.65)';
      g.lineWidth = 1.5;
      g.beginPath();
      for (var px = -cw * 0.34; px <= cw * 0.34; px += 3) {
        var py = Math.sin(px * 0.35 + t * 2.2) * 2;
        if (px === -cw * 0.34) g.moveTo(cx + px, cupY + ch - 9 + py);
        else g.lineTo(cx + px, cupY + ch - 9 + py);
      }
      g.stroke();
      g.restore();
    }
    D.strokeRR(g, cx - cw / 2, cupY, cw, ch, 12, '#cbd5e1', 2);
  }

  /* ============================================================
     实验 19：植物的扦插与嫁接
     ============================================================ */
  function exp19Cut(s) {
    var reasons = [];
    if (s.branch === 'weak') reasons.push('枝条细弱、没有芽');
    else if (s.branch === 'leafy') reasons.push('叶片过多，水分蒸发快');
    if (s.cutEnd === 'flat') reasons.push('下端平切，吸水面积太小');
    else if (s.cutEnd === 'reverse') reasons.push('上下端颠倒，芽朝下');
    if (s.moist === 'dry') reasons.push('基质干燥暴晒，枝条失水');
    else if (s.moist === 'wet') reasons.push('基质积水，切口容易腐烂');
    var okCfg = reasons.length === 0;
    return { okCfg: okCfg, reasons: reasons, alive: okCfg && (s.days || 0) >= 20 };
  }

  function exp19Graft(s) {
    var aligned = s.align === 'aligned';
    return { aligned: aligned, alive: aligned && (s.days || 0) >= 20 };
  }

  function exp19Sex(s) {
    var full = s.pollinate === 'full';
    return { full: full, alive: full && (s.days || 0) >= 12 };
  }

  function exp19Result(s) {
    var d = s.days || 0;
    if (s.mode === 'cut') {
      var c = exp19Cut(s);
      if (!c.okCfg) return '未成活';
      return d >= 20 ? '已生根' : (d > 0 ? '正在生根' : '等待培养');
    }
    if (s.mode === 'graft') {
      var gr = exp19Graft(s);
      if (!gr.aligned) return '未愈合';
      return d >= 20 ? '已愈合' : (d > 0 ? '正在愈合' : '等待培养');
    }
    var sx = exp19Sex(s);
    if (!sx.full) return d >= 12 ? '果实缺粒' : '传粉不足';
    return d >= 12 ? '果实和种子形成' : (d >= 5 ? '正在受精' : (d > 0 ? '花粉管伸长' : '等待传粉'));
  }

  function drawExp19CutInset(g, w, s) {
    var boxW = 86, boxH = 88, bx = w - 14 - boxW, by = 50;
    D.fillRR(g, bx, by, boxW, boxH, 10, '#ffffff');
    D.strokeRR(g, bx, by, boxW, boxH, 10, '#e2e8f0', 1.5);
    var mx = bx + boxW / 2;
    var top = by + 17, bot = by + 51;
    fitText(g, '切口', bx + 8, by + 12, 34, 9.5, '#94a3b8', 700, 'left');
    var stemColor = '#15803d';
    if (s.cutEnd === 'slant') {
      g.save();
      g.fillStyle = stemColor;
      g.beginPath();
      g.moveTo(mx - 4, top);
      g.lineTo(mx + 4, top);
      g.lineTo(mx + 4, bot - 6);
      g.lineTo(mx - 4, bot + 1);
      g.closePath();
      g.fill();
      g.strokeStyle = '#bbf7d0';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(mx - 4, bot + 1);
      g.lineTo(mx + 4, bot - 6);
      g.stroke();
      g.restore();
    } else {
      D.fillRR(g, mx - 4, top, 8, bot - top, 2, stemColor);
      D.line(g, mx - 4, top, mx + 4, top, '#bbf7d0', 2);
      D.line(g, mx - 4, bot, mx + 4, bot, '#bbf7d0', 2);
    }
    if (s.cutEnd === 'reverse') {
      leafShape(g, mx, bot - 10, 10, 0.7, '#65a30d');
      leafShape(g, mx, bot - 10, 10, Math.PI - 0.7, '#65a30d');
      leafShape(g, mx, bot - 20, 8, 0.85, '#84cc16');
    } else {
      leafShape(g, mx, top + 13, 10, -0.6, '#22c55e');
      leafShape(g, mx, top + 13, 10, Math.PI + 0.6, '#22c55e');
    }
    var cap = s.cutEnd === 'slant' ? '下端斜切' : (s.cutEnd === 'flat' ? '上下都平切' : '方向颠倒');
    fitText(g, cap, mx, by + 73, boxW - 10, 10.5, s.cutEnd === 'slant' ? '#15803d' : '#b45309', 700, 'center');
  }

  function drawExp19Cut(g, w, h, s, t) {
    var c = exp19Cut(s);
    var days = s.days || 0;
    progressHeader(g, w, '无性生殖 · 扦插', '#dbeafe', '#1d4ed8', days, 30, '#38bdf8');
    drawExp19CutInset(g, w, s);
    var mainH = h - 48;
    var cx = w * 0.40;
    var cw = Math.min(120, w * 0.36);
    var ch = 56;
    var cupY = mainH - ch - 4;
    var soil = s.moist === 'dry' ? '#f2e3c0' : (s.moist === 'wet' ? '#cfe1ea' : '#e4cfa9');
    cultureCup(g, cx, cupY, cw, ch, soil, s.moist === 'wet', t);
    var baseY = cupY + 14;
    if (s.moist === 'dry') {
      D.line(g, cx - cw * 0.3, cupY + 9, cx - cw * 0.2, cupY + 23, 'rgba(180,140,80,0.55)', 1.2);
      D.line(g, cx - cw * 0.2, cupY + 23, cx - cw * 0.25, cupY + 35, 'rgba(180,140,80,0.55)', 1.2);
      D.line(g, cx + cw * 0.24, cupY + 11, cx + cw * 0.18, cupY + 21, 'rgba(180,140,80,0.55)', 1.2);
    }
    var gf = clamp(days / 20, 0, 1);
    if (c.okCfg && days > 0) {
      var rootLen = gf * (ch - 20);
      g.save();
      g.lineCap = 'round';
      for (var i = 0; i < 3; i++) {
        var dir = i === 0 ? 0 : (i === 1 ? -1 : 1);
        var wob = Math.sin(t * 1.5 + i) * 1.6;
        g.beginPath();
        g.moveTo(cx, baseY + 2);
        g.quadraticCurveTo(cx + dir * (rootLen * 0.35 + wob), baseY + rootLen * 0.45, cx + dir * rootLen * 0.55 + wob, baseY + rootLen * 0.85);
        g.strokeStyle = '#fffaf0';
        g.lineWidth = 2.2;
        g.stroke();
        g.strokeStyle = 'rgba(180,120,60,0.35)';
        g.lineWidth = 0.8;
        g.stroke();
        if (gf > 0.55) {
          for (var k = 0; k < 2; k++) {
            var sx0 = cx + dir * rootLen * (0.26 + 0.16 * k);
            var sy0 = baseY + rootLen * (0.48 + 0.18 * k);
            g.beginPath();
            g.moveTo(sx0, sy0);
            g.lineTo(sx0 + dir * 7 + (k ? 3 : -2), sy0 + 7);
            g.strokeStyle = '#fffaf0';
            g.lineWidth = 1.6;
            g.stroke();
          }
        }
      }
      if (c.alive) {
        for (var r = 0; r < 6; r++) {
          var rx = cx + Math.sin(r * 1.9 + 0.4) * rootLen * 0.42;
          var ry = baseY + rootLen * (0.35 + 0.1 * r);
          D.dot(g, rx, clamp(ry, cupY + 6, cupY + ch - 6), 1.2, 'rgba(255,251,235,0.9)');
        }
      }
      g.restore();
    }
    var stemTop = cupY - 92;
    var stemColor = s.branch === 'strong' ? '#15803d' : (s.branch === 'leafy' ? '#4d7c0f' : '#9ca36a');
    var stemW = s.branch === 'strong' ? 5.5 : (s.branch === 'leafy' ? 4.5 : 3.2);
    var sway = Math.sin(t * 1.5) * (c.okCfg ? 2.2 : 1.1);
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = stemColor;
    g.lineWidth = stemW;
    g.beginPath();
    g.moveTo(cx, cupY + 12);
    g.quadraticCurveTo(cx + sway * 0.4, (cupY + stemTop) / 2, cx + sway, stemTop);
    g.stroke();
    g.restore();
    function stemPoint(k) {
      return { x: cx + sway * k * k, y: lerp(cupY + 12, stemTop, k) };
    }
    var droop = c.okCfg ? 0 : (s.cutEnd === 'reverse' ? 0.35 : 0.9);
    var leafColor = c.okCfg ? '#22c55e' : (s.moist === 'dry' ? '#a3b35c' : '#6b8f3a');
    var leafAlpha = c.okCfg ? 1 : 0.9;
    var leafSpots = [];
    if (s.branch === 'leafy') leafSpots = [[0.42, -1, 19], [0.54, 1, 18], [0.66, -1, 20], [0.78, 1, 19], [0.9, -1, 17]];
    else if (s.branch === 'weak') leafSpots = [[0.56, 1, 10]];
    else leafSpots = [[0.67, -1, 17], [0.82, 1, 16]];
    if (s.cutEnd === 'reverse') {
      leafSpots = [[0.12, -1, 16], [0.24, 1, 16], [0.36, -1, 15], [0.48, 1, 14]];
    }
    for (var li = 0; li < leafSpots.length; li++) {
      var sp = leafSpots[li];
      var pt = stemPoint(sp[0]);
      var side = sp[1];
      var ang = side > 0 ? -0.55 + droop * 0.9 : Math.PI + 0.55 - droop * 0.9;
      if (s.cutEnd === 'reverse') ang = side > 0 ? 0.55 : Math.PI - 0.55;
      leafShape(g, pt.x, pt.y, sp[2], ang, leafColor, leafAlpha);
    }
    if (s.branch === 'strong' && s.cutEnd !== 'reverse') {
      var tp = stemPoint(1);
      leafShape(g, tp.x, tp.y, 9, -0.95, c.okCfg ? '#4ade80' : '#84a84a');
      leafShape(g, tp.x, tp.y, 9, Math.PI + 0.95, c.okCfg ? '#4ade80' : '#84a84a');
    }
    var topX = cx + sway;
    fitText(g, '月季枝条', topX, stemTop - 14, 86, 10.5, '#475569', 700, 'center');
    if (c.okCfg && days > 0) {
      fitText(g, '新根', cx - cw / 2 - 8, cupY + ch / 2 + 4, 44, 10.5, '#92400e', 700, 'right');
      D.line(g, cx - cw / 2 - 5, cupY + ch / 2 + 4, cx - 12, cupY + ch / 2 + 1, 'rgba(146,64,14,0.4)', 1);
    }
    if (c.alive) {
      fitText(g, '新芽', topX + 22, stemTop + 6, 36, 10.5, '#15803d', 700, 'left');
      D.line(g, topX + 6, stemTop + 3, topX + 18, stemTop + 5, 'rgba(21,128,61,0.45)', 1);
      var tw = (t * 1.7) % 1;
      g.save();
      g.globalAlpha = 1 - tw;
      D.dot(g, topX + 16 + tw * 10, stemTop - 8, 2.2, '#34d399');
      D.dot(g, topX - 14 - tw * 8, stemTop + 4, 1.8, '#6ee7b7');
      g.restore();
    }
    var tone = 'info', msg = '';
    if (!c.okCfg) { tone = 'warn'; msg = c.reasons[0] + '，暂未成活'; }
    else if (days < 20) msg = '正在生根，把培养天数调到 20 天以上';
    else { tone = 'good'; msg = '新根和新芽长出，扦插成活！'; }
    statusBar(g, w, h, msg, tone);
  }

  function drawExp19Graft(g, w, h, s, t) {
    var gr = exp19Graft(s);
    var days = s.days || 0;
    var k = clamp(days / 20, 0, 1);
    progressHeader(g, w, '无性生殖 · 嫁接', '#ede9fe', '#6d28d9', days, 30, '#a78bfa');
    var mainH = h - 48;
    var cx = w * 0.40;
    var cw = Math.min(120, w * 0.36);
    var ch = 56;
    var cupY = mainH - ch - 4;
    var junctionY = 154;
    var shift = gr.aligned ? 0 : 16;
    cultureCup(g, cx, cupY, cw, ch, '#e4cfa9', false, t);
    g.save();
    g.lineCap = 'round';
    for (var i = 0; i < 4; i++) {
      var dir = i % 2 === 0 ? -1 : 1;
      g.beginPath();
      g.moveTo(cx, cupY + 14);
      g.quadraticCurveTo(cx + dir * 12, cupY + 26, cx + dir * (14 + i * 4), cupY + 44);
      g.strokeStyle = '#8a5a2b';
      g.lineWidth = 2;
      g.stroke();
    }
    g.strokeStyle = '#92400e';
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(cx, cupY + 8);
    g.lineTo(cx, junctionY + 2);
    g.stroke();
    g.strokeStyle = '#b45309';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(cx - 2, cupY + 12);
    g.lineTo(cx - 2, junctionY);
    g.stroke();
    g.restore();
    var sway = Math.sin(t * 1.4 + 0.6) * 2;
    var scionBaseX = cx + shift;
    var scionTopX = cx + shift + (gr.aligned ? 0 : 6) + sway;
    var scionTopY = 80;
    g.save();
    g.lineCap = 'round';
    var scionTone = gr.aligned ? '#15803d' : (k >= 1 ? '#8b8f5a' : '#22c55e');
    g.strokeStyle = scionTone;
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(scionBaseX, junctionY);
    g.lineTo(scionTopX, scionTopY);
    g.stroke();
    g.restore();
    if (gr.aligned && k > 0) {
      g.save();
      g.globalAlpha = 0.85;
      g.beginPath();
      g.ellipse(cx, junctionY - 3, 6 + 11 * k, 4 + 7 * k, 0, 0, Math.PI * 2);
      g.fillStyle = '#86efac';
      g.fill();
      g.strokeStyle = '#16a34a';
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
    }
    D.fillRR(g, cx - 5.5, junctionY - 3, 11, 4, 2, '#f59e0b');
    D.fillRR(g, scionBaseX - 4, junctionY - 6, 8, 4, 2, '#f59e0b');
    if (!gr.aligned) {
      D.line(g, cx + 3, junctionY - 2, scionBaseX - 2, junctionY - 2, '#dc2626', 1.6, [3, 3]);
    }
    function scionPoint(f) {
      return { x: lerp(scionBaseX, scionTopX, f), y: lerp(junctionY, scionTopY, f) };
    }
    var scionDroop = (!gr.aligned && k >= 1) ? 0.8 : 0;
    var scionLeafColor = (!gr.aligned && k >= 1) ? '#a3a35a' : '#22c55e';
    var lf1 = scionPoint(0.34);
    leafShape(g, lf1.x, lf1.y, 17, -0.55 + scionDroop, scionLeafColor);
    var lf2 = scionPoint(0.64);
    leafShape(g, lf2.x, lf2.y, 16, -0.48 + scionDroop, scionLeafColor);
    if (gr.alive) {
      var t1p = scionPoint(0.98);
      leafShape(g, t1p.x, t1p.y, 12, -0.95, '#4ade80');
      leafShape(g, t1p.x, t1p.y, 12, Math.PI + 0.95, '#4ade80');
      fitText(g, '新芽', scionTopX + 24, scionTopY - 2, 36, 10.5, '#15803d', 700, 'left');
      D.line(g, scionTopX + 7, scionTopY, scionTopX + 20, scionTopY - 2, 'rgba(21,128,61,0.45)', 1);
      var tw = (t * 1.7) % 1;
      g.save();
      g.globalAlpha = 1 - tw;
      D.dot(g, scionTopX + 16 + tw * 9, scionTopY - 12, 2.2, '#34d399');
      g.restore();
    } else {
      var t0p = scionPoint(0.98);
      leafShape(g, t0p.x, t0p.y, 8, -0.95, scionLeafColor);
      leafShape(g, t0p.x, t0p.y, 8, Math.PI + 0.95, scionLeafColor);
    }
    fitText(g, '接穗', cx - 12, 110, 46, 11, '#15803d', 700, 'right');
    D.line(g, cx - 9, 110, cx - 4, 110, 'rgba(21,128,61,0.5)', 1);
    fitText(g, '形成层', cx - 12, junctionY, 48, 10.5, '#b45309', 700, 'right');
    D.line(g, cx - 9, junctionY, cx - 5, junctionY, 'rgba(180,83,9,0.55)', 1);
    fitText(g, '砧木', cx - 12, 222, 46, 11, '#92400e', 700, 'right');
    D.line(g, cx - 9, 222, cx - 7, 222, 'rgba(146,64,14,0.5)', 1);
    var ix = w - 48, iy = 88, ir = 30;
    D.circle(g, ix, iy, ir, '#ffffff', '#e2e8f0', 1.5);
    g.save();
    g.beginPath();
    g.arc(ix, iy, ir - 2, 0, Math.PI * 2);
    g.clip();
    var insetShift = gr.aligned ? 0 : 11;
    var scionBottom = gr.aligned ? iy + 2 : iy - 4;
    var rootTop = gr.aligned ? iy + 2 : iy + 4;
    D.fillRR(g, ix - 15 + insetShift, iy - 28, 30, scionBottom - (iy - 28), 5, '#22c55e');
    D.fillRR(g, ix - 15, rootTop, 30, iy + 28 - rootTop, 5, '#b45309');
    D.fillRR(g, ix - 13 + insetShift, scionBottom - 6, 26, 6, 2, '#f59e0b');
    D.fillRR(g, ix - 13, rootTop, 26, 6, 2, '#f59e0b');
    if (gr.aligned) {
      g.globalAlpha = 0.5;
      D.fillRR(g, ix - 15, iy - 1, 30, 5, 2, '#fbbf24');
      g.globalAlpha = 1;
    } else {
      D.line(g, ix - 8, iy - 2, ix + 12, iy + 2, '#dc2626', 1.6);
    }
    g.restore();
    fitText(g, '形成层放大', ix, iy + 42, 70, 9.5, '#64748b', 700, 'center');
    var tone = 'info', msg = '';
    if (!gr.aligned) { tone = 'warn'; msg = '形成层没有对齐，接穗难以吸收水分'; }
    else if (days < 20) msg = '形成层对齐，正在愈合，培养到 20 天以上';
    else { tone = 'good'; msg = '形成层愈合，接穗长出新芽，嫁接成活！'; }
    statusBar(g, w, h, msg, tone);
  }

  function drawExp19Sex(g, w, h, s, t) {
    var sx = exp19Sex(s);
    var days = s.days || 0;
    progressHeader(g, w, '有性生殖 · 对比', '#fce7f3', '#be185d', days, 30, '#f472b6');
    var mainH = h - 48;
    var baseY = mainH - 4;
    D.line(g, 20, baseY + 4, w - 20, baseY + 4, 'rgba(148,163,184,0.28)', 2);
    var swayA = Math.sin(t * 1.4) * 2.2;
    var swayB = Math.sin(t * 1.4 + 1.2) * 1.8;
    peaPlant(g, w * 0.16, baseY, 92, { leaves: 3, leafLen: 17, stem: '#15803d', tone: '#22c55e', flower: '#f472b6', sway: swayA, stemW: 4 });
    peaPlant(g, w * 0.84, baseY, 48, { leaves: 2, leafLen: 13, stem: '#15803d', tone: '#22c55e', flower: '#fbcfe8', sway: swayB, stemW: 3.2 });
    fitText(g, '父本 DD', w * 0.16, 62, w * 0.3, 11.5, '#1d4ed8', 800, 'center');
    fitText(g, '高茎', w * 0.16, 77, w * 0.3, 10.5, '#059669', 700, 'center');
    fitText(g, '母本 dd', w * 0.84, 62, w * 0.3, 11.5, '#b45309', 800, 'center');
    fitText(g, '矮茎', w * 0.84, 77, w * 0.3, 10.5, '#d97706', 700, 'center');
    pillTag(g, sx.full ? '传粉充分' : '传粉不足', w / 2, 70, sx.full ? '#dcfce7' : '#fee2e2', sx.full ? '#15803d' : '#b91c1c', 10.5);
    var gy = 104;
    var lx = w * 0.41, rx = w * 0.59;
    fitText(g, '精子', lx, gy - 22, 60, 10, '#2563eb', 700, 'center');
    fitText(g, '卵细胞', rx, gy - 22, 60, 10, '#be185d', 700, 'center');
    D.circle(g, lx, gy, 15, '#dbeafe', '#2563eb', 2);
    D.circle(g, rx, gy, 15, '#fce7f3', '#be185d', 2);
    fitText(g, 'D', lx, gy + 1, 30, 15, '#1d4ed8', 800, 'center');
    fitText(g, 'd', rx, gy + 1, 30, 15, '#be185d', 800, 'center');
    fitText(g, '+', w / 2, gy, 18, 16, '#94a3b8', 700, 'center');
    var zygY = 150;
    D.arrow(g, w / 2, gy + 20, w / 2, zygY - 15, '#94a3b8', 2);
    var nDots = sx.full ? 3 : 1;
    for (var i = 0; i < nDots; i++) {
      var ph = (t * 0.55 + i * 0.33) % 1;
      var ax = lerp(lx + 15, w / 2 - 3, ph);
      var ay = lerp(gy + 4, zygY - 14, ph);
      var bx = lerp(rx - 15, w / 2 + 3, ph);
      var by = lerp(gy + 4, zygY - 14, ph);
      g.save();
      g.globalAlpha = 0.35 + 0.55 * (1 - ph);
      D.dot(g, ax, ay, 3, '#2563eb');
      D.dot(g, bx, by, 3, '#db2777');
      g.restore();
    }
    pillTag(g, '受精卵 Dd', w / 2, zygY, '#ede9fe', '#6d28d9', 11.5);
    var podY = 200;
    D.arrow(g, w / 2, zygY + 13, w / 2, podY - 24, '#94a3b8', 2);
    if (days < 5) {
      D.circle(g, w / 2, podY, 15, '#fce7f3', '#f472b6', 2);
      D.circle(g, w / 2, podY, 6, '#fde68a', '#f59e0b', 1.5);
      g.save();
      g.strokeStyle = '#f472b6';
      g.lineWidth = 3;
      for (var p = 0; p < 5; p++) {
        var pa = -Math.PI / 2 + (p - 2) * 0.62 + Math.sin(t * 1.2 + p) * 0.05;
        g.beginPath();
        g.moveTo(w / 2 + Math.cos(pa) * 8, podY + Math.sin(pa) * 8);
        g.lineTo(w / 2 + Math.cos(pa) * 16, podY + Math.sin(pa) * 16);
        g.stroke();
      }
      g.restore();
    } else {
      var podK = clamp((days - 5) / 7, 0, 1);
      var podW = 26 + 26 * podK;
      var podH = 20 + 12 * podK;
      g.save();
      g.translate(w / 2, podY);
      g.rotate(-0.16);
      g.beginPath();
      g.ellipse(0, 0, podW / 2, podH / 2, 0, 0, Math.PI * 2);
      g.fillStyle = sx.full ? '#86efac' : '#bbf7d0';
      g.fill();
      g.strokeStyle = '#16a34a';
      g.lineWidth = 2;
      g.stroke();
      var seedCount;
      if (sx.full) seedCount = days >= 12 ? 4 : Math.max(1, Math.min(3, Math.floor((days - 5) / 2) + 1));
      else seedCount = days >= 12 ? 2 : 1;
      for (var j = 0; j < 4; j++) {
        var sxp = -podW * 0.31 + j * (podW * 0.62 / 3);
        var syp = Math.sin(j * 0.8) * 3;
        if (j < seedCount) {
          D.circle(g, sxp, syp, 4.2, '#fde68a', '#d97706', 1.2);
        } else {
          g.save();
          g.setLineDash([2, 2]);
          g.strokeStyle = '#94a3b8';
          g.lineWidth = 1;
          g.beginPath();
          g.arc(sxp, syp, 3.4, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
      }
      g.restore();
    }
    var sub = '';
    var subColor = '#64748b';
    if (days < 5) { sub = '花粉管伸长，准备受精'; }
    else if (days < 12) { sub = '受精卵发育，子房开始发育'; }
    else if (sx.full) { sub = '子代 Dd · 高茎'; subColor = '#15803d'; }
    else { sub = '部分胚珠未受精，果实缺粒'; subColor = '#b45309'; }
    fitText(g, sub, w / 2, 250, w * 0.54, 11, subColor, 700, 'center');
    var tone = 'info', msg = '';
    if (!sx.full) { tone = 'warn'; msg = days >= 12 ? '传粉不足，部分胚珠没有受精，果实缺粒' : '传粉不足，落到柱头上的花粉太少'; }
    else if (days < 5) { msg = '花粉落到柱头上，花粉管正在伸长'; }
    else if (days < 12) { msg = '精子与卵细胞结合，受精卵正在发育'; }
    else { tone = 'good'; msg = '果实和种子形成：后代具有双亲的遗传特性'; }
    statusBar(g, w, h, msg, tone);
  }

  EX.exp19 = {
    init: function (container, ctx) {
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '扦插、嫁接与有性生殖的操作和生长过程示意',
          draw: function (g, w, h, s, t) {
            var bg = g.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#fbfdff');
            bg.addColorStop(1, '#eff6ff');
            g.fillStyle = bg;
            g.fillRect(0, 0, w, h);
            if (s.mode === 'cut') drawExp19Cut(g, w, h, s, t);
            else if (s.mode === 'graft') drawExp19Graft(g, w, h, s, t);
            else drawExp19Sex(g, w, h, s, t);
          }
        },
        controls: [
          { type: 'buttons', id: 'mode', label: '繁殖方式', value: 'cut', options: [
            { label: '扦插', value: 'cut' },
            { label: '嫁接', value: 'graft' },
            { label: '有性生殖', value: 'sex' }
          ] },
          { type: 'select', id: 'branch', label: '扦插 · 枝条', value: 'weak', options: [
            { label: '健壮、带饱满的芽', value: 'strong' },
            { label: '细弱、没有芽', value: 'weak' },
            { label: '叶片留得过多', value: 'leafy' }
          ] },
          { type: 'buttons', id: 'cutEnd', label: '扦插 · 下端切口', value: 'flat', options: [
            { label: '下端斜切、上端平切', value: 'slant' },
            { label: '上下都平切', value: 'flat' },
            { label: '上下端颠倒', value: 'reverse' }
          ] },
          { type: 'select', id: 'moist', label: '扦插 · 基质与养护', value: 'dry', options: [
            { label: '疏松湿润、适当遮阴', value: 'moist' },
            { label: '干燥、阳光暴晒', value: 'dry' },
            { label: '积水、不透气', value: 'wet' }
          ] },
          { type: 'buttons', id: 'align', label: '嫁接 · 形成层', value: 'off', options: [
            { label: '紧密对齐', value: 'aligned' },
            { label: '错开', value: 'off' }
          ] },
          { type: 'buttons', id: 'pollinate', label: '有性生殖 · 传粉', value: 'full', options: [
            { label: '传粉充分', value: 'full' },
            { label: '传粉不足', value: 'less' }
          ] },
          { type: 'range', id: 'days', label: '培养天数', min: 0, max: 30, step: 1, value: 0, unit: ' 天' }
        ],
        actions: [
          { id: 'record', label: '完成培养并记录结果', primary: true, run: function (api) {
              var s = api.state;
              if (s.mode === 'cut') {
                var c = exp19Cut(s);
                if (!c.okCfg) { api.toast('还没有成活：' + c.reasons[0] + '。'); return; }
                if ((s.days || 0) < 20) { api.toast('方案对了，把培养天数调到 20 天以上再记录。'); return; }
                api.toast('扦插枝条长出新根和新芽，无性生殖成活了！');
                api.setMany({ cutOk: true });
                api.refresh();
              } else if (s.mode === 'graft') {
                var gr = exp19Graft(s);
                if (!gr.aligned) { api.toast('接穗和砧木的形成层错开了，再调整一下。'); return; }
                if ((s.days || 0) < 20) { api.toast('形成层对齐了，培养到 20 天以上再记录。'); return; }
                api.toast('形成层愈合，接穗长出新芽，嫁接成活了！');
                api.setMany({ graftOk: true });
                api.refresh();
              } else {
                var sx = exp19Sex(s);
                if (!sx.full) { api.toast('传粉不足，部分胚珠没有受精，先保证传粉充分。'); return; }
                if ((s.days || 0) < 12) { api.toast('受精卵正在发育，培养到 12 天看到果实和种子再记录。'); return; }
                api.toast('果实和种子形成，后代具有双亲的遗传特性。');
                api.setMany({ sexOk: true });
                api.refresh();
              }
            } },
          { id: 'reset', label: '恢复初始参数', run: function (api) {
              api.setMany({ mode: 'cut', branch: 'weak', cutEnd: 'flat', moist: 'dry', align: 'off', pollinate: 'full', days: 0 });
              api.refresh();
              api.toast('参数已恢复初始，已经记录的结果会保留。');
            } }
        ],
        readouts: [
          { label: '当前方式', value: function (s) { return s.mode === 'cut' ? '扦插（无性）' : (s.mode === 'graft' ? '嫁接（无性）' : '有性生殖对比'); } },
          { label: '培养结果', value: function (s) { return exp19Result(s); } },
          { label: '遗传来源', value: function (s) { return s.mode === 'sex' ? '双亲' : (s.mode === 'graft' ? '接穗（无性）' : '母本（无性）'); } },
          { label: '后代变异', value: function (s) { return s.mode === 'sex' ? '更丰富' : '较少'; } },
          { label: '已记录', value: function (s, m) { return m.records + ' / 3'; } }
        ],
        initial: { cutOk: false, graftOk: false, sexOk: false },
        compute: function (s) {
          return { records: (s.cutOk ? 1 : 0) + (s.graftOk ? 1 : 0) + (s.sexOk ? 1 : 0) };
        },
        tasks: [
          { id: 'cut', label: '扦插：选健壮枝条、下端斜切、湿润遮阴，培养到 20 天以上并记录生根', test: function (s) { return !!s.cutOk; } },
          { id: 'graft', label: '嫁接：让接穗与砧木的形成层紧密对齐，培养到 20 天以上并记录愈合成活', test: function (s) { return !!s.graftOk; } },
          { id: 'sex', label: '有性生殖对比：传粉充分，培养到 12 天看到果实和种子，并记录对比结果', test: function (s) { return !!s.sexOk; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '<strong>动手提示：</strong>先在“扦插”里改进枝条、切口和养护，把天数拖到 20 天以上，再点“完成培养并记录结果”；切换到“嫁接”调整形成层；最后到“有性生殖”对比双亲遗传。<br>无性生殖（扦插、嫁接）不经过精卵结合，后代只具有母本的遗传特性；有性生殖经过精卵结合，后代具有双亲的遗传特性，变异更丰富。'
      });
    }
  };

  /* ============================================================
     实验 20：基因的传递与性状
     ============================================================ */
  function exp20Alleles(geno) {
    if (geno === 'DD') return ['D', 'D'];
    if (geno === 'Dd') return ['D', 'd'];
    return ['d', 'd'];
  }

  function exp20Child(x, y) {
    var d = (x === 'D' ? 1 : 0) + (y === 'D' ? 1 : 0);
    return d === 2 ? 'DD' : (d === 1 ? 'Dd' : 'dd');
  }

  function exp20Gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = b; b = a % b; a = t; }
    return a || 1;
  }

  function exp20Cross(p1, p2) {
    var ga = exp20Alleles(p1), gb = exp20Alleles(p2);
    var cells = [], tall = 0, dwarf = 0, cDD = 0, cDd = 0, cdd = 0;
    for (var i = 0; i < 2; i++) {
      for (var j = 0; j < 2; j++) {
        var gt = exp20Child(ga[i], gb[j]);
        var isTall = gt !== 'dd';
        if (isTall) tall++; else dwarf++;
        if (gt === 'DD') cDD++; else if (gt === 'Dd') cDd++; else cdd++;
        cells.push({ a: ga[i], b: gb[j], gt: gt, tall: isTall });
      }
    }
    var ratio = '';
    if (dwarf === 0) ratio = '全部高茎';
    else if (tall === 0) ratio = '全部矮茎';
    else { var g = exp20Gcd(tall, dwarf); ratio = (tall / g) + '∶' + (dwarf / g); }
    return { ga: ga, gb: gb, cells: cells, tall: tall, dwarf: dwarf, cDD: cDD, cDd: cDd, cdd: cdd, ratio: ratio, tallPct: tall * 25 };
  }

  function exp20GenoText(m) {
    var parts = [];
    if (m.cDD) parts.push('DD ' + m.cDD);
    if (m.cDd) parts.push('Dd ' + m.cDd);
    if (m.cdd) parts.push('dd ' + m.cdd);
    return parts.join(' · ');
  }

  function drawExp20(g, w, h, s, t) {
    var m = exp20Cross(s.p1, s.p2);
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fbfdff');
    bg.addColorStop(1, '#f5f3ff');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    var cardW = Math.min(200, w * 0.42);
    var cardH = 72;
    var cardY = 12;
    var leftX = w * 0.04;
    var rightX = w - w * 0.04 - cardW;
    function parentCard(x, label, geno, isTall, sway) {
      D.fillRR(g, x, cardY, cardW, cardH, 12, '#ffffff');
      D.strokeRR(g, x, cardY, cardW, cardH, 12, '#e2e8f0', 1.5);
      D.fillRR(g, x, cardY + 12, 4, cardH - 24, 2, isTall ? '#34d399' : '#fbbf24');
      fitText(g, label, x + 12, cardY + 15, cardW - 52, 10, '#64748b', 700, 'left');
      fitText(g, geno, x + 12, cardY + 38, 50, 19, '#0f172a', 800, 'left');
      fitText(g, isTall ? '高茎' : '矮茎', x + 12, cardY + 58, 46, 11, isTall ? '#059669' : '#d97706', 700, 'left');
      var plantH = isTall ? 36 : 20;
      peaPlant(g, x + cardW - 27, cardY + 64, plantH, { leaves: isTall ? 3 : 2, leafLen: isTall ? 12 : 8, stem: '#15803d', tone: '#22c55e', sway: sway, stemW: 3, pod: isTall ? '#86efac' : null });
    }
    parentCard(leftX, '父本 ♂', s.p1, s.p1 !== 'dd', Math.sin(t * 1.5) * 2);
    parentCard(rightX, '母本 ♀', s.p2, s.p2 !== 'dd', Math.sin(t * 1.5 + 1.1) * 2);
    fitText(g, '×', w / 2, cardY + 36, 20, 20, '#94a3b8', 700, 'center');
    var gy = 104;
    function gametes(x0, alleles, phase) {
      var xs = [x0 + cardW * 0.36, x0 + cardW * 0.6];
      fitText(g, '配子', x0 + 10, gy, 40, 9.5, '#94a3b8', 700, 'left');
      for (var i = 0; i < 2; i++) {
        var bob = Math.sin(t * 2 + i * 1.2 + phase) * 1.8;
        var isD = alleles[i] === 'D';
        D.circle(g, xs[i], gy + bob, 11, isD ? '#dbeafe' : '#ffedd5', isD ? '#2563eb' : '#ea580c', 1.8);
        fitText(g, alleles[i], xs[i], gy + bob + 1, 24, 13, isD ? '#1d4ed8' : '#c2410c', 800, 'center');
      }
    }
    gametes(leftX, m.ga, 0);
    gametes(rightX, m.gb, 1.1);
    var size = Math.min(164, w - 128);
    var cell = size / 2;
    var x0 = (w - size) / 2;
    var y0 = 136;
    fitText(g, '母本配子', x0 + size / 2, y0 - 26, size, 10, '#94a3b8', 700, 'center');
    g.save();
    g.translate(x0 - 32, y0 + size / 2);
    g.rotate(-Math.PI / 2);
    g.font = '700 10px ' + FONT;
    g.fillStyle = '#94a3b8';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('父本配子', 0, 0);
    g.restore();
    for (var ci = 0; ci < 2; ci++) {
      var isDc = m.gb[ci] === 'D';
      fitText(g, m.gb[ci], x0 + cell * (ci + 0.5), y0 - 11, 24, 12, isDc ? '#1d4ed8' : '#c2410c', 800, 'center');
    }
    for (var ri = 0; ri < 2; ri++) {
      var isDr = m.ga[ri] === 'D';
      fitText(g, m.ga[ri], x0 - 13, y0 + cell * (ri + 0.5), 24, 12, isDr ? '#1d4ed8' : '#c2410c', 800, 'center');
    }
    for (var rr = 0; rr < 2; rr++) {
      for (var cc = 0; cc < 2; cc++) {
        var info = m.cells[rr * 2 + cc];
        var cxp = x0 + cc * cell, cyp = y0 + rr * cell;
        D.fillRR(g, cxp + 2, cyp + 2, cell - 4, cell - 4, 9, info.tall ? '#e7f8ef' : '#fff4dd');
        var pulse = 0.22 + 0.22 * Math.sin(t * 2 + rr * 1.4 + cc * 0.8);
        D.strokeRR(g, cxp + 2, cyp + 2, cell - 4, cell - 4, 9, info.tall ? 'rgba(5,150,105,' + pulse + ')' : 'rgba(217,119,6,' + pulse + ')', 1.5);
        fitText(g, info.gt, cxp + cell / 2, cyp + cell * 0.4, cell - 12, cell < 70 ? 14 : 16, info.tall ? '#065f46' : '#92400e', 800, 'center');
        fitText(g, info.tall ? '高茎' : '矮茎', cxp + cell / 2, cyp + cell * 0.7, cell - 12, cell < 70 ? 9.5 : 10.5, info.tall ? '#059669' : '#d97706', 700, 'center');
      }
    }
    D.strokeRR(g, x0, y0, size, size, 11, '#cbd5e1', 1.5);
    var baseY = 346;
    for (var oi = 0; oi < m.cells.length; oi++) {
      var o = m.cells[oi];
      var ox = w * 0.2 + oi * (w * 0.6 / 3);
      var hgt = o.tall ? 34 : 18;
      peaPlant(g, ox, baseY, hgt, { leaves: o.tall ? 3 : 2, leafLen: o.tall ? 11 : 7, stem: '#15803d', tone: '#22c55e', sway: Math.sin(t * 1.7 + oi * 0.9) * 2.4, stemW: o.tall ? 3 : 2.2 });
      fitText(g, o.tall ? '高茎' : '矮茎', ox, 362, 42, 9.5, o.tall ? '#059669' : '#d97706', 700, 'center');
    }
  }

  EX.exp20 = {
    init: function (container, ctx) {
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 372,
          ariaLabel: '豌豆亲本、配子、子代基因组合与性状表现示意',
          draw: function (g, w, h, s, t) {
            drawExp20(g, w, h, s, t);
          }
        },
        controls: [
          { type: 'buttons', id: 'p1', label: '父本基因组成', value: 'DD', options: [
            { label: 'DD 高茎', value: 'DD' },
            { label: 'Dd 高茎', value: 'Dd' },
            { label: 'dd 矮茎', value: 'dd' }
          ] },
          { type: 'buttons', id: 'p2', label: '母本基因组成', value: 'dd', options: [
            { label: 'DD 高茎', value: 'DD' },
            { label: 'Dd 高茎', value: 'Dd' },
            { label: 'dd 矮茎', value: 'dd' }
          ] }
        ],
        actions: [
          { id: 'record', label: '记录本次杂交结果', primary: true, run: function (api) {
              var s = api.state, a = s.p1, b = s.p2;
              var msg = '';
              var flags = {};
              if ((a === 'DD' && b === 'dd') || (a === 'dd' && b === 'DD')) {
                msg = '子一代全部是高茎，基因组成都是 Dd，隐性基因 d 没有消失。';
                flags.cross1 = true;
              } else if (a === 'Dd' && b === 'Dd') {
                msg = '子二代高茎∶矮茎约为 3∶1，隐性性状在 dd 时重新出现。';
                flags.cross2 = true;
              } else if ((a === 'Dd' && b === 'dd') || (a === 'dd' && b === 'Dd')) {
                msg = '子代高茎∶矮茎约为 1∶1，Dd 与 dd 各占一半。';
                flags.cross3 = true;
              } else {
                msg = '这次组合的子代性状比较单一，换一组亲本再记录。';
              }
              api.toast(msg);
              if (Object.keys(flags).length) {
                api.setMany(flags);
                api.refresh();
              }
            } },
          { id: 'reset', label: '恢复初始亲本', run: function (api) {
              api.setMany({ p1: 'DD', p2: 'dd' });
              api.refresh();
              api.toast('亲本已恢复为 DD × dd，已经记录的结果会保留。');
            } }
        ],
        readouts: [
          { label: '亲本组合', value: function (s) { return s.p1 + ' × ' + s.p2; } },
          { label: '子代基因组成', value: function (s, m) { return exp20GenoText(m); } },
          { label: '子代表现', html: true, value: function (s, m) { return '<span style="color:#059669;font-weight:800">高茎 ' + m.tall + '</span> ∶ <span style="color:#d97706;font-weight:800">矮茎 ' + m.dwarf + '</span>'; } },
          { label: '高茎比例', value: function (s, m) { return m.tallPct + '%'; } },
          { label: '已记录', value: function (s, m) { return m.records + ' / 3'; } }
        ],
        initial: { cross1: false, cross2: false, cross3: false },
        compute: function (s) {
          var m = exp20Cross(s.p1, s.p2);
          m.records = (s.cross1 ? 1 : 0) + (s.cross2 ? 1 : 0) + (s.cross3 ? 1 : 0);
          return m;
        },
        tasks: [
          { id: 'cross1', label: '记录 DD × dd：子代全部为高茎，基因组成都是 Dd', test: function (s) { return !!s.cross1; } },
          { id: 'cross2', label: '记录 Dd × Dd：子代出现 3∶1 的性状分离，DD、Dd、dd 都会出现', test: function (s) { return !!s.cross2; } },
          { id: 'cross3', label: '记录 Dd × dd：子代高茎与矮茎约为 1∶1', test: function (s) { return !!s.cross3; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '<strong>动手提示：</strong>先保持 DD × dd，点“记录本次杂交结果”；再把父本、母本都换成 Dd，观察 3∶1 和 DD、Dd、dd 三种基因组成；最后试 Dd × dd。显性基因 D 存在时表现为高茎，只有 dd 才表现为矮茎；隐性基因只是没有表现，并没有消失。'
      });
    }
  };

  /* ============================================================
     实验 21：自然选择模拟器
     ============================================================ */
  function exp21Rand(i) {
    var x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function exp21Advance(api, steps) {
    var s = api.state;
    var env = s.env === 'dark' ? 'dark' : 'light';
    var pressure = Number(s.pressure) || 0;
    var p = pressure / 100;
    var light = s.light == null ? 50 : s.light;
    var dark = s.dark == null ? 50 : s.dark;
    var gen = s.generation || 0;
    var zeroStreak = s.zeroStreak || 0;
    var t1 = !!s.t1, t2 = !!s.t2, t3 = !!s.t3;
    for (var k = 0; k < steps; k++) {
      var total = (light + dark) || 100;
      var pl = light / total, pd = dark / total;
      var survL = env === 'light' ? 1 - p * 0.10 : 1 - p * 0.68;
      var survD = env === 'light' ? 1 - p * 0.68 : 1 - p * 0.10;
      var wl = pl * survL, wd = pd * survD;
      var sum = wl + wd;
      if (sum <= 0.000001) { wl = 0.5; wd = 0.5; sum = 1; }
      light = Math.round(wl / sum * 100);
      dark = 100 - light;
      gen += 1;
      if (pressure === 0) zeroStreak += 1; else zeroStreak = 0;
      if (env === 'light' && dark < 30 && gen >= 2) t1 = true;
      if (env === 'dark' && light < 30 && gen >= 2) t2 = true;
      if (pressure === 0 && zeroStreak >= 3) t3 = true;
    }
    var msg;
    if (pressure === 0) msg = '天敌压力为 0：两种体色存活机会相同，比例基本不变。';
    else if (env === 'light') msg = '第 ' + gen + ' 代：浅色树干上深色个体更显眼，深色占 ' + dark + '%。';
    else msg = '第 ' + gen + ' 代：深色树干上浅色个体更显眼，浅色占 ' + light + '%。';
    api.toast(msg);
    api.setMany({ light: light, dark: dark, generation: gen, zeroStreak: zeroStreak, t1: t1, t2: t2, t3: t3 });
    api.refresh();
  }

  function drawExp21Moth(g, x, y, isDark, env, flap, scale) {
    var k = scale || 1;
    var wingH = 4.4 * (0.55 + 0.45 * Math.abs(Math.sin(flap)));
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(flap * 0.5) * 0.18);
    g.lineWidth = 1;
    g.fillStyle = isDark ? (env === 'dark' ? '#20262f' : '#3d4450') : '#f8f1de';
    g.strokeStyle = isDark ? (env === 'dark' ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.5)') : '#b9aa85';
    g.beginPath();
    g.ellipse(-4.2 * k, -1 * k, 4.2 * k, wingH * k, -0.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(4.2 * k, -1 * k, 4.2 * k, wingH * k, 0.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, 1.5 * k, 4 * k, 0, 0, Math.PI * 2);
    g.fillStyle = isDark ? '#0f172a' : '#8b7b55';
    g.fill();
    g.restore();
  }

  function drawExp21Bird(g, x, y, scale, color, flap) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    g.strokeStyle = color;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-12, 0);
    g.quadraticCurveTo(-6, -7 - flap * 5, 0, 0);
    g.quadraticCurveTo(6, -7 - flap * 5, 12, 0);
    g.stroke();
    g.restore();
  }

  function drawExp21(g, w, h, s, t) {
    var env = s.env === 'dark' ? 'dark' : 'light';
    var pressure = Number(s.pressure) || 0;
    var gen = s.generation || 0;
    var light = s.light == null ? 50 : s.light;
    var dark = s.dark == null ? 50 : s.dark;
    var total = (light + dark) || 100;
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fbfdff');
    bg.addColorStop(1, env === 'light' ? '#f5f1e6' : '#eef2f6');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    leftTag(g, '自然选择 · 桦尺蠖', 14, 12, '#cffafe', '#0e7490', 12);
    fitText(g, '第 ' + gen + ' 代', w - 16, 24, 78, 12, '#475569', 800, 'right');
    var sceneX = 12, sceneY = 46, sceneW = w - 24, sceneH = h - 46 - 46;
    var envBg = env === 'light' ? '#e8dfcc' : '#414b57';
    D.fillRR(g, sceneX, sceneY, sceneW, sceneH, 14, envBg);
    g.save();
    D.rr(g, sceneX, sceneY, sceneW, sceneH, 14);
    g.clip();
    var trunks = [[0.06, 0.11], [0.29, 0.14], [0.56, 0.10], [0.78, 0.13]];
    for (var ti = 0; ti < trunks.length; ti++) {
      var tx = sceneX + sceneW * trunks[ti][0];
      var tw = sceneW * trunks[ti][1];
      var tg = g.createLinearGradient(tx, 0, tx + tw, 0);
      tg.addColorStop(0, env === 'light' ? '#c9b88f' : '#2f3742');
      tg.addColorStop(0.5, env === 'light' ? '#dccdaa' : '#3d4753');
      tg.addColorStop(1, env === 'light' ? '#c3b188' : '#2c333d');
      g.fillStyle = tg;
      g.fillRect(tx, sceneY, tw, sceneH - 18);
      g.strokeStyle = env === 'light' ? 'rgba(120,100,70,0.28)' : 'rgba(15,23,42,0.45)';
      g.lineWidth = 1.2;
      for (var bi = 0; bi < 4; bi++) {
        var bx = tx + tw * (0.15 + bi * 0.22);
        g.beginPath();
        g.moveTo(bx, sceneY + 8);
        g.bezierCurveTo(bx + 3, sceneY + sceneH * 0.3, bx - 3, sceneY + sceneH * 0.55, bx + 2, sceneY + sceneH - 22);
        g.stroke();
      }
      for (var li = 0; li < 5; li++) {
        var lx = tx + tw * (0.2 + 0.6 * exp21Rand(ti * 13 + li * 3 + 1));
        var ly = sceneY + 20 + (sceneH - 60) * exp21Rand(ti * 17 + li * 5 + 2);
        g.beginPath();
        g.ellipse(lx, ly, tw * (0.18 + 0.12 * exp21Rand(li + ti + 9)), 7 + 5 * exp21Rand(li * 2 + ti), 0.2, 0, Math.PI * 2);
        g.fillStyle = env === 'light' ? 'rgba(166,190,140,0.75)' : 'rgba(17,24,39,0.55)';
        g.fill();
      }
    }
    g.fillStyle = env === 'light' ? '#c7b488' : '#2a313b';
    g.fillRect(sceneX, sceneY + sceneH - 18, sceneW, 18);
    var mScale = w < 380 ? 0.78 : 1;
    for (var mi = 0; mi < 100; mi++) {
      var isDark = mi >= light;
      var mx = sceneX + 16 + exp21Rand(mi * 3 + 1) * (sceneW - 32);
      var my = sceneY + 24 + exp21Rand(mi * 3 + 2) * (sceneH - 50);
      mx += Math.sin(t * 2 + mi * 1.7) * 1.8;
      my += Math.cos(t * 1.6 + mi * 0.9) * 1.4;
      drawExp21Moth(g, mx, my, isDark, env, t * 7 + mi * 0.7, mScale);
    }
    if (pressure > 0) {
      var nBirds = Math.min(3, 1 + Math.floor(pressure / 34));
      for (var b = 0; b < nBirds; b++) {
        var bx2 = sceneX - 40 + ((t * (34 + b * 9) + b * 150 + 40) % (sceneW + 80));
        var by2 = sceneY + 28 + b * 14 + Math.sin(t * 2.2 + b * 1.3) * 5;
        drawExp21Bird(g, bx2, by2, 1, env === 'light' ? '#475569' : '#dbe4ee', Math.sin(t * 5 + b * 1.2));
      }
    }
    g.restore();
    var barW = Math.min(118, sceneW * 0.42), barH = 9;
    var barX = sceneX + sceneW - barW - 10, barY = sceneY + 12;
    g.save();
    g.globalAlpha = 0.94;
    D.fillRR(g, barX - 3, barY - 3, barW + 6, barH + 6, 6, env === 'light' ? 'rgba(255,255,255,0.78)' : 'rgba(15,23,42,0.6)');
    g.restore();
    D.fillRR(g, barX, barY, barW, barH, 4, '#f8f1de');
    if (dark > 0) D.fillRR(g, barX + barW * (light / total), barY, Math.max(2, barW * (dark / total)), barH, 4, '#475569');
    D.strokeRR(g, barX, barY, barW, barH, 4, env === 'light' ? 'rgba(71,85,105,0.5)' : 'rgba(226,232,240,0.55)', 1);
    fitText(g, '体色比例', barX, barY + 22, barW, 9.5, env === 'light' ? '#475569' : '#e2e8f0', 700, 'left');
    pillTag(g, '浅色 ' + light, sceneX + 38, sceneY + sceneH - 14, 'rgba(255,255,255,0.92)', '#334155', 10.5);
    pillTag(g, '深色 ' + dark, sceneX + 108, sceneY + sceneH - 14, 'rgba(17,24,39,0.88)', '#f8fafc', 10.5);
    D.strokeRR(g, sceneX, sceneY, sceneW, sceneH, 14, env === 'light' ? '#d9cdb2' : '#2f3742', 1.5);
    var msg = '', tone = 'info';
    if (gen === 0) msg = '变异原本就存在：浅色、深色个体各 50 只';
    else if (pressure === 0) msg = '天敌压力为 0：两种体色存活机会相同';
    else if (env === 'light') { msg = '浅色树干上，深色个体更容易被鸟发现'; tone = 'warn'; }
    else { msg = '深色树干上，浅色个体更容易被鸟发现'; tone = 'warn'; }
    statusBar(g, w, h, msg, tone);
  }

  EX.exp21 = {
    init: function (container, ctx) {
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 330,
          ariaLabel: '桦尺蠖种群在浅色和深色树干环境中的自然选择过程',
          draw: function (g, w, h, s, t) {
            drawExp21(g, w, h, s, t);
          }
        },
        controls: [
          { type: 'buttons', id: 'env', label: '树干环境颜色', value: 'light', options: [
            { label: '浅色树干（长满地衣）', value: 'light' },
            { label: '深色树干（被煤烟熏黑）', value: 'dark' }
          ] },
          { type: 'range', id: 'pressure', label: '天敌（鸟）压力', min: 0, max: 100, step: 5, value: 80, unit: '%' }
        ],
        actions: [
          { id: 'step', label: '繁殖一代', primary: true, run: function (api) { exp21Advance(api, 1); } },
          { id: 'auto', label: '连续繁殖 5 代', run: function (api) { exp21Advance(api, 5); } },
          { id: 'reset', label: '重置种群', run: function (api) {
              api.setMany({ light: 50, dark: 50, generation: 0, zeroStreak: 0 });
              api.refresh();
              api.toast('种群已恢复为浅色、深色各 50 只，已经记录的结果会保留。');
            } }
        ],
        readouts: [
          { label: '世代', value: function (s) { return (s.generation || 0) + ' 代'; } },
          { label: '浅色个体', value: function (s) { return (s.light == null ? 50 : s.light) + ' 只'; } },
          { label: '深色个体', value: function (s) { return (s.dark == null ? 50 : s.dark) + ' 只'; } },
          { label: '深色占比', value: function (s) { var total = ((s.light || 0) + (s.dark || 0)) || 1; return Math.round((s.dark || 0) / total * 100) + '%'; } },
          { label: '已记录', value: function (s, m) { return m.records + ' / 3'; } }
        ],
        initial: { light: 50, dark: 50, generation: 0, zeroStreak: 0, t1: false, t2: false, t3: false },
        compute: function (s) {
          return { records: (s.t1 ? 1 : 0) + (s.t2 ? 1 : 0) + (s.t3 ? 1 : 0) };
        },
        tasks: [
          { id: 'lightenv', label: '浅色树干：把天敌压力调高，繁殖到第 2 代以后，让深色个体占比降到 30% 以下', test: function (s) { return !!s.t1; } },
          { id: 'darkenv', label: '深色树干：把天敌压力调高，让浅色个体占比降到 30% 以下', test: function (s) { return !!s.t2; } },
          { id: 'nopressure', label: '把天敌压力调到 0，再连续繁殖 3 代，观察体色比例基本不变', test: function (s) { return !!s.t3; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '<strong>动手提示：</strong>先把天敌压力拉到 80% 以上，点“连续繁殖 5 代”；再切换深色树干，继续点“连续繁殖 5 代”；最后把天敌压力调到 0，再繁殖 3 代以上。浅色和深色变异原本就存在，环境只是把适应者保留下来、把不适应者淘汰掉，并不是桦尺蠖“主动变黑”。'
      });
    }
  };

  /* ============================================================
     实验 22：生物多样性保护
     ============================================================ */
  function exp22Mix(a, b, k) {
    k = clamp(k, 0, 1);
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')';
  }

  function exp22Index(s) {
    var h = clamp(Number(s.habitat) || 0, 20, 100);
    var p = clamp(Number(s.pollution) || 0, 0, 100);
    var base = 0.55 * h + 30 - 0.45 * p;
    var bonus = 0;
    if (s.protect === 'insitu') bonus = 18;
    else if (s.protect === 'exsitu') bonus = 8;
    else if (s.protect === 'both') bonus = 24;
    if (s.invasion === 'yes') bonus -= 15;
    return Math.round(clamp(base + bonus, 0, 100));
  }

  function exp22Species(idx) {
    return Math.round(6 + idx * 0.14);
  }

  function drawExp22Tree(g, x, baseY, height, canopy, trunk, sway) {
    g.save();
    g.strokeStyle = trunk;
    g.lineWidth = Math.max(3, height * 0.09);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, baseY);
    g.quadraticCurveTo(x + sway * 0.4, baseY - height * 0.45, x + sway, baseY - height * 0.62);
    g.stroke();
    var topX = x + sway, topY = baseY - height * 0.66;
    var r = height * 0.28;
    D.dot(g, topX, topY, r, canopy);
    D.dot(g, topX - r * 0.8, topY + r * 0.5, r * 0.74, canopy);
    D.dot(g, topX + r * 0.85, topY + r * 0.45, r * 0.78, canopy);
    D.dot(g, topX - r * 0.3, topY - r * 0.3, r * 0.4, 'rgba(255,255,255,0.18)');
    g.restore();
  }

  function drawExp22Fish(g, x, y, s, color, flip) {
    g.save();
    g.translate(x, y);
    g.scale(flip, 1);
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(0, 0, 6 * s, 3.2 * s, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(-5 * s, 0);
    g.lineTo(-10 * s, -4.2 * s);
    g.lineTo(-10 * s, 4.2 * s);
    g.closePath();
    g.fill();
    D.dot(g, 2.2 * s, -0.7 * s, 1 * s, '#ffffff');
    g.restore();
  }

  function drawExp22Turtle(g, x, y, s, t) {
    g.save();
    g.translate(x + Math.sin(t * 0.8) * 1.2, y);
    g.scale(s, s);
    D.dot(g, -6, 4, 3, '#4d7c0f');
    D.dot(g, 6, 4, 3, '#4d7c0f');
    g.beginPath();
    g.ellipse(0, 0, 11, 7.5, 0, 0, Math.PI * 2);
    g.fillStyle = '#65a30d';
    g.fill();
    g.strokeStyle = '#365314';
    g.lineWidth = 1.2;
    g.stroke();
    g.beginPath();
    g.arc(12, -2, 3.6, 0, Math.PI * 2);
    g.fillStyle = '#4d7c0f';
    g.fill();
    D.dot(g, 13.4, -3, 0.8, '#111827');
    g.strokeStyle = 'rgba(54,83,20,0.6)';
    g.beginPath();
    g.moveTo(-5, -3);
    g.lineTo(0, 4);
    g.lineTo(6, -3);
    g.stroke();
    g.restore();
  }

  function drawExp22Flower(g, x, y, color, t) {
    var fx = x + Math.sin(t * 1.4 + x) * 1.5;
    var fy = y - 11;
    g.save();
    D.line(g, x, y, fx, fy, '#16a34a', 1.6);
    for (var p = 0; p < 5; p++) {
      var a = p / 5 * Math.PI * 2 + t * 0.15;
      D.dot(g, fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 2.2, color);
    }
    D.dot(g, fx, fy, 1.8, '#fde68a');
    g.restore();
  }

  function drawExp22(g, w, h, s, t) {
    var idx = exp22Index(s);
    var habitat = clamp(Number(s.habitat) || 0, 20, 100);
    var pollution = clamp(Number(s.pollution) || 0, 0, 100);
    var p = pollution / 100;
    var idxColor = idx >= 80 ? '#059669' : (idx < 45 ? '#dc2626' : '#b45309');
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fbfdff');
    bg.addColorStop(1, '#f0fdf4');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    leftTag(g, '生物多样性保护', 14, 12, '#d1fae5', '#047857', 12);
    fitText(g, '指数 ' + idx, w - 16, 24, 82, 13, idxColor, 800, 'right');
    var sceneX = 12, sceneY = 46, sceneW = w - 24, sceneH = h - 46 - 46;
    var horizon = sceneY + sceneH - 74;
    var skyTop = exp22Mix([213, 240, 255], [196, 188, 170], p * 0.9);
    var skyBot = exp22Mix([240, 253, 244], [212, 204, 182], p * 0.85);
    D.fillRR(g, sceneX, sceneY, sceneW, sceneH, 14, skyBot);
    g.save();
    D.rr(g, sceneX, sceneY, sceneW, sceneH, 14);
    g.clip();
    var sg = g.createLinearGradient(0, sceneY, 0, horizon + 6);
    sg.addColorStop(0, skyTop);
    sg.addColorStop(1, skyBot);
    g.fillStyle = sg;
    g.fillRect(sceneX, sceneY, sceneW, sceneH);
    var sunX = sceneX + sceneW * 0.84, sunY = sceneY + 34;
    g.save();
    g.globalAlpha = 1 - p * 0.55;
    D.dot(g, sunX, sunY, 23, 'rgba(253,224,71,0.28)');
    D.dot(g, sunX, sunY, 14, exp22Mix([253, 224, 71], [214, 190, 130], p));
    g.restore();
    var birdCount = Math.round((idx / 100) * 6);
    for (var bi = 0; bi < birdCount; bi++) {
      var bx = sceneX + sceneW * (0.16 + 0.5 * exp21Rand(bi * 7 + 3)) + Math.sin(t * 0.7 + bi) * 8;
      var by = sceneY + 22 + 40 * exp21Rand(bi * 5 + 2) + Math.sin(t * 1.5 + bi * 1.1) * 3;
      drawExp21Bird(g, bx, by, 0.72 + 0.2 * exp21Rand(bi + 8), p > 0.55 ? '#7c7668' : '#475569', Math.sin(t * 4.5 + bi * 1.3));
    }
    g.fillStyle = exp22Mix([156, 205, 158], [170, 160, 136], p * 0.8);
    g.beginPath();
    g.moveTo(sceneX, horizon + 8);
    g.quadraticCurveTo(sceneX + sceneW * 0.2, horizon - 34, sceneX + sceneW * 0.42, horizon - 4);
    g.quadraticCurveTo(sceneX + sceneW * 0.62, horizon - 30, sceneX + sceneW * 0.82, horizon - 8);
    g.lineTo(sceneX + sceneW, horizon - 2);
    g.lineTo(sceneX + sceneW, horizon + 16);
    g.lineTo(sceneX, horizon + 16);
    g.closePath();
    g.fill();
    g.fillStyle = exp22Mix([124, 186, 120], [158, 148, 118], p * 0.75);
    g.beginPath();
    g.moveTo(sceneX, horizon + 12);
    g.quadraticCurveTo(sceneX + sceneW * 0.28, horizon - 16, sceneX + sceneW * 0.48, horizon + 8);
    g.quadraticCurveTo(sceneX + sceneW * 0.68, horizon - 12, sceneX + sceneW, horizon + 10);
    g.lineTo(sceneX + sceneW, horizon + 24);
    g.lineTo(sceneX, horizon + 24);
    g.closePath();
    g.fill();
    var groundTop = horizon + 6;
    var gg = g.createLinearGradient(0, groundTop, 0, sceneY + sceneH);
    gg.addColorStop(0, exp22Mix([134, 197, 128], [166, 152, 118], clamp(p * 0.65 + (1 - habitat / 100) * 0.35, 0, 1)));
    gg.addColorStop(1, exp22Mix([74, 154, 92], [112, 104, 82], clamp(p * 0.75 + (1 - habitat / 100) * 0.45, 0, 1)));
    g.fillStyle = gg;
    g.fillRect(sceneX, groundTop, sceneW, sceneY + sceneH - groundTop);
    var treeCount = Math.round(2 + (habitat / 100) * 8);
    var canopy = exp22Mix([34, 197, 94], [132, 132, 78], p * 0.85);
    var canopyDark = exp22Mix([22, 163, 74], [105, 112, 70], p * 0.85);
    var trunkC = exp22Mix([146, 100, 59], [110, 98, 84], p * 0.5);
    for (var ti = 0; ti < 10; ti++) {
      var tx = sceneX + sceneW * (0.06 + ti * 0.086);
      var tbase = groundTop + 16 + 10 * exp21Rand(ti * 3 + 11);
      if (ti < treeCount) {
        var th = (30 + 28 * exp21Rand(ti * 5 + 4)) * (0.8 + 0.25 * (habitat / 100));
        drawExp22Tree(g, tx, tbase, th, ti % 2 ? canopy : canopyDark, trunkC, Math.sin(t * 1.1 + ti * 0.8) * 2.5);
      } else {
        D.fillRR(g, tx - 4, tbase - 7, 8, 8, 2, trunkC);
        g.save();
        g.beginPath();
        g.ellipse(tx, tbase - 8, 5, 2.2, 0, 0, Math.PI * 2);
        g.fillStyle = '#d6b184';
        g.fill();
        g.restore();
      }
    }
    var pondX = sceneX + sceneW * 0.7, pondY = sceneY + sceneH - 22, pondRx = sceneW * 0.34, pondRy = 26;
    g.save();
    g.beginPath();
    g.ellipse(pondX, pondY, pondRx, pondRy, 0, 0, Math.PI * 2);
    g.fillStyle = exp22Mix([125, 211, 252], [138, 130, 92], p);
    g.fill();
    g.strokeStyle = exp22Mix([56, 189, 248], [100, 94, 66], p);
    g.lineWidth = 1.5;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.45)';
    g.lineWidth = 1;
    for (var ri = 0; ri < 3; ri++) {
      g.beginPath();
      g.ellipse(pondX - 20 + ri * 18, pondY - 6 + ri * 5, 12 + ri * 4, 3 + ri, 0, 0, Math.PI * 2);
      g.stroke();
    }
    if (p > 0.4) {
      for (var tr2 = 0; tr2 < 3; tr2++) {
        D.dot(g, pondX + (exp21Rand(tr2 + 30) - 0.5) * pondRx * 1.1, pondY + (exp21Rand(tr2 + 40) - 0.5) * 20, 3 + tr2, 'rgba(120,100,60,0.5)');
      }
    }
    g.restore();
    var fishCount = Math.round((idx / 100) * 7);
    for (var fi = 0; fi < fishCount; fi++) {
      var fx = pondX - pondRx * 0.55 + pondRx * 1.05 * exp21Rand(fi * 9 + 21) + Math.sin(t * 0.9 + fi * 1.4) * 5;
      var fy = pondY - 8 + 16 * exp21Rand(fi * 7 + 5) + Math.sin(t * 1.6 + fi) * 1.6;
      drawExp22Fish(g, fx, fy, 0.85, fi % 3 === 0 ? '#f97316' : (fi % 3 === 1 ? '#fde68a' : '#f472b6'), exp21Rand(fi + 60) > 0.5 ? 1 : -1);
    }
    var flowerCount = Math.round((idx / 100) * 6);
    var fcols = ['#f472b6', '#fbbf24', '#f8fafc', '#fb7185', '#a78bfa', '#fde047'];
    for (var fl = 0; fl < flowerCount; fl++) {
      var fx2 = sceneX + sceneW * (0.07 + fl * 0.052);
      var fy2 = sceneY + sceneH - 10 - 14 * exp21Rand(fl * 5 + 7);
      drawExp22Flower(g, fx2, fy2, fcols[fl % fcols.length], t);
    }
    if (s.invasion === 'yes') {
      drawExp22Turtle(g, pondX - pondRx * 0.25, pondY + 10, 0.9, t);
      drawExp22Turtle(g, pondX + pondRx * 0.22, pondY - 6, 0.8, t + 1.2);
    }
    g.restore();
    if (s.protect === 'insitu' || s.protect === 'both') {
      var sx0 = sceneX + sceneW * 0.27;
      var sbase = sceneY + sceneH - 8;
      D.fillRR(g, sx0 - 2.5, sbase - 34, 5, 34, 2, '#92400e');
      D.fillRR(g, sx0 - 32, sbase - 56, 64, 24, 5, '#fef3c7');
      D.strokeRR(g, sx0 - 32, sbase - 56, 64, 24, 5, '#b45309', 1.5);
      fitText(g, '自然保护区', sx0, sbase - 44, 56, 9.5, '#92400e', 800, 'center');
    }
    var chips = [];
    if (s.protect === 'insitu') chips.push({ text: '就地保护：自然保护区', bg: 'rgba(236,253,245,0.95)', fg: '#047857' });
    else if (s.protect === 'exsitu') chips.push({ text: '迁地保护：种质库', bg: 'rgba(239,246,255,0.95)', fg: '#1d4ed8' });
    else if (s.protect === 'both') {
      chips.push({ text: '就地保护：自然保护区', bg: 'rgba(236,253,245,0.95)', fg: '#047857' });
      chips.push({ text: '迁地保护：种质库', bg: 'rgba(239,246,255,0.95)', fg: '#1d4ed8' });
    } else chips.push({ text: '暂无保护措施', bg: 'rgba(248,250,252,0.92)', fg: '#64748b' });
    if (s.invasion === 'yes') chips.push({ text: '外来物种入侵', bg: 'rgba(254,226,226,0.95)', fg: '#b91c1c' });
    var chipY = sceneY + 9;
    for (var ci2 = 0; ci2 < chips.length; ci2++) {
      leftTag(g, chips[ci2].text, sceneX + 9, chipY, chips[ci2].bg, chips[ci2].fg, 10);
      chipY += 24;
    }
    D.strokeRR(g, sceneX, sceneY, sceneW, sceneH, 14, p > 0.5 ? '#b8ad98' : '#cfe3d6', 1.5);
    var msg = '', tone = 'info';
    if (idx >= 80) { msg = '栖息地完整、污染少、保护到位，生物多样性恢复中！'; tone = 'good'; }
    else if (idx < 45) { msg = '栖息地破碎、污染或入侵让生物多样性下降'; tone = 'warn'; }
    else if (s.protect === 'none') msg = '试试恢复栖息地、治理污染，并建立自然保护区';
    else msg = '继续恢复栖息地、减少污染，让指数超过 80';
    statusBar(g, w, h, msg, tone);
  }

  EX.exp22 = {
    init: function (container, ctx) {
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 330,
          ariaLabel: '栖息地、污染、保护措施与生物多样性指标变化的生态场景',
          draw: function (g, w, h, s, t) {
            drawExp22(g, w, h, s, t);
          }
        },
        controls: [
          { type: 'range', id: 'habitat', label: '栖息地完整度', min: 20, max: 100, step: 5, value: 65, unit: '%' },
          { type: 'range', id: 'pollution', label: '污染程度', min: 0, max: 100, step: 5, value: 35, unit: '%' },
          { type: 'buttons', id: 'protect', label: '保护措施', value: 'none', options: [
            { label: '暂无', value: 'none' },
            { label: '就地保护', value: 'insitu' },
            { label: '迁地保护', value: 'exsitu' },
            { label: '就地 + 迁地', value: 'both' }
          ] },
          { type: 'buttons', id: 'invasion', label: '外来物种', value: 'no', options: [
            { label: '没有入侵', value: 'no' },
            { label: '随意放生外来物种', value: 'yes' }
          ] }
        ],
        actions: [
          { id: 'record', label: '记录本次生态评估', primary: true, run: function (api) {
              var s = api.state;
              var idx = exp22Index(s);
              var flags = {};
              var msg;
              if (idx < 45) {
                msg = '记录：生物多样性指数只有 ' + idx + '，栖息地破碎、污染让物种减少。';
                flags.lowSeen = true;
              } else if (idx >= 80) {
                msg = '记录：生物多样性指数回升到 ' + idx + '，物种和栖息地正在恢复！';
                flags.highSeen = true;
              } else {
                msg = '当前指数 ' + idx + '：还可以继续改善栖息地、治理污染、落实保护措施。';
              }
              api.toast(msg);
              if (Object.keys(flags).length) {
                api.setMany(flags);
                api.refresh();
              }
            } },
          { id: 'reset', label: '恢复初始环境', run: function (api) {
              api.setMany({ habitat: 65, pollution: 35, protect: 'none', invasion: 'no' });
              api.refresh();
              api.toast('环境已恢复初始设置，已经记录的评估结果会保留。');
            } }
        ],
        readouts: [
          { label: '生物多样性指数', html: true, unit: '/ 100', value: function (s, m) { var c = m.index >= 80 ? '#059669' : (m.index < 45 ? '#dc2626' : '#b45309'); return '<span style="color:' + c + ';font-weight:800">' + m.index + '</span>'; } },
          { label: '物种数', value: function (s, m) { return m.species; }, unit: '种' },
          { label: '遗传多样性', value: function (s, m) { return m.index >= 80 ? '高' : (m.index >= 60 ? '较高' : (m.index >= 40 ? '一般' : '低')); } },
          { label: '生态系统', value: function (s, m) { return m.index >= 80 ? '健康稳定' : (m.index >= 60 ? '逐步恢复' : (m.index >= 40 ? '受到干扰' : '明显退化')); } },
          { label: '评估记录', value: function (s, m) { return m.records + ' / 2'; } }
        ],
        initial: { lowSeen: false, highSeen: false },
        compute: function (s) {
          var idx = exp22Index(s);
          return { index: idx, species: exp22Species(idx), records: (s.lowSeen ? 1 : 0) + (s.highSeen ? 1 : 0) };
        },
        tasks: [
          { id: 'low', label: '先体验生态受损：让生物多样性指数降到 45 以下，再点“记录本次生态评估”', test: function (s) { return !!s.lowSeen; } },
          { id: 'high', label: '再尝试恢复：把生物多样性指数提升到 80 以上，再点“记录本次生态评估”', test: function (s) { return !!s.highSeen; } },
          { id: 'restore', label: '让栖息地完整度达到 85% 以上，同时把污染程度降到 20% 以下', test: function (s) { return Number(s.habitat) >= 85 && Number(s.pollution) <= 20; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '<strong>动手提示：</strong>先把栖息地完整度调低、污染加重，点“记录本次生态评估”，体验多样性下降；再恢复栖息地、治理污染，开启自然保护区（或就地 + 迁地保护），把指数提升到 80 以上并记录；同时让栖息地完整度达到 85% 以上、污染降到 20% 以下。保护生物多样性的根本措施是保护生物的生存环境、保护生态系统多样性；就地保护和迁地保护要相互配合。（指数、物种数等为模拟示意）'
      });
    }
  };

})();
