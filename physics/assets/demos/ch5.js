/* 小从同学的物理闯关 · 第 5 章知识点动画（透镜、生活中的透镜、凸透镜成像规律、眼睛和眼镜、显微镜和望远镜） */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var H = window.DEMO_HELPERS;

  var RAY = '#f59e0b';
  var OBJ_COLOR = '#2563eb';
  var IMG_COLOR = '#e11d48';

  function f1(n) { return Math.round(n * 10) / 10; }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function ensureCss() {
    if (document.getElementById('demo-anim-css')) return;
    var st = document.createElement('style');
    st.id = 'demo-anim-css';
    st.textContent = "@keyframes dFlow{to{stroke-dashoffset:-20}}" +
      "@keyframes dPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.45)}}" +
      ".dflow{stroke-dasharray:4 16;stroke-linecap:round;animation:dFlow .9s linear infinite;pointer-events:none}" +
      ".dpulse{transform-box:fill-box;transform-origin:center;animation:dPulse 1.3s ease-in-out infinite}" +
      ".dpaused .dflow,.dpaused .dpulse{animation-play-state:paused}";
    document.head.appendChild(st);
  }

  function setPressed(btn, on) {
    if (!btn) return;
    btn.classList.toggle('btn-primary', !!on);
    btn.classList.toggle('btn-soft', !on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function readoutItem(id, label, small, span) {
    return "<div class='readout-item'" + (span ? " style='grid-column:1/-1'" : "") + "><div class='readout-label'>" + label + "</div><div class='readout-value'" + (small ? " style='font-size:14px'" : "") + " id='" + id + "'>—</div></div>";
  }

  function lineTag(x1, y1, x2, y2, color, width, extra) {
    return "<line x1='" + f1(x1) + "' y1='" + f1(y1) + "' x2='" + f1(x2) + "' y2='" + f1(y2) + "' stroke='" + color + "' stroke-width='" + (width || 2) + "' stroke-linecap='round'" + (extra || '') + " />";
  }

  function svgLabel(x, y, str, o) {
    o = o || {};
    return "<text x='" + f1(x) + "' y='" + f1(y) + "' font-size='" + (o.size || 12) + "' fill='" + (o.fill || '#475569') + "' text-anchor='" + (o.anchor || 'middle') + "'" + (o.weight ? " font-weight='" + o.weight + "'" : '') + " stroke='#ffffff' stroke-width='3' stroke-linejoin='round' paint-order='stroke'>" + esc(str) + "</text>";
  }

  function addFlow(flow, x1, y1, x2, y2) {
    flow.push("<line x1='" + f1(x1) + "' y1='" + f1(y1) + "' x2='" + f1(x2) + "' y2='" + f1(y2) + "' stroke='#fffbeb' stroke-width='3.2' class='dflow' />");
  }

  function addSeg(base, flow, x1, y1, x2, y2, prefix, arrow) {
    if (arrow) base.push(H.arrowLine(x1, y1, x2, y2, RAY, prefix, false, 2.4));
    else base.push(lineTag(x1, y1, x2, y2, RAY, 2.4));
    addFlow(flow, x1, y1, x2, y2);
  }

  function clipRay(x1, y1, dx, dy, maxX, minY, maxY) {
    var t = (maxX - x1) / dx;
    if (dy > 0) t = Math.min(t, (maxY - y1) / dy);
    else if (dy < 0) t = Math.min(t, (minY - y1) / dy);
    if (t < 0) t = 0;
    return [x1 + dx * t, y1 + dy * t];
  }

  function convexLensPath(x, cy, half) {
    return "<path d='M " + f1(x) + " " + f1(cy - half) + " Q " + f1(x + 13) + " " + f1(cy) + " " + f1(x) + " " + f1(cy + half) + " Q " + f1(x - 13) + " " + f1(cy) + " " + f1(x) + " " + f1(cy - half) + " Z' fill='#dbeafe' stroke='#2563eb' stroke-width='2.5' />";
  }

  function vArrow(x, yBase, yTip, color, dashed) {
    var dir = yTip < yBase ? -1 : 1;
    var head = 9, hw = 5.5;
    var lineEnd = yTip - dir * head * 0.55;
    var s = lineTag(x, yBase, x, lineEnd, color, 3.5, dashed ? " stroke-dasharray='5 4'" : '');
    s += "<polygon points='" + f1(x) + "," + f1(yTip) + " " + f1(x - hw) + "," + f1(yTip - dir * head) + " " + f1(x + hw) + "," + f1(yTip - dir * head) + "' fill='" + color + "' />";
    return s;
  }

  function eyeIcon(x, y, hw) {
    var s = "<path d='M " + f1(x - hw) + " " + f1(y) + " Q " + f1(x) + " " + f1(y - hw * 0.9) + " " + f1(x + hw) + " " + f1(y) + " Q " + f1(x) + " " + f1(y + hw * 0.9) + " " + f1(x - hw) + " " + f1(y) + " Z' fill='#ffffff' stroke='#334155' stroke-width='1.8' />";
    s += "<circle cx='" + f1(x - hw * 0.18) + "' cy='" + f1(y) + "' r='" + f1(hw * 0.34) + "' fill='#0f172a' />";
    s += "<circle cx='" + f1(x - hw * 0.28) + "' cy='" + f1(y - hw * 0.12) + "' r='" + f1(hw * 0.09) + "' fill='#ffffff' />";
    return s;
  }

  /* 凸透镜成像光路：按物距 u、焦距 f 计算像距、像高，并自动缩放使物、像都在画面内。
     返回 { html, mode: 'none'|'far'|'real'|'virtual', far, near, v, m, real } */
  function thinLensDiagram(u, f, cfg) {
    var w = cfg.w, top = cfg.top || 0, h = cfg.h, cy = cfg.cy, hcm = cfg.hcm || 3.5;
    var prefix = cfg.prefix, show2F = !!cfg.show2F;
    var halfH = Math.min(cy - top - 28, top + h - cy - 28);
    var near = Math.abs(u - f) < 0.3;
    var v = near ? 0 : (u * f) / (u - f);
    var real = v > 0;
    var m = near ? 0 : Math.abs(v / u);
    var far = !near && Math.abs(v) > 70;
    var mode = near ? 'none' : (far ? 'far' : (real ? 'real' : 'virtual'));
    var s, objX = 24, lensX = 200, imgX = 100, objH = 0, imgH = 0;

    if (near) {
      s = Math.min((w * 0.30) / u, (w * 0.20) / f, halfH / (hcm * 1.25), 14);
      lensX = Math.max(w * 0.46, u * s + 24 + 34);
      objX = lensX - u * s;
      objH = hcm * s;
    } else if (far) {
      s = Math.min((w * 0.34) / u, halfH / (hcm * 1.25), 14);
      if (real) {
        objX = 24;
        lensX = objX + u * s;
      } else {
        lensX = w * 0.62;
        objX = lensX - u * s;
      }
      objH = hcm * s;
    } else {
      var sH = real ? (w - 52) / (u + v) : (w * 0.64 - 24) / Math.abs(v);
      var sV = halfH / (hcm * Math.max(1, m));
      s = Math.min(sH, sV, 14);
      objH = hcm * s;
      imgH = m * objH;
      if (real) {
        var total = (u + v) * s;
        var startX = (w - total) / 2;
        objX = startX;
        lensX = startX + u * s;
        imgX = lensX + v * s;
      } else {
        lensX = Math.max(w * 0.64, Math.abs(v) * s + 24);
        imgX = lensX - Math.abs(v) * s;
        objX = lensX - u * s;
      }
    }

    var out = [];
    var labels = [];
    var base = [];
    var flow = [];
    out.push("<rect x='0' y='" + top + "' width='" + w + "' height='" + h + "' rx='12' fill='#f8fbff' />");
    out.push(lineTag(12, cy, w - 12, cy, '#cbd5e1', 1.5, " stroke-dasharray='2 6'"));
    out.push("<circle cx='" + f1(lensX) + "' cy='" + f1(cy) + "' r='4' fill='#ffffff' stroke='#94a3b8' stroke-width='1.5' />");

    var fpx = f * s;
    function markF(x, label, muted) {
      if (x < 14 || x > w - 14) return;
      out.push("<circle cx='" + f1(x) + "' cy='" + f1(cy) + "' r='3' fill='" + (muted ? '#94a3b8' : '#b45309') + "' />");
      labels.push(svgLabel(x, cy + 18, label, { size: 13, fill: muted ? '#64748b' : '#b45309', weight: 700 }));
    }
    if (mode === 'virtual' || (far && !real)) {
      markF(lensX - fpx, 'F');
      if (show2F) markF(lensX - 2 * fpx, '2F', true);
    } else {
      markF(lensX - fpx, 'F');
      markF(lensX + fpx, 'F');
      if (show2F) {
        markF(lensX - 2 * fpx, '2F', true);
        markF(lensX + 2 * fpx, '2F', true);
      }
    }
    labels.push(svgLabel(14, cy + 18, '主光轴', { size: 12, fill: '#94a3b8', anchor: 'start' }));

    var lh = Math.min(74, halfH + 10);
    out.push(convexLensPath(lensX, cy, lh));
    out.push(H.svgText(lensX, top + 17, cfg.lensLabel || '凸透镜', { size: 14, fill: '#1d4ed8', anchor: 'middle', weight: 700 }));

    var tipY = cy - objH;
    var maxX = w - 14, minY = top + 5, maxY = top + h - 5;
    addSeg(base, flow, objX, tipY, lensX, tipY, prefix, false);
    var end1 = clipRay(lensX, tipY, fpx, objH, maxX, minY, maxY);
    addSeg(base, flow, lensX, tipY, end1[0], end1[1], prefix, true);
    addSeg(base, flow, objX, tipY, lensX, cy, prefix, false);
    var end2 = clipRay(lensX, cy, u * s, objH, maxX, minY, maxY);
    addSeg(base, flow, lensX, cy, end2[0], end2[1], prefix, true);

    out.push(base.join(''));
    out.push(flow.join(''));

    if (mode === 'virtual' || (far && !real)) {
      var t1x = (lensX - 8) / fpx;
      var t1y = objH > 0 ? (tipY - minY) / objH : 9999;
      var t1 = Math.max(0, Math.min(t1x, t1y));
      out.push(lineTag(lensX, tipY, lensX - fpx * t1, tipY - objH * t1, '#94a3b8', 1.8, " stroke-dasharray='5 5'"));
      var t2x = (lensX - 8) / (u * s);
      var t2y = objH > 0 ? (cy - minY) / objH : 9999;
      var t2 = Math.max(0, Math.min(t2x, t2y));
      out.push(lineTag(lensX, cy, lensX - u * s * t2, cy - objH * t2, '#94a3b8', 1.8, " stroke-dasharray='5 5'"));
    }

    out.push(vArrow(objX, cy, cy - objH, OBJ_COLOR));
    labels.push(svgLabel(objX, cy - objH - 9, '物', { size: 15, fill: '#1d4ed8', weight: 700, anchor: objX < 34 ? 'start' : 'middle' }));

    if (mode === 'real') {
      out.push(vArrow(imgX, cy, cy + imgH, IMG_COLOR));
      labels.push(svgLabel(imgX, Math.min(cy + imgH + 19, top + h - 8), '实像', { size: 15, fill: '#be123c', weight: 700, anchor: imgX > w - 50 ? 'end' : 'middle' }));
    } else if (mode === 'virtual') {
      out.push(vArrow(imgX, cy, cy - imgH, IMG_COLOR, true));
      labels.push(svgLabel(imgX, cy - imgH - 9, '虚像', { size: 15, fill: '#be123c', weight: 700, anchor: imgX < 42 ? 'start' : 'middle' }));
    }

    out.push(labels.join(''));

    if (mode === 'none' || mode === 'far') {
      var msg = mode === 'none' ? 'u = f：折射光平行射出，不成像' : (real ? '像在很远处（超出画面）' : '虚像在很远处（超出画面）');
      out.push("<rect x='" + f1(w / 2 - 112) + "' y='" + f1(top + h - 33) + "' width='224' height='25' rx='7' fill='#ffffff' opacity='0.94' />");
      out.push(svgLabel(w / 2, top + h - 15, msg, { size: 13, fill: '#475569', weight: 700 }));
    }

    return { html: out.join(''), mode: mode, far: far, near: near, real: real, v: v, m: m, s: s, objX: objX, imgX: imgX, lensX: lensX };
  }

  /* ============================================================
     5-1 lens：透镜（凸透镜会聚、凹透镜发散）
     ============================================================ */
  DEMOS.lens = function (container, ctx) {
    ensureCss();
    container.innerHTML = [
      "<div class='demo-wrap'>",
      "<svg id='lens-svg' class='demo-canvas' viewBox='0 0 440 280' preserveAspectRatio='xMidYMid meet' role='img' aria-label='平行光经过凸透镜会聚、经过凹透镜发散的动画' style='display:block;width:100%;height:auto'>",
      H.arrowDefs('lens'),
      "<g id='lens-scene'></g>",
      "</svg>",
      H.legend([{ color: '#f59e0b', label: '光线' }, { color: '#2563eb', label: '透镜' }, { color: '#94a3b8', label: '反向延长线' }]),
      "<div class='demo-controls'>",
      "<div class='control'><div class='control-head'><span>透镜种类</span><output id='lens-kind-out'>凸透镜</output></div>",
      "<div class='btn-row' id='lens-kinds'>",
      "<button type='button' class='btn btn-primary btn-sm' data-kind='convex' aria-pressed='true'>凸透镜</button>",
      "<button type='button' class='btn btn-soft btn-sm' data-kind='concave' aria-pressed='false'>凹透镜</button>",
      "</div></div>",
      H.range('lens-f', '焦距 f', 6, 14, 1, 10, ' cm'),
      "<div class='btn-row'><button type='button' class='btn btn-soft btn-sm' id='lens-pause'>暂停光路</button></div>",
      "</div>",
      "<div class='readout'>",
      readoutItem('lens-kind-read', '透镜种类'),
      readoutItem('lens-f-read', '焦距 f'),
      readoutItem('lens-effect', '对光的作用'),
      readoutItem('lens-focus-read', '焦点', true),
      "</div>",
      "<div class='demo-note' id='lens-note'></div>",
      "</div>"
    ].join('');

    var svg = H.$('#lens-svg', container);
    var scene = H.$('#lens-scene', container);
    var kind = 'convex', f = 10, paused = false;
    var fInput = H.$('#lens-f', container), fOut = H.$('#lens-f-out', container);
    var kindBtns = H.$$('#lens-kinds button', container);
    var kindOut = H.$('#lens-kind-out', container);
    var kindRead = H.$('#lens-kind-read', container), fRead = H.$('#lens-f-read', container);
    var effectEl = H.$('#lens-effect', container), focusEl = H.$('#lens-focus-read', container);
    var noteEl = H.$('#lens-note', container), pauseBtn = H.$('#lens-pause', container);

    function render() {
      var w = 440, cy = 140, lensX = 200, fpx = f * 8.5;
      var hs = [-66, -33, 0, 33, 66];
      var base = [], flow = [];
      var s = "<rect x='0' y='0' width='440' height='280' rx='12' fill='#f8fbff' />";
      s += lineTag(12, cy, 428, cy, '#cbd5e1', 1.5, " stroke-dasharray='2 6'");
      s += H.svgText(16, 32, '平行光入射', { size: 13, fill: '#b45309', anchor: 'start', weight: 700 });
      s += H.svgText(lensX, 26, kind === 'convex' ? '凸透镜' : '凹透镜', { size: 16, fill: '#1d4ed8', anchor: 'middle', weight: 700 });
      if (kind === 'convex') {
        s += "<path d='M 200 58 Q 222 140 200 222 Q 178 140 200 58 Z' fill='#dbeafe' stroke='#2563eb' stroke-width='2.5' />";
      } else {
        s += "<path d='M 188 58 Q 208 140 188 222 L 212 222 Q 192 140 212 58 Z' fill='#dbeafe' stroke='#2563eb' stroke-width='2.5' />";
      }
      hs.forEach(function (hh) {
        var y = cy + hh;
        base.push(lineTag(16, y, lensX, y, RAY, 2.4));
        addFlow(flow, 16, y, lensX, y);
        var end = kind === 'convex' ? clipRay(lensX, y, fpx, -hh, 426, 10, 270) : clipRay(lensX, y, fpx, hh, 426, 10, 270);
        base.push(lineTag(lensX, y, end[0], end[1], RAY, 2.4));
        addFlow(flow, lensX, y, end[0], end[1]);
        if (kind === 'concave' && hh !== 0) {
          base.push(lineTag(lensX, y, lensX - fpx, cy, '#94a3b8', 1.8, " stroke-dasharray='5 5'"));
        }
      });
      s += base.join('');
      s += flow.join('');
      s += "<circle cx='" + f1(lensX - fpx) + "' cy='" + cy + "' r='4' fill='#b45309' class='dpulse' />";
      s += svgLabel(lensX - fpx, cy + 19, kind === 'convex' ? 'F' : '虚焦点 F', { size: 13, fill: '#b45309', weight: 700 });
      if (kind === 'convex') {
        s += "<circle cx='" + f1(lensX + fpx) + "' cy='" + cy + "' r='4' fill='#b45309' class='dpulse' />";
        s += svgLabel(lensX + fpx, cy + 19, 'F', { size: 13, fill: '#b45309', weight: 700 });
      }
      var b1 = kind === 'convex' ? lensX : lensX - fpx;
      var b2 = kind === 'convex' ? lensX + fpx : lensX;
      var by = cy + 108;
      s += lineTag(b1, by, b2, by, '#64748b', 1.5);
      s += lineTag(b1, by - 5, b1, by + 5, '#64748b', 1.5);
      s += lineTag(b2, by - 5, b2, by + 5, '#64748b', 1.5);
      s += svgLabel((b1 + b2) / 2, by - 6, 'f = ' + f + ' cm', { size: 13, fill: '#475569', weight: 700 });
      scene.innerHTML = s;

      kindOut.textContent = kind === 'convex' ? '凸透镜' : '凹透镜';
      fOut.textContent = f + ' cm';
      kindRead.textContent = kind === 'convex' ? '凸透镜' : '凹透镜';
      fRead.innerHTML = f + ' <small>cm</small>';
      effectEl.textContent = kind === 'convex' ? '会聚' : '发散';
      focusEl.textContent = kind === 'convex' ? '实焦点（异侧）' : '虚焦点（同侧）';
      noteEl.textContent = kind === 'convex'
        ? '凸透镜对光有会聚作用：平行于主光轴的光，折射后会聚在焦点 F。焦点到光心的距离叫焦距 f。'
        : '凹透镜对光有发散作用：平行光经凹透镜后向外发散，折射光的反向延长线相交于虚焦点 F。';
      kindBtns.forEach(function (b) { setPressed(b, b.getAttribute('data-kind') === kind); });
    }

    kindBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        kind = b.getAttribute('data-kind');
        render();
      });
    });
    fInput.addEventListener('input', function () {
      f = parseInt(fInput.value, 10);
      render();
    });
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      svg.classList.toggle('dpaused', paused);
      pauseBtn.textContent = paused ? '继续光路' : '暂停光路';
    });

    render();
    return function cleanup() {
      paused = true;
      if (svg) svg.classList.add('dpaused');
    };
  };

  /* ============================================================
     5-2 camera：生活中的透镜（照相机 / 投影仪 / 放大镜）
     ============================================================ */
  DEMOS.camera = function (container, ctx) {
    ensureCss();
    var F = 10;
    container.innerHTML = [
      "<div class='demo-wrap'>",
      "<svg id='camera-svg' class='demo-canvas' viewBox='0 0 440 270' preserveAspectRatio='xMidYMid meet' role='img' aria-label='照相机、投影仪、放大镜成像光路动画' style='display:block;width:100%;height:auto'>",
      H.arrowDefs('camera'),
      "<g id='camera-scene'></g>",
      "</svg>",
      H.legend([{ color: '#f59e0b', label: '光线' }, { color: '#2563eb', label: '物体' }, { color: '#e11d48', label: '像' }]),
      "<div class='demo-controls'>",
      "<div class='control'><div class='control-head'><span>生活场景</span><output id='camera-scene-out'>照相机</output></div>",
      "<div class='btn-row' id='camera-scenes'>",
      "<button type='button' class='btn btn-primary btn-sm' data-kind='camera' data-u='30' aria-pressed='true'>照相机</button>",
      "<button type='button' class='btn btn-soft btn-sm' data-kind='projector' data-u='14' aria-pressed='false'>投影仪</button>",
      "<button type='button' class='btn btn-soft btn-sm' data-kind='magnifier' data-u='7' aria-pressed='false'>放大镜</button>",
      "</div></div>",
      H.range('camera-u', '物距 u（f = 10 cm）', 4, 36, 0.5, 30, ' cm'),
      "<div class='btn-row'><button type='button' class='btn btn-soft btn-sm' id='camera-auto'>自动移动物体</button></div>",
      "</div>",
      "<div class='readout'>",
      readoutItem('camera-u-read', '物距 u'),
      readoutItem('camera-v-read', '像距 v'),
      readoutItem('camera-nature', '像的性质', true, true),
      readoutItem('camera-app', '生活中的应用', false, true),
      "</div>",
      "<div class='demo-note' id='camera-note'></div>",
      "</div>"
    ].join('');

    var scene = H.$('#camera-scene', container);
    var uInput = H.$('#camera-u', container), uOut = H.$('#camera-u-out', container);
    var autoBtn = H.$('#camera-auto', container);
    var sceneBtns = H.$$('#camera-scenes button', container);
    var sceneOut = H.$('#camera-scene-out', container);
    var uRead = H.$('#camera-u-read', container), vRead = H.$('#camera-v-read', container);
    var natureEl = H.$('#camera-nature', container), appEl = H.$('#camera-app', container);
    var noteEl = H.$('#camera-note', container);

    var u = 30, auto = false, raf = 0, last = 0, dir = -1;
    var NATURE = { camera: '倒立、缩小、实像', equal: '倒立、等大、实像', projector: '倒立、放大、实像', magnifier: '正立、放大、虚像', none: '不成像' };
    var APP = { camera: '照相机', equal: '测焦距', projector: '投影仪', magnifier: '放大镜', none: '—' };
    var NOTE = {
      camera: 'u > 2f：成倒立、缩小的实像，照相机就是利用这个原理。成实像时，物近像远像变大。',
      equal: 'u = 2f：成倒立、等大的实像，像距 v = 2f。',
      projector: 'f < u < 2f：成倒立、放大的实像，投影仪就是利用这个原理。成实像时，物近像远像变大。',
      magnifier: 'u < f：成正立、放大的虚像，像与物在透镜同侧，放大镜就是利用这个原理。',
      none: 'u = f：折射光平行射出，不能会聚成像。'
    };

    function classify(x, f) {
      if (Math.abs(x - f) < 0.26) return 'none';
      if (x > 2 * f + 0.26) return 'camera';
      if (Math.abs(x - 2 * f) <= 0.26) return 'equal';
      if (x > f + 0.26) return 'projector';
      return 'magnifier';
    }

    function render() {
      var info = thinLensDiagram(u, F, { w: 440, h: 270, top: 0, cy: 135, hcm: 3.5, prefix: 'camera', show2F: false });
      scene.innerHTML = info.html;
      var kind = classify(u, F);
      uOut.textContent = f1(u) + ' cm';
      uInput.value = String(Math.round(u * 2) / 2);
      uRead.innerHTML = f1(u) + ' <small>cm</small>';
      if (kind === 'none') {
        vRead.textContent = '—';
      } else if (info.far) {
        vRead.textContent = '很大';
      } else {
        vRead.innerHTML = f1(Math.abs(info.v)) + ' <small>cm</small>';
      }
      natureEl.textContent = NATURE[kind];
      appEl.textContent = APP[kind];
      sceneOut.textContent = APP[kind] === '—' ? '不成像' : (kind === 'equal' ? 'u = 2f' : APP[kind]);
      noteEl.textContent = NOTE[kind] + (info.far ? ' 此时像距很大，像在很远处。' : '');
      sceneBtns.forEach(function (b) { setPressed(b, b.getAttribute('data-kind') === kind); });
    }

    function stopAuto() {
      if (!auto) return;
      auto = false;
      cancelAnimationFrame(raf);
      autoBtn.textContent = '自动移动物体';
      setPressed(autoBtn, false);
    }

    function step(now) {
      if (!auto) return;
      if (!last) last = now;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      u += dir * 8 * dt;
      if (u <= 4) { u = 4; dir = 1; }
      if (u >= 36) { u = 36; dir = -1; }
      render();
      raf = requestAnimationFrame(step);
    }

    uInput.addEventListener('input', function () {
      stopAuto();
      u = parseFloat(uInput.value);
      render();
    });
    sceneBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        stopAuto();
        u = parseFloat(b.getAttribute('data-u'));
        render();
      });
    });
    autoBtn.addEventListener('click', function () {
      if (auto) { stopAuto(); return; }
      auto = true;
      last = 0;
      dir = u >= 18 ? -1 : 1;
      setPressed(autoBtn, true);
      autoBtn.textContent = '暂停移动';
      raf = requestAnimationFrame(step);
    });

    render();
    return function cleanup() {
      auto = false;
      cancelAnimationFrame(raf);
    };
  };

  /* ============================================================
     5-3 imaging：凸透镜成像的规律（物距滑块 + 焦距选择 + 规律带 + 自动演示）
     ============================================================ */
  DEMOS.imaging = function (container, ctx) {
    ensureCss();
    container.innerHTML = [
      "<div class='demo-wrap'>",
      "<svg id='imaging-svg' class='demo-canvas' viewBox='0 0 440 352' preserveAspectRatio='xMidYMid meet' role='img' aria-label='凸透镜成像规律与物距规律带动画' style='display:block;width:100%;height:auto'>",
      H.arrowDefs('imaging'),
      "<g id='imaging-scene'></g>",
      "</svg>",
      H.legend([{ color: '#f59e0b', label: '光线' }, { color: '#2563eb', label: '物体' }, { color: '#e11d48', label: '像' }]),
      "<div id='imaging-band-html' style='display:flex;gap:6px;flex-wrap:wrap'></div>",
      "<div class='demo-controls'>",
      H.range('imaging-u', '物距 u', 4, 40, 0.5, 30, ' cm'),
      "<div class='control'><div class='control-head'><span>焦距 f</span><output id='imaging-f-out'>10 cm</output></div>",
      "<select id='imaging-f' aria-label='选择凸透镜焦距'><option value='8'>8 cm</option><option value='10' selected>10 cm</option><option value='12'>12 cm</option></select></div>",
      "<div class='btn-row'><button type='button' class='btn btn-soft btn-sm' id='imaging-auto'>自动演示（从远到近）</button></div>",
      "</div>",
      "<div class='readout'>",
      readoutItem('imaging-u-read', '物距 u'),
      readoutItem('imaging-v-read', '像距 v'),
      readoutItem('imaging-nature', '像的性质', true, true),
      readoutItem('imaging-app', '对应应用 / 规律', false, true),
      "</div>",
      "<div class='demo-note' id='imaging-note'></div>",
      "</div>"
    ].join('');

    var scene = H.$('#imaging-scene', container);
    var uInput = H.$('#imaging-u', container), uOut = H.$('#imaging-u-out', container);
    var fInput = H.$('#imaging-f', container), fOut = H.$('#imaging-f-out', container);
    var autoBtn = H.$('#imaging-auto', container);
    var uRead = H.$('#imaging-u-read', container), vRead = H.$('#imaging-v-read', container);
    var natureEl = H.$('#imaging-nature', container), appEl = H.$('#imaging-app', container);
    var noteEl = H.$('#imaging-note', container);
    var bandHtmlEl = H.$('#imaging-band-html', container);

    var u = 30, f = 10, auto = false, raf = 0, last = 0, dir = -1;
    var NATURE = { camera: '倒立、缩小、实像', equal: '倒立、等大、实像', projector: '倒立、放大、实像', magnifier: '正立、放大、虚像', none: '不成像' };
    var APP = { camera: '照相机', equal: '测焦距', projector: '投影仪', magnifier: '放大镜', none: '—' };
    var NOTE = {
      camera: 'u > 2f：成倒立、缩小的实像（照相机）。成实像时，物近像远像变大。',
      equal: 'u = 2f：成倒立、等大的实像，像距 v = 2f。',
      projector: 'f < u < 2f：成倒立、放大的实像（投影仪）。成实像时，物近像远像变大。',
      magnifier: 'u < f：成正立、放大的虚像，像与物在透镜同侧（放大镜）。',
      none: 'u = f：折射光平行射出，不成像。'
    };

    function classify(x, ff) {
      if (Math.abs(x - ff) < 0.26) return 'none';
      if (x > 2 * ff + 0.26) return 'camera';
      if (Math.abs(x - 2 * ff) <= 0.26) return 'equal';
      if (x > ff + 0.26) return 'projector';
      return 'magnifier';
    }

    function bandHtml(x, ff, kind) {
      var x0 = 20, x1 = 420, y = 268, bh = 38, span = 400;
      var fx = x0 + (ff / 40) * span, tx = x0 + (2 * ff / 40) * span;
      var segs = [
        { a: x0, b: fx, cond: 'u<f', nat: '正立放大虚像', color: '#dbeafe', ink: '#1e40af', key: 'magnifier' },
        { a: fx, b: tx, cond: 'f<u<2f', nat: '倒立放大实像', color: '#fef3c7', ink: '#92400e', key: 'projector' },
        { a: tx, b: x1, cond: 'u>2f', nat: '倒立缩小实像', color: '#dcfce7', ink: '#166534', key: 'camera' }
      ];
      var s = "<rect x='10' y='252' width='420' height='92' rx='12' fill='#f8fbff' />";
      segs.forEach(function (g) {
        s += "<rect x='" + f1(g.a) + "' y='" + y + "' width='" + f1(g.b - g.a) + "' height='" + bh + "' fill='" + g.color + "' />";
      });
      s += "<rect x='" + x0 + "' y='" + y + "' width='" + span + "' height='" + bh + "' rx='9' fill='none' stroke='#cbd5e1' stroke-width='1.5' />";
      segs.forEach(function (g) {
        var cx = (g.a + g.b) / 2;
        s += svgLabel(cx, y + 24, g.cond, { size: 15, fill: g.ink, weight: 700 });
        if (g.key === kind) s += "<rect x='" + f1(g.a + 1.5) + "' y='" + (y + 1.5) + "' width='" + f1(g.b - g.a - 3) + "' height='" + (bh - 3) + "' rx='8' fill='none' stroke='#0f172a' stroke-width='2' />";
      });
      s += svgLabel(x0, 324, '0', { size: 13, fill: '#64748b' });
      s += svgLabel(fx, 324, 'f', { size: 13, fill: '#64748b', weight: 700 });
      s += svgLabel(tx, 324, '2f', { size: 13, fill: '#64748b', weight: 700 });
      s += svgLabel(x1, 324, '40', { size: 13, fill: '#64748b' });
      s += H.svgText(20, 341, '规律带：物距 u 由近到远 →（分界点 f、2f）', { size: 13, fill: '#64748b', anchor: 'start', weight: 700 });
      var xm = x0 + (x / 40) * span;
      s += lineTag(xm, y - 8, xm, y + bh + 6, '#e11d48', 2);
      s += "<polygon points='" + f1(xm) + "," + (y - 1) + " " + f1(xm - 6) + "," + (y - 11) + " " + f1(xm + 6) + "," + (y - 11) + "' fill='#e11d48' />";
      return s;
    }

    function render() {
      var info = thinLensDiagram(u, f, { w: 440, h: 248, top: 0, cy: 124, hcm: 3.5, prefix: 'imaging', show2F: true });
      var kind = classify(u, f);
      scene.innerHTML = info.html + bandHtml(u, f, kind);
      uOut.textContent = f1(u) + ' cm';
      uInput.value = String(Math.round(u * 2) / 2);
      fOut.textContent = f + ' cm';
      uRead.innerHTML = f1(u) + ' <small>cm</small>';
      if (kind === 'none') vRead.textContent = '—';
      else if (info.far) vRead.textContent = '很大';
      else vRead.innerHTML = f1(Math.abs(info.v)) + ' <small>cm</small>';
      natureEl.textContent = NATURE[kind];
      appEl.textContent = APP[kind];
      noteEl.textContent = NOTE[kind] + (info.far ? ' 此时像距很大，像在很远处。' : '');
      var chips = [
        { key: 'magnifier', bg: '#dbeafe', fg: '#1e40af', txt: 'u<f 正立放大虚像' },
        { key: 'projector', bg: '#fef3c7', fg: '#92400e', txt: 'f<u<2f 倒立放大实像' },
        { key: 'camera', bg: '#dcfce7', fg: '#166534', txt: 'u>2f 倒立缩小实像' }
      ];
      bandHtmlEl.innerHTML = chips.map(function (g) {
        var on = g.key === kind;
        return "<span style='flex:1 1 92px;text-align:center;padding:6px 8px;border-radius:10px;font-size:12px;font-weight:700;line-height:1.35;background:" + g.bg + ";color:" + g.fg + ";" + (on ? "box-shadow:0 0 0 2px #0f172a inset;" : "opacity:.6;") + "'>" + esc(g.txt) + "</span>";
      }).join('');
    }

    function stopAuto() {
      if (!auto) return;
      auto = false;
      cancelAnimationFrame(raf);
      autoBtn.textContent = '自动演示（从远到近）';
      setPressed(autoBtn, false);
    }

    function step(now) {
      if (!auto) return;
      if (!last) last = now;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      u += dir * 12 * dt;
      if (u <= 4) { u = 4; dir = 1; }
      if (u >= 40) { u = 40; dir = -1; }
      render();
      raf = requestAnimationFrame(step);
    }

    uInput.addEventListener('input', function () {
      stopAuto();
      u = parseFloat(uInput.value);
      render();
    });
    fInput.addEventListener('change', function () {
      stopAuto();
      f = parseInt(fInput.value, 10);
      render();
    });
    autoBtn.addEventListener('click', function () {
      if (auto) { stopAuto(); return; }
      auto = true;
      last = 0;
      if (u >= 32) { u = 40; dir = -1; }
      else if (u <= 8) { u = 4; dir = 1; }
      setPressed(autoBtn, true);
      autoBtn.textContent = '暂停自动演示';
      raf = requestAnimationFrame(step);
    });

    render();
    return function cleanup() {
      auto = false;
      cancelAnimationFrame(raf);
    };
  };

  /* ============================================================
     5-4 eye：眼睛和眼镜
     ============================================================ */
  DEMOS.eye = function (container, ctx) {
    ensureCss();
    container.innerHTML = [
      "<div class='demo-wrap'>",
      "<svg id='eye-svg' class='demo-canvas' viewBox='0 0 440 280' preserveAspectRatio='xMidYMid meet' role='img' aria-label='正常眼、近视眼、远视眼的光路和眼镜矫正动画' style='display:block;width:100%;height:auto'>",
      H.arrowDefs('eye'),
      "<g id='eye-scene'></g>",
      "</svg>",
      H.legend([{ color: '#f59e0b', label: '光线' }, { color: '#fb923c', label: '视网膜' }, { color: '#e11d48', label: '会聚点' }]),
      "<div class='demo-controls'>",
      "<div class='control'><div class='control-head'><span>眼睛的状态</span><output id='eye-type-out'>正常眼</output></div>",
      "<div class='btn-row' id='eye-types'>",
      "<button type='button' class='btn btn-primary btn-sm' data-eye='normal' aria-pressed='true'>正常眼</button>",
      "<button type='button' class='btn btn-soft btn-sm' data-eye='myopia' aria-pressed='false'>近视眼</button>",
      "<button type='button' class='btn btn-soft btn-sm' data-eye='hyperopia' aria-pressed='false'>远视眼</button>",
      "</div></div>",
      "<div class='btn-row'><button type='button' class='btn btn-soft btn-sm' id='eye-glasses' aria-pressed='false'>戴上眼镜</button><button type='button' class='btn btn-soft btn-sm' id='eye-pause'>暂停光线</button></div>",
      "</div>",
      "<div class='readout'>",
      readoutItem('eye-type-read', '眼睛类型'),
      readoutItem('eye-glass-read', '眼镜'),
      readoutItem('eye-where', '成像位置', true, true),
      readoutItem('eye-lens-read', '晶状体 / 眼球', true, true),
      "</div>",
      "<div class='demo-note' id='eye-note'></div>",
      "</div>"
    ].join('');

    var svg = H.$('#eye-svg', container);
    var scene = H.$('#eye-scene', container);
    var eyeType = 'normal', glasses = false, paused = false;
    var typeBtns = H.$$('#eye-types button', container);
    var typeOut = H.$('#eye-type-out', container);
    var glassesBtn = H.$('#eye-glasses', container), pauseBtn = H.$('#eye-pause', container);
    var typeRead = H.$('#eye-type-read', container), lensRead = H.$('#eye-lens-read', container);
    var whereRead = H.$('#eye-where', container), glassRead = H.$('#eye-glass-read', container);
    var noteEl = H.$('#eye-note', container);

    var EYE = {
      normal: { name: '正常眼', lens: '晶状体厚薄适中', where: '视网膜上' },
      myopia: { name: '近视眼', lens: '晶状体太厚（眼球前后径过长）', where: '视网膜前' },
      hyperopia: { name: '远视眼', lens: '晶状体太薄（眼球前后径过短）', where: '视网膜后' }
    };
    var GLASS = { normal: '平光镜', myopia: '凹透镜', hyperopia: '凸透镜' };

    function render() {
      var cy = 128, cx = 326, lensX = 288, retinaX = 394, glassX = 168, objX = 32, tipY = cy - 36;
      var base = [], flow = [], labels = [];
      var focusX = eyeType === 'normal' ? retinaX : (eyeType === 'myopia' ? 354 : 430);
      var s = "<rect x='0' y='0' width='440' height='280' rx='12' fill='#f8fbff' />";
      s += "<circle cx='" + cx + "' cy='" + cy + "' r='78' fill='#eff6ff' stroke='#7dd3fc' stroke-width='3' />";
      s += "<path d='" + H.arcPath(cx, cy, 68, -60, 60) + "' fill='none' stroke='#fb923c' stroke-width='7' stroke-linecap='round' />";
      s += "<path d='M 256 96 Q 234 128 256 160' fill='none' stroke='#38bdf8' stroke-width='5' stroke-linecap='round' />";
      s += "<path d='M 288 86 Q 308 128 288 170 Q 268 128 288 86 Z' fill='#dbeafe' stroke='#2563eb' stroke-width='2.5' />";

      if (glasses) {
        if (eyeType === 'myopia') {
          s += "<path d='M 150 84 Q 182 128 150 172 L 186 172 Q 154 128 186 84 Z' fill='#dbeafe' stroke='#2563eb' stroke-width='2.5' />";
        } else if (eyeType === 'hyperopia') {
          s += "<path d='M 168 82 Q 196 128 168 174 Q 140 128 168 82 Z' fill='#dbeafe' stroke='#2563eb' stroke-width='2.5' />";
        } else {
          s += "<rect x='162' y='86' width='12' height='84' rx='6' fill='#e0f2fe' stroke='#38bdf8' stroke-width='2' />";
        }
        labels.push(svgLabel(168, 68, eyeType === 'myopia' ? '凹透镜（近视镜）' : (eyeType === 'hyperopia' ? '凸透镜（远视镜）' : '平光镜'), { size: 13, fill: '#1d4ed8', weight: 700 }));
      }

      if (glasses) {
        var gHs = eyeType === 'myopia' ? [-26, 0, 26] : (eyeType === 'hyperopia' ? [-36, 0, 36] : [-30, 0, 30]);
        var lHs = eyeType === 'myopia' ? [-34, 0, 34] : (eyeType === 'hyperopia' ? [-18, 0, 18] : [-30, 0, 30]);
        gHs.forEach(function (gh, i) {
          var lh = lHs[i];
          addSeg(base, flow, objX, tipY, glassX, cy + gh, 'eye', false);
          addSeg(base, flow, glassX, cy + gh, lensX, cy + lh, 'eye', false);
          addSeg(base, flow, lensX, cy + lh, retinaX, cy, 'eye', false);
          addSeg(base, flow, retinaX, cy, 402, cy - lh * 8 / (retinaX - lensX), 'eye', true);
        });
      } else {
        [-22, 0, 22].forEach(function (lh) {
          addSeg(base, flow, objX, tipY, lensX, cy + lh, 'eye', false);
          if (eyeType === 'hyperopia') {
            var yRet = cy - lh * (retinaX - lensX) / (focusX - lensX);
            addSeg(base, flow, lensX, cy + lh, retinaX, yRet, 'eye', false);
            base.push(lineTag(retinaX, yRet, focusX, cy, RAY, 1.8, " stroke-dasharray='5 5'"));
          } else {
            addSeg(base, flow, lensX, cy + lh, focusX, cy, 'eye', false);
            var beyondX = eyeType === 'myopia' ? 400 : 404;
            var slope = -lh / (focusX - lensX);
            addSeg(base, flow, focusX, cy, beyondX, cy + slope * (beyondX - focusX), 'eye', true);
          }
        });
      }

      s += base.join('');
      s += flow.join('');
      var dotX = glasses ? retinaX : focusX;
      s += "<circle cx='" + f1(dotX) + "' cy='" + cy + "' r='4.5' fill='#e11d48' class='dpulse' />";
      labels.push(svgLabel(dotX, cy - 17, '会聚点', { size: 13, fill: '#be123c', weight: 700, anchor: dotX > 390 ? 'end' : 'middle' }));
      s += vArrow(objX, cy, tipY, OBJ_COLOR);
      labels.push(svgLabel(objX, tipY - 8, '物体', { size: 13, fill: '#1d4ed8', weight: 700 }));
      labels.push(svgLabel(284, 74, '晶状体', { size: 13, fill: '#1d4ed8', weight: 700 }));
      labels.push(lineTag(378, 214, 370, 184, '#fb923c', 1.6));
      labels.push(svgLabel(380, 228, '视网膜', { size: 13, fill: '#c2410c', weight: 700 }));
      s += labels.join('');
      scene.innerHTML = s;

      var info = EYE[eyeType];
      typeOut.textContent = info.name;
      typeRead.textContent = info.name;
      lensRead.textContent = info.lens;
      whereRead.textContent = (glasses && eyeType !== 'normal') ? '视网膜上（矫正后）' : info.where;
      glassRead.textContent = glasses ? GLASS[eyeType] : '未戴眼镜';
      if (eyeType === 'normal') {
        noteEl.textContent = '正常眼：晶状体把来自物体的光正好会聚在视网膜上，看远处、近处的物体都清楚。' + (glasses ? ' 正常眼不需要矫正，平光镜不改变光的会聚程度。' : '');
      } else if (eyeType === 'myopia') {
        noteEl.textContent = glasses
          ? '近视眼：晶状体太厚（或眼球前后径过长），光会聚在视网膜前。戴上凹透镜后，光先发散一些，再经晶状体会聚到视网膜上。'
          : '近视眼：晶状体太厚（或眼球前后径过长），光会聚在视网膜前，看远处模糊。矫正办法：戴凹透镜，让光先发散一些，再会聚到视网膜上。';
      } else {
        noteEl.textContent = glasses
          ? '远视眼：晶状体太薄（或眼球前后径过短），光会聚在视网膜后。戴上凸透镜后，光先会聚一些，再经晶状体会聚到视网膜上。'
          : '远视眼：晶状体太薄（或眼球前后径过短），光会聚在视网膜后，看近处模糊。矫正办法：戴凸透镜，让光先会聚一些，再会聚到视网膜上。';
      }
      typeBtns.forEach(function (b) { setPressed(b, b.getAttribute('data-eye') === eyeType); });
      setPressed(glassesBtn, glasses);
      glassesBtn.textContent = glasses ? '摘下眼镜' : '戴上眼镜';
    }

    typeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        eyeType = b.getAttribute('data-eye');
        render();
      });
    });
    glassesBtn.addEventListener('click', function () {
      glasses = !glasses;
      render();
    });
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      svg.classList.toggle('dpaused', paused);
      pauseBtn.textContent = paused ? '继续光线' : '暂停光线';
    });

    render();
    return function cleanup() {
      paused = true;
      if (svg) svg.classList.add('dpaused');
    };
  };

  /* ============================================================
     5-5 scope：显微镜和望远镜
     ============================================================ */
  DEMOS.scope = function (container, ctx) {
    ensureCss();
    container.innerHTML = [
      "<div class='demo-wrap'>",
      "<svg id='scope-svg' class='demo-canvas' viewBox='0 0 440 300' preserveAspectRatio='xMidYMid meet' role='img' aria-label='望远镜和显微镜的两片透镜光路与视角对比动画' style='display:block;width:100%;height:auto'>",
      H.arrowDefs('scope'),
      "<g id='scope-scene'></g>",
      "</svg>",
      H.legend([{ color: '#f59e0b', label: '光线' }, { color: '#2563eb', label: '透镜 / 物体' }, { color: '#e11d48', label: '中间像' }]),
      "<div class='demo-controls'>",
      "<div class='control'><div class='control-head'><span>观察仪器</span><output id='scope-mode-out'>望远镜</output></div>",
      "<div class='btn-row' id='scope-modes'>",
      "<button type='button' class='btn btn-primary btn-sm' data-mode='telescope' aria-pressed='true'>望远镜</button>",
      "<button type='button' class='btn btn-soft btn-sm' data-mode='microscope' aria-pressed='false'>显微镜</button>",
      "</div></div>",
      "<div class='btn-row'><button type='button' class='btn btn-soft btn-sm' id='scope-pause'>暂停光线</button></div>",
      "</div>",
      "<div class='readout'>",
      readoutItem('scope-obj', '物镜成像', true, true),
      readoutItem('scope-eye-part', '目镜作用', true, true),
      readoutItem('scope-mag', '放大倍数', true),
      readoutItem('scope-target', '观察对象', true),
      "</div>",
      "<div class='demo-note' id='scope-note'></div>",
      "</div>"
    ].join('');

    var svg = H.$('#scope-svg', container);
    var scene = H.$('#scope-scene', container);
    var mode = 'telescope', paused = false;
    var modeBtns = H.$$('#scope-modes button', container);
    var modeOut = H.$('#scope-mode-out', container);
    var pauseBtn = H.$('#scope-pause', container);
    var objRead = H.$('#scope-obj', container), eyeRead = H.$('#scope-eye-part', container);
    var magRead = H.$('#scope-mag', container), targetRead = H.$('#scope-target', container);
    var noteEl = H.$('#scope-note', container);

    function scopeStrip() {
      var a1 = Math.atan2(12, 152) * 180 / Math.PI;
      var a2 = Math.atan2(28, 148) * 180 / Math.PI;
      var s = "<rect x='12' y='200' width='416' height='88' rx='12' fill='#ffffff' stroke='#e2e8f0' stroke-width='1.5' />";
      s += lineTag(218, 208, 218, 282, '#e2e8f0', 1.5);
      s += svgLabel(24, 218, '直接看：视角小', { size: 13, fill: '#475569', weight: 700, anchor: 'start' });
      s += svgLabel(230, 218, '用仪器看：视角大', { size: 13, fill: '#b45309', weight: 700, anchor: 'start' });
      s += "<polygon points='196,252 44,240 44,252' fill='#fbbf24' opacity='0.25' />";
      s += "<polygon points='420,252 272,224 272,252' fill='#fbbf24' opacity='0.3' />";
      s += lineTag(196, 252, 44, 240, '#94a3b8', 1.5, " stroke-dasharray='4 4'");
      s += lineTag(196, 252, 44, 252, '#94a3b8', 1.5, " stroke-dasharray='4 4'");
      s += "<path d='" + H.arcPath(196, 252, 42, 180, 180 + a1) + "' fill='none' stroke='#f59e0b' stroke-width='2.5' stroke-linecap='round' />";
      s += vArrow(44, 252, 240, OBJ_COLOR);
      s += eyeIcon(196, 252, 15);
      s += lineTag(420, 252, 272, 224, '#94a3b8', 1.5, " stroke-dasharray='4 4'");
      s += lineTag(420, 252, 272, 252, '#94a3b8', 1.5, " stroke-dasharray='4 4'");
      s += "<path d='" + H.arcPath(420, 252, 50, 180, 180 + a2) + "' fill='none' stroke='#f59e0b' stroke-width='2.5' stroke-linecap='round' />";
      s += vArrow(272, 252, 224, OBJ_COLOR);
      s += eyeIcon(420, 252, 15);
      return s;
    }

    function render() {
      var cy = 110;
      var base = [], flow = [], labels = [];
      var s = "<rect x='0' y='0' width='440' height='300' rx='12' fill='#f8fbff' />";
      s += lineTag(12, cy, 430, cy, '#cbd5e1', 1.5, " stroke-dasharray='2 6'");
      if (mode === 'telescope') {
        var xO = 108, xE = 196, xI = 170, f1 = 62, f2 = 19, xS = 28, xEye = 330;
        var tanA = 0.18;
        var yI = cy + tanA * f1;
        [-30, 0, 30].forEach(function (ho) {
          var hi = cy + ho;
          var yStart = hi - tanA * (xO - xS);
          var yE = yI + (yI - hi) / f1 * (xE - xI);
          var slopeOut = -(yI - cy) / f2;
          var yOut = yE + slopeOut * (xEye - xE);
          addSeg(base, flow, xS, yStart, xO, hi, 'scope', false);
          addSeg(base, flow, xO, hi, xE, yE, 'scope', false);
          addSeg(base, flow, xE, yE, xEye, yOut, 'scope', true);
        });
        s += H.svgText(14, 26, '远处物体射来的光（平行光）', { size: 13, fill: '#475569', anchor: 'start', weight: 700 });
        s += convexLensPath(xO, cy, 56) + convexLensPath(xE, cy, 42);
        s += base.join('') + flow.join('');
        s += vArrow(xI, cy, yI, IMG_COLOR);
        labels.push(svgLabel(146, 188, '中间像', { size: 13, fill: '#be123c', weight: 700 }));
        labels.push(lineTag(167, 123, 154, 176, '#e11d48', 1.5, " stroke-dasharray='3 3'"));
        labels.push(svgLabel(xO, 42, '物镜', { size: 14, fill: '#1d4ed8', weight: 700 }));
        labels.push(svgLabel(xE, 60, '目镜', { size: 14, fill: '#1d4ed8', weight: 700 }));
        labels.push(svgLabel(346, 82, '眼睛', { size: 13, fill: '#334155', weight: 700 }));
        s += labels.join('') + eyeIcon(346, 47, 16);
      } else {
        var xO2 = 120, xE2 = 240, xI2 = 210, xObj = 75, xEye2 = 332, objTipY = cy - 10;
        var rays = [
          [[xObj, objTipY], [xO2, cy - 10], [xE2, cy + 30], [xEye2, cy - 31.33]],
          [[xObj, objTipY], [xO2, cy], [xE2, cy + 26.67], [xEye2, cy - 34.67]],
          [[xObj, objTipY], [xO2, cy + 20], [xE2, cy + 20], [xEye2, cy - 41.33]]
        ];
        rays.forEach(function (pts) {
          for (var i = 0; i < pts.length - 1; i++) {
            addSeg(base, flow, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'scope', i === pts.length - 2);
          }
        });
        s += H.svgText(14, 26, '物体放在物镜的一倍焦距稍外', { size: 13, fill: '#475569', anchor: 'start', weight: 700 });
        s += convexLensPath(xO2, cy, 48) + convexLensPath(xE2, cy, 44);
        s += base.join('') + flow.join('');
        s += vArrow(xObj, cy, objTipY, OBJ_COLOR);
        s += vArrow(xI2, cy, cy + 20, IMG_COLOR);
        labels.push(svgLabel(172, 188, '中间像', { size: 13, fill: '#be123c', weight: 700 }));
        labels.push(lineTag(207, 133, 190, 176, '#e11d48', 1.5, " stroke-dasharray='3 3'"));
        labels.push(svgLabel(xO2, 48, '物镜', { size: 14, fill: '#1d4ed8', weight: 700 }));
        labels.push(svgLabel(xE2, 56, '目镜', { size: 14, fill: '#1d4ed8', weight: 700 }));
        labels.push(svgLabel(xObj, 90, '物体', { size: 13, fill: '#1d4ed8', weight: 700 }));
        labels.push(svgLabel(348, 104, '眼睛', { size: 13, fill: '#334155', weight: 700 }));
        s += labels.join('') + eyeIcon(348, 75, 16);
      }
      s += scopeStrip();
      scene.innerHTML = s;

      modeOut.textContent = mode === 'telescope' ? '望远镜' : '显微镜';
      if (mode === 'telescope') {
        objRead.textContent = '倒立、缩小的实像';
        targetRead.textContent = '远处的物体';
        noteEl.textContent = '望远镜：远处物体的光经过物镜，成倒立、缩小的实像（中间像）；目镜相当于放大镜，再把这个像放大，视角变大，所以远处的物体看起来又大又近。放大倍数 = 物镜倍数 × 目镜倍数。';
      } else {
        objRead.textContent = '倒立、放大的实像';
        targetRead.textContent = '微小物体';
        noteEl.textContent = '显微镜：物体放在物镜一倍焦距稍外，物镜成倒立、放大的实像（中间像）；目镜相当于放大镜，再放大一次，所以微小物体也能看得很清楚。放大倍数 = 物镜倍数 × 目镜倍数。';
      }
      eyeRead.textContent = '相当于放大镜，再放大一次';
      magRead.textContent = '物镜 × 目镜';
      modeBtns.forEach(function (b) { setPressed(b, b.getAttribute('data-mode') === mode); });
    }

    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        render();
      });
    });
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      svg.classList.toggle('dpaused', paused);
      pauseBtn.textContent = paused ? '继续光线' : '暂停光线';
    });

    render();
    return function cleanup() {
      paused = true;
      if (svg) svg.classList.add('dpaused');
    };
  };
})();
