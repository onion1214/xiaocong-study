/* 小从同学的物理闯关 · 知识动画公共工具 */
(function () {
  'use strict';
  const DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  const H = window.DEMO_HELPERS = window.DEMO_HELPERS || {};
  H.$ = (sel, root) => (root || document).querySelector(sel);
  H.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  H.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  H.fmt = (v, n = 1) => Number(v).toFixed(n);
  H.deg = (r) => r * 180 / Math.PI;
  H.rad = (d) => d * Math.PI / 180;
  H.polar = function (cx, cy, r, angle) { const a = H.rad(angle); return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }; };
  H.arcPath = function (cx, cy, r, a1, a2) {
    const p1 = H.polar(cx, cy, r, a1), p2 = H.polar(cx, cy, r, a2);
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0;
    return 'M ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
  };
  const ARROW_COLORS = ['#f59e0b', '#2563eb', '#16a34a', '#7c3aed', '#e11d48'];
  H.arrowDefs = function (prefix) {
    return '<defs>' + ARROW_COLORS.map((c, i) =>
      "<marker id='" + prefix + "-arrow-" + i + "' viewBox='0 0 10 10' refX='8.5' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M 0 0 L 10 5 L 0 10 z' fill='" + c + "'/></marker>"
    ).join('') + '</defs>';
  };
  H.arrowLine = function (x1, y1, x2, y2, color, prefix, dashed, width) {
    const idx = ARROW_COLORS.indexOf(color);
    const w = width || 2.5;
    return "<line x1='" + x1.toFixed(1) + "' y1='" + y1.toFixed(1) + "' x2='" + x2.toFixed(1) + "' y2='" + y2.toFixed(1) + "' stroke='" + color + "' stroke-width='" + w + "' stroke-linecap='round'" + (dashed ? " stroke-dasharray='7 6'" : '') + (idx >= 0 ? " marker-end='url(#" + prefix + "-arrow-" + idx + ")'" : '') + ' />';
  };
  H.svgText = function (x, y, str, opts) {
    const o = opts || {};
    return "<text x='" + Number(x).toFixed(1) + "' y='" + Number(y).toFixed(1) + "' font-size='" + (o.size || 12) + "' fill='" + (o.fill || '#475569') + "' text-anchor='" + (o.anchor || 'start') + "'" + (o.weight ? " font-weight='" + o.weight + "'" : '') + '>' + str + '</text>';
  };
  H.range = function (id, label, min, max, step, value, unit) {
    const u = unit || '';
    return "<div class='control'><div class='control-head'><span>" + label + "</span><output id='" + id + "-out'>" + value + u + "</output></div><input type='range' id='" + id + "' min='" + min + "' max='" + max + "' step='" + step + "' value='" + value + "'></div>";
  };
  H.legend = function (items) {
    return "<div class='exp-legend'>" + items.map((it) => "<span><i class='legend-dot' style='background:" + it.color + "'></i>" + it.label + '</span>').join('') + '</div>';
  };
  H.fitCanvas = function (canvas, draw, height) {
    const context = canvas.getContext('2d');
    let width = 0, cssHeight = height || 300;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(260, canvas.clientWidth || 600);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(context, width, cssHeight);
    }
    let ro = null;
    if (window.ResizeObserver) {
      ro = new window.ResizeObserver(resize);
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();
    return {
      get width() { return width; },
      get height() { return cssHeight; },
      redraw() { draw(context, width, cssHeight); },
      destroy() { if (ro) ro.disconnect(); else window.removeEventListener('resize', resize); }
    };
  };
})();
