/* 第 3 章知识点动画（温度、物态变化） */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS;
  var H = window.DEMO_HELPERS;
  var FONT = '"Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif';

  function rr(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function label(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '600') + ' ' + (size || 13) + 'px ' + FONT;
    g.fillStyle = color || '#475569';
    g.textAlign = align || 'left';
    g.textBaseline = 'middle';
    g.fillText(str, x, y);
  }
  function circle(g, x, y, r, fill, stroke, lw) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
  }
  function mix(c1, c2, t) {
    var a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    var r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
    var g2 = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
    var b2 = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
    return 'rgb(' + r + ',' + g2 + ',' + b2 + ')';
  }
  function snow(g, x, y, r, color, alpha) {
    g.save();
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.strokeStyle = color || '#60a5fa';
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    for (var k = 0; k < 3; k++) {
      var a = k * Math.PI / 3 + Math.PI / 2;
      g.beginPath();
      g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      g.stroke();
    }
    g.restore();
  }
  function flame(g, x, baseY, h, t, alpha) {
    var sway = Math.sin(t * 9 + x * 0.35) * h * 0.08;
    g.save();
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.beginPath();
    g.moveTo(x, baseY);
    g.bezierCurveTo(x - h * 0.42, baseY - h * 0.25, x - h * 0.34 + sway, baseY - h * 0.72, x + sway, baseY - h);
    g.bezierCurveTo(x + h * 0.34 + sway, baseY - h * 0.72, x + h * 0.42, baseY - h * 0.25, x, baseY);
    g.closePath();
    g.fillStyle = '#fb923c';
    g.fill();
    g.beginPath();
    g.moveTo(x, baseY);
    g.bezierCurveTo(x - h * 0.2, baseY - h * 0.25, x - h * 0.16 + sway * 0.5, baseY - h * 0.55, x + sway * 0.5, baseY - h * 0.72);
    g.bezierCurveTo(x + h * 0.16 + sway * 0.5, baseY - h * 0.55, x + h * 0.2, baseY - h * 0.25, x, baseY);
    g.closePath();
    g.fillStyle = '#fde68a';
    g.fill();
    g.restore();
  }

  /* ============================================================
     1. temperature：温度与温度计
     ============================================================ */
  DEMOS.temperature = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='temperature-canvas' class='demo-canvas' aria-label='温度高低与液体粒子运动快慢演示'></canvas>" +
        "<div class='demo-controls'>" +
          H.range('temperature-temp', '调节液体温度', -20, 110, 1, 20, ' ℃') +
          "<div class='btn-row'>" +
            "<button class='btn btn-primary btn-sm' id='temperature-lab'>实验室温度计</button>" +
            "<button class='btn btn-soft btn-sm' id='temperature-clinic'>体温计</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>温度读数</div><div class='readout-value' id='temperature-value'>20 ℃</div></div>" +
          "<div class='readout-item'><div class='readout-label'>量程</div><div class='readout-value' id='temperature-range'>-20 ~ 110 ℃</div></div>" +
          "<div class='readout-item'><div class='readout-label'>分度值</div><div class='readout-value' id='temperature-step'>1 ℃</div></div>" +
          "<div class='readout-item'><div class='readout-label'>液体里的粒子</div><div class='readout-value' id='temperature-motion'>运动较慢</div></div>" +
        "</div>" +
        "<div class='demo-note' id='temperature-note'></div>" +
      "</div>";
    var canvas = H.$('#temperature-canvas', container);
    var input = H.$('#temperature-temp', container);
    var out = H.$('#temperature-temp-out', container);
    var labBtn = H.$('#temperature-lab', container);
    var clinicBtn = H.$('#temperature-clinic', container);
    var valueEl = H.$('#temperature-value', container);
    var rangeEl = H.$('#temperature-range', container);
    var stepEl = H.$('#temperature-step', container);
    var motionEl = H.$('#temperature-motion', container);
    var noteEl = H.$('#temperature-note', container);

    var RANGES = {
      lab: { min: -20, max: 110, step: 1, decimals: 0, name: '实验室温度计', range: '-20 ~ 110 ℃', stepText: '1 ℃' },
      clinic: { min: 35, max: 42, step: 0.1, decimals: 1, name: '体温计', range: '35 ~ 42 ℃', stepText: '0.1 ℃' }
    };
    var mode = 'lab';
    var T = 20;
    var raf = 0, last = 0, time = 0;
    var parts = [];
    for (var i = 0; i < 26; i++) {
      var ang = Math.random() * Math.PI * 2;
      parts.push({
        x: 0.12 + Math.random() * 0.76,
        y: 0.12 + Math.random() * 0.76,
        ux: Math.cos(ang),
        uy: Math.sin(ang),
        sp: 0.35 + Math.random() * 0.45
      });
    }

    function buildTicks() {
      var list = [];
      if (mode === 'lab') {
        for (var v = -20; v <= 110; v += 5) {
          var major = v % 20 === 0;
          list.push({ v: v, major: major, text: major && v <= 100 ? String(v) : '' });
        }
      } else {
        for (var k = 0; k <= 70; k++) {
          var vv = 35 + k * 0.1;
          var isInt = k % 10 === 0;
          list.push({ v: vv, major: isInt, half: k % 5 === 0, text: isInt ? String(Math.round(vv)) : '' });
        }
      }
      return list;
    }

    function particlesMotion() {
      var f = H.clamp((T + 20) / 130, 0, 1);
      if (f < 0.2) return '运动很慢';
      if (f < 0.4) return '运动较慢';
      if (f < 0.62) return '运动较快';
      return '运动很剧烈';
    }

    function updateUI() {
      var R = RANGES[mode];
      out.textContent = T.toFixed(R.decimals) + ' ℃';
      valueEl.textContent = T.toFixed(R.decimals) + ' ℃';
      rangeEl.textContent = R.range;
      stepEl.textContent = R.stepText;
      motionEl.textContent = particlesMotion();
      noteEl.innerHTML = mode === 'lab'
        ? "实验室温度计：量程 <strong>-20 ~ 110 ℃</strong>，分度值 <strong>1 ℃</strong>。温度越高，液体里的粒子运动越剧烈，温度计里的液柱也越高。"
        : "体温计：量程 <strong>35 ~ 42 ℃</strong>，分度值 <strong>0.1 ℃</strong>，所以能读到 36.5 ℃ 这样的小数。它离开人体后，液柱不会马上缩回去。";
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var R = RANGES[mode];
      label(g, '温度 ' + T.toFixed(R.decimals) + ' ℃', 16, 28, 24, '#0f172a', 'left', '800');
      label(g, R.name, w - 14, 28, 13, '#0e7490', 'right', '700');

      var bw = H.clamp(w * 0.34, 108, 210);
      var gap = H.clamp(w * 0.14, 54, 110);
      var totalW = bw + gap + 64;
      var bx = Math.max(16, (w - totalW) / 2);
      var bTop = 88, bBot = 284;
      var tx = bx + bw + gap + 12;

      /* 烧杯和液体 */
      var fracT = H.clamp((T + 20) / 130, 0, 1);
      var hue = T <= 40 ? 210 : (210 + 150 * H.clamp((T - 40) / 70, 0, 1)) % 360;
      var liquidTop = bTop + 28;
      rr(g, bx + 5, liquidTop, bw - 10, bBot - liquidTop - 5, 13);
      g.fillStyle = 'hsla(' + hue.toFixed(0) + ', 78%, 55%, 0.78)';
      g.fill();
      /* 小粒子 */
      var px0 = bx + 12, py0 = liquidTop + 10, pw = bw - 24, ph = bBot - 12 - py0;
      for (var p = 0; p < parts.length; p++) {
        var q = parts[p];
        circle(g, px0 + q.x * pw, py0 + q.y * ph, 3.2, 'rgba(255,255,255,0.92)');
      }
      /* 杯壁 */
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2.2;
      rr(g, bx, bTop, bw, bBot - bTop, 16);
      g.stroke();
      g.beginPath();
      g.moveTo(bx - 4, bTop);
      g.lineTo(bx + bw + 4, bTop);
      g.strokeStyle = '#64748b';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.stroke();
      /* 温度计 */
      var scaleTop = 92, scaleBottom = 274;
      var frac = H.clamp((T - R.min) / (R.max - R.min), 0, 1);
      var colTop = scaleBottom - frac * (scaleBottom - scaleTop);
      rr(g, tx - 10, 76, 20, 206, 10);
      g.fillStyle = '#ffffff';
      g.fill();
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 2;
      g.stroke();
      rr(g, tx - 4.5, colTop, 9, 292 - colTop, 4.5);
      g.fillStyle = '#ef4444';
      g.fill();
      circle(g, tx, 289, 14, '#ef4444', '#dc2626', 1.5);
      circle(g, tx - 4, 285, 3.6, 'rgba(255,255,255,0.55)');
      rr(g, tx - 10, 76, 20, 206, 10);
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.8;
      g.stroke();
      /* 刻度 */
      var ticks = buildTicks();
      for (var k = 0; k < ticks.length; k++) {
        var tk = ticks[k];
        var y = scaleBottom - (tk.v - R.min) / (R.max - R.min) * (scaleBottom - scaleTop);
        g.strokeStyle = '#64748b';
        g.lineWidth = tk.major ? 1.8 : (tk.half ? 1.4 : 1);
        g.beginPath();
        g.moveTo(tx + 11, y);
        g.lineTo(tx + 11 + (tk.major ? 9 : (tk.half ? 7 : 4)), y);
        g.stroke();
        if (tk.text) label(g, tk.text, tx + 24, y, 12, '#475569', 'left', '600');
      }
      label(g, '℃', tx, 66, 13, '#64748b', 'center', '700');
      label(g, '液体里的粒子（放大看）', bx + bw / 2, 316, 12, '#64748b', 'center', '600');
      /* 温度高时给液面加一点亮边 */
      g.beginPath();
      g.moveTo(bx + 8, liquidTop + 1);
      g.lineTo(bx + bw - 8, liquidTop + 1);
      g.strokeStyle = 'rgba(255,255,255,0.65)';
      g.lineWidth = 2;
      g.stroke();
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h); }, 336);

    function setMode(next) {
      mode = next;
      var R = RANGES[mode];
      input.min = R.min;
      input.max = R.max;
      input.step = R.step;
      T = mode === 'lab' ? 20 : 36.5;
      input.value = T;
      labBtn.className = 'btn btn-sm ' + (mode === 'lab' ? 'btn-primary' : 'btn-soft');
      clinicBtn.className = 'btn btn-sm ' + (mode === 'clinic' ? 'btn-primary' : 'btn-soft');
      updateUI();
    }
    input.addEventListener('input', function () {
      T = H.clamp(parseFloat(input.value), RANGES[mode].min, RANGES[mode].max);
      updateUI();
    });
    labBtn.addEventListener('click', function () { setMode('lab'); });
    clinicBtn.addEventListener('click', function () { setMode('clinic'); });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      // 粒子按当前温度移动（用固定步长近似，避免每帧重算）
      var sp = 0.16 + 1.15 * H.clamp((T + 20) / 130, 0, 1);
      for (var p = 0; p < parts.length; p++) {
        var q = parts[p];
        q.x += q.ux * q.sp * sp * dt;
        q.y += q.uy * q.sp * sp * dt;
        if (q.x < 0.04) { q.x = 0.04; q.ux = -q.ux; }
        if (q.x > 0.96) { q.x = 0.96; q.ux = -q.ux; }
        if (q.y < 0.04) { q.y = 0.04; q.uy = -q.uy; }
        if (q.y > 0.96) { q.y = 0.96; q.uy = -q.uy; }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    setMode('lab');
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     2. melt：熔化和凝固（晶体 / 非晶体）
     ============================================================ */
  DEMOS.melt = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='melt-canvas' class='demo-canvas' aria-label='晶体和非晶体熔化、凝固时的温度变化演示'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='btn-row'>" +
            "<button class='btn btn-primary btn-sm' id='melt-crystal'>晶体（冰）</button>" +
            "<button class='btn btn-soft btn-sm' id='melt-amorphous'>非晶体（蜡）</button>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button class='btn btn-soft btn-sm' id='melt-pause'>暂停</button>" +
            "<button class='btn btn-soft btn-sm' id='melt-reset'>重播</button>" +
          "</div>" +
        "</div>" +
        H.legend([{ color: '#f97316', label: '吸热：升温 / 熔化' }, { color: '#3b82f6', label: '放热：降温 / 凝固' }]) +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>温度 T</div><div class='readout-value' id='melt-temp'>-20.0 ℃</div></div>" +
          "<div class='readout-item'><div class='readout-label'>状态</div><div class='readout-value' id='melt-phase' style='font-size:14px'>固态</div></div>" +
          "<div class='readout-item'><div class='readout-label'>吸热 / 放热</div><div class='readout-value' id='melt-heat'>吸热</div></div>" +
          "<div class='readout-item'><div class='readout-label'>过程时间</div><div class='readout-value' id='melt-time'>0.0 s</div></div>" +
        "</div>" +
        "<div class='demo-note' id='melt-note'></div>" +
      "</div>";
    var canvas = H.$('#melt-canvas', container);
    var crystalBtn = H.$('#melt-crystal', container);
    var amorBtn = H.$('#melt-amorphous', container);
    var pauseBtn = H.$('#melt-pause', container);
    var resetBtn = H.$('#melt-reset', container);
    var tempEl = H.$('#melt-temp', container);
    var phaseEl = H.$('#melt-phase', container);
    var heatEl = H.$('#melt-heat', container);
    var timeEl = H.$('#melt-time', container);
    var noteEl = H.$('#melt-note', container);

    var RATE = 10, SLOW = 4, LATENT = 3.5, XMAX = 18, TMIN = -20, TMAX = 30;
    var crystal = true;
    var T, f, dir, t, running, finished;
    var samples;
    var raf = 0, last = 0, nowT = 0;
    var N = 30, COLS = 6, ROWS = 5;
    var parts = [];
    for (var i = 0; i < N; i++) {
      var ang = Math.random() * Math.PI * 2;
      parts.push({
        col: i % COLS, row: Math.floor(i / COLS),
        lx: 0.08 + Math.random() * 0.84, ly: 0.08 + Math.random() * 0.84,
        ux: Math.cos(ang), uy: Math.sin(ang),
        sp: 0.35 + Math.random() * 0.4,
        seed: Math.random() * Math.PI * 2,
        a: 0, px: 0, py: 0
      });
    }

    function reset() {
      T = TMIN; f = 0; dir = 1; t = 0; running = true; finished = false;
      samples = [{ t: 0, T: TMIN, heat: true }];
      pauseBtn.disabled = false;
      pauseBtn.textContent = '暂停';
      updateUI();
    }
    function finish() {
      running = false; finished = true;
      pauseBtn.disabled = true;
      pauseBtn.textContent = '已结束';
    }
    function phaseInfo() {
      if (crystal) {
        if (T < -0.001) return { text: '固态', color: '#0369a1' };
        if (T > 0.001) return { text: '液态', color: '#0369a1' };
        if (dir > 0) return f >= 0.999 ? { text: '液态', color: '#0369a1' } : { text: '熔化中（固液共存）', color: '#c2410c' };
        return f <= 0.001 ? { text: '固态', color: '#0369a1' } : { text: '凝固中（固液共存）', color: '#1d4ed8' };
      }
      if (T < 5) return { text: '固态', color: '#b45309' };
      if (T > 25) return { text: '液态', color: '#b45309' };
      return dir > 0 ? { text: '熔化中（变软、变稀）', color: '#c2410c' } : { text: '凝固中（变稠、变硬）', color: '#1d4ed8' };
    }
    function updateUI() {
      var ph = phaseInfo();
      tempEl.textContent = T.toFixed(1) + ' ℃';
      phaseEl.textContent = ph.text;
      heatEl.textContent = finished ? '—' : (dir > 0 ? '吸热' : '放热');
      timeEl.textContent = t.toFixed(1) + ' s';
      noteEl.innerHTML = crystal
        ? "晶体（冰）有固定的熔点 <strong>0 ℃</strong>：熔化时继续吸热，温度却保持 0 ℃ 不变，图像上出现一段“平台”；凝固时继续放热，温度也保持 0 ℃ 不变。"
        : "非晶体（蜡）没有固定的熔点：熔化时温度不断升高，先变软、再变稀，最后变成液体；图像上<strong>没有平台</strong>。凝固时温度不断降低。";
      if (canvasObj) canvasObj.redraw();
    }

    function simulate(dt) {
      var heating = dir > 0;
      if (crystal) {
        if (dir > 0) {
          if (T < 0) { T = Math.min(0, T + RATE * dt); f = 0; }
          else if (f < 1) { f = Math.min(1, f + dt / LATENT); T = 0; }
          else {
            T = Math.min(TMAX, T + RATE * dt);
            if (T >= TMAX) { T = TMAX; dir = -1; }
          }
        } else {
          if (T > 0) { T = Math.max(0, T - RATE * dt); f = 1; }
          else if (f > 0) { f = Math.max(0, f - dt / LATENT); T = 0; }
          else {
            T = Math.max(TMIN, T - RATE * dt);
            if (T <= TMIN) { T = TMIN; finish(); }
          }
        }
      } else {
        if (dir > 0) {
          if (T < 5) T = Math.min(5, T + RATE * dt);
          else if (T < 25) T = Math.min(25, T + SLOW * dt);
          else {
            T = Math.min(TMAX, T + RATE * dt);
            if (T >= TMAX) { T = TMAX; dir = -1; }
          }
        } else {
          if (T > 25) T = Math.max(25, T - RATE * dt);
          else if (T > 5) T = Math.max(5, T - SLOW * dt);
          else {
            T = Math.max(TMIN, T - RATE * dt);
            if (T <= TMIN) { T = TMIN; finish(); }
          }
        }
        f = H.clamp((T - 5) / 20, 0, 1);
      }
      t += dt;
      samples.push({ t: t, T: T, heat: heating });
      updateUI();
    }

    function draw(g, w, h, time) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var ph = phaseInfo();
      var heating = !finished && dir > 0;
      var topColor = finished ? '#475569' : (heating ? '#c2410c' : '#1d4ed8');
      var title = finished ? '过程结束 · ' : (heating ? '正在加热 · ' : '正在冷却 · ');
      label(g, title + ph.text, 16, 26, 15, topColor, 'left', '700');
      label(g, crystal ? '晶体：冰' : '非晶体：蜡', w - 14, 26, 13, crystal ? '#0369a1' : '#b45309', 'right', '700');

      /* 粒子盒 */
      var box = { x: 22, y: 84, w: Math.max(100, Math.min(190, w * 0.36)), h: 142 };
      var ix = box.x + 14, iy = box.y + 14, iw = box.w - 28, ih = box.h - 28;
      /* 粒子位置 */
      for (var i = 0; i < N; i++) {
        var p = parts[i];
        p.a = H.clamp(f * N - i, 0, 1);
        var hx = ix + ((p.col + 0.5) / COLS) * iw;
        var hy = iy + ((p.row + 0.5) / ROWS) * ih;
        var jit = 0.7 + 2.0 * H.clamp((T + 20) / 25, 0, 1);
        var sx = hx + Math.sin(time * 3.2 + p.seed) * jit;
        var sy = hy + Math.cos(time * 2.7 + p.seed * 1.7) * jit;
        var lpx = ix + p.lx * iw, lpy = iy + p.ly * ih;
        p.px = sx + (lpx - sx) * p.a;
        p.py = sy + (lpy - sy) * p.a;
      }
      var solidFill = crystal ? '#bae6fd' : '#fde68a';
      var solidStroke = crystal ? '#0284c7' : '#d97706';
      var liquidFill = crystal ? '#38bdf8' : '#fbbf24';
      var liquidStroke = crystal ? '#0369a1' : '#b45309';
      var bondColor = crystal ? '#7dd3fc' : '#fcd34d';
      /* 固体里的“结合”连线 */
      g.lineCap = 'round';
      for (var bi = 0; bi < N; bi++) {
        var pb = parts[bi];
        addBond(g, pb, pb.col + 1 < COLS ? parts[bi + 1] : null, bondColor);
        addBond(g, pb, pb.row + 1 < ROWS ? parts[bi + COLS] : null, bondColor);
      }
      function addBond(gg, a, b, color) {
        if (!b) return;
        var ba = 1 - Math.max(a.a, b.a);
        if (ba <= 0.03) return;
        gg.save();
        gg.globalAlpha = ba * 0.6;
        gg.strokeStyle = color;
        gg.lineWidth = 1.5;
        gg.beginPath();
        gg.moveTo(a.px, a.py);
        gg.lineTo(b.px, b.py);
        gg.stroke();
        gg.restore();
      }
      /* 盒子和粒子 */
      rr(g, box.x, box.y, box.w, box.h, 14);
      g.fillStyle = 'rgba(255,255,255,0.72)';
      g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2;
      g.stroke();
      for (var pi = 0; pi < N; pi++) {
        var pp = parts[pi];
        circle(g, pp.px, pp.py, 4, mix(solidFill, liquidFill, pp.a), mix(solidStroke, liquidStroke, pp.a), 1.2);
      }
      label(g, '粒子放大看', box.x + 2, box.y - 11, 12, '#64748b', 'left', '600');
      /* 加热 / 冷却装置 */
      rr(g, box.x + 8, box.y + box.h + 8, box.w - 16, 9, 4);
      g.fillStyle = '#cbd5e1';
      g.fill();
      if (!finished) {
        if (dir > 0) {
          var fx = [0.3, 0.5, 0.7];
          for (var fi = 0; fi < fx.length; fi++) flame(g, box.x + box.w * fx[fi], box.y + box.h + 44, 28 + fi * 4, time, 1);
        } else {
          for (var si = 0; si < 3; si++) snow(g, box.x + box.w * (0.28 + si * 0.22), box.y + box.h + 30 + si * 4, 8, '#60a5fa', 0.9);
        }
      }

      /* 温度—时间图像 */
      var plotL = Math.max(box.x + box.w + 34, w * 0.52);
      var plotR = w - 14, plotT = 100, plotB = 286;
      var YMIN = -28, YMAX = 36;
      function px(tt) { return plotL + (tt / XMAX) * (plotR - plotL); }
      function py(Tv) { return plotB - ((Tv - YMIN) / (YMAX - YMIN)) * (plotB - plotT); }
      label(g, '温度—时间图像', plotL, 80, 13, '#475569', 'left', '700');
      var yTicks = [-20, 0, 20];
      for (var yt = 0; yt < yTicks.length; yt++) {
        var yy = py(yTicks[yt]);
        g.beginPath();
        g.moveTo(plotL, yy);
        g.lineTo(plotR, yy);
        g.strokeStyle = 'rgba(148,163,184,0.28)';
        g.lineWidth = 1;
        g.stroke();
        label(g, String(yTicks[yt]), plotL - 7, yy, 12, '#64748b', 'right', '600');
      }
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(plotL, plotT - 4);
      g.lineTo(plotL, plotB);
      g.lineTo(plotR, plotB);
      g.stroke();
      var xTicks = [0, 6, 12, 18];
      for (var xt = 0; xt < xTicks.length; xt++) {
        var xx = px(xTicks[xt]);
        g.beginPath();
        g.moveTo(xx, plotB);
        g.lineTo(xx, plotB + 4);
        g.stroke();
        label(g, String(xTicks[xt]), xx, plotB + 15, 12, '#64748b', 'center', '600');
      }
      label(g, '时间/s', plotR, plotB + 32, 12, '#64748b', 'right', '600');
      if (crystal) {
        g.save();
        g.setLineDash([6, 5]);
        g.strokeStyle = 'rgba(100,116,139,0.75)';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(plotL, py(0));
        g.lineTo(plotR, py(0));
        g.stroke();
        g.restore();
        label(g, '熔点 0 ℃', plotR - 2, py(0) - 11, 12, '#b45309', 'right', '700');
      } else {
        g.fillStyle = 'rgba(251,146,60,0.12)';
        g.fillRect(plotL, py(25), plotR - plotL, py(5) - py(25));
        label(g, '没有固定熔点', plotL + 4, py(25) - 8, 12, '#b45309', 'left', '700');
      }
      /* 曲线：按吸热 / 放热分段着色 */
      var segs = [], cur = null, prev = null;
      for (var k = 0; k < samples.length; k++) {
        var s = samples[k];
        if (!cur || cur.heat !== s.heat) {
          cur = { heat: s.heat, pts: [] };
          if (prev) cur.pts.push(prev);
          segs.push(cur);
        }
        cur.pts.push(s);
        prev = s;
      }
      g.lineJoin = 'round';
      g.lineCap = 'round';
      for (var sg = 0; sg < segs.length; sg++) {
        var seg = segs[sg];
        if (seg.pts.length < 2) continue;
        g.beginPath();
        g.moveTo(px(seg.pts[0].t), py(seg.pts[0].T));
        for (var qi = 1; qi < seg.pts.length; qi++) g.lineTo(px(seg.pts[qi].t), py(seg.pts[qi].T));
        g.strokeStyle = seg.heat ? '#f97316' : '#3b82f6';
        g.lineWidth = 3;
        g.stroke();
      }
      /* 当前点 */
      var cx = px(t), cy = py(T);
      var pulse = 0.5 + 0.5 * Math.sin(time * 5);
      circle(g, cx, cy, 8 + pulse * 3, 'rgba(249,115,22,0)', 'rgba(249,115,22,' + (0.25 + 0.2 * (1 - pulse)) + ')', 2);
      circle(g, cx, cy, 5.5, '#ffffff', heating ? '#f97316' : '#3b82f6', 3);
    }

    reset();
    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, nowT); }, 340);

    function setMode(isCrystal) {
      crystal = isCrystal;
      crystalBtn.className = 'btn btn-sm ' + (crystal ? 'btn-primary' : 'btn-soft');
      amorBtn.className = 'btn btn-sm ' + (crystal ? 'btn-soft' : 'btn-primary');
      reset();
    }
    crystalBtn.addEventListener('click', function () { setMode(true); });
    amorBtn.addEventListener('click', function () { setMode(false); });
    pauseBtn.addEventListener('click', function () {
      if (finished) return;
      running = !running;
      pauseBtn.textContent = running ? '暂停' : '继续';
    });
    resetBtn.addEventListener('click', function () { reset(); });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (running) {
        nowT += dt;
        var hsp = 0.75 + H.clamp((T + 20) / 50, 0, 1) * 0.7;
        for (var pi2 = 0; pi2 < N; pi2++) {
          var q2 = parts[pi2];
          q2.lx += q2.ux * q2.sp * hsp * dt;
          q2.ly += q2.uy * q2.sp * hsp * dt;
          if (q2.lx < 0.05) { q2.lx = 0.05; q2.ux = -q2.ux; }
          if (q2.lx > 0.95) { q2.lx = 0.95; q2.ux = -q2.ux; }
          if (q2.ly < 0.05) { q2.ly = 0.05; q2.uy = -q2.uy; }
          if (q2.ly > 0.95) { q2.ly = 0.95; q2.uy = -q2.uy; }
        }
        simulate(dt);
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    setMode(true);
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };
  /* ============================================================
     3. vapor：汽化和液化（沸腾、蒸发、液化）
     ============================================================ */
  DEMOS.vapor = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='vapor-canvas' class='demo-canvas' aria-label='水加热时气泡、温度和锅盖水珠的变化演示'></canvas>" +
        "<div class='demo-controls'>" +
          H.range('vapor-heat', '加热强度', 0, 100, 5, 80, '%') +
          "<div class='btn-row' style='flex: 1 1 100%; flex-wrap: wrap;'>" +
            "<button class='btn btn-soft btn-sm' id='vapor-low'>小火</button>" +
            "<button class='btn btn-soft btn-sm' id='vapor-high'>大火</button>" +
            "<button class='btn btn-soft btn-sm' id='vapor-off'>停止加热</button>" +
            "<button class='btn btn-soft btn-sm' id='vapor-replay'>重播</button>" +
            "<button class='btn btn-soft btn-sm' id='vapor-cover'>盖上锅盖</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>水温</div><div class='readout-value' id='vapor-temp'>20.0 ℃</div></div>" +
          "<div class='readout-item'><div class='readout-label'>加热状态</div><div class='readout-value' id='vapor-state' style='font-size:14px'>没有加热</div></div>" +
          "<div class='readout-item'><div class='readout-label'>气泡的变化</div><div class='readout-value' id='vapor-bubble' style='font-size:14px'>还没有气泡</div></div>" +
          "<div class='readout-item'><div class='readout-label'>锅盖内壁</div><div class='readout-value' id='vapor-lid' style='font-size:14px'>没盖锅盖</div></div>" +
        "</div>" +
        "<div class='demo-note' id='vapor-note'></div>" +
      "</div>";
    var canvas = H.$('#vapor-canvas', container);
    var input = H.$('#vapor-heat', container);
    var out = H.$('#vapor-heat-out', container);
    var lowBtn = H.$('#vapor-low', container);
    var highBtn = H.$('#vapor-high', container);
    var offBtn = H.$('#vapor-off', container);
    var replayBtn = H.$('#vapor-replay', container);
    var coverBtn = H.$('#vapor-cover', container);
    var tempEl = H.$('#vapor-temp', container);
    var stateEl = H.$('#vapor-state', container);
    var bubbleEl = H.$('#vapor-bubble', container);
    var lidEl = H.$('#vapor-lid', container);
    var noteEl = H.$('#vapor-note', container);

    var WATER_TOP = 140, WATER_BOTTOM = 272;
    var heat = 80, T = 20, covered = false, time = 0;
    var samples = [{ t: 0, T: 20 }];
    var bubbles = [], vapors = [], drops = [];
    var bubbleAcc = 0, vaporAcc = 0;
    var raf = 0, last = 0;

    noteEl.innerHTML = "沸腾前，气泡在上升过程中<strong>变小</strong>；沸腾时，气泡在上升过程中<strong>变大</strong>，到水面破裂。水沸腾时继续吸热，温度保持 100 ℃ 不变。水蒸气遇冷会<strong>液化</strong>成小水珠。";

    function updateUI() {
      var boil = heat > 0 && T >= 99.9;
      out.textContent = heat + '%';
      tempEl.textContent = T.toFixed(1) + ' ℃';
      if (heat <= 0) stateEl.textContent = T > 20.5 ? '冷却中' : '没有加热';
      else stateEl.textContent = boil ? '沸腾中' : '加热中';
      bubbleEl.textContent = boil ? '沸腾时 · 变大' : (T > 62 ? '沸腾前 · 变小' : (heat > 0 ? '水还没热' : '没有气泡'));
      lidEl.textContent = covered ? '盖着 · 有小水珠' : '没盖锅盖';
    }

    function reset() {
      heat = 80; T = 20; covered = false; time = 0;
      samples = [{ t: 0, T: 20 }];
      bubbles = []; vapors = []; drops = [];
      bubbleAcc = 0; vaporAcc = 0;
      input.value = heat;
      coverBtn.textContent = '盖上锅盖';
      coverBtn.className = 'btn btn-soft btn-sm';
      updateUI();
    }

    function spawnBubble(boil) {
      if (bubbles.length > 80) return;
      if (boil) {
        bubbles.push({ xf: 0.08 + Math.random() * 0.84, y: WATER_BOTTOM - 4 - Math.random() * 8, r: 2.4 + Math.random() * 2.2, vy: 62 + Math.random() * 42, grow: 9 + Math.random() * 5, boil: true, wob: Math.random() * 6.28 });
      } else {
        bubbles.push({ xf: 0.1 + Math.random() * 0.8, y: WATER_BOTTOM - 8 - Math.random() * 10, r: 1.6 + Math.random() * 1.5, vy: 22 + Math.random() * 14, grow: -(2.4 + Math.random() * 1.8), boil: false, wob: Math.random() * 6.28 });
      }
    }
    function spawnVapor(amount) {
      for (var k = 0; k < amount; k++) {
        if (vapors.length > 46) return;
        vapors.push({
          xf: 0.1 + Math.random() * 0.8, y: WATER_TOP - 2,
          r: 2.5 + Math.random() * 2.5, vy: -(22 + Math.random() * 18),
          drift: (Math.random() - 0.5) * 0.12, life: 0,
          max: covered ? 1.4 : 1.1 + Math.random() * 0.7
        });
      }
    }
    function addDrop(xf) {
      if (drops.length >= 26) return;
      drops.push({ xf: xf, r: 1.2, y: 105, vy: 0, falling: false, hold: 0 });
    }

    function simulate(dt) {
      time += dt;
      /* 温度变化 */
      if (heat > 0) {
        if (T < 100) T = Math.min(100, T + (heat / 100) * 18 * dt);
      } else if (T > 20) {
        T = Math.max(20, T - 2.2 * dt);
      }
      var boil = heat > 0 && T >= 99.9;
      /* 气泡 */
      var bRate = boil ? 20 : (T > 62 ? (T - 62) / 38 * 5 : 0);
      bubbleAcc += dt * bRate;
      while (bubbleAcc >= 1) { bubbleAcc -= 1; spawnBubble(boil); }
      for (var b = bubbles.length - 1; b >= 0; b--) {
        var bb = bubbles[b];
        bb.y += bb.vy * dt;
        if (bb.boil) { bb.r = Math.min(11, bb.r + bb.grow * dt); }
        else { bb.r += bb.grow * dt; }
        if (bb.y - bb.r <= WATER_TOP + 1) {
          if (bb.boil) { spawnVapor(2); }
          bubbles.splice(b, 1);
        } else if (bb.r < 0.7) {
          bubbles.splice(b, 1);
        }
      }
      /* 水蒸气（蒸发一直有，沸腾时更多） */
      var vRate = boil ? 12 : (T > 70 ? 2.6 : 0.7);
      vaporAcc += dt * vRate;
      while (vaporAcc >= 1) { vaporAcc -= 1; spawnVapor(1); }
      for (var v = vapors.length - 1; v >= 0; v--) {
        var vp = vapors[v];
        vp.y += vp.vy * dt;
        vp.life += dt;
        vp.r += 6.5 * dt;
        vp.xf += vp.drift * dt;
        if (covered) {
          if (vp.xf < 0.08) vp.xf = 0.08;
          if (vp.xf > 0.92) vp.xf = 0.92;
          if (vp.y - vp.r <= 106) {
            addDrop(vp.xf);
            vapors.splice(v, 1);
          } else if (vp.life > vp.max) {
            vapors.splice(v, 1);
          }
        } else if (vp.life > vp.max || vp.y < 46) {
          vapors.splice(v, 1);
        }
      }
      /* 锅盖上的小水珠：先长大，再落下 */
      for (var d = drops.length - 1; d >= 0; d--) {
        var dr = drops[d];
        if (!dr.falling) {
          dr.r += 2.8 * dt;
          dr.hold += dt;
          if (dr.r >= 3.4 && dr.hold > 0.35) { dr.falling = true; dr.vy = 30; dr.r = 3.4; }
        } else {
          dr.vy += 240 * dt;
          dr.y += dr.vy * dt;
          if (dr.y > WATER_TOP + 3) { drops.splice(d, 1); }
        }
      }
      if (samples.length === 0 || time - samples[samples.length - 1].t > 0.03) {
        samples.push({ t: time, T: T });
      }
      while (samples.length > 2 && samples[0].t < Math.max(0, time - 22)) samples.shift();
      updateUI();
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f1f7fd';
      g.fillRect(0, 0, w, h);
      var boil = heat > 0 && T >= 99.9;
      var status, sColor;
      if (heat <= 0) {
        if (T > 20.5) { status = '停止加热 · 水温下降中'; sColor = '#1d4ed8'; }
        else { status = '没有加热 · 水在慢慢蒸发'; sColor = '#475569'; }
      } else if (boil) { status = '正在加热 · 沸腾时气泡变大'; sColor = '#c2410c'; }
      else { status = '正在加热 · 沸腾前气泡变小'; sColor = '#b45309'; }
      label(g, status, 16, 26, 15, sColor, 'left', '700');
      label(g, covered ? '锅盖：已盖' : '锅盖：打开', w - 14, 26, 12, '#475569', 'right', '700');

      var x0 = 26, x1 = Math.max(112, Math.min(w * 0.43, 190));
      var bw = x1 - x0;
      /* 火焰 */
      if (heat > 0) {
        var fh = 14 + (heat / 100) * 22;
        for (var fi = 0; fi < 3; fi++) {
          flame(g, x0 + bw * (0.28 + fi * 0.22), 328, fh + (fi === 1 ? 5 : 0), now, 1);
        }
      }
      /* 加热底座 */
      rr(g, x0 - 4, 284, bw + 8, 10, 5);
      g.fillStyle = '#cbd5e1';
      g.fill();
      /* 烧杯后壁 */
      rr(g, x0, 96, bw, 182, 16);
      g.fillStyle = 'rgba(255,255,255,0.72)';
      g.fill();
      /* 水 */
      var grd = g.createLinearGradient(0, WATER_TOP, 0, WATER_BOTTOM);
      grd.addColorStop(0, 'rgba(125,211,252,0.88)');
      grd.addColorStop(1, 'rgba(56,189,248,0.92)');
      rr(g, x0 + 5, WATER_TOP, bw - 10, WATER_BOTTOM - WATER_TOP, 12);
      g.fillStyle = grd;
      g.fill();
      /* 水面波纹 */
      g.beginPath();
      for (var wx = 0; wx <= 40; wx++) {
        var xx = x0 + 8 + (bw - 16) * (wx / 40);
        var yy = WATER_TOP + Math.sin(wx * 0.7 + now * 3.2) * 1.3;
        if (wx === 0) g.moveTo(xx, yy); else g.lineTo(xx, yy);
      }
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 2;
      g.stroke();
      /* 气泡 */
      for (var b = 0; b < bubbles.length; b++) {
        var bb = bubbles[b];
        var bx2 = x0 + 8 + bb.xf * (bw - 16) + Math.sin(now * 6 + bb.wob) * 1.2;
        g.save();
        g.globalAlpha = 0.9;
        circle(g, bx2, bb.y, bb.r, 'rgba(255,255,255,0.72)', 'rgba(255,255,255,0.95)', 1.2);
        circle(g, bx2 - bb.r * 0.3, bb.y - bb.r * 0.3, Math.max(0.6, bb.r * 0.25), 'rgba(255,255,255,0.9)');
        g.restore();
      }
      /* 烧杯前壁 */
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2.2;
      rr(g, x0, 96, bw, 182, 16);
      g.stroke();
      g.beginPath();
      g.moveTo(x0 - 4, 96);
      g.lineTo(x0 + bw + 4, 96);
      g.strokeStyle = '#64748b';
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.stroke();
      /* 刻度线 */
      for (var tk = 0; tk < 3; tk++) {
        var ty = 176 + tk * 32;
        g.beginPath();
        g.moveTo(x0 + 9, ty);
        g.lineTo(x0 + 19, ty);
        g.strokeStyle = 'rgba(255,255,255,0.75)';
        g.lineWidth = 1.6;
        g.stroke();
      }
      /* 水蒸气 */
      for (var v = 0; v < vapors.length; v++) {
        var vp = vapors[v];
        var vx = x0 + 8 + vp.xf * (bw - 16);
        var fade = 1 - vp.life / vp.max;
        g.save();
        g.globalAlpha = Math.max(0, Math.min(1, 0.9 * fade + 0.1));
        circle(g, vx, vp.y, vp.r, 'rgba(255,255,255,0.92)', 'rgba(148,163,184,0.4)', 1);
        g.restore();
      }
      /* 锅盖与小水珠 */
      if (covered) {
        rr(g, x0 - 8, 88, bw + 16, 13, 7);
        g.fillStyle = 'rgba(226,232,240,0.95)';
        g.fill();
        g.strokeStyle = '#94a3b8';
        g.lineWidth = 2;
        g.stroke();
        rr(g, x0 + bw / 2 - 17, 80, 34, 8, 4);
        g.fillStyle = '#cbd5e1';
        g.fill();
        g.strokeStyle = '#94a3b8';
        g.lineWidth = 1.5;
        g.stroke();
        for (var d = 0; d < drops.length; d++) {
          var dr = drops[d];
          var dx = x0 + 8 + dr.xf * (bw - 16);
          circle(g, dx, dr.y, dr.r, 'rgba(186,230,253,0.95)', '#38bdf8', 1.2);
          circle(g, dx - dr.r * 0.3, dr.y - dr.r * 0.3, Math.max(0.5, dr.r * 0.28), 'rgba(255,255,255,0.95)');
        }
        label(g, '水蒸气遇冷 → 小水珠（液化）', x0 + bw / 2, 66, 12, '#0369a1', 'center', '700');
      }

      /* 温度—时间图像 */
      var plotL = Math.max(x1 + 30, w * 0.52);
      var plotR = w - 14, plotT = 96, plotB = 282;
      var YMIN = 10, YMAX = 110;
      var winEnd = Math.max(20, time), winStart = winEnd - 20;
      function px(tt) { return plotL + ((tt - winStart) / 20) * (plotR - plotL); }
      function py(Tv) { return plotB - ((Tv - YMIN) / (YMAX - YMIN)) * (plotB - plotT); }
      label(g, '水温—时间图像', plotL, 78, 13, '#475569', 'left', '700');
      var yTicks = [20, 40, 60, 80, 100];
      for (var yt = 0; yt < yTicks.length; yt++) {
        var yy = py(yTicks[yt]);
        g.beginPath();
        g.moveTo(plotL, yy);
        g.lineTo(plotR, yy);
        g.strokeStyle = yTicks[yt] === 100 ? 'rgba(59,130,246,0.5)' : 'rgba(148,163,184,0.25)';
        if (yTicks[yt] === 100) g.setLineDash([6, 5]); else g.setLineDash([]);
        g.lineWidth = 1.2;
        g.stroke();
        g.setLineDash([]);
        label(g, String(yTicks[yt]), plotL - 7, yy, 12, '#64748b', 'right', '600');
      }
      label(g, '沸点 100 ℃', plotR - 2, py(100) - 11, 12, '#1d4ed8', 'right', '700');
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(plotL, plotT - 4);
      g.lineTo(plotL, plotB);
      g.lineTo(plotR, plotB);
      g.stroke();
      for (var gx = 0; gx <= 4; gx++) {
        var gxx = plotL + (plotR - plotL) * (gx / 4);
        g.beginPath();
        g.moveTo(gxx, plotB);
        g.lineTo(gxx, plotB + 4);
        g.stroke();
      }
      label(g, '时间（最近 20 s）', plotR, plotB + 28, 12, '#64748b', 'right', '600');
      var started = false;
      g.beginPath();
      for (var si = 0; si < samples.length; si++) {
        var s = samples[si];
        if (s.t < winStart) continue;
        var sx = px(s.t), sy = py(s.T);
        if (!started) { g.moveTo(sx, sy); started = true; } else g.lineTo(sx, sy);
      }
      if (started) {
        g.strokeStyle = '#0ea5e9';
        g.lineWidth = 3;
        g.lineJoin = 'round';
        g.lineCap = 'round';
        g.stroke();
      }
      var pulse = 0.5 + 0.5 * Math.sin(now * 5);
      circle(g, px(time), py(T), 8 + pulse * 3, 'rgba(14,165,233,0)', 'rgba(14,165,233,' + (0.25 + 0.2 * (1 - pulse)) + ')', 2);
      circle(g, px(time), py(T), 5.5, '#ffffff', '#0ea5e9', 3);
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 340);

    function setHeat(v) {
      heat = H.clamp(v, 0, 100);
      input.value = heat;
      updateUI();
    }
    input.addEventListener('input', function () { setHeat(Number(input.value)); });
    lowBtn.addEventListener('click', function () { setHeat(25); });
    highBtn.addEventListener('click', function () { setHeat(100); });
    offBtn.addEventListener('click', function () { setHeat(0); });
    replayBtn.addEventListener('click', function () { reset(); });
    coverBtn.addEventListener('click', function () {
      covered = !covered;
      coverBtn.textContent = covered ? '打开锅盖' : '盖上锅盖';
      coverBtn.className = 'btn btn-sm ' + (covered ? 'btn-primary' : 'btn-soft');
      if (!covered) drops = [];
      updateUI();
    });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      simulate(dt);
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    updateUI();
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     4. sublime：升华和凝华（碘 / 干冰 / 霜）
     ============================================================ */
  DEMOS.sublime = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='sublime-canvas' class='demo-canvas' aria-label='固态直接变成气态、气态直接变成固态的演示'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='btn-row'>" +
            "<button class='btn btn-primary btn-sm' id='sublime-iodine'>碘</button>" +
            "<button class='btn btn-soft btn-sm' id='sublime-dryice'>干冰</button>" +
            "<button class='btn btn-soft btn-sm' id='sublime-frost'>霜</button>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button class='btn btn-soft btn-sm' id='sublime-auto'>自动演示</button>" +
          "</div>" +
          H.range('sublime-drive', '加热 ⇄ 冷却（向右为加热）', -10, 10, 1, -10, '') +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>现在的状态</div><div class='readout-value' id='sublime-state' style='font-size:15px'>固态</div></div>" +
          "<div class='readout-item'><div class='readout-label'>发生的变化</div><div class='readout-value' id='sublime-change' style='font-size:15px'>保持</div></div>" +
          "<div class='readout-item'><div class='readout-label'>吸热 / 放热</div><div class='readout-value' id='sublime-heat'>—</div></div>" +
          "<div class='readout-item'><div class='readout-label'>有没有液态</div><div class='readout-value' id='sublime-liquid' style='font-size:15px'>不经过液态</div></div>" +
        "</div>" +
        "<div class='demo-note' id='sublime-note'></div>" +
      "</div>";
    var canvas = H.$('#sublime-canvas', container);
    var iodineBtn = H.$('#sublime-iodine', container);
    var dryiceBtn = H.$('#sublime-dryice', container);
    var frostBtn = H.$('#sublime-frost', container);
    var autoBtn = H.$('#sublime-auto', container);
    var input = H.$('#sublime-drive', container);
    var out = H.$('#sublime-drive-out', container);
    var stateEl = H.$('#sublime-state', container);
    var changeEl = H.$('#sublime-change', container);
    var heatEl = H.$('#sublime-heat', container);
    var liquidEl = H.$('#sublime-liquid', container);
    var noteEl = H.$('#sublime-note', container);

    var SUBS = {
      iodine: {
        name: '碘', btn: iodineBtn,
        solidFill: '#7c3aed', solidStroke: '#5b21b6', gasFill: '#a855f7', gasStroke: '#9333ea', haze: '168,85,247',
        solidName: '固态碘', gasName: '碘蒸气',
        note: "碘锤里的固态碘受热，直接变成紫色的碘蒸气，这是<strong>升华</strong>（吸热）；碘蒸气遇冷，又直接变回固态碘，这是<strong>凝华</strong>（放热）。全程没有出现液态碘。"
      },
      dryice: {
        name: '干冰', btn: dryiceBtn,
        solidFill: '#e2e8f0', solidStroke: '#64748b', gasFill: '#93c5fd', gasStroke: '#60a5fa', haze: '147,197,253',
        solidName: '固态二氧化碳', gasName: '二氧化碳气体',
        note: "干冰是固态二氧化碳，吸热后直接变成二氧化碳气体，这是<strong>升华</strong>（吸热）；遇冷时气体又直接变成固态干冰，这是<strong>凝华</strong>（放热）。周围的白雾是空气中的水蒸气遇冷液化成的。"
      },
      frost: {
        name: '霜', btn: frostBtn,
        solidFill: '#dbeafe', solidStroke: '#60a5fa', gasFill: '#bae6fd', gasStroke: '#38bdf8', haze: '186,230,253',
        solidName: '小冰晶', gasName: '水蒸气',
        note: "霜是空气中的水蒸气遇冷，直接变成的小冰晶，这是<strong>凝华</strong>（放热）；给霜加热，冰晶又会直接变成水蒸气，这是<strong>升华</strong>（吸热）。"
      }
    };
    var kind = 'iodine';
    var v = -10, prevV = -10, trend = 0;
    var auto = false, autoDir = 1, hold = 0;
    var time = 0;
    var raf = 0, last = 0;

    var N = 24, COLS = 6, ROWS = 4;
    var parts = [];
    for (var i = 0; i < N; i++) {
      var ang = Math.random() * Math.PI * 2;
      parts.push({
        col: i % COLS, row: Math.floor(i / COLS),
        gx: 0.08 + Math.random() * 0.84, gy: 0.08 + Math.random() * 0.84,
        ux: Math.cos(ang), uy: Math.sin(ang),
        sp: 0.28 + Math.random() * 0.36,
        seed: Math.random() * Math.PI * 2,
        a: 0
      });
    }

    function gasFrac() { return H.clamp((v + 10) / 20, 0, 1); }
    function updateUI() {
      var gf = gasFrac();
      var sub = SUBS[kind];
      var rv = Math.round(v);
      out.textContent = rv === 0 ? '保持不变' : (rv > 0 ? '加热 +' + rv : '冷却 ' + (-rv));
      if (v <= -9.999) stateEl.textContent = sub.solidName + '（固态）';
      else if (v >= 9.999) stateEl.textContent = sub.gasName + '（气态）';
      else stateEl.textContent = '固态 + 气态 同时存在';
      if (trend > 0) { changeEl.textContent = '升华'; heatEl.textContent = '吸热'; }
      else if (trend < 0) { changeEl.textContent = '凝华'; heatEl.textContent = '放热'; }
      else { changeEl.textContent = '保持'; heatEl.textContent = '—'; }
      liquidEl.textContent = '不经过液态';
      noteEl.innerHTML = sub.note;
      for (var k in SUBS) {
        if (Object.prototype.hasOwnProperty.call(SUBS, k)) {
          SUBS[k].btn.className = 'btn btn-sm ' + (k === kind ? 'btn-primary' : 'btn-soft');
        }
      }
      autoBtn.className = 'btn btn-sm ' + (auto ? 'btn-primary' : 'btn-soft');
      autoBtn.textContent = auto ? '暂停演示' : '自动演示';
    }
    function setKind(k) {
      kind = k;
      updateUI();
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var sub = SUBS[kind];
      var gf = gasFrac();
      var status, sColor;
      if (trend > 0) { status = '加热中 · 升华（吸热）'; sColor = '#c2410c'; }
      else if (trend < 0) { status = '冷却中 · 凝华（放热）'; sColor = '#1d4ed8'; }
      else { status = '温度保持不变'; sColor = '#475569'; }
      label(g, status, 16, 26, 15, sColor, 'left', '700');
      label(g, sub.name + ' · ' + (gf <= 0.02 ? '固态' : gf >= 0.99 ? '气态' : '固气共存'), w - 14, 26, 13, '#334155', 'right', '700');
      label(g, '固态 ⇄ 气态 · 全程不经过液态', w / 2, 51, 12, '#b45309', 'center', '700');

      var half = Math.min(150, w * 0.34);
      var box = { x: w / 2 - half, y: 76, w: half * 2, h: 205 };
      var ix = box.x + 16, iy = box.y + 16, iw = box.w - 32, ih = box.h - 32;
      /* 容器里的气体颜色 */
      rr(g, box.x, box.y, box.w, box.h, 24);
      g.fillStyle = '#ffffff';
      g.fill();
      if (gf > 0.01) {
        g.save();
        rr(g, box.x + 3, box.y + 3, box.w - 6, box.h - 6, 21);
        g.clip();
        g.fillStyle = 'rgba(' + sub.haze + ',' + (gf * 0.22).toFixed(3) + ')';
        g.fillRect(box.x, box.y, box.w, box.h);
        g.restore();
      }
      /* 粒子 */
      for (var i = 0; i < N; i++) {
        parts[i].a = H.clamp(gf * N - i, 0, 1);
      }
      var homeX = function (p) { return ix + ((p.col + 0.5) / COLS) * iw; };
      var homeY = kind === 'frost'
        ? function (p) { return iy + 12 + p.row * 12; }
        : function (p) { return iy + ih - 10 - p.row * 13; };
      var jit = 0.6 + 1.4 * H.clamp((v + 10) / 20, 0, 1);
      var pos = [];
      for (var j = 0; j < N; j++) {
        var pj = parts[j];
        var hx = homeX(pj), hy = homeY(pj);
        var sx = hx + Math.sin(now * 3 + pj.seed) * jit;
        var sy = hy + Math.cos(now * 2.7 + pj.seed * 1.6) * jit;
        var gx2 = ix + pj.gx * iw, gy2 = iy + pj.gy * ih;
        pos.push({ x: sx + (gx2 - sx) * pj.a, y: sy + (gy2 - sy) * pj.a, a: pj.a, col: pj.col, row: pj.row });
      }
      /* 固体之间的连线 */
      var idx = function (col, row) { return row * COLS + col; };
      g.lineCap = 'round';
      for (var r = 0; r < ROWS; r++) {
        for (var c = 0; c < COLS; c++) {
          var A = pos[idx(c, r)];
          if (c + 1 < COLS) bond(g, A, pos[idx(c + 1, r)], sub.solidStroke);
          if (r + 1 < ROWS) bond(g, A, pos[idx(c, r + 1)], sub.solidStroke);
        }
      }
      function bond(gg, a, b, color) {
        var ba = 1 - Math.max(a.a, b.a);
        if (ba <= 0.03) return;
        gg.save();
        gg.globalAlpha = ba * 0.55;
        gg.strokeStyle = color;
        gg.lineWidth = 1.6;
        gg.beginPath();
        gg.moveTo(a.x, a.y);
        gg.lineTo(b.x, b.y);
        gg.stroke();
        gg.restore();
      }
      /* 粒子本体：固体实心，气体半透明 */
      for (var q = 0; q < N; q++) {
        var pp = pos[q];
        g.save();
        g.globalAlpha = 1 - pp.a * 0.32;
        circle(g, pp.x, pp.y, 4.2 - pp.a * 0.6, mix(sub.solidFill, sub.gasFill, pp.a), mix(sub.solidStroke, sub.gasStroke, pp.a), 1.4);
        g.restore();
      }
      /* 容器玻璃 */
      rr(g, box.x, box.y, box.w, box.h, 24);
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2.4;
      g.stroke();
      rr(g, box.x + 8, box.y + 8, box.w - 16, box.h - 16, 18);
      g.strokeStyle = 'rgba(203,213,225,0.75)';
      g.lineWidth = 1.2;
      g.stroke();
      label(g, '密封的玻璃容器（粒子放大看）', box.x + box.w / 2, box.y + box.h + 15, 12, '#64748b', 'center', '600');
      /* 加热 / 冷却装置 */
      if (v > 0) {
        var fh = 10 + (v / 10) * 20;
        for (var fi = 0; fi < 3; fi++) flame(g, w / 2 + (fi - 1) * Math.min(46, box.w * 0.2), 340, fh + (fi === 1 ? 6 : 0), now, 1);
      } else if (v < 0) {
        for (var si = 0; si < 3; si++) snow(g, w / 2 + (si - 1) * Math.min(46, box.w * 0.2), 328, 9, '#60a5fa', 0.35 + 0.65 * (-v / 10));
      }
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 348);

    function userSet() {
      v = H.clamp(Number(input.value), -10, 10);
      if (auto) { auto = false; }
      updateUI();
    }
    input.addEventListener('input', userSet);
    function setKindAndReset(k) {
      kind = k;
      updateUI();
    }
    iodineBtn.addEventListener('click', function () { setKindAndReset('iodine'); });
    dryiceBtn.addEventListener('click', function () { setKindAndReset('dryice'); });
    frostBtn.addEventListener('click', function () { setKindAndReset('frost'); });
    autoBtn.addEventListener('click', function () {
      auto = !auto;
      if (auto) { autoDir = v >= 9.5 ? -1 : 1; hold = 0; }
      updateUI();
    });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      prevV = v;
      if (auto) {
        v += autoDir * 2.6 * dt;
        if (v >= 10) { v = 10; hold += dt; if (hold > 0.9) { autoDir = -1; hold = 0; } }
        else if (v <= -10) { v = -10; hold += dt; if (hold > 0.9) { autoDir = 1; hold = 0; } }
        input.value = Math.round(v);
      }
      trend = v > prevV + 1e-6 ? 1 : (v < prevV - 1e-6 ? -1 : 0);
      if (trend !== 0 || auto) updateUI();
      /* 粒子气体漂移 */
      var gspeed = 0.55 + 0.55 * H.clamp((v + 10) / 20, 0, 1);
      for (var pi = 0; pi < N; pi++) {
        var p = parts[pi];
        p.gx += p.ux * p.sp * gspeed * dt;
        p.gy += p.uy * p.sp * gspeed * dt;
        if (p.gx < 0.05) { p.gx = 0.05; p.ux = -p.ux; }
        if (p.gx > 0.95) { p.gx = 0.95; p.ux = -p.ux; }
        if (p.gy < 0.05) { p.gy = 0.05; p.uy = -p.uy; }
        if (p.gy > 0.95) { p.gy = 0.95; p.uy = -p.uy; }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    updateUI();
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };
  /* ============================================================
     5. kitchen：厨房里的物态变化（点击热点）
     ============================================================ */
  DEMOS.kitchen = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='kitchen-canvas' class='demo-canvas' aria-label='厨房里的物态变化场景，点击物品查看'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='btn-row' id='kitchen-spots' style='flex: 1 1 100%; flex-wrap: wrap;'></div>" +
          "<button class='btn btn-soft btn-sm' id='kitchen-auto'>自动巡游</button>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>物态变化</div><div class='readout-value' id='kitchen-change' style='font-size:15px'>汽化（沸腾）</div></div>" +
          "<div class='readout-item'><div class='readout-label'>吸热 / 放热</div><div class='readout-value' id='kitchen-heat'>吸热</div></div>" +
          "<div class='readout-item'><div class='readout-label'>物质的变化</div><div class='readout-value' id='kitchen-sub' style='font-size:13px'>水 → 水蒸气</div></div>" +
          "<div class='readout-item'><div class='readout-label'>在厨房里</div><div class='readout-value' id='kitchen-obj' style='font-size:14px'>锅里的水</div></div>" +
        "</div>" +
        "<div class='demo-note' id='kitchen-note'></div>" +
      "</div>";
    var canvas = H.$('#kitchen-canvas', container);
    var spotsEl = H.$('#kitchen-spots', container);
    var autoBtn = H.$('#kitchen-auto', container);
    var changeEl = H.$('#kitchen-change', container);
    var heatEl = H.$('#kitchen-heat', container);
    var subEl = H.$('#kitchen-sub', container);
    var objEl = H.$('#kitchen-obj', container);
    var noteEl = H.$('#kitchen-note', container);

    var SPOTS = [
      { id: 'pot', name: '汽化', sub: '沸腾', heat: '吸热', color: '#c2410c', btn: '锅 · 汽化', obj: '锅里的水', subChange: '水 → 水蒸气',
        text: '灶上的水吸收热量，温度升到沸点后变成水蒸气，这是汽化中的沸腾。水沸腾时继续吸热，温度保持不变。' },
      { id: 'lid', name: '液化', sub: '水蒸气遇冷', heat: '放热', color: '#0369a1', btn: '锅盖 · 液化', obj: '锅盖内壁', subChange: '水蒸气 → 小水珠',
        text: '锅里冒出的水蒸气碰到较冷的锅盖，放热变成小水珠附在锅盖内壁，这就是液化。' },
      { id: 'dryice', name: '升华', sub: '干冰', heat: '吸热', color: '#6d28d9', btn: '干冰 · 升华', obj: '干冰碗', subChange: '固态二氧化碳 → 二氧化碳气体',
        text: '干冰是固态二氧化碳，吸热后直接变成二氧化碳气体，没有经过液态。碗边冒出的白雾，是空气中的水蒸气遇冷液化成的。' },
      { id: 'freezer', name: '凝华', sub: '冷冻室结霜', heat: '放热', color: '#1d4ed8', btn: '冷冻室 · 凝华', obj: '冷冻室', subChange: '水蒸气 → 小冰晶',
        text: '冷冻室里温度很低，空气中的水蒸气遇冷直接变成小冰晶附在内壁，这就是霜，属于凝华，会放热。' },
      { id: 'pop', name: '熔化', sub: '冰棍化水', heat: '吸热', color: '#be123c', btn: '冰棍 · 熔化', obj: '冰棍', subChange: '冰 → 水',
        text: '冰棍从冷冻室拿出来，吸收周围的热量，由固态变成液态，水顺着木棒滴到盘子里，这就是熔化。' }
    ];
    var selected = 'pot';
    var auto = false, autoTimer = 0;
    var time = 0;
    var raf = 0, last = 0;

    spotsEl.innerHTML = SPOTS.map(function (s) {
      return "<button class='btn btn-sm " + (s.id === selected ? 'btn-primary' : 'btn-soft') + "' data-spot='" + s.id + "'>" + s.btn + '</button>';
    }).join('');
    var spotBtns = H.$$('button[data-spot]', spotsEl);
    var canvasObj = null;

    function byId(id) {
      for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === id) return SPOTS[i];
      return SPOTS[0];
    }
    function geom(w) {
      var potW = H.clamp(w * 0.25, 74, 100);
      var potCx = w * 0.155;
      return {
        potW: potW, potCx: potCx, potX: potCx - potW / 2,
        bowlCx: w * 0.36, popCx: w * 0.54,
        fridgeX: w * 0.68, fridgeW: w * 0.32 - 10,
        counterR: w * 0.64
      };
    }
    function hitSpot(x, y, w) {
      var G = geom(w);
      if (y >= 312 && y <= 352) {
        if (Math.abs(x - G.potCx) < 28) return 'pot';
        if (Math.abs(x - G.bowlCx) < 28) return 'dryice';
        if (Math.abs(x - G.popCx) < 28) return 'pop';
      }
      if (x > G.fridgeX && x < w - 6 && y > 52 && y < 156) return 'freezer';
      if (x > G.popCx - 28 && x < G.popCx + 28 && y > 224 && y < 322) return 'pop';
      if (x > G.bowlCx - 28 && x < G.bowlCx + 28 && y > 254 && y < 322) return 'dryice';
      if (x > G.potX - 8 && x < G.potX + G.potW + 8) {
        if (y > 214 && y < 310) return 'pot';
        if (y > 154 && y <= 214) return 'lid';
      }
      return null;
    }
    function ringRect(id, w) {
      var G = geom(w);
      if (id === 'pot') return { x: G.potX - 8, y: 214, w: G.potW + 16, h: 96 };
      if (id === 'lid') return { x: G.potX - 8, y: 172, w: G.potW + 16, h: 44 };
      if (id === 'dryice') return { x: G.bowlCx - 29, y: 254, w: 58, h: 64 };
      if (id === 'pop') return { x: G.popCx - 30, y: 224, w: 60, h: 96 };
      return { x: G.fridgeX - 2, y: 52, w: G.fridgeW + 4, h: 104 };
    }
    function updateUI() {
      var s = byId(selected);
      changeEl.textContent = s.name + '（' + s.sub + '）';
      heatEl.textContent = s.heat;
      subEl.textContent = s.subChange;
      objEl.textContent = s.obj;
      noteEl.innerHTML = '<strong>' + s.obj + ' · ' + s.name + '（' + s.heat + '）</strong>　' + s.text;
      for (var i = 0; i < spotBtns.length; i++) {
        var b = spotBtns[i];
        b.className = 'btn btn-sm ' + (b.getAttribute('data-spot') === selected ? 'btn-primary' : 'btn-soft');
      }
      autoBtn.textContent = auto ? '暂停巡游' : '自动巡游';
      autoBtn.className = 'btn btn-sm ' + (auto ? 'btn-primary' : 'btn-soft');
    }
    function selectSpot(id, keepAuto) {
      if (!id) return;
      selected = id;
      if (!keepAuto) auto = false;
      autoTimer = 0;
      updateUI();
    }

    function pill(g, text, x, y) {
      g.font = '700 12px ' + FONT;
      var tw = g.measureText(text).width;
      var pw = tw + 14, ph = 20;
      rr(g, x - pw / 2, y - ph / 2, pw, ph, 10);
      g.fillStyle = 'rgba(255,255,255,0.94)';
      g.fill();
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 1;
      g.stroke();
      label(g, text, x, y + 0.5, 12, '#334155', 'center', '700');
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      var G = geom(w);
      var s = byId(selected);
      /* 墙面、台面、地面 */
      g.fillStyle = '#fffaf3';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#f5eee2';
      g.fillRect(0, 304, G.counterR, 8);
      g.fillStyle = '#f7f0e5';
      g.fillRect(0, 312, G.counterR, 44);
      g.strokeStyle = '#e5d8c5';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(G.counterR / 2, 314);
      g.lineTo(G.counterR / 2, 352);
      g.stroke();
      g.fillStyle = '#ebe8e4';
      g.fillRect(0, 356, w, h - 356);

      /* 冰箱 */
      var fx = G.fridgeX, fw = G.fridgeW;
      rr(g, fx, 56, fw, 300, 16);
      g.fillStyle = '#e8eef5';
      g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2;
      g.stroke();
      rr(g, fx + 3, 59, fw - 6, 90, 13);
      g.fillStyle = '#dbeafe';
      g.fill();
      g.strokeStyle = '#93c5fd';
      g.lineWidth = 1.5;
      g.stroke();
      /* 冷冻室的小窗 */
      var wx0 = fx + 14, wy0 = 88, ww = fw - 28, wh = 50;
      rr(g, wx0, wy0, ww, wh, 8);
      g.fillStyle = '#f0f9ff';
      g.fill();
      g.strokeStyle = '#bae6fd';
      g.lineWidth = 1.5;
      g.stroke();
      var sparkle = selected === 'freezer' ? 1 : 0.55;
      for (var k = 0; k < 4; k++) {
        var sx = wx0 + ww * (0.22 + 0.19 * k);
        var sy = wy0 + wh * (k % 2 ? 0.36 : 0.64);
        snow(g, sx, sy, 4.8 + (k % 2), '#60a5fa', (0.4 + 0.45 * (0.5 + 0.5 * Math.sin(now * 2.6 + k * 1.8))) * sparkle + 0.15);
      }
      for (var k2 = 0; k2 < 7; k2++) {
        circle(g, wx0 + 7 + (k2 * 13) % (ww - 12), wy0 + 8 + (k2 * 17) % (wh - 14), 1.3, 'rgba(147,197,253,' + (0.5 + 0.4 * Math.sin(now * 2 + k2)) + ')');
      }
      rr(g, fx + fw - 14, 63, 5, 24, 2.5);
      g.fillStyle = '#94a3b8';
      g.fill();
      g.beginPath();
      g.moveTo(fx + 8, 156);
      g.lineTo(fx + fw - 8, 156);
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.5;
      g.stroke();
      rr(g, fx + fw - 14, 166, 5, 42, 2.5);
      g.fillStyle = '#94a3b8';
      g.fill();
      label(g, '冰箱', fx + fw / 2, 336, 12, '#94a3b8', 'center', '700');

      /* 灶台与锅 */
      var pxL = G.potX, pxR = G.potX + G.potW, pcx = G.potCx;
      rr(g, pxL - 8, 290, G.potW + 16, 15, 4);
      g.fillStyle = '#475569';
      g.fill();
      rr(g, pxL + 4, 291, G.potW - 8, 4, 2);
      g.fillStyle = 'rgba(251,146,60,0.55)';
      g.fill();
      flame(g, pxL - 2, 303, 26, now, 1);
      flame(g, pxR + 2, 303, 26, now + 0.5, 1);
      /* 锅身（玻璃锅，能看到水和气泡） */
      rr(g, pxL, 212, G.potW, 78, 12);
      g.fillStyle = 'rgba(226,232,240,0.82)';
      g.fill();
      var wg = g.createLinearGradient(0, 232, 0, 284);
      wg.addColorStop(0, 'rgba(125,211,252,0.92)');
      wg.addColorStop(1, 'rgba(56,189,248,0.95)');
      rr(g, pxL + 7, 234, G.potW - 14, 50, 9);
      g.fillStyle = wg;
      g.fill();
      /* 水里的气泡 */
      for (var bi = 0; bi < 5; bi++) {
        var bx = pxL + 14 + (bi / 4) * (G.potW - 28) + Math.sin(now * 2 + bi * 1.7) * 2;
        var by = 282 - ((now * 44 + bi * 17) % 44);
        circle(g, bx, by, 1.8 + (bi % 2) * 1.1, 'rgba(255,255,255,0.8)', 'rgba(255,255,255,0.95)', 1);
      }
      /* 锅盖内壁的小水珠 */
      var lidSel = selected === 'lid';
      var pulseL = 0.5 + 0.5 * Math.sin(now * 3.2);
      for (var di = 0; di < 5; di++) {
        var dx = pxL + 12 + (di / 4) * (G.potW - 24);
        var dr = (lidSel ? 2.6 : 1.8) + (lidSel ? 1.1 : 0.6) * Math.sin(now * 3 + di * 1.4);
        circle(g, dx, 222 + (di % 2) * 5, dr + (lidSel ? 0.5 * pulseL : 0), 'rgba(125,211,252,0.95)', '#38bdf8', 1);
      }
      if (lidSel) {
        for (var fd = 0; fd < 2; fd++) {
          var fp = (now * 0.8 + fd * 0.5) % 1;
          circle(g, pxL + 20 + fd * (G.potW - 40), 224 + fp * 12, 2.2, '#7dd3fc', '#0284c7', 1);
        }
      }
      /* 锅体外轮廓、锅沿、锅盖 */
      rr(g, pxL, 212, G.potW, 78, 12);
      g.strokeStyle = '#64748b';
      g.lineWidth = 2.2;
      g.stroke();
      rr(g, pxL - 3, 208, G.potW + 6, 9, 4.5);
      g.fillStyle = '#cbd5e1';
      g.fill();
      g.strokeStyle = '#64748b';
      g.lineWidth = 1.5;
      g.stroke();
      rr(g, pxL - 5, 186, G.potW + 10, 20, 10);
      g.fillStyle = 'rgba(226,232,240,0.9)';
      g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2;
      g.stroke();
      rr(g, pcx - 16, 178, 32, 9, 4.5);
      g.fillStyle = '#cbd5e1';
      g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.5;
      g.stroke();
      /* 从锅盖缝隙冒出的水蒸气 */
      for (var si = 0; si < 6; si++) {
        var tt = (now * 28 + si * 24) % 122;
        var stx = pxL + G.potW - 6 + Math.sin(now * 2 + si) * 3 + tt * 0.1;
        var sty = 184 - tt;
        var sa = 1 - tt / 122;
        g.save();
        g.globalAlpha = sa * 0.8;
        circle(g, stx, sty, 3.5 + tt * 0.055, 'rgba(255,255,255,0.92)', 'rgba(148,163,184,0.4)', 1);
        g.restore();
      }

      /* 干冰碗和白雾 */
      var bcx = G.bowlCx;
      g.beginPath();
      g.moveTo(bcx - 28, 284);
      g.quadraticCurveTo(bcx - 26, 303, bcx, 303);
      g.quadraticCurveTo(bcx + 26, 303, bcx + 28, 284);
      g.closePath();
      g.fillStyle = '#e2e8f0';
      g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2;
      g.stroke();
      circle(g, bcx - 10, 285, 5.2, '#f8fafc', '#cbd5e1', 1.4);
      circle(g, bcx + 2, 283, 6.2, '#f8fafc', '#cbd5e1', 1.4);
      circle(g, bcx + 14, 286, 4.4, '#f8fafc', '#cbd5e1', 1.4);
      var mistBoost = selected === 'dryice' ? 1 : 0.72;
      for (var mi = 0; mi < 14; mi++) {
        var ph = (now * 0.26 + mi * 0.143) % 1;
        var mx = bcx + Math.sin(mi * 2.1 + now * 0.8) * (8 + ph * 32) + (mi % 2 ? 1 : -1) * ph * 12;
        var my = 286 + ph * 52;
        g.save();
        g.globalAlpha = Math.sin(Math.PI * Math.min(1, ph * 1.1)) * 0.62 * mistBoost;
        circle(g, mx, my, 5 + ph * 8, 'rgba(255,255,255,0.95)', 'rgba(148,163,184,0.35)', 1);
        g.restore();
      }

      /* 冰棍和盘子 */
      var pcx2 = G.popCx;
      g.beginPath();
      g.ellipse(pcx2, 300, 25, 5, 0, 0, Math.PI * 2);
      g.fillStyle = '#f8fafc';
      g.fill();
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.5;
      g.stroke();
      rr(g, pcx2 - 2.5, 276, 5, 25, 2.5);
      g.fillStyle = '#d9b98b';
      g.fill();
      var pg = g.createLinearGradient(0, 232, 0, 282);
      pg.addColorStop(0, '#fb7185');
      pg.addColorStop(1, '#fb923c');
      rr(g, pcx2 - 10, 232, 20, 48, 9);
      g.fillStyle = pg;
      g.fill();
      g.strokeStyle = 'rgba(190,18,60,0.35)';
      g.lineWidth = 1.2;
      g.stroke();
      g.beginPath();
      g.moveTo(pcx2 - 5, 240);
      g.lineTo(pcx2 - 5, 262);
      g.strokeStyle = 'rgba(255,255,255,0.65)';
      g.lineWidth = 2.5;
      g.lineCap = 'round';
      g.stroke();
      for (var dri = 0; dri < 2; dri++) {
        var dp = (now * 0.9 + dri * 0.5) % 1;
        g.save();
        g.globalAlpha = 1 - dp * 0.55;
        circle(g, pcx2 - 6 + dri * 11, 280 + dp * 18, 2.2, '#7dd3fc', '#38bdf8', 1);
        g.restore();
      }
      g.beginPath();
      g.ellipse(pcx2 + 9, 299, 9 + Math.sin(now * 1.4) * 1.4, 2.4, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(125,211,252,0.75)';
      g.fill();

      /* 选中高亮 */
      var R = ringRect(selected, w);
      var pulse = 0.5 + 0.5 * Math.sin(now * 4);
      g.save();
      g.globalAlpha = 0.08;
      g.fillStyle = s.color;
      rr(g, R.x, R.y, R.w, R.h, 14);
      g.fill();
      g.restore();
      g.save();
      g.strokeStyle = s.color;
      g.lineWidth = 2.4;
      g.setLineDash([7, 5]);
      g.lineDashOffset = -now * 22;
      g.globalAlpha = 0.65 + 0.35 * pulse;
      rr(g, R.x, R.y, R.w, R.h, 14);
      g.stroke();
      g.restore();

      /* 物品小标签（画在最上层，方便点按） */
      pill(g, '锅盖', pcx, 164);
      pill(g, '锅', pcx, 334);
      pill(g, '干冰', bcx, 334);
      pill(g, '冰棍', pcx2, 334);
      pill(g, '冷冻室', fx + fw / 2, 73);

      /* 顶部标题与当前热点名称 */
      label(g, '厨房里的物态变化', 14, 22, 13, '#334155', 'left', '800');
      label(g, s.name + ' · ' + s.heat, w - 14, 22, 14, s.color, 'right', '800');
    }

    canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 380);

    function pointerXY(e) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        x: (e.clientX - rect.left) * (canvasObj.width / rect.width),
        y: (e.clientY - rect.top) * (canvasObj.height / rect.height)
      };
    }
    function onClick(e) {
      var pt = pointerXY(e);
      if (!pt) return;
      var id = hitSpot(pt.x, pt.y, canvasObj.width);
      if (id) selectSpot(id, false);
    }
    function onMove(e) {
      var pt = pointerXY(e);
      if (!pt) return;
      canvas.style.cursor = hitSpot(pt.x, pt.y, canvasObj.width) ? 'pointer' : 'default';
    }
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('mousemove', onMove);
    for (var bi2 = 0; bi2 < spotBtns.length; bi2++) {
      (function (btn) {
        btn.addEventListener('click', function () { selectSpot(btn.getAttribute('data-spot'), false); });
      })(spotBtns[bi2]);
    }
    autoBtn.addEventListener('click', function () {
      auto = !auto;
      autoTimer = 0;
      updateUI();
    });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      if (auto) {
        autoTimer += dt;
        if (autoTimer >= 4.6) {
          autoTimer = 0;
          var idx = 0;
          for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === selected) idx = i;
          selected = SPOTS[(idx + 1) % SPOTS.length].id;
          updateUI();
        }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    updateUI();
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('mousemove', onMove);
      canvasObj.destroy();
    };
  };
})();
