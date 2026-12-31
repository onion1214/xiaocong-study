/* 小从同学的生物互动实验模块 */
(function () {
  var EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var fmt = function (v, n) { n = (n === undefined) ? 1 : n; return Number(v).toFixed(n); };

  /* 让 canvas 随容器宽度自适应，并统一处理高清屏 */
  function fitCanvas(canvas, draw, height, mobileHeight) {
    var context = canvas.getContext('2d');
    var width = 0, cssHeight = height;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, canvas.clientWidth || 600);
      cssHeight = (mobileHeight && width < 480) ? mobileHeight : height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      canvas.style.width = '100%';
      canvas.style.height = cssHeight + 'px';
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(context, width, cssHeight);
    }
    var ro = null;
    if (window.ResizeObserver) {
      ro = new window.ResizeObserver(resize);
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();
    return {
      redraw: function () { draw(context, width, cssHeight); },
      destroy: function () {
        if (ro) ro.disconnect();
        else window.removeEventListener('resize', resize);
      }
    };
  }

  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function fillRound(g, x, y, w, h, r, fill, stroke, lw) {
    roundRect(g, x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
  }

  function label(g, text, x, y, color, align, size) {
    g.save();
    g.font = '700 ' + (size || 12) + 'px "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif';
    g.textAlign = align || 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.strokeText(text, x, y);
    g.fillStyle = color || '#475569';
    g.fillText(text, x, y);
    g.restore();
  }

  function setTask(container, key, on) {
    var el = $("[data-task='" + key + "']", container);
    if (el) el.classList.toggle('done', !!on);
  }

  function polyPoint(p0, p1, p2, t) {
    if (t <= 0.5) {
      var k = t / 0.5;
      return { x: p0.x + (p1.x - p0.x) * k, y: p0.y + (p1.y - p0.y) * k };
    }
    var k2 = (t - 0.5) / 0.5;
    return { x: p1.x + (p2.x - p1.x) * k2, y: p1.y + (p2.y - p1.y) * k2 };
  }

  function mixRgb(a, b, t) {
    t = clamp(t, 0, 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function rgba(c, a) {
    return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')';
  }

  /* ============================================================
     实验 1：眼球成像与近视矫正
     ============================================================ */
  EX.exp1 = {
    init: function (container, ctx) {
      container.innerHTML = [
        "<div class='exp-grid'>",
        "  <div class='exp-visual' style='align-self:start'>",
        "    <canvas id='exp1-canvas' role='img' aria-label='眼球成像光路示意图'></canvas>",
        "    <div class='exp-legend'>",
        "      <span><i class='legend-dot' style='background:#f59e0b'></i>光线</span>",
        "      <span><i class='legend-dot' style='background:#fb7185'></i>视网膜</span>",
        "      <span><i class='legend-dot' style='background:#2563eb'></i>晶状体</span>",
        "      <span><i class='legend-dot' style='background:#0ea5e9'></i>矫正镜片</span>",
        "    </div>",
        "  </div>",
        "  <div class='exp-panel'>",
        "    <div class='panel-block'>",
        "      <h3>实验控制</h3>",
        "      <div class='exp-controls'>",
        "        <div class='control'>",
        "          <div class='control-head'><span>眼球类型</span><output id='exp1-eye-out'>近视眼</output></div>",
        "          <div class='exp-tabs' id='exp1-eye-tabs'>",
        "            <button type='button' class='exp-tab' data-eye='normal' aria-pressed='false'>正常眼</button>",
        "            <button type='button' class='exp-tab active' data-eye='myopia' aria-pressed='true'>近视眼</button>",
        "            <button type='button' class='exp-tab' data-eye='hyperopia' aria-pressed='false'>远视眼</button>",
        "          </div>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>晶状体厚度</span><output id='exp1-lens-out'>44%</output></div>",
        "          <input type='range' id='exp1-lens' min='0' max='100' step='1' value='44' aria-label='晶状体厚度'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>眼球前后径</span><output id='exp1-axial-out'>25.0 mm</output></div>",
        "          <input type='range' id='exp1-axial' min='22' max='26' step='0.1' value='25.0' aria-label='眼球前后径'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>物体距离</span><output id='exp1-obj-out'>50 cm</output></div>",
        "          <input type='range' id='exp1-obj' min='30' max='100' step='1' value='50' aria-label='物体到眼睛的距离'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>矫正镜片</span><output id='exp1-glass-out'>不戴眼镜</output></div>",
        "          <div class='btn-row' id='exp1-glass'>",
        "            <button type='button' class='btn btn-soft btn-sm active' data-glass='none' aria-pressed='true'>不戴眼镜</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-glass='concave' aria-pressed='false'>戴凹透镜</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-glass='convex' aria-pressed='false'>戴凸透镜</button>",
        "          </div>",
        "        </div>",
        "        <p class='note'>晶状体越厚，折光能力越强；眼球前后径越长，像越容易落在视网膜前。调整物体距离，看看像的位置怎样变化。</p>",
        "      </div>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>观察读数</h3>",
        "      <div class='readout'>",
        "        <div class='readout-item'><div class='readout-label'>眼球状态</div><div class='readout-value' id='exp1-eye-read' style='font-size:15px'>—</div></div>",
        "        <div class='readout-item'><div class='readout-label'>像的位置</div><div class='readout-value' id='exp1-pos-read' style='font-size:15px'>—</div></div>",
        "        <div class='readout-item'><div class='readout-label'>成像效果</div><div class='readout-value' id='exp1-clear-read' style='font-size:15px'>—</div></div>",
        "        <div class='readout-item'><div class='readout-label'>像距（晶状体到像）</div><div class='readout-value' id='exp1-v-read'>—</div></div>",
        "      </div>",
        "      <p class='note' style='margin-top:9px'>凹透镜先让光线发散，再经晶状体会聚，像就向后移到视网膜上；凸透镜让光线更早会聚，帮助远视眼把像移到视网膜上。</p>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>实验任务</h3>",
        "      <div class='task-list'>",
        "        <div class='task' data-task='normal'><span class='task-check'></span><span>不戴眼镜时，让像正好落在视网膜上</span></div>",
        "        <div class='task' data-task='myopia'><span class='task-check'></span><span>切换为近视眼，戴上凹透镜，让像回到视网膜上</span></div>",
        "        <div class='task' data-task='hyper'><span class='task-check'></span><span>切换为远视眼，戴上凸透镜，让像回到视网膜上</span></div>",
        "      </div>",
        "      <p class='note' style='margin-top:8px'>图中凹透镜为 -3.2 D，凸透镜为 +3.8 D；像落在视网膜上（相差不超过 0.3 mm）就算清晰。</p>",
        "    </div>",
        "  </div>",
        "</div>"
      ].join('\n');

      var canvas = $('#exp1-canvas', container);
      var lensInput = $('#exp1-lens', container);
      var axialInput = $('#exp1-axial', container);
      var objInput = $('#exp1-obj', container);
      var lensOut = $('#exp1-lens-out', container);
      var axialOut = $('#exp1-axial-out', container);
      var objOut = $('#exp1-obj-out', container);
      var eyeOut = $('#exp1-eye-out', container);
      var glassOut = $('#exp1-glass-out', container);
      var eyeRead = $('#exp1-eye-read', container);
      var posRead = $('#exp1-pos-read', container);
      var clearRead = $('#exp1-clear-read', container);
      var vRead = $('#exp1-v-read', container);
      var eyeTabs = $$('[data-eye]', container);
      var glassBtns = $$('[data-glass]', container);

      var canvasObj = null;
      var raf = 0;
      var phase = 0;
      var lastTs = 0;
      var lensT = 44;
      var axialMM = 25.0;
      var objDist = 50;
      var glass = 'none';
      var P_CONCAVE = -3.2;
      var P_CONVEX = 3.8;
      var wasDone = ctx.isExperimentDone();
      var done = { normal: wasDone, myopia: wasDone, hyper: wasDone };
      var announced = wasDone;

      /* 模型：晶状体的折光能力由厚度决定；1/f = 1/u + 1/v */
      function calc() {
        var pEye = 40 + lensT / 12;
        var pIn = 100 / objDist;
        var pAdd = glass === 'concave' ? P_CONCAVE : (glass === 'convex' ? P_CONVEX : 0);
        var vRaw = 100 / (pEye - pIn);
        var vEff = 100 / (pEye + pAdd - pIn);
        var Lcm = axialMM / 10;
        var rawDelta = (vRaw - Lcm) * 10;
        var delta = (vEff - Lcm) * 10;
        var eyeType = rawDelta < -0.3 ? 'myopia' : (rawDelta > 0.3 ? 'hyperopia' : 'normal');
        var onRetina = Math.abs(delta) <= 0.3;
        return { vRaw: vRaw, v: vEff, Lcm: Lcm, rawDelta: rawDelta, delta: delta, eyeType: eyeType, onRetina: onRetina };
      }

      function syncTasks() {
        var s = calc();
        if (glass === 'none' && s.onRetina) done.normal = true;
        if (s.eyeType === 'myopia' && glass === 'concave' && s.onRetina) done.myopia = true;
        if (s.eyeType === 'hyperopia' && glass === 'convex' && s.onRetina) done.hyper = true;
        setTask(container, 'normal', done.normal);
        setTask(container, 'myopia', done.myopia);
        setTask(container, 'hyper', done.hyper);
        if (done.normal && done.myopia && done.hyper && !announced) {
          announced = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：正常眼、近视眼和远视眼的像都回到视网膜上了！');
        }
      }

      function updateUI() {
        var s = calc();
        lensOut.textContent = lensT + '%';
        axialOut.textContent = fmt(axialMM, 1) + ' mm';
        objOut.textContent = objDist + ' cm';
        glassOut.textContent = glass === 'none' ? '不戴眼镜' : (glass === 'concave' ? '凹透镜 -3.2 D' : '凸透镜 +3.8 D');
        var typeText = s.eyeType === 'normal' ? '正常眼' : (s.eyeType === 'myopia' ? '近视眼' : '远视眼');
        eyeOut.textContent = typeText;
        var stateText = typeText;
        if (s.eyeType !== 'normal') stateText += (glass !== 'none' && s.onRetina) ? ' · 已矫正' : ' · 未矫正';
        eyeRead.textContent = stateText;
        eyeRead.style.color = s.onRetina ? '#15803d' : '#b45309';
        if (s.onRetina) posRead.textContent = '视网膜上';
        else if (s.delta < 0) posRead.textContent = '视网膜前 ' + fmt(-s.delta, 1) + ' mm';
        else posRead.textContent = '视网膜后 ' + fmt(s.delta, 1) + ' mm';
        clearRead.textContent = s.onRetina ? '清晰' : '模糊';
        clearRead.style.color = s.onRetina ? '#15803d' : '#be123c';
        vRead.innerHTML = fmt(s.v, 2) + ' <small>cm</small>';
        eyeTabs.forEach(function (b) {
          var on = b.getAttribute('data-eye') === s.eyeType;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        glassBtns.forEach(function (b) {
          var on = b.getAttribute('data-glass') === glass;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        syncTasks();
      }

      function applyPreset(kind) {
        lensT = 44;
        objDist = 50;
        glass = 'none';
        axialMM = kind === 'myopia' ? 26.0 : (kind === 'hyperopia' ? 22.0 : 24.0);
        lensInput.value = '44';
        axialInput.value = String(axialMM);
        objInput.value = '50';
        updateUI();
      }

      function draw(g, w, h) {
        var s = calc();
        g.clearRect(0, 0, w, h);
        var bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#f8fbff');
        bg.addColorStop(1, '#edf5ff');
        roundRect(g, 0, 0, w, h, 16);
        g.fillStyle = bg;
        g.fill();

        var axisY = h * 0.52;
        var lensX = w * 0.42;
        var rightPad = Math.max(12, w * 0.025);
        var avail = w - lensX - rightPad;
        var vMin = 2.0, vMax = 3.25;
        var gapMin = avail * 0.52;
        function gapOf(v) {
          var t = clamp((v - vMin) / (vMax - vMin), 0, 1);
          return gapMin + (avail - gapMin) * t;
        }
        var retinaGap = gapOf(s.Lcm);
        var imgGap = gapOf(s.v);
        var retinaX = lensX + retinaGap;
        var imgX = lensX + imgGap;
        var frontX = lensX - 16;
        var eyeLen = retinaX - frontX;
        var ry = clamp(eyeLen * 0.27, 26, 60);
        var cr = clamp(ry * 0.38, 12, 22);
        var objGap = w * (0.27 + (objDist - 30) / 70 * 0.09);
        var objX = lensX - objGap;
        var objH = clamp(h * 0.105, 24, 36);
        var imgH = clamp(objH * 165 / Math.max(72, imgGap + 30), 11, Math.min(objH * 1.1, ry * 0.70));

        /* 主光轴 */
        g.save();
        g.strokeStyle = 'rgba(148,163,184,0.65)';
        g.lineWidth = 1.2;
        g.setLineDash([5, 5]);
        g.beginPath();
        g.moveTo(Math.max(10, objX - 26), axisY);
        g.lineTo(w - 8, axisY);
        g.stroke();
        g.restore();

        /* 眼球轮廓：前端圆角、后端平直，平直的后壁就是视网膜 */
        g.save();
        var eyeGrad = g.createLinearGradient(frontX, axisY - ry, retinaX, axisY + ry);
        eyeGrad.addColorStop(0, '#ffffff');
        eyeGrad.addColorStop(1, '#eef5fb');
        g.beginPath();
        g.moveTo(frontX + cr, axisY - ry);
        g.lineTo(retinaX, axisY - ry);
        g.lineTo(retinaX, axisY + ry);
        g.lineTo(frontX + cr, axisY + ry);
        g.quadraticCurveTo(frontX, axisY + ry, frontX, axisY + ry - cr);
        g.lineTo(frontX, axisY - ry + cr);
        g.quadraticCurveTo(frontX, axisY - ry, frontX + cr, axisY - ry);
        g.closePath();
        g.fillStyle = eyeGrad;
        g.fill();
        g.strokeStyle = '#64748b';
        g.lineWidth = 2.2;
        g.stroke();
        g.restore();

        /* 视网膜（眼球后壁） */
        g.save();
        g.strokeStyle = '#fb7185';
        g.lineWidth = 5.5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(retinaX, axisY - ry * 0.9);
        g.lineTo(retinaX, axisY + ry * 0.9);
        g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.55)';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(retinaX - 0.6, axisY - ry * 0.82);
        g.lineTo(retinaX - 0.6, axisY + ry * 0.82);
        g.stroke();
        g.restore();

        /* 光线：物体顶端 -> 晶状体 -> 像的顶端 */
        var objTip = { x: objX, y: axisY - objH };
        var imgTip = { x: imgX, y: axisY + imgH };
        var offsets = [-ry * 0.55, 0, ry * 0.55];
        g.save();
        g.lineCap = 'round';
        offsets.forEach(function (off, idx) {
          var mid = { x: lensX, y: axisY + off };
          g.beginPath();
          g.moveTo(objTip.x, objTip.y);
          g.lineTo(mid.x, mid.y);
          g.lineTo(imgTip.x, imgTip.y);
          g.strokeStyle = idx === 0 ? 'rgba(245,158,11,0.88)' : 'rgba(245,158,11,0.72)';
          g.lineWidth = 2.1;
          g.stroke();
        });
        offsets.forEach(function (off, idx) {
          var mid = { x: lensX, y: axisY + off };
          for (var k = 0; k < 2; k++) {
            var t = (phase * 0.55 + k * 0.5 + idx * 0.17) % 1;
            var pt = polyPoint(objTip, mid, imgTip, t);
            g.beginPath();
            g.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
            g.fillStyle = k === 0 ? 'rgba(255,255,255,0.95)' : 'rgba(254,240,138,0.95)';
            g.fill();
          }
        });
        g.restore();

        /* 矫正镜片 */
        if (glass !== 'none') {
          var gx = lensX - clamp(objGap * 0.30, 24, 58);
          var gh = Math.min(ry * 0.86, 52);
          var gw = clamp(w * 0.012, 3.5, 7);
          g.save();
          g.translate(gx, axisY);
          g.beginPath();
          if (glass === 'concave') {
            g.moveTo(-gw * 1.7, -gh);
            g.lineTo(gw * 1.7, -gh);
            g.quadraticCurveTo(0, 0, gw * 1.7, gh);
            g.lineTo(-gw * 1.7, gh);
            g.quadraticCurveTo(0, 0, -gw * 1.7, -gh);
          } else {
            g.moveTo(0, -gh);
            g.quadraticCurveTo(gw * 2.5, 0, 0, gh);
            g.quadraticCurveTo(-gw * 2.5, 0, 0, -gh);
          }
          g.closePath();
          g.fillStyle = 'rgba(14,165,233,0.20)';
          g.fill();
          g.strokeStyle = '#0284c7';
          g.lineWidth = 2.2;
          g.stroke();
          g.restore();
          label(g, glass === 'concave' ? '凹透镜' : '凸透镜', gx, axisY + gh + 14, '#0369a1', 'center', 12);
        }

        /* 晶状体 */
        var lensHalfH = ry * 0.70;
        var lensHalfW = clamp(4 + lensT / 100 * 7.5, 4, 12) * clamp(w / 640, 0.68, 1);
        g.save();
        g.beginPath();
        g.ellipse(lensX, axisY, lensHalfW, lensHalfH, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(37,99,235,0.20)';
        g.fill();
        g.strokeStyle = '#2563eb';
        g.lineWidth = 2.2;
        g.stroke();
        g.beginPath();
        g.ellipse(lensX - lensHalfW * 0.3, axisY, lensHalfW * 0.25, lensHalfH * 0.7, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,0.5)';
        g.fill();
        g.restore();

        /* 物体 */
        g.save();
        g.strokeStyle = '#f59e0b';
        g.fillStyle = '#f59e0b';
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(objX, axisY);
        g.lineTo(objX, axisY - objH + 3);
        g.stroke();
        g.beginPath();
        g.moveTo(objX, axisY - objH);
        g.lineTo(objX - 8, axisY - objH + 12);
        g.lineTo(objX + 8, axisY - objH + 12);
        g.closePath();
        g.fill();
        g.beginPath();
        g.arc(objX, axisY, 4, 0, Math.PI * 2);
        g.fillStyle = '#fff7ed';
        g.fill();
        g.strokeStyle = '#f59e0b';
        g.lineWidth = 2;
        g.stroke();
        g.restore();

        /* 像 */
        g.save();
        var imgColor = s.onRetina ? '#e11d48' : 'rgba(225,29,72,0.72)';
        g.strokeStyle = imgColor;
        g.fillStyle = imgColor;
        g.lineWidth = s.onRetina ? 4 : 3;
        g.lineCap = 'round';
        if (!s.onRetina) g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(imgX, axisY);
        g.lineTo(imgX, axisY + imgH - 3);
        g.stroke();
        g.setLineDash([]);
        g.beginPath();
        g.moveTo(imgX, axisY + imgH);
        g.lineTo(imgX - 8, axisY + imgH - 12);
        g.lineTo(imgX + 8, axisY + imgH - 12);
        g.closePath();
        g.fill();
        g.beginPath();
        g.arc(imgX, axisY, 4, 0, Math.PI * 2);
        g.fillStyle = '#fff1f2';
        g.fill();
        g.strokeStyle = imgColor;
        g.lineWidth = 2;
        g.stroke();
        g.restore();
        if (s.onRetina) {
          var pulse = 0.5 + 0.5 * Math.sin(phase * 4.2);
          g.save();
          g.beginPath();
          g.arc(imgX, axisY + imgH, 9 + pulse * 5, 0, Math.PI * 2);
          g.strokeStyle = 'rgba(225,29,72,' + (0.35 - pulse * 0.2).toFixed(2) + ')';
          g.lineWidth = 2;
          g.stroke();
          g.restore();
        }

        label(g, '物体', objX, axisY - objH - 12, '#b45309', 'center', 12);
        label(g, '晶状体', lensX, axisY + lensHalfH + 15, '#1d4ed8', 'center', 12);
        label(g, '视网膜', clamp(retinaX, 36, w - 36), axisY - ry - 11, '#be123c', 'center', 12);
        label(g, '像 · ' + (s.onRetina ? '清晰' : '模糊'), clamp(imgX + 26, 46, w - 40), Math.min(h - 12, axisY + imgH + 17), s.onRetina ? '#be123c' : '#9f1239', 'center', 12);
        label(g, '眼球成像示意', 12, 16, '#64748b', 'left', 11);
      }

      function loop(ts) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        phase += dt;
        canvasObj.redraw();
        raf = requestAnimationFrame(loop);
      }

      lensInput.addEventListener('input', function () { lensT = parseInt(lensInput.value, 10); updateUI(); });
      axialInput.addEventListener('input', function () { axialMM = parseFloat(axialInput.value); updateUI(); });
      objInput.addEventListener('input', function () { objDist = parseInt(objInput.value, 10); updateUI(); });
      eyeTabs.forEach(function (b) {
        b.addEventListener('click', function () { applyPreset(b.getAttribute('data-eye')); });
      });
      glassBtns.forEach(function (b) {
        b.addEventListener('click', function () { glass = b.getAttribute('data-glass'); updateUI(); });
      });

      canvasObj = fitCanvas(canvas, draw, 340, 330);
      updateUI();
      raf = requestAnimationFrame(loop);

      return function cleanup() {
        if (raf) cancelAnimationFrame(raf);
        if (canvasObj) canvasObj.destroy();
      };
    }
  };

  /* ============================================================
     实验 2：传染病传播与预防
     ============================================================ */
  EX.exp2 = {
    init: function (container, ctx) {
      container.innerHTML = [
        "<div class='exp-grid'>",
        "  <div class='exp-visual' style='align-self:start'>",
        "    <canvas id='exp2-canvas' role='img' aria-label='社区人群传染病传播模拟'></canvas>",
        "    <div class='exp-legend'>",
        "      <span><i class='legend-dot' style='background:#60a5fa'></i>易感</span>",
        "      <span><i class='legend-dot' style='background:#10b981'></i>已接种</span>",
        "      <span><i class='legend-dot' style='background:#ef4444'></i>感染</span>",
        "      <span><i class='legend-dot' style='background:#94a3b8'></i>康复</span>",
        "      <span><i class='legend-dot' style='background:#f97316'></i>隔离</span>",
        "      <span><i class='legend-dot' style='background:#e11d48;opacity:0.55'></i>传播链</span>",
        "      <span><i class='legend-dot' style='background:#cbd5e1'></i>未采取措施的对照曲线</span>",
        "    </div>",
        "  </div>",
        "  <div class='exp-panel'>",
        "    <div class='panel-block'>",
        "      <h3>实验控制</h3>",
        "      <div class='exp-controls'>",
        "        <div class='control'>",
        "          <div class='control-head'><span>接触频率</span><output id='exp2-contact-out'>每天接触 3 人</output></div>",
        "          <input type='range' id='exp2-contact' min='1' max='5' step='1' value='3' aria-label='每天接触人数'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>人群密度</span><output id='exp2-pop-out'>60 人</output></div>",
        "          <input type='range' id='exp2-pop' min='30' max='80' step='5' value='60' aria-label='社区人数'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>预防措施（可同时开启）</span><output id='exp2-measure-out'>未开启</output></div>",
        "          <div class='btn-row' id='exp2-measures'>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='mask' aria-pressed='false'>戴口罩</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='handwash' aria-pressed='false'>勤洗手</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='isolate' aria-pressed='false'>隔离患者</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='vaccine' aria-pressed='false'>接种疫苗</button>",
        "          </div>",
        "        </div>",
        "        <div class='btn-row'>",
        "          <button type='button' class='btn btn-primary' id='exp2-run'>开始观察</button>",
        "          <button type='button' class='btn btn-soft' id='exp2-reset'>重置</button>",
        "        </div>",
        "        <p class='note'>接触频率越高、人群越密，接触机会越多。改变人群密度会重新开始一轮观察；预防措施可以在观察中随时开关。</p>",
        "      </div>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>观察读数</h3>",
        "      <div class='readout'>",
        "        <div class='readout-item'><div class='readout-label'>现有感染人数</div><div class='readout-value' id='exp2-active'>3 <small>人</small></div></div>",
        "        <div class='readout-item'><div class='readout-label'>易感人数</div><div class='readout-value' id='exp2-sus'>57 <small>人</small></div></div>",
        "        <div class='readout-item'><div class='readout-label'>累计感染比例</div><div class='readout-value' id='exp2-ratio'>5 <small>%</small></div></div>",
        "        <div class='readout-item'><div class='readout-label'>传播趋势</div><div class='readout-value' id='exp2-trend' style='font-size:15px'>尚未开始</div></div>",
        "      </div>",
        "      <p class='note' style='margin-top:9px'>曲线记录每天的现有感染人数；灰色虚线是第一次不采取措施观察到一半以上感染时留下的对照。</p>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>实验任务</h3>",
        "      <div class='task-list'>",
        "        <div class='task' data-task='spread'><span class='task-check'></span><span>不采取任何措施，观察累计感染人数达到社区总人数的一半以上</span></div>",
        "        <div class='task' data-task='control'><span class='task-check'></span><span>同时开启至少两种预防措施，让现有感染人数从高峰回落</span></div>",
        "      </div>",
        "      <p class='note' style='margin-top:8px'>戴口罩和勤洗手能减少每次接触的传播机会；隔离患者能减少传染源；疫苗能让约七成易感者获得保护。已接种者仍可能感染，但机会更低，不计入这里的易感人数。</p>",
        "    </div>",
        "  </div>",
        "</div>"
      ].join('\n');

      var canvas = $('#exp2-canvas', container);
      var contactInput = $('#exp2-contact', container);
      var popInput = $('#exp2-pop', container);
      var contactOut = $('#exp2-contact-out', container);
      var popOut = $('#exp2-pop-out', container);
      var measureOut = $('#exp2-measure-out', container);
      var measureBtns = $$('[data-measure]', container);
      var runBtn = $('#exp2-run', container);
      var resetBtn = $('#exp2-reset', container);
      var activeEl = $('#exp2-active', container);
      var susEl = $('#exp2-sus', container);
      var ratioEl = $('#exp2-ratio', container);
      var trendEl = $('#exp2-trend', container);

      var DAY_MS = 620;
      var INFECT_DAYS = 7;
      var P0 = 0.16;
      var contactFreq = 3;
      var popN = 60;
      var measures = { mask: false, handwash: false, isolate: false, vaccine: false };
      var people = [];
      var day = 0;
      var dayAccum = 0;
      var history = [3];
      var peakActive = 3;
      var links = [];
      var running = false;
      var phase = 0;
      var lastTs = 0;
      var raf = 0;
      var canvasObj = null;
      var ghost = null;
      var ghostPeak = 0;
      var wasDone = ctx.isExperimentDone();
      var done = { spread: wasDone, control: wasDone };
      var announced = wasDone;

      function measureCount() {
        return (measures.mask ? 1 : 0) + (measures.handwash ? 1 : 0) + (measures.isolate ? 1 : 0) + (measures.vaccine ? 1 : 0);
      }

      function createPeople() {
        people = [];
        var initial = Math.min(3, popN);
        for (var i = 0; i < popN; i++) {
          var p = {
            x: 0.05 + Math.random() * 0.9,
            y: 0.05 + Math.random() * 0.9,
            angle: Math.random() * Math.PI * 2,
            jitter: Math.random(),
            state: 'S',
            vaccinated: false,
            infectedAt: -99,
            infectedDay: -1
          };
          if (i < initial) {
            p.state = 'I';
            p.infectedDay = 0;
            p.infectedAt = phase - 0.2;
          } else if (measures.vaccine && Math.random() < 0.7) {
            p.vaccinated = true;
          }
          people.push(p);
        }
      }

      function resetSim() {
        running = false;
        day = 0;
        dayAccum = 0;
        links = [];
        peakActive = 3;
        history = [3];
        createPeople();
        updateUI();
      }

      function movePeople(dt) {
        for (var i = 0; i < people.length; i++) {
          var p = people[i];
          if (measures.isolate && p.state === 'I') continue;
          var speed = 0.035 + contactFreq * 0.011 + p.jitter * 0.025;
          p.angle += (Math.random() - 0.5) * 1.4 * dt;
          p.x += Math.cos(p.angle) * speed * dt;
          p.y += Math.sin(p.angle) * speed * dt;
          if (p.x < 0.035) { p.x = 0.035; p.angle = Math.PI - p.angle; }
          if (p.x > 0.965) { p.x = 0.965; p.angle = Math.PI - p.angle; }
          if (p.y < 0.04) { p.y = 0.04; p.angle = -p.angle; }
          if (p.y > 0.96) { p.y = 0.96; p.angle = -p.angle; }
        }
      }

      function stepDay() {
        day += 1;
        var i, j, p;
        for (i = 0; i < people.length; i++) {
          p = people[i];
          if (p.state === 'I' && day - p.infectedDay >= INFECT_DAYS) p.state = 'R';
        }
        var infectors = [];
        for (i = 0; i < people.length; i++) {
          p = people[i];
          if (p.state === 'I' && !measures.isolate) infectors.push(p);
        }
        infectors.sort(function () { return Math.random() - 0.5; });
        for (i = 0; i < infectors.length; i++) {
          var src = infectors[i];
          var cands = [];
          for (j = 0; j < people.length; j++) {
            if (people[j].state === 'S') cands.push(people[j]);
          }
          if (!cands.length) break;
          cands.sort(function (a, b) {
            var da = (a.x - src.x) * (a.x - src.x) + (a.y - src.y) * (a.y - src.y);
            var db = (b.x - src.x) * (b.x - src.x) + (b.y - src.y) * (b.y - src.y);
            return da - db;
          });
          for (var c = 0; c < contactFreq; c++) {
            if (!cands.length) break;
            var limit = Math.min(cands.length, Math.max(3, Math.ceil(cands.length * 0.45)));
            var pick = Math.floor(Math.random() * limit);
            var target = cands[pick];
            cands.splice(pick, 1);
            var prob = P0;
            if (measures.mask) prob *= 0.385;
            if (measures.handwash) prob *= 0.6;
            if (target.vaccinated) prob *= 0.2;
            if (Math.random() < prob) {
              target.state = 'I';
              target.infectedDay = day;
              target.infectedAt = phase;
              links.push({ from: src, to: target, born: phase, day: day });
              if (links.length > 26) links.shift();
            }
          }
        }
        var active = 0, ever = 0;
        for (i = 0; i < people.length; i++) {
          p = people[i];
          if (p.state === 'I') active += 1;
          if (p.infectedDay >= 0) ever += 1;
        }
        history.push(active);
        if (active > peakActive) peakActive = active;
        if (measureCount() === 0 && ever / people.length >= 0.5 && !done.spread) {
          done.spread = true;
          ghost = history.slice();
          ghostPeak = peakActive;
        }
        if (measureCount() >= 2 && peakActive >= 3 && active < peakActive && day >= 1) done.control = true;
        if (active === 0) running = false;
        updateUI();
      }

      function setMeasure(key, on) {
        if (measures[key] === on) return;
        measures[key] = on;
        if (key === 'vaccine') {
          for (var i = 0; i < people.length; i++) {
            var p = people[i];
            if (p.state !== 'S') continue;
            if (on) {
              if (Math.random() < 0.7) p.vaccinated = true;
            } else {
              p.vaccinated = false;
            }
          }
        }
        updateUI();
      }

      function updateUI() {
        contactOut.textContent = '每天接触 ' + contactFreq + ' 人';
        popOut.textContent = popN + ' 人';
        var mc = measureCount();
        measureOut.textContent = mc === 0 ? '未开启' : '已开启 ' + mc + ' 项';
        measureBtns.forEach(function (b) {
          var on = !!measures[b.getAttribute('data-measure')];
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var active = 0, sus = 0, ever = 0;
        for (var i = 0; i < people.length; i++) {
          var p = people[i];
          if (p.state === 'I') active += 1;
          if (p.state === 'S' && !p.vaccinated) sus += 1;
          if (p.infectedDay >= 0) ever += 1;
        }
        activeEl.innerHTML = active + ' <small>人</small>';
        susEl.innerHTML = sus + ' <small>人</small>';
        ratioEl.innerHTML = Math.round(ever / people.length * 100) + ' <small>%</small>';
        var trend;
        if (day === 0) trend = '尚未开始';
        else if (active === 0) trend = '已结束';
        else {
          var prev = history[Math.max(0, history.length - 3)];
          if (active > prev) trend = '上升';
          else if (active < prev) trend = '下降';
          else trend = '平稳';
        }
        trendEl.textContent = trend;
        trendEl.style.color = trend === '上升' ? '#be123c' : (trend === '下降' ? '#15803d' : '#475569');
        if (running) runBtn.textContent = '暂停观察';
        else if (day === 0) runBtn.textContent = '开始观察';
        else if (active === 0) runBtn.textContent = '再观察一轮';
        else runBtn.textContent = '继续观察';
        setTask(container, 'spread', done.spread);
        setTask(container, 'control', done.control);
        if (done.spread && done.control && !announced) {
          announced = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：不采取措施时的传播和采取措施后的回落都观察到了！');
        }
      }

      function draw(g, w, h) {
        g.clearRect(0, 0, w, h);
        var simH = Math.round(h * 0.66);
        var bg = g.createLinearGradient(0, 0, 0, simH);
        bg.addColorStop(0, '#f3f9ff');
        bg.addColorStop(1, '#eef7f2');
        fillRound(g, 0, 0, w, simH, 16, bg, '#e2e8f0', 1);
        g.save();
        roundRect(g, 0, 0, w, simH, 16);
        g.clip();
        g.beginPath();
        g.ellipse(w * 0.15, simH * 0.82, w * 0.18, simH * 0.16, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(16,185,129,0.08)';
        g.fill();
        fillRound(g, w * 0.72, simH * 0.22, w * 0.12, simH * 0.5, 8, 'rgba(148,163,184,0.10)');
        fillRound(g, w * 0.86, simH * 0.32, w * 0.10, simH * 0.4, 8, 'rgba(148,163,184,0.08)');
        g.fillStyle = 'rgba(203,213,225,0.22)';
        g.fillRect(0, simH * 0.48, w, 3);
        g.restore();

        var pad = w < 480 ? 10 : 14;
        var usableW = w - pad * 2;
        var topPad = 40;
        var bottomPad = 10;
        var usableH = simH - topPad - bottomPad;
        function pos(p) { return { x: pad + p.x * usableW, y: topPad + p.y * usableH }; }
        var r = w < 480 ? 3.9 : 5;

        g.save();
        for (var li = 0; li < links.length; li++) {
          var lk = links[li];
          var age = phase - lk.born;
          var la = clamp(1 - age / 2.4, 0, 1);
          if (la <= 0) continue;
          var a = pos(lk.from);
          var b = pos(lk.to);
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.strokeStyle = 'rgba(225,29,72,' + (la * 0.55).toFixed(2) + ')';
          g.lineWidth = 1.5;
          g.setLineDash([4, 4]);
          g.stroke();
        }
        g.restore();

        for (var i = 0; i < people.length; i++) {
          var p = people[i];
          var q = pos(p);
          var flashAge = phase - p.infectedAt;
          if (p.state === 'I' && flashAge >= 0 && flashAge < 0.9) {
            var ringR = r + 3 + flashAge / 0.9 * 12;
            g.beginPath();
            g.arc(q.x, q.y, ringR, 0, Math.PI * 2);
            g.strokeStyle = 'rgba(239,68,68,' + (0.7 * (1 - flashAge / 0.9)).toFixed(2) + ')';
            g.lineWidth = 2;
            g.stroke();
          }
          if (p.state === 'I') {
            var halo = 0.5 + 0.5 * Math.sin(phase * 3.0 + i * 1.3);
            g.beginPath();
            g.arc(q.x, q.y, r + 2 + halo * 2.2, 0, Math.PI * 2);
            g.strokeStyle = 'rgba(239,68,68,' + (0.12 + halo * 0.18).toFixed(2) + ')';
            g.lineWidth = 1.6;
            g.stroke();
            g.save();
            g.shadowColor = 'rgba(239,68,68,0.55)';
            g.shadowBlur = 8;
            g.beginPath();
            g.arc(q.x, q.y, r, 0, Math.PI * 2);
            g.fillStyle = '#ef4444';
            g.fill();
            g.restore();
            if (measures.isolate) {
              g.beginPath();
              g.arc(q.x, q.y, r + 3, 0, Math.PI * 2);
              g.strokeStyle = '#f97316';
              g.lineWidth = 2;
              g.stroke();
            }
          } else if (p.state === 'R') {
            g.beginPath();
            g.arc(q.x, q.y, r, 0, Math.PI * 2);
            g.fillStyle = '#cbd5e1';
            g.fill();
          } else if (p.vaccinated) {
            g.beginPath();
            g.arc(q.x, q.y, r, 0, Math.PI * 2);
            g.fillStyle = '#10b981';
            g.fill();
            g.beginPath();
            g.arc(q.x, q.y, r * 0.38, 0, Math.PI * 2);
            g.fillStyle = 'rgba(255,255,255,0.9)';
            g.fill();
          } else {
            g.beginPath();
            g.arc(q.x, q.y, r, 0, Math.PI * 2);
            g.fillStyle = '#60a5fa';
            g.fill();
          }
        }

        fillRound(g, 12, 10, 94, 26, 13, 'rgba(255,255,255,0.93)', '#e2e8f0', 1);
        g.beginPath();
        g.arc(26, 23, 4, 0, Math.PI * 2);
        g.fillStyle = running ? '#ef4444' : '#94a3b8';
        g.fill();
        label(g, '第 ' + day + ' 天', 69, 23, '#334155', 'center', 12);

        fillRound(g, 0, simH + 4, w, h - simH - 4, 12, '#ffffff', '#e2e8f0', 1);
        label(g, '现有感染人数（人）', 12, simH + 16, '#475569', 'left', 11);
        var cLeft = 40;
        var cRight = w - 14;
        var plotTop = simH + 35;
        var plotBottom = h - 16;
        var plotW = cRight - cLeft;
        var plotH = plotBottom - plotTop;
        if (plotH < 20) return;
        var yMax = Math.max(5, peakActive, ghost ? ghostPeak : 0);
        var xMax = Math.max(10, day + 1, ghost ? ghost.length - 1 : 0);
        g.save();
        g.strokeStyle = '#eef2f7';
        g.lineWidth = 1;
        for (var gy = 0; gy <= 2; gy++) {
          var yy = plotBottom - (plotH * gy / 2);
          g.beginPath();
          g.moveTo(cLeft, yy);
          g.lineTo(cRight, yy);
          g.stroke();
        }
        g.restore();
        label(g, '0', cLeft - 9, plotBottom, '#94a3b8', 'right', 10);
        label(g, String(yMax), cLeft - 9, plotTop, '#94a3b8', 'right', 10);
        label(g, '0', cLeft, plotBottom + 10, '#94a3b8', 'center', 10);
        label(g, '第 ' + xMax + ' 天', cRight, plotBottom + 10, '#94a3b8', 'right', 10);

        function plotCurve(curve, color, width, dashed) {
          if (!curve || !curve.length) return;
          g.save();
          g.strokeStyle = color;
          g.lineWidth = width;
          g.lineJoin = 'round';
          g.lineCap = 'round';
          if (dashed) g.setLineDash([5, 4]);
          g.beginPath();
          for (var ci = 0; ci < curve.length; ci++) {
            var xx = cLeft + (ci / xMax) * plotW;
            var yv = plotBottom - (clamp(curve[ci], 0, yMax) / yMax) * plotH;
            if (ci === 0) g.moveTo(xx, yv);
            else g.lineTo(xx, yv);
          }
          g.stroke();
          g.restore();
        }
        if (ghost) plotCurve(ghost, 'rgba(148,163,184,0.8)', 2, true);
        plotCurve(history, '#ef4444', 2.6, false);
        var lastX = cLeft + (day / xMax) * plotW;
        var lastY = plotBottom - (clamp(history[history.length - 1], 0, yMax) / yMax) * plotH;
        g.beginPath();
        g.arc(lastX, lastY, 3.4, 0, Math.PI * 2);
        g.fillStyle = '#ef4444';
        g.fill();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 1.5;
        g.stroke();
      }

      function loop(ts) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.08, (ts - lastTs) / 1000);
        lastTs = ts;
        phase += dt;
        if (running) {
          dayAccum += dt * 1000;
          var guard = 0;
          while (running && dayAccum >= DAY_MS && guard < 3) {
            dayAccum -= DAY_MS;
            stepDay();
            guard += 1;
          }
          if (running) movePeople(dt);
        }
        canvasObj.redraw();
        raf = requestAnimationFrame(loop);
      }

      contactInput.addEventListener('input', function () {
        contactFreq = parseInt(contactInput.value, 10);
        updateUI();
      });
      popInput.addEventListener('input', function () {
        popN = parseInt(popInput.value, 10);
        ghost = null;
        ghostPeak = 0;
        resetSim();
      });
      measureBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          var key = b.getAttribute('data-measure');
          setMeasure(key, !measures[key]);
        });
      });
      runBtn.addEventListener('click', function () {
        if (running) {
          running = false;
          updateUI();
          return;
        }
        var activeNow = 0;
        for (var i = 0; i < people.length; i++) if (people[i].state === 'I') activeNow += 1;
        if (day > 0 && activeNow === 0) resetSim();
        running = true;
        dayAccum = 0;
        updateUI();
      });
      resetBtn.addEventListener('click', function () { resetSim(); });

      canvasObj = fitCanvas(canvas, draw, 380, 350);
      resetSim();
      raf = requestAnimationFrame(loop);

      return function cleanup() {
        if (raf) cancelAnimationFrame(raf);
        if (canvasObj) canvasObj.destroy();
      };
    }
  };

  /* ============================================================
     实验 3：生态瓶设计
     ============================================================ */
  EX.exp3 = {
    init: function (container, ctx) {
      container.innerHTML = [
        "<div class='exp-grid'>",
        "  <div class='exp-visual' style='align-self:start'>",
        "    <canvas id='exp3-canvas' role='img' aria-label='生态瓶示意图'></canvas>",
        "    <div class='exp-legend'>",
        "      <span><i class='legend-dot' style='background:#22c55e'></i>生产者（水草）</span>",
        "      <span><i class='legend-dot' style='background:#f59e0b'></i>消费者（小鱼）</span>",
        "      <span><i class='legend-dot' style='background:#a855f7'></i>分解者（微生物）</span>",
        "      <span><i class='legend-dot' style='background:#38bdf8'></i>气泡与光照</span>",
        "    </div>",
        "  </div>",
        "  <div class='exp-panel'>",
        "    <div class='panel-block'>",
        "      <h3>实验控制</h3>",
        "      <div class='exp-controls'>",
        "        <div class='control'>",
        "          <div class='control-head'><span>生产者 · 水草</span><output id='exp3-p-out'>4 株</output></div>",
        "          <div class='btn-row'>",
        "            <button type='button' class='btn btn-soft btn-sm' data-act='p-minus'>－ 减少</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-act='p-plus'>＋ 添加</button>",
        "          </div>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>消费者 · 小鱼</span><output id='exp3-c-out'>2 条</output></div>",
        "          <div class='btn-row'>",
        "            <button type='button' class='btn btn-soft btn-sm' data-act='c-minus'>－ 减少</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-act='c-plus'>＋ 添加</button>",
        "          </div>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>分解者 · 微生物</span><output id='exp3-d-out'>2 群</output></div>",
        "          <div class='btn-row'>",
        "            <button type='button' class='btn btn-soft btn-sm' data-act='d-minus'>－ 减少</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-act='d-plus'>＋ 添加</button>",
        "          </div>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>水量</span><output id='exp3-water-out'>80%</output></div>",
        "          <input type='range' id='exp3-water' min='30' max='100' step='1' value='80' aria-label='水量'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>光照</span><output id='exp3-light-out'>60%</output></div>",
        "          <input type='range' id='exp3-light' min='0' max='100' step='5' value='60' aria-label='光照强度'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>瓶口</span><output id='exp3-cap-out'>密封</output></div>",
        "          <div class='btn-row' id='exp3-cap'>",
        "            <button type='button' class='btn btn-soft btn-sm active' data-cap='sealed' aria-pressed='true'>密封</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-cap='open' aria-pressed='false'>打开瓶盖</button>",
        "          </div>",
        "        </div>",
        "        <div class='btn-row'>",
        "          <button type='button' class='btn btn-primary' id='exp3-day1'>观察 1 天</button>",
        "          <button type='button' class='btn btn-amber' id='exp3-day3'>观察 3 天</button>",
        "          <button type='button' class='btn btn-soft' id='exp3-reset'>重置生态瓶</button>",
        "        </div>",
        "        <p class='note'>调整设计后生态瓶会重新开始观察；连续稳定 3 天，说明它能在瓶内完成物质循环。敞口时水分会慢慢蒸发。</p>",
        "      </div>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>观察读数</h3>",
        "      <div class='readout'>",
        "        <div class='readout-item'><div class='readout-label'>氧气</div><div class='readout-value' id='exp3-o2'>60 <small>%</small></div></div>",
        "        <div class='readout-item'><div class='readout-label'>二氧化碳</div><div class='readout-value' id='exp3-co2'>40 <small>%</small></div></div>",
        "        <div class='readout-item'><div class='readout-label'>生物状态</div><div class='readout-value' id='exp3-health' style='font-size:15px'>良好</div></div>",
        "        <div class='readout-item'><div class='readout-label'>连续稳定</div><div class='readout-value' id='exp3-stable'>0 <small>天</small></div></div>",
        "        <div class='readout-item' style='grid-column:1/-1'><div class='readout-label'>瓶内状态</div><div class='readout-value' id='exp3-state' style='font-size:14.5px'>尚未观察</div></div>",
        "      </div>",
        "      <p class='note' style='margin-top:9px'>水草在光照下进行光合作用，吸收二氧化碳、释放氧气；小鱼和分解者呼吸时消耗氧气、释放二氧化碳。</p>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>实验任务</h3>",
        "      <div class='task-list'>",
        "        <div class='task' data-task='stable'><span class='task-check'></span><span>设计一个生态瓶，让它连续稳定 3 天</span></div>",
        "        <div class='task' data-task='imbalance'><span class='task-check'></span><span>观察一次失衡的生态瓶（如太挤、无光、缺少生产者）</span></div>",
        "      </div>",
        "      <p class='note' style='margin-top:8px'>一个稳定的生态瓶，需要生产者、消费者和分解者齐全，水量、光照合适，生物不能太挤。</p>",
        "    </div>",
        "  </div>",
        "</div>"
      ].join('\n');

      var canvas = $('#exp3-canvas', container);
      var pOut = $('#exp3-p-out', container);
      var cOut = $('#exp3-c-out', container);
      var dOut = $('#exp3-d-out', container);
      var waterInput = $('#exp3-water', container);
      var lightInput = $('#exp3-light', container);
      var waterOut = $('#exp3-water-out', container);
      var lightOut = $('#exp3-light-out', container);
      var capOut = $('#exp3-cap-out', container);
      var capBtns = $$('[data-cap]', container);
      var actBtns = $$('[data-act]', container);
      var day1Btn = $('#exp3-day1', container);
      var day3Btn = $('#exp3-day3', container);
      var resetBtn = $('#exp3-reset', container);
      var o2El = $('#exp3-o2', container);
      var co2El = $('#exp3-co2', container);
      var healthEl = $('#exp3-health', container);
      var stableEl = $('#exp3-stable', container);
      var stateEl = $('#exp3-state', container);

      var LIMITS = { producers: 8, consumers: 6, decomposers: 6 };
      var ACT = {
        'p-minus': { key: 'producers', delta: -1 },
        'p-plus': { key: 'producers', delta: 1 },
        'c-minus': { key: 'consumers', delta: -1 },
        'c-plus': { key: 'consumers', delta: 1 },
        'd-minus': { key: 'decomposers', delta: -1 },
        'd-plus': { key: 'decomposers', delta: 1 }
      };
      var design = { producers: 4, consumers: 2, decomposers: 2, water: 80, light: 60, sealed: true };
      var state = { day: 0, o2: 60, co2: 40, plant: 100, fish: 100, micro: 100, stableDays: 0, lastReasons: [], lastStatus: 'idle', observing: false, queue: 0, nextStepAt: 0 };
      var wasDone = ctx.isExperimentDone();
      var done = { stable: wasDone, imbalance: wasDone };
      var announced = wasDone;
      var raf = 0;
      var lastTs = 0;
      var phase = 0;
      var canvasObj = null;

      function resetBottle() {
        state.day = 0;
        state.o2 = 60;
        state.co2 = 40;
        state.plant = 100;
        state.fish = 100;
        state.micro = 100;
        state.stableDays = 0;
        state.lastReasons = [];
        state.lastStatus = 'idle';
        state.observing = false;
        state.queue = 0;
        state.nextStepAt = 0;
        updateUI();
      }

      function startObserve(days) {
        if (state.observing) return;
        state.observing = true;
        state.queue = days;
        state.nextStepAt = performance.now() + 260;
        updateUI();
      }

      function stepDay() {
        var p = design.producers, c = design.consumers, d = design.decomposers;
        state.day += 1;
        if (!design.sealed) {
          design.water = clamp(design.water - 2, 30, 100);
          waterInput.value = String(design.water);
        }
        var load = p * 0.7 + c * 2 + d * 0.6;
        var capacity = (design.water / 100) * 8;
        var ratio = capacity > 0 ? load / capacity : 99;
        var crowded = ratio > 1.65;
        var lf = clamp(design.light / 60, 0, 1.5);
        state.o2 = clamp(state.o2 + p * 7.0 * lf - (p * 2.0 + c * 5.0 + d * 3.0), 0, 100);
        state.co2 = clamp(state.co2 + (p * 1.5 + c * 5.5 + d * 3.5) - p * 6.2 * lf, 0, 100);
        if (!design.sealed) {
          state.o2 = state.o2 * 0.88 + 60 * 0.12;
          state.co2 = state.co2 * 0.88 + 40 * 0.12;
        }
        state.fish = clamp(state.fish - ((state.o2 < 35 ? 22 : 0) + (state.co2 > 70 ? 12 : 0) + (crowded ? 10 : 0) + (p === 0 ? 18 : 0)), 0, 100);
        state.plant = clamp(state.plant - ((design.light < 25 ? 30 : 0) + (crowded ? 6 : 0) + (state.co2 > 85 ? 6 : 0)), 0, 100);
        state.micro = clamp(state.micro - ((crowded ? 8 : 0) + (state.o2 < 15 ? 12 : 0)), 0, 100);
        var reasons = [];
        if (p === 0) reasons.push('缺少生产者，氧气得不到补充');
        if (c === 0) reasons.push('缺少消费者，物质循环不完整');
        if (d === 0) reasons.push('缺少分解者，遗体残骸难以分解');
        if (crowded) reasons.push('生物太挤，耗氧太多');
        if (design.light < 25) reasons.push('光照不足，水草难以进行光合作用');
        if (design.water < 35) reasons.push('水量太少');
        if (state.o2 < 30) reasons.push('氧气不足');
        if (state.co2 > 75) reasons.push('二氧化碳过多');
        if (Math.min(state.plant, state.fish, state.micro) < 50) reasons.push('部分生物状态变差');
        state.lastReasons = reasons;
        if (reasons.length === 0) {
          state.lastStatus = 'stable';
          state.stableDays += 1;
          if (state.stableDays >= 3) done.stable = true;
        } else {
          state.lastStatus = 'unstable';
          state.stableDays = 0;
          done.imbalance = true;
        }
        updateUI();
      }

      function finishObserve() {
        state.observing = false;
        state.queue = 0;
        updateUI();
      }

      function updateUI() {
        pOut.textContent = design.producers + ' 株';
        cOut.textContent = design.consumers + ' 条';
        dOut.textContent = design.decomposers + ' 群';
        waterInput.value = String(design.water);
        lightInput.value = String(design.light);
        waterOut.textContent = design.water + '%';
        lightOut.textContent = design.light + '%';
        capOut.textContent = design.sealed ? '密封' : '打开';
        capBtns.forEach(function (b) {
          var on = (b.getAttribute('data-cap') === 'sealed') === design.sealed;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var busy = state.observing;
        actBtns.forEach(function (b) {
          var def = ACT[b.getAttribute('data-act')];
          if (!def) return;
          var count = design[def.key];
          b.disabled = busy || (def.delta > 0 ? count >= LIMITS[def.key] : count <= 0);
        });
        waterInput.disabled = busy;
        lightInput.disabled = busy;
        capBtns.forEach(function (b) { b.disabled = busy; });
        day1Btn.disabled = busy;
        day3Btn.disabled = busy;
        resetBtn.disabled = false;

        o2El.innerHTML = Math.round(state.o2) + ' <small>%</small>';
        co2El.innerHTML = Math.round(state.co2) + ' <small>%</small>';
        var minH = Math.min(state.plant, state.fish, state.micro);
        var healthText = minH >= 75 ? '良好' : (minH >= 50 ? '一般' : '变差');
        healthEl.textContent = healthText;
        healthEl.style.color = minH >= 75 ? '#15803d' : (minH >= 50 ? '#b45309' : '#be123c');
        stableEl.innerHTML = state.stableDays + ' <small>天</small>';
        if (busy) stateEl.textContent = state.day > 0 ? '观察中…（第 ' + state.day + ' 天）' : '观察中…';
        else if (state.day === 0) stateEl.textContent = '尚未观察';
        else if (state.lastStatus === 'stable') stateEl.textContent = '生态瓶稳定';
        else stateEl.textContent = '失衡：' + state.lastReasons.slice(0, 2).join('；');
        stateEl.style.color = busy ? '#1d4ed8' : (state.lastStatus === 'stable' && state.day > 0 ? '#15803d' : (state.lastStatus === 'unstable' ? '#be123c' : '#475569'));

        setTask(container, 'stable', done.stable);
        setTask(container, 'imbalance', done.imbalance);
        if (done.stable && done.imbalance && !announced) {
          announced = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：生态瓶稳定运行，也见过它失衡的样子了！');
        }
      }

      function draw(g, w, h) {
        g.clearRect(0, 0, w, h);
        var bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#f7fbff');
        bg.addColorStop(1, '#eef7f1');
        roundRect(g, 0, 0, w, h, 16);
        g.fillStyle = bg;
        g.fill();

        var jarW = Math.min(w * 0.56, 255);
        var jarH = Math.min(h * 0.72, jarW * 1.5);
        var cx = w * 0.5;
        var left = cx - jarW / 2;
        var top = h - 18 - jarH;
        var bottom = h - 18;
        var neckH = Math.min(24, jarH * 0.10);
        var bodyTop = top + neckH;
        var bodyH = bottom - bodyTop;
        var neckW = jarW * 0.46;
        var neckX = cx - neckW / 2;
        var innerPad = 5;
        var innerLeft = left + innerPad;
        var innerRight = left + jarW - innerPad;
        var innerTop = bodyTop + innerPad;
        var innerBottom = bottom - innerPad - 2;
        var innerW = innerRight - innerLeft;
        var innerH = innerBottom - innerTop;
        var sandH = Math.max(16, innerH * 0.11);
        var sandTop = innerBottom - sandH;
        var waterFrac = 0.32 + 0.52 * (design.water / 100);
        var waterTop = innerBottom - waterFrac * innerH;
        if (waterTop < innerTop + 8) waterTop = innerTop + 8;
        var light = design.light / 100;
        var health = Math.min(state.plant, state.fish, state.micro) / 100;

        /* 太阳与光照 */
        var sunX = w - 34;
        var sunY = 32;
        g.save();
        var sunGlow = g.createRadialGradient(sunX, sunY, 2, sunX, sunY, 38);
        sunGlow.addColorStop(0, 'rgba(253,224,71,' + (0.25 + 0.35 * light).toFixed(2) + ')');
        sunGlow.addColorStop(1, 'rgba(253,224,71,0)');
        g.fillStyle = sunGlow;
        g.beginPath();
        g.arc(sunX, sunY, 38, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(sunX, sunY, 12, 0, Math.PI * 2);
        g.fillStyle = light > 0.2 ? '#facc15' : '#e2e8f0';
        g.fill();
        g.strokeStyle = light > 0.2 ? '#eab308' : '#cbd5e1';
        g.lineWidth = 2;
        g.stroke();
        for (var ri = 0; ri < 10; ri++) {
          var ang = ri * Math.PI / 5 + phase * 0.15;
          var r1 = 16;
          var r2 = 18 + light * 13 + Math.sin(phase * 2 + ri) * 1.5;
          g.beginPath();
          g.moveTo(sunX + Math.cos(ang) * r1, sunY + Math.sin(ang) * r1);
          g.lineTo(sunX + Math.cos(ang) * r2, sunY + Math.sin(ang) * r2);
          g.strokeStyle = 'rgba(234,179,8,' + (0.25 + 0.55 * light).toFixed(2) + ')';
          g.lineWidth = 2;
          g.lineCap = 'round';
          g.stroke();
        }
        g.restore();
        if (light > 0.02) {
          g.save();
          g.globalCompositeOperation = 'lighter';
          var beamAlpha = 0.05 + 0.10 * light;
          for (var bi = 0; bi < 3; bi++) {
            var off = (bi - 1) * jarW * 0.28;
            g.beginPath();
            g.moveTo(sunX - 10, sunY + 6);
            g.lineTo(cx + off - 22, top + 20);
            g.lineTo(cx + off + 22, top + 26);
            g.closePath();
            g.fillStyle = 'rgba(253,230,138,' + beamAlpha.toFixed(2) + ')';
            g.fill();
          }
          g.restore();
        }

        /* 瓶颈与瓶身 */
        fillRound(g, neckX, top, neckW, neckH + 8, 9, 'rgba(255,255,255,0.55)', '#94a3b8', 2);
        roundRect(g, left, bodyTop, jarW, bodyH, Math.min(26, jarW * 0.16));
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.fill();
        g.strokeStyle = '#94a3b8';
        g.lineWidth = 2.4;
        g.stroke();

        /* 瓶内 */
        g.save();
        roundRect(g, innerLeft, innerTop, innerW, innerH, Math.min(22, innerW * 0.14));
        g.clip();
        g.fillStyle = 'rgba(224,242,254,0.55)';
        g.fillRect(innerLeft, innerTop, innerW, innerH);
        var wc = mixRgb([56, 189, 248], [132, 153, 74], 1 - health);
        var waterGrad = g.createLinearGradient(0, waterTop, 0, innerBottom);
        waterGrad.addColorStop(0, rgba(mixRgb(wc, [255, 255, 255], 0.38), 0.72));
        waterGrad.addColorStop(1, rgba(mixRgb(wc, [15, 118, 110], 0.25), 0.78));
        g.fillStyle = waterGrad;
        g.fillRect(innerLeft, waterTop, innerW, innerBottom - waterTop);
        g.beginPath();
        g.moveTo(innerLeft, waterTop);
        for (var wx = innerLeft; wx <= innerRight; wx += 6) {
          g.lineTo(wx, waterTop + Math.sin(wx * 0.08 + phase * 1.6) * 2.2);
        }
        g.lineTo(innerRight, waterTop + 4);
        g.lineTo(innerLeft, waterTop + 4);
        g.closePath();
        g.fillStyle = 'rgba(255,255,255,0.32)';
        g.fill();

        /* 沙层 */
        g.beginPath();
        g.moveTo(innerLeft, innerBottom);
        g.lineTo(innerLeft, sandTop + 2);
        for (var sx = innerLeft; sx <= innerRight; sx += 8) {
          g.lineTo(sx, sandTop + Math.sin(sx * 0.11 + 1.2) * 2.4);
        }
        g.lineTo(innerRight, innerBottom);
        g.closePath();
        var sandGrad = g.createLinearGradient(0, sandTop, 0, innerBottom);
        sandGrad.addColorStop(0, '#f3dfb7');
        sandGrad.addColorStop(1, '#d8b787');
        g.fillStyle = sandGrad;
        g.fill();
        for (var si = 0; si < 18; si++) {
          var sdx = innerLeft + ((si * 37 + 11) % 100) / 100 * innerW;
          var sdy = sandTop + 6 + ((si * 23 + 7) % 100) / 100 * Math.max(2, sandH - 8);
          g.beginPath();
          g.arc(sdx, sdy, 1.4 + (si % 3) * 0.4, 0, Math.PI * 2);
          g.fillStyle = si % 2 ? 'rgba(146,110,63,0.35)' : 'rgba(255,255,255,0.5)';
          g.fill();
        }

        /* 分解者 */
        var dCount = design.decomposers;
        for (var di = 0; di < dCount; di++) {
          var dbx = innerLeft + (di + 0.5) / Math.max(1, dCount) * innerW + Math.sin(phase * 1.2 + di) * 4;
          var dby = sandTop + 2 + Math.sin(phase * 1.7 + di * 1.3) * 2;
          for (var dk = 0; dk < 3; dk++) {
            var ang2 = phase * 0.8 + di + dk * 2.1;
            var dx = dbx + Math.cos(ang2) * (4 + dk * 2);
            var dy = dby + Math.sin(ang2) * 2.6 - dk * 2.2;
            g.beginPath();
            g.arc(dx, dy, 2.2 + (dk % 2) * 0.6, 0, Math.PI * 2);
            g.fillStyle = 'rgba(168,85,247,' + (0.55 + 0.3 * health).toFixed(2) + ')';
            g.fill();
          }
        }

        /* 生产者（水草） */
        var pCount = design.producers;
        var plantX = [];
        for (var pi = 0; pi < pCount; pi++) {
          var px = innerLeft + innerW * (0.10 + (pi + 0.5) / Math.max(1, pCount) * 0.80);
          plantX.push(px);
          var maxLen = Math.max(12, sandTop - waterTop - 10);
          var len = maxLen * (0.62 + 0.30 * ((pi * 37 % 10) / 10));
          var sway = Math.sin(phase * 1.25 + pi * 0.9) * (0.10 + 0.05 * light);
          var topX = px + sway * len;
          var topY = sandTop - len;
          var plantC = mixRgb([34, 197, 94], [163, 132, 74], clamp(1 - state.plant / 100, 0, 0.85));
          g.save();
          g.strokeStyle = rgba(plantC, 0.95);
          g.lineWidth = 3.2;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(px, sandTop + 2);
          g.quadraticCurveTo(px + sway * len * 0.35, sandTop - len * 0.55, topX, topY);
          g.stroke();
          for (var li = 1; li <= 4; li++) {
            var tt = li / 5;
            var lx = px + (topX - px) * tt + sway * len * 0.25 * Math.sin(tt * 3);
            var ly = sandTop + 2 + (topY - (sandTop + 2)) * tt;
            var side = li % 2 === 0 ? 1 : -1;
            g.beginPath();
            g.ellipse(lx + side * 7, ly - 2, 8, 3.2, side * -0.55, 0, Math.PI * 2);
            g.fillStyle = rgba(mixRgb(plantC, [190, 242, 100], 0.25), 0.95);
            g.fill();
          }
          g.restore();
        }

        /* 气泡 */
        var bubbleCount = Math.round(pCount * 1.6 * light);
        for (var bk = 0; bk < bubbleCount; bk++) {
          var srcX = plantX.length ? plantX[bk % plantX.length] : innerLeft + innerW * 0.5;
          var t = (phase * 0.32 + bk * 0.137) % 1;
          var by = sandTop - 8 - t * Math.max(10, sandTop - waterTop - 16);
          var bx = srcX + Math.sin(t * 9 + bk) * 5;
          g.beginPath();
          g.arc(bx, by, 1.5 + (bk % 3) * 0.6, 0, Math.PI * 2);
          g.strokeStyle = 'rgba(255,255,255,' + (0.75 - t * 0.5).toFixed(2) + ')';
          g.lineWidth = 1.2;
          g.stroke();
          g.fillStyle = 'rgba(186,230,253,' + (0.25 * (1 - t)).toFixed(2) + ')';
          g.fill();
        }

        /* 消费者（小鱼） */
        var fCount = design.consumers;
        var waterDepth = sandTop - waterTop;
        for (var fi = 0; fi < fCount; fi++) {
          var lane = (fi + 0.5) / Math.max(1, fCount);
          var fx = innerLeft + 16 + (0.5 + 0.5 * Math.sin(phase * (0.55 + 0.07 * fi) + fi * 1.7)) * (innerW - 32);
          var fy = waterTop + 16 + lane * Math.max(8, waterDepth - 34) + Math.sin(phase * 1.4 + fi) * 3;
          var dir = Math.cos(phase * (0.55 + 0.07 * fi) + fi * 1.7) >= 0 ? 1 : -1;
          var alive = state.fish >= 45;
          var fcol = alive ? ['#f59e0b', '#fb923c', '#f472b6', '#fbbf24'][fi % 4] : '#b7a58c';
          var fs = clamp(innerW * 0.055, 6, 10);
          g.save();
          g.translate(fx, fy);
          g.scale(dir, 1);
          g.globalAlpha = alive ? 1 : 0.55;
          g.beginPath();
          g.ellipse(0, 0, fs, fs * 0.55, 0, 0, Math.PI * 2);
          g.fillStyle = fcol;
          g.fill();
          g.beginPath();
          g.moveTo(-fs * 0.85, 0);
          g.lineTo(-fs * 1.6, -fs * 0.6);
          g.lineTo(-fs * 1.6, fs * 0.6);
          g.closePath();
          g.fillStyle = fcol;
          g.fill();
          g.beginPath();
          g.arc(fs * 0.45, -fs * 0.15, fs * 0.16, 0, Math.PI * 2);
          g.fillStyle = '#0f172a';
          g.fill();
          g.restore();
        }

        /* 玻璃反光 */
        g.fillStyle = 'rgba(255,255,255,0.22)';
        roundRect(g, innerLeft + 6, innerTop + 8, Math.max(5, innerW * 0.055), innerH * 0.58, 5);
        g.fill();
        g.restore();

        /* 瓶盖 / 敞口 */
        if (design.sealed) {
          var capW = neckW + 14;
          var capX = cx - capW / 2;
          var capY = top - 9;
          var capGrad = g.createLinearGradient(0, capY, 0, capY + 16);
          capGrad.addColorStop(0, '#64748b');
          capGrad.addColorStop(1, '#334155');
          fillRound(g, capX, capY, capW, 16, 6, capGrad, '#334155', 1.2);
          fillRound(g, capX + 5, capY + 3, capW - 10, 3, 2, 'rgba(255,255,255,0.28)');
        } else {
          fillRound(g, neckX, top - 3, neckW, 8, 4, 'rgba(255,255,255,0.75)', '#94a3b8', 2);
          g.save();
          g.strokeStyle = 'rgba(56,189,248,0.45)';
          g.lineWidth = 1.6;
          g.setLineDash([3, 4]);
          for (var vi = 0; vi < 2; vi++) {
            var vx = cx - 10 + vi * 20;
            var vy = top - 16 - ((phase * 8 + vi * 9) % 9);
            g.beginPath();
            g.moveTo(vx - 5, vy);
            g.quadraticCurveTo(vx, vy - 5, vx + 5, vy);
            g.stroke();
          }
          g.restore();
        }
        g.save();
        g.strokeStyle = 'rgba(255,255,255,0.6)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(left + 8, bodyTop + 22);
        g.lineTo(left + 8, bottom - 28);
        g.stroke();
        g.restore();

        /* 顶部信息 */
        fillRound(g, 12, 10, 96, 26, 13, 'rgba(255,255,255,0.93)', '#e2e8f0', 1);
        label(g, '第 ' + state.day + ' 天', 60, 23, '#334155', 'center', 12);
        var statusText = '尚未观察';
        var statusColor = '#64748b';
        var statusBg = 'rgba(255,255,255,0.9)';
        var statusStroke = '#e2e8f0';
        if (state.observing) {
          statusText = '观察中…';
          statusColor = '#1d4ed8';
          statusStroke = '#bfdbfe';
        } else if (state.day > 0 && state.lastStatus === 'stable') {
          statusText = '生态瓶稳定';
          statusColor = '#15803d';
          statusBg = 'rgba(220,252,231,0.95)';
          statusStroke = '#86efac';
        } else if (state.day > 0 && state.lastStatus === 'unstable') {
          statusText = '生态瓶失衡';
          statusColor = '#be123c';
          statusBg = 'rgba(255,228,230,0.95)';
          statusStroke = '#fda4af';
        }
        var stW = Math.max(78, statusText.length * 13 + 22);
        fillRound(g, 12, 41, stW, 24, 12, statusBg, statusStroke, 1);
        label(g, statusText, 12 + stW / 2, 53, statusColor, 'center', 12);
      }

      function loop(ts) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        phase += dt;
        if (state.observing && ts >= state.nextStepAt) {
          if (state.queue > 0) {
            stepDay();
            state.queue -= 1;
            if (state.queue > 0) state.nextStepAt = ts + 520;
            else finishObserve();
          }
        }
        canvasObj.redraw();
        raf = requestAnimationFrame(loop);
      }

      actBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          if (state.observing) return;
          var def = ACT[b.getAttribute('data-act')];
          if (!def) return;
          design[def.key] = clamp(design[def.key] + def.delta, 0, LIMITS[def.key]);
          resetBottle();
        });
      });
      waterInput.addEventListener('input', function () {
        if (state.observing) return;
        design.water = parseInt(waterInput.value, 10);
        resetBottle();
      });
      lightInput.addEventListener('input', function () {
        if (state.observing) return;
        design.light = parseInt(lightInput.value, 10);
        resetBottle();
      });
      capBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          if (state.observing) return;
          design.sealed = b.getAttribute('data-cap') === 'sealed';
          resetBottle();
        });
      });
      day1Btn.addEventListener('click', function () { startObserve(1); });
      day3Btn.addEventListener('click', function () { startObserve(3); });
      resetBtn.addEventListener('click', function () { resetBottle(); });

      canvasObj = fitCanvas(canvas, draw, 360, 330);
      resetBottle();
      raf = requestAnimationFrame(loop);

      return function cleanup() {
        if (raf) cancelAnimationFrame(raf);
        if (canvasObj) canvasObj.destroy();
      };
    }
  };

  /* ============================================================
     实验 4：人类活动与生态安全
     ============================================================ */
  EX.exp4 = {
    init: function (container, ctx) {
      container.innerHTML = [
        "<div class='exp-grid'>",
        "  <div class='exp-visual' style='align-self:start'>",
        "    <canvas id='exp4-canvas' role='img' aria-label='人类活动影响下的森林、城市与河流'></canvas>",
        "    <div class='exp-legend'>",
        "      <span><i class='legend-dot' style='background:#16a34a'></i>森林</span>",
        "      <span><i class='legend-dot' style='background:#0ea5e9'></i>河流</span>",
        "      <span><i class='legend-dot' style='background:#94a3b8'></i>城市</span>",
        "      <span><i class='legend-dot' style='background:#f59e0b'></i>天空与生物</span>",
        "    </div>",
        "  </div>",
        "  <div class='exp-panel'>",
        "    <div class='panel-block'>",
        "      <h3>实验控制</h3>",
        "      <div class='exp-controls'>",
        "        <div class='control'>",
        "          <div class='control-head'><span>人口规模</span><output id='exp4-pop-out'>70</output></div>",
        "          <input type='range' id='exp4-pop' min='20' max='100' step='5' value='70' aria-label='人口规模（相对值）'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>森林砍伐</span><output id='exp4-defor-out'>35%</output></div>",
        "          <input type='range' id='exp4-defor' min='0' max='100' step='5' value='35' aria-label='森林砍伐强度'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>污染排放</span><output id='exp4-poll-out'>45%</output></div>",
        "          <input type='range' id='exp4-poll' min='0' max='100' step='5' value='45' aria-label='污染排放强度'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>治理投入</span><output id='exp4-gov-out'>25%</output></div>",
        "          <input type='range' id='exp4-gov' min='0' max='100' step='5' value='25' aria-label='治理投入'>",
        "        </div>",
        "        <div class='control'>",
        "          <div class='control-head'><span>保护措施（可同时开启）</span><output id='exp4-measure-out'>未开启</output></div>",
        "          <div class='btn-row' id='exp4-measures'>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='plant' aria-pressed='false'>植树造林</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='wetland' aria-pressed='false'>保护湿地</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='sort' aria-pressed='false'>垃圾分类</button>",
        "            <button type='button' class='btn btn-soft btn-sm' data-measure='clean' aria-pressed='false'>清洁能源</button>",
        "          </div>",
        "        </div>",
        "        <p class='note'>滑块是相对值，用来看趋势，不是真实统计数据。人口越多、砍伐和排放越大，生态压力越大；治理投入和保护措施能帮助指标回升。</p>",
        "      </div>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>观察读数</h3>",
        "      <div class='readout'>",
        "        <div class='readout-item'><div class='readout-label'>森林覆盖率</div><div class='readout-value' id='exp4-forest'>—</div></div>",
        "        <div class='readout-item'><div class='readout-label'>空气质量</div><div class='readout-value' id='exp4-air'>—</div></div>",
        "        <div class='readout-item'><div class='readout-label'>水质</div><div class='readout-value' id='exp4-water'>—</div></div>",
        "        <div class='readout-item'><div class='readout-label'>生物多样性</div><div class='readout-value' id='exp4-bio'>—</div></div>",
        "        <div class='readout-item' style='grid-column:1/-1'><div class='readout-label'>生态安全指数</div><div class='readout-value' id='exp4-index' style='font-size:19px'>—</div></div>",
        "      </div>",
        "      <p class='note' style='margin-top:9px'>空气质量、水质和生物多样性按 0–100 的相对水平表示；生态安全指数由森林、空气、水质和生物多样性综合得到，75 以上为良好。</p>",
        "    </div>",
        "    <div class='panel-block'>",
        "      <h3>实验任务</h3>",
        "      <div class='task-list'>",
        "        <div class='task' data-task='decline'><span class='task-check'></span><span>不开启保护措施，把生态安全指数降到 50 以下</span></div>",
        "        <div class='task' data-task='recover'><span class='task-check'></span><span>开启至少 3 项保护措施，让生态安全指数回升到 75 以上（良好）</span></div>",
        "      </div>",
        "      <p class='note' style='margin-top:8px'>可以把人口、砍伐、排放往上调，观察指标下降；再配合保护措施、治理投入，以及适当降低压力，让指数回升。</p>",
        "    </div>",
        "  </div>",
        "</div>"
      ].join('\n');

      var canvas = $('#exp4-canvas', container);
      var popInput = $('#exp4-pop', container);
      var deforInput = $('#exp4-defor', container);
      var pollInput = $('#exp4-poll', container);
      var govInput = $('#exp4-gov', container);
      var popOut = $('#exp4-pop-out', container);
      var deforOut = $('#exp4-defor-out', container);
      var pollOut = $('#exp4-poll-out', container);
      var govOut = $('#exp4-gov-out', container);
      var measureOut = $('#exp4-measure-out', container);
      var measureBtns = $$('[data-measure]', container);
      var forestEl = $('#exp4-forest', container);
      var airEl = $('#exp4-air', container);
      var waterEl = $('#exp4-water', container);
      var bioEl = $('#exp4-bio', container);
      var indexEl = $('#exp4-index', container);

      var pop = 70;
      var defor = 35;
      var poll = 45;
      var gov = 25;
      var measures = { plant: false, wetland: false, sort: false, clean: false };
      var wasDone = ctx.isExperimentDone();
      var done = { decline: wasDone, recover: wasDone };
      var announced = wasDone;
      var phase = 0;
      var lastTs = 0;
      var raf = 0;
      var canvasObj = null;

      function measureCount() {
        return (measures.plant ? 1 : 0) + (measures.wetland ? 1 : 0) + (measures.sort ? 1 : 0) + (measures.clean ? 1 : 0);
      }

      function calc() {
        var p = pop / 100;
        var d = defor / 100;
        var pol = poll / 100;
        var gv = gov / 100;
        var forest = clamp(88 - 60 * d - 18 * p + 10 * gv + (measures.plant ? 16 : 0) + (measures.wetland ? 4 : 0) + (measures.sort ? 3 : 0), 5, 96);
        var air = clamp(92 - 55 * pol - 12 * p - 6 * d + 10 * gv + (measures.clean ? 18 : 0) + (measures.plant ? 8 : 0) + (measures.sort ? 6 : 0) + (measures.wetland ? 3 : 0), 5, 98);
        var water = clamp(90 - 42 * pol - 10 * d - 10 * p + 12 * gv + (measures.wetland ? 18 : 0) + (measures.sort ? 14 : 0) + (measures.clean ? 6 : 0) + (measures.plant ? 5 : 0), 5, 98);
        var bio = clamp(45 + 0.30 * forest + 0.15 * water + 0.10 * air + 5 * gv - 10 * p - 10 * d + (measures.plant ? 7 : 0) + (measures.wetland ? 9 : 0) + (measures.sort ? 4 : 0) + (measures.clean ? 4 : 0), 5, 96);
        var index = 0.30 * forest + 0.25 * air + 0.25 * water + 0.20 * bio;
        return { forest: forest, air: air, water: water, bio: bio, index: index };
      }

      function grade(v) {
        if (v >= 75) return '良好';
        if (v >= 60) return '一般';
        if (v >= 40) return '较差';
        return '差';
      }
      function valColor(v) {
        if (v >= 75) return '#15803d';
        if (v >= 60) return '#b45309';
        return '#be123c';
      }

      function updateUI() {
        popOut.textContent = String(pop);
        deforOut.textContent = defor + '%';
        pollOut.textContent = poll + '%';
        govOut.textContent = gov + '%';
        var mc = measureCount();
        measureOut.textContent = mc === 0 ? '未开启' : '已开启 ' + mc + ' 项';
        measureBtns.forEach(function (b) {
          var on = !!measures[b.getAttribute('data-measure')];
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var c = calc();
        forestEl.innerHTML = Math.round(c.forest) + ' <small>%</small>';
        airEl.innerHTML = Math.round(c.air) + ' <small>/100</small>';
        waterEl.innerHTML = Math.round(c.water) + ' <small>/100</small>';
        bioEl.innerHTML = Math.round(c.bio) + ' <small>/100</small>';
        forestEl.style.color = valColor(c.forest);
        airEl.style.color = valColor(c.air);
        waterEl.style.color = valColor(c.water);
        bioEl.style.color = valColor(c.bio);
        indexEl.style.color = valColor(c.index);
        indexEl.innerHTML = Math.round(c.index) + " <small style='font-size:13px'>（" + grade(c.index) + '）</small>';
        if (mc === 0 && c.index < 50) done.decline = true;
        if (mc >= 3 && c.index >= 75) done.recover = true;
        setTask(container, 'decline', done.decline);
        setTask(container, 'recover', done.recover);
        if (done.decline && done.recover && !announced) {
          announced = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：看到了生态指标下降，也通过保护措施让生态安全指数回到了良好水平！');
        }
      }

      function draw(g, w, h) {
        var c = calc();
        var m = measures;
        var pNorm = pop / 100;
        var smog = clamp(1 - c.air / 100, 0, 1);
        g.clearRect(0, 0, w, h);
        g.save();
        roundRect(g, 0, 0, w, h, 16);
        g.clip();

        var horizon = h * 0.50;
        var sky = g.createLinearGradient(0, 0, 0, horizon + 12);
        sky.addColorStop(0, rgba(mixRgb([147, 197, 253], [176, 180, 172], smog * 0.85), 1));
        sky.addColorStop(1, rgba(mixRgb([224, 242, 254], [223, 217, 205], smog * 0.85), 1));
        g.fillStyle = sky;
        g.fillRect(0, 0, w, horizon + 12);

        /* 太阳 */
        var sunX = w * 0.86;
        var sunY = h * 0.125;
        var sunR = clamp(w * 0.032, 11, 20);
        g.save();
        var glow = g.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunR * 3.4);
        glow.addColorStop(0, 'rgba(254,240,138,' + (0.55 - smog * 0.3).toFixed(2) + ')');
        glow.addColorStop(1, 'rgba(254,240,138,0)');
        g.fillStyle = glow;
        g.beginPath();
        g.arc(sunX, sunY, sunR * 3.4, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        g.fillStyle = rgba(mixRgb([253, 224, 71], [208, 200, 178], smog * 0.7), 1);
        g.fill();
        for (var sr = 0; sr < 8; sr++) {
          var sa = sr * Math.PI / 4 + phase * 0.1;
          g.beginPath();
          g.moveTo(sunX + Math.cos(sa) * (sunR + 5), sunY + Math.sin(sa) * (sunR + 5));
          g.lineTo(sunX + Math.cos(sa) * (sunR + 11), sunY + Math.sin(sa) * (sunR + 11));
          g.strokeStyle = 'rgba(250,204,21,' + (0.6 - smog * 0.35).toFixed(2) + ')';
          g.lineWidth = 2;
          g.lineCap = 'round';
          g.stroke();
        }
        g.restore();

        /* 云 */
        var cloudC = mixRgb([255, 255, 255], [190, 186, 176], smog * 0.75);
        for (var ci = 0; ci < 3; ci++) {
          var cxp = ((ci * w * 0.30 + w * 0.05 + phase * (5 + ci * 2)) % (w + 140)) - 70;
          var cyp = h * (0.15 + ci * 0.05);
          g.save();
          g.fillStyle = rgba(cloudC, 0.55 - smog * 0.2);
          g.beginPath();
          g.ellipse(cxp, cyp, 30, 11, 0, 0, Math.PI * 2);
          g.ellipse(cxp - 18, cyp + 3, 18, 8, 0, 0, Math.PI * 2);
          g.ellipse(cxp + 20, cyp + 2, 20, 9, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }

        /* 远山 */
        var hillC = mixRgb([110, 190, 150], [188, 172, 132], clamp(1 - c.forest / 100, 0, 1) * 0.7);
        g.save();
        g.fillStyle = rgba(hillC, 0.62);
        g.beginPath();
        g.moveTo(0, horizon + 14);
        g.quadraticCurveTo(w * 0.16, horizon - h * 0.09, w * 0.36, horizon + 6);
        g.quadraticCurveTo(w * 0.52, horizon - h * 0.055, w * 0.72, horizon + 10);
        g.quadraticCurveTo(w * 0.86, horizon - h * 0.035, w, horizon + 4);
        g.lineTo(w, horizon + 36);
        g.lineTo(0, horizon + 36);
        g.closePath();
        g.fill();
        g.restore();

        /* 地面 */
        var bald = clamp(1 - c.forest / 100, 0, 1) * 0.75;
        var groundGrad = g.createLinearGradient(0, horizon + 6, 0, h);
        groundGrad.addColorStop(0, rgba(mixRgb([187, 247, 208], [230, 216, 176], bald), 1));
        groundGrad.addColorStop(1, rgba(mixRgb([134, 239, 172], [184, 170, 118], bald), 1));
        g.fillStyle = groundGrad;
        g.fillRect(0, horizon + 8, w, h - horizon - 8);

        /* 河流 */
        var riverThick = h * 0.13;
        function riverY(x) {
          var t = x / w;
          return h * (0.725 + 0.028 * Math.sin(t * Math.PI * 1.15)) + (t - 0.5) * h * 0.035;
        }
        var waterTopC = mixRgb([125, 211, 252], [160, 166, 92], 1 - c.water / 100);
        var waterBotC = mixRgb([56, 189, 248], [112, 128, 72], 1 - c.water / 100);
        var riverGrad = g.createLinearGradient(0, h * 0.70, 0, h * 0.90);
        riverGrad.addColorStop(0, rgba(waterTopC, 0.96));
        riverGrad.addColorStop(1, rgba(waterBotC, 0.96));
        g.save();
        g.beginPath();
        for (var rx = 0; rx <= w; rx += 8) {
          if (rx === 0) g.moveTo(rx, riverY(rx));
          else g.lineTo(rx, riverY(rx));
        }
        g.lineTo(w, riverY(w) + riverThick);
        for (var rx2 = w; rx2 >= 0; rx2 -= 8) {
          g.lineTo(rx2, riverY(rx2) + riverThick);
        }
        g.closePath();
        g.fillStyle = riverGrad;
        g.fill();
        g.clip();
        g.strokeStyle = 'rgba(255,255,255,0.45)';
        g.lineWidth = 1.8;
        g.setLineDash([12, 18]);
        g.lineDashOffset = -phase * 26;
        for (var rl = 0; rl < 3; rl++) {
          g.beginPath();
          for (var rx3 = 0; rx3 <= w; rx3 += 10) {
            var yy = riverY(rx3) + riverThick * (0.28 + rl * 0.22) + Math.sin(rx3 * 0.03 + phase * 1.2 + rl) * 2;
            if (rx3 === 0) g.moveTo(rx3, yy);
            else g.lineTo(rx3, yy);
          }
          g.stroke();
        }
        g.restore();

        /* 清洁能源：风力发电机 */
        if (m.clean) {
          for (var ti = 0; ti < 2; ti++) {
            var tbx = w * (0.565 + ti * 0.042);
            var tby = h * 0.66;
            var th = h * 0.16;
            g.save();
            g.strokeStyle = '#64748b';
            g.lineWidth = 2.2;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(tbx, tby);
            g.lineTo(tbx, tby - th);
            g.stroke();
            g.beginPath();
            g.arc(tbx, tby - th, 2.6, 0, Math.PI * 2);
            g.fillStyle = '#f8fafc';
            g.fill();
            g.strokeStyle = '#475569';
            g.lineWidth = 2;
            for (var tb = 0; tb < 3; tb++) {
              var ta = phase * 1.8 + tb * Math.PI * 2 / 3 + ti * 0.6;
              g.beginPath();
              g.moveTo(tbx, tby - th);
              g.lineTo(tbx + Math.cos(ta) * th * 0.34, tby - th + Math.sin(ta) * th * 0.34);
              g.stroke();
            }
            g.restore();
          }
        }

        /* 森林：树木与树桩 */
        var forestArea = clamp(1 - c.forest / 100, 0, 1);
        var treeCount = Math.round(clamp(c.forest, 0, 100) / 100 * 24);
        var stumpCount = Math.round(clamp(defor, 0, 100) / 100 * 8);
        var items = [];
        for (var k = 0; k < 24; k++) {
          var idx = (k * 7 + 3) % 24;
          var col = idx % 6;
          var row = Math.floor(idx / 6);
          if (k < treeCount) items.push({ kind: 'tree', col: col, row: row });
          else if (k < treeCount + stumpCount) items.push({ kind: 'stump', col: col, row: row });
        }
        items.sort(function (a, b) { return a.row - b.row || a.col - b.col; });
        for (var it = 0; it < items.length; it++) {
          var item = items[it];
          var baseX = w * (0.06 + item.col * 0.093);
          var baseY = h * (0.60 + item.row * 0.035);
          if (item.kind === 'stump') {
            var sw = clamp(w * 0.008, 3, 5.5);
            fillRound(g, baseX - sw / 2, baseY - h * 0.022, sw, h * 0.022, 1.5, '#8b5e3c');
            g.beginPath();
            g.ellipse(baseX, baseY - h * 0.022, sw * 0.62, sw * 0.24, 0, 0, Math.PI * 2);
            g.fillStyle = '#d6b48a';
            g.fill();
          } else {
            var treeH = h * (0.080 + item.row * 0.007);
            var trunkW = clamp(w * 0.007, 2.6, 4.5);
            var sway = Math.sin(phase * 1.1 + item.col * 1.3 + item.row * 0.7) * treeH * 0.06;
            var tx = baseX + sway;
            fillRound(g, baseX - trunkW / 2, baseY - treeH * 0.52, trunkW, treeH * 0.52, 1.5, '#8b5e3c');
            var palette = [[22, 163, 74], [34, 197, 94], [21, 128, 61]];
            var tcol = palette[(item.col + item.row * 2) % 3];
            tcol = mixRgb(tcol, [101, 163, 13], forestArea * 0.35);
            g.beginPath();
            g.arc(tx, baseY - treeH * 0.64, treeH * 0.30, 0, Math.PI * 2);
            g.arc(tx - treeH * 0.20, baseY - treeH * 0.52, treeH * 0.22, 0, Math.PI * 2);
            g.arc(tx + treeH * 0.20, baseY - treeH * 0.52, treeH * 0.22, 0, Math.PI * 2);
            g.fillStyle = rgba(tcol, 0.96);
            g.fill();
            g.beginPath();
            g.arc(tx, baseY - treeH * 0.72, treeH * 0.16, 0, Math.PI * 2);
            g.fillStyle = 'rgba(255,255,255,0.16)';
            g.fill();
          }
        }

        /* 城市与烟囱 */
        var baseYc = h * 0.705;
        var bw = w * 0.052;
        var gap = w * 0.012;
        var cityStart = w * 0.635;
        var hf = [0.165, 0.22, 0.135, 0.19, 0.11];
        var popFactor = 0.68 + 0.32 * pNorm;
        var chimneys = [];
        for (var b = 0; b < 5; b++) {
          var bx = cityStart + b * (bw + gap);
          var bh = h * hf[b] * popFactor;
          var by = baseYc - bh;
          var bcol = mixRgb([203, 213, 225], [148, 163, 184], b % 2);
          bcol = mixRgb(bcol, [170, 160, 148], smog * 0.4);
          fillRound(g, bx, by, bw, bh, Math.min(4, bw * 0.18), rgba(bcol, 1), 'rgba(100,116,139,0.35)', 1);
          g.save();
          var wrows = Math.max(1, Math.floor((bh - h * 0.02) / (h * 0.035)));
          var ww = bw * 0.22;
          var wh = h * 0.016;
          for (var wr = 0; wr < Math.min(wrows, 5); wr++) {
            for (var wc = 0; wc < 2; wc++) {
              var wx = bx + bw * (0.22 + wc * 0.34);
              var wy = by + h * 0.022 + wr * h * 0.036;
              if (wy + wh > baseYc - 3) continue;
              g.fillStyle = 'rgba(254,240,138,' + (0.75 - smog * 0.25).toFixed(2) + ')';
              g.fillRect(wx, wy, ww, wh);
            }
          }
          g.restore();
          if (b === 1 || b === 3) {
            var chW = Math.max(5, w * 0.011);
            var chH = h * 0.05;
            var chX = bx + bw * 0.62;
            fillRound(g, chX, by - chH, chW, chH + 2, 2, '#64748b');
            chimneys.push({ x: chX + chW / 2, y: by - chH });
          }
        }

        /* 烟尘 */
        var smokeLevel = clamp((poll / 100) * (m.clean ? 0.35 : 1) * (m.sort ? 0.8 : 1), 0, 1);
        var smokeCount = Math.round(smokeLevel * 14);
        for (var sk = 0; sk < smokeCount; sk++) {
          var src = chimneys[sk % chimneys.length];
          if (!src) break;
          var st = (phase * 0.26 + sk * 0.083) % 1;
          var sx = src.x + Math.sin(st * 7 + sk * 1.7) * (3 + st * 15);
          var sy = src.y - st * h * 0.22;
          g.beginPath();
          g.arc(sx, sy, 2.5 + st * 9, 0, Math.PI * 2);
          g.fillStyle = 'rgba(100,95,88,' + ((1 - st) * 0.34).toFixed(2) + ')';
          g.fill();
        }

        /* 湿地芦苇 */
        var reedPos = [0.06, 0.14, 0.22, 0.30, 0.72, 0.80, 0.88];
        var reedCount = m.wetland ? 7 : 2;
        for (var rj = 0; rj < reedCount; rj++) {
          var rx4 = w * reedPos[rj];
          var ryBase = riverY(rx4) + 2;
          for (var rk = 0; rk < 3; rk++) {
            var rh = h * (0.045 + rk * 0.012);
            var rsway = Math.sin(phase * 1.5 + rj + rk) * 3;
            g.save();
            g.strokeStyle = rk === 1 ? '#15803d' : '#22c55e';
            g.lineWidth = 1.8;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(rx4 + rk * 3 - 3, ryBase);
            g.quadraticCurveTo(rx4 + rk * 3 - 3 + rsway * 0.5, ryBase - rh * 0.6, rx4 + rk * 3 - 3 + rsway, ryBase - rh);
            g.stroke();
            if (rk === 1) {
              g.beginPath();
              g.ellipse(rx4 + rsway, ryBase - rh - 2, 2, 5, 0, 0, Math.PI * 2);
              g.fillStyle = '#92400e';
              g.fill();
            }
            g.restore();
          }
        }

        /* 鱼 */
        var fishCount = clamp(Math.round(c.water / 100 * 6), 0, 6);
        for (var fk = 0; fk < fishCount; fk++) {
          var fx2 = ((fk + 0.5) / fishCount) * w + Math.sin(phase * 0.5 + fk * 1.8) * w * 0.035;
          var fy2 = riverY(fx2) + riverThick * (0.38 + 0.26 * (fk % 3) / 2) + Math.sin(phase * 1.6 + fk) * 2;
          var fdir = Math.cos(phase * 0.5 + fk * 1.8) >= 0 ? 1 : -1;
          var fs2 = clamp(w * 0.010, 4, 7);
          g.save();
          g.translate(fx2, fy2);
          g.scale(fdir, 1);
          g.globalAlpha = c.water < 45 ? 0.55 : 0.95;
          g.beginPath();
          g.ellipse(0, 0, fs2, fs2 * 0.52, 0, 0, Math.PI * 2);
          g.fillStyle = c.water < 45 ? '#b7a58c' : '#fbbf24';
          g.fill();
          g.beginPath();
          g.moveTo(-fs2 * 0.8, 0);
          g.lineTo(-fs2 * 1.5, -fs2 * 0.55);
          g.lineTo(-fs2 * 1.5, fs2 * 0.55);
          g.closePath();
          g.fill();
          g.restore();
        }

        /* 鸟 */
        var birdCount = clamp(Math.round((c.bio - 30) / 70 * 7), 0, 7);
        for (var bk2 = 0; bk2 < birdCount; bk2++) {
          var bx2 = w * 0.06 + ((bk2 * w * 0.105 + phase * (6 + bk2 * 1.2)) % (w * 0.70));
          var by2 = h * (0.12 + ((bk2 * 37) % 5) * 0.038);
          var flap = Math.sin(phase * 5.2 + bk2 * 1.3);
          g.save();
          g.strokeStyle = 'rgba(51,65,85,0.72)';
          g.lineWidth = 1.8;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(bx2 - 8, by2 + 1);
          g.quadraticCurveTo(bx2 - 3, by2 - 5 - 2 * flap, bx2, by2);
          g.quadraticCurveTo(bx2 + 3, by2 - 5 - 2 * flap, bx2 + 8, by2 + 1);
          g.stroke();
          g.restore();
        }

        /* 垃圾分类桶 */
        if (m.sort) {
          var binW = clamp(w * 0.027, 7, 12);
          var binH = clamp(h * 0.065, 16, 24);
          var binY = h - 10 - binH;
          var binStart = w * 0.60;
          var binColors = ['#3b82f6', '#22c55e', '#ef4444', '#64748b'];
          for (var bn = 0; bn < 4; bn++) {
            var bnx = binStart + bn * (binW + binW * 0.4);
            fillRound(g, bnx, binY, binW, binH, 3, binColors[bn], 'rgba(255,255,255,0.8)', 1.2);
            g.fillStyle = 'rgba(255,255,255,0.75)';
            g.fillRect(bnx + binW * 0.22, binY + binH * 0.28, binW * 0.56, 2);
          }
        }

        /* 空气中的尘粒 */
        var dustCount = Math.round(clamp((poll / 100) * (m.clean ? 0.3 : 1), 0, 1) * 10);
        for (var dk = 0; dk < dustCount; dk++) {
          var dx2 = (dk * 131 + phase * (9 + dk % 4) * 2) % w;
          var dy2 = h * (0.10 + ((dk * 47) % 55) / 100 * 0.40);
          g.beginPath();
          g.arc(dx2, dy2, 1.5 + (dk % 3) * 0.5, 0, Math.PI * 2);
          g.fillStyle = 'rgba(120,113,108,0.28)';
          g.fill();
        }

        /* 灰霾 */
        if (smog > 0.04) {
          g.fillStyle = 'rgba(128,120,110,' + (smog * 0.17).toFixed(2) + ')';
          g.fillRect(0, 0, w, h);
        }

        /* 顶部指数 */
        var hudText = '生态安全指数 ' + Math.round(c.index) + '（' + grade(c.index) + '）';
        g.save();
        g.font = '700 12px "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif';
        var tw = g.measureText(hudText).width;
        g.restore();
        var hudW = tw + 34;
        fillRound(g, 12, 10, hudW, 28, 14, 'rgba(255,255,255,0.94)', '#e2e8f0', 1);
        g.beginPath();
        g.arc(26, 24, 4.5, 0, Math.PI * 2);
        g.fillStyle = valColor(c.index);
        g.fill();
        label(g, hudText, 36, 24, '#334155', 'left', 12);
        g.restore();
      }

      function loop(ts) {
        if (!lastTs) lastTs = ts;
        var dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        phase += dt;
        canvasObj.redraw();
        raf = requestAnimationFrame(loop);
      }

      popInput.addEventListener('input', function () { pop = parseInt(popInput.value, 10); updateUI(); });
      deforInput.addEventListener('input', function () { defor = parseInt(deforInput.value, 10); updateUI(); });
      pollInput.addEventListener('input', function () { poll = parseInt(pollInput.value, 10); updateUI(); });
      govInput.addEventListener('input', function () { gov = parseInt(govInput.value, 10); updateUI(); });
      measureBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          var key = b.getAttribute('data-measure');
          measures[key] = !measures[key];
          updateUI();
        });
      });

      canvasObj = fitCanvas(canvas, draw, 360, 340);
      updateUI();
      raf = requestAnimationFrame(loop);

      return function cleanup() {
        if (raf) cancelAnimationFrame(raf);
        if (canvasObj) canvasObj.destroy();
      };
    }
  };
})();