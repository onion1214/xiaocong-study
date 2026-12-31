/* 小从同学的生物 · 第6章 人体生命活动的调节 · 知识点动画（感知、神经调节、运动、激素调节） */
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
  function txt(g, str, x, y, size, fill, weight, align, baseline) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = fill || '#334155';
    g.textAlign = align || 'left';
    g.textBaseline = baseline || 'alphabetic';
    g.fillText(str, x, y);
  }
  function pill(g, x, y, str, bg, fg, size) {
    var fs = size || 12.5;
    g.font = '700 ' + fs + 'px ' + FONT;
    var tw = g.measureText(str).width;
    var pw = tw + 20, ph = fs + 12;
    fillRR(g, x, y, pw, ph, ph / 2, bg);
    txt(g, str, x + pw / 2, y + ph / 2 + 0.5, fs, fg, '700', 'center', 'middle');
    return pw;
  }
  function dot(g, x, y, r, fill, stroke, width) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = width || 1.5; g.stroke(); }
  }
  function arrowHead(g, x, y, angle, size, color) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-size, -size * 0.55);
    g.lineTo(-size, size * 0.55);
    g.closePath();
    g.fillStyle = color;
    g.fill();
    g.restore();
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function setText(el, str) {
    if (el && el.textContent !== str) el.textContent = str;
  }
  function mixColor(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var k = clamp01(t);
    var r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k);
    var gr = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k);
    var bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
    return 'rgb(' + r + ',' + gr + ',' + bl + ')';
  }
  function ramp3(a, b, c, t) {
    t = clamp01(t);
    return t < 0.5 ? mixColor(a, b, t * 2) : mixColor(b, c, (t - 0.5) * 2);
  }
  function buildPath(pts) {
    var cum = [0], i;
    for (i = 1; i < pts.length; i++) {
      var dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y;
      cum.push(cum[i - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    return { pts: pts, cum: cum, total: cum[cum.length - 1] };
  }
  function pathAt(path, s) {
    var cum = path.cum, pts = path.pts;
    if (s <= 0) return { x: pts[0].x, y: pts[0].y, stage: pts[0].stage };
    for (var i = 1; i < pts.length; i++) {
      if (s <= cum[i] || i === pts.length - 1) {
        var t = (s - cum[i - 1]) / Math.max(0.0001, cum[i] - cum[i - 1]);
        t = clamp01(t);
        return {
          x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t,
          y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t,
          stage: pts[i].stage || pts[i - 1].stage
        };
      }
    }
    return { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y, stage: pts[pts.length - 1].stage };
  }

  /* ============================================================
     1. sense：人体对外界环境的感知（眼与视觉 / 耳与听觉）
     ============================================================ */
  DEMOS.sense = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='sense-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='眼球成像光路与耳朵听觉传导的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex:1 1 190px'>" +
            "<div class='control-head'><span>观察场景</span><output id='sense-scene-out'>眼与视觉</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='sense-tab-eye' aria-pressed='true'>眼与视觉</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='sense-tab-ear' aria-pressed='false'>耳与听觉</button>" +
            "</div>" +
          "</div>" +
          "<div id='sense-eye-controls' style='display:flex;flex:1 1 280px;gap:12px;flex-wrap:wrap;align-items:flex-end'>" +
            "<div style='flex:1 1 190px;min-width:150px'>" + H.range('sense-lens', '晶状体厚度（薄 → 厚）', 2, 9, 0.5, 6, ' 级') + "</div>" +
            "<div style='flex:1 1 190px;min-width:150px'>" + H.range('sense-axis', '眼球前后长度（短 → 长）', 1, 9, 1, 6, ' 级') + "</div>" +
          "</div>" +
          "<div id='sense-ear-controls' style='display:none;flex:1 1 220px;gap:12px;flex-wrap:wrap;align-items:flex-end'>" +
            "<div style='flex:1 1 150px;min-width:130px'>" + H.range('sense-sound', '声音大小（轻 → 强）', 1, 10, 1, 6, ' 格') + "</div>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-soft btn-sm' id='sense-reset'>恢复清晰状态</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='sense-play' aria-pressed='false'>暂停</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label' id='sense-r1-label'>晶状体厚度</div><div class='readout-value' id='sense-r1'>6.0 级</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='sense-r2-label'>眼球前后长度</div><div class='readout-value' id='sense-r2'>6 级</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='sense-r3-label'>像的位置</div><div class='readout-value' id='sense-r3'>视网膜上</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='sense-r4-label'>看到的画面</div><div class='readout-value' id='sense-r4'>清晰</div></div>" +
        "</div>" +
        "<div class='demo-note note' id='sense-note' style='font-size:13px'></div>" +
      "</div>";

    var SENSE_H = 264;
    var canvas = H.$('#sense-canvas', container);
    var tabEye = H.$('#sense-tab-eye', container);
    var tabEar = H.$('#sense-tab-ear', container);
    var sceneOut = H.$('#sense-scene-out', container);
    var eyeControls = H.$('#sense-eye-controls', container);
    var earControls = H.$('#sense-ear-controls', container);
    var lensInput = H.$('#sense-lens', container);
    var lensOut = H.$('#sense-lens-out', container);
    var axisInput = H.$('#sense-axis', container);
    var axisOut = H.$('#sense-axis-out', container);
    var soundInput = H.$('#sense-sound', container);
    var soundOut = H.$('#sense-sound-out', container);
    var resetBtn = H.$('#sense-reset', container);
    var playBtn = H.$('#sense-play', container);
    var r1Label = H.$('#sense-r1-label', container), r2Label = H.$('#sense-r2-label', container);
    var r3Label = H.$('#sense-r3-label', container), r4Label = H.$('#sense-r4-label', container);
    var r1 = H.$('#sense-r1', container), r2 = H.$('#sense-r2', container);
    var r3 = H.$('#sense-r3', container), r4 = H.$('#sense-r4', container);
    var noteEl = H.$('#sense-note', container);

    var scene = 'eye';
    var lensLevel = 6, axisLevel = 6;
    var soundLevel = 6;
    var paused = false;
    var eyePhase = 0;
    var earTime = 0;
    var lastStage = '';
    var alive = true;
    var raf = 0;
    var last = 0;
    var canvasObj = null;

    var EYE_NOTE = {
      on: '光线经过角膜、晶状体等折射，在视网膜上形成倒立的物像；视神经把信息传给大脑，人就看见了物体。',
      front: '晶状体太厚或眼球前后径太长，远处物体成的像落在视网膜前方，看远处模糊，这就是近视。',
      behind: '晶状体太薄或眼球前后径太短，像落在视网膜后方，看近处模糊，这就是远视。'
    };
    var EAR_NOTE = '声波由外耳道传到鼓膜，引起鼓膜振动；振动经听小骨传到耳蜗，耳蜗内的听觉感受器产生神经冲动，沿听觉神经传到大脑，人就听到了声音。';
    var STAGE_TEXT = { canal: '外耳道', eardrum: '鼓膜', ossicles: '听小骨', cochlea: '耳蜗', nerve: '听觉神经', brain: '大脑' };
    var IMPULSE_TEXT = { canal: '尚未产生', eardrum: '尚未产生', ossicles: '尚未产生', cochlea: '正在产生', nerve: '沿神经传导', brain: '已传到大脑' };

    function eyeModel(w, h) {
      var cy = h * 0.5;
      var lensX = w * 0.42;
      var objX = lensX - w * 0.34;
      var u = lensX - objX;
      var L0 = w * 0.40;
      var L = L0 * (1 + 0.04 * (axisLevel - 6));
      var P0 = 1 / u + 1 / L0;
      var P = P0 * (1 + 0.028 * (lensLevel - 6));
      var denom = P - 1 / u;
      var v = denom > 1e-6 ? 1 / denom : L0 * 10;
      var imgX = lensX + v;
      var diff = v - L;
      var tol = Math.max(3.6, w * 0.018);
      var status = Math.abs(diff) <= tol ? 'on' : (diff < 0 ? 'front' : 'behind');
      return { cy: cy, lensX: lensX, objX: objX, u: u, L: L, v: v, imgX: imgX, diff: diff, tol: tol, status: status };
    }

    function drawEye(g, w, h) {
      var m = eyeModel(w, h);
      var cy = m.cy, lensX = m.lensX, objX = m.objX, L = m.L, v = m.v;
      var imgX = Math.min(m.imgX, w - 8);
      var cxE = lensX + L / 2;
      var rxE = L / 2 + 18;
      var ryE = L * 0.42;
      var objH = 34;
      var imgH = Math.min(60, objH * v / m.u);
      var tipY = cy - objH;
      var imgTipY = cy + imgH;
      var statusColor = m.status === 'on' ? '#059669' : (m.status === 'front' ? '#dc2626' : '#2563eb');

      /* 眼球轮廓 */
      g.beginPath();
      g.ellipse(cxE, cy, rxE, ryE, 0, 0, Math.PI * 2);
      g.fillStyle = '#ffffff';
      g.fill();
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2.4;
      g.stroke();
      /* 角膜 */
      g.beginPath();
      g.ellipse(lensX - 15, cy, 9, ryE * 0.6, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(186, 230, 253, 0.95)';
      g.fill();
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2.2;
      g.stroke();
      /* 视网膜（眼球后壁内弧） */
      g.beginPath();
      g.ellipse(cxE, cy, L / 2, ryE - 11, 0, -Math.PI * 0.34, Math.PI * 0.34);
      g.strokeStyle = '#fb923c';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.stroke();
      /* 视网膜所在平面（虚线），方便看清像落在视网膜前、上还是后 */
      g.save();
      g.setLineDash([5, 5]);
      g.beginPath();
      g.moveTo(lensX + L, cy - ryE + 2);
      g.lineTo(lensX + L, cy + ryE + 6);
      g.strokeStyle = 'rgba(249, 115, 22, 0.6)';
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      /* 视神经 */
      g.beginPath();
      g.moveTo(cxE + L * 0.28, cy + ryE * 0.86);
      g.quadraticCurveTo(cxE + L * 0.55, cy + ryE * 1.08, w - 8, cy + ryE + 22);
      g.strokeStyle = '#c4b5fd';
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.stroke();
      g.strokeStyle = '#8b5cf6';
      g.lineWidth = 3;
      g.stroke();

      /* 三条光线 + 流动光点 */
      var lensRy = ryE * 0.68;
      var hits = [-0.62, 0, 0.62];
      for (var j = 0; j < hits.length; j++) {
        var ly = cy + hits[j] * lensRy;
        g.beginPath();
        g.moveTo(objX, tipY);
        g.lineTo(lensX, ly);
        g.lineTo(imgX, imgTipY);
        g.strokeStyle = 'rgba(245, 158, 11, 0.62)';
        g.lineWidth = 1.9;
        g.lineJoin = 'round';
        g.stroke();
        var seg1 = Math.sqrt(Math.pow(lensX - objX, 2) + Math.pow(ly - tipY, 2));
        var seg2 = Math.sqrt(Math.pow(imgX - lensX, 2) + Math.pow(imgTipY - ly, 2));
        var total = seg1 + seg2;
        for (var k = 0; k < 2; k++) {
          var ph = mod(eyePhase + j * 0.21 + k * 0.5, 1);
          var s = ph * total;
          var px, py;
          if (s <= seg1) {
            var t1 = s / Math.max(1, seg1);
            px = objX + (lensX - objX) * t1;
            py = tipY + (ly - tipY) * t1;
          } else {
            var t2 = (s - seg1) / Math.max(1, seg2);
            px = lensX + (imgX - lensX) * t2;
            py = ly + (imgTipY - ly) * t2;
          }
          dot(g, px, py, 6.5, 'rgba(245, 158, 11, 0.22)');
          dot(g, px, py, 3, k === 0 ? '#f59e0b' : '#fbbf24');
        }
      }

      /* 晶状体 */
      var lensRx = 7 + (lensLevel - 2) * 0.7;
      g.beginPath();
      g.ellipse(lensX, cy, lensRx, lensRy, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(191, 219, 254, 0.95)';
      g.fill();
      g.strokeStyle = '#2563eb';
      g.lineWidth = 2.5;
      g.stroke();
      g.beginPath();
      g.ellipse(lensX - lensRx * 0.28, cy - lensRy * 0.3, lensRx * 0.26, lensRy * 0.34, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255, 255, 255, 0.8)';
      g.fill();

      /* 物体（绿色箭头） */
      g.strokeStyle = '#059669';
      g.lineWidth = 3.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(objX, cy);
      g.lineTo(objX, tipY + 7);
      g.stroke();
      arrowHead(g, objX, tipY, -Math.PI / 2, 9.5, '#059669');

      /* 倒立的像 */
      var glow = 0.22 + 0.16 * Math.sin(eyePhase * Math.PI * 4);
      dot(g, imgX, imgTipY, 11, m.status === 'on' ? 'rgba(5,150,105,' + glow.toFixed(3) + ')' : (m.status === 'front' ? 'rgba(220,38,38,' + glow.toFixed(3) + ')' : 'rgba(37,99,235,' + glow.toFixed(3) + ')'));
      g.strokeStyle = statusColor;
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(imgX, cy);
      g.lineTo(imgX, imgTipY - 7);
      g.stroke();
      arrowHead(g, imgX, imgTipY, Math.PI / 2, 9.5, statusColor);

      /* 标注 */
      txt(g, '晶状体', lensX, cy - ryE - 12, 12.5, '#1d4ed8', '700', 'center');
      txt(g, '视网膜', w - 8, cy - ryE - 12, 12.5, '#c2410c', '700', 'right');
      txt(g, '视神经', w - 8, cy + ryE + 40, 12.5, '#6d28d9', '700', 'right');
      txt(g, '物体', objX, cy + 22, 12.5, '#047857', '700', 'center');
      if (imgX > w - 48) txt(g, '像', imgX - 8, cy + 16, 12.5, statusColor, '700', 'right');
      else txt(g, '像', imgX + 7, cy + 16, 12.5, statusColor, '700', 'left');

      if (m.status === 'on') pill(g, 10, 10, '像落在视网膜上 · 看得清', '#dcfce7', '#047857', 12.5);
      else if (m.status === 'front') pill(g, 10, 10, '像落在视网膜前方', '#fee2e2', '#b91c1c', 12.5);
      else pill(g, 10, 10, '像落在视网膜后方', '#dbeafe', '#1d4ed8', 12.5);
    }

    function earGeom(w, h) {
      var cy = h * 0.62;
      return {
        cy: cy,
        pinnaX: w * 0.115,
        canalX0: w * 0.16,
        eardrumX: w * 0.45,
        ossX0: w * 0.505,
        ossX1: w * 0.59,
        cochX: w * 0.67,
        cochY: cy + 4,
        brainX: w * 0.84,
        brainY: 58
      };
    }
    function earRoute(w, h) {
      var e = earGeom(w, h), cy = e.cy;
      return buildPath([
        { x: e.canalX0 - 6, y: cy, stage: 'canal' },
        { x: e.eardrumX - 6, y: cy, stage: 'canal' },
        { x: e.eardrumX, y: cy, stage: 'eardrum' },
        { x: e.eardrumX + 10, y: cy - 6, stage: 'ossicles' },
        { x: e.ossX0 + 15, y: cy - 17, stage: 'ossicles' },
        { x: (e.ossX0 + e.ossX1) / 2, y: cy - 4, stage: 'ossicles' },
        { x: e.ossX1, y: cy - 13, stage: 'ossicles' },
        { x: e.cochX - 13, y: e.cochY - 8, stage: 'cochlea' },
        { x: e.cochX, y: e.cochY, stage: 'cochlea' },
        { x: e.cochX, y: e.cochY - 15, stage: 'nerve' },
        { x: w * 0.705, y: cy - 42, stage: 'nerve' },
        { x: w * 0.77, y: 112, stage: 'nerve' },
        { x: w * 0.80, y: 86, stage: 'nerve' },
        { x: e.brainX - 4, y: e.brainY + 17, stage: 'brain' },
        { x: e.brainX, y: e.brainY, stage: 'brain' }
      ]);
    }
    function earStageNow() {
      var w = Math.max(260, canvas.clientWidth || 300);
      var route = earRoute(w, SENSE_H);
      var p = earTime < 2.7 ? clamp01(earTime / 2.7) : 1;
      return pathAt(route, p * route.total).stage;
    }
    function drawEar(g, w, h) {
      var e = earGeom(w, h), cy = e.cy;
      var amp = 0.7 + soundLevel * 0.26;
      var vib = Math.sin(earTime * 26) * amp;
      var wob = Math.sin(earTime * 26 - 0.6) * amp * 0.35;
      var route = earRoute(w, h);
      var p = earTime < 2.7 ? clamp01(earTime / 2.7) : 1;
      var pos = pathAt(route, p * route.total);
      var st = p > 0 ? pos.stage : 'canal';
      var stageColor = { canal: '#f97316', eardrum: '#d97706', ossicles: '#0d9488', cochlea: '#7c3aed', nerve: '#2563eb', brain: '#db2777' };

      /* 声源与声波弧线 */
      fillRR(g, 3, cy - 7, 12, 14, 3, '#475569');
      g.beginPath();
      g.moveTo(14, cy - 5);
      g.lineTo(23, cy - 12);
      g.lineTo(23, cy + 12);
      g.lineTo(14, cy + 5);
      g.closePath();
      g.fillStyle = '#475569';
      g.fill();
      g.lineCap = 'round';
      for (var k = 0; k < 3; k++) {
        var rad2 = 5 + mod(earTime * 22 + k * 6, 17);
        var al = 0.75 * (1 - (rad2 - 5) / 20);
        g.beginPath();
        g.arc(25, cy, rad2, -0.62, 0.62);
        g.strokeStyle = 'rgba(14, 165, 233, ' + al.toFixed(3) + ')';
        g.lineWidth = 2.3;
        g.stroke();
      }

      /* 外耳道 */
      fillRR(g, e.canalX0, cy - 10, e.eardrumX - e.canalX0 - 2, 20, 9, '#fff7ed');
      strokeRR(g, e.canalX0, cy - 10, e.eardrumX - e.canalX0 - 2, 20, 9, '#fdba74', 2);

      /* 耳廓（开口朝右的 C 形） */
      g.beginPath();
      g.arc(e.pinnaX, cy, 16, Math.PI * 0.32, Math.PI * 1.68);
      g.strokeStyle = '#fb7185';
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.stroke();
      g.beginPath();
      g.arc(e.pinnaX, cy, 10.5, Math.PI * 0.36, Math.PI * 1.64);
      g.strokeStyle = '#fda4af';
      g.lineWidth = 3;
      g.stroke();
      dot(g, e.pinnaX - 1, cy + 19, 3.6, '#fb7185');

      /* 鼓膜（随声音大小振动） */
      g.beginPath();
      g.ellipse(e.eardrumX - vib * 0.5, cy, 5, 23, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(253, 230, 138, 0.35)';
      g.fill();
      g.beginPath();
      g.ellipse(e.eardrumX + vib, cy, 5.5, 23, 0, 0, Math.PI * 2);
      g.fillStyle = '#fde68a';
      g.fill();
      g.strokeStyle = st === 'eardrum' ? '#b45309' : '#d97706';
      g.lineWidth = 2.4;
      g.stroke();

      /* 听小骨 */
      var A = { x: e.eardrumX + 9, y: cy - 6 };
      var B = { x: e.ossX0 + 15, y: cy - 17 + wob };
      var C = { x: (e.ossX0 + e.ossX1) / 2, y: cy - 4 + wob };
      var D = { x: e.ossX1, y: cy - 13 + wob };
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(A.x, A.y);
      g.lineTo(B.x, B.y);
      g.lineTo(C.x, C.y);
      g.lineTo(D.x, D.y);
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 5.5;
      g.stroke();
      g.strokeStyle = '#64748b';
      g.lineWidth = 1.6;
      g.stroke();
      dot(g, B.x, B.y, 3.4, '#e2e8f0', '#64748b', 1.4);
      dot(g, C.x, C.y, 3.4, '#e2e8f0', '#64748b', 1.4);
      g.beginPath();
      g.moveTo(D.x, D.y);
      g.lineTo(e.cochX - 13, e.cochY - 8);
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 4.5;
      g.stroke();
      dot(g, e.cochX - 13, e.cochY - 8, 4, '#e9d5ff', '#8b5cf6', 1.6);

      /* 耳蜗（螺旋） */
      if (st === 'cochlea') {
        var cp = 0.5 + 0.5 * Math.sin(earTime * 16);
        dot(g, e.cochX, e.cochY, 26 + cp * 4, 'rgba(139, 92, 246, 0.12)');
      }
      g.beginPath();
      var turns = Math.PI * 4.6;
      for (var i = 0; i <= 46; i++) {
        var ang = 0.6 + turns * i / 46;
        var rad = 16.5 - 12.5 * i / 46;
        var sx = e.cochX + Math.cos(ang) * rad;
        var sy = e.cochY + Math.sin(ang) * rad;
        if (i === 0) g.moveTo(sx, sy); else g.lineTo(sx, sy);
      }
      g.strokeStyle = st === 'cochlea' ? '#6d28d9' : '#a78bfa';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.stroke();

      /* 听觉神经 */
      g.beginPath();
      g.moveTo(e.cochX, e.cochY - 15);
      g.quadraticCurveTo(w * 0.70, cy - 46, w * 0.768, 112);
      g.quadraticCurveTo(w * 0.80, 86, e.brainX - 4, e.brainY + 17);
      g.strokeStyle = st === 'nerve' ? '#60a5fa' : '#bfdbfe';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.stroke();
      g.strokeStyle = st === 'nerve' ? '#2563eb' : '#93c5fd';
      g.lineWidth = 2.4;
      g.stroke();

      /* 大脑 */
      if (st === 'brain') {
        var bp = 0.5 + 0.5 * Math.sin(earTime * 12);
        dot(g, e.brainX, e.brainY, 25 + bp * 3, 'rgba(219, 39, 119, 0.12)');
      }
      g.beginPath();
      g.ellipse(e.brainX, e.brainY, 18, 15, 0, 0, Math.PI * 2);
      g.fillStyle = '#fce7f3';
      g.fill();
      g.strokeStyle = '#ec4899';
      g.lineWidth = 2.2;
      g.stroke();
      g.strokeStyle = '#f9a8d4';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(e.brainX - 6, e.brainY - 2, 5, -1.2, 1.1);
      g.stroke();
      g.beginPath();
      g.arc(e.brainX + 6, e.brainY - 2, 5, -1.9, 0.5);
      g.stroke();
      fillRR(g, e.brainX - 3.5, e.brainY + 11, 7, 11, 3, '#fbcfe8');

      /* 沿路径前进的声波 / 神经冲动 */
      if (p > 0) {
        var col = stageColor[st] || '#f97316';
        for (var q = 3; q >= 1; q--) {
          var tp = pathAt(route, Math.max(0, p * route.total - q * 7));
          g.globalAlpha = 0.55 - q * 0.13;
          dot(g, tp.x, tp.y, 4.6 - q * 0.9, col);
          g.globalAlpha = 1;
        }
        dot(g, pos.x, pos.y, 8.5, 'rgba(255, 255, 255, 0.9)');
        dot(g, pos.x, pos.y, 5.8, col);
        dot(g, pos.x, pos.y, 2.2, '#ffffff');
      }

      /* 标注 */
      txt(g, '声波', 6, cy - 30, 12, '#0369a1', '700', 'left');
      txt(g, '外耳道', (e.canalX0 + e.eardrumX) / 2, cy - 48, 12.5, '#475569', '700', 'center');
      txt(g, '听小骨', (e.ossX0 + e.ossX1) / 2 + 2, cy - 52, 12.5, st === 'ossicles' ? '#0f766e' : '#475569', '700', 'center');
      txt(g, '耳廓', e.pinnaX, cy + 44, 12.5, '#475569', '700', 'center');
      txt(g, '鼓膜', e.eardrumX, cy + 44, 12.5, st === 'eardrum' ? '#b45309' : '#475569', '700', 'center');
      txt(g, '耳蜗', e.cochX, cy + 44, 12.5, st === 'cochlea' ? '#6d28d9' : '#475569', '700', 'center');
      txt(g, '听觉神经', w * 0.735, cy + 18, 12.5, st === 'nerve' ? '#1d4ed8' : '#475569', '700', 'left');
      txt(g, '大脑', e.brainX, 28, 12.5, st === 'brain' ? '#be185d' : '#475569', '700', 'center');
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      if (scene === 'eye') drawEye(g, w, h);
      else drawEar(g, w, h);
    }

    function syncEyeUI() {
      lensOut.textContent = Number(lensLevel).toFixed(1) + ' 级';
      axisOut.textContent = axisLevel + ' 级';
      var w = Math.max(260, canvas.clientWidth || 300);
      var m = eyeModel(w, SENSE_H);
      setText(r1, Number(lensLevel).toFixed(1) + ' 级');
      setText(r2, axisLevel + ' 级');
      setText(r3, m.status === 'on' ? '视网膜上' : (m.status === 'front' ? '视网膜前方' : '视网膜后方'));
      r3.style.color = m.status === 'on' ? '#047857' : (m.status === 'front' ? '#b91c1c' : '#1d4ed8');
      if (m.status === 'on') {
        r4.innerHTML = '清晰';
        r4.style.color = '#047857';
      } else if (m.status === 'front') {
        r4.innerHTML = '模糊 <small>看远吃力</small>';
        r4.style.color = '#b91c1c';
      } else {
        r4.innerHTML = '模糊 <small>看近吃力</small>';
        r4.style.color = '#1d4ed8';
      }
      noteEl.textContent = m.status === 'on' ? EYE_NOTE.on : (m.status === 'front' ? EYE_NOTE.front : EYE_NOTE.behind);
      if (canvasObj) canvasObj.redraw();
    }
    function updateEarStage(stage) {
      if (stage === lastStage) return;
      lastStage = stage;
      setText(r3, STAGE_TEXT[stage] || '外耳道');
      setText(r4, IMPULSE_TEXT[stage] || '尚未产生');
      if (stage === 'cochlea' || stage === 'nerve' || stage === 'brain') r4.style.color = '#6d28d9';
      else r4.style.color = '';
    }
    function syncEarUI() {
      soundOut.textContent = soundLevel + ' 格';
      setText(r1, soundLevel + ' 格');
      setText(r2, soundLevel <= 3 ? '轻' : (soundLevel <= 7 ? '中等' : '强'));
      r2.style.color = '';
      noteEl.textContent = EAR_NOTE;
      lastStage = '';
      updateEarStage(earStageNow());
      if (canvasObj) canvasObj.redraw();
    }
    function setScene(next) {
      if (scene === next) return;
      scene = next;
      setPressed(tabEye, scene === 'eye');
      setPressed(tabEar, scene === 'ear');
      sceneOut.textContent = scene === 'eye' ? '眼与视觉' : '耳与听觉';
      eyeControls.style.display = scene === 'eye' ? 'flex' : 'none';
      earControls.style.display = scene === 'ear' ? 'flex' : 'none';
      resetBtn.textContent = scene === 'eye' ? '恢复清晰状态' : '恢复默认';
      if (scene === 'eye') {
        r1Label.textContent = '晶状体厚度';
        r2Label.textContent = '眼球前后长度';
        r3Label.textContent = '像的位置';
        r4Label.textContent = '看到的画面';
        syncEyeUI();
      } else {
        r1Label.textContent = '声音大小';
        r2Label.textContent = '鼓膜振动';
        r3Label.textContent = '声音传到';
        r4Label.textContent = '神经冲动';
        earTime = 0;
        syncEarUI();
      }
    }
    function onLens() { lensLevel = parseFloat(lensInput.value) || 6; syncEyeUI(); }
    function onAxis() { axisLevel = parseInt(axisInput.value, 10) || 6; syncEyeUI(); }
    function onSound() { soundLevel = parseInt(soundInput.value, 10) || 6; syncEarUI(); }
    function onReset() {
      if (scene === 'eye') {
        lensLevel = 6;
        axisLevel = 6;
        lensInput.value = '6';
        axisInput.value = '6';
        syncEyeUI();
      } else {
        soundLevel = 6;
        soundInput.value = '6';
        earTime = 0;
        syncEarUI();
      }
      if (canvasObj) canvasObj.redraw();
    }
    function onPlay() {
      paused = !paused;
      playBtn.textContent = paused ? '继续' : '暂停';
      playBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    }
    function onTabEye() { setScene('eye'); }
    function onTabEar() { setScene('ear'); }

    lensInput.addEventListener('input', onLens);
    axisInput.addEventListener('input', onAxis);
    soundInput.addEventListener('input', onSound);
    resetBtn.addEventListener('click', onReset);
    playBtn.addEventListener('click', onPlay);
    tabEye.addEventListener('click', onTabEye);
    tabEar.addEventListener('click', onTabEar);

    canvasObj = H.fitCanvas(canvas, draw, SENSE_H);
    syncEyeUI();

    last = performance.now();
    function loop(now) {
      if (!alive) return;
      if (!container.isConnected) { alive = false; return; }
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!paused) {
        if (scene === 'eye') {
          eyePhase = mod(eyePhase + dt * 0.36, 1);
        } else {
          earTime += dt;
          if (earTime >= 3.2) earTime -= 3.2;
          updateEarStage(earStageNow());
        }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      lensInput.removeEventListener('input', onLens);
      axisInput.removeEventListener('input', onAxis);
      soundInput.removeEventListener('input', onSound);
      resetBtn.removeEventListener('click', onReset);
      playBtn.removeEventListener('click', onPlay);
      tabEye.removeEventListener('click', onTabEye);
      tabEar.removeEventListener('click', onTabEar);
      if (canvasObj) canvasObj.destroy();
    };
  };

  /* ============================================================
     2. nerve：神经调节（缩手反射弧）
     ============================================================ */
  DEMOS.nerve = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='nerve-canvas' class='demo-canvas' style='display:block;width:100%;touch-action:manipulation;cursor:pointer' aria-label='缩手反射弧信号传导的动画，点击画面也可以刺激'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex:1 1 220px'>" +
            "<div class='control-head'><span>信号路线</span><output id='nerve-mode-out'>脊髓反射</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='nerve-mode-spinal' aria-pressed='true'>脊髓反射</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='nerve-mode-brain' aria-pressed='false'>大脑参与</button>" +
            "</div>" +
          "</div>" +
          H.range('nerve-speed', '演示速度', 0.5, 2, 0.25, 1, '×') +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-primary btn-sm' id='nerve-fire'>刺激一下</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='nerve-loop' aria-pressed='false'>循环演示：关</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>经过的神经中枢</div><div class='readout-value' id='nerve-r1'>脊髓</div></div>" +
          "<div class='readout-item'><div class='readout-label'>传递用时</div><div class='readout-value' id='nerve-r2'>—</div></div>" +
          "<div class='readout-item'><div class='readout-label'>缩手动作</div><div class='readout-value' id='nerve-r3'>等待刺激</div></div>" +
          "<div class='readout-item'><div class='readout-label'>反应速度</div><div class='readout-value' id='nerve-r4'>很快</div></div>" +
        "</div>" +
        "<div class='demo-note note' id='nerve-note' style='font-size:13px'></div>" +
      "</div>";

    var NERVE_H = 300;
    var canvas = H.$('#nerve-canvas', container);
    var btnSpinal = H.$('#nerve-mode-spinal', container);
    var btnBrain = H.$('#nerve-mode-brain', container);
    var modeOut = H.$('#nerve-mode-out', container);
    var speedInput = H.$('#nerve-speed', container);
    var speedOut = H.$('#nerve-speed-out', container);
    var fireBtn = H.$('#nerve-fire', container);
    var loopBtn = H.$('#nerve-loop', container);
    var r1 = H.$('#nerve-r1', container), r2 = H.$('#nerve-r2', container);
    var r3 = H.$('#nerve-r3', container), r4 = H.$('#nerve-r4', container);
    var noteEl = H.$('#nerve-note', container);

    var mode = 'spinal';
    var speed = 1;
    var loopOn = false;
    var runState = 'idle';
    var runP = 0;
    var doneTimer = 0;
    var autoDelay = 0.6;
    var withdraw = 0, withdrawTarget = 0;
    var stimAge = 1;
    var nowSec = 0;
    var alive = true;
    var raf = 0;
    var last = 0;
    var canvasObj = null;
    var lastTimeHtml = '';
    var lastActionText = '';

    var DUR = { spinal: 0.55, brain: 1.2 };
    var NOTE = {
      spinal: '缩手反射的神经中枢在脊髓：信号从皮肤经传入神经到脊髓，再经传出神经到手臂肌肉，路线短，缩手很快。',
      brain: '大脑参与时：信号还要从脊髓传到大脑，再传回脊髓和手臂肌肉，路线更长，所以反应比单纯的脊髓反射慢一些。'
    };
    var STAGE_COLOR = {
      receptor: '#f97316', afferent: '#2563eb', spinal: '#7c3aed', toBrain: '#d97706',
      brain: '#db2777', toSpinal: '#7c3aed', efferent: '#16a34a', effector: '#dc2626'
    };

    function nerveGeom(w, h) {
      var sx = w * 0.52, syc = h * 0.56;
      return {
        sx: sx, syc: syc,
        brainX: w * 0.78, brainY: h * 0.18,
        sh: { x: w * 0.03, y: h * 0.44 },
        el: { x: w * 0.105, y: h * 0.555 },
        wr: { x: w * 0.17, y: h * 0.645 },
        tip: { x: w * 0.195, y: h * 0.72 },
        pot: { x: w * 0.12, y: h * 0.75, r: 20 },
        mus: { x: w * 0.074, y: h * 0.50 }
      };
    }
    function nervePath(w, h) {
      var q = nerveGeom(w, h), sx = q.sx, syc = q.syc, bx = q.brainX, by = q.brainY;
      var base = [
        { x: q.tip.x, y: q.tip.y, stage: 'receptor' },
        { x: w * 0.30, y: h * 0.705, stage: 'afferent' },
        { x: w * 0.395, y: h * 0.66, stage: 'afferent' },
        { x: sx - 12, y: syc + 10, stage: 'afferent' }
      ];
      var tail = [
        { x: sx + 12, y: syc - 12, stage: 'efferent' },
        { x: w * 0.40, y: h * 0.355, stage: 'efferent' },
        { x: w * 0.25, y: h * 0.35, stage: 'efferent' },
        { x: w * 0.13, y: h * 0.40, stage: 'efferent' },
        { x: q.mus.x, y: q.mus.y, stage: 'effector' }
      ];
      var mid;
      if (mode === 'brain') {
        mid = [
          { x: sx - 2, y: syc + 4, stage: 'spinal' },
          { x: sx, y: syc - 16, stage: 'spinal' },
          { x: sx + 3, y: syc - 44, stage: 'toBrain' },
          { x: w * 0.60, y: h * 0.31, stage: 'toBrain' },
          { x: w * 0.70, y: h * 0.235, stage: 'toBrain' },
          { x: bx - 10, y: by + 14, stage: 'brain' },
          { x: bx, y: by, stage: 'brain' },
          { x: bx + 10, y: by + 14, stage: 'toSpinal' },
          { x: w * 0.755, y: h * 0.315, stage: 'toSpinal' },
          { x: w * 0.63, y: h * 0.36, stage: 'toSpinal' },
          { x: sx - 3, y: syc - 42, stage: 'toSpinal' },
          { x: sx - 1, y: syc - 18, stage: 'spinal' },
          { x: sx + 2, y: syc + 2, stage: 'spinal' }
        ];
      } else {
        mid = [
          { x: sx - 2, y: syc + 4, stage: 'spinal' },
          { x: sx + 2, y: syc - 6, stage: 'spinal' },
          { x: sx + 8, y: syc - 10, stage: 'spinal' }
        ];
      }
      return buildPath(base.concat(mid, tail));
    }

    function drawNerve(g, w, h) {
      var q = nerveGeom(w, h);
      var sx = q.sx, syc = q.syc, bx = q.brainX, by = q.brainY;
      var route = nervePath(w, h);
      var pos = pathAt(route, clamp01(runP) * route.total);
      var st = runState === 'idle' ? '' : pos.stage;
      var affActive = st === 'afferent';
      var effActive = st === 'efferent';
      var spActive = st === 'spinal' || st === 'toBrain' || st === 'toSpinal';
      var brActive = st === 'brain' || st === 'toBrain' || st === 'toSpinal';
      var upActive = st === 'toBrain' || st === 'brain';
      var downActive = st === 'toSpinal' || st === 'brain';
      var effActive2 = st === 'effector' || (runState === 'done' && withdraw > 0.15);
      var recActive = st === 'receptor' || (runState !== 'idle' && stimAge < 0.3);

      /* 大脑参与时的上、下行路线 */
      g.save();
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(sx + 3, syc - 44);
      g.quadraticCurveTo(w * 0.61, h * 0.25, bx - 13, by + 13);
      g.strokeStyle = mode === 'brain' ? '#fde68a' : '#e2e8f0';
      g.lineWidth = 7;
      g.stroke();
      g.strokeStyle = mode === 'brain' ? (upActive ? '#d97706' : '#f59e0b') : '#cbd5e1';
      g.lineWidth = 3;
      g.stroke();
      if (mode === 'brain') {
        g.setLineDash([6, 9]);
        g.lineDashOffset = -nowSec * (upActive ? 90 : 26);
        g.strokeStyle = 'rgba(255,255,255,0.85)';
        g.lineWidth = 2;
        g.stroke();
        g.setLineDash([]);
      }
      g.beginPath();
      g.moveTo(bx + 13, by + 13);
      g.quadraticCurveTo(w * 0.76, h * 0.27, sx - 3, syc - 42);
      g.strokeStyle = mode === 'brain' ? '#ede9fe' : '#e2e8f0';
      g.lineWidth = 7;
      g.stroke();
      g.strokeStyle = mode === 'brain' ? (downActive ? '#6d28d9' : '#8b5cf6') : '#cbd5e1';
      g.lineWidth = 3;
      g.stroke();
      if (mode === 'brain') {
        g.setLineDash([6, 9]);
        g.lineDashOffset = -nowSec * (downActive ? 90 : 26);
        g.strokeStyle = 'rgba(255,255,255,0.85)';
        g.lineWidth = 2;
        g.stroke();
        g.setLineDash([]);
      }
      g.restore();
      arrowHead(g, bx - 13, by + 13, Math.atan2((by + 13) - h * 0.25, (bx - 13) - w * 0.61), 8, mode === 'brain' ? (upActive ? '#d97706' : '#f59e0b') : '#cbd5e1');
      arrowHead(g, sx - 3, syc - 42, Math.atan2((syc - 42) - h * 0.27, (sx - 3) - w * 0.76), 8, mode === 'brain' ? (downActive ? '#6d28d9' : '#8b5cf6') : '#cbd5e1');

      /* 传入神经（蓝色） */
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(q.tip.x, q.tip.y);
      g.lineTo(w * 0.30, h * 0.705);
      g.lineTo(w * 0.395, h * 0.66);
      g.lineTo(sx - 12, syc + 10);
      g.strokeStyle = affActive ? '#bfdbfe' : '#dbeafe';
      g.lineWidth = 7.5;
      g.stroke();
      g.strokeStyle = affActive ? '#1d4ed8' : '#60a5fa';
      g.lineWidth = 2.8;
      g.stroke();
      g.setLineDash([7, 10]);
      g.lineDashOffset = -nowSec * (affActive ? 95 : 24);
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 2;
      g.stroke();
      g.restore();

      /* 传出神经（绿色） */
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(sx + 12, syc - 12);
      g.lineTo(w * 0.40, h * 0.355);
      g.lineTo(w * 0.25, h * 0.35);
      g.lineTo(w * 0.13, h * 0.40);
      g.lineTo(q.mus.x, q.mus.y);
      g.strokeStyle = effActive ? '#bbf7d0' : '#dcfce7';
      g.lineWidth = 7.5;
      g.stroke();
      g.strokeStyle = effActive ? '#15803d' : '#22c55e';
      g.lineWidth = 2.8;
      g.stroke();
      g.setLineDash([7, 10]);
      g.lineDashOffset = -nowSec * (effActive ? 95 : 24);
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 2;
      g.stroke();
      g.restore();

      /* 热源 */
      var heat = 0.5 + 0.5 * Math.sin(nowSec * 5);
      dot(g, q.pot.x, q.pot.y, 30 + heat * 3, 'rgba(249, 115, 22, ' + (0.10 + heat * 0.06).toFixed(3) + ')');
      dot(g, q.pot.x, q.pot.y, 20, '#fdba74', '#ea580c', 2.5);
      dot(g, q.pot.x, q.pot.y, 13, '#fb923c', '#f97316', 1.5);
      dot(g, q.pot.x - 4, q.pot.y - 3, 4, 'rgba(255,255,255,0.45)');
      for (var sIdx = 0; sIdx < 3; sIdx++) {
        var ph = mod(nowSec * 0.75 + sIdx * 0.33, 1);
        var sxp = q.pot.x - 11 + sIdx * 11 + Math.sin(nowSec * 4 + sIdx) * 2;
        var syp = q.pot.y - 26 - ph * 18;
        g.globalAlpha = 0.75 * (1 - ph);
        g.beginPath();
        g.moveTo(sxp, syp + 9);
        g.quadraticCurveTo(sxp - 4, syp + 4, sxp, syp);
        g.strokeStyle = '#fb923c';
        g.lineWidth = 2.4;
        g.lineCap = 'round';
        g.stroke();
        g.globalAlpha = 1;
      }

      /* 手臂：肩 → 肘 → 腕 → 手 */
      var elbow = { x: q.el.x - 1.5 * withdraw, y: q.el.y - 2.5 * withdraw };
      var wrist = { x: q.wr.x - 6 * withdraw, y: q.wr.y - 9 * withdraw };
      var hand = { x: q.tip.x - 11 * withdraw, y: q.tip.y - 16 * withdraw };
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(q.sh.x, q.sh.y);
      g.lineTo(elbow.x, elbow.y);
      g.lineTo(wrist.x, wrist.y);
      g.lineTo(hand.x, hand.y);
      g.strokeStyle = '#e0b088';
      g.lineWidth = 16;
      g.stroke();
      g.strokeStyle = '#f8ddc2';
      g.lineWidth = 12;
      g.stroke();
      dot(g, hand.x, hand.y, 8, '#f8ddc2', '#e0b088', 1.8);
      dot(g, hand.x + 3, hand.y - 3, 3.4, '#f97316', '#ffffff', 1.4);

      /* 效应器：上臂的肌肉 */
      g.save();
      g.translate((q.sh.x + elbow.x) / 2 + 3, (q.sh.y + elbow.y) / 2 + 3);
      g.rotate(Math.atan2(elbow.y - q.sh.y, elbow.x - q.sh.x) - Math.PI / 2);
      g.beginPath();
      g.ellipse(0, 0, 8.5 + (effActive2 ? 1.6 : 0), 14 + (effActive2 ? 2 : 0), 0, 0, Math.PI * 2);
      g.fillStyle = effActive2 ? '#ef4444' : '#f87171';
      g.fill();
      g.strokeStyle = '#b91c1c';
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
      if (effActive2) dot(g, q.mus.x, q.mus.y, 18, 'rgba(239, 68, 68, 0.18)');

      /* 脊髓（神经中枢） */
      if (spActive) dot(g, sx, syc, 56, 'rgba(139, 92, 246, 0.12)');
      fillRR(g, sx - 14, syc - 46, 28, 92, 14, spActive ? '#ede9fe' : '#f5f3ff');
      strokeRR(g, sx - 14, syc - 46, 28, 92, 14, spActive ? '#6d28d9' : '#8b5cf6', spActive ? 3 : 2.4);
      g.beginPath();
      g.ellipse(sx - 4.5, syc, 5, 25, 0, 0, Math.PI * 2);
      g.ellipse(sx + 4.5, syc, 5, 25, 0, 0, Math.PI * 2);
      g.fillStyle = spActive ? '#c4b5fd' : '#ddd6fe';
      g.fill();

      /* 大脑 */
      if (brActive) dot(g, bx, by, 33, 'rgba(219, 39, 119, 0.13)');
      g.beginPath();
      g.ellipse(bx, by, 20, 17, 0, 0, Math.PI * 2);
      g.fillStyle = '#fce7f3';
      g.fill();
      g.strokeStyle = brActive ? '#be185d' : '#ec4899';
      g.lineWidth = 2.4;
      g.stroke();
      g.strokeStyle = '#f9a8d4';
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(bx - 6.5, by - 2, 5.5, -1.2, 1.1);
      g.stroke();
      g.beginPath();
      g.arc(bx + 6.5, by - 2, 5.5, -1.9, 0.5);
      g.stroke();
      fillRR(g, bx - 4, by + 13, 8, 10, 3, '#fbcfe8');

      /* 刺激的火花 */
      if (stimAge < 0.38) {
        var sr = 7 + stimAge * 85;
        g.globalAlpha = Math.max(0, 1 - stimAge / 0.38);
        dot(g, q.tip.x, q.tip.y, sr, null, '#f59e0b', 2.6);
        dot(g, q.tip.x, q.tip.y, sr * 0.6, null, '#fb923c', 2);
        g.globalAlpha = 1;
      }

      /* 沿反射弧跑动的神经冲动 */
      if (runState !== 'idle') {
        var col = STAGE_COLOR[st] || '#f97316';
        for (var qi = 3; qi >= 1; qi--) {
          var tp = pathAt(route, Math.max(0, clamp01(runP) * route.total - qi * 9));
          g.globalAlpha = 0.5 - qi * 0.12;
          dot(g, tp.x, tp.y, 5 - qi * 0.9, col);
          g.globalAlpha = 1;
        }
        dot(g, pos.x, pos.y, 11, 'rgba(255, 255, 255, 0.85)');
        dot(g, pos.x, pos.y, 7, col);
        dot(g, pos.x, pos.y, 2.8, '#ffffff');
      }

      /* 标注 */
      txt(g, '感受器', q.tip.x + 9, q.tip.y - 19, 12.5, recActive ? '#c2410c' : '#475569', '700', 'left');
      txt(g, '传入神经', w * 0.32, h * 0.778, 12.5, affActive ? '#1d4ed8' : '#475569', '700', 'center');
      txt(g, '传出神经', w * 0.37, h * 0.315, 12.5, effActive ? '#15803d' : '#475569', '700', 'center');
      txt(g, '效应器', 4, h * 0.36, 12.5, effActive2 ? '#b91c1c' : '#475569', '700', 'left');
      txt(g, '脊髓', sx, syc + 66, 13, spActive ? '#6d28d9' : '#334155', '700', 'center');
      txt(g, '神经中枢', sx, syc + 82, 12, '#64748b', '600', 'center');
      txt(g, '大脑', bx, by - 26, 12.5, brActive ? '#be185d' : '#475569', '700', 'center');
      txt(g, '热源', q.pot.x, q.pot.y + 38, 12, '#9a3412', '600', 'center');

      /* 状态药丸 */
      if (mode === 'spinal') pill(g, 10, 10, '脊髓反射 · 路线短', '#dbeafe', '#1d4ed8', 12.5);
      else pill(g, 10, 10, '大脑参与 · 路线长', '#ede9fe', '#6d28d9', 12.5);
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      drawNerve(g, w, h);
    }

    function syncModeUI() {
      setPressed(btnSpinal, mode === 'spinal');
      setPressed(btnBrain, mode === 'brain');
      modeOut.textContent = mode === 'spinal' ? '脊髓反射' : '大脑参与';
      r1.textContent = mode === 'brain' ? '脊髓 + 大脑' : '脊髓';
      r4.textContent = mode === 'brain' ? '较慢' : '很快';
      noteEl.textContent = NOTE[mode];
      if (canvasObj) canvasObj.redraw();
    }
    function fire() {
      autoDelay = 0;
      runState = 'running';
      runP = 0;
      doneTimer = 0;
      stimAge = 0;
      withdrawTarget = 0;
      syncReadouts();
    }
    function syncReadouts() {
      var t = null;
      if (runState === 'done') t = DUR[mode];
      else if (runState === 'running') t = Math.min(DUR[mode], runP * DUR[mode]);
      var tHtml = t === null ? '—' : t.toFixed(2) + ' <small>s</small>';
      if (tHtml !== lastTimeHtml) {
        lastTimeHtml = tHtml;
        r2.innerHTML = tHtml;
      }
      var act = '等待刺激';
      if (runState === 'done') act = '已缩手';
      else if (runState === 'running') act = '尚未缩手';
      var pos = pathAt(nervePath(canvasObj ? canvasObj.width : 300, NERVE_H), clamp01(runP) * (nervePath(canvasObj ? canvasObj.width : 300, NERVE_H).total));
      if (runState === 'running' && pos.stage === 'effector') act = '正在缩手';
      if (act !== lastActionText) {
        lastActionText = act;
        r3.textContent = act;
        r3.style.color = act === '已缩手' ? '#b91c1c' : (act === '正在缩手' ? '#c2410c' : '');
      }
    }
    function setMode(next) {
      if (mode === next) return;
      mode = next;
      syncModeUI();
      fire();
    }
    function onSpinal() { setMode('spinal'); }
    function onBrain() { setMode('brain'); }
    function onSpeed() {
      speed = parseFloat(speedInput.value) || 1;
      speedOut.textContent = speed + '×';
    }
    function onFire() { fire(); }
    function onLoop() {
      loopOn = !loopOn;
      setPressed(loopBtn, loopOn);
      loopBtn.textContent = loopOn ? '循环演示：开' : '循环演示：关';
    }
    function onCanvasFire() { fire(); }

    btnSpinal.addEventListener('click', onSpinal);
    btnBrain.addEventListener('click', onBrain);
    speedInput.addEventListener('input', onSpeed);
    fireBtn.addEventListener('click', onFire);
    loopBtn.addEventListener('click', onLoop);
    canvas.addEventListener('pointerdown', onCanvasFire);

    canvasObj = H.fitCanvas(canvas, draw, NERVE_H);
    syncModeUI();
    syncReadouts();
    speedOut.textContent = '1×';

    last = performance.now();
    function loop(now) {
      if (!alive) return;
      if (!container.isConnected) { alive = false; return; }
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      nowSec += dt;
      if (autoDelay > 0) {
        autoDelay -= dt;
        if (autoDelay <= 0) fire();
      }
      if (runState === 'running') {
        runP += dt * speed / DUR[mode];
        if (runP >= 1) {
          runP = 1;
          runState = 'done';
          doneTimer = 0;
          withdrawTarget = 1;
        }
      } else if (runState === 'done') {
        doneTimer += dt;
        if (loopOn && doneTimer > 1.35) fire();
        else if (!loopOn && doneTimer > 1.0) withdrawTarget = 0;
      }
      if (withdraw !== withdrawTarget) {
        withdraw += Math.max(-dt * 5.5, Math.min(dt * 5.5, withdrawTarget - withdraw));
      }
      stimAge += dt;
      syncReadouts();
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      btnSpinal.removeEventListener('click', onSpinal);
      btnBrain.removeEventListener('click', onBrain);
      speedInput.removeEventListener('input', onSpeed);
      fireBtn.removeEventListener('click', onFire);
      loopBtn.removeEventListener('click', onLoop);
      canvas.removeEventListener('pointerdown', onCanvasFire);
      if (canvasObj) canvasObj.destroy();
    };
  };

  /* ============================================================
     3. movement：神经系统支配下的运动（屈肘 / 伸肘）
     ============================================================ */
  DEMOS.movement = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='movement-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='屈肘和伸肘时肱二头肌、肱三头肌与肘关节运动的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex:1 1 220px'>" +
            "<div class='control-head'><span>肘关节动作</span><output id='movement-state-out'>伸肘</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-soft btn-sm' id='movement-flex' aria-pressed='false'>屈肘</button>" +
              "<button type='button' class='btn btn-primary btn-sm' id='movement-extend' aria-pressed='true'>伸肘</button>" +
            "</div>" +
          "</div>" +
          H.range('movement-angle', '屈伸程度（伸 → 屈）', 0, 100, 5, 0, '%') +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>当前动作</div><div class='readout-value' id='movement-r1'>伸肘</div></div>" +
          "<div class='readout-item'><div class='readout-label'>肘关节角度</div><div class='readout-value' id='movement-r2'>180°</div></div>" +
          "<div class='readout-item'><div class='readout-label'>肱二头肌</div><div class='readout-value' id='movement-r3'>舒张</div></div>" +
          "<div class='readout-item'><div class='readout-label'>肱三头肌</div><div class='readout-value' id='movement-r4'>收缩</div></div>" +
        "</div>" +
        "<div class='demo-note note' id='movement-note' style='font-size:13px'></div>" +
      "</div>";

    var MOVEMENT_H = 300;
    var canvas = H.$('#movement-canvas', container);
    var flexBtn = H.$('#movement-flex', container);
    var extendBtn = H.$('#movement-extend', container);
    var stateOut = H.$('#movement-state-out', container);
    var angleInput = H.$('#movement-angle', container);
    var angleOut = H.$('#movement-angle-out', container);
    var r1 = H.$('#movement-r1', container), r2 = H.$('#movement-r2', container);
    var r3 = H.$('#movement-r3', container), r4 = H.$('#movement-r4', container);
    var noteEl = H.$('#movement-note', container);

    var f = 0;
    var target = 0;
    var autoDelay = 0.55;
    var alive = true;
    var raf = 0;
    var last = 0;
    var canvasObj = null;
    var lastAction = '', lastAngle = '', lastBi = '', lastTri = '', lastNote = '';

    var NOTE_FLEX = '屈肘时：肱二头肌收缩、肱三头肌舒张，牵引前臂骨绕肘关节向上转动。骨起杠杆作用，关节起支点作用，肌肉收缩提供动力。';
    var NOTE_EXT = '伸肘时：肱三头肌收缩、肱二头肌舒张，牵引前臂骨绕肘关节伸直。骨起杠杆作用，关节起支点作用，肌肉收缩提供动力。';
    var NOTE_MID = '屈伸转换中：多组肌肉在神经系统的支配下协调配合，骨绕关节转动。骨起杠杆作用，关节起支点作用，肌肉收缩提供动力。';

    function drawMovement(g, w, h) {
      var cx = w * 0.48;
      var shY = 42;
      var elbowY = 156;
      var foreLen = Math.min(96, w * 0.33);
      var f2 = H.clamp(f, 0, 1);
      var angDeg = 90 - 110 * f2;
      var ang = H.rad(angDeg);
      var ex = cx, ey = elbowY;
      var hx = ex + Math.cos(ang) * foreLen;
      var hy = ey + Math.sin(ang) * foreLen;
      var cB = f2, cT = 1 - f2;
      var bicepsColor = mixColor('#fca5a5', '#dc2626', cB);
      var tricepsColor = mixColor('#fca5a5', '#dc2626', cT);
      var midY = (shY + elbowY) / 2 + 4;

      /* 角度弧与角度值 */
      g.beginPath();
      g.arc(ex, ey, 38, H.rad(-90), ang, false);
      g.strokeStyle = 'rgba(14, 165, 233, 0.55)';
      g.lineWidth = 2.4;
      g.setLineDash([5, 5]);
      g.stroke();
      g.setLineDash([]);
      var midAng = H.rad((-90 + angDeg) / 2);

      /* 上臂骨 */
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx, shY);
      g.lineTo(ex, ey);
      g.strokeStyle = '#d9b48f';
      g.lineWidth = 17;
      g.stroke();
      g.strokeStyle = '#f7ead9';
      g.lineWidth = 12;
      g.stroke();

      /* 前臂两根骨 */
      var ox = Math.cos(ang + Math.PI / 2) * 4.6, oy = Math.sin(ang + Math.PI / 2) * 4.6;
      g.strokeStyle = '#d9b48f';
      g.lineWidth = 9.5;
      g.beginPath();
      g.moveTo(ex + ox, ey + oy);
      g.lineTo(hx + ox, hy + oy);
      g.stroke();
      g.beginPath();
      g.moveTo(ex - ox, ey - oy);
      g.lineTo(hx - ox, hy - oy);
      g.stroke();
      g.strokeStyle = '#f7ead9';
      g.lineWidth = 5.6;
      g.beginPath();
      g.moveTo(ex + ox, ey + oy);
      g.lineTo(hx + ox, hy + oy);
      g.stroke();
      g.beginPath();
      g.moveTo(ex - ox, ey - oy);
      g.lineTo(hx - ox, hy - oy);
      g.stroke();

      /* 肌肉：收缩时变短变粗、颜色变深 */
      function muscle(mx, c, color) {
        var len = 35.5 - 10.5 * c;
        var halfW = 8.4 + 5.4 * c;
        var top = midY - len, bot = midY + len;
        g.strokeStyle = '#e2c9ad';
        g.lineWidth = 4.2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(mx, shY + 5);
        g.lineTo(mx, top + 2);
        g.moveTo(mx, bot - 2);
        g.lineTo(mx, elbowY - 3);
        g.stroke();
        g.beginPath();
        g.moveTo(mx, top);
        g.bezierCurveTo(mx + halfW, top + len * 0.3, mx + halfW, bot - len * 0.3, mx, bot);
        g.bezierCurveTo(mx - halfW, bot - len * 0.3, mx - halfW, top + len * 0.3, mx, top);
        g.closePath();
        g.fillStyle = color;
        g.fill();
        g.strokeStyle = 'rgba(127, 29, 29, 0.38)';
        g.lineWidth = 1.5;
        g.stroke();
        g.beginPath();
        g.ellipse(mx - halfW * 0.32, midY - len * 0.28, halfW * 0.24, len * 0.3, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255, 255, 255, 0.32)';
        g.fill();
        g.strokeStyle = 'rgba(127, 29, 29, 0.24)';
        g.lineWidth = 1.2;
        for (var s = -1; s <= 1; s += 2) {
          g.beginPath();
          g.moveTo(mx + s * halfW * 0.34, top + len * 0.28);
          g.quadraticCurveTo(mx + s * halfW * 0.64, midY, mx + s * halfW * 0.34, bot - len * 0.28);
          g.stroke();
        }
      }
      muscle(cx - 22, cT, tricepsColor);
      muscle(cx + 21, cB, bicepsColor);

      /* 肩关节、肘关节、手 */
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx - 17, shY - 8);
      g.lineTo(cx + 17, shY - 8);
      g.stroke();
      dot(g, cx, shY, 9.5, '#fde68a', '#d97706', 2.4);
      dot(g, ex, ey, 11.5, '#fde68a', '#d97706', 2.6);
      dot(g, ex, ey, 4.2, '#fff7ed');
      dot(g, hx, hy, 10, '#f8ddc2', '#d9a07a', 2);

      /* 标注 */
      var biStatus = cB > 0.55 ? '收缩' : (cB < 0.45 ? '舒张' : '调整中');
      var triStatus = cT > 0.55 ? '收缩' : (cT < 0.45 ? '舒张' : '调整中');
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(cx + 36, 74);
      g.lineTo(cx + 27, 84);
      g.moveTo(cx - 36, 74);
      g.lineTo(cx - 27, 84);
      g.stroke();
      txt(g, '肱二头肌', cx + 40, 66, 12.5, '#b91c1c', '700', 'left');
      txt(g, biStatus, cx + 40, 84, 12.5, cB > 0.55 ? '#b91c1c' : '#64748b', '700', 'left');
      txt(g, '肱三头肌', cx - 40, 66, 12.5, '#b91c1c', '700', 'right');
      txt(g, triStatus, cx - 40, 84, 12.5, cT > 0.55 ? '#b91c1c' : '#64748b', '700', 'right');
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(cx - 22, ey + 18);
      g.lineTo(cx - 10, ey + 4);
      g.stroke();
      txt(g, '肘关节', cx - 24, ey + 24, 12.5, '#92400e', '700', 'right');

      /* 角度文字放在最上层，加白色描边，避免被肌肉遮住 */
      var angTxt = Math.round(180 - 110 * f2) + '°';
      var lx = ex + Math.cos(midAng) * 56;
      var ly = ey + Math.sin(midAng) * 56 + 4;
      g.font = '700 12.5px ' + FONT;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(248, 251, 255, 0.96)';
      g.strokeText(angTxt, lx, ly);
      g.fillStyle = '#0369a1';
      g.fillText(angTxt, lx, ly);

      /* 底部概念条 */
      var stripTxt = '神经指令 → 肌肉收缩 → 骨绕关节转动';
      g.font = '600 12px ' + FONT;
      var tw = g.measureText(stripTxt).width;
      var sw = Math.min(w - 12, tw + 26);
      fillRR(g, (w - sw) / 2, h - 31, sw, 23, 11.5, 'rgba(255, 255, 255, 0.94)');
      strokeRR(g, (w - sw) / 2, h - 31, sw, 23, 11.5, '#e2e8f0', 1.4);
      txt(g, stripTxt, w / 2, h - 19, 12, '#475569', '600', 'center');
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      drawMovement(g, w, h);
    }

    function syncButtons() {
      setPressed(flexBtn, target > 0.5);
      setPressed(extendBtn, target <= 0.5);
    }
    function syncUI() {
      var f2 = H.clamp(f, 0, 1);
      var action, bi, tri;
      if (f2 >= 0.9) {
        action = '屈肘'; bi = '收缩'; tri = '舒张';
      } else if (f2 <= 0.1) {
        action = '伸肘'; bi = '舒张'; tri = '收缩';
      } else {
        action = '屈伸转换';
        var moving = Math.abs(target - f2) > 0.01;
        if (moving) {
          if (target > f2) { bi = '收缩中'; tri = '舒张中'; }
          else { bi = '舒张中'; tri = '收缩中'; }
        } else if (f2 > 0.5) {
          bi = '收缩中'; tri = '舒张中';
        } else {
          bi = '舒张中'; tri = '收缩中';
        }
      }
      if (action !== lastAction) {
        lastAction = action;
        r1.textContent = action;
        stateOut.textContent = action;
        r1.style.color = action === '屈肘' ? '#b91c1c' : (action === '伸肘' ? '#047857' : '#b45309');
      }
      var angleTxt = Math.round(180 - 110 * f2) + '°';
      if (angleTxt !== lastAngle) {
        lastAngle = angleTxt;
        r2.textContent = angleTxt;
      }
      if (bi !== lastBi) {
        lastBi = bi;
        r3.textContent = bi;
        r3.style.color = bi.indexOf('收缩') === 0 ? '#b91c1c' : (bi.indexOf('舒张') === 0 ? '#64748b' : '#b45309');
      }
      if (tri !== lastTri) {
        lastTri = tri;
        r4.textContent = tri;
        r4.style.color = tri.indexOf('收缩') === 0 ? '#b91c1c' : (tri.indexOf('舒张') === 0 ? '#64748b' : '#b45309');
      }
      var note = action === '屈肘' ? NOTE_FLEX : (action === '伸肘' ? NOTE_EXT : NOTE_MID);
      if (note !== lastNote) {
        lastNote = note;
        noteEl.textContent = note;
      }
    }
    function setTarget(next, fromSlider) {
      target = H.clamp(next, 0, 1);
      syncButtons();
      if (!fromSlider) angleInput.value = Math.round(target * 100);
      angleOut.textContent = Math.round(target * 100) + '%';
    }
    function onFlex() { setTarget(1, false); }
    function onExtend() { setTarget(0, false); }
    function onAngle() {
      var v = parseFloat(angleInput.value);
      if (isNaN(v)) v = 0;
      setTarget(v / 100, true);
      angleOut.textContent = Math.round(v) + '%';
    }

    flexBtn.addEventListener('click', onFlex);
    extendBtn.addEventListener('click', onExtend);
    angleInput.addEventListener('input', onAngle);

    canvasObj = H.fitCanvas(canvas, draw, MOVEMENT_H);
    syncButtons();
    syncUI();

    last = performance.now();
    function loop(now) {
      if (!alive) return;
      if (!container.isConnected) { alive = false; return; }
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (autoDelay > 0) {
        autoDelay -= dt;
        if (autoDelay <= 0) {
          setTarget(1, false);
          autoDelay = 0;
        }
      }
      if (f !== target) {
        f += (target - f) * Math.min(1, dt * 9);
        if (Math.abs(target - f) < 0.002) f = target;
      }
      syncUI();
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      flexBtn.removeEventListener('click', onFlex);
      extendBtn.removeEventListener('click', onExtend);
      angleInput.removeEventListener('input', onAngle);
      if (canvasObj) canvasObj.destroy();
    };
  };

  /* ============================================================
     4. hormone：激素调节（生长激素 / 甲状腺激素 / 胰岛素）
     ============================================================ */
  DEMOS.hormone = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='hormone-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='垂体、甲状腺和胰岛分泌激素以及血糖调节的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex:1 1 260px'>" +
            "<div class='control-head'><span>选择激素</span><output id='hormone-tab-out'>生长激素</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='hormone-tab-growth' aria-pressed='true'>生长激素</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='hormone-tab-thyroid' aria-pressed='false'>甲状腺激素</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='hormone-tab-insulin' aria-pressed='false'>胰岛素</button>" +
            "</div>" +
          "</div>" +
          "<div class='control' style='flex:1 1 220px'>" +
            "<div class='control-head'><span id='hormone-level-label'>生长激素水平</span><output id='hormone-level-out'>50%</output></div>" +
            "<input type='range' id='hormone-level' min='0' max='100' step='1' value='50' aria-label='激素水平'>" +
          "</div>" +
          "<div class='btn-row' id='hormone-insulin-actions' style='display:none'>" +
            "<button type='button' class='btn btn-primary btn-sm' id='hormone-meal'>吃一顿饭</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='hormone-auto' aria-pressed='false'>自动调节：关</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>激素水平</div><div class='readout-value' id='hormone-r1'>50%</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='hormone-r2-label'>生长速度</div><div class='readout-value' id='hormone-r2'>1.0×</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='hormone-r3-label'>身体状态</div><div class='readout-value' id='hormone-r3'>正常生长</div></div>" +
          "<div class='readout-item'><div class='readout-label'>分泌腺体</div><div class='readout-value' id='hormone-r4'>垂体</div></div>" +
        "</div>" +
        "<div class='demo-note note' id='hormone-note' style='font-size:13px'></div>" +
      "</div>";

    var HORMONE_H = 310;
    var canvas = H.$('#hormone-canvas', container);
    var btnGrowth = H.$('#hormone-tab-growth', container);
    var btnThyroid = H.$('#hormone-tab-thyroid', container);
    var btnInsulin = H.$('#hormone-tab-insulin', container);
    var tabOut = H.$('#hormone-tab-out', container);
    var levelInput = H.$('#hormone-level', container);
    var levelOut = H.$('#hormone-level-out', container);
    var levelLabel = H.$('#hormone-level-label', container);
    var insulinActions = H.$('#hormone-insulin-actions', container);
    var mealBtn = H.$('#hormone-meal', container);
    var autoBtn = H.$('#hormone-auto', container);
    var r1 = H.$('#hormone-r1', container);
    var r2LabelEl = H.$('#hormone-r2-label', container), r2 = H.$('#hormone-r2', container);
    var r3LabelEl = H.$('#hormone-r3-label', container), r3 = H.$('#hormone-r3', container);
    var r4 = H.$('#hormone-r4', container);
    var noteEl = H.$('#hormone-note', container);

    var tab = 'growth';
    var levels = { growth: 50, thyroid: 50, insulin: 50 };
    var bloodSugar = 5.2;
    var autoInsulin = false;
    var effInsulin = 50;
    var figH = 136;
    var uptake = [];
    var uptakeAcc = 0;
    var cellPulse = [0, 0, 0];
    var timeSec = 0;
    var alive = true;
    var raf = 0;
    var last = 0;
    var canvasObj = null;

    var TITLES = {
      growth: { name: '生长激素', sub: '促进生长发育', color: '#7c3aed' },
      thyroid: { name: '甲状腺激素', sub: '促进新陈代谢', color: '#d97706' },
      insulin: { name: '胰岛素', sub: '降低血糖', color: '#db2777' }
    };
    var NOTE_GROWTH_LOW = '生长激素由垂体分泌，能促进生长发育。幼年时分泌过少，生长会明显变慢，可能患侏儒症。';
    var NOTE_GROWTH_MID = '生长激素由垂体分泌，能促进生长发育，尤其促进骨骼和肌肉的生长。';
    var NOTE_GROWTH_HIGH = '生长激素由垂体分泌。幼年时分泌过多，生长会过快，可能患巨人症。';
    var NOTE_THYROID_LOW = '甲状腺激素由甲状腺分泌，能促进新陈代谢、促进生长发育、提高神经系统的兴奋性。分泌过少时，代谢变慢，人容易怕冷、精神不振。';
    var NOTE_THYROID_MID = '甲状腺激素由甲状腺分泌，能促进新陈代谢、促进生长发育、提高神经系统的兴奋性。';
    var NOTE_THYROID_HIGH = '甲状腺激素由甲状腺分泌。分泌过多时，代谢过快，人容易怕热、多汗、消瘦、情绪容易激动。';
    var NOTE_INSULIN_OK = '胰岛素由胰岛分泌，能促进组织细胞吸收、利用葡萄糖，从而降低血糖，使血糖保持相对稳定。';
    var NOTE_INSULIN_HIGH = '吃饭后血糖升高。胰岛分泌的胰岛素能促进组织细胞吸收、利用葡萄糖，使血糖降回正常范围；胰岛素不足时，血糖会持续偏高。';

    function region(w) {
      var bx = w * 0.25;
      var x0 = Math.max(bx + 36, w * 0.43);
      var x1 = w - 10;
      return { bx: bx, x0: x0, x1: x1, cw: Math.max(80, x1 - x0) };
    }
    function drawStrip(g, w, h, msg, color) {
      g.font = '600 12px ' + FONT;
      var tw = g.measureText(msg).width;
      var sw = Math.min(w - 12, tw + 26);
      fillRR(g, (w - sw) / 2, h - 31, sw, 23, 11.5, 'rgba(255, 255, 255, 0.94)');
      strokeRR(g, (w - sw) / 2, h - 31, sw, 23, 11.5, '#e2e8f0', 1.4);
      txt(g, msg, w / 2, h - 19, 12, color, '600', 'center');
    }

    function drawBody(g, w, h, reg) {
      var bx = reg.bx;
      var footY = 264;
      var pulse = 0.5 + 0.5 * Math.sin(timeSec * 4);
      /* 分隔线 */
      g.save();
      g.setLineDash([3, 5]);
      g.beginPath();
      g.moveTo(bx + 34, 18);
      g.lineTo(bx + 34, h - 14);
      g.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      g.lineWidth = 1.5;
      g.stroke();
      g.restore();
      /* 影子 */
      g.beginPath();
      g.ellipse(bx, footY + 5, 30, 5, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(148, 163, 184, 0.2)';
      g.fill();
      /* 腿和脚 */
      g.lineCap = 'round';
      g.strokeStyle = '#e9c5a5';
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(bx - 9, 164);
      g.lineTo(bx - 9, footY - 6);
      g.stroke();
      g.beginPath();
      g.moveTo(bx + 9, 164);
      g.lineTo(bx + 9, footY - 6);
      g.stroke();
      g.beginPath();
      g.ellipse(bx - 11, footY - 3, 9, 5, 0, 0, Math.PI * 2);
      g.fillStyle = '#e9c5a5';
      g.fill();
      g.beginPath();
      g.ellipse(bx + 11, footY - 3, 9, 5, 0, 0, Math.PI * 2);
      g.fill();
      /* 手臂 */
      g.strokeStyle = '#e9c5a5';
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(bx - 19, 96);
      g.quadraticCurveTo(bx - 31, 124, bx - 27, 152);
      g.stroke();
      g.beginPath();
      g.moveTo(bx + 19, 96);
      g.quadraticCurveTo(bx + 31, 124, bx + 27, 152);
      g.stroke();
      /* 躯干、脖子、头 */
      fillRR(g, bx - 20, 82, 40, 88, 16, '#fde8d7');
      strokeRR(g, bx - 20, 82, 40, 88, 16, '#e0b088', 1.6);
      fillRR(g, bx - 6, 67, 12, 17, 5, '#fde8d7');
      dot(g, bx, 52, 18, '#fde8d7', '#e0b088', 1.8);
      g.beginPath();
      g.arc(bx, 52, 18, Math.PI * 1.04, Math.PI * 1.96);
      g.strokeStyle = '#64748b';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.stroke();
      /* 面部小点 */
      dot(g, bx - 5.5, 54, 1.5, '#64748b');
      dot(g, bx + 5.5, 54, 1.5, '#64748b');

      /* 垂体 */
      var pOn = tab === 'growth';
      var pCol = '#10b981';
      if (pOn) {
        g.globalAlpha = 0.16 + 0.1 * pulse;
        dot(g, bx, 61, 13 + pulse * 3, pCol);
        g.globalAlpha = 1;
      }
      dot(g, bx, 61, pOn ? 5.6 : 4, pOn ? pCol : '#a7f3d0');
      /* 甲状腺（蝴蝶形） */
      var tOn = tab === 'thyroid';
      var tCol = '#f59e0b';
      if (tOn) {
        g.globalAlpha = 0.16 + 0.1 * pulse;
        dot(g, bx, 86, 14 + pulse * 3, tCol);
        g.globalAlpha = 1;
      }
      dot(g, bx - 5.5, 86, tOn ? 4.9 : 3.8, tOn ? tCol : '#fde68a');
      dot(g, bx + 5.5, 86, tOn ? 4.9 : 3.8, tOn ? tCol : '#fde68a');
      /* 胰岛（胰腺上的小点） */
      var iOn = tab === 'insulin';
      var iCol = '#ec4899';
      if (iOn) {
        g.globalAlpha = 0.16 + 0.1 * pulse;
        dot(g, bx + 3, 130, 15 + pulse * 3, iCol);
        g.globalAlpha = 1;
      }
      g.save();
      g.translate(bx + 2, 129);
      g.rotate(-0.2);
      g.beginPath();
      g.ellipse(0, 0, 15, 5.5, 0, 0, Math.PI * 2);
      g.fillStyle = iOn ? '#fbcfe8' : '#fce7f3';
      g.fill();
      g.strokeStyle = iOn ? '#ec4899' : '#f9a8d4';
      g.lineWidth = 1.8;
      g.stroke();
      g.restore();
      dot(g, bx + 6, 128, iOn ? 3.4 : 2.6, iOn ? '#be185d' : '#f472b6');
      dot(g, bx + 1, 131, iOn ? 2.6 : 2, iOn ? '#be185d' : '#f472b6');

      /* 腺体标注与引线 */
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(42, 58);
      g.lineTo(bx - 10, 60);
      g.moveTo(42, 85);
      g.lineTo(bx - 10, 86);
      g.moveTo(42, 133);
      g.lineTo(bx - 14, 130);
      g.stroke();
      txt(g, '垂体', 3, 62, 12, pOn ? '#047857' : '#64748b', pOn ? '800' : '600', 'left');
      txt(g, '甲状腺', 3, 89, 12, tOn ? '#b45309' : '#64748b', tOn ? '800' : '600', 'left');
      txt(g, '胰岛', 3, 137, 12, iOn ? '#be185d' : '#64748b', iOn ? '800' : '600', 'left');
    }

    function drawGrowth(g, w, h, reg, x0, x1, cw) {
      var lv = levels.growth;
      var groundY = 264;
      var rx = x0 + 10;
      /* 身高尺 */
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(rx, 84);
      g.lineTo(rx, groundY);
      g.stroke();
      for (var yy = 84; yy <= groundY; yy += 15) {
        g.beginPath();
        g.moveTo(rx, yy);
        g.lineTo(rx + (yy % 30 === 0 ? 7 : 4), yy);
        g.strokeStyle = '#cbd5e1';
        g.lineWidth = 1.5;
        g.stroke();
      }
      g.beginPath();
      g.moveTo(x0 + 2, groundY + 2);
      g.lineTo(x1, groundY + 2);
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 2;
      g.stroke();
      txt(g, '身高', rx, 78, 12, '#64748b', '600', 'center');

      /* 长高的小人 */
      var fx = x0 + cw * 0.62;
      var fh = figH;
      var topY = groundY - fh;
      var headR = Math.max(9, fh * 0.125);
      var headCy = topY + headR + 2;
      var bodyTop = headCy + headR + 3;
      var bodyBot = groundY - fh * 0.33;
      var bodyW = Math.max(16, fh * 0.26);
      g.lineCap = 'round';
      g.strokeStyle = '#8b5cf6';
      g.lineWidth = Math.max(5, fh * 0.055);
      g.beginPath();
      g.moveTo(fx - bodyW * 0.25, bodyBot);
      g.lineTo(fx - bodyW * 0.3, groundY - 3);
      g.stroke();
      g.beginPath();
      g.moveTo(fx + bodyW * 0.25, bodyBot);
      g.lineTo(fx + bodyW * 0.3, groundY - 3);
      g.stroke();
      fillRR(g, fx - bodyW / 2, bodyTop, bodyW, bodyBot - bodyTop, bodyW * 0.32, '#8b5cf6');
      g.beginPath();
      g.moveTo(fx - bodyW / 2 + 1, bodyTop + 8);
      g.lineTo(fx - bodyW * 0.84, bodyTop + (bodyBot - bodyTop) * 0.64);
      g.stroke();
      g.beginPath();
      g.moveTo(fx + bodyW / 2 - 1, bodyTop + 8);
      g.lineTo(fx + bodyW * 0.84, bodyTop + (bodyBot - bodyTop) * 0.64);
      g.stroke();
      dot(g, fx, headCy, headR, '#fde8d7', '#d9a07a', 2);
      g.beginPath();
      g.arc(fx, headCy, headR, Math.PI * 1.02, Math.PI * 1.98);
      g.strokeStyle = '#4c1d95';
      g.lineWidth = Math.max(3.4, headR * 0.36);
      g.lineCap = 'round';
      g.stroke();
      dot(g, fx - headR * 0.32, headCy + 1, 1.6, '#475569');
      dot(g, fx + headR * 0.32, headCy + 1, 1.6, '#475569');

      /* 长高的闪光点 */
      var spCount = 3 + Math.round(lv / 25);
      for (var si = 0; si < spCount; si++) {
        var ph = mod(timeSec * (0.35 + lv * 0.004) + si * 0.23, 1);
        var sx2 = fx + Math.sin(si * 2.1 + ph * 3.2) * bodyW * 0.95;
        var sy2 = groundY - 22 - ph * (fh * 0.95);
        g.globalAlpha = Math.sin(ph * Math.PI) * 0.85;
        g.strokeStyle = '#a78bfa';
        g.lineWidth = 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(sx2 - 3.5, sy2);
        g.lineTo(sx2 + 3.5, sy2);
        g.moveTo(sx2, sy2 - 3.5);
        g.lineTo(sx2, sy2 + 3.5);
        g.stroke();
        g.globalAlpha = 1;
      }

      /* 身高标记 */
      g.beginPath();
      g.moveTo(rx + 8, topY);
      g.lineTo(fx - headR - 4, topY);
      g.setLineDash([3, 4]);
      g.strokeStyle = 'rgba(124, 58, 237, 0.42)';
      g.lineWidth = 1.5;
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(rx + 2, topY);
      g.lineTo(rx + 10, topY - 5);
      g.lineTo(rx + 10, topY + 5);
      g.closePath();
      g.fillStyle = '#7c3aed';
      g.fill();

      /* 底部提示条 */
      var msg, col;
      if (lv < 30) { msg = '生长较慢，身高增长慢'; col = '#b45309'; }
      else if (lv > 70) { msg = '生长较快，身高增长快'; col = '#b45309'; }
      else { msg = '正常生长，身高稳步增长'; col = '#047857'; }
      drawStrip(g, w, h, msg, col);
    }

    function drawThyroid(g, w, h, reg, x0, x1, cw) {
      var lv = levels.thyroid;
      var ccx = x0 + cw * 0.33;
      var ccy = 164;
      var cr = Math.min(40, cw * 0.27);
      var cellFill = ramp3('#e0f2fe', '#fef9c3', '#ffedd5', lv / 100);
      var cellStroke = ramp3('#38bdf8', '#f59e0b', '#f97316', lv / 100);
      var pulse = 0.5 + 0.5 * Math.sin(timeSec * 3);
      /* 细胞光晕与轮廓 */
      g.globalAlpha = 0.1 + 0.06 * pulse;
      dot(g, ccx, ccy, cr + 12 + pulse * 2, cellStroke);
      g.globalAlpha = 1;
      dot(g, ccx, ccy, cr, cellFill, cellStroke, 2.6);
      dot(g, ccx + cr * 0.28, ccy - cr * 0.22, cr * 0.22, 'rgba(255, 255, 255, 0.55)');
      /* 细胞里快速运动的粒子：速度随激素水平变化 */
      var speed = 0.5 + lv * 0.055;
      for (var i = 0; i < 14; i++) {
        var a = i * 2.399 + timeSec * speed * (0.75 + (i % 5) * 0.12);
        var rr0 = cr * (0.28 + ((i * 37) % 55) / 100);
        var px = ccx + Math.cos(a) * rr0;
        var py = ccy + Math.sin(a) * rr0;
        dot(g, px, py, 2.9, ramp3('#38bdf8', '#f59e0b', '#ef4444', lv / 100));
      }
      txt(g, '细胞', ccx, ccy + cr + 20, 12, '#64748b', '600', 'center');

      /* 产热温度计 */
      var tx = x0 + cw * 0.82;
      var topT = 104, botT = 214, bulbY = 228, bulbR = 12;
      var fillCol = ramp3('#38bdf8', '#f59e0b', '#ef4444', lv / 100);
      fillRR(g, tx - 8, topT, 16, botT - topT + 6, 8, '#fff1f2');
      strokeRR(g, tx - 8, topT, 16, botT - topT + 6, 8, '#fda4af', 2);
      var fillTop = botT - (lv / 100) * (botT - topT - 12);
      g.save();
      rr(g, tx - 8, topT, 16, botT - topT + 6, 8);
      g.clip();
      g.fillStyle = fillCol;
      g.fillRect(tx - 4, fillTop, 8, botT - fillTop + 10);
      g.restore();
      dot(g, tx, bulbY, bulbR, '#fff1f2', '#fda4af', 2);
      dot(g, tx, bulbY, bulbR - 3.5, fillCol);
      g.strokeStyle = '#fecdd3';
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      for (var tk = 0; tk <= 5; tk++) {
        var ty = topT + 10 + tk * ((botT - topT - 22) / 5);
        g.beginPath();
        g.moveTo(tx + 10, ty);
        g.lineTo(tx + 14, ty);
        g.stroke();
      }
      txt(g, '产热', tx, topT - 12, 12, '#64748b', '600', 'center');

      /* 底部提示条 */
      var msg, col;
      if (lv < 35) { msg = '代谢较慢，产热较少'; col = '#0369a1'; }
      else if (lv > 65) { msg = '代谢较快，产热增多'; col = '#b45309'; }
      else { msg = '代谢正常，产热适中'; col = '#047857'; }
      drawStrip(g, w, h, msg, col);
    }

    function drawInsulin(g, w, h, reg, x0, x1, cw) {
      var vy = 96, vh = 32;
      var markerY = 260, markerH = 12;
      function gx(v) { return x0 + cw * H.clamp((v - 3) / 8, 0, 1); }
      var effI = effInsulin;
      var state = bloodSugar > 6.5 ? 'high' : (bloodSugar < 3.9 ? 'low' : 'normal');
      var stateColor = state === 'high' ? '#dc2626' : (state === 'low' ? '#2563eb' : '#047857');

      /* 图例 */
      dot(g, x0 + 6, 82, 4, '#fbbf24', '#d97706', 1.2);
      txt(g, '葡萄糖', x0 + 14, 86, 12, '#64748b', '600', 'left');
      dot(g, x0 + 73, 82, 3.3, '#3b82f6');
      txt(g, '胰岛素', x0 + 81, 86, 12, '#64748b', '600', 'left');

      /* 血管 */
      fillRR(g, x0, vy, cw, vh, vh / 2, '#fff1f2');
      g.save();
      rr(g, x0, vy, cw, vh, vh / 2);
      g.clip();
      for (var b = 0; b < 5; b++) {
        var bxr = x0 + mod(timeSec * 20 + b * cw / 5, cw);
        g.beginPath();
        g.ellipse(bxr, vy + vh * 0.5 + Math.sin(timeSec * 2 + b * 1.7) * 5, 5.2, 3.2, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(248, 113, 113, 0.6)';
        g.fill();
      }
      var n = H.clamp(Math.round(2 + (bloodSugar - 4.5) * 2.3), 1, 15);
      for (var i = 0; i < n; i++) {
        var gxp = x0 + mod(timeSec * 26 + i * (cw / Math.max(1, n)) + (i % 3) * 5, cw);
        var gyp = vy + 8 + ((i * 29) % 17);
        dot(g, gxp, gyp, 4, '#fbbf24', '#d97706', 1.2);
      }
      var m = Math.round(effI / 100 * 7);
      for (var j = 0; j < m; j++) {
        var ixp = x0 + mod(timeSec * 16 + j * (cw / Math.max(1, m)) + 9, cw);
        var iyp = vy + 9 + ((j * 31) % 15);
        dot(g, ixp, iyp, 3, '#3b82f6', '#ffffff', 1.2);
      }
      g.restore();
      strokeRR(g, x0, vy, cw, vh, vh / 2, '#fda4af', 2.2);

      /* 细胞吸收葡萄糖的箭头与细胞 */
      var effect = (effI / 100) * H.clamp((bloodSugar - 4.5) / 2.2, 0, 1);
      var cellCx = [x0 + cw * 0.18, x0 + cw * 0.5, x0 + cw * 0.82];
      for (var c = 0; c < 3; c++) {
        var cx2 = cellCx[c];
        if (effect > 0.04) {
          g.globalAlpha = 0.22 + effect * 0.7;
          g.strokeStyle = '#16a34a';
          g.lineWidth = 3;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(cx2, 138);
          g.lineTo(cx2, 170);
          g.stroke();
          arrowHead(g, cx2, 175, Math.PI / 2, 8, '#16a34a');
          g.globalAlpha = 1;
        }
        var pulse = cellPulse[c];
        if (pulse > 0.03) dot(g, cx2, 197, 21 + (1 - pulse) * 10, 'rgba(250, 204, 21, ' + (0.35 * pulse).toFixed(3) + ')');
        fillRR(g, cx2 - 16, 181, 32, 32, 10, '#f0fdf4');
        strokeRR(g, cx2 - 16, 181, 32, 32, 10, pulse > 0.2 ? '#f59e0b' : '#86efac', 2);
        dot(g, cx2, 197, 7.5, '#bbf7d0', '#86efac', 1.4);
      }
      txt(g, '组织细胞', x0 + cw / 2, 232, 12, '#64748b', '600', 'center');

      /* 正在被细胞摄取的葡萄糖 */
      for (var u = 0; u < uptake.length; u++) {
        var up = uptake[u];
        var px = up.sx + (up.tx - up.sx) * up.t;
        var py = up.sy + (up.ty - up.sy) * up.t;
        g.globalAlpha = Math.min(1, (1 - up.t) * 2 + 0.3);
        dot(g, px, py, 3.4, '#fbbf24', '#d97706', 1.1);
        g.globalAlpha = 1;
      }

      /* 血糖浓度条 */
      txt(g, '血糖浓度', x0, 252, 12, '#64748b', '600', 'left');
      txt(g, bloodSugar.toFixed(1) + ' mmol/L', x1, 252, 12.5, stateColor, '800', 'right');
      g.save();
      rr(g, x0, markerY, cw, markerH, 6);
      g.clip();
      g.fillStyle = '#dbeafe';
      g.fillRect(gx(3), markerY, gx(4.0) - gx(3), markerH);
      g.fillStyle = '#bbf7d0';
      g.fillRect(gx(4.0), markerY, gx(6.5) - gx(4.0), markerH);
      g.fillStyle = '#fecaca';
      g.fillRect(gx(6.5), markerY, gx(11) - gx(6.5), markerH);
      g.restore();
      var mkx = H.clamp(gx(bloodSugar), x0 + 7, x1 - 7);
      dot(g, mkx, markerY + markerH / 2, 7.5, '#ffffff', stateColor, 3);
      txt(g, '偏低', gx(3.4), 294, 12, 'rgba(37, 99, 235, 0.8)', '600', 'center');
      txt(g, '正常', gx(5.25), 294, 12, 'rgba(5, 150, 105, 0.9)', '600', 'center');
      txt(g, '偏高', gx(9.0), 294, 12, 'rgba(220, 38, 38, 0.8)', '600', 'center');
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var reg = region(w);
      drawBody(g, w, h, reg);
      var meta = TITLES[tab];
      txt(g, meta.name, reg.x0, 36, 15, meta.color, '800', 'left');
      txt(g, meta.sub, reg.x0, 54, 12, '#64748b', '600', 'left');
      if (tab === 'growth') drawGrowth(g, w, h, reg, reg.x0, reg.x1, reg.cw);
      else if (tab === 'thyroid') drawThyroid(g, w, h, reg, reg.x0, reg.x1, reg.cw);
      else drawInsulin(g, w, h, reg, reg.x0, reg.x1, reg.cw);
    }

    function syncUI() {
      var r1Txt, r2L, r2Txt, r3L, r3Txt, r3Col, r4Txt, note;
      if (tab === 'growth') {
        var lg = levels.growth;
        r1Txt = lg + '%';
        r2L = '生长速度';
        r2Txt = (0.5 + lg / 100).toFixed(1) + '×';
        r3L = '身体状态';
        r3Txt = lg < 30 ? '生长较慢' : (lg > 70 ? '生长较快' : '正常生长');
        r3Col = (lg < 30 || lg > 70) ? '#b45309' : '#047857';
        r4Txt = '垂体';
        note = lg < 30 ? NOTE_GROWTH_LOW : (lg > 70 ? NOTE_GROWTH_HIGH : NOTE_GROWTH_MID);
      } else if (tab === 'thyroid') {
        var lt = levels.thyroid;
        r1Txt = lt + '%';
        r2L = '代谢速度';
        r2Txt = (0.5 + lt / 100).toFixed(1) + '×';
        r3L = '身体状态';
        r3Txt = lt < 35 ? '代谢较慢' : (lt > 65 ? '代谢较快' : '代谢正常');
        r3Col = (lt < 35 || lt > 65) ? '#b45309' : '#047857';
        r4Txt = '甲状腺';
        note = lt < 35 ? NOTE_THYROID_LOW : (lt > 65 ? NOTE_THYROID_HIGH : NOTE_THYROID_MID);
      } else {
        effInsulin = autoInsulin ? H.clamp(Math.round((bloodSugar - 4.3) * 24), 0, 100) : levels.insulin;
        r1Txt = effInsulin + '%' + (autoInsulin ? ' · 自动' : '');
        r2L = '血糖浓度';
        r2Txt = bloodSugar.toFixed(1) + ' mmol/L';
        r3L = '血糖状态';
        r3Txt = bloodSugar > 6.5 ? '偏高' : (bloodSugar < 3.9 ? '偏低' : '正常');
        r3Col = bloodSugar > 6.5 ? '#dc2626' : (bloodSugar < 3.9 ? '#1d4ed8' : '#047857');
        r4Txt = '胰岛';
        note = bloodSugar > 6.5 ? NOTE_INSULIN_HIGH : NOTE_INSULIN_OK;
      }
      setText(r1, r1Txt);
      setText(r2LabelEl, r2L);
      if (tab === 'insulin') {
        var unitHtml = bloodSugar.toFixed(1) + ' <small>mmol/L</small>';
        if (r2.innerHTML !== unitHtml) r2.innerHTML = unitHtml;
      } else {
        setText(r2, r2Txt);
      }
      r2.style.color = '#0f172a';
      setText(r3LabelEl, r3L);
      setText(r3, r3Txt);
      r3.style.color = r3Col;
      setText(r4, r4Txt);
      setText(noteEl, note);
      setText(levelLabel, tab === 'growth' ? '生长激素水平' : (tab === 'thyroid' ? '甲状腺激素水平' : '胰岛素水平'));
      var sliderVal = tab === 'insulin' && autoInsulin ? effInsulin : levels[tab];
      if (String(sliderVal) !== levelInput.value) levelInput.value = sliderVal;
      setText(levelOut, sliderVal + '%');
      setText(tabOut, tab === 'growth' ? '生长激素' : (tab === 'thyroid' ? '甲状腺激素' : '胰岛素'));
      setText(autoBtn, '自动调节：' + (autoInsulin ? '开' : '关'));
      setPressed(autoBtn, autoInsulin);
      var dis = tab === 'insulin' && autoInsulin;
      if (levelInput.disabled !== dis) levelInput.disabled = dis;
      levelInput.style.opacity = dis ? '0.45' : '';
    }

    function setTab(next) {
      if (tab === next) return;
      tab = next;
      if (tab !== 'insulin') uptake.length = 0;
      setPressed(btnGrowth, tab === 'growth');
      setPressed(btnThyroid, tab === 'thyroid');
      setPressed(btnInsulin, tab === 'insulin');
      insulinActions.style.display = tab === 'insulin' ? 'flex' : 'none';
      syncUI();
      if (canvasObj) canvasObj.redraw();
    }
    function onGrowth() { setTab('growth'); }
    function onThyroid() { setTab('thyroid'); }
    function onInsulin() { setTab('insulin'); }
    function onLevel() {
      var v = H.clamp(parseFloat(levelInput.value) || 0, 0, 100);
      if (tab === 'insulin' && autoInsulin) return;
      levels[tab] = v;
      syncUI();
    }
    function onMeal() {
      bloodSugar = Math.min(11, bloodSugar + 4.2);
      syncUI();
    }
    function onAuto() {
      autoInsulin = !autoInsulin;
      if (!autoInsulin) {
        levels.insulin = H.clamp(Math.round((bloodSugar - 4.3) * 24), 0, 100);
      }
      syncUI();
    }

    btnGrowth.addEventListener('click', onGrowth);
    btnThyroid.addEventListener('click', onThyroid);
    btnInsulin.addEventListener('click', onInsulin);
    levelInput.addEventListener('input', onLevel);
    mealBtn.addEventListener('click', onMeal);
    autoBtn.addEventListener('click', onAuto);

    canvasObj = H.fitCanvas(canvas, draw, HORMONE_H);
    syncUI();

    last = performance.now();
    function loop(now) {
      if (!alive) return;
      if (!container.isConnected) { alive = false; return; }
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      timeSec += dt;

      /* 生长小人平滑长高 */
      var targetH = 96 + levels.growth * 0.8;
      if (Math.abs(targetH - figH) > 0.05) figH += (targetH - figH) * Math.min(1, dt * 5);
      else figH = targetH;

      /* 细胞被吸收时的光晕衰减 */
      for (var ci = 0; ci < 3; ci++) cellPulse[ci] = Math.max(0, cellPulse[ci] - dt * 2.4);

      if (tab === 'insulin') {
        effInsulin = autoInsulin ? H.clamp(Math.round((bloodSugar - 4.3) * 24), 0, 100) : levels.insulin;
        if (bloodSugar > 4.5) bloodSugar += -(effInsulin / 100) * 0.7 * (bloodSugar - 4.5) * dt;
        else if (bloodSugar < 4.5) bloodSugar = Math.min(4.5, bloodSugar + 0.1 * dt);
        bloodSugar = H.clamp(bloodSugar, 3.5, 11);
        var reg = region(canvasObj ? canvasObj.width : 300);
        var effect = (effInsulin / 100) * H.clamp((bloodSugar - 4.5) / 2.2, 0, 1);
        uptakeAcc += effect * 6 * dt;
        while (uptakeAcc >= 1) {
          uptakeAcc -= 1;
          if (uptake.length >= 24) continue;
          var ci2 = Math.floor(Math.random() * 3);
          var cellX = reg.x0 + reg.cw * (0.18 + 0.32 * ci2);
          uptake.push({
            sx: cellX + (Math.random() * 22 - 11), sy: 128,
            tx: cellX + (Math.random() * 10 - 5), ty: 183,
            t: 0, dur: 0.5 + Math.random() * 0.22, ci: ci2
          });
        }
        if (uptakeAcc > 3) uptakeAcc = 0;
        for (var ui = uptake.length - 1; ui >= 0; ui--) {
          var up = uptake[ui];
          up.t += dt / up.dur;
          if (up.t >= 1) {
            cellPulse[up.ci] = 1;
            uptake.splice(ui, 1);
          }
        }
      } else {
        effInsulin = levels.insulin;
      }

      syncUI();
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      btnGrowth.removeEventListener('click', onGrowth);
      btnThyroid.removeEventListener('click', onThyroid);
      btnInsulin.removeEventListener('click', onInsulin);
      levelInput.removeEventListener('input', onLevel);
      mealBtn.removeEventListener('click', onMeal);
      autoBtn.removeEventListener('click', onAuto);
      if (canvasObj) canvasObj.destroy();
    };
  };

})();