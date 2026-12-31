/* 第 4 章知识点动画（光现象） */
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
  function arrowHead(g, x, y, ang, color, size) {
    size = size || 9;
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.beginPath();
    g.moveTo(size, 0);
    g.lineTo(-size * 0.72, size * 0.62);
    g.lineTo(-size * 0.72, -size * 0.62);
    g.closePath();
    g.fillStyle = color;
    g.fill();
    g.restore();
  }
  /* 一条会“跑光”的光线：底色 + 移动的亮虚线 */
  function ray(g, x1, y1, x2, y2, color, width, phase, alpha, plain) {
    g.save();
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    if (!plain) {
      g.globalAlpha = 1;
      g.setLineDash([3, 13]);
      g.lineDashOffset = -phase;
      g.strokeStyle = '#fff7ed';
      g.lineWidth = Math.max(1.3, width * 0.65);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    }
    g.restore();
  }
  function setTxt(el, str) {
    if (el && el.textContent !== str) el.textContent = str;
  }
  /* 蜡烛图形：底座在 (x, baseY)，总高约 92（火焰尖端在 baseY-92 的本地坐标），flip=-1 时倒立 */
  function candleFigure(g, x, baseY, scale, flip, alpha, time) {
    g.save();
    g.translate(x, baseY);
    g.scale(scale, scale * (flip || 1));
    g.globalAlpha = alpha == null ? 1 : alpha;
    g.fillStyle = '#e2e8f0';
    rr(g, -15, -5, 30, 5, 2.5);
    g.fill();
    var lg = g.createLinearGradient(-9, 0, 9, 0);
    lg.addColorStop(0, '#fde68a');
    lg.addColorStop(0.5, '#fef9c3');
    lg.addColorStop(1, '#fbbf24');
    rr(g, -9, -58, 18, 53, 5);
    g.fillStyle = lg;
    g.fill();
    g.strokeStyle = '#f59e0b';
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = '#fef3c7';
    g.beginPath();
    g.ellipse(-5, -57, 4, 2.5, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(0, -58);
    g.lineTo(0, -64);
    g.strokeStyle = '#78350f';
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.stroke();
    var sw = Math.sin((time || 0) * 8) * 1.4;
    g.beginPath();
    g.moveTo(0, -62);
    g.bezierCurveTo(-8, -69, -6 + sw, -80, sw, -92);
    g.bezierCurveTo(6 + sw, -80, 8, -69, 0, -62);
    g.closePath();
    g.fillStyle = '#fb923c';
    g.fill();
    g.beginPath();
    g.moveTo(0, -64);
    g.bezierCurveTo(-4, -70, -3 + sw * 0.5, -77, sw * 0.5, -84);
    g.bezierCurveTo(3 + sw * 0.5, -77, 4, -70, 0, -64);
    g.closePath();
    g.fillStyle = '#fde047';
    g.fill();
    g.restore();
  }

  /* ============================================================
     6. lightLine：光的直线传播（影子 / 小孔成像）
     ============================================================ */
  DEMOS.lightLine = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='lightLine-canvas' class='demo-canvas' aria-label='光的直线传播：影子和小孔成像'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='btn-row'>" +
            "<button class='btn btn-primary btn-sm' id='lightLine-shadow'>影子</button>" +
            "<button class='btn btn-soft btn-sm' id='lightLine-pinhole'>小孔成像</button>" +
          "</div>" +
          "<button class='btn btn-soft btn-sm' id='lightLine-reset'>重置位置</button>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label' id='lightLine-l1'></div><div class='readout-value' id='lightLine-v1'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='lightLine-l2'></div><div class='readout-value' id='lightLine-v2'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='lightLine-l3'></div><div class='readout-value' id='lightLine-v3'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='lightLine-l4'></div><div class='readout-value' id='lightLine-v4'></div></div>" +
        "</div>" +
        "<div class='demo-note' id='lightLine-note'></div>" +
      "</div>";
    var canvas = H.$('#lightLine-canvas', container);
    var shadowBtn = H.$('#lightLine-shadow', container);
    var pinholeBtn = H.$('#lightLine-pinhole', container);
    var resetBtn = H.$('#lightLine-reset', container);
    var l1 = H.$('#lightLine-l1', container), v1 = H.$('#lightLine-v1', container);
    var l2 = H.$('#lightLine-l2', container), v2 = H.$('#lightLine-v2', container);
    var l3 = H.$('#lightLine-l3', container), v3 = H.$('#lightLine-v3', container);
    var l4 = H.$('#lightLine-l4', container), v4 = H.$('#lightLine-v4', container);
    var noteEl = H.$('#lightLine-note', container);

    var mode = 'shadow';
    var state = { sfx: 0.15, sfy: 0.35, obsF: 0.55, candleF: 0.55 };
    var drag = null;
    var raf = 0, last = 0, time = 0;

    function defaults() {
      state.sfx = 0.15; state.sfy = 0.35; state.obsF = 0.55; state.candleF = 0.55;
    }
    function layout(w) {
      var screenX = w - 36;
      if (mode === 'shadow') {
        var srcMinX = 24, srcMaxX = Math.max(64, w * 0.30);
        var srcX = srcMinX + state.sfx * (srcMaxX - srcMinX);
        var srcY = 140 + state.sfy * 100;
        var obsMinAbs = 24 + (screenX - 24) / 2.2;
        var obsMaxAbs = screenX - 68;
        var obsMin = srcX + (screenX - srcX) / 2.2;
        var obsXRaw = obsMinAbs + state.obsF * (obsMaxAbs - obsMinAbs);
        if (obsXRaw < obsMin + 4) {
          obsXRaw = Math.min(obsMaxAbs, obsMin + 4);
          state.obsF = (obsXRaw - obsMinAbs) / (obsMaxAbs - obsMinAbs);
        }
        return { screenX: screenX, srcMinX: srcMinX, srcMaxX: srcMaxX, srcX: srcX, srcY: srcY, obsMinAbs: obsMinAbs, obsMaxAbs: obsMaxAbs, obsMin: obsMin, obsX: obsXRaw, obsCY: 190, obsHalf: 30 };
      }
      var pinholeX = w * 0.52, pinholeY = 246, screenX2 = w - 36;
      var d2 = screenX2 - pinholeX;
      var candleMax = pinholeX - d2 / 1.8;
      var candleMin = 22;
      if (candleMax < candleMin + 10) candleMax = candleMin + 10;
      var candleX = candleMin + state.candleF * (candleMax - candleMin);
      return { screenX: screenX2, pinholeX: pinholeX, pinholeY: pinholeY, candleX: candleX, candleMin: candleMin, candleMax: candleMax };
    }
    function setNote() {
      noteEl.innerHTML = mode === 'shadow'
        ? "光在同种均匀介质中沿直线传播。拖一拖光源和障碍物：光源越靠近障碍物，或障碍物离光屏越远，影子就越大。影高 <strong>H = h × (d₁ + d₂) / d₁</strong>。"
        : "小孔成像：光沿直线传播，蜡烛的光穿过小孔，在光屏上形成<strong>倒立的实像</strong>。像高 / 物高 = 像距 v / 物距 u，蜡烛离小孔越近，像越大。";
    }
    function setMode(next) {
      mode = next;
      shadowBtn.className = 'btn btn-sm ' + (mode === 'shadow' ? 'btn-primary' : 'btn-soft');
      pinholeBtn.className = 'btn btn-sm ' + (mode === 'pinhole' ? 'btn-primary' : 'btn-soft');
      setNote();
      canvasObj.redraw();
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var L = layout(w);
      var cm = 0.25;
      if (mode === 'shadow') {
        label(g, '光沿直线传播 · 影子', 16, 24, 15, '#0f172a', 'left', '800');
        label(g, '拖动光源或障碍物', 16, 46, 12, '#64748b', 'left', '600');
        var screenX = L.screenX;
        rr(g, screenX - 5, 34, 17, 306, 5);
        g.fillStyle = '#ffffff';
        g.fill();
        g.strokeStyle = '#cbd5e1';
        g.lineWidth = 1.5;
        g.stroke();
        label(g, '光屏', screenX + 3, 22, 12, '#64748b', 'center', '700');
        var k = (screenX - L.srcX) / (L.obsX - L.srcX);
        var yTop = L.srcY + (L.obsCY - L.obsHalf - L.srcY) * k;
        var yBot = L.srcY + (L.obsCY + L.obsHalf - L.srcY) * k;
        /* 没被挡住的光，照亮光屏的其余地方 */
        if (yTop - 46 > 42) ray(g, L.srcX, L.srcY, screenX, yTop - 46, '#fbbf24', 1.4, now * 50, 0.22, true);
        if (yBot + 46 < 330) ray(g, L.srcX, L.srcY, screenX, yBot + 46, '#fbbf24', 1.4, now * 50, 0.22, true);
        /* 被障碍物挡住的光线（只画到障碍物） */
        for (var b = 1; b <= 4; b++) {
          var ty = L.obsCY - L.obsHalf + b * (L.obsHalf * 2 / 5);
          ray(g, L.srcX, L.srcY, L.obsX, ty, '#fbbf24', 1.6, now * 50, 0.32, true);
        }
        /* 两条边界光线 */
        ray(g, L.srcX, L.srcY, screenX, yTop, '#f59e0b', 2.2, now * 90, 0.95);
        ray(g, L.srcX, L.srcY, screenX, yBot, '#f59e0b', 2.2, now * 90, 0.95);
        /* 光屏上的影子 */
        g.fillStyle = '#334155';
        rr(g, screenX - 2, yTop, 10, Math.max(4, yBot - yTop), 4);
        g.fill();
        label(g, '影子', screenX - 12, (yTop + yBot) / 2, 13, '#1e293b', 'right', '700');
        /* 障碍物 */
        rr(g, L.obsX - 7, L.obsCY - L.obsHalf, 14, L.obsHalf * 2, 5);
        g.fillStyle = '#1e293b';
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)';
        rr(g, L.obsX - 7, L.obsCY - L.obsHalf + 6, 3, L.obsHalf * 2 - 12, 1.5);
        g.fill();
        label(g, '障碍物', L.obsX, L.obsCY - L.obsHalf - 14, 12, '#475569', 'center', '700');
        /* 点光源 */
        var rg = g.createRadialGradient(L.srcX, L.srcY, 2, L.srcX, L.srcY, 34);
        rg.addColorStop(0, 'rgba(253,224,71,0.95)');
        rg.addColorStop(0.45, 'rgba(253,224,71,0.35)');
        rg.addColorStop(1, 'rgba(253,224,71,0)');
        g.fillStyle = rg;
        g.beginPath();
        g.arc(L.srcX, L.srcY, 34, 0, Math.PI * 2);
        g.fill();
        circle(g, L.srcX, L.srcY, 9, '#fbbf24', '#f59e0b', 2);
        circle(g, L.srcX - 2.5, L.srcY - 2.5, 2.5, 'rgba(255,255,255,0.9)');
        label(g, '点光源', L.srcX, L.srcY + 28, 12, '#92400e', 'center', '700');
        if (drag === 'src' || drag === 'obs') {
          g.save();
          g.setLineDash([4, 4]);
          if (drag === 'src') circle(g, L.srcX, L.srcY, 20, null, '#f59e0b', 1.6);
          else rr(g, L.obsX - 13, L.obsCY - L.obsHalf - 6, 26, L.obsHalf * 2 + 12, 8), g.strokeStyle = '#f59e0b', g.lineWidth = 1.6, g.stroke();
          g.restore();
        }
        var d1 = (L.obsX - L.srcX) * cm, d2 = (screenX - L.obsX) * cm, HH = (yBot - yTop) * cm, ratio = HH / 15;
        setTxt(l1, '光源到障碍物');
        setTxt(v1, d1.toFixed(1) + ' cm');
        setTxt(l2, '障碍物到光屏');
        setTxt(v2, d2.toFixed(1) + ' cm');
        setTxt(l3, '影高 H');
        setTxt(v3, HH.toFixed(1) + ' cm');
        setTxt(l4, 'H / h（h = 15 cm）');
        setTxt(v4, ratio.toFixed(2) + ' 倍');
      } else {
        label(g, '小孔成像 · 光沿直线传播', 16, 24, 15, '#0f172a', 'left', '800');
        label(g, '拖动蜡烛', 16, 46, 12, '#64748b', 'left', '600');
        var scr = L.screenX, px = L.pinholeX, py = L.pinholeY;
        var ratio2 = (scr - px) / (px - L.candleX);
        var yTipImg = py + 46 * ratio2;
        var yBaseImg = py - 46 * ratio2;
        /* 光屏 */
        rr(g, scr - 5, 34, 17, 306, 5);
        g.fillStyle = '#ffffff';
        g.fill();
        g.strokeStyle = '#cbd5e1';
        g.lineWidth = 1.5;
        g.stroke();
        label(g, '光屏', scr + 3, 22, 12, '#64748b', 'center', '700');
        /* 光线：火焰尖、烛身中间、烛底，三条都经过小孔 */
        ray(g, L.candleX, 200, px, py, '#f59e0b', 2, now * 80, 0.92);
        ray(g, px, py, scr, yTipImg, '#f59e0b', 2, now * 80, 0.92);
        ray(g, L.candleX, 292, px, py, '#f59e0b', 2, now * 80, 0.92);
        ray(g, px, py, scr, yBaseImg, '#f59e0b', 2, now * 80, 0.92);
        ray(g, L.candleX, 246, px, py, '#fbbf24', 1.4, now * 80, 0.45, true);
        ray(g, px, py, scr, 246, '#fbbf24', 1.4, now * 80, 0.45, true);
        /* 带小孔的挡板 */
        g.fillStyle = '#475569';
        rr(g, px - 5, 64, 10, py - 4 - 64, 3);
        g.fill();
        rr(g, px - 5, py + 4, 10, 332 - py - 4, 3);
        g.fill();
        label(g, '带小孔的挡板', px, 50, 12, '#475569', 'center', '700');
        circle(g, px, py, 8, null, 'rgba(245,158,11,0.85)', 2);
        circle(g, px, py, 3, '#fde047');
        /* 蜡烛（物）和光屏上的倒立实像 */
        candleFigure(g, L.candleX, 292, 1, 1, 1, now);
        g.save();
        g.translate(scr, 0);
        g.scale(-1, 1);
        candleFigure(g, 0, yBaseImg, ratio2, -1, 0.96, now);
        g.restore();
        label(g, '蜡烛', L.candleX, 320, 12, '#64748b', 'center', '700');
        label(g, '倒立的像', scr, 354, 12, '#64748b', 'center', '700');
        if (drag === 'candle') {
          g.save();
          g.setLineDash([4, 4]);
          rr(g, L.candleX - 22, 184, 44, 120, 10);
          g.strokeStyle = '#f59e0b';
          g.lineWidth = 1.6;
          g.stroke();
          g.restore();
        }
        var u = (px - L.candleX) * cm, v = (scr - px) * cm, imageH = 92 * ratio2 * cm;
        setTxt(l1, '物距 u');
        setTxt(v1, u.toFixed(1) + ' cm');
        setTxt(l2, '像距 v');
        setTxt(v2, v.toFixed(1) + ' cm');
        setTxt(l3, '像高');
        setTxt(v3, imageH.toFixed(1) + ' cm');
        setTxt(l4, '像的特点');
        setTxt(v4, '倒立的实像');
      }
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 360);
    canvas.style.touchAction = 'none';

    function pointer(e) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        x: (e.clientX - rect.left) * (canvasObj.width / rect.width),
        y: (e.clientY - rect.top) * (canvasObj.height / rect.height)
      };
    }
    function onDown(e) {
      var pt = pointer(e);
      if (!pt) return;
      var L = layout(canvasObj.width);
      drag = null;
      if (mode === 'shadow') {
        if (Math.hypot(pt.x - L.srcX, pt.y - L.srcY) < 34) drag = 'src';
        else if (Math.abs(pt.x - L.obsX) < 26 && pt.y > L.obsCY - L.obsHalf - 30 && pt.y < L.obsCY + L.obsHalf + 30) drag = 'obs';
      } else if (pt.x < L.pinholeX - 12 && pt.x > 6 && pt.y > 150 && pt.y < 326) {
        drag = 'candle';
      }
      if (drag) {
        if (e.preventDefault) e.preventDefault();
        canvas.style.cursor = 'grabbing';
      }
    }
    function onMove(e) {
      if (!drag) return;
      var pt = pointer(e);
      if (!pt) return;
      var w = canvasObj.width;
      var L = layout(w);
      if (drag === 'src') {
        state.sfx = H.clamp((pt.x - L.srcMinX) / (L.srcMaxX - L.srcMinX), 0, 1);
        state.sfy = H.clamp((pt.y - 140) / 100, 0, 1);
      } else if (drag === 'obs') {
        var ox = H.clamp(pt.x, L.obsMinAbs, L.obsMaxAbs);
        if (ox < L.obsMin + 4) ox = Math.min(L.obsMaxAbs, L.obsMin + 4);
        state.obsF = (ox - L.obsMinAbs) / (L.obsMaxAbs - L.obsMinAbs);
      } else if (drag === 'candle') {
        state.candleF = H.clamp((pt.x - L.candleMin) / (L.candleMax - L.candleMin), 0, 1);
      }
      if (e.preventDefault) e.preventDefault();
    }
    function onUp() {
      if (drag) { drag = null; canvas.style.cursor = 'default'; }
    }
    function onHover(e) {
      if (drag) return;
      var pt = pointer(e);
      if (!pt) return;
      var L = layout(canvasObj.width);
      var hit = false;
      if (mode === 'shadow') {
        hit = Math.hypot(pt.x - L.srcX, pt.y - L.srcY) < 34 || (Math.abs(pt.x - L.obsX) < 26 && pt.y > L.obsCY - L.obsHalf - 30 && pt.y < L.obsCY + L.obsHalf + 30);
      } else {
        hit = pt.x < L.pinholeX - 12 && pt.x > 6 && pt.y > 150 && pt.y < 326;
      }
      canvas.style.cursor = hit ? 'grab' : 'default';
    }
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('mousemove', onHover);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    shadowBtn.addEventListener('click', function () { setMode('shadow'); });
    pinholeBtn.addEventListener('click', function () { setMode('pinhole'); });
    resetBtn.addEventListener('click', function () { defaults(); canvas.style.cursor = 'default'; });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    setMode('shadow');
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('mousemove', onHover);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     7. reflection：光的反射
     ============================================================ */
  DEMOS.reflection = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='reflection-canvas' class='demo-canvas' aria-label='光的反射：入射角与反射角相等'></canvas>" +
        "<div class='demo-controls'>" +
          H.range('reflection-angle', '入射角 i', 0, 80, 1, 45, '°') +
          "<button class='btn btn-soft btn-sm' id='reflection-reverse'>光路可逆：关</button>" +
        "</div>" +
        H.legend([{ color: '#f59e0b', label: '入射光线' }, { color: '#2563eb', label: '反射光线' }, { color: '#94a3b8', label: '法线' }]) +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>入射角 i</div><div class='readout-value' id='reflection-i'>45°</div></div>" +
          "<div class='readout-item'><div class='readout-label'>反射角 r</div><div class='readout-value' id='reflection-r'>45°</div></div>" +
          "<div class='readout-item'><div class='readout-label'>两个角的关系</div><div class='readout-value' id='reflection-eq'>i = r</div></div>" +
          "<div class='readout-item'><div class='readout-label'>光路方向</div><div class='readout-value' id='reflection-dir' style='font-size:14px'>入射 → 反射</div></div>" +
        "</div>" +
        "<div class='demo-note' id='reflection-note'></div>" +
      "</div>";
    var canvas = H.$('#reflection-canvas', container);
    var input = H.$('#reflection-angle', container);
    var out = H.$('#reflection-angle-out', container);
    var reverseBtn = H.$('#reflection-reverse', container);
    var iEl = H.$('#reflection-i', container);
    var rEl = H.$('#reflection-r', container);
    var eqEl = H.$('#reflection-eq', container);
    var dirEl = H.$('#reflection-dir', container);
    var noteEl = H.$('#reflection-note', container);

    var angle = 45, reverse = false;
    var raf = 0, last = 0, time = 0;

    function updateUI() {
      out.textContent = angle + '°';
      iEl.textContent = angle + '°';
      rEl.textContent = angle + '°';
      eqEl.textContent = angle === 0 ? 'i = r = 0°' : 'i = r';
      dirEl.textContent = reverse ? '反射 → 入射（逆向）' : '入射 → 反射';
      noteEl.innerHTML = reverse
        ? "光路可逆：让光逆着反射光的方向射向镜面，反射后它会沿着原来入射光的方向射出。反射角仍然等于入射角。"
        : "反射光线、入射光线和法线都在同一平面内；反射光线和入射光线分居法线两侧；<strong>反射角等于入射角</strong>。拖动滑块改变入射角，看看两个角怎么变化。";
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var Ox = w / 2, Oy = 272;
      var rad = angle * Math.PI / 180;
      var L = Math.min(200, (w / 2 - 30) / Math.max(0.17, Math.sin(rad)));
      var A = { x: Ox - L * Math.sin(rad), y: Oy - L * Math.cos(rad) };
      var B = { x: Ox + L * Math.sin(rad), y: Oy - L * Math.cos(rad) };
      label(g, angle === 0 ? 'i = 0°　r = 0°' : 'i = ' + angle + '°　r = ' + angle + '°', 16, 24, 15, '#0f172a', 'left', '800');
      label(g, angle === 0 ? '垂直入射，原路返回' : (reverse ? '光路可逆：倒着走' : '反射角 = 入射角'), w - 14, 24, 12, '#64748b', 'right', '600');
      /* 平面镜 */
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(24, Oy);
      g.lineTo(w - 24, Oy);
      g.stroke();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(24, Oy - 4);
      g.lineTo(w - 24, Oy - 4);
      g.stroke();
      g.strokeStyle = 'rgba(148,163,184,0.65)';
      g.lineWidth = 1.5;
      for (var hx = 32; hx < w - 30; hx += 14) {
        g.beginPath();
        g.moveTo(hx, Oy + 8);
        g.lineTo(hx + 8, Oy + 18);
        g.stroke();
      }
      g.restore();
      label(g, '平面镜', 26, Oy + 34, 13, '#475569', 'left', '700');
      /* 法线 */
      g.save();
      g.setLineDash([7, 6]);
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(Ox, 62);
      g.lineTo(Ox, Oy - 8);
      g.stroke();
      g.restore();
      label(g, '法线', Ox + 8, 70, 13, '#64748b', 'left', '700');
      /* 两条光线 */
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = '#f59e0b';
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(A.x, A.y);
      g.lineTo(Ox, Oy);
      g.stroke();
      g.strokeStyle = '#2563eb';
      g.beginPath();
      g.moveTo(Ox, Oy);
      g.lineTo(B.x, B.y);
      g.stroke();
      g.restore();
      /* 箭头：法线方向上的入射 / 反射 */
      var aIn = Math.atan2(Oy - A.y, Ox - A.x);
      var aOut = Math.atan2(B.y - Oy, B.x - Ox);
      if (!reverse) {
        arrowHead(g, A.x + (Ox - A.x) * 0.76, A.y + (Oy - A.y) * 0.76, aIn, '#f59e0b', 9);
        arrowHead(g, Ox + (B.x - Ox) * 0.62, Oy + (B.y - Oy) * 0.62, aOut, '#2563eb', 9);
      } else {
        arrowHead(g, Ox + (A.x - Ox) * 0.62, Oy + (A.y - Oy) * 0.62, Math.atan2(A.y - Oy, A.x - Ox), '#f59e0b', 9);
        arrowHead(g, B.x + (Ox - B.x) * 0.76, B.y + (Oy - B.y) * 0.76, Math.atan2(Oy - B.y, Ox - B.x), '#2563eb', 9);
      }
      /* 角弧与 i / r */
      if (angle >= 3) {
        var ar = Math.min(58, L * 0.42);
        g.save();
        g.lineWidth = 2;
        g.strokeStyle = '#f59e0b';
        g.beginPath();
        g.arc(Ox, Oy, ar, -Math.PI / 2 - rad, -Math.PI / 2, false);
        g.stroke();
        g.strokeStyle = '#2563eb';
        g.beginPath();
        g.arc(Ox, Oy, ar, -Math.PI / 2, -Math.PI / 2 + rad, false);
        g.stroke();
        g.restore();
        var pi = H.polar(Ox, Oy, ar + 17, -90 - angle / 2);
        var pr = H.polar(Ox, Oy, ar + 17, -90 + angle / 2);
        label(g, 'i', pi.x, pi.y, 15, '#b45309', 'center', '800');
        label(g, 'r', pr.x, pr.y, 15, '#1d4ed8', 'center', '800');
      }
      /* 跑动的光脉冲：入射 → 反射；或反方向 */
      var p = (now * 0.5) % 1;
      for (var k = 0; k < 3; k++) {
        var s = (p + k / 3) % 1;
        var pos;
        if (!reverse) {
          if (s < 0.5) { pos = { x: A.x + (Ox - A.x) * (s * 2), y: A.y + (Oy - A.y) * (s * 2) }; }
          else { pos = { x: Ox + (B.x - Ox) * ((s - 0.5) * 2), y: Oy + (B.y - Oy) * ((s - 0.5) * 2) }; }
        } else {
          if (s < 0.5) { pos = { x: B.x + (Ox - B.x) * (s * 2), y: B.y + (Oy - B.y) * (s * 2) }; }
          else { pos = { x: Ox + (A.x - Ox) * ((s - 0.5) * 2), y: Oy + (A.y - Oy) * ((s - 0.5) * 2) }; }
        }
        circle(g, pos.x, pos.y, 9, 'rgba(253,224,71,0.3)');
        circle(g, pos.x, pos.y, 3.6, '#ffffff', s < 0.5 ? '#f59e0b' : '#2563eb', 2);
      }
      var pulse = 0.5 + 0.5 * Math.sin(now * 5);
      circle(g, Ox, Oy, 6 + pulse * 2, 'rgba(255,255,255,0)', 'rgba(245,158,11,' + (0.35 + 0.35 * (1 - pulse)) + ')', 2);
      circle(g, Ox, Oy, 4, '#ffffff', '#f59e0b', 2);
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 340);

    input.addEventListener('input', function () {
      angle = H.clamp(Number(input.value), 0, 80);
      updateUI();
    });
    reverseBtn.addEventListener('click', function () {
      reverse = !reverse;
      reverseBtn.textContent = reverse ? '光路可逆：开' : '光路可逆：关';
      reverseBtn.className = 'btn btn-sm ' + (reverse ? 'btn-primary' : 'btn-soft');
      updateUI();
    });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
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
     8. mirror：平面镜成像
     ============================================================ */
  DEMOS.mirror = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='mirror-canvas' class='demo-canvas' aria-label='平面镜成像：物距等于像距，像与物等大'></canvas>" +
        "<div class='demo-controls'>" +
          H.range('mirror-u', '物体到镜面的距离 u', 10, 60, 1, 35, ' cm') +
          "<div class='btn-row'>" +
            "<button class='btn btn-primary btn-sm' data-mirror-kind='arrow'>箭头</button>" +
            "<button class='btn btn-soft btn-sm' data-mirror-kind='candle'>蜡烛</button>" +
            "<button class='btn btn-soft btn-sm' data-mirror-kind='clock'>钟表</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>物距 u</div><div class='readout-value' id='mirror-obj-dist'>35 cm</div></div>" +
          "<div class='readout-item'><div class='readout-label'>像距 v</div><div class='readout-value' id='mirror-img-dist'>35 cm</div></div>" +
          "<div class='readout-item'><div class='readout-label'>物与像的大小</div><div class='readout-value' id='mirror-size'>等大</div></div>" +
          "<div class='readout-item'><div class='readout-label'>像的性质</div><div class='readout-value' id='mirror-type' style='font-size:14px'>虚像（镜后）</div></div>" +
        "</div>" +
        "<div class='demo-note' id='mirror-note'></div>" +
      "</div>";
    var canvas = H.$('#mirror-canvas', container);
    var input = H.$('#mirror-u', container);
    var out = H.$('#mirror-u-out', container);
    var objEl = H.$('#mirror-obj-dist', container);
    var imgEl = H.$('#mirror-img-dist', container);
    var sizeEl = H.$('#mirror-size', container);
    var typeEl = H.$('#mirror-type', container);
    var noteEl = H.$('#mirror-note', container);
    var kindBtns = H.$$('[data-mirror-kind]', container);

    var u = 35, kind = 'arrow', dragging = false;
    var raf = 0, last = 0, time = 0;
    var NOTES = {
      arrow: "拖动物体（或拖动滑杆）改变物距：像到镜面的距离总等于物到镜面的距离，像与物大小相等，像与物的连线跟镜面垂直，像在镜后，是<strong>虚像</strong>。",
      candle: "蜡烛在镜中的像与蜡烛<strong>大小相等</strong>、到镜面距离相等，像与蜡烛的连线<strong>垂直于镜面</strong>。镜中的像不能用光屏承接，是虚像。",
      clock: "钟表在平面镜中的像<strong>左右颠倒</strong>：3 点整的钟面，在镜中看起来像 9 点整。像与物仍然关于镜面对称、大小相等。"
    };
    function updateUI() {
      out.textContent = u + ' cm';
      objEl.textContent = u + ' cm';
      imgEl.textContent = u + ' cm';
      sizeEl.textContent = '等大';
      typeEl.textContent = '虚像（镜后）';
      noteEl.innerHTML = NOTES[kind];
      for (var i = 0; i < kindBtns.length; i++) {
        var k = kindBtns[i].getAttribute('data-mirror-kind');
        kindBtns[i].className = 'btn btn-sm ' + (k === kind ? 'btn-primary' : 'btn-soft');
      }
    }
    function drawArrowFigure(g, x, baseY, alpha) {
      g.save();
      g.globalAlpha = alpha;
      g.strokeStyle = '#2563eb';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, baseY - 2);
      g.lineTo(x, baseY - 68);
      g.stroke();
      g.beginPath();
      g.moveTo(x - 11, baseY - 64);
      g.lineTo(x, baseY - 84);
      g.lineTo(x + 11, baseY - 64);
      g.closePath();
      g.fillStyle = '#2563eb';
      g.fill();
      g.fillStyle = '#1e293b';
      g.beginPath();
      g.ellipse(x, baseY, 16, 4, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    function drawClockFigure(g, x, baseY, alpha, mirrored) {
      g.save();
      g.translate(x, 0);
      if (mirrored) g.scale(-1, 1);
      g.globalAlpha = alpha;
      var cy = baseY - 46;
      g.fillStyle = '#cbd5e1';
      rr(g, -7, cy + 20, 14, 20, 3);
      g.fill();
      g.fillStyle = '#94a3b8';
      g.beginPath();
      g.ellipse(0, baseY - 2, 16, 4, 0, 0, Math.PI * 2);
      g.fill();
      circle(g, 0, cy, 24, '#ffffff', '#475569', 2.5);
      for (var k = 0; k < 12; k++) {
        var a = k * Math.PI / 6;
        var r1 = k % 3 === 0 ? 17 : 20;
        g.beginPath();
        g.moveTo(Math.sin(a) * r1, cy - Math.cos(a) * r1);
        g.lineTo(Math.sin(a) * 23, cy - Math.cos(a) * 23);
        g.strokeStyle = '#64748b';
        g.lineWidth = k % 3 === 0 ? 2 : 1;
        g.stroke();
      }
      label(g, '12', 0, cy - 14, 8, '#475569', 'center', '800');
      label(g, '3', 14, cy, 8, '#475569', 'center', '800');
      label(g, '6', 0, cy + 14, 8, '#475569', 'center', '800');
      label(g, '9', -14, cy, 8, '#475569', 'center', '800');
      g.strokeStyle = '#0f172a';
      g.lineCap = 'round';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(0, cy);
      g.lineTo(10, cy);
      g.stroke();
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(0, cy);
      g.lineTo(0, cy - 15);
      g.stroke();
      circle(g, 0, cy, 2.2, '#e11d48');
      g.restore();
    }
    function figure(g, k, x, baseY, alpha, mirrored, now) {
      if (k === 'arrow') drawArrowFigure(g, x, baseY, alpha);
      else if (k === 'candle') candleFigure(g, x, baseY, 1, 1, alpha, now);
      else drawClockFigure(g, x, baseY, alpha, mirrored);
    }
    function dimension(g, xa, xb, y, text) {
      g.save();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(xa, y);
      g.lineTo(xb, y);
      g.stroke();
      g.beginPath();
      g.moveTo(xa, 298);
      g.lineTo(xa, y + 6);
      g.stroke();
      g.beginPath();
      g.moveTo(xb, 298);
      g.lineTo(xb, y + 6);
      g.stroke();
      g.restore();
      arrowHead(g, xa + 1, y, Math.PI, '#94a3b8', 5);
      arrowHead(g, xb - 1, y, 0, '#94a3b8', 5);
      label(g, text, (xa + xb) / 2, y - 11, 13, '#475569', 'center', '800');
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var mirrorX = w / 2, baseY = 264;
      var objX = mirrorX - u * 2, imgX = mirrorX + u * 2;
      label(g, '平面镜成像', 14, 22, 15, '#0f172a', 'left', '800');
      label(g, '拖动物体，像跟着对称移动', w - 14, 22, 12, '#64748b', 'right', '600');
      label(g, '镜前', 16, 46, 12, '#94a3b8', 'left', '700');
      label(g, '镜后', w - 16, 46, 12, '#94a3b8', 'right', '700');
      /* 镜后的斜线 */
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.5;
      for (var hy = 38; hy < 296; hy += 12) {
        g.beginPath();
        g.moveTo(mirrorX + 8, hy);
        g.lineTo(mirrorX + 16, hy + 8);
        g.stroke();
      }
      /* 镜面 */
      rr(g, mirrorX - 4, 34, 8, 264, 4);
      g.fillStyle = '#cbd5e1';
      g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.5;
      g.stroke();
      var shimY = 46 + ((now * 36) % 216);
      g.fillStyle = 'rgba(255,255,255,0.85)';
      rr(g, mirrorX - 1.5, shimY, 3, 30, 1.5);
      g.fill();
      g.save();
      g.translate(mirrorX - 14, 96);
      g.rotate(-Math.PI / 2);
      label(g, '平面镜', 0, 0, 12, '#64748b', 'left', '700');
      g.restore();
      /* 桌面线 */
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(16, baseY);
      g.lineTo(w - 16, baseY);
      g.stroke();
      /* 虚像（镜后，半透明） */
      var topY = kind === 'arrow' ? baseY - 84 : kind === 'candle' ? baseY - 92 : baseY - 70;
      var imgAlpha = 0.38 + 0.06 * Math.sin(now * 2.4);
      figure(g, kind, imgX, baseY, imgAlpha, true, now);
      /* 物像连线（虚线，垂直于镜面） */
      g.save();
      g.setLineDash([6, 5]);
      g.lineDashOffset = -now * 16;
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(objX, topY);
      g.lineTo(imgX, topY);
      g.stroke();
      g.restore();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(mirrorX - 8, topY + 8);
      g.lineTo(mirrorX - 8, topY);
      g.lineTo(mirrorX, topY);
      g.stroke();
      /* 距离尺寸线 */
      dimension(g, objX, mirrorX, 304, 'u');
      dimension(g, mirrorX, imgX, 304, 'v');
      /* 物体 */
      figure(g, kind, objX, baseY, 1, false, now);
      label(g, '物', objX, 326, 13, '#0f172a', 'center', '800');
      label(g, '虚像', imgX, 326, 13, '#64748b', 'center', '800');
      if (dragging) {
        g.save();
        g.setLineDash([4, 4]);
        rr(g, objX - 30, 164, 60, 122, 10);
        g.strokeStyle = '#f59e0b';
        g.lineWidth = 1.6;
        g.stroke();
        g.restore();
      }
      /* 物体上的小箭头提示“像与物等大” */
      label(g, '像与物到镜面距离相等', w / 2, 24 + 0, 1, 'rgba(0,0,0,0)', 'center');
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 340);
    canvas.style.touchAction = 'none';

    function pointer(e) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      return {
        x: (e.clientX - rect.left) * (canvasObj.width / rect.width),
        y: (e.clientY - rect.top) * (canvasObj.height / rect.height)
      };
    }
    function nearObj(pt) {
      var mirrorX = canvasObj.width / 2;
      var objX = mirrorX - u * 2;
      return Math.abs(pt.x - objX) < 30 && pt.y > 160 && pt.y < 286;
    }
    function onDown(e) {
      var pt = pointer(e);
      if (!pt || !nearObj(pt)) return;
      dragging = true;
      canvas.style.cursor = 'grabbing';
      if (e.preventDefault) e.preventDefault();
    }
    function onMove(e) {
      if (!dragging) return;
      var pt = pointer(e);
      if (!pt) return;
      var mirrorX = canvasObj.width / 2;
      var nu = H.clamp(Math.round((mirrorX - pt.x) / 2), 10, 60);
      if (nu !== u) {
        u = nu;
        input.value = u;
        updateUI();
      }
      if (e.preventDefault) e.preventDefault();
    }
    function onUp() {
      if (dragging) { dragging = false; canvas.style.cursor = 'default'; }
    }
    function onHover(e) {
      if (dragging) return;
      var pt = pointer(e);
      if (!pt) return;
      canvas.style.cursor = nearObj(pt) ? 'grab' : 'default';
    }
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('mousemove', onHover);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    input.addEventListener('input', function () {
      u = H.clamp(Number(input.value), 10, 60);
      updateUI();
    });
    for (var ki = 0; ki < kindBtns.length; ki++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          kind = btn.getAttribute('data-mirror-kind');
          updateUI();
        });
      })(kindBtns[ki]);
    }

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    updateUI();
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('mousemove', onHover);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     9. refraction：光的折射（空气→水 / 池底变浅）
     ============================================================ */
  DEMOS.refraction = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='refraction-canvas' class='demo-canvas' aria-label='光的折射：光从空气斜射入水中，折射角小于入射角'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='btn-row'>" +
            "<button class='btn btn-primary btn-sm' id='refraction-bend'>光的折射</button>" +
            "<button class='btn btn-soft btn-sm' id='refraction-pool'>池底变浅</button>" +
          "</div>" +
          "<div class='control' id='refraction-angle-wrap'><div class='control-head'><span>入射角 i</span><output id='refraction-angle-out'>45°</output></div><input type='range' id='refraction-angle' min='0' max='80' step='1' value='45'></div>" +
          "<div class='control' id='refraction-depth-wrap' style='display:none'><div class='control-head'><span>池水的实际深度</span><output id='refraction-depth-out'>1.2 m</output></div><input type='range' id='refraction-depth' min='0.6' max='1.5' step='0.1' value='1.2'></div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label' id='refraction-l1'></div><div class='readout-value' id='refraction-v1'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='refraction-l2'></div><div class='readout-value' id='refraction-v2'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='refraction-l3'></div><div class='readout-value' id='refraction-v3' style='font-size:14px'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='refraction-l4'></div><div class='readout-value' id='refraction-v4' style='font-size:14px'></div></div>" +
        "</div>" +
        "<div class='demo-note' id='refraction-note'></div>" +
      "</div>";
    var canvas = H.$('#refraction-canvas', container);
    var bendBtn = H.$('#refraction-bend', container);
    var poolBtn = H.$('#refraction-pool', container);
    var angleWrap = H.$('#refraction-angle-wrap', container);
    var depthWrap = H.$('#refraction-depth-wrap', container);
    var angleInput = H.$('#refraction-angle', container);
    var angleOut = H.$('#refraction-angle-out', container);
    var depthInput = H.$('#refraction-depth', container);
    var depthOut = H.$('#refraction-depth-out', container);
    var l1 = H.$('#refraction-l1', container), v1 = H.$('#refraction-v1', container);
    var l2 = H.$('#refraction-l2', container), v2 = H.$('#refraction-v2', container);
    var l3 = H.$('#refraction-l3', container), v3 = H.$('#refraction-v3', container);
    var l4 = H.$('#refraction-l4', container), v4 = H.$('#refraction-v4', container);
    var noteEl = H.$('#refraction-note', container);

    var mode = 'bend', angle = 45, depth = 1.2;
    var raf = 0, last = 0, time = 0;

    function setMode(next) {
      mode = next;
      bendBtn.className = 'btn btn-sm ' + (mode === 'bend' ? 'btn-primary' : 'btn-soft');
      poolBtn.className = 'btn btn-sm ' + (mode === 'pool' ? 'btn-primary' : 'btn-soft');
      angleWrap.style.display = mode === 'bend' ? '' : 'none';
      depthWrap.style.display = mode === 'pool' ? '' : 'none';
      noteEl.innerHTML = mode === 'bend'
        ? "光从空气斜射入水中时，折射光线向法线偏折，<strong>折射角小于入射角</strong>；入射角增大，折射角也增大。光垂直射向水面时，传播方向不改变。"
        : "池底（或水中的鱼）反射的光斜射入空气时发生折射，<strong>折射角大于入射角</strong>。人逆着折射光线看去，看到的是池底变浅了的虚像，所以看到的池底比实际浅。";
    }
    function mixDir(g, w, now, surfY) {
      var grd = g.createLinearGradient(0, surfY, 0, 420);
      grd.addColorStop(0, 'rgba(125,211,252,0.55)');
      grd.addColorStop(1, 'rgba(56,189,248,0.78)');
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(0, surfY);
      for (var x = 0; x <= w; x += 8) g.lineTo(x, surfY + Math.sin(x * 0.045 + now * 2.2) * 3);
      g.lineTo(w, 440);
      g.lineTo(0, 440);
      g.closePath();
      g.fill();
      g.save();
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 2;
      g.beginPath();
      for (var x2 = 0; x2 <= w; x2 += 8) {
        var yy = surfY + Math.sin(x2 * 0.045 + now * 2.2) * 3;
        if (x2 === 0) g.moveTo(x2, yy); else g.lineTo(x2, yy);
      }
      g.stroke();
      g.restore();
    }
    function lineIntersect(p, d, q, e) {
      var den = d.x * e.y - d.y * e.x;
      if (Math.abs(den) < 1e-7) return null;
      var t = ((q.x - p.x) * e.y - (q.y - p.y) * e.x) / den;
      return { x: p.x + t * d.x, y: p.y + t * d.y, t: t };
    }
    function drawFish(g, x, y, alpha, ghost, now) {
      g.save();
      g.globalAlpha = alpha;
      g.translate(x, y);
      var wag = Math.sin(now * 6 + x * 0.1) * 2.5;
      g.fillStyle = ghost ? 'rgba(251,146,60,0.55)' : '#fb923c';
      g.beginPath();
      g.moveTo(-11, 0);
      g.lineTo(-23, -8 + wag);
      g.lineTo(-23, 8 + wag);
      g.closePath();
      g.fill();
      g.beginPath();
      g.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
      g.fillStyle = ghost ? 'rgba(251,146,60,0.55)' : '#fb923c';
      g.fill();
      if (ghost) {
        g.setLineDash([4, 3]);
        g.strokeStyle = '#f97316';
        g.lineWidth = 1.4;
        g.stroke();
      } else {
        g.strokeStyle = '#ea580c';
        g.lineWidth = 1.2;
        g.stroke();
      }
      circle(g, 6, -2, 2.2, '#ffffff');
      circle(g, 6.7, -2, 1.1, '#0f172a');
      g.restore();
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var cm = 0.25;
      if (mode === 'bend') {
        var surfY = 200, Oy = surfY, Ox = w / 2;
        mixDir(g, w, now, surfY);
        label(g, '光的折射', 14, 22, 15, '#0f172a', 'left', '800');
        label(g, '空气 → 水', 14, 46, 12, '#64748b', 'left', '700');
        label(g, '空气', 16, 180, 13, '#64748b', 'left', '700');
        label(g, '水', 16, 228, 13, '#0369a1', 'left', '700');
        /* 法线 */
        g.save();
        g.setLineDash([7, 6]);
        g.strokeStyle = '#94a3b8';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(Ox, 46);
        g.lineTo(Ox, h - 14);
        g.stroke();
        g.restore();
        label(g, '法线', Ox + 8, 54, 12, '#64748b', 'left', '700');
        var iRad = angle * Math.PI / 180;
        var rRad = Math.asin(Math.sin(iRad) / 1.33);
        var rDeg = rRad * 180 / Math.PI;
        var L1 = Math.min(168, (w / 2 - 28) / Math.max(0.17, Math.sin(iRad)));
        var L2 = 132;
        var A = { x: Ox - L1 * Math.sin(iRad), y: Oy - L1 * Math.cos(iRad) };
        var B = { x: Ox + L2 * Math.sin(rRad), y: Oy + L2 * Math.cos(rRad) };
        /* 两条光线 */
        ray(g, A.x, A.y, Ox, Oy, '#f59e0b', 2.6, now * 90, 0.96);
        ray(g, Ox, Oy, B.x, B.y, '#1d4ed8', 2.6, now * 90, 0.96);
        if (angle > 0) {
          var aIn = Math.atan2(Oy - A.y, Ox - A.x);
          var aOut = Math.atan2(B.y - Oy, B.x - Ox);
          arrowHead(g, A.x + (Ox - A.x) * 0.78, A.y + (Oy - A.y) * 0.78, aIn, '#f59e0b', 9);
          arrowHead(g, Ox + (B.x - Ox) * 0.66, Oy + (B.y - Oy) * 0.66, aOut, '#1d4ed8', 9);
        }
        /* 角弧 */
        if (angle >= 3) {
          var ar = Math.min(56, L1 * 0.46, L2 * 0.62);
          g.save();
          g.lineWidth = 2;
          g.strokeStyle = '#f59e0b';
          g.beginPath();
          g.arc(Ox, Oy, ar, -Math.PI / 2 - iRad, -Math.PI / 2, false);
          g.stroke();
          g.strokeStyle = '#1d4ed8';
          g.beginPath();
          g.arc(Ox, Oy, ar, Math.PI / 2 - rRad, Math.PI / 2, false);
          g.stroke();
          g.restore();
          var pi = H.polar(Ox, Oy, ar + 17, -90 - angle / 2);
          var pr = H.polar(Ox, Oy, ar + 17, 90 - rDeg / 2);
          label(g, 'i', pi.x, pi.y, 15, '#b45309', 'center', '800');
          label(g, 'r', pr.x, pr.y, 15, '#1d4ed8', 'center', '800');
        }
        /* 跑动的光脉冲 */
        var p = (now * 0.42) % 1;
        for (var k = 0; k < 3; k++) {
          var s = (p + k / 3) % 1;
          var seg1 = L1 / (L1 + L2);
          var pos;
          if (s < seg1) {
            var f1 = s / seg1;
            pos = { x: A.x + (Ox - A.x) * f1, y: A.y + (Oy - A.y) * f1 };
          } else {
            var f2 = (s - seg1) / (1 - seg1);
            pos = { x: Ox + (B.x - Ox) * f2, y: Oy + (B.y - Oy) * f2 };
          }
          circle(g, pos.x, pos.y, 9, 'rgba(253,224,71,0.3)');
          circle(g, pos.x, pos.y, 3.4, '#ffffff', s < seg1 ? '#f59e0b' : '#1d4ed8', 2);
        }
        label(g, angle === 0 ? 'i = 0°　r = 0°' : 'i = ' + angle + '°　r = ' + rDeg.toFixed(1) + '°', w - 14, 22, 14, '#1d4ed8', 'right', '800');
        if (angle === 0) label(g, '垂直入射，传播方向不变', w / 2, 76, 12, '#0369a1', 'center', '700');
        setTxt(l1, '入射角 i');
        setTxt(v1, angle + '°');
        setTxt(l2, '折射角 r');
        setTxt(v2, angle === 0 ? '0°' : rDeg.toFixed(1) + '°');
        setTxt(l3, '比较两个角');
        setTxt(v3, angle === 0 ? 'r = i = 0°' : 'r < i（更小）');
        setTxt(l4, '光的传播方向');
        setTxt(v4, angle === 0 ? '垂直入射，方向不变' : '向法线偏折');
      } else {
        var surfY2 = 145;
        var fx = Math.max(58, w * 0.30), eyeX = fx + 58, eyeY = 58, targetY = 70;
        var depthPx = 80 + ((depth - 0.6) / 0.9) * 70;
        var bottomY = surfY2 + depthPx;
        var F = { x: fx, y: bottomY - 5 };
        mixDir(g, w, now, surfY2);
        label(g, '池底看起来变浅了', 14, 22, 15, '#0f172a', 'left', '800');
        label(g, '光的折射', w - 14, 22, 12, '#64748b', 'right', '600');
        /* 池底 */
        g.fillStyle = 'rgba(214,199,161,0.55)';
        g.fillRect(10, bottomY + 6, w - 20, h - bottomY - 6);
        g.strokeStyle = 'rgba(180,160,120,0.7)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(10, bottomY + 6);
        g.lineTo(w - 10, bottomY + 6);
        g.stroke();
        function airAngle(x) {
          var tw = Math.atan((x - fx) / depthPx);
          var s = 1.33 * Math.sin(tw);
          if (s > 0.999) s = 0.999;
          return Math.asin(s);
        }
        function gfunc(x) { return x + (surfY2 - targetY) * Math.tan(airAngle(x)) - eyeX; }
        var lo = fx, hi = eyeX;
        for (var it = 0; it < 40; it++) {
          var mid = (lo + hi) / 2;
          if (gfunc(mid) > 0) hi = mid; else lo = mid;
        }
        var S0 = (lo + hi) / 2;
        var S1 = S0 - 5, S2 = S0 + 5;
        var ia1 = airAngle(S1), ia2 = airAngle(S2);
        var E1 = { x: S1 + (surfY2 - targetY) * Math.tan(ia1), y: targetY };
        var E2 = { x: S2 + (surfY2 - targetY) * Math.tan(ia2), y: targetY };
        /* 眼睛 */
        g.save();
        g.fillStyle = '#ffffff';
        g.strokeStyle = '#334155';
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(eyeX, eyeY, 15, 10, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.arc(eyeX, eyeY + 1, 5.2, 0, Math.PI * 2);
        g.fillStyle = '#334155';
        g.fill();
        circle(g, eyeX + 1.6, eyeY - 0.8, 1.6, '#ffffff');
        g.restore();
        label(g, '眼睛', eyeX + 20, eyeY + 2, 12, '#475569', 'left', '700');
        /* 水中的光线 + 空气中的折射光线 */
        ray(g, F.x, F.y, S1, surfY2, '#f59e0b', 2.2, now * 80, 0.95);
        ray(g, S1, surfY2, E1.x, E1.y, '#f59e0b', 2.2, now * 80, 0.95);
        ray(g, F.x, F.y, S2, surfY2, '#f59e0b', 2.2, now * 80, 0.95);
        ray(g, S2, surfY2, E2.x, E2.y, '#f59e0b', 2.2, now * 80, 0.95);
        arrowHead(g, S1 + (E1.x - S1) * 0.55, surfY2 + (E1.y - surfY2) * 0.55, Math.atan2(E1.y - surfY2, E1.x - S1), '#f59e0b', 8);
        arrowHead(g, S2 + (E2.x - S2) * 0.55, surfY2 + (E2.y - surfY2) * 0.55, Math.atan2(E2.y - surfY2, E2.x - S2), '#f59e0b', 8);
        /* 反向延长线交于看起来的位置 */
        var I = lineIntersect({ x: S1, y: surfY2 }, { x: -Math.sin(ia1), y: Math.cos(ia1) }, { x: S2, y: surfY2 }, { x: -Math.sin(ia2), y: Math.cos(ia2) });
        if (!I) I = { x: F.x, y: surfY2 + depthPx / 1.33 };
        g.save();
        g.setLineDash([5, 4]);
        g.strokeStyle = '#38bdf8';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(S1, surfY2);
        g.lineTo(I.x, I.y);
        g.stroke();
        g.beginPath();
        g.moveTo(S2, surfY2);
        g.lineTo(I.x, I.y);
        g.stroke();
        g.restore();
        drawFish(g, F.x, F.y, 1, false, now);
        drawFish(g, I.x, I.y, 0.85, true, now);
        label(g, '实际位置', F.x, Math.min(h - 10, bottomY + 20), 12, '#b45309', 'center', '700');
        var lx = I.x + 18, ly = I.y - 8;
        if (lx + 84 > w - 8) lx = I.x - 18;
        label(g, '看起来变浅了', lx, ly, 12, '#0369a1', lx === I.x - 18 ? 'right' : 'left', '700');
        label(g, '空气', 16, 128, 13, '#64748b', 'left', '700');
        label(g, '水', 16, 170, 13, '#0369a1', 'left', '700');
        setTxt(l1, '实际水深');
        setTxt(v1, depth.toFixed(1) + ' m');
        setTxt(l2, '看起来的深度');
        setTxt(v2, '约 ' + (depth / 1.33).toFixed(2) + ' m');
        setTxt(l3, '水中的角 / 空气的角');
        setTxt(v3, '空气中的角更大');
        setTxt(l4, '看到的是');
        setTxt(v4, '变浅的虚像');
      }
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 350);

    bendBtn.addEventListener('click', function () { setMode('bend'); });
    poolBtn.addEventListener('click', function () { setMode('pool'); });
    angleInput.addEventListener('input', function () {
      angle = H.clamp(Number(angleInput.value), 0, 80);
      angleOut.textContent = angle + '°';
    });
    depthInput.addEventListener('input', function () {
      depth = H.clamp(Number(depthInput.value), 0.6, 1.5);
      depthOut.textContent = depth.toFixed(1) + ' m';
    });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    setMode('bend');
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };
  /* ============================================================
     10. dispersion：光的色散（三棱镜 / 彩虹）
     ============================================================ */
  DEMOS.dispersion = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='dispersion-canvas' class='demo-canvas' aria-label='白光经过三棱镜分解成七种色光，以及雨后彩虹'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='btn-row'>" +
            "<button class='btn btn-primary btn-sm' id='dispersion-prism'>三棱镜色散</button>" +
            "<button class='btn btn-soft btn-sm' id='dispersion-rainbow'>彩虹</button>" +
          "</div>" +
          "<div class='control' id='dispersion-angle-wrap'><div class='control-head'><span>入射角 i</span><output id='dispersion-angle-out'>36°</output></div><input type='range' id='dispersion-angle' min='30' max='55' step='1' value='36'></div>" +
          "<div class='control' id='dispersion-rain-wrap' style='display:none'><div class='control-head'><span>雨量</span><output id='dispersion-rain-out'>3</output></div><input type='range' id='dispersion-rain' min='1' max='5' step='1' value='3'></div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label' id='dispersion-l1'></div><div class='readout-value' id='dispersion-v1'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='dispersion-l2'></div><div class='readout-value' id='dispersion-v2' style='font-size:14px'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='dispersion-l3'></div><div class='readout-value' id='dispersion-v3' style='font-size:14px'></div></div>" +
          "<div class='readout-item'><div class='readout-label' id='dispersion-l4'></div><div class='readout-value' id='dispersion-v4' style='font-size:14px'></div></div>" +
        "</div>" +
        "<div class='demo-note' id='dispersion-note'></div>" +
      "</div>";
    var canvas = H.$('#dispersion-canvas', container);
    var prismBtn = H.$('#dispersion-prism', container);
    var rainbowBtn = H.$('#dispersion-rainbow', container);
    var angleWrap = H.$('#dispersion-angle-wrap', container);
    var rainWrap = H.$('#dispersion-rain-wrap', container);
    var angleInput = H.$('#dispersion-angle', container);
    var angleOut = H.$('#dispersion-angle-out', container);
    var rainInput = H.$('#dispersion-rain', container);
    var rainOut = H.$('#dispersion-rain-out', container);
    var l1 = H.$('#dispersion-l1', container), v1 = H.$('#dispersion-v1', container);
    var l2 = H.$('#dispersion-l2', container), v2 = H.$('#dispersion-v2', container);
    var l3 = H.$('#dispersion-l3', container), v3 = H.$('#dispersion-v3', container);
    var l4 = H.$('#dispersion-l4', container), v4 = H.$('#dispersion-v4', container);
    var noteEl = H.$('#dispersion-note', container);

    var COLORS = [
      { name: '红', color: '#ef4444', n: 1.30 },
      { name: '橙', color: '#f97316', n: 1.36 },
      { name: '黄', color: '#eab308', n: 1.41 },
      { name: '绿', color: '#22c55e', n: 1.46 },
      { name: '蓝', color: '#3b82f6', n: 1.51 },
      { name: '靛', color: '#6366f1', n: 1.57 },
      { name: '紫', color: '#a855f7', n: 1.64 }
    ];
    var mode = 'prism', angle = 36, rain = 3;
    var raf = 0, last = 0, time = 0;

    function norm(v) {
      var l = Math.hypot(v.x, v.y);
      return { x: v.x / l, y: v.y / l };
    }
    function rot(v, deg) {
      var c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
      return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
    }
    /* 折射：n 指向入射光所在的一侧 */
    function refract(d, n, n1, n2) {
      var eta = n1 / n2;
      var ci = -(d.x * n.x + d.y * n.y);
      var k = 1 - eta * eta * (1 - ci * ci);
      if (k < 0) return null;
      var ct = Math.sqrt(k);
      return norm({ x: eta * d.x + (eta * ci - ct) * n.x, y: eta * d.y + (eta * ci - ct) * n.y });
    }
    function hitSeg(P, d, X, Y) {
      var ex = Y.x - X.x, ey = Y.y - X.y;
      var den = d.x * ey - d.y * ex;
      if (Math.abs(den) < 1e-9) return null;
      var t = ((X.x - P.x) * ey - (X.y - P.y) * ex) / den;
      var u = ((X.x - P.x) * d.y - (X.y - P.y) * d.x) / den;
      if (t > 1e-6 && u >= -0.001 && u <= 1.001) return { t: t, x: P.x + t * d.x, y: P.y + t * d.y };
      return null;
    }
    function setMode(next) {
      mode = next;
      prismBtn.className = 'btn btn-sm ' + (mode === 'prism' ? 'btn-primary' : 'btn-soft');
      rainbowBtn.className = 'btn btn-sm ' + (mode === 'rainbow' ? 'btn-primary' : 'btn-soft');
      angleWrap.style.display = mode === 'prism' ? '' : 'none';
      rainWrap.style.display = mode === 'rainbow' ? '' : 'none';
      noteEl.innerHTML = mode === 'prism'
        ? "白光通过三棱镜后，被分解成<strong>红、橙、黄、绿、蓝、靛、紫</strong>七种色光，这就是光的色散。说明白光不是单色光，而是由多种色光混合成的<strong>复色光</strong>。（为了看得清楚，图中的色散效果已经放大。）"
        : "雨后的小水珠像一个个小三棱镜，把太阳光（白光）分解成七种色光，就形成了彩虹。彩虹的<strong>外圈是红光，内圈是紫光</strong>；白光是复色光。";
    }

    function drawPrism(g, w, h, now) {
      var bg = g.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0b1220');
      bg.addColorStop(1, '#111d36');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      var prismX = w < 520 ? w * 0.40 : w * 0.50;
      var A = { x: prismX, y: 106 }, B = { x: prismX - 62, y: 238 }, C = { x: prismX + 64, y: 238 };
      var E1 = { x: A.x + (B.x - A.x) * 0.42, y: A.y + (B.y - A.y) * 0.42 };
      var screenX = Math.min(w - 20, E1.x + 38 + 170);
      /* 光屏 */
      rr(g, screenX - 4, 96, 15, 244, 4);
      g.fillStyle = '#f8fafc';
      g.fill();
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.2;
      g.stroke();
      label(g, '光屏', screenX + 3, 86, 12, '#cbd5e1', 'center', '700');
      /* 三棱镜 */
      g.save();
      g.beginPath();
      g.moveTo(A.x, A.y);
      g.lineTo(C.x, C.y);
      g.lineTo(B.x, B.y);
      g.closePath();
      g.fillStyle = 'rgba(147,197,253,0.14)';
      g.fill();
      g.strokeStyle = 'rgba(203,213,225,0.9)';
      g.lineWidth = 2;
      g.lineJoin = 'round';
      g.stroke();
      g.restore();
      label(g, '三棱镜', prismX + 2, 256, 12, '#94a3b8', 'center', '700');
      /* 入射方向 */
      var edgeAB = norm({ x: B.x - A.x, y: B.y - A.y });
      var nOut = norm({ x: -edgeAB.y, y: edgeAB.x });
      var inward = { x: -nOut.x, y: -nOut.y };
      var dIn = norm(rot(inward, -angle));
      var t0 = (8 - E1.x) / dIn.x;
      var sy0 = E1.y + dIn.y * t0;
      if (sy0 < 14) t0 = (14 - E1.y) / dIn.y;
      else if (sy0 > h - 14) t0 = (h - 14 - E1.y) / dIn.y;
      var S = { x: E1.x + dIn.x * t0, y: E1.y + dIn.y * t0 };
      /* 入射的白光 */
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(S.x, S.y);
      g.lineTo(E1.x, E1.y);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(S.x, S.y);
      g.lineTo(E1.x, E1.y);
      g.stroke();
      g.restore();
      for (var pk = 0; pk < 3; pk++) {
        var tp = (now * 0.75 + pk / 3) % 1;
        var pxp = S.x + (E1.x - S.x) * tp, pyp = S.y + (E1.y - S.y) * tp;
        circle(g, pxp, pyp, 8, 'rgba(255,255,255,0.22)');
        circle(g, pxp, pyp, 2.6, '#ffffff');
      }
      label(g, '白光', (S.x + E1.x) / 2 - 12, (S.y + E1.y) / 2 - 16, 12, '#ffffff', 'center', '700');
      /* 法线与入射角 i */
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = 'rgba(148,163,184,0.7)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(E1.x - nOut.x * 30, E1.y - nOut.y * 30);
      g.lineTo(E1.x + nOut.x * 58, E1.y + nOut.y * 58);
      g.stroke();
      g.restore();
      var aN = Math.atan2(nOut.y, nOut.x);
      g.save();
      g.strokeStyle = 'rgba(253,224,71,0.9)';
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(E1.x, E1.y, 26, aN - angle * Math.PI / 180, aN, false);
      g.stroke();
      g.restore();
      var aNdeg = aN * 180 / Math.PI;
      var pil = H.polar(E1.x, E1.y, 42, aNdeg - angle / 2);
      label(g, 'i', pil.x, pil.y, 14, '#fde68a', 'center', '800');
      /* 七色光 */
      var cen = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
      var exits = [];
      var hitYs = [];
      for (var ci = 0; ci < COLORS.length; ci++) {
        var c = COLORS[ci];
        var d2 = refract(dIn, nOut, 1, c.n);
        if (!d2) continue;
        var hAC = hitSeg(E1, d2, A, C);
        var hBC = hitSeg(E1, d2, B, C);
        var face = 'AC';
        var P = hAC;
        if (!hAC || (hBC && hBC.t < hAC.t)) { face = 'BC'; P = hBC; }
        if (!P) continue;
        var nf;
        if (face === 'AC') {
          var edgeAC = norm({ x: C.x - A.x, y: C.y - A.y });
          nf = { x: edgeAC.y, y: -edgeAC.x };
        } else {
          nf = { x: 0, y: 1 };
        }
        if ((P.x - cen.x) * nf.x + (P.y - cen.y) * nf.y < 0) { nf = { x: -nf.x, y: -nf.y }; }
        var d3 = refract(d2, { x: -nf.x, y: -nf.y }, c.n, 1);
        if (!d3) continue;
        var tS = (screenX - P.x) / d3.x;
        var yS = P.y + d3.y * tS;
        if (yS < 32 || yS > 336) continue;
        exits.push({ P: P, d3: d3, yS: yS, color: c.color });
        hitYs.push({ y: yS, color: c.color });
        /* 三棱镜内部的色光 */
        g.save();
        g.globalAlpha = 0.34;
        g.strokeStyle = c.color;
        g.lineWidth = 2.4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(E1.x, E1.y);
        g.lineTo(P.x, P.y);
        g.stroke();
        g.restore();
      }
      /* 内部的“白色光束” */
      if (exits.length > 3) {
        g.save();
        g.globalAlpha = 0.55;
        g.strokeStyle = '#ffffff';
        g.lineWidth = 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(E1.x, E1.y);
        g.lineTo(exits[3].P.x, exits[3].P.y);
        g.stroke();
        g.restore();
      }
      /* 出射的七色光 */
      for (var ei = 0; ei < exits.length; ei++) {
        var ex = exits[ei];
        var ex2 = { x: screenX, y: ex.yS };
        g.save();
        g.lineCap = 'round';
        g.globalAlpha = 0.22;
        g.strokeStyle = ex.color;
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(ex.P.x, ex.P.y);
        g.lineTo(ex2.x, ex2.y);
        g.stroke();
        g.globalAlpha = 1;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(ex.P.x, ex.P.y);
        g.lineTo(ex2.x, ex2.y);
        g.stroke();
        g.restore();
        var along = (now * 0.6 + ei * 0.11) % 1;
        circle(g, ex.P.x + (ex2.x - ex.P.x) * along, ex.P.y + (ex2.y - ex.P.y) * along, 5.6, 'rgba(255,255,255,0.28)');
        circle(g, ex.P.x + (ex2.x - ex.P.x) * along, ex.P.y + (ex2.y - ex.P.y) * along, 2.2, '#ffffff');
        /* 光屏上的彩色光带 */
        rr(g, screenX - 2, ex.yS - 2.6, 12, 5.2, 2.4);
        g.fillStyle = ex.color;
        g.fill();
      }
      if (hitYs.length > 1) {
        label(g, '红', screenX - 14, hitYs[0].y, 13, '#f87171', 'right', '800');
        label(g, '紫', screenX - 14, hitYs[hitYs.length - 1].y, 13, '#c084fc', 'right', '800');
      }
      /* 标题 */
      label(g, '三棱镜色散', 14, 22, 15, '#f8fafc', 'left', '800');
      label(g, '白光是复色光', w - 14, 22, 12, '#fde68a', 'right', '700');
      label(g, '红光偏折最小，紫光偏折最大（效果放大）', 14, 46, 12, '#cbd5e1', 'left', '600');
      setTxt(l1, '入射角 i');
      setTxt(v1, angle + '°');
      setTxt(l2, '出射的色光');
      setTxt(v2, '红橙黄绿蓝靛紫');
      setTxt(l3, '偏折最大');
      setTxt(v3, '紫光');
      setTxt(l4, '结论');
      setTxt(v4, '白光是复色光');
    }

    function drawRainbow(g, w, h, now) {
      var sky = g.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#dff3ff');
      sky.addColorStop(0.68, '#f0f9ff');
      sky.addColorStop(1, '#fef9c3');
      g.fillStyle = sky;
      g.fillRect(0, 0, w, h);
      /* 太阳 */
      var sx = Math.max(54, w * 0.16), sy = 64;
      var glow = g.createRadialGradient(sx, sy, 6, sx, sy, 74);
      glow.addColorStop(0, 'rgba(253,224,71,0.95)');
      glow.addColorStop(0.4, 'rgba(253,224,71,0.35)');
      glow.addColorStop(1, 'rgba(253,224,71,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(sx, sy, 74, 0, Math.PI * 2);
      g.fill();
      g.save();
      g.strokeStyle = 'rgba(250,204,21,0.85)';
      g.lineWidth = 2.4;
      g.lineCap = 'round';
      for (var k = 0; k < 10; k++) {
        var a = now * 0.45 + k * Math.PI / 5;
        var r1 = 28, r2 = 36 + (k % 2) * 4;
        g.beginPath();
        g.moveTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
        g.lineTo(sx + Math.cos(a) * r2, sy + Math.sin(a) * r2);
        g.stroke();
      }
      g.restore();
      circle(g, sx, sy, 20, '#fde047', '#facc15', 2);
      label(g, '太阳光（白光）', sx, sy + 46, 12, '#92400e', 'center', '700');
      /* 云朵 */
      g.save();
      g.fillStyle = 'rgba(255,255,255,0.92)';
      var clouds = [[w * 0.72, 54, 1], [w * 0.86, 86, 0.8]];
      for (var cl = 0; cl < clouds.length; cl++) {
        var cx = clouds[cl][0], cy = clouds[cl][1], cs = clouds[cl][2];
        g.beginPath();
        g.ellipse(cx, cy, 30 * cs, 13 * cs, 0, 0, Math.PI * 2);
        g.ellipse(cx - 20 * cs, cy + 4 * cs, 18 * cs, 10 * cs, 0, 0, Math.PI * 2);
        g.ellipse(cx + 22 * cs, cy + 5 * cs, 20 * cs, 10 * cs, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      /* 彩虹：外圈红、内圈紫 */
      var rcx = w * 0.5, rcy = h - 14;
      var R0 = Math.min(w * 0.47, 180);
      var alpha = Math.min(0.95, 0.42 + rain * 0.1);
      g.save();
      g.lineCap = 'round';
      for (var ci = 0; ci < COLORS.length; ci++) {
        var rr0 = R0 - ci * 7.5;
        g.beginPath();
        g.arc(rcx, rcy, rr0, Math.PI + 0.07, Math.PI * 2 - 0.07, false);
        g.strokeStyle = COLORS[ci].color;
        g.globalAlpha = alpha * (0.88 + 0.1 * Math.sin(now * 1.7 - ci * 0.5));
        g.lineWidth = 7.5;
        g.stroke();
      }
      g.restore();
      /* 雨丝 */
      var drops = 16 + rain * 16;
      g.save();
      g.strokeStyle = 'rgba(96,165,250,0.55)';
      g.lineWidth = 1.5;
      g.lineCap = 'round';
      for (var di = 0; di < drops; di++) {
        var dx = ((di * 61 + 13) % (w + 50)) - 25;
        var dy = ((now * (270 + (di % 5) * 24) + di * 71) % (h + 50)) - 25;
        g.beginPath();
        g.moveTo(dx, dy);
        g.lineTo(dx - 5, dy + 15);
        g.stroke();
      }
      g.restore();
      /* 小山坡 */
      g.save();
      g.fillStyle = 'rgba(134,239,172,0.88)';
      g.beginPath();
      g.ellipse(w * 0.18, h + 12, w * 0.4, 56, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.ellipse(w * 0.86, h + 20, w * 0.44, 66, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      /* 文字 */
      label(g, '雨后的彩虹', 14, 22, 15, '#0f172a', 'left', '800');
      label(g, '太阳光 = 白光', w - 14, 22, 12, '#334155', 'right', '700');
      g.font = '700 12px ' + FONT;
      var cap = '小水珠像小三棱镜，把白光分解成七种色光';
      var tw = g.measureText(cap).width;
      rr(g, w / 2 - tw / 2 - 10, h - 34, tw + 20, 22, 11);
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.fill();
      g.strokeStyle = 'rgba(203,213,225,0.9)';
      g.lineWidth = 1;
      g.stroke();
      label(g, cap, w / 2, h - 23, 12, '#334155', 'center', '700');
      setTxt(l1, '彩虹的色光');
      setTxt(v1, '红橙黄绿蓝靛紫');
      setTxt(l2, '雨滴的作用');
      setTxt(v2, '像小三棱镜');
      setTxt(l3, '太阳光');
      setTxt(v3, '白光（复色光）');
      setTxt(l4, '结论');
      setTxt(v4, '白光是复色光');
    }

    function draw(g, w, h, now) {
      g.clearRect(0, 0, w, h);
      if (mode === 'prism') drawPrism(g, w, h, now);
      else drawRainbow(g, w, h, now);
    }

    var canvasObj = H.fitCanvas(canvas, function (g, w, h) { draw(g, w, h, time); }, 350);

    prismBtn.addEventListener('click', function () { setMode('prism'); });
    rainbowBtn.addEventListener('click', function () { setMode('rainbow'); });
    angleInput.addEventListener('input', function () {
      angle = H.clamp(Number(angleInput.value), 30, 55);
      angleOut.textContent = angle + '°';
    });
    rainInput.addEventListener('input', function () {
      rain = H.clamp(Number(rainInput.value), 1, 5);
      rainOut.textContent = String(rain);
    });

    function loop(now) {
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    setMode('prism');
    last = performance.now();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };
})();
