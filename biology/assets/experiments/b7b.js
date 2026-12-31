/* 小从同学的生物互动实验 · 七年级下册（exp12 ~ exp18） */
(function () {
  'use strict';
  var EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  var K = window.XC_KIT;
  var D = K.D;
  var clamp = D.clamp;
  var lerp = D.lerp;

  function fmt(v, n) { n = (n === undefined) ? 1 : n; return Number(v).toFixed(n); }

  function text(g, str, x, y, color, align, size, weight) {
    g.save();
    g.font = (weight || '700') + ' ' + (size || 12) + 'px "Microsoft YaHei","PingFang SC","Segoe UI",sans-serif';
    g.textAlign = align || 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.strokeText(String(str), x, y);
    g.fillStyle = color || '#334155';
    g.fillText(String(str), x, y);
    g.restore();
  }

  function rr(g, x, y, w, h, r, fill, stroke, lw) {
    r = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
  }

  function backdrop(g, w, h) {
    var bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fbfdff');
    bg.addColorStop(1, '#eef6ff');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    rr(g, 1, 1, w - 2, h - 2, 14, null, '#dbeafe', 1.5);
  }

  function tag(g, str, x, y, bg, fg, size) {
    size = size || 11;
    g.save();
    g.font = '700 ' + size + 'px "Microsoft YaHei","PingFang SC","Segoe UI",sans-serif';
    var tw = g.measureText(str).width + 14;
    rr(g, x - tw / 2, y - size * 0.95, tw, size * 1.9, size, bg);
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(str, x, y + 0.5);
    g.restore();
  }

  function checkMark(g, x, y, ok, size) {
    size = size || 9;
    if (ok) {
      D.line(g, x - size * 0.5, y, x - size * 0.1, y + size * 0.45, '#16a34a', 2.2);
      D.line(g, x - size * 0.1, y + size * 0.45, x + size * 0.6, y - size * 0.5, '#16a34a', 2.2);
    } else {
      D.line(g, x - size * 0.45, y - size * 0.45, x + size * 0.45, y + size * 0.45, '#dc2626', 2.2);
      D.line(g, x + size * 0.45, y - size * 0.45, x - size * 0.45, y + size * 0.45, '#dc2626', 2.2);
    }
  }

  /* ============================================================
     实验 12：种子萌发条件探究
     ============================================================ */
  function seedModel(s) {
    var waterOk = s.water >= 30 && s.water <= 85;
    var tempOk = s.temp === 'warm';
    var airOk = s.air === 'ok';
    var seedOk = s.seed === 'good';
    var can = waterOk && tempOk && airOk && seedOk;
    var germinated = can && s.days >= 4;
    var root = 0, shoot = 0, status = '';
    if (!seedOk) {
      status = '胚已受损，不能萌发';
    } else if (s.days === 0) {
      status = '刚播种，等待吸水';
    } else if (!can) {
      if (s.days < 4) status = '条件不适宜，暂未萌发';
      else if (!waterOk) status = s.water < 30 ? '水分不足，种子不萌发' : '水太多，种子缺氧腐烂';
      else if (!airOk) status = '完全浸没，缺氧腐烂';
      else if (!tempOk) status = '温度太低，种子不萌发';
      else status = '暂未萌发';
    } else if (!germinated) {
      if (s.days < 2) { status = '吸水膨胀，种皮变软'; root = 0.1 * s.days; }
      else { status = '胚根先突破种皮'; root = 0.3 + (s.days - 2) * 0.7; }
    } else {
      root = Math.min(6.5, 1.5 + (s.days - 4) * 1.1);
      shoot = Math.min(9, 1.0 + (s.days - 4) * 1.6);
      status = s.days >= 7 ? '幼苗长出真叶，可独立生活' : '胚根向下、胚芽向上生长';
    }
    return { waterOk: waterOk, tempOk: tempOk, airOk: airOk, seedOk: seedOk, can: can, germinated: germinated, root: root, shoot: shoot, status: status };
  }

  function drawSeed(g, w, h, s, t) {
    var m = seedModel(s);
    backdrop(g, w, h);
    text(g, '种子萌发观察台', w * 0.05, 20, '#0f172a', 'left', 14);
    text(g, '第 ' + s.days + ' 天', w * 0.95, 20, '#2563eb', 'right', 14);

    var dx = w * 0.05, dy = h * 0.15, dw = w * 0.50, dh = h * 0.68;
    rr(g, dx, dy, dw, dh, 18, '#ffffff', '#bfdbfe', 2);
    rr(g, dx + 8, dy + dh * 0.72, dw - 16, dh * 0.25, 10, '#f8fafc', '#e2e8f0', 1);
    var bottom = dy + dh - 8;
    var waterH = (s.water / 100) * dh * 0.58;
    if (waterH > 2) rr(g, dx + 8, bottom - waterH, dw - 16, waterH, 8, 'rgba(96,165,250,0.28)');

    var seedY = dy + dh * 0.60;
    var xs = [dx + dw * 0.24, dx + dw * 0.50, dx + dw * 0.76];
    for (var i = 0; i < xs.length; i++) {
      var x = xs[i];
      var sway = Math.sin(t * 1.6 + i * 0.8) * 2.2;
      if (m.germinated || m.root > 0) {
        var rp = Math.min(44, m.root * 6.5);
        g.save();
        g.strokeStyle = '#e2c98a'; g.lineWidth = 3.2; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, seedY + 7);
        g.quadraticCurveTo(x + (i - 1) * 4, seedY + 7 + rp * 0.5, x + (i - 1) * 6 + sway * 0.3, seedY + 7 + rp);
        g.stroke();
        g.strokeStyle = 'rgba(214,179,106,0.9)'; g.lineWidth = 1.2;
        for (var k = 1; k <= 3; k++) {
          var hy = seedY + 7 + rp * (k / 4);
          D.line(g, x + (i - 1) * 3, hy, x + (i - 1) * 3 + (k % 2 ? 5 : -5), hy + 4, '#d6b36a', 1.2);
        }
        g.restore();
      }
      g.save();
      g.translate(x, seedY);
      g.rotate((i - 1) * 0.12);
      g.beginPath();
      g.ellipse(0, 0, Math.max(9, dw * 0.062), Math.max(6, dw * 0.043), 0, 0, Math.PI * 2);
      g.fillStyle = m.seedOk ? (m.germinated ? '#a16207' : '#b45309') : '#6b7280';
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1; g.stroke();
      g.beginPath();
      g.ellipse(-3, -2, Math.max(2.5, dw * 0.02), Math.max(1.6, dw * 0.012), -0.4, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill();
      g.restore();
      if (m.germinated) {
        var sp = Math.min(58, m.shoot * 6.2);
        g.save();
        g.strokeStyle = '#16a34a'; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, seedY - 6);
        g.quadraticCurveTo(x + sway * 0.4, seedY - 6 - sp * 0.5, x + sway, seedY - 6 - sp);
        g.stroke();
        var lx = x + sway, ly = seedY - 6 - sp;
        for (var j = 0; j < 2; j++) {
          g.save();
          g.translate(lx, ly);
          g.rotate(j === 0 ? -0.65 : 0.65 + sway * 0.03);
          g.beginPath();
          g.ellipse(j === 0 ? -8 : 8, -3, 9, 4.5, 0, 0, Math.PI * 2);
          g.fillStyle = j === 0 ? '#22c55e' : '#4ade80'; g.fill();
          g.restore();
        }
        g.restore();
      }
    }
    if (s.water > 85) {
      var wt = bottom - waterH;
      rr(g, dx + 8, wt, dw - 16, bottom - wt, 8, 'rgba(59,130,246,0.18)');
      text(g, '水把种子完全淹没', dx + dw / 2, dy + dh * 0.12, '#1d4ed8', 'center', 10);
    }
    var ix = dx + dw - 26, iy = dy + 26;
    if (s.temp === 'warm') {
      g.save();
      g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.lineCap = 'round';
      for (var a = 0; a < 8; a++) {
        var ang = a * Math.PI / 4 + t * 0.3;
        g.beginPath();
        g.moveTo(ix + Math.cos(ang) * 11, iy + Math.sin(ang) * 11);
        g.lineTo(ix + Math.cos(ang) * 15, iy + Math.sin(ang) * 15);
        g.stroke();
      }
      D.circle(g, ix, iy, 7, '#fde68a', '#f59e0b', 2);
      g.restore();
    } else {
      g.save();
      g.strokeStyle = '#3b82f6'; g.lineWidth = 2; g.lineCap = 'round';
      for (var b = 0; b < 3; b++) {
        var ang2 = b * Math.PI / 3;
        g.beginPath();
        g.moveTo(ix - Math.cos(ang2) * 11, iy - Math.sin(ang2) * 11);
        g.lineTo(ix + Math.cos(ang2) * 11, iy + Math.sin(ang2) * 11);
        g.stroke();
      }
      g.restore();
    }
    text(g, m.status, dx + dw / 2, dy + dh + 17, m.germinated ? '#15803d' : (m.can ? '#2563eb' : '#b45309'), 'center', 11);

    var px = w * 0.59, py = h * 0.13, pw = w * 0.36, ph = h * 0.82;
    rr(g, px, py, pw, ph, 14, 'rgba(255,255,255,0.92)', '#dbeafe', 1.5);
    var cx = px + pw * 0.12, cr = px + pw * 0.88;
    text(g, '环境条件', px + pw / 2, py + 16, '#0f172a', 'center', 12);
    var rows = [
      { label: '水分', ok: m.waterOk, value: s.water < 30 ? '不足' : (s.water > 85 ? '过多' : '适宜') },
      { label: '空气', ok: m.airOk, value: m.airOk ? '充足' : '缺氧' },
      { label: '温度', ok: m.tempOk, value: m.tempOk ? '温暖' : '过低' },
      { label: '种子', ok: m.seedOk, value: m.seedOk ? '胚完整' : '胚受损' }
    ];
    var ry = py + 44;
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      checkMark(g, cx + 4, ry + r * 24, row.ok, 7);
      text(g, row.label, cx + 14, ry + r * 24, '#334155', 'left', 11);
      text(g, row.value, cr, ry + r * 24, row.ok ? '#15803d' : '#b91c1c', 'right', 11);
    }
    var by = py + 154;
    text(g, '培养进度', cx, by - 13, '#0f172a', 'left', 11);
    text(g, s.days + ' / 10 天', cr, by - 13, '#2563eb', 'right', 10);
    var bw = cr - cx;
    rr(g, cx, by, bw, 9, 5, '#e2e8f0');
    rr(g, cx, by, Math.max(4, bw * Math.min(1, s.days / 10)), 9, 5, m.germinated ? '#22c55e' : '#60a5fa');
    var tx = cx + bw * 0.4;
    D.line(g, tx, by - 4, tx, by + 13, '#f59e0b', 1.5, [2, 2]);
    text(g, '第4天', tx, by + 23, '#b45309', 'center', 9);
    text(g, m.germinated ? '种子已经萌发！' : '点“培养 1 天”推进', cx, by + 48, '#475569', 'left', 10);
    text(g, m.germinated ? '胚根成根，胚芽成茎叶' : '每次只改变一个条件', cx, by + 64, '#64748b', 'left', 9.5);
  }

  EX.exp12 = {
    init: function (container, ctx) {
      return K.ui(container, {
        mode: 'experiment',
        ctx: ctx,
        stage: { type: 'canvas', height: 320, ariaLabel: '三粒种子在不同水分、空气和温度条件下的萌发情况', draw: drawSeed },
        controls: [
          { type: 'range', id: 'water', label: '纱布湿度', min: 0, max: 100, step: 10, value: 60, unit: '%' },
          { type: 'buttons', id: 'temp', label: '环境温度', value: 'warm', options: [{ label: '温暖 20~25℃', value: 'warm' }, { label: '低温 4℃', value: 'cold' }] },
          { type: 'buttons', id: 'air', label: '空气', value: 'ok', options: [{ label: '接触空气', value: 'ok' }, { label: '完全浸没', value: 'low' }] },
          { type: 'buttons', id: 'seed', label: '种子自身', value: 'good', options: [{ label: '胚完整有活力', value: 'good' }, { label: '胚已受损', value: 'bad' }] }
        ],
        actions: [
          { id: 'day', label: '培养 1 天', primary: true, run: function (api) { api.set('days', Math.min(10, (api.get('days') || 0) + 1)); api.refresh(); } },
          { id: 'reset', label: '重新播种', run: function (api) { api.setMany({ days: 0 }); api.refresh(); } }
        ],
        readouts: [
          { label: '培养天数', value: function (s) { return s.days + ' 天'; } },
          { label: '种子状态', value: function (s, m) { return m.status; } },
          { label: '胚根长度', value: function (s, m) { return fmt(m.root, 1); }, unit: 'cm' },
          { label: '胚芽长度', value: function (s, m) { return fmt(m.shoot, 1); }, unit: 'cm' }
        ],
        compute: function (s) {
          var m = seedModel(s);
          if (m.germinated) s.seenSprout = true;
          if (!m.airOk && s.days >= 4) s.seenNoAir = true;
          if (!m.tempOk && s.days >= 4) s.seenCold = true;
          return m;
        },
        initial: { days: 0, seenSprout: false, seenNoAir: false, seenCold: false },
        tasks: [
          { id: 'sprout', label: '给种子适宜的水分、空气和温度，培养 4 天以上，让它萌发', test: function (s) { return !!s.seenSprout; } },
          { id: 'noair', label: '把种子完全浸没（缺氧）培养 4 天，观察它不能萌发', test: function (s) { return !!s.seenNoAir; } },
          { id: 'cold', label: '把种子放到低温环境培养 4 天，观察萌发受到抑制', test: function (s) { return !!s.seenCold; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '种子萌发需要一定的水分、充足的空气和适宜的温度，还需要胚完整、有活力。每次只改变一个条件，其他条件保持相同，才能看出是哪个条件在起作用。改变条件后可以点“重新播种”，从第 0 天重新观察。'
      });
    }
  };

  /* ============================================================
     实验 13：光合作用与呼吸作用
     ============================================================ */
  function photoModel(s) {
    var tempF = Math.max(0.15, 1 - Math.pow((s.temp - 25) / 18, 2));
    var P = (s.light / 100) * (s.co2 / 100) * tempF * 100;
    var R = 18 + ((s.temp - 10) / 30) * 30;
    var net = P - R;
    var exchange = net > 1 ? '吸收二氧化碳，释放氧气' : (net < -1 ? '吸收氧气，释放二氧化碳' : '气体交换基本平衡');
    var status = net > 1 ? '积累' : (net < -1 ? '消耗' : '基本持平');
    return { P: P, R: R, net: net, tempF: tempF, exchange: exchange, status: status };
  }

  function drawPhoto(g, w, h, s, t) {
    var m = photoModel(s);
    backdrop(g, w, h);
    text(g, '植物体内的物质与能量变化', w * 0.04, 17, '#0f172a', 'left', 13);

    var cx = w * 0.04, cy = h * 0.11, cw = w * 0.48, ch = h * 0.57;
    rr(g, cx, cy, cw, ch, 16, 'rgba(240,249,255,0.95)', '#93c5fd', 2);
    D.line(g, cx + 12, cy + 14, cx + 12, cy + ch * 0.5, 'rgba(255,255,255,0.85)', 3);

    var sx = cx + cw * 0.82, sy = cy + ch * 0.20;
    if (s.light > 0) {
      g.save();
      g.globalAlpha = 0.35 + 0.65 * s.light / 100;
      g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.lineCap = 'round';
      for (var i = 0; i < 8; i++) {
        var ang = i * Math.PI / 4 + t * 0.25;
        g.beginPath();
        g.moveTo(sx + Math.cos(ang) * 14, sy + Math.sin(ang) * 14);
        g.lineTo(sx + Math.cos(ang) * (18 + 4 * s.light / 100), sy + Math.sin(ang) * (18 + 4 * s.light / 100));
        g.stroke();
      }
      D.circle(g, sx, sy, 10, '#fde68a', '#f59e0b', 2);
      g.restore();
    } else {
      D.circle(g, sx, sy, 11, '#e2e8f0', '#94a3b8', 1.5);
      D.circle(g, sx + 5, sy - 3, 9, 'rgba(240,249,255,1)');
      for (var st = 0; st < 5; st++) {
        var stx = cx + cw * (0.15 + st * 0.17), sty = cy + ch * (0.14 + (st % 2) * 0.10);
        D.dot(g, stx, sty, 1.4, 'rgba(148,163,184,' + (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + st))).toFixed(2) + ')');
      }
    }

    var potX = cx + cw * 0.42, potY = cy + ch * 0.82;
    rr(g, potX - cw * 0.10, potY, cw * 0.20, ch * 0.13, 5, '#d97706', '#b45309', 1.5);
    rr(g, potX - cw * 0.12, potY - 4, cw * 0.24, 8, 4, '#f59e0b');
    var leafY = cy + ch * 0.42;
    var sway = Math.sin(t * 1.3) * 0.05;
    g.save();
    g.strokeStyle = '#15803d'; g.lineWidth = 3.2; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(potX, potY);
    g.quadraticCurveTo(potX + 8, cy + ch * 0.62, potX + sway * 20, leafY);
    g.stroke();
    var leaves = [
      { x: potX - cw * 0.09, y: leafY + ch * 0.10, r: -0.55, s: 1 },
      { x: potX + cw * 0.10, y: leafY + ch * 0.02, r: 0.55, s: 1.1 },
      { x: potX - cw * 0.07, y: leafY - ch * 0.10, r: -0.75, s: 0.9 },
      { x: potX + cw * 0.05, y: leafY - ch * 0.16, r: 0.35, s: 0.85 }
    ];
    for (var l = 0; l < leaves.length; l++) {
      var lf = leaves[l];
      g.save();
      g.translate(lf.x + sway * 14, lf.y);
      g.rotate(lf.r + sway);
      g.beginPath();
      g.ellipse(0, 0, cw * 0.085 * lf.s, cw * 0.038 * lf.s, 0, 0, Math.PI * 2);
      g.fillStyle = '#22c55e'; g.fill();
      g.strokeStyle = '#15803d'; g.lineWidth = 1; g.stroke();
      g.beginPath(); g.moveTo(-cw * 0.06 * lf.s, 0); g.lineTo(cw * 0.06 * lf.s, 0);
      g.strokeStyle = 'rgba(21,128,61,0.6)'; g.lineWidth = 1; g.stroke();
      g.restore();
    }
    g.restore();

    var leafX = potX, leafY2 = leafY + ch * 0.06;
    var yFlow = cy + ch * 0.55;
    var xIn = cx + cw * 0.05, xOut = cx + cw * 0.95;
    var act = Math.min(1, Math.abs(m.net) / 20);
    if (m.net > 1) {
      for (var p = 0; p < 7; p++) {
        var ph = (t * 0.35 + p / 7) % 1;
        var px1 = xIn + (leafX - xIn) * ph;
        var py1 = yFlow + (leafY2 - yFlow) * ph + Math.sin(ph * 8 + p) * 4;
        D.dot(g, px1, py1, 3, 'rgba(37,99,235,' + (0.2 + 0.6 * act).toFixed(2) + ')');
        var px2 = leafX + (xOut - leafX) * ph;
        var py2 = leafY2 + (yFlow - leafY2) * ph + Math.sin(ph * 7 + p) * 4;
        D.dot(g, px2, py2, 3, 'rgba(22,163,74,' + (0.2 + 0.6 * act).toFixed(2) + ')');
      }
      text(g, 'CO₂', xIn + 10, yFlow - 13, '#1d4ed8', 'center', 10);
      text(g, 'O₂', xOut - 10, yFlow - 13, '#15803d', 'center', 10);
    } else if (m.net < -1) {
      for (var q = 0; q < 6; q++) {
        var qh = (t * 0.35 + q / 6) % 1;
        var qx = xIn + (leafX - xIn) * qh;
        var qy = yFlow + (leafY2 - yFlow) * qh + Math.sin(qh * 8 + q) * 4;
        D.dot(g, qx, qy, 3, 'rgba(22,163,74,' + (0.2 + 0.6 * act).toFixed(2) + ')');
        var qx2 = leafX + (xOut - leafX) * qh;
        var qy2 = leafY2 + (yFlow - leafY2) * qh + Math.sin(qh * 7 + q) * 4;
        D.dot(g, qx2, qy2, 3, 'rgba(37,99,235,' + (0.2 + 0.6 * act).toFixed(2) + ')');
      }
      text(g, 'O₂', xIn + 10, yFlow - 13, '#15803d', 'center', 10);
      text(g, 'CO₂', xOut - 10, yFlow - 13, '#1d4ed8', 'center', 10);
    }

    var px = w * 0.57, py = h * 0.11, pw = w * 0.39, ph = h * 0.57;
    rr(g, px, py, pw, ph, 14, 'rgba(255,255,255,0.92)', '#dbeafe', 1.5);
    text(g, '强度对比', px + pw / 2, py + 15, '#0f172a', 'center', 12);
    var bx = px + pw * 0.10, bw = pw * 0.80;
    var rows = [
      { label: '光合作用', value: m.P, color: '#16a34a', sign: '' },
      { label: '呼吸作用', value: m.R, color: '#ea580c', sign: '' },
      { label: '有机物净变化', value: Math.abs(m.net), color: m.net >= 0 ? '#2563eb' : '#dc2626', sign: m.net >= 0 ? '+' : '-' }
    ];
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var yy = py + 38 + r * 36;
      text(g, row.label, bx, yy, '#334155', 'left', 10.5);
      text(g, row.sign + fmt(row.value, 1), bx + bw, yy, row.color, 'right', 10.5);
      rr(g, bx, yy + 9, bw, 8, 4, '#e2e8f0');
      rr(g, bx, yy + 9, Math.max(3, bw * clamp(row.value / 100, 0, 1)), 8, 4, row.color);
    }
    var stY = py + 158;
    text(g, '有机物：' + m.status, px + pw / 2, stY, m.net > 1 ? '#15803d' : (m.net < -1 ? '#b45309' : '#475569'), 'center', 11);
    text(g, m.exchange, px + pw / 2, stY + 18, '#475569', 'center', 10);

    var fy = h * 0.72;
    rr(g, w * 0.03, fy, w * 0.94, h * 0.24, 12, 'rgba(255,255,255,0.9)', '#e2e8f0', 1.2);
    var fs = clamp(w * 0.0175, 9.5, 12);
    text(g, '光合作用：CO₂ + 水 →（光能·叶绿体）有机物 + O₂', w * 0.5, fy + h * 0.075, '#15803d', 'center', fs);
    text(g, '呼吸作用：有机物 + O₂ →（线粒体）CO₂ + 水 + 能量', w * 0.5, fy + h * 0.165, '#b45309', 'center', fs);
  }

  EX.exp13 = {
    init: function (container, ctx) {
      return K.ui(container, {
        mode: 'experiment',
        ctx: ctx,
        stage: { type: 'canvas', height: 320, ariaLabel: '植物在密闭玻璃罩内进行光合作用和呼吸作用的示意图', draw: drawPhoto },
        controls: [
          { type: 'range', id: 'light', label: '光照强度', min: 0, max: 100, step: 10, value: 30, unit: '%' },
          { type: 'range', id: 'co2', label: '二氧化碳浓度', min: 10, max: 100, step: 10, value: 50, unit: '%' },
          { type: 'range', id: 'temp', label: '温度', min: 10, max: 40, step: 1, value: 25, unit: '℃' }
        ],
        readouts: [
          { label: '光合作用强度', value: function (s, m) { return fmt(m.P, 1); } },
          { label: '呼吸作用强度', value: function (s, m) { return fmt(m.R, 1); } },
          { label: '有机物净变化', value: function (s, m) { return (m.net > 0 ? '+' : '') + fmt(m.net, 1) + '（' + m.status + '）'; } },
          { label: '气体交换', value: function (s, m) { return m.exchange; } }
        ],
        compute: function (s) {
          var m = photoModel(s);
          if (s.light >= 60 && m.P > m.R) s.seenLight = true;
          if (s.co2 >= 70 && m.P > m.R) s.seenCo2 = true;
          if (s.temp >= 32) s.seenHot = true;
          if (s.light === 0 && m.R > 0) s.seenDark = true;
          return m;
        },
        initial: { seenLight: false, seenCo2: false, seenHot: false, seenDark: false },
        tasks: [
          { id: 'light', label: '把光照调到 60% 以上，让光合作用强于呼吸作用，观察有机物开始积累', test: function (s) { return !!s.seenLight; } },
          { id: 'co2', label: '把二氧化碳浓度提高到 70% 以上，观察光合作用进一步增强', test: function (s) { return !!s.seenCo2; } },
          { id: 'hot', label: '把温度调到 32℃ 以上，观察呼吸作用增强', test: function (s) { return !!s.seenHot; } },
          { id: 'dark', label: '把光照调到 0（夜晚），观察植物只进行呼吸作用、消耗有机物', test: function (s) { return !!s.seenDark; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '光合作用在叶绿体中进行，需要光，原料是二氧化碳和水，产物是有机物和氧气；呼吸作用主要在线粒体中进行，有光无光都进行，分解有机物、释放能量。有光时两者同时进行，只有光合作用强于呼吸作用，有机物才会积累。强度为便于观察的相对值。'
      });
    }
  };

  /* ============================================================
     实验 14：人的生殖和发育
     ============================================================ */
  var EMBRYO_SIZE = [[0, 0.01], [2, 0.02], [4, 0.5], [8, 2.5], [12, 9], [20, 25], [28, 35], [38, 50]];
  function embryoSize(wk) {
    for (var i = 0; i < EMBRYO_SIZE.length - 1; i++) {
      if (wk <= EMBRYO_SIZE[i + 1][0]) {
        var a = EMBRYO_SIZE[i], b = EMBRYO_SIZE[i + 1];
        return a[1] + (b[1] - a[1]) * clamp((wk - a[0]) / (b[0] - a[0]), 0, 1);
      }
    }
    return 50;
  }
  function teenHeight(sex, age) {
    if (sex === 'girl') return 140 + 28 / (1 + Math.exp(-(age - 11.5) * 0.9));
    return 142 + 35 / (1 + Math.exp(-(age - 13.5) * 0.8));
  }
  function reproModel(s) {
    if (s.mode === 'embryo') {
      var wk = s.week;
      var stage, desc, link, tip;
      if (wk === 0) { stage = '受精卵'; desc = '精子与卵细胞在输卵管内结合，形成受精卵。'; link = '输卵管'; tip = '受精卵是新生命的起点'; }
      else if (wk < 2) { stage = '胚泡着床'; desc = '受精卵不断分裂形成胚泡，植入子宫内膜，怀孕开始。'; link = '子宫内膜'; tip = '胚泡植入子宫内膜'; }
      else if (wk < 4) { stage = '胚胎早期'; desc = '胚胎开始分化出组织，通过胎盘、脐带获得营养。'; link = '胎盘和脐带'; tip = '胚胎在子宫内发育'; }
      else if (wk < 8) { stage = '胚胎发育'; desc = '胚胎逐渐露出人的雏形，心脏开始跳动。'; link = '胎盘和脐带'; tip = '胚胎初具人的雏形'; }
      else if (wk < 38) { stage = '胎儿生长'; desc = '已初具人形，叫作胎儿，在羊水中通过胎盘、脐带获得营养和氧。'; link = '胎盘和脐带'; tip = '胎儿通过胎盘和脐带获得营养'; }
      else { stage = '胎儿成熟 · 分娩'; desc = '约 38 周，胎儿发育成熟，经阴道产出，这就是分娩。'; link = '胎盘和脐带'; tip = '约 38 周成熟，经分娩出生'; }
      var cm = embryoSize(wk);
      var sizeTxt = cm < 1 ? fmt(cm * 10, 1) + ' mm' : (cm < 10 ? fmt(cm, 1) + ' cm' : fmt(cm, 0) + ' cm');
      return { mode: 'embryo', stage: stage, size: '约 ' + sizeTxt, desc: desc, link: link, tip: tip, cm: cm };
    }
    var sex = s.sex, age = s.age;
    var h = teenHeight(sex, age);
    var onset = sex === 'girl' ? 10.5 : 12.0;
    var prog = clamp((age - onset) / 4, 0, 1);
    var changes = sex === 'girl'
      ? '乳房增大、声调变高、骨盆变宽；出现月经'
      : '喉结突出、声音变粗、长出胡须；出现遗精';
    var changeShort;
    if (prog < 0.15) changeShort = '刚刚进入青春期，变化还不明显';
    else if (prog < 0.6) changeShort = '开始出现：' + changes;
    else changeShort = '明显：' + changes;
    return {
      mode: 'puberty', sex: sex, age: age, height: h, prog: prog, changes: changes, changeShort: changeShort,
      stage: '青春期（' + (sex === 'girl' ? '女孩' : '男孩') + '）',
      size: '身高约 ' + fmt(h, 0) + ' cm',
      link: sex === 'girl' ? '卵巢分泌雌激素增多' : '睾丸分泌雄激素增多',
      tip: '身高突增、第二性征出现'
    };
  }

  function drawSpermCell(g, x, y, ang, t, i) {
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    D.line(g, 0, 0, 9, Math.sin(t * 12 + i) * 2, '#2563eb', 1.3);
    D.circle(g, 0, 0, 2.4, '#3b82f6');
    g.restore();
  }

  function drawFetusShape(g, x, y, r, wk, t) {
    if (wk < 4) {
      for (var i = 0; i < 4; i++) {
        var a = i * Math.PI / 2 + 0.4;
        D.circle(g, x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.5, '#fbcfe8', '#db2777', 1.2);
      }
      D.circle(g, x, y, r * 0.45, '#f9a8d4');
      return;
    }
    var headR = r * 0.42;
    D.circle(g, x - r * 0.10, y - r * 0.22, headR, '#fbcfe8', '#db2777', 1.5);
    g.save();
    g.beginPath();
    g.ellipse(x + r * 0.08, y + r * 0.22, r * 0.48, r * 0.60, 0.35, 0, Math.PI * 2);
    g.fillStyle = '#fbcfe8'; g.fill();
    g.strokeStyle = '#db2777'; g.lineWidth = 1.5; g.stroke();
    g.restore();
    if (wk >= 8) {
      D.dot(g, x - r * 0.20, y - r * 0.27, Math.max(1.2, r * 0.05), '#9d174d');
      g.save();
      g.strokeStyle = '#db2777'; g.lineWidth = Math.max(1.5, r * 0.12); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - r * 0.2, y + r * 0.15); g.quadraticCurveTo(x - r * 0.6, y + r * 0.25, x - r * 0.4, y + r * 0.55); g.stroke();
      g.beginPath(); g.moveTo(x + r * 0.2, y + r * 0.5); g.quadraticCurveTo(x + r * 0.45, y + r * 0.75, x + r * 0.15, y + r * 0.85); g.stroke();
      g.restore();
    }
    var pulse = 0.5 + 0.5 * Math.sin(t * 4);
    D.circle(g, x + r * 0.05, y + r * 0.12, r * (0.18 + 0.05 * pulse), 'rgba(239,68,68,' + (0.35 + 0.25 * pulse).toFixed(2) + ')');
  }

  function drawSilhouette(g, x, baseY, hp, color) {
    var topY = baseY - hp;
    var headR = Math.max(5, hp * 0.075);
    var headY = topY + headR;
    g.save();
    g.fillStyle = color;
    g.strokeStyle = color;
    g.lineCap = 'round';
    g.beginPath(); g.arc(x, headY, headR, 0, Math.PI * 2); g.fill();
    g.lineWidth = headR * 0.6;
    g.beginPath(); g.moveTo(x, headY + headR * 0.7); g.lineTo(x, headY + headR * 1.5); g.stroke();
    g.beginPath();
    g.moveTo(x - headR * 1.35, headY + headR * 1.35);
    g.lineTo(x + headR * 1.35, headY + headR * 1.35);
    g.lineTo(x + headR * 1.0, baseY - hp * 0.42);
    g.lineTo(x - headR * 1.0, baseY - hp * 0.42);
    g.closePath(); g.fill();
    g.lineWidth = headR * 0.5;
    g.beginPath(); g.moveTo(x - headR * 1.25, headY + headR * 1.7); g.lineTo(x - headR * 1.9, baseY - hp * 0.42); g.stroke();
    g.beginPath(); g.moveTo(x + headR * 1.25, headY + headR * 1.7); g.lineTo(x + headR * 1.9, baseY - hp * 0.42); g.stroke();
    g.lineWidth = headR * 0.62;
    g.beginPath(); g.moveTo(x - headR * 0.55, baseY - hp * 0.42); g.lineTo(x - headR * 0.55, baseY); g.stroke();
    g.beginPath(); g.moveTo(x + headR * 0.55, baseY - hp * 0.42); g.lineTo(x + headR * 0.55, baseY); g.stroke();
    g.restore();
  }

  function drawEmbryoView(g, w, h, s, m, t) {
    var wk = s.week;
    text(g, '从受精卵到婴儿的旅程', w * 0.04, 16, '#0f172a', 'left', 13);
    var ux = w * 0.5, uy = h * 0.38, uw = w * 0.10, uh = h * 0.22;

    g.save();
    g.lineCap = 'round';
    for (var dir = -1; dir <= 1; dir += 2) {
      for (var pass = 0; pass < 2; pass++) {
        g.strokeStyle = pass === 0 ? '#f472b6' : '#fbcfe8';
        g.lineWidth = pass === 0 ? Math.max(7, w * 0.018) : Math.max(3, w * 0.008);
        g.beginPath();
        g.moveTo(ux + dir * uw * 0.85, uy - uh * 0.85);
        g.bezierCurveTo(ux + dir * w * 0.20, uy - uh * 1.55, ux + dir * w * 0.30, uy - uh * 1.4, ux + dir * w * 0.35, uy - uh * 0.82);
        g.stroke();
      }
      g.beginPath();
      g.ellipse(ux + dir * w * 0.36, uy - uh * 0.82, w * 0.035, w * 0.026, dir * 0.2, 0, Math.PI * 2);
      g.fillStyle = '#fbcfe8'; g.fill();
      g.strokeStyle = '#db2777'; g.lineWidth = 1.8; g.stroke();
    }
    g.restore();
    text(g, '卵巢', w * 0.15, h * 0.10, '#be185d', 'center', 10.5);
    text(g, '卵巢', w * 0.85, h * 0.10, '#be185d', 'center', 10.5);
    text(g, '输卵管', w * 0.31, h * 0.10, '#be185d', 'center', 10.5);

    g.save();
    g.beginPath();
    g.moveTo(ux - uw, uy - uh);
    g.bezierCurveTo(ux - uw * 1.25, uy - uh * 0.1, ux - uw * 0.55, uy + uh * 0.62, ux - uw * 0.18, uy + uh);
    g.lineTo(ux + uw * 0.18, uy + uh);
    g.bezierCurveTo(ux + uw * 0.55, uy + uh * 0.62, ux + uw * 1.25, uy - uh * 0.1, ux + uw, uy - uh);
    g.quadraticCurveTo(ux, uy - uh * 1.18, ux - uw, uy - uh);
    g.closePath();
    g.fillStyle = '#fdf2f8'; g.fill();
    g.strokeStyle = '#db2777'; g.lineWidth = 2; g.stroke();
    g.beginPath();
    g.moveTo(ux - uw * 0.72, uy - uh * 0.72);
    g.bezierCurveTo(ux - uw * 0.85, uy - uh * 0.1, ux - uw * 0.4, uy + uh * 0.55, ux - uw * 0.12, uy + uh * 0.82);
    g.lineTo(ux + uw * 0.12, uy + uh * 0.82);
    g.bezierCurveTo(ux + uw * 0.4, uy + uh * 0.55, ux + uw * 0.85, uy - uh * 0.1, ux + uw * 0.72, uy - uh * 0.72);
    g.quadraticCurveTo(ux, uy - uh * 0.88, ux - uw * 0.72, uy - uh * 0.72);
    g.closePath();
    g.fillStyle = 'rgba(251,207,232,0.45)'; g.fill();
    g.restore();
    rr(g, ux - w * 0.022, uy + uh - 2, w * 0.044, h * 0.07, 6, '#fbcfe8', '#db2777', 1.5);

    if (wk === 0) {
      var ex = ux - w * 0.20, ey = uy - uh * 0.95;
      D.circle(g, ex, ey, Math.max(6, w * 0.018), '#fde68a', '#d97706', 2);
      D.circle(g, ex, ey, Math.max(2.5, w * 0.007), '#f59e0b');
      for (var i = 0; i < 5; i++) {
        var ph = (t * 0.3 + i / 5) % 1;
        var sx = lerp(ux - w * 0.31, ex - 10, ph);
        var sy = lerp(uy - uh * 0.62, ey, ph) + Math.sin(ph * 9 + i) * 4;
        var ang = Math.atan2(ey - sy, ex - 10 - sx);
        drawSpermCell(g, sx, sy, ang, t, i);
      }
      tag(g, '受精卵', ex, ey + h * 0.09, '#fef3c7', '#b45309', 10);
    } else if (wk < 2) {
      var prog = clamp(wk / 2, 0, 1);
      var cxp = lerp(ux - w * 0.20, ux, prog);
      var cyp = lerp(uy - uh * 0.95, uy - uh * 0.2, prog);
      for (var c = 0; c < 6; c++) {
        var ca = c * Math.PI / 3 + t * 0.4;
        D.circle(g, cxp + Math.cos(ca) * w * 0.018, cyp + Math.sin(ca) * w * 0.014, Math.max(3, w * 0.009), '#f9a8d4', '#db2777', 1);
      }
      D.circle(g, cxp, cyp, Math.max(4, w * 0.012), '#fbcfe8', '#db2777', 1.5);
      tag(g, '胚泡', cxp, cyp + h * 0.09, '#fce7f3', '#9d174d', 10);
    } else {
      var fx = ux, fy = uy - uh * 0.05;
      var r = 5 + 21 * Math.pow(clamp((wk - 2) / 36, 0, 1), 0.75);
      var plx = ux + uw * 0.66, ply = uy - uh * 0.05;
      g.save();
      g.strokeStyle = '#db2777'; g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(fx + r * 0.35, fy + r * 0.25);
      g.quadraticCurveTo(fx + r * 0.8, fy + r * 0.6, plx - 4, ply + 6);
      g.stroke();
      g.restore();
      g.save();
      g.beginPath();
      g.ellipse(plx, ply, Math.max(4, w * 0.014), h * 0.035, 0, 0, Math.PI * 2);
      g.fillStyle = '#f9a8d4'; g.fill();
      g.strokeStyle = '#db2777'; g.lineWidth = 1.5; g.stroke();
      g.restore();
      drawFetusShape(g, fx, fy, r, wk, t);
      text(g, '胎盘、脐带', w * 0.60, h * 0.50, '#9d174d', 'left', 10);
      D.line(g, w * 0.59, h * 0.475, plx + 4, ply + h * 0.03, '#db2777', 1, [2, 2]);
    }
    if (wk >= 38) text(g, '胎儿成熟，准备分娩', ux, h * 0.68, '#15803d', 'center', 10.5);
    else text(g, '子宫', ux, h * 0.68, '#be185d', 'center', 10.5);

    var weeks = [0, 2, 8, 38];
    var xs = [0.12, 0.36, 0.60, 0.88];
    var ty = h * 0.84;
    D.line(g, w * 0.07, ty, w * 0.93, ty, '#cbd5e1', 4);
    var posX = xs[3];
    for (var k = 0; k < 3; k++) {
      if (wk <= weeks[k + 1]) {
        posX = lerp(xs[k], xs[k + 1], clamp((wk - weeks[k]) / (weeks[k + 1] - weeks[k]), 0, 1));
        break;
      }
    }
    D.line(g, w * 0.07, ty, w * posX, ty, '#db2777', 4);
    var names = ['受精', '着床', '胎儿', '分娩'];
    for (var j = 0; j < 4; j++) {
      var mx = w * xs[j];
      D.circle(g, mx, ty, 5, wk >= weeks[j] ? '#db2777' : '#ffffff', '#db2777', 2);
      text(g, names[j], mx, ty + 20, wk >= weeks[j] ? '#9d174d' : '#64748b', 'center', 10.5);
      text(g, weeks[j] + '周', mx, ty + 36, '#64748b', 'center', 9);
    }
    D.circle(g, w * posX, ty, 8, '#ffffff', '#db2777', 3);
    D.circle(g, w * posX, ty, 3.5, '#db2777');
  }

  function drawPubertyView(g, w, h, s, m, t) {
    text(g, '青春期的身体变化', w * 0.04, 16, '#0f172a', 'left', 13);
    text(g, (m.sex === 'girl' ? '女孩' : '男孩') + ' · ' + m.age + ' 岁', w * 0.96, 16, m.sex === 'girl' ? '#db2777' : '#2563eb', 'right', 12);
    var baseY = h * 0.64;
    var xs2 = [w * 0.12, w * 0.32];
    var sexes = ['girl', 'boy'];
    for (var i = 0; i < 2; i++) {
      var sx = sexes[i];
      var hh = teenHeight(sx, m.age);
      var hp = (hh / 180) * h * 0.50;
      var on = m.sex === sx;
      var col = on ? (sx === 'girl' ? '#db2777' : '#2563eb') : '#cbd5e1';
      drawSilhouette(g, xs2[i], baseY, hp, col);
      text(g, (sx === 'girl' ? '女 ' : '男 ') + fmt(hh, 0) + 'cm', xs2[i], baseY + 16, on ? col : '#94a3b8', 'center', 9.5);
    }
    var selX = m.sex === 'girl' ? xs2[0] : xs2[1];
    var selH = (m.height / 180) * h * 0.50;
    var ay = baseY - selH - 14 + Math.sin(t * 2) * 3;
    D.arrow(g, selX + 26, ay + 12, selX + 26, ay - 6, m.sex === 'girl' ? '#db2777' : '#2563eb', 2);
    text(g, '长高', selX + 26, ay + 25, m.sex === 'girl' ? '#db2777' : '#2563eb', 'center', 9);

    var cl = w * 0.47, cr = w * 0.96, ct = h * 0.17, cb = h * 0.58;
    rr(g, cl - 6, ct - 8, cr - cl + 12, cb - ct + 32, 10, 'rgba(255,255,255,0.85)', '#e2e8f0', 1);
    var yMin = 138, yMax = 180;
    function cyOf(v) { return cb - (v - yMin) / (yMax - yMin) * (cb - ct); }
    function cxOf(a) { return cl + (a - 10) / 10 * (cr - cl); }
    for (var gv = 140; gv <= 180; gv += 10) {
      var gy = cyOf(gv);
      D.line(g, cl, gy, cr, gy, '#e2e8f0', 1, [3, 3]);
      text(g, String(gv), cl - 14, gy, '#94a3b8', 'right', 8.5);
    }
    for (var av = 10; av <= 20; av += 2) {
      var gx = cxOf(av);
      D.line(g, gx, ct, gx, cb, '#f1f5f9', 1);
      text(g, String(av), gx, cb + 11, '#94a3b8', 'center', 8.5);
    }
    text(g, '身高/cm', cl - 6, ct - 2, '#64748b', 'left', 9);
    text(g, '年龄/岁', cr, cb + 11, '#64748b', 'right', 8.5);
    function drawCurve(sex, color, lw, alpha) {
      g.save();
      g.globalAlpha = alpha;
      g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round';
      g.beginPath();
      for (var a = 10; a <= 20.001; a += 0.25) {
        var px = cxOf(a), py = cyOf(teenHeight(sex, a));
        if (a === 10) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.stroke();
      g.restore();
    }
    drawCurve('girl', '#db2777', m.sex === 'girl' ? 2.6 : 1.4, m.sex === 'girl' ? 1 : 0.35);
    drawCurve('boy', '#2563eb', m.sex === 'boy' ? 2.6 : 1.4, m.sex === 'boy' ? 1 : 0.35);
    var ax = cxOf(m.age);
    D.line(g, ax, ct, ax, cb, '#f59e0b', 1.3, [4, 3]);
    D.circle(g, ax, cyOf(teenHeight('girl', m.age)), 3.5, '#ffffff', '#db2777', 2);
    D.circle(g, ax, cyOf(teenHeight('boy', m.age)), 3.5, '#ffffff', '#2563eb', 2);
    var selY = cyOf(m.height);
    D.circle(g, ax, selY, 5.5, m.sex === 'girl' ? '#db2777' : '#2563eb', '#ffffff', 2);
    var lbl = fmt(m.height, 0) + ' cm';
    var lx = ax + (m.age > 17 ? -8 : 8);
    text(g, lbl, lx, selY - 12, m.sex === 'girl' ? '#9d174d' : '#1d4ed8', m.age > 17 ? 'right' : 'left', 9.5);

    var changes = m.sex === 'girl' ? ['乳房增大', '声调变高', '骨盆变宽', '月经初潮'] : ['喉结突出', '声音变粗', '长出胡须', '遗精'];
    text(g, '第二性征（随年龄逐渐明显）', w * 0.05, h * 0.70, '#0f172a', 'left', 10.5);
    for (var c2 = 0; c2 < 4; c2++) {
      g.save();
      g.globalAlpha = 0.35 + 0.65 * m.prog;
      tag(g, changes[c2], w * (0.14 + c2 * 0.24), h * 0.775, m.sex === 'girl' ? '#fce7f3' : '#dbeafe', m.sex === 'girl' ? '#9d174d' : '#1d4ed8', 10);
      g.restore();
    }
    text(g, '心理：独立意识增强、情绪容易波动，都是正常的。', w * 0.5, h * 0.865, '#475569', 'center', 10);
    text(g, '女孩一般比男孩早 1~2 年进入青春期。', w * 0.5, h * 0.93, '#64748b', 'center', 9.5);
  }

  function drawRepro(g, w, h, s, t) {
    var m = reproModel(s);
    backdrop(g, w, h);
    if (m.mode === 'embryo') drawEmbryoView(g, w, h, s, m, t);
    else drawPubertyView(g, w, h, s, m, t);
  }

  EX.exp14 = {
    init: function (container, ctx) {
      return K.ui(container, {
        mode: 'experiment',
        ctx: ctx,
        stage: { type: 'canvas', height: 320, ariaLabel: '人的生殖和发育示意：受精、胚胎发育、分娩与青春期变化', draw: drawRepro },
        controls: [
          { type: 'buttons', id: 'mode', label: '观察主题', value: 'embryo', options: [{ label: '胚胎发育', value: 'embryo' }, { label: '青春期', value: 'puberty' }] },
          { type: 'range', id: 'week', label: '孕周（胚胎发育）', min: 0, max: 38, step: 1, value: 6, unit: ' 周' },
          { type: 'buttons', id: 'sex', label: '男孩 / 女孩（青春期）', value: 'girl', options: [{ label: '女孩', value: 'girl' }, { label: '男孩', value: 'boy' }] },
          { type: 'range', id: 'age', label: '年龄（青春期）', min: 10, max: 20, step: 1, value: 10, unit: ' 岁' }
        ],
        readouts: [
          { label: '当前阶段', value: function (s, m) { return m.stage; } },
          { label: '参考大小 / 身高', value: function (s, m) { return m.size; } },
          { label: '营养与保健', value: function (s, m) { return m.mode === 'embryo' ? (s.week < 2 ? '卵细胞中的营养物质' : '胎盘和脐带从母体获得') : '均衡饮食、充足睡眠、适量运动'; } },
          { label: '成长提示', value: function (s, m) { return m.tip; } }
        ],
        compute: function (s) {
          var m = reproModel(s);
          if (s.mode === 'embryo') {
            if (s.week === 0) s.seenEgg = true;
            if (s.week >= 8) s.seenEight = true;
            if (s.week >= 38) s.seenBirth = true;
          } else if (s.age >= 12) {
            s.seenPuberty = true;
          }
          return m;
        },
        initial: { seenEgg: false, seenEight: false, seenBirth: false, seenPuberty: false },
        tasks: [
          { id: 'egg', label: '把孕周调到 0 周，观察精子与卵细胞在输卵管内结合形成受精卵', test: function (s) { return !!s.seenEgg; } },
          { id: 'eight', label: '把孕周调到 8 周以上，观察胚胎发育出人的雏形、成为胎儿', test: function (s) { return !!s.seenEight; } },
          { id: 'birth', label: '把孕周调到 38 周，观察胎儿成熟、准备分娩', test: function (s) { return !!s.seenBirth; } },
          { id: 'puberty', label: '切换到“青春期”，把年龄调到 12 岁以上，观察身体和心理的变化', test: function (s) { return !!s.seenPuberty; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '受精在输卵管内完成；胚泡植入子宫内膜后，胚胎和胎儿在子宫内发育，通过胎盘和脐带从母体获得营养物质和氧，约 38 周后经分娩出生。青春期一般约 10～20 岁，身高突增、第二性征出现、女孩月经初潮、男孩遗精都是正常的成长变化；女孩一般比男孩早 1～2 年进入青春期。'
      });
    }
  };

  /* ============================================================
     实验 15：食物营养成分与消化
     ============================================================ */
  var FOODS = {
    rice: { name: '馒头', icon: '🍞', carbs: 47, protein: 7, fat: 1, color: '#f59e0b', note: '富含糖类（淀粉），是主要的供能物质' },
    egg: { name: '鸡蛋', icon: '🥚', carbs: 1, protein: 13, fat: 10, color: '#fbbf24', note: '富含蛋白质，是建造和修复身体的重要原料' },
    peanut: { name: '花生', icon: '🥜', carbs: 16, protein: 25, fat: 50, color: '#b45309', note: '富含脂肪，是备用的能源物质' },
    apple: { name: '苹果', icon: '🍎', carbs: 13, protein: 0.3, fat: 0.2, color: '#ef4444', note: '富含维生素、水和膳食纤维' }
  };
  function digestStage(hours) {
    if (hours < 0.5) return '口腔';
    if (hours < 1) return '食道';
    if (hours < 2.5) return '胃';
    if (hours < 6) return '小肠';
    return '大肠';
  }
  function digestModel(s) {
    var food = FOODS[s.food] || FOODS.rice;
    var stage = digestStage(s.hours);
    var juice, product, absorb;
    if (stage === '口腔') {
      juice = '牙齿咀嚼、唾液';
      product = (s.food === 'rice' || s.food === 'apple') ? '淀粉→麦芽糖' : (s.food === 'egg' ? '蛋白质未分解' : '脂肪未分解');
      absorb = '基本不吸收';
    } else if (stage === '食道') {
      juice = '不分泌消化液';
      product = '食物通过';
      absorb = '基本不吸收';
    } else if (stage === '胃') {
      juice = '胃液（含蛋白酶）';
      product = s.food === 'egg' ? '蛋白质初步分解' : ((s.food === 'rice' || s.food === 'apple') ? '淀粉继续分解' : '脂肪未分解');
      absorb = '少量水和无机盐';
    } else if (stage === '小肠') {
      juice = '胆汁、肠液、胰液';
      product = (s.food === 'rice' || s.food === 'apple') ? '淀粉→葡萄糖' : (s.food === 'egg' ? '蛋白质→氨基酸' : '脂肪→甘油+脂肪酸');
      absorb = '被小肠绒毛吸收';
    } else {
      juice = '大肠不分泌消化液';
      product = '食物残渣';
      absorb = '少量水、无机盐';
    }
    return { food: food, stage: stage, juice: juice, product: product, absorb: absorb };
  }

  var DIGEST_PATH = [
    { h: 0, x: 0.18, y: 0.11 }, { h: 0.5, x: 0.19, y: 0.17 }, { h: 1, x: 0.20, y: 0.31 },
    { h: 1.5, x: 0.22, y: 0.40 }, { h: 2.5, x: 0.26, y: 0.49 }, { h: 3.2, x: 0.35, y: 0.56 },
    { h: 4, x: 0.20, y: 0.63 }, { h: 4.8, x: 0.35, y: 0.69 }, { h: 5.5, x: 0.22, y: 0.76 },
    { h: 6, x: 0.34, y: 0.81 }, { h: 6.4, x: 0.20, y: 0.88 }, { h: 7.0, x: 0.09, y: 0.68 },
    { h: 7.5, x: 0.26, y: 0.50 }, { h: 8.0, x: 0.45, y: 0.70 }
  ];
  function digestPos(hours) {
    for (var i = 0; i < DIGEST_PATH.length - 1; i++) {
      var a = DIGEST_PATH[i], b = DIGEST_PATH[i + 1];
      if (hours <= b.h) {
        var k = clamp((hours - a.h) / (b.h - a.h), 0, 1);
        return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) };
      }
    }
    return { x: 0.45, y: 0.70 };
  }

  function drawDigest(g, w, h, s, t) {
    var m = digestModel(s);
    var food = m.food;
    backdrop(g, w, h);
    text(g, '食物在消化道里的旅行', w * 0.04, 14, '#0f172a', 'left', 12);

    function organHighlight(stage, pts) {
      // 以柔和的虚线环提示当前部位
      var on = m.stage === stage;
      if (!on) return;
      g.save();
      g.strokeStyle = 'rgba(37,99,235,' + (0.35 + 0.2 * Math.sin(t * 4)).toFixed(2) + ')';
      g.lineWidth = 2;
      g.setLineDash([4, 4]);
      g.strokeRect(pts.x, pts.y, pts.w, pts.h);
      g.restore();
    }

    // 大肠（先画，位于小肠外围）
    var liPts = [[0.20, 0.88], [0.10, 0.86], [0.08, 0.56], [0.11, 0.50], [0.42, 0.50], [0.45, 0.56], [0.45, 0.86], [0.42, 0.90], [0.38, 0.93]];
    g.save();
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = '#fda4af'; g.lineWidth = Math.max(11, w * 0.03);
    g.beginPath();
    for (var i = 0; i < liPts.length; i++) {
      if (i === 0) g.moveTo(liPts[i][0] * w, liPts[i][1] * h); else g.lineTo(liPts[i][0] * w, liPts[i][1] * h);
    }
    g.stroke();
    g.strokeStyle = '#fff1f2'; g.lineWidth = Math.max(5, w * 0.014);
    g.beginPath();
    for (var j = 0; j < liPts.length; j++) {
      if (j === 0) g.moveTo(liPts[j][0] * w, liPts[j][1] * h); else g.lineTo(liPts[j][0] * w, liPts[j][1] * h);
    }
    g.stroke();
    g.restore();
    organHighlight('大肠', { x: 0.07 * w, y: 0.48 * h, w: 0.39 * w, h: 0.44 * h });

    // 食道
    g.save();
    g.strokeStyle = '#fda4af'; g.lineWidth = Math.max(8, w * 0.022); g.lineCap = 'round';
    g.beginPath(); g.moveTo(0.18 * w, 0.14 * h); g.lineTo(0.20 * w, 0.31 * h); g.stroke();
    g.strokeStyle = '#fff1f2'; g.lineWidth = Math.max(3.5, w * 0.009);
    g.beginPath(); g.moveTo(0.18 * w, 0.14 * h); g.lineTo(0.20 * w, 0.31 * h); g.stroke();
    g.restore();

    // 胃
    g.save();
    g.translate(0.22 * w, 0.40 * h);
    g.rotate(-0.28);
    g.beginPath(); g.ellipse(0, 0, w * 0.068, h * 0.085, 0, 0, Math.PI * 2);
    g.fillStyle = '#fecaca'; g.fill();
    g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.ellipse(-w * 0.012, -h * 0.008, w * 0.045, h * 0.058, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill();
    g.restore();
    organHighlight('胃', { x: 0.13 * w, y: 0.30 * h, w: 0.20 * w, h: 0.20 * h });

    // 小肠
    var siPts = [[0.26, 0.50], [0.36, 0.52], [0.38, 0.57], [0.16, 0.58], [0.14, 0.63], [0.38, 0.64], [0.40, 0.69], [0.18, 0.70], [0.16, 0.75], [0.38, 0.76], [0.40, 0.81], [0.24, 0.82]];
    g.save();
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = '#fb7185'; g.lineWidth = Math.max(10, w * 0.027);
    g.beginPath();
    for (var k = 0; k < siPts.length; k++) {
      if (k === 0) g.moveTo(siPts[k][0] * w, siPts[k][1] * h); else g.lineTo(siPts[k][0] * w, siPts[k][1] * h);
    }
    g.stroke();
    g.strokeStyle = '#ffe4e6'; g.lineWidth = Math.max(5, w * 0.014);
    g.beginPath();
    for (var q = 0; q < siPts.length; q++) {
      if (q === 0) g.moveTo(siPts[q][0] * w, siPts[q][1] * h); else g.lineTo(siPts[q][0] * w, siPts[q][1] * h);
    }
    g.stroke();
    g.restore();
    organHighlight('小肠', { x: 0.12 * w, y: 0.49 * h, w: 0.31 * w, h: 0.35 * h });

    // 口腔
    g.save();
    g.beginPath(); g.ellipse(0.18 * w, 0.11 * h, w * 0.055, h * 0.038, 0, 0, Math.PI * 2);
    g.fillStyle = '#fecaca'; g.fill();
    g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#ffffff';
    for (var tooth = 0; tooth < 4; tooth++) {
      rr(g, 0.18 * w - w * 0.036 + tooth * w * 0.019, 0.11 * h - h * 0.024, w * 0.013, h * 0.016, 2, '#ffffff');
    }
    g.restore();
    organHighlight('口腔', { x: 0.11 * w, y: 0.05 * h, w: 0.16 * w, h: 0.13 * h });

    // 标签
    text(g, '口腔', 0.27 * w, 0.11 * h, '#b91c1c', 'left', 10.5);
    text(g, '食道', 0.27 * w, 0.25 * h, '#b91c1c', 'left', 10.5);
    text(g, '胃', 0.34 * w, 0.40 * h, '#b91c1c', 'left', 10.5);
    text(g, '小肠', 0.49 * w, 0.64 * h, '#be123c', 'right', 10.5);
    text(g, '大肠', 0.49 * w, 0.80 * h, '#be123c', 'right', 10.5);

    // 食物团
    var p = digestPos(s.hours);
    var bx = p.x * w, by = p.y * h;
    var pulse = 0.5 + 0.5 * Math.sin(t * 5);
    D.circle(g, bx, by, 9 + 2 * pulse, 'rgba(37,99,235,0.16)');
    if (m.stage === '小肠') {
      for (var d = 0; d < 3; d++) {
        var da = t * 1.8 + d * 2.1;
        D.circle(g, bx + Math.cos(da) * 6, by + Math.sin(da) * 5, 3.2, food.color, '#ffffff', 1);
      }
      // 吸收小颗粒
      for (var ab = 0; ab < 5; ab++) {
        var aph = (t * 0.6 + ab / 5) % 1;
        var ax = lerp(0.41 * w, 0.53 * w, aph);
        var ay = lerp(0.62 * h, 0.52 * h, aph);
        D.dot(g, ax, ay, 2.4, 'rgba(22,163,74,' + (0.3 + 0.6 * (1 - aph)).toFixed(2) + ')');
      }
      D.arrow(g, 0.42 * w, 0.58 * h, 0.52 * w, 0.48 * h, '#16a34a', 1.8);
      text(g, '吸收', 0.50 * w, 0.44 * h, '#15803d', 'center', 9.5);
    } else if (m.stage === '胃') {
      for (var c = 0; c < 4; c++) {
        var ca = t * 2 + c * 1.6;
        D.circle(g, 0.22 * w + Math.cos(ca) * w * 0.035, 0.40 * h + Math.sin(ca) * h * 0.045, 3, food.color, '#ffffff', 1);
      }
    } else if (m.stage === '大肠') {
      D.circle(g, bx, by, 5.5, '#a16207', '#ffffff', 1.5);
    } else {
      D.circle(g, bx, by, 6, food.color, '#ffffff', 1.5);
    }
    if (m.stage === '口腔') {
      for (var ch = 0; ch < 3; ch++) {
        var cha = t * 3 + ch * 2;
        D.dot(g, 0.18 * w + Math.cos(cha) * w * 0.04, 0.115 * h + Math.sin(cha) * h * 0.025, 2.2, food.color);
      }
    }

    // 右侧信息面板
    var px = w * 0.55, py = h * 0.08, pw = w * 0.42, ph = h * 0.88;
    rr(g, px, py, pw, ph, 14, 'rgba(255,255,255,0.93)', '#dbeafe', 1.5);
    text(g, food.icon + ' ' + food.name, px + pw / 2, py + 15, '#0f172a', 'center', 13);
    text(g, '每 100 克中的营养成分', px + pw / 2, py + 32, '#64748b', 'center', 9.5);
    var bx2 = px + pw * 0.12, bw2 = pw * 0.76;
    var bars = [
      { label: '糖类', v: food.carbs, color: '#f59e0b' },
      { label: '蛋白质', v: food.protein, color: '#2563eb' },
      { label: '脂肪', v: food.fat, color: '#dc2626' }
    ];
    for (var r = 0; r < bars.length; r++) {
      var row = bars[r];
      var yy = py + 50 + r * 24;
      text(g, row.label, bx2, yy, '#334155', 'left', 10);
      text(g, (row.v < 1 ? fmt(row.v, 1) : fmt(row.v, 0)) + ' g', bx2 + bw2, yy, row.color, 'right', 10);
      rr(g, bx2, yy + 9, bw2, 7, 4, '#e2e8f0');
      rr(g, bx2, yy + 9, Math.max(2, bw2 * clamp(row.v / 50, 0, 1)), 7, 4, row.color);
    }
    D.line(g, px + pw * 0.1, py + 142, px + pw * 0.9, py + 142, '#e2e8f0', 1);
    var lx2 = px + pw * 0.10;
    text(g, '当前部位', lx2, py + 154, '#64748b', 'left', 9);
    text(g, m.stage, lx2, py + 171, '#2563eb', 'left', 14);
    text(g, '消化液 / 方式', lx2, py + 190, '#64748b', 'left', 9);
    text(g, m.juice, lx2, py + 206, '#334155', 'left', 10);
    text(g, '分解产物', lx2, py + 224, '#64748b', 'left', 9);
    text(g, m.product, lx2, py + 240, '#334155', 'left', 10);
    text(g, '吸收情况', lx2, py + 258, '#64748b', 'left', 9);
    text(g, m.absorb, lx2, py + 274, '#15803d', 'left', 10);
  }

  EX.exp15 = {
    init: function (container, ctx) {
      return K.ui(container, {
        mode: 'experiment',
        ctx: ctx,
        stage: { type: 'canvas', height: 320, ariaLabel: '食物在消化道中移动、被消化和吸收的示意图', draw: drawDigest },
        controls: [
          { type: 'select', id: 'food', label: '食物', value: 'rice', options: [
            { label: '馒头（富含糖类）', value: 'rice' },
            { label: '鸡蛋（富含蛋白质）', value: 'egg' },
            { label: '花生（富含脂肪）', value: 'peanut' },
            { label: '苹果（富含维生素）', value: 'apple' }
          ] },
          { type: 'range', id: 'hours', label: '消化时间', min: 0, max: 8, step: 0.25, value: 0, unit: ' 小时' }
        ],
        readouts: [
          { label: '食物', value: function (s, m) { return m.food.name; } },
          { label: '当前部位', value: function (s, m) { return m.stage; } },
          { label: '消化液 / 方式', value: function (s, m) { return m.juice; } },
          { label: '分解产物', value: function (s, m) { return m.product; } },
          { label: '吸收情况', value: function (s, m) { return m.absorb; } }
        ],
        compute: function (s) {
          var m = digestModel(s);
          if (s.food === 'rice' && s.hours <= 0.25) s.seenRice = true;
          if (s.food === 'egg' && s.hours >= 1 && s.hours <= 2.25) s.seenEgg = true;
          if (s.food === 'peanut' && s.hours >= 2.5 && s.hours <= 5.75) s.seenPeanut = true;
          if (s.hours >= 6) s.seenAbsorb = true;
          return m;
        },
        initial: { seenRice: false, seenEgg: false, seenPeanut: false, seenAbsorb: false },
        tasks: [
          { id: 'rice', label: '选馒头，把消化时间停在口腔（0.25 小时以内），观察唾液把淀粉初步分解', test: function (s) { return !!s.seenRice; } },
          { id: 'egg', label: '选鸡蛋，把消化时间调到胃部（1~2.25 小时），观察胃液对蛋白质的初步分解', test: function (s) { return !!s.seenEgg; } },
          { id: 'peanut', label: '选花生，把消化时间调到小肠（2.5~5.75 小时），观察胆汁和消化液把脂肪分解', test: function (s) { return !!s.seenPeanut; } },
          { id: 'absorb', label: '把任意一种食物推进到 6 小时以后，观察营养被吸收、残渣进入大肠', test: function (s) { return !!s.seenAbsorb; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '淀粉在口腔开始被唾液分解，蛋白质在胃开始被胃液分解，脂肪在小肠开始被胆汁乳化和消化液分解；小肠长、面积大、壁薄、消化液多，是消化和吸收的主要场所。营养被小肠绒毛吸收后，残渣进入大肠。'
      });
    }
  };

  /* ============================================================
     实验 16：模拟膈肌运动
     ============================================================ */
  function breathModel(s) {
    var rib = s.rib === 'contract' ? 1 : 0;
    var V = 1.085 + 0.55 * (s.pull / 100) + 0.35 * rib;
    var diff = -2.5 * (V - 1.25) / 1.25;
    var pressure = 101 + diff;
    var volume = V * 2500;
    var flow = diff < -0.05 ? '外界 → 肺（吸气）' : (diff > 0.05 ? '肺 → 外界（呼气）' : '基本不流动');
    var state = diff < -0.2 ? '吸气' : (diff > 0.15 ? '呼气' : '平静');
    return { V: V, diff: diff, pressure: pressure, volume: volume, flow: flow, state: state, rib: s.rib };
  }

  function polyPoint(pts, f) {
    var segs = [], total = 0, i;
    for (i = 0; i < pts.length - 1; i++) {
      var d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push(d); total += d;
    }
    var target = clamp(f, 0, 1) * total;
    for (i = 0; i < segs.length; i++) {
      if (target <= segs[i] || i === segs.length - 1) {
        var k = segs[i] ? clamp(target / segs[i], 0, 1) : 0;
        return { x: lerp(pts[i][0], pts[i + 1][0], k), y: lerp(pts[i][1], pts[i + 1][1], k) };
      }
      target -= segs[i];
    }
    return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
  }

  function drawBreath(g, w, h, s, t) {
    var m = breathModel(s);
    backdrop(g, w, h);
    text(g, '模拟膈肌运动', w * 0.04, 14, '#0f172a', 'left', 13);
    text(g, '橡皮膜＝膈肌  气球＝肺  塑料瓶＝胸廓', w * 0.96, 14, '#64748b', 'right', 9.5);

    // 塑料瓶（胸廓）
    rr(g, 0.10 * w, 0.17 * h, 0.40 * w, 0.61 * h, 16, 'rgba(219,234,254,0.45)', '#60a5fa', 2.5);
    rr(g, 0.265 * w, 0.06 * h, 0.07 * w, 0.13 * h, 6, 'rgba(219,234,254,0.6)', '#60a5fa', 2.5);
    rr(g, 0.255 * w, 0.045 * h, 0.09 * w, 0.035 * h, 5, '#94a3b8', '#64748b', 1.5);

    // Y 形管
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#94a3b8'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0.30 * w, 0.02 * h); g.lineTo(0.30 * w, 0.24 * h); g.stroke();
    g.beginPath(); g.moveTo(0.30 * w, 0.24 * h); g.quadraticCurveTo(0.24 * w, 0.29 * h, 0.215 * w, 0.39 * h); g.stroke();
    g.beginPath(); g.moveTo(0.30 * w, 0.24 * h); g.quadraticCurveTo(0.36 * w, 0.29 * h, 0.385 * w, 0.39 * h); g.stroke();
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0.30 * w, 0.02 * h); g.lineTo(0.30 * w, 0.24 * h); g.stroke();
    g.beginPath(); g.moveTo(0.30 * w, 0.24 * h); g.quadraticCurveTo(0.24 * w, 0.29 * h, 0.215 * w, 0.39 * h); g.stroke();
    g.beginPath(); g.moveTo(0.30 * w, 0.24 * h); g.quadraticCurveTo(0.36 * w, 0.29 * h, 0.385 * w, 0.39 * h); g.stroke();
    g.restore();

    // 气球（肺）
    var baseR = 0.055 * w;
    var scale = Math.pow(m.V / 1.25, 0.85);
    var br = baseR * scale;
    [0.215, 0.385].forEach(function (fx) {
      var bx = fx * w, by = 0.47 * h;
      g.save();
      g.beginPath();
      g.ellipse(bx, by, br, br * 1.12, 0, 0, Math.PI * 2);
      var bg = g.createRadialGradient(bx - br * 0.3, by - br * 0.35, br * 0.1, bx, by, br * 1.2);
      bg.addColorStop(0, '#fecdd3'); bg.addColorStop(1, '#fb7185');
      g.fillStyle = bg; g.fill();
      g.strokeStyle = '#e11d48'; g.lineWidth = 2; g.stroke();
      g.restore();
      rr(g, bx - 3, by - br * 1.12 - 6, 6, 8, 2, '#e11d48');
    });

    // 橡皮膜（膈肌）
    var my = 0.78 * h;
    var bow = (s.pull - 30) / 100 * 0.13 * h;
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7;
    g.beginPath();
    g.moveTo(0.115 * w, my);
    g.quadraticCurveTo(0.30 * w, my + 2 * bow, 0.485 * w, my);
    g.stroke();
    g.strokeStyle = '#fde68a'; g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(0.115 * w, my);
    g.quadraticCurveTo(0.30 * w, my + 2 * bow, 0.485 * w, my);
    g.stroke();
    g.restore();

    // 肋间肌状态与胸廓箭头
    text(g, '肋间肌' + (s.rib === 'contract' ? '收缩' : '舒张'), 0.04 * w, 0.455 * h, s.rib === 'contract' ? '#2563eb' : '#64748b', 'left', 9.5);
    if (s.rib === 'contract') {
      D.arrow(g, 0.10 * w, 0.50 * h, 0.05 * w, 0.50 * h, '#2563eb', 2.2);
      D.arrow(g, 0.50 * w, 0.50 * h, 0.55 * w, 0.50 * h, '#2563eb', 2.2);
    }

    // 气体流动粒子
    var dir = m.diff < -0.05 ? 1 : (m.diff > 0.05 ? -1 : 0);
    if (dir !== 0) {
      var mainPts = [[0.30 * w, 0.03 * h], [0.30 * w, 0.24 * h]];
      var leftPts = [[0.30 * w, 0.24 * h], [0.24 * w, 0.29 * h], [0.215 * w, 0.40 * h]];
      var rightPts = [[0.30 * w, 0.24 * h], [0.36 * w, 0.29 * h], [0.385 * w, 0.40 * h]];
      for (var p = 0; p < 5; p++) {
        var f = (t * 0.75 + p / 5) % 1;
        var ff = dir > 0 ? f : 1 - f;
        var pt = polyPoint(mainPts, ff);
        D.dot(g, pt.x, pt.y, 2.6, 'rgba(14,165,233,0.85)');
        var bp = polyPoint(p % 2 === 0 ? leftPts : rightPts, ff);
        D.dot(g, bp.x, bp.y, 2.4, 'rgba(14,165,233,0.8)');
      }
      var ay = 0.12 * h;
      D.arrow(g, 0.345 * w, ay - 5, 0.345 * w, ay + (dir > 0 ? 12 : -12), '#0891b2', 1.8);
    }

    // 膈肌运动箭头
    if (s.pull > 40) {
      D.arrow(g, 0.535 * w, 0.80 * h, 0.535 * w, 0.885 * h, '#b45309', 2.2);
      text(g, '下拉', 0.535 * w, 0.925 * h, '#b45309', 'center', 9.5);
    } else if (s.pull < 20) {
      D.arrow(g, 0.535 * w, 0.885 * h, 0.535 * w, 0.80 * h, '#b45309', 2.2);
      text(g, '上推', 0.535 * w, 0.925 * h, '#b45309', 'center', 9.5);
    }

    // 标注
    text(g, 'Y形管', 0.345 * w, 0.115 * h, '#475569', 'left', 9);
    text(g, '气球（肺）', 0.30 * w, 0.62 * h, '#be123c', 'center', 9.5);
    text(g, '塑料瓶（胸廓）', 0.135 * w, 0.70 * h, '#1d4ed8', 'left', 9.5);
    text(g, '橡皮膜（膈肌）', 0.30 * w, 0.94 * h, '#b45309', 'center', 10);

    // 右侧面板：气压表
    var px = 0.58 * w, py = 0.08 * h, pw = 0.39 * w, ph = 0.88 * h;
    rr(g, px, py, pw, ph, 14, 'rgba(255,255,255,0.93)', '#dbeafe', 1.5);
    var gx = 0.775 * w, gy = 0.28 * h, R = Math.min(0.105 * w, 0.135 * h);
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 10;
    g.beginPath(); g.arc(gx, gy, R, Math.PI * 5 / 6, Math.PI * 13 / 6); g.stroke();
    g.strokeStyle = 'rgba(37,99,235,0.35)'; g.lineWidth = 5;
    g.beginPath(); g.arc(gx, gy, R, Math.PI * 5 / 6, Math.PI * 1.5); g.stroke();
    g.strokeStyle = 'rgba(234,88,12,0.4)'; g.lineWidth = 5;
    g.beginPath(); g.arc(gx, gy, R, Math.PI * 1.5, Math.PI * 13 / 6); g.stroke();
    g.restore();
    D.line(g, gx, gy - R - 4, gx, gy - R + 6, '#16a34a', 2);
    var na = -Math.PI / 2 + clamp(m.diff / 1.6, -1, 1) * Math.PI * 0.55;
    var needleColor = m.diff < -0.05 ? '#2563eb' : (m.diff > 0.05 ? '#ea580c' : '#16a34a');
    D.line(g, gx, gy, gx + Math.cos(na) * R * 0.78, gy + Math.sin(na) * R * 0.78, needleColor, 3);
    D.circle(g, gx, gy, 4, '#ffffff', '#475569', 2);
    text(g, '肺内气压', gx, gy - R - 17, '#0f172a', 'center', 11);
    text(g, '低', gx - R * 0.92, gy - R * 0.62, '#2563eb', 'center', 9.5);
    text(g, '高', gx + R * 0.92, gy - R * 0.62, '#ea580c', 'center', 9.5);
    text(g, fmt(m.pressure, 2) + ' kPa', gx, gy + R + 18, needleColor, 'center', 13);
    text(g, '外界 101.00 kPa', gx, gy + R + 36, '#64748b', 'center', 9);

    var vy = 0.58 * h;
    text(g, '肺容积', 0.62 * w, vy, '#334155', 'left', 10);
    text(g, fmt(m.volume, 0) + ' mL', 0.95 * w, vy, '#2563eb', 'right', 10);
    rr(g, 0.62 * w, vy + 9, 0.33 * w, 10, 5, '#e2e8f0');
    rr(g, 0.62 * w, vy + 9, Math.max(4, 0.33 * w * clamp((m.V - 1.0) / 1.05, 0, 1)), 10, 5, '#60a5fa');

    var sy = 0.72 * h;
    var stateColor = m.state === '吸气' ? '#15803d' : (m.state === '呼气' ? '#c2410c' : '#475569');
    text(g, m.state, 0.775 * w, sy, stateColor, 'center', 15);
    var line1, line2;
    if (m.state === '吸气') { line1 = '胸廓扩大 → 肺扩张'; line2 = '肺内气压降低 → 气体进入肺'; }
    else if (m.state === '呼气') { line1 = '胸廓缩小 → 肺回缩'; line2 = '肺内气压升高 → 气体排出肺'; }
    else { line1 = '肺内气压与外界相等'; line2 = '气体基本不流动'; }
    text(g, line1, 0.775 * w, sy + 26, '#475569', 'center', 9.5);
    text(g, line2, 0.775 * w, sy + 44, '#475569', 'center', 9.5);
  }

  EX.exp16 = {
    init: function (container, ctx) {
      return K.ui(container, {
        mode: 'experiment',
        ctx: ctx,
        stage: { type: 'canvas', height: 320, ariaLabel: '塑料瓶、气球和橡皮膜组成的膈肌运动模型与肺内气压表', draw: drawBreath },
        controls: [
          { type: 'range', id: 'pull', label: '下拉橡皮膜（膈肌下降）', min: 0, max: 100, step: 5, value: 30, unit: '%' },
          { type: 'buttons', id: 'rib', label: '肋间肌', value: 'relax', options: [{ label: '收缩', value: 'contract' }, { label: '舒张', value: 'relax' }] }
        ],
        actions: [
          { id: 'calm', label: '恢复平静', run: function (api) { api.setMany({ pull: 30, rib: 'relax' }); api.refresh(); } }
        ],
        readouts: [
          { label: '肺内气压', value: function (s, m) { return fmt(m.pressure, 2); }, unit: 'kPa' },
          { label: '与外界气压差', value: function (s, m) { return (m.diff > 0 ? '+' : '') + fmt(m.diff, 2); }, unit: 'kPa' },
          { label: '肺容积', value: function (s, m) { return fmt(m.volume, 0); }, unit: 'mL' },
          { label: '气体流动', value: function (s, m) { return m.flow; } },
          { label: '当前状态', value: function (s, m) { return m.state + ' · 肋间肌' + (s.rib === 'contract' ? '收缩' : '舒张'); } }
        ],
        compute: function (s) {
          var m = breathModel(s);
          if (s.rib === 'contract' && s.pull >= 60) s.seenIn = true;
          if (s.rib === 'relax' && s.pull <= 10) s.seenOut = true;
          if (s.rib === 'contract' && s.pull === 30) s.seenRib = true;
          return m;
        },
        initial: { seenIn: false, seenOut: false, seenRib: false },
        tasks: [
          { id: 'inhale', label: '把橡皮膜下拉到 60% 以上，并让肋间肌收缩，观察气球鼓起、肺内气压低于外界（吸气）', test: function (s) { return !!s.seenIn; } },
          { id: 'exhale', label: '把橡皮膜上推回 10% 以下，并让肋间肌舒张，观察气球变瘪、肺内气压高于外界（呼气）', test: function (s) { return !!s.seenOut; } },
          { id: 'rib', label: '把橡皮膜停在原位（30%），只让肋间肌收缩，观察胸廓扩大、肺内气压也下降', test: function (s) { return !!s.seenRib; } },
          { id: 'cycle', label: '让橡皮膜来回运动，完成一次完整的吸气—呼气过程', test: function (s) { return !!s.seenIn && !!s.seenOut; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '吸气时，肋间肌和膈肌收缩，膈顶部下降，胸廓扩大，肺随之扩张，肺内气压低于外界，外界气体进入肺；呼气时相反。气球代表肺，橡皮膜代表膈肌，塑料瓶代表胸廓。为了便于观察，气压差做了放大示意。'
      });
    }
  };

  /* ============================================================
     实验 17：观察血液、血管与心脏
     ============================================================ */
  function bloodModel(s) {
    var view = s.view;
    var info = { view: view };
    if (view === 'blood') {
      info.viewName = '血细胞涂片';
      info.struct = '红细胞两面凹、成熟后无细胞核；白细胞有细胞核；血小板最小';
      info.func = '红细胞运输氧；白细胞吞噬病菌；血小板止血凝血；血浆运输养料和废物';
      info.extra = '视野放大 ' + fmt(s.zoom, 1) + '×';
    } else if (view === 'vessel') {
      info.viewName = '三类血管';
      if (s.vessel === 'artery') {
        info.struct = '动脉：管壁厚、弹性大、管腔较小';
        info.func = '把血液从心脏送到全身，血流快';
        info.extra = '动脉 · 血流快';
      } else if (s.vessel === 'vein') {
        info.struct = '静脉：管壁薄、管腔大，四肢静脉内有静脉瓣';
        info.func = '把血液从全身送回心脏，血流较慢';
        info.extra = '静脉 · 有静脉瓣';
      } else {
        info.struct = '毛细血管：管壁只由一层上皮细胞构成，红细胞单行通过';
        info.func = '血液与组织细胞进行物质交换，血流最慢';
        info.extra = '毛细血管 · 物质交换';
      }
    } else {
      info.viewName = '心脏与血液循环';
      info.struct = '四个腔：右心房、右心室、左心房、左心室；左心室壁最厚';
      info.func = '体循环和肺循环同时进行，在心脏处汇合';
      info.extra = '心率 ' + s.heartRate + ' 次/分';
    }
    return info;
  }

  function drawRBC(g, x, y, r) {
    g.save();
    var rg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.15, x, y, r);
    rg.addColorStop(0, '#fca5a5');
    rg.addColorStop(0.55, '#ef4444');
    rg.addColorStop(1, '#b91c1c');
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = rg; g.fill();
    g.strokeStyle = '#b91c1c'; g.lineWidth = Math.max(0.8, r * 0.12); g.stroke();
    g.beginPath(); g.arc(x, y, r * 0.45, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = Math.max(0.8, r * 0.1); g.stroke();
    g.restore();
  }
  function drawWBC(g, x, y, r) {
    g.save();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = '#f8fafc'; g.fill();
    g.strokeStyle = '#94a3b8'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#7c3aed';
    g.beginPath(); g.arc(x - r * 0.18, y - r * 0.12, r * 0.42, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x + r * 0.22, y + r * 0.08, r * 0.36, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(x - r * 0.05, y + r * 0.28, r * 0.3, 0, Math.PI * 2); g.fill();
    D.dot(g, x + r * 0.2, y - r * 0.3, Math.max(0.8, r * 0.1), '#a78bfa');
    D.dot(g, x - r * 0.35, y + r * 0.2, Math.max(0.8, r * 0.08), '#a78bfa');
    g.restore();
  }
  function drawPlatelet(g, x, y, r) {
    g.save();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = '#f472b6'; g.fill();
    g.strokeStyle = '#be185d'; g.lineWidth = 1; g.stroke();
    D.dot(g, x - r * 0.2, y + r * 0.1, r * 0.3, '#be185d');
    g.restore();
  }

  function drawBloodView(g, w, h, s, t) {
    var zoom = s.zoom;
    text(g, '观察血液、血管与心脏', w * 0.04, 14, '#0f172a', 'left', 13);
    var cx = w * 0.29, cy = h * 0.50, R = Math.min(w * 0.24, h * 0.38);
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fillStyle = '#fefce8'; g.fill();
    g.strokeStyle = '#64748b'; g.lineWidth = 6; g.stroke();
    g.beginPath(); g.arc(cx, cy, R - 6, 0, Math.PI * 2); g.clip();
    for (var wv = 0; wv < 4; wv++) {
      g.strokeStyle = 'rgba(253,224,71,0.35)'; g.lineWidth = 1.5;
      g.beginPath();
      for (var wx = -R; wx <= R; wx += 8) {
        var wy = cy - R * 0.5 + wv * R * 0.32 + Math.sin(wx * 0.05 + t * 0.8 + wv) * 5;
        if (wx === -R) g.moveTo(cx + wx, wy); else g.lineTo(cx + wx, wy);
      }
      g.stroke();
    }
    text(g, '血浆', cx - R * 0.68, cy - R * 0.76, 'rgba(161,98,7,0.75)', 'center', 9.5);

    var rbcP = [[-0.62, -0.62], [0.05, -0.72], [0.58, -0.55], [-0.78, -0.2], [-0.3, -0.28], [0.36, -0.2], [0.78, 0.02], [-0.68, 0.34], [-0.2, 0.18], [0.14, 0.42], [0.52, 0.58], [-0.42, 0.72], [0.06, 0.78], [-0.82, 0.0], [0.66, 0.3]];
    var wbcP = [[-0.35, -0.5], [0.45, 0.25], [-0.1, 0.62]];
    var pltP = [[-0.15, -0.12], [0.22, -0.42], [-0.55, 0.1], [0.7, -0.25], [0.0, 0.52], [0.45, -0.68], [-0.7, 0.6], [0.3, 0.72]];
    var spread = 0.82 + 0.18 * zoom;
    var rr0 = R * 0.075 * (0.8 + 0.3 * zoom);
    for (var i = 0; i < rbcP.length; i++) {
      var px = cx + rbcP[i][0] * R * 0.82 * spread + Math.sin(t * 0.6 + i) * 3;
      var py = cy + rbcP[i][1] * R * 0.82 * spread + Math.cos(t * 0.5 + i) * 3;
      drawRBC(g, px, py, rr0);
    }
    for (var p = 0; p < pltP.length; p++) {
      var qx = cx + pltP[p][0] * R * 0.82 * spread + Math.sin(t * 0.7 + p) * 4;
      var qy = cy + pltP[p][1] * R * 0.82 * spread + Math.cos(t * 0.6 + p) * 4;
      drawPlatelet(g, qx, qy, rr0 * 0.36);
    }
    for (var k = 0; k < wbcP.length; k++) {
      var zx = cx + wbcP[k][0] * R * 0.82 * spread + Math.sin(t * 0.45 + k) * 4;
      var zy = cy + wbcP[k][1] * R * 0.82 * spread + Math.cos(t * 0.4 + k) * 4;
      drawWBC(g, zx, zy, rr0 * 1.5);
    }
    g.restore();
    text(g, '视野放大 ' + fmt(zoom, 1) + '×', cx, cy + R + 16, '#2563eb', 'center', 10);

    var lx = w * 0.58;
    rr(g, lx - 8, h * 0.10 - 6, w - lx - w * 0.02, h * 0.86, 12, 'rgba(255,255,255,0.92)', '#dbeafe', 1.2);
    var rows = [
      { draw: function (x, y) { drawRBC(g, x, y, 8); }, title: '红细胞（运输氧）', sub: '两面凹，成熟后无细胞核' },
      { draw: function (x, y) { drawWBC(g, x, y, 9); }, title: '白细胞（吞噬病菌）', sub: '有细胞核，能吞噬病菌' },
      { draw: function (x, y) { drawPlatelet(g, x, y, 5); }, title: '血小板（止血凝血）', sub: '最小，形状不规则' },
      { draw: function (x, y) { D.circle(g, x, y, 8, '#fde68a', '#f59e0b', 1.5); D.dot(g, x - 3, y - 3, 2, 'rgba(255,255,255,0.8)'); }, title: '血浆（运载血细胞）', sub: '运输养料和废物' }
    ];
    for (var r = 0; r < rows.length; r++) {
      var ry = h * 0.10 + 24 + r * 52;
      rows[r].draw(lx + 10, ry + 3);
      text(g, rows[r].title, lx + 26, ry, '#0f172a', 'left', 11);
      text(g, rows[r].sub, lx + 26, ry + 17, '#64748b', 'left', 9.5);
    }
  }

  function drawVesselView(g, w, h, s, t) {
    text(g, '三类血管', w * 0.04, 14, '#0f172a', 'left', 13);
    text(g, '比较管壁厚薄、管腔大小和血流快慢', w * 0.96, 14, '#64748b', 'right', 9.5);
    var lanes = [
      { key: 'artery', label: '动脉：心脏→全身', tip: '壁厚、弹性大、血流快', y0: 0.14 * h, lh: 0.21 * h, lumen: 0.10 * h, wall: 8, color: '#ef4444', wallFill: '#fecaca', wallStroke: '#dc2626', dir: 1, speed: 1.8, n: 8 },
      { key: 'vein', label: '静脉：全身→心脏', tip: '壁薄、管腔大、有静脉瓣', y0: 0.40 * h, lh: 0.21 * h, lumen: 0.14 * h, wall: 3.5, color: '#3b82f6', wallFill: '#dbeafe', wallStroke: '#2563eb', dir: -1, speed: 0.8, n: 6 },
      { key: 'cap', label: '毛细血管：物质交换', tip: '壁薄、红细胞单行通过', y0: 0.66 * h, lh: 0.21 * h, lumen: 0.05 * h, wall: 1.6, color: '#f43f5e', wallFill: '#ffe4e6', wallStroke: '#e11d48', dir: 1, speed: 0.35, n: 4 }
    ];
    for (var li = 0; li < lanes.length; li++) {
      var lane = lanes[li];
      var on = s.vessel === lane.key;
      var ym = lane.y0 + lane.lh / 2;
      if (on) rr(g, 0.025 * w, lane.y0 - 20, 0.95 * w, lane.lh + 30, 10, 'rgba(219,234,254,0.55)', '#bfdbfe', 1.2);
      g.save();
      g.globalAlpha = on ? 1 : 0.45;
      text(g, lane.label, 0.05 * w, lane.y0 - 6, on ? '#1d4ed8' : '#64748b', 'left', 11);
      text(g, lane.tip, 0.95 * w, lane.y0 - 6, on ? '#0f172a' : '#64748b', 'right', 9.5);
      var outerH = lane.lumen + lane.wall * 2;
      var tubeX = 0.06 * w, tubeW = 0.88 * w;
      rr(g, tubeX, ym - outerH / 2, tubeW, outerH, outerH / 2, lane.wallFill, lane.wallStroke, 1.8);
      rr(g, tubeX + lane.wall, ym - lane.lumen / 2, tubeW - lane.wall * 2, lane.lumen, lane.lumen / 2, lane.key === 'artery' ? '#fff1f2' : '#eff6ff');
      if (lane.key === 'vein') {
        var vxs = [0.33, 0.65];
        for (var v = 0; v < vxs.length; v++) {
          var vx = vxs[v] * w;
          g.save();
          g.strokeStyle = '#1d4ed8'; g.lineWidth = 2.5; g.lineCap = 'round';
          g.beginPath(); g.moveTo(vx, ym - lane.lumen / 2 + 2); g.lineTo(vx - 11, ym - 1); g.stroke();
          g.beginPath(); g.moveTo(vx, ym + lane.lumen / 2 - 2); g.lineTo(vx - 11, ym + 1); g.stroke();
          g.restore();
        }
        if (on) text(g, '静脉瓣', 0.33 * w, ym - lane.lumen / 2 - 9, '#1d4ed8', 'center', 8.5);
      }
      var cellR = lane.key === 'cap' ? Math.min(6.5, lane.lumen * 0.40) : Math.min(8.5, lane.lumen * 0.30);
      for (var i = 0; i < lane.n; i++) {
        var f = (t * lane.speed * 0.14 + i / lane.n) % 1;
        if (lane.dir < 0) f = 1 - f;
        var px = 0.075 * w + f * 0.85 * w;
        var py = ym + (lane.key === 'cap' ? 0 : Math.sin(t * 1.5 + i * 1.3) * lane.lumen * 0.12);
        drawRBC(g, px, py, cellR);
      }
      if (lane.key === 'artery') D.arrow(g, 0.90 * w, ym, 0.95 * w, ym, '#dc2626', 2);
      if (lane.key === 'vein') D.arrow(g, 0.10 * w, ym, 0.05 * w, ym, '#2563eb', 2);
      if (lane.key === 'cap') {
        D.arrow(g, 0.90 * w, ym, 0.95 * w, ym, '#e11d48', 2);
        var ex = 0.50 * w;
        D.arrow(g, ex, ym - lane.lumen / 2 - 2, ex, ym - lane.lumen / 2 - 22, '#0891b2', 1.8);
        D.arrow(g, ex + 0.10 * w, ym + lane.lumen / 2 + 2, ex + 0.10 * w, ym + lane.lumen / 2 + 22, '#ea580c', 1.8);
        text(g, 'O₂、养料', ex, ym - lane.lumen / 2 - 32, '#0891b2', 'center', 8.5);
        text(g, 'CO₂', ex + 0.10 * w, ym + lane.lumen / 2 + 32, '#ea580c', 'center', 8.5);
      }
      g.restore();
    }
    text(g, '点一点“血管类型”，观察三种血管的差别', w * 0.5, h * 0.955, '#64748b', 'center', 9.5);
  }

  function drawHeartView(g, w, h, s, t) {
    var hr = s.heartRate;
    var beat = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * hr / 60);
    text(g, '心脏与血液循环', w * 0.04, 14, '#0f172a', 'left', 13);
    text(g, '心率 ' + hr + ' 次/分', w * 0.96, 14, '#be123c', 'right', 11);

    // 肺与全身组织
    rr(g, 0.04 * w, 0.12 * h, 0.18 * w, 0.24 * h, 12, '#e0f2fe', '#7dd3fc', 1.8);
    for (var l = 0; l < 2; l++) {
      g.save();
      g.beginPath();
      g.ellipse(0.095 * w + l * 0.07 * w, 0.255 * h, 0.036 * w, 0.072 * h, l === 0 ? -0.15 : 0.15, 0, Math.PI * 2);
      g.fillStyle = '#bae6fd'; g.fill();
      g.strokeStyle = '#38bdf8'; g.lineWidth = 1.4; g.stroke();
      g.restore();
    }
    for (var al = 0; al < 6; al++) {
      D.dot(g, 0.07 * w + (al % 3) * 0.025 * w + Math.sin(t + al) * 1.5, 0.225 * h + Math.floor(al / 3) * 0.055 * h, 2.2, 'rgba(255,255,255,0.85)');
    }
    text(g, '肺', 0.13 * w, 0.155 * h, '#0369a1', 'center', 10.5);
    text(g, '（肺泡）', 0.13 * w, 0.33 * h, '#0369a1', 'center', 8.5);

    rr(g, 0.80 * w, 0.56 * h, 0.17 * w, 0.26 * h, 12, '#fef2f2', '#fca5a5', 1.8);
    for (var bc = 0; bc < 5; bc++) {
      D.circle(g, 0.835 * w + (bc % 3) * 0.045 * w, 0.70 * h + Math.floor(bc / 3) * 0.045 * h, 5, '#fecaca', '#f87171', 1);
    }
    text(g, '全身组织细胞', 0.885 * w, 0.595 * h, '#b91c1c', 'center', 9.5);

    // 血液循环路径
    var pulmOut = [[0.22 * w, 0.18 * h], [0.565 * w, 0.18 * h], [0.565 * w, 0.24 * h]];
    var pulmIn = [[0.38 * w, 0.58 * h], [0.28 * w, 0.58 * h], [0.28 * w, 0.30 * h], [0.22 * w, 0.30 * h]];
    var sysOut = [[0.62 * w, 0.58 * h], [0.74 * w, 0.58 * h], [0.74 * w, 0.70 * h], [0.80 * w, 0.70 * h]];
    var sysIn = [[0.80 * w, 0.78 * h], [0.68 * w, 0.78 * h], [0.68 * w, 0.14 * h], [0.44 * w, 0.14 * h], [0.44 * w, 0.24 * h]];
    function strokePath(pts, color) {
      g.save();
      g.strokeStyle = color; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath();
      for (var i = 0; i < pts.length; i++) {
        if (i === 0) g.moveTo(pts[i][0], pts[i][1]); else g.lineTo(pts[i][0], pts[i][1]);
      }
      g.stroke();
      g.restore();
    }
    strokePath(pulmOut, '#ef4444');
    strokePath(pulmIn, '#3b82f6');
    strokePath(sysOut, '#ef4444');
    strokePath(sysIn, '#3b82f6');

    // 心脏
    D.circle(g, 0.50 * w, 0.45 * h, 0.20 * w * (1 + 0.05 * beat), 'rgba(244,63,94,' + (0.06 + 0.09 * beat).toFixed(2) + ')');
    rr(g, 0.37 * w, 0.22 * h, 0.26 * w, 0.46 * h, 16, 'rgba(255,255,255,0.9)', '#be123c', 2.5 + beat * 1.2);
    rr(g, 0.38 * w, 0.24 * h, 0.11 * w, 0.19 * h, 8, '#dbeafe', '#60a5fa', 1.5);
    rr(g, 0.38 * w, 0.45 * h, 0.11 * w, 0.21 * h, 8, '#dbeafe', '#60a5fa', 1.5);
    rr(g, 0.51 * w, 0.24 * h, 0.11 * w, 0.19 * h, 8, '#fee2e2', '#f87171', 1.5);
    rr(g, 0.51 * w, 0.45 * h, 0.11 * w, 0.21 * h, 8, '#fee2e2', '#f87171', 1.5);
    text(g, '右心房', 0.435 * w, 0.315 * h, '#1e3a8a', 'center', 9);
    text(g, '右心室', 0.435 * w, 0.56 * h, '#1e3a8a', 'center', 9);
    text(g, '左心房', 0.565 * w, 0.315 * h, '#991b1b', 'center', 9);
    text(g, '左心室', 0.565 * w, 0.56 * h, '#991b1b', 'center', 9);
    D.arrow(g, 0.435 * w, 0.405 * h, 0.435 * w, 0.47 * h, '#2563eb', 2);
    D.arrow(g, 0.565 * w, 0.405 * h, 0.565 * w, 0.47 * h, '#dc2626', 2);

    // 血流小圆点
    var base = hr / 75;
    function flowDots(pts, color, offset) {
      for (var d = 0; d < 3; d++) {
        var f = (t * 0.22 * base + offset + d / 3) % 1;
        var pt = polyPoint(pts, f);
        D.circle(g, pt.x, pt.y, 4, color, '#ffffff', 1.2);
      }
    }
    flowDots(pulmOut, '#ef4444', 0);
    flowDots(pulmIn, '#3b82f6', 0.3);
    flowDots(sysOut, '#ef4444', 0.5);
    flowDots(sysIn, '#3b82f6', 0.8);

    // 标注
    text(g, '肺静脉', 0.34 * w, 0.145 * h, '#be123c', 'center', 9.5);
    text(g, '肺动脉', 0.265 * w, 0.44 * h, '#1d4ed8', 'right', 9.5);
    text(g, '主动脉', 0.75 * w, 0.545 * h, '#be123c', 'left', 9.5);
    text(g, '上、下腔静脉', 0.60 * w, 0.10 * h, '#1d4ed8', 'left', 9.5);

    var fs = clamp(w * 0.016, 8.8, 10.5);
    text(g, '体循环：左心室→主动脉→全身毛细血管→上下腔静脉→右心房', w * 0.5, h * 0.885, '#be123c', 'center', fs);
    text(g, '肺循环：右心室→肺动脉→肺→肺静脉→左心房', w * 0.5, h * 0.95, '#1d4ed8', 'center', fs);
  }

  function drawBloodAll(g, w, h, s, t) {
    backdrop(g, w, h);
    if (s.view === 'blood') drawBloodView(g, w, h, s, t);
    else if (s.view === 'vessel') drawVesselView(g, w, h, s, t);
    else drawHeartView(g, w, h, s, t);
  }

  EX.exp17 = {
    init: function (container, ctx) {
      return K.ui(container, {
        mode: 'experiment',
        ctx: ctx,
        stage: { type: 'canvas', height: 320, ariaLabel: '血细胞涂片、三类血管和心脏血液循环示意图', draw: drawBloodAll },
        controls: [
          { type: 'buttons', id: 'view', label: '观察视图', value: 'blood', options: [{ label: '血细胞涂片', value: 'blood' }, { label: '三类血管', value: 'vessel' }, { label: '心脏与血液循环', value: 'heart' }] },
          { type: 'buttons', id: 'vessel', label: '血管类型（三类血管视图）', value: 'artery', options: [{ label: '动脉', value: 'artery' }, { label: '静脉', value: 'vein' }, { label: '毛细血管', value: 'cap' }] },
          { type: 'range', id: 'zoom', label: '视野放大（血细胞视图）', min: 1, max: 3, step: 0.5, value: 1, unit: '×' },
          { type: 'range', id: 'heartRate', label: '心率（心脏视图）', min: 60, max: 120, step: 5, value: 75, unit: ' 次/分' }
        ],
        readouts: [
          { label: '当前观察', value: function (s, m) { return m.viewName; } },
          { label: '结构特点', html: true, value: function (s, m) { return '<span style="font-size:12.5px;font-weight:600;line-height:1.5">' + m.struct + '</span>'; } },
          { label: '主要功能', html: true, value: function (s, m) { return '<span style="font-size:12.5px;font-weight:600;line-height:1.5">' + m.func + '</span>'; } },
          { label: '观察读数', value: function (s, m) { return m.extra; } }
        ],
        compute: function (s) {
          var m = bloodModel(s);
          if (s.view === 'blood' && s.zoom >= 2) s.seenBlood = true;
          if (s.view === 'vessel' && s.vessel === 'artery') s.seenArtery = true;
          if (s.view === 'vessel' && s.vessel === 'vein') s.seenVein = true;
          if (s.view === 'vessel' && s.vessel === 'cap') s.seenCap = true;
          if (s.view === 'heart' && s.heartRate >= 100) s.seenHeart = true;
          return m;
        },
        initial: { seenBlood: false, seenArtery: false, seenVein: false, seenCap: false, seenHeart: false },
        tasks: [
          { id: 'blood', label: '在血细胞涂片中把放大倍数调到 2× 以上，观察红细胞、白细胞和血小板', test: function (s) { return !!s.seenBlood; } },
          { id: 'artery', label: '在三类血管中观察动脉和毛细血管，比较管壁厚薄与血流快慢', test: function (s) { return !!s.seenArtery && !!s.seenCap; } },
          { id: 'vein', label: '在三类血管中观察静脉，找到防止血液倒流的静脉瓣', test: function (s) { return !!s.seenVein; } },
          { id: 'heart', label: '在心脏视图中把心率调到 100 次/分以上，观察血液循环加快', test: function (s) { return !!s.seenHeart; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        note: '血液由血浆和血细胞组成：红细胞两面凹、成熟后无细胞核，运输氧；白细胞有细胞核，吞噬病菌；血小板最小，止血凝血。动脉把血液从心脏送出，管壁厚、血流快；静脉把血液送回心脏，管壁薄、有静脉瓣；毛细血管壁薄，红细胞单行通过，是物质交换的场所。心脏四腔中左心室壁最厚；体循环从左心室出发回到右心房，肺循环从右心室出发回到左心房。注意：肺动脉里流静脉血，肺静脉里流动脉血。'
      });
    }
  };

  /* ============================================================
     实验 18：尿液是怎样形成的
     ============================================================ */
  function urineModel(s) {
    var filtration = clamp(Number(s.filtration), 0, 100);
    var reabs = clamp(Number(s.reabs), 60, 99);
    var greabs = clamp(Number(s.greabs), 0, 100);
    var plasma = 180 * filtration / 100;
    var urine = plasma * (1 - reabs / 100);
    return { filtration: filtration, reabs: reabs, greabs: greabs, plasma: plasma, urine: urine, glucoseInUrine: greabs < 100 };
  }

  EX.exp18 = {
    init: function (container, ctx) {
      var stageHtml = [
        "<div class='nephron-lab'>",
        "<div class='nephron-title'>尿液的形成：滤过 → 重吸收 → 排出</div>",
        "<div class='nephron-card blood'><div class='nephron-card-head'><span class='nephron-dot red'></span>血液（肾小球）<small>血细胞、大分子蛋白质不能滤过</small></div>",
        "<div class='nephron-chips'><span class='nephron-chip red'>红细胞</span><span class='nephron-chip red'>蛋白质</span><span class='nephron-chip blue'>水</span><span class='nephron-chip orange'>葡萄糖</span><span class='nephron-chip green'>无机盐</span><span class='nephron-chip purple'>尿素</span></div></div>",
        "<div class='nephron-step'><span>肾小球滤过</span><i></i><span>小分子进入肾小囊</span></div>",
        "<div class='nephron-card filtrate'><div class='nephron-card-head'><span class='nephron-dot blue'></span>原尿（肾小囊）<small>水、无机盐、葡萄糖、尿素</small></div>",
        "<div class='nephron-chips'><span class='nephron-chip blue'>水</span><span class='nephron-chip orange'>葡萄糖</span><span class='nephron-chip green'>无机盐</span><span class='nephron-chip purple'>尿素</span></div></div>",
        "<div class='nephron-step two'><span>肾小管重吸收</span><i></i><span>大部分水、全部葡萄糖、部分无机盐回到血液</span></div>",
        "<div class='nephron-card urine'><div class='nephron-card-head'><span class='nephron-dot amber'></span>尿液（集合管）<small>剩余的水、无机盐、尿素</small></div>",
        "<div class='nephron-chips'><span class='nephron-chip blue' data-u-water>水</span><span class='nephron-chip orange' data-u-glucose>葡萄糖</span><span class='nephron-chip green'>无机盐</span><span class='nephron-chip purple'>尿素</span></div>",
        "<div class='nephron-alert' data-u-alert></div></div>",
        "<div class='nephron-foot'>示意模型：原尿量按肾小球滤过率估算，终尿量随水的重吸收率变化；数值仅用于比较变化趋势。</div>",
        "</div>"
      ].join('');
      return K.ui(container, {
        ctx: ctx, mode: 'experiment',
        stage: { type: 'html', html: stageHtml, ariaLabel: '尿液形成过程示意', update: function (api) {
          var m = api.metrics;
          var waterEl = api.element('[data-u-water]');
          if (waterEl) waterEl.textContent = m.reabs <= 92 ? '水（偏多）' : (m.reabs >= 97 ? '水（少）' : '水');
          var glucoseEl = api.element('[data-u-glucose]');
          if (glucoseEl) glucoseEl.style.display = m.glucoseInUrine ? '' : 'none';
          var alertEl = api.element('[data-u-alert]');
          if (alertEl) {
            alertEl.textContent = m.glucoseInUrine ? '尿液中出现了葡萄糖：部分葡萄糖没有被重吸收。' : '葡萄糖全部被重吸收，正常尿液中不含葡萄糖。';
            alertEl.classList.toggle('warn', m.glucoseInUrine);
          }
        } },
        controls: [
          { type: 'range', id: 'filtration', label: '肾小球滤过率（相对）', min: 40, max: 100, step: 5, value: 90, unit: '%' },
          { type: 'range', id: 'reabs', label: '肾小管对水的重吸收率', min: 60, max: 99, step: 1, value: 95, unit: '%' },
          { type: 'range', id: 'greabs', label: '肾小管对葡萄糖的重吸收率', min: 0, max: 100, step: 10, value: 100, unit: '%' }
        ],
        readouts: [
          { label: '原尿量（示意）', value: function (s, m) { return fmt(m.plasma, 0) + ' L/天'; } },
          { label: '终尿量（示意）', value: function (s, m) { return fmt(m.urine, 1) + ' L/天'; } },
          { label: '终尿占原尿的比例', value: function (s, m) { return fmt(100 - m.reabs, 0) + '%'; } },
          { label: '尿液中的葡萄糖', value: function (s, m) { return m.glucoseInUrine ? '有' : '无'; } }
        ],
        compute: urineModel,
        tasks: [
          { id: 'water', label: '把水的重吸收率降到 92% 以下，观察终尿量明显增多', test: function (s) { return s.reabs <= 92; } },
          { id: 'glucose', label: '把葡萄糖重吸收率降到 80% 以下，观察尿液中出现葡萄糖', test: function (s) { return s.greabs <= 80; } },
          { id: 'recover', label: '把水的重吸收率调到 97% 以上、葡萄糖重吸收调到 100%，观察尿糖消失、尿量恢复', test: function (s) { return s.reabs >= 97 && s.greabs >= 100; } },
          { id: 'filtration', label: '把肾小球滤过率降到 60% 以下，观察原尿量减少', test: function (s) { return s.filtration <= 60; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成：看到了尿量与尿糖的变化！'); },
        note: '肾小球的滤过作用形成原尿：水、无机盐、葡萄糖、尿素等小分子可以滤过，血细胞和大分子蛋白质不能滤过。肾小管重吸收全部葡萄糖、大部分水和部分无机盐；剩下的水、无机盐和尿素形成尿液。正常情况下尿液中不含葡萄糖；如果葡萄糖重吸收不足，尿液中会出现葡萄糖。'
      });
    }
  };

  /* MORE */




})();
