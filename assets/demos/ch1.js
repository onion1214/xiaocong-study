/* 小从同学的物理 · 第 1 章知识点动画（长度和时间的测量、运动的描述、运动的快慢、速度的测量） */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var H = window.DEMO_HELPERS;
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';

  function setPressed(btn, on) {
    if (!btn) return;
    btn.classList.toggle('btn-primary', !!on);
    btn.classList.toggle('btn-soft', !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function rr(g, x, y, w, h, r) {
    var rad = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.arcTo(x + w, y, x + w, y + h, rad);
    g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad);
    g.arcTo(x, y, x + w, y, rad);
    g.closePath();
  }
  function fillRR(g, x, y, w, h, r, fill) {
    rr(g, x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
  }
  function strokeRR(g, x, y, w, h, r, stroke, width) {
    rr(g, x, y, w, h, r);
    g.strokeStyle = stroke;
    g.lineWidth = width || 1.5;
    g.stroke();
  }
  function txt(g, str, x, y, size, fill, weight, align) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = fill || '#334155';
    g.textAlign = align || 'left';
    g.textBaseline = 'alphabetic';
    g.fillText(str, x, y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ============================================================
     1. measure：长度和时间的测量
     ============================================================ */
  DEMOS.measure = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='measure-canvas' class='demo-canvas' style='display:block;width:100%;touch-action:pan-y' aria-label='刻度尺测量铅笔长度和停表计时的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control'>" +
            "<div class='control-head'><span>刻度尺的分度值</span><output id='measure-div-out'>1 cm</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='measure-div-1cm' aria-pressed='true'>1 cm</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='measure-div-1mm' aria-pressed='false'>1 mm</button>" +
            "</div>" +
          "</div>" +
          H.range('measure-len', '铅笔长度（可拖动）', 2, 5, 0.01, 3.42, ' cm') +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-primary btn-sm' id='measure-run'>开始计时</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='measure-reset'>停表归零</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>分度值 1 cm 时的读数</div><div class='readout-value' id='measure-r1'>3.4 <small>cm</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>分度值 1 mm 时的读数</div><div class='readout-value' id='measure-r2'>3.42 <small>cm</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>停表读数（分:秒）</div><div class='readout-value' id='measure-time'>00:00.00</div></div>" +
          "<div class='readout-item'><div class='readout-label'>读到哪一位</div><div class='readout-value' id='measure-est'>0.1 cm</div></div>" +
        "</div>" +
        "<div class='demo-note' id='measure-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#measure-canvas', container);
    var lenInput = H.$('#measure-len', container);
    var lenOut = H.$('#measure-len-out', container);
    var divOut = H.$('#measure-div-out', container);
    var btn1cm = H.$('#measure-div-1cm', container);
    var btn1mm = H.$('#measure-div-1mm', container);
    var runBtn = H.$('#measure-run', container);
    var resetBtn = H.$('#measure-reset', container);
    var r1El = H.$('#measure-r1', container);
    var r2El = H.$('#measure-r2', container);
    var timeEl = H.$('#measure-time', container);
    var estEl = H.$('#measure-est', container);
    var noteEl = H.$('#measure-note', container);

    var div = 1;                 // 1 = 1 cm, 0.1 = 1 mm
    var len = 3.42;              // cm
    var readoutText = '3.4';
    var running = false;
    var baseMs = 0;
    var startTs = 0;
    var elapsedMs = 0;
    var lastTimeText = '00:00.00';
    var raf = 0;
    var alive = true;
    var last = 0;
    var dragging = false;
    var canvasObj = null;

    function geom(w) {
      var x0 = 30;
      var x1 = w - 26;
      return { x0: x0, x1: x1, px: (x1 - x0) / 6 };
    }
    function timeStr(ms) {
      var total = Math.max(0, ms) / 1000;
      var m = Math.floor(total / 60);
      var s = total - m * 60;
      var whole = Math.floor(s);
      var cs = Math.floor((s - whole) * 100 + 1e-6);
      if (cs > 99) cs = 99;
      return (m < 10 ? '0' : '') + m + ':' + (whole < 10 ? '0' : '') + whole + '.' + (cs < 10 ? '0' : '') + cs;
    }
    function currentElapsed() {
      return running ? baseMs + Math.max(0, performance.now() - startTs) : elapsedMs;
    }
    function readingHtml(value, digits) {
      var s = value.toFixed(digits);
      return s.slice(0, -1) + "<span style='color:#f59e0b'>" + s.charAt(s.length - 1) + "</span> <small>cm</small>";
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var q = geom(w);
      var x0 = q.x0, x1 = q.x1, px = q.px;
      var tip = x0 + len * px;
      var t = currentElapsed();

      /* 停表 */
      var cx = 46, cy = 42, r = 23;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 2.5; g.stroke();
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
        g.lineTo(cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5));
        g.strokeStyle = i % 3 === 0 ? '#64748b' : '#cbd5e1';
        g.lineWidth = i % 3 === 0 ? 2 : 1.2;
        g.stroke();
      }
      var ang = -Math.PI / 2 + ((t / 1000) % 10) / 10 * Math.PI * 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(ang) * (r - 7), cy + Math.sin(ang) * (r - 7));
      g.strokeStyle = '#e11d48'; g.lineWidth = 2.2; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.arc(cx, cy, 3, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      fillRR(g, cx - 5, cy - r - 7, 10, 7, 2.5, '#94a3b8');
      txt(g, '停表读数', 82, 33, 12, '#64748b', '600');
      txt(g, timeStr(t), 82, 61, 22, '#0f172a', '800');
      txt(g, running ? '计时中' : '已停止', w - 16, 36, 12, running ? '#16a34a' : '#94a3b8', '700', 'right');

      g.beginPath(); g.moveTo(18, 80); g.lineTo(w - 18, 80);
      g.strokeStyle = '#e2e8f0'; g.lineWidth = 1; g.stroke();

      /* 读数文字 */
      txt(g, '刻度尺读数', 30, 97, 12, '#64748b', '600');
      txt(g, readoutText + ' cm', 30, 121, 22, '#0f172a', '800');
      txt(g, '估读到 ' + (div === 1 ? '0.1' : '0.01') + ' cm', w - 20, 121, 12, '#b45309', '700', 'right');

      /* 铅笔（左端对齐 0 刻度，笔尖在 tip） */
      fillRR(g, x0, 155, 12, 22, 4, '#f472b6');
      fillRR(g, x0 + 10, 155, 5, 22, 1, '#cbd5e1');
      fillRR(g, x0 + 15, 155, Math.max(4, tip - 17 - (x0 + 15)), 22, 3, '#f59e0b');
      g.fillStyle = '#fbbf24';
      g.fillRect(x0 + 15, 160, Math.max(0, tip - 17 - (x0 + 15)), 4);
      g.beginPath();
      g.moveTo(tip - 17, 155); g.lineTo(tip - 17, 177); g.lineTo(tip, 166); g.closePath();
      g.fillStyle = '#fde68a'; g.fill();
      g.strokeStyle = '#d6a84a'; g.lineWidth = 1; g.stroke();
      g.beginPath();
      g.moveTo(tip - 6, 160.4); g.lineTo(tip - 6, 171.6); g.lineTo(tip, 166); g.closePath();
      g.fillStyle = '#334155'; g.fill();

      /* 拖动提示与把手 */
      var pillW = 46, pillX = H.clamp(tip - pillW / 2, 4, w - pillW - 4);
      fillRR(g, pillX, 124, pillW, 20, 8, '#f59e0b');
      txt(g, '拖我', pillX + pillW / 2, 138, 12, '#ffffff', '700', 'center');

      g.save();
      g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(x0, 178); g.lineTo(x0, 208); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.2; g.stroke();
      g.beginPath(); g.moveTo(tip, 178); g.lineTo(tip, 208); g.strokeStyle = '#f59e0b'; g.lineWidth = 1.2; g.stroke();
      g.restore();

      var pulse = 0.5 + 0.5 * Math.sin(performance.now() / 280);
      g.beginPath(); g.arc(tip, 192, 10 + pulse * 3, 0, Math.PI * 2);
      g.strokeStyle = 'rgba(245,158,11,' + (0.5 - pulse * 0.3).toFixed(2) + ')'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.arc(tip, 192, 8, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
      g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.stroke();
      g.beginPath();
      g.moveTo(tip - 4, 192); g.lineTo(tip, 187.5); g.moveTo(tip - 4, 192); g.lineTo(tip, 196.5);
      g.moveTo(tip + 4, 192); g.lineTo(tip, 187.5); g.moveTo(tip + 4, 192); g.lineTo(tip, 196.5);
      g.strokeStyle = '#d97706'; g.lineWidth = 1.5; g.lineCap = 'round'; g.stroke();

      /* 刻度尺 */
      fillRR(g, x0 - 8, 208, x1 - x0 + 16, 42, 6, '#eaf6ff');
      strokeRR(g, x0 - 8, 208, x1 - x0 + 16, 42, 6, '#94a3b8', 1.5);
      var step = div === 1 ? 1 : 0.1;
      var count = Math.round(6 / step);
      g.save();
      for (var k = 0; k <= count; k++) {
        var cm = k * step;
        var xx = x0 + cm * px;
        var isInt = Math.abs(cm - Math.round(cm)) < 1e-6;
        var isHalf = Math.abs(cm * 2 - Math.round(cm * 2)) < 1e-6;
        var tl = isInt ? 16 : isHalf ? 11 : 7;
        g.beginPath(); g.moveTo(xx, 208); g.lineTo(xx, 208 + tl);
        g.strokeStyle = '#334155'; g.lineWidth = isInt ? 1.6 : 1;
        g.stroke();
        if (isInt) txt(g, String(Math.round(cm)), xx, 243, 12, '#334155', '700', 'center');
      }
      g.restore();
      txt(g, '单位：cm', 26, 272, 12, '#64748b', '600');
      txt(g, '分度值 ' + (div === 1 ? '1 cm' : '1 mm'), w - 16, 272, 12, '#64748b', '600', 'right');
    }

    var canvasObjLocal = H.fitCanvas(canvas, draw, 284);
    canvasObj = canvasObjLocal;

    function update() {
      var r1 = Math.round(len * 10) / 10;
      var r2 = Math.round(len * 100) / 100;
      r1El.innerHTML = readingHtml(r1, 1);
      r2El.innerHTML = readingHtml(r2, 2);
      readoutText = H.fmt(div === 1 ? r1 : r2, div === 1 ? 1 : 2);
      lenOut.textContent = H.fmt(len, 2) + ' cm';
      divOut.textContent = div === 1 ? '1 cm' : '1 mm';
      estEl.textContent = div === 1 ? '0.1 cm' : '0.01 cm';
      setPressed(btn1cm, div === 1);
      setPressed(btn1mm, div !== 1);
      noteEl.textContent = div === 1
        ? '分度值 1 cm：准确读到 1 cm，再估读到 0.1 cm，最后一位是估读值。换成 1 mm 的刻度尺，能读得更细。'
        : '分度值 1 mm（0.1 cm）：准确读到 0.1 cm，再估读到 0.01 cm，最后一位是估读值。';
      canvasObj.redraw();
    }
    function syncTimeUI() {
      var s = timeStr(currentElapsed());
      lastTimeText = s;
      timeEl.textContent = s;
    }
    function setLen(next) {
      len = H.clamp(next, 2, 5);
      lenInput.value = len.toFixed(2);
      update();
    }
    function onSlider() {
      setLen(parseFloat(lenInput.value) || 3.42);
    }
    function chooseDiv(next) {
      div = next;
      update();
    }
    lenInput.addEventListener('input', onSlider);
    btn1cm.addEventListener('click', function () { chooseDiv(1); });
    btn1mm.addEventListener('click', function () { chooseDiv(0.1); });
    runBtn.addEventListener('click', function () {
      if (running) {
        elapsedMs = currentElapsed();
        running = false;
        runBtn.textContent = '继续计时';
      } else {
        baseMs = elapsedMs;
        startTs = performance.now();
        running = true;
        runBtn.textContent = '停止计时';
      }
      syncTimeUI();
    });
    resetBtn.addEventListener('click', function () {
      running = false;
      elapsedMs = 0;
      baseMs = 0;
      runBtn.textContent = '开始计时';
      syncTimeUI();
    });

    /* 拖动笔尖 */
    function pointOf(evt) {
      var rect = canvas.getBoundingClientRect();
      var sx = canvasObj.width / Math.max(1, rect.width);
      var sy = canvasObj.height / Math.max(1, rect.height);
      return { x: (evt.clientX - rect.left) * sx, y: (evt.clientY - rect.top) * sy };
    }
    function nearTip(p) {
      var q = geom(canvasObj.width);
      var tip = q.x0 + len * q.px;
      return Math.abs(p.x - tip) <= 32 && p.y >= 110 && p.y <= 240;
    }
    function onDown(evt) {
      var p = pointOf(evt);
      if (!nearTip(p)) return;
      dragging = true;
      try { canvas.setPointerCapture(evt.pointerId); } catch (e) {}
      if (evt.preventDefault) evt.preventDefault();
      var q = geom(canvasObj.width);
      setLen((p.x - q.x0) / q.px);
    }
    function onMove(evt) {
      var p = pointOf(evt);
      if (dragging) {
        if (evt.preventDefault) evt.preventDefault();
        var q = geom(canvasObj.width);
        setLen((p.x - q.x0) / q.px);
      } else {
        canvas.style.cursor = nearTip(p) ? 'ew-resize' : 'default';
      }
    }
    function onUp(evt) {
      if (!dragging) return;
      dragging = false;
      try { canvas.releasePointerCapture(evt.pointerId); } catch (e) {}
    }
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

    update();
    syncTimeUI();

    last = performance.now();
    function loop(now) {
      if (!alive) return;
      if (running) {
        var s = timeStr(currentElapsed());
        if (s !== lastTimeText) {
          lastTimeText = s;
          timeEl.textContent = s;
        }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      lenInput.removeEventListener('input', onSlider);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     2. reference：运动的描述（参照物）
     ============================================================ */
  DEMOS.reference = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='reference-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='列车、乘客、司机和路边树木相对运动的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control'>" +
            "<div class='control-head'><span>参照物</span><output id='reference-ref-out'>地面</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='reference-ref-ground' aria-pressed='true'>以地面为参照</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='reference-ref-train' aria-pressed='false'>以车厢为参照</button>" +
            "</div>" +
          "</div>" +
          H.range('reference-speed', '车速', 1, 5, 1, 2, ' 档') +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-soft btn-sm' id='reference-play'>暂停</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>乘客</div><div class='readout-value' id='reference-passenger'>运动</div></div>" +
          "<div class='readout-item'><div class='readout-label'>司机</div><div class='readout-value' id='reference-driver'>运动</div></div>" +
          "<div class='readout-item'><div class='readout-label'>路边的树</div><div class='readout-value' id='reference-tree'>静止</div></div>" +
          "<div class='readout-item'><div class='readout-label'>当前参照物</div><div class='readout-value' id='reference-now'>地面</div></div>" +
        "</div>" +
        "<div class='demo-note' id='reference-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#reference-canvas', container);
    var refOut = H.$('#reference-ref-out', container);
    var nowEl = H.$('#reference-now', container);
    var groundBtn = H.$('#reference-ref-ground', container);
    var trainBtn = H.$('#reference-ref-train', container);
    var speedInput = H.$('#reference-speed', container);
    var speedOut = H.$('#reference-speed-out', container);
    var playBtn = H.$('#reference-play', container);
    var passengerEl = H.$('#reference-passenger', container);
    var driverEl = H.$('#reference-driver', container);
    var treeEl = H.$('#reference-tree', container);
    var noteEl = H.$('#reference-note', container);

    var mode = 'ground';   // 'ground' | 'train'
    var speed = 2;
    var running = true;
    var travel = 100;
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;
    var WORLD = 1300;
    var TREES = [];
    for (var ti = 0; ti < 10; ti++) TREES.push(30 + ti * 130);

    function drawCloud(g, x, y, scale) {
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.beginPath();
      g.ellipse(x, y, 28 * scale, 12 * scale, 0, 0, Math.PI * 2);
      g.ellipse(x - 20 * scale, y + 4 * scale, 17 * scale, 9 * scale, 0, 0, Math.PI * 2);
      g.ellipse(x + 21 * scale, y + 4 * scale, 18 * scale, 9 * scale, 0, 0, Math.PI * 2);
      g.fill();
    }
    function drawTag(g, cx, cy, str) {
      var w = 44, h = 22;
      fillRR(g, cx - w / 2, cy, w, h, 8, 'rgba(255,255,255,0.96)');
      strokeRR(g, cx - w / 2, cy, w, h, 8, '#cbd5e1', 1);
      txt(g, str, cx, cy + 15.5, 12, '#0f172a', '700', 'center');
      g.beginPath(); g.moveTo(cx, cy + h); g.lineTo(cx, cy + h + 6);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 1; g.stroke();
    }
    function drawTrain(g, tx) {
      g.fillStyle = 'rgba(15,23,42,0.12)';
      g.beginPath(); g.ellipse(tx, 211, 86, 6, 0, 0, Math.PI * 2); g.fill();
      fillRR(g, tx - 84, 132, 168, 64, 13, '#2563eb');
      fillRR(g, tx - 84, 176, 168, 8, 0, '#f59e0b');
      fillRR(g, tx - 70, 140, 52, 30, 7, '#e0f2fe');
      fillRR(g, tx + 8, 140, 56, 30, 7, '#e0f2fe');
      /* 乘客 */
      g.beginPath(); g.arc(tx - 44, 151, 6, 0, Math.PI * 2); g.fillStyle = '#fbbf24'; g.fill();
      fillRR(g, tx - 56, 157, 24, 13, 6, '#1d4ed8');
      /* 司机 */
      g.beginPath(); g.arc(tx + 36, 151, 6, 0, Math.PI * 2); g.fillStyle = '#fbbf24'; g.fill();
      fillRR(g, tx + 24, 157, 24, 13, 6, '#16a34a');
      fillRR(g, tx + 30, 143, 13, 6, 2, '#0f172a');
      strokeRR(g, tx - 70, 140, 52, 30, 7, '#93c5fd', 1.5);
      strokeRR(g, tx + 8, 140, 56, 30, 7, '#93c5fd', 1.5);
      var wx = [tx - 46, tx + 46];
      for (var i = 0; i < wx.length; i++) {
        g.beginPath(); g.arc(wx[i], 200, 10, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
        g.beginPath(); g.arc(wx[i], 200, 4.5, 0, Math.PI * 2); g.fillStyle = '#94a3b8'; g.fill();
      }
      txt(g, '列车', tx, 192, 12, '#ffffff', '700', 'center');
      drawTag(g, tx - 44, 102, '乘客');
      drawTag(g, tx + 36, 102, '司机');
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      var sky = g.createLinearGradient(0, 0, 0, 190);
      sky.addColorStop(0, '#e0f2fe');
      sky.addColorStop(1, '#f0f9ff');
      g.fillStyle = sky; g.fillRect(0, 0, w, h);
      /* 太阳与云 */
      g.beginPath(); g.arc(w - 34, 44, 20, 0, Math.PI * 2); g.fillStyle = 'rgba(253,230,138,0.55)'; g.fill();
      g.beginPath(); g.arc(w - 34, 44, 13, 0, Math.PI * 2); g.fillStyle = '#fbbf24'; g.fill();
      drawCloud(g, w * 0.24, 48, 1);
      drawCloud(g, w * 0.68, 72, 0.75);
      /* 地面与公路 */
      g.fillStyle = '#e3f2e5'; g.fillRect(0, 186, w, h - 186);
      g.fillStyle = '#dbe3ec'; g.fillRect(0, 198, w, 34);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, 198); g.lineTo(w, 198); g.stroke();
      g.beginPath(); g.moveTo(0, 232); g.lineTo(w, 232); g.stroke();

      var camX = mode === 'train' ? travel - w * 0.5 : 0;
      /* 公路虚线（随参照物变化） */
      g.fillStyle = '#ffffff';
      for (var d = 0; d < 25; d++) {
        var dx = mod(d * 52 - camX, WORLD);
        if (dx < w + 28) g.fillRect(dx, 213, 26, 4);
      }
      /* 树（世界坐标） */
      var visibleTrees = [];
      for (var i = 0; i < TREES.length; i++) {
        var sx = mod(TREES[i] - camX, WORLD);
        if (sx < -36 || sx > w + 36) continue;
        visibleTrees.push(sx);
        g.fillStyle = '#92400e'; g.fillRect(sx - 4, 170, 8, 30);
        g.beginPath(); g.arc(sx, 156, 20, 0, Math.PI * 2); g.fillStyle = '#22a06b'; g.fill();
        g.beginPath(); g.arc(sx - 15, 169, 14, 0, Math.PI * 2); g.fillStyle = '#16a34a'; g.fill();
        g.beginPath(); g.arc(sx + 16, 167, 15, 0, Math.PI * 2); g.fillStyle = '#15803d'; g.fill();
        g.beginPath(); g.arc(sx - 3, 148, 10, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill();
      }
      /* 列车 */
      var tx;
      if (mode === 'ground') tx = -110 + mod(travel + 110, w + 220);
      else tx = w * 0.5;
      drawTrain(g, tx);


      /* 参照物标签 */
      fillRR(g, 14, 12, 142, 28, 10, 'rgba(15,23,42,0.9)');
      txt(g, '参照物：' + (mode === 'ground' ? '地面' : '车厢'), 85, 31, 13, '#ffffff', '700', 'center');
    }

    canvasObj = H.fitCanvas(canvas, draw, 270);

    function setState(el, moving) {
      el.textContent = moving ? '运动' : '静止';
      el.style.color = moving ? '#2563eb' : '#15803d';
    }
    function update() {
      var ground = mode === 'ground';
      setState(passengerEl, ground);
      setState(driverEl, ground);
      setState(treeEl, !ground);
      refOut.textContent = ground ? '地面' : '车厢';
      nowEl.textContent = ground ? '地面' : '车厢';
      setPressed(groundBtn, ground);
      setPressed(trainBtn, !ground);
      noteEl.textContent = ground
        ? '以地面为参照：列车、乘客和司机的位置都在变化，是运动的；路边树的位置不变，是静止的。'
        : '以车厢为参照：乘客和司机的位置不变，是静止的；路边树的位置在变化，是运动的。选不同的参照物，结论可能不同。';
      canvasObj.redraw();
    }
    groundBtn.addEventListener('click', function () { mode = 'ground'; update(); });
    trainBtn.addEventListener('click', function () { mode = 'train'; update(); });
    function onSpeed() {
      speed = Number(speedInput.value) || 2;
      speedOut.textContent = speed + ' 档';
    }
    speedInput.addEventListener('input', onSpeed);
    playBtn.addEventListener('click', function () {
      running = !running;
      playBtn.textContent = running ? '暂停' : '继续';
      last = performance.now();
    });

    update();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (running) travel += 34 * speed * dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      speedInput.removeEventListener('input', onSpeed);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     3. speed：运动的快慢
     ============================================================ */
  DEMOS.speed = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='speed-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='两辆小车比较运动快慢的动画'></canvas>" +
        "<div class='demo-controls'>" +
          H.range('speed-sa', 'A 车路程 s', 10, 100, 5, 60, ' m') +
          H.range('speed-ta', 'A 车时间 t', 2, 10, 1, 6, ' s') +
          H.range('speed-sb', 'B 车路程 s', 10, 100, 5, 40, ' m') +
          H.range('speed-tb', 'B 车时间 t', 2, 10, 1, 8, ' s') +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-primary btn-sm' id='speed-same-time'>相同时间</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='speed-same-dist'>相同路程</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='speed-play'>暂停</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>A 车速度 v = s ÷ t</div><div class='readout-value' id='speed-va'>10.0 <small>m/s</small><br><small>≈ 36.0 km/h</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>B 车速度 v = s ÷ t</div><div class='readout-value' id='speed-vb'>5.0 <small>m/s</small><br><small>≈ 18.0 km/h</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>当前用时</div><div class='readout-value' id='speed-clock'>0.0 <small>s</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>此刻已走路程</div><div class='readout-value' id='speed-now' style='font-size:14px'>A 0.0 m<br>B 0.0 m</div></div>" +
        "</div>" +
        "<div class='demo-note' id='speed-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#speed-canvas', container);
    var saInput = H.$('#speed-sa', container), saOut = H.$('#speed-sa-out', container);
    var taInput = H.$('#speed-ta', container), taOut = H.$('#speed-ta-out', container);
    var sbInput = H.$('#speed-sb', container), sbOut = H.$('#speed-sb-out', container);
    var tbInput = H.$('#speed-tb', container), tbOut = H.$('#speed-tb-out', container);
    var vaEl = H.$('#speed-va', container), vbEl = H.$('#speed-vb', container);
    var clockEl = H.$('#speed-clock', container), nowEl = H.$('#speed-now', container);
    var sameTimeBtn = H.$('#speed-same-time', container);
    var sameDistBtn = H.$('#speed-same-dist', container);
    var playBtn = H.$('#speed-play', container);
    var noteEl = H.$('#speed-note', container);

    var sa = 60, ta = 6, sb = 40, tb = 8;
    var va = 10, vb = 5;
    var raceT = 0;
    var playing = true;
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;
    var lastClock = '', lastNow = '';

    function drawCar(g, x, cy, color, letter, covered, labelMaxX) {
      fillRR(g, x - 23, cy - 20, 46, 17, 7, color);
      fillRR(g, x - 12, cy - 28, 22, 10, 4, color);
      fillRR(g, x - 9, cy - 26, 16, 7, 2, '#e0f2fe');
      g.beginPath(); g.arc(x - 13, cy + 1, 5, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      g.beginPath(); g.arc(x + 13, cy + 1, 5, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      g.beginPath(); g.arc(x - 13, cy + 1, 2, 0, Math.PI * 2); g.fillStyle = '#94a3b8'; g.fill();
      g.beginPath(); g.arc(x + 13, cy + 1, 2, 0, Math.PI * 2); g.fillStyle = '#94a3b8'; g.fill();
      txt(g, letter, x, cy - 7.5, 11, '#ffffff', '800', 'center');
      txt(g, Math.round(covered) + ' m', H.clamp(x, 52, labelMaxX), cy - 32, 12, color, '700', 'center');
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff'; g.fillRect(0, 0, w, h);
      var x0 = 40, x1 = w - 24, usable = x1 - x0;
      var laneA = 32, laneB = 124, laneH = 78;
      fillRR(g, 18, laneA, w - 28, laneH, 14, '#eff6ff');
      fillRR(g, 18, laneB, w - 28, laneH, 14, '#fff7ed');
      /* 10 m 网格 */
      g.save();
      for (var m = 0; m <= 100; m += 10) {
        var gx = x0 + (m / 100) * usable;
        g.beginPath(); g.moveTo(gx, laneA + 2); g.lineTo(gx, laneB + laneH - 2);
        g.strokeStyle = m % 50 === 0 ? 'rgba(148,163,184,0.32)' : 'rgba(148,163,184,0.16)';
        g.lineWidth = 1; g.stroke();
      }
      g.restore();
      txt(g, 'A 车', 24, 26, 13, '#1d4ed8', '800');
      txt(g, 'B 车', 24, 118, 13, '#b45309', '800');
      var tNow = Math.min(raceT, Math.max(ta, tb));
      var coverA = Math.min(sa, va * Math.min(tNow, ta));
      var coverB = Math.min(sb, vb * Math.min(tNow, tb));
      var xA = x0 + (coverA / 100) * usable;
      var xB = x0 + (coverB / 100) * usable;
      /* 终点旗：跟着各自车道 */
      function flagAt(laneTop, finishS, color) {
        var fx = x0 + (finishS / 100) * usable;
        g.save();
        g.setLineDash([5, 5]);
        g.beginPath(); g.moveTo(fx, laneTop + 8); g.lineTo(fx, laneTop + laneH - 8);
        g.strokeStyle = color; g.lineWidth = 1.5; g.globalAlpha = 0.5; g.stroke();
        g.restore();
        g.beginPath(); g.moveTo(fx, laneTop + 8); g.lineTo(fx, laneTop + 34);
        g.strokeStyle = color; g.lineWidth = 2.5; g.stroke();
        g.beginPath(); g.moveTo(fx, laneTop + 8); g.lineTo(fx + 15, laneTop + 15); g.lineTo(fx, laneTop + 22); g.closePath();
        g.fillStyle = color; g.fill();
      }
      flagAt(laneA, sa, '#2563eb');
      flagAt(laneB, sb, '#f59e0b');
      /* 起跑线 */
      g.beginPath(); g.moveTo(x0, laneA + 8); g.lineTo(x0, laneA + laneH - 8);
      g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.stroke();
      g.beginPath(); g.moveTo(x0, laneB + 8); g.lineTo(x0, laneB + laneH - 8);
      g.strokeStyle = '#94a3b8'; g.lineWidth = 1; g.stroke();
      drawCar(g, xA, laneA + 52, '#2563eb', 'A', coverA, w - 40);
      drawCar(g, xB, laneB + 52, '#f59e0b', 'B', coverB, w - 40);
      /* 距离刻度 */
      txt(g, '0', x0, 228, 12, '#64748b', '600', 'center');
      txt(g, '50', x0 + usable * 0.5, 228, 12, '#64748b', '600', 'center');
      txt(g, '100 m', x1, 228, 12, '#64748b', '600', 'center');
      txt(g, 't = ' + H.fmt(tNow, 1) + ' s', w - 20, 26, 13, '#0f172a', '700', 'right');
    }

    canvasObj = H.fitCanvas(canvas, draw, 240);

    function readState() {
      sa = Number(saInput.value) || 60;
      ta = Number(taInput.value) || 6;
      sb = Number(sbInput.value) || 40;
      tb = Number(tbInput.value) || 8;
      va = sa / ta;
      vb = sb / tb;
    }
    function buildNote() {
      var diff = va - vb;
      var faster = diff > 0 ? 'A' : 'B';
      var line;
      if (Math.abs(diff) < 1e-9) {
        line = '两车的速度相同，都是 ' + H.fmt(va, 1) + ' m/s，运动快慢一样。';
      } else if (ta === tb) {
        line = '相同时间 ' + ta + ' s 内：A 车走 ' + sa + ' m，B 车走 ' + sb + ' m；' + faster + ' 车走的路程更长，所以运动得更快。';
      } else if (sa === sb) {
        line = '相同路程 ' + sa + ' m：A 车用 ' + ta + ' s，B 车用 ' + tb + ' s；' + faster + ' 车用的时间更短，所以运动得更快。';
      } else {
        line = 'A 车速度 ' + H.fmt(va, 1) + ' m/s，B 车速度 ' + H.fmt(vb, 1) + ' m/s，' + faster + ' 车运动得更快。也可以让时间相同或路程相同再比较。';
      }
      return line + ' 比较快慢：相同时间比路程，相同路程比时间；也可以算 v = s ÷ t（1 m/s = 3.6 km/h）。';
    }
    function updateClockUI() {
      var tShow = Math.min(raceT, Math.max(ta, tb));
      var cs = H.fmt(tShow, 1);
      if (cs !== lastClock) {
        lastClock = cs;
        clockEl.innerHTML = cs + ' <small>s</small>';
      }
      var coverA = Math.min(sa, va * Math.min(tShow, ta));
      var coverB = Math.min(sb, vb * Math.min(tShow, tb));
      var ns = 'A ' + H.fmt(coverA, 1) + ' m<br>B ' + H.fmt(coverB, 1) + ' m';
      if (ns !== lastNow) {
        lastNow = ns;
        nowEl.innerHTML = ns;
      }
    }
    function update() {
      readState();
      saOut.textContent = sa + ' m';
      taOut.textContent = ta + ' s';
      sbOut.textContent = sb + ' m';
      tbOut.textContent = tb + ' s';
      vaEl.innerHTML = H.fmt(va, 1) + " <small>m/s</small><br><small>≈ " + H.fmt(va * 3.6, 1) + ' km/h</small>';
      vbEl.innerHTML = H.fmt(vb, 1) + " <small>m/s</small><br><small>≈ " + H.fmt(vb * 3.6, 1) + ' km/h</small>';
      noteEl.textContent = buildNote();
      lastClock = ''; lastNow = '';
      updateClockUI();
      canvasObj.redraw();
    }
    function onSlider() {
      raceT = 0;
      update();
    }
    saInput.addEventListener('input', onSlider);
    taInput.addEventListener('input', onSlider);
    sbInput.addEventListener('input', onSlider);
    tbInput.addEventListener('input', onSlider);
    sameTimeBtn.addEventListener('click', function () {
      tbInput.value = String(ta);
      raceT = 0;
      update();
    });
    sameDistBtn.addEventListener('click', function () {
      sbInput.value = String(sa);
      raceT = 0;
      update();
    });
    playBtn.addEventListener('click', function () {
      playing = !playing;
      playBtn.textContent = playing ? '暂停' : '继续';
      last = performance.now();
    });

    update();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (playing) {
        raceT += dt;
        if (raceT > Math.max(ta, tb) + 1.4) raceT = 0;
      }
      updateClockUI();
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     4. average：速度的测量
     ============================================================ */
  DEMOS.average = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='average-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='小车从斜面下滑测平均速度的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control'>" +
            "<div class='control-head'><span>测量哪一段</span><output id='average-seg-out'>全程 0.8 m</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='average-full' aria-pressed='true'>全程 0.8 m</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='average-half' aria-pressed='false'>上半程 0.4 m</button>" +
            "</div>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-primary' id='average-run'>释放小车</button>" +
            "<button type='button' class='btn btn-soft' id='average-reset'>重置</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>测量的路程 s</div><div class='readout-value' id='average-s'>0.80 <small>m</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>测量的时间 t</div><div class='readout-value' id='average-t'>0.00 <small>s</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>平均速度 v = s ÷ t</div><div class='readout-value' id='average-v'>— <small>m/s</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>状态</div><div class='readout-value' id='average-state' style='font-size:14px'>准备释放</div></div>" +
        "</div>" +
        "<div class='demo-note' id='average-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#average-canvas', container);
    var segOut = H.$('#average-seg-out', container);
    var fullBtn = H.$('#average-full', container);
    var halfBtn = H.$('#average-half', container);
    var runBtn = H.$('#average-run', container);
    var resetBtn = H.$('#average-reset', container);
    var sEl = H.$('#average-s', container);
    var tEl = H.$('#average-t', container);
    var vEl = H.$('#average-v', container);
    var stateEl = H.$('#average-state', container);
    var noteEl = H.$('#average-note', container);

    var T_FULL = 2.4;
    var S_FULL = 0.8;
    var S_HALF = 0.4;
    var segment = 'full';
    var running = false;
    var finished = false;
    var simT = 0;
    var results = {};
    var lastTStr = '';
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;

    function targetFraction() { return segment === 'full' ? 1 : 0.5; }
    function targetTime() { return T_FULL * Math.sqrt(targetFraction()); }
    function targetS() { return segment === 'full' ? S_FULL : S_HALF; }

    function drawCart(g, x, y, angle) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.fillStyle = 'rgba(15,23,42,0.12)';
      g.beginPath(); g.ellipse(0, -2, 25, 4, 0, 0, Math.PI * 2); g.fill();
      fillRR(g, -25, -27, 50, 18, 7, '#2563eb');
      fillRR(g, -10, -36, 20, 10, 4, '#f59e0b');
      fillRR(g, -7, -34, 14, 6, 2, '#e0f2fe');
      g.beginPath(); g.arc(-14, -4, 5.5, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      g.beginPath(); g.arc(14, -4, 5.5, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      g.beginPath(); g.arc(-14, -4, 2.2, 0, Math.PI * 2); g.fillStyle = '#94a3b8'; g.fill();
      g.beginPath(); g.arc(14, -4, 2.2, 0, Math.PI * 2); g.fillStyle = '#94a3b8'; g.fill();
      g.restore();
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff'; g.fillRect(0, 0, w, h);
      var xT = 48, yT = 88, xB = w - 36, yB = 236, yG = 250;
      var f = Math.min(1, Math.pow(simT / T_FULL, 2));
      var targetF = targetFraction();
      f = Math.min(f, targetF);
      var theta = Math.atan2(yB - yT, xB - xT);
      /* 斜面 */
      g.beginPath();
      g.moveTo(xT, yT); g.lineTo(xT, yG); g.lineTo(xB + 12, yG); g.closePath();
      g.fillStyle = '#eef4ff'; g.fill();
      g.beginPath();
      g.moveTo(xT, yT); g.lineTo(xB, yB);
      g.strokeStyle = '#94a3b8'; g.lineWidth = 7; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.moveTo(16, yG); g.lineTo(w - 12, yG);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(xT, yT); g.lineTo(xT, yG);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 3; g.stroke();

      /* 刻度 */
      var midX = (xT + xB) / 2, midY = (yT + yB) / 2;
      g.save();
      g.strokeStyle = '#64748b'; g.lineWidth = 1.6;
      var markFs = [0.5, 1];
      for (var mi = 0; mi < markFs.length; mi++) {
        var mx = xT + (xB - xT) * markFs[mi];
        var my = yT + (yB - yT) * markFs[mi];
        g.beginPath();
        g.moveTo(mx - Math.sin(theta) * 7, my + Math.cos(theta) * 7);
        g.lineTo(mx + Math.sin(theta) * 7, my - Math.cos(theta) * 7);
        g.stroke();
      }
      g.restore();
      txt(g, '0', xT - 8, yT - 10, 12, '#64748b', '700', 'end');
      txt(g, '0.4 m（上半程）', midX + 10, midY + 26, 12, '#475569', '700');
      txt(g, '0.8 m（全程）', xB - 2, yB + 26, 12, '#475569', '700', 'end');

      /* 目标终点旗 */
      var tf = targetF;
      var fx = xT + (xB - xT) * tf;
      var fy = yT + (yB - yT) * tf;
      var pulse = 0.5 + 0.5 * Math.sin(performance.now() / 300);
      g.beginPath(); g.arc(fx, fy - 16, 13 + pulse * 4, 0, Math.PI * 2);
      g.strokeStyle = finished ? 'rgba(22,163,74,' + (0.35 - pulse * 0.2).toFixed(2) + ')' : 'rgba(225,29,72,' + (0.35 - pulse * 0.2).toFixed(2) + ')';
      g.lineWidth = 3; g.stroke();
      g.beginPath(); g.moveTo(fx, fy - 4); g.lineTo(fx, fy - 40);
      g.strokeStyle = finished ? '#16a34a' : '#e11d48'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.moveTo(fx, fy - 40); g.lineTo(fx + 20, fy - 33); g.lineTo(fx, fy - 26); g.closePath();
      g.fillStyle = finished ? '#16a34a' : '#e11d48'; g.fill();

      /* 小车 */
      var cx = xT + (xB - xT) * f;
      var cy = yT + (yB - yT) * f;
      drawCart(g, cx, cy, theta);

      /* 顶部文字 */
      txt(g, '平均速度 v = s ÷ t', 20, 30, 13, '#475569', '700');
      txt(g, 't = ' + H.fmt(simT, 2) + ' s', w - 18, 32, 19, '#0f172a', '800', 'right');
      g.beginPath(); g.moveTo(16, 46); g.lineTo(w - 16, 46);
      g.strokeStyle = '#e2e8f0'; g.lineWidth = 1; g.stroke();
    }

    canvasObj = H.fitCanvas(canvas, draw, 288);

    function refreshNote() {
      var fr = results.full, hr = results.half;
      if (running) {
        noteEl.textContent = '小车正在下滑，停表读数在变；到达终点后读出时间，再用 v = s ÷ t 求平均速度。';
      } else if (fr && hr) {
        noteEl.textContent = '全程平均速度 = 0.80 m ÷ 2.40 s ≈ 0.33 m/s；上半程平均速度 = 0.40 m ÷ 1.70 s ≈ 0.24 m/s。平均速度要用总路程 ÷ 总时间，不是把两个速度加起来除以 2。';
      } else if (finished) {
        var t = targetTime();
        var v = targetS() / t;
        if (segment === 'full') {
          noteEl.textContent = '全程测得：0.80 m ÷ ' + H.fmt(t, 2) + ' s ≈ ' + H.fmt(v, 2) + ' m/s。再测上半程，比一比两段的平均速度。';
        } else {
          noteEl.textContent = '上半程测得：0.40 m ÷ ' + H.fmt(t, 2) + ' s ≈ ' + H.fmt(v, 2) + ' m/s。再测全程，看看两段有什么不同。';
        }
      } else if (fr || hr) {
        noteEl.textContent = '已经测得一程。换另一程再测一次，就能比较两段的平均速度；平均速度要用总路程 ÷ 总时间。';
      } else {
        noteEl.textContent = '小车从斜面滑下，用停表测时间、用刻度尺测路程，再用 v = s ÷ t 求平均速度。';
      }
    }
    function refresh() {
      sEl.innerHTML = H.fmt(targetS(), 2) + ' <small>m</small>';
      tEl.innerHTML = H.fmt(simT, 2) + ' <small>s</small>';
      if (finished && results[segment]) {
        vEl.innerHTML = H.fmt(results[segment].v, 2) + ' <small>m/s</small>';
      } else {
        vEl.innerHTML = '— <small>m/s</small>';
      }
      stateEl.textContent = running ? '下滑中…' : finished ? '已测得' : '准备释放';
      runBtn.disabled = running;
      runBtn.textContent = running ? '小车下滑中…' : finished ? '再测一次' : '释放小车';
      segOut.textContent = segment === 'full' ? '全程 0.8 m' : '上半程 0.4 m';
      setPressed(fullBtn, segment === 'full');
      setPressed(halfBtn, segment === 'half');
      refreshNote();
      lastTStr = H.fmt(simT, 2);
      canvasObj.redraw();
    }
    function applySegment(seg) {
      running = false;
      segment = seg;
      if (results[seg]) {
        simT = results[seg].t;
        finished = true;
      } else {
        simT = 0;
        finished = false;
      }
      refresh();
    }
    function startRun() {
      if (running) return;
      running = true;
      finished = false;
      simT = 0;
      delete results[segment];
      refresh();
    }
    fullBtn.addEventListener('click', function () { applySegment('full'); });
    halfBtn.addEventListener('click', function () { applySegment('half'); });
    runBtn.addEventListener('click', function () { startRun(); });
    resetBtn.addEventListener('click', function () {
      running = false;
      finished = false;
      simT = 0;
      results = {};
      refresh();
    });

    refresh();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (running) {
        var tt = targetTime();
        simT = Math.min(tt, simT + dt);
        if (simT >= tt - 1e-9) {
          simT = tt;
          running = false;
          finished = true;
          results[segment] = { t: tt, v: targetS() / tt };
          refresh();
        } else {
          var s = H.fmt(simT, 2);
          if (s !== lastTStr) {
            lastTStr = s;
            tEl.innerHTML = s + ' <small>s</small>';
          }
        }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };
})();
