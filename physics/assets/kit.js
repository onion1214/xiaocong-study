/* 小从同学学习网站 · 动画/实验通用工具 (XC_KIT)
   用法示例：
   DEMOS['ph7-l1'] = function (container, ctx) {
     return XC_KIT.ui(container, {
       ctx: ctx, mode: 'demo',
       stage: { type: 'canvas', height: 280, ariaLabel: '...', draw: function (g, w, h, s, t, api) { ... } },
       controls: [{ type: 'range', id: 'x', label: '...', min: 0, max: 10, step: 1, value: 4, unit: 'N' }],
       readouts: [{ label: '读数', value: function (s, m) { return '...'; } }],
       compute: function (s) { return { ... }; },
       note: '...'
     });
   };
   实验模块：EX.exp7 = { init: function (container, ctx) { return XC_KIT.ui(container, { mode: 'experiment', ctx: ctx, ... }) } };
*/
(function () {
  'use strict';
  var KIT = window.XC_KIT = window.XC_KIT || {};
  var uid = 0;
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function roundRect(g, x, y, w, h, r) {
    var rad = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.arcTo(x + w, y, x + w, y + h, rad);
    g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad);
    g.arcTo(x, y, x + w, y, rad);
    g.closePath();
  }
  var D = {
    clamp: clamp, lerp: lerp,
    rr: function (g, x, y, w, h, r) { roundRect(g, x, y, w, h, r); },
    fillRR: function (g, x, y, w, h, r, fill) { roundRect(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); },
    strokeRR: function (g, x, y, w, h, r, stroke, width) { roundRect(g, x, y, w, h, r); g.strokeStyle = stroke; g.lineWidth = width || 1.5; g.stroke(); },
    txt: function (g, str, x, y, size, fill, weight, align) {
      g.font = (weight || '600') + ' ' + (size || 12) + 'px "Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
      g.fillStyle = fill || '#334155'; g.textAlign = align || 'left'; g.textBaseline = 'alphabetic';
      g.fillText(String(str), x, y);
    },
    line: function (g, x1, y1, x2, y2, color, width, dash) {
      g.save(); g.strokeStyle = color || '#94a3b8'; g.lineWidth = width || 2; g.lineCap = 'round';
      if (dash) g.setLineDash(dash);
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
    },
    arrow: function (g, x1, y1, x2, y2, color, width) {
      var c = color || '#2563eb'; var w = width || 2.5;
      var a = Math.atan2(y2 - y1, x2 - x1); var len = Math.min(12, Math.hypot(x2 - x1, y2 - y1) * 0.35);
      g.save(); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = w; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.45) * len, y2 - Math.sin(a - 0.45) * len); g.lineTo(x2 - Math.cos(a + 0.45) * len, y2 - Math.sin(a + 0.45) * len); g.closePath(); g.fill();
      g.restore();
    },
    circle: function (g, x, y, r, fill, stroke, width) {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = width || 1.5; g.stroke(); }
    },
    dot: function (g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill || '#2563eb'; g.fill(); },
    wave: function (g, x, y, w, amp, cycles, phase, color) {
      g.save(); g.strokeStyle = color || '#2563eb'; g.lineWidth = 2; g.beginPath();
      for (var px = 0; px <= w; px += 2) {
        var py = y + Math.sin((px / w) * Math.PI * 2 * cycles + phase) * amp;
        if (px === 0) g.moveTo(x + px, py); else g.lineTo(x + px, py);
      }
      g.stroke(); g.restore();
    }
  };
  KIT.D = D;
  KIT.util = { clamp: clamp, lerp: lerp, num: num, esc: esc };
  function optionList(options) {
    return (options || []).map(function (o) { return typeof o === 'object' && o !== null ? o : { label: String(o), value: o }; });
  }
  function makeControl(c, prefix) {
    var id = prefix + '-' + c.id;
    if (c.type === 'range') {
      var val = c.value != null ? c.value : (c.min != null ? c.min : 0);
      return "<div class='control' data-control='" + c.id + "'>" +
        "<div class='control-head'><span>" + esc(c.label || c.id) + "</span><output data-out='" + c.id + "'>" + esc(val) + esc(c.unit || '') + "</output></div>" +
        "<input type='range' id='" + id + "' data-kit-control='" + c.id + "' min='" + c.min + "' max='" + c.max + "' step='" + (c.step || 1) + "' value='" + val + "'>" +
        "</div>";
    }
    if (c.type === 'buttons') {
      var opts = optionList(c.options);
      return "<div class='control' data-control='" + c.id + "'><div class='control-head'><span>" + esc(c.label || c.id) + "</span></div><div class='btn-row' data-buttons='" + c.id + "'>" +
        opts.map(function (o) { return "<button type='button' class='btn btn-soft btn-sm' data-kit-button='" + c.id + "' data-value='" + esc(o.value) + "'>" + esc(o.label) + "</button>"; }).join('') +
        "</div></div>";
    }
    if (c.type === 'select') {
      var o2 = optionList(c.options);
      return "<div class='control' data-control='" + c.id + "'><div class='control-head'><span>" + esc(c.label || c.id) + "</span></div>" +
        "<select data-kit-select='" + c.id + "'>" + o2.map(function (o) { return "<option value='" + esc(o.value) + "'>" + esc(o.label) + "</option>"; }).join('') + "</select></div>";
    }
    return '';
  }
  KIT.ui = function (container, spec) {
    spec = spec || {};
    var mode = spec.mode || 'demo';
    var prefix = 'xkit' + (++uid);
    var stageSpec = spec.stage || {};
    var controls = spec.controls || [];
    var readouts = spec.readouts || [];
    var tasks = spec.tasks || [];
    var actions = spec.actions || [];
    var initial = {};
    controls.forEach(function (c) { if (c && c.id) initial[c.id] = c.value !== undefined ? c.value : (c.type === 'range' ? c.min : ''); });
    if (spec.initial) Object.keys(spec.initial).forEach(function (k) { initial[k] = spec.initial[k]; });
    var state = initial;
    var metrics = {};
    var root = document.createElement('div');
    root.className = 'xkit exp-grid';
    var labels = Object.assign({ controls: mode === 'experiment' ? '实验控制' : '动手调一调', readouts: '观察读数', tasks: '实验任务', actions: '操作' }, spec.labels || {});
    var controlsHtml = controls.map(function (c) { return makeControl(c, prefix); }).join('');
    var actionsHtml = actions.length ? "<div class='btn-row xkit-actions'>" + actions.map(function (a, i) {
      return "<button type='button' class='btn " + (a.primary ? 'btn-primary' : 'btn-soft') + " btn-sm' data-kit-action='" + i + "'>" + esc(a.label || '操作') + "</button>";
    }).join('') + "</div>" : '';
    var readoutsHtml = readouts.map(function (r, i) {
      return "<div class='readout-item'><div class='readout-label'>" + esc(r.label || '') + "</div><div class='readout-value' data-kit-readout='" + i + "'>—</div></div>";
    }).join('');
    var tasksHtml = tasks.length ? "<div class='panel-block'><h3>" + esc(labels.tasks) + "</h3><div class='task-list'>" + tasks.map(function (t, i) {
      return "<div class='task' data-task='" + esc(t.id || '') + "' data-kit-task='" + i + "'><span class='task-check'></span><span>" + esc(t.label || '') + "</span></div>";
    }).join('') + "</div></div>" : '';
    var stageHtml = stageSpec.type === 'html' ? (stageSpec.html || '') : '';
    root.innerHTML =
      "<div class='exp-visual xkit-visual'>" +
        (stageSpec.type === 'html' ? "<div class='xkit-html' role='img' aria-label='" + esc(stageSpec.ariaLabel || '') + "'>" + stageHtml + "</div>" :
          "<canvas class='xkit-canvas' aria-label='" + esc(stageSpec.ariaLabel || '') + "'></canvas>") +
        (spec.stageCaption ? "<div class='note xkit-caption'>" + spec.stageCaption + "</div>" : '') +
      "</div>" +
      "<div class='exp-panel xkit-panel'>" +
        (controlsHtml || actionsHtml ? "<div class='panel-block'><h3>" + esc(labels.controls) + "</h3><div class='exp-controls'>" + controlsHtml + actionsHtml + "</div></div>" : '') +
        (readoutsHtml ? "<div class='panel-block'><h3>" + esc(labels.readouts) + "</h3><div class='readout'>" + readoutsHtml + "</div></div>" : '') +
        tasksHtml +
        (spec.note ? "<p class='note xkit-note'>" + spec.note + "</p>" : '') +
      "</div>";
    container.innerHTML = '';
    container.appendChild(root);
    var stageEl = root.querySelector('.xkit-html') || root.querySelector('canvas');
    var canvas = root.querySelector('canvas');
    var ctx2d = canvas ? canvas.getContext('2d') : null;
    var raf = 0, alive = true, disposed = false, completed = false, loopActive = false;
    var tasksDone = tasks.map(function () { return false; });
    var setupCleanup = null;
    var startTs = performance.now();
    var lastTaskCheck = 0;
    function get(id) { return state[id]; }
    function set(id, value) { state[id] = value; syncControls(); }
    function setMany(obj) { Object.keys(obj || {}).forEach(function (k) { state[k] = obj[k]; }); syncControls(); }
    function syncControls() {
      controls.forEach(function (c) {
        if (!c || !c.id) return;
        if (c.type === 'range') {
          var el = root.querySelector("[data-kit-control='" + c.id + "']");
          if (el) el.value = state[c.id];
          var out = root.querySelector("[data-out='" + c.id + "']");
          if (out) out.textContent = String(state[c.id]) + (c.unit || '');
        } else if (c.type === 'buttons') {
          root.querySelectorAll("[data-kit-button='" + c.id + "']").forEach(function (btn) {
            var on = String(btn.getAttribute('data-value')) === String(state[c.id]);
            btn.classList.toggle('btn-primary', on); btn.classList.toggle('btn-soft', !on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        } else if (c.type === 'select') {
          var sel = root.querySelector("[data-kit-select='" + c.id + "']");
          if (sel) sel.value = state[c.id];
        }
      });
    }
    function computeMetrics() {
      metrics = typeof spec.compute === 'function' ? (spec.compute(state) || {}) : {};
      return metrics;
    }
    function syncReadouts() {
      readouts.forEach(function (r, i) {
        var el = root.querySelector("[data-kit-readout='" + i + "']");
        if (!el) return;
        var raw;
        if (typeof r.value === 'function') raw = r.value(state, metrics);
        else if (r.value !== undefined) raw = r.value;
        else raw = metrics[r.id];
        if (raw == null || raw === '') { el.textContent = '—'; return; }
        if (r.html) { el.innerHTML = String(raw) + (r.unit ? ' <small>' + esc(r.unit) + '</small>' : ''); }
        else { el.textContent = String(raw) + (r.unit ? ' ' + r.unit : ''); }
      });
    }
    function checkTasks() {
      if (!tasks.length) return;
      tasks.forEach(function (t, i) {
        var el = root.querySelector("[data-kit-task='" + i + "']");
        var ok = false;
        try { ok = typeof t.test === 'function' ? !!t.test(state, metrics) : false; } catch (e) { ok = false; }
        if (ok) {
          tasksDone[i] = true;
          if (el) el.classList.add('done');
        }
      });
      var allDone = tasksDone.every(function (x) { return x; });
      if (allDone && !completed) {
        completed = true;
        if (typeof spec.onComplete === 'function') { try { spec.onComplete(); } catch (e) {} }
      }
    }
    function drawNow() {
      if (!ctx2d || !canvas || typeof stageSpec.draw !== 'function') return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(260, canvas.clientWidth || 620);
      var h = stageSpec.height || 300;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }
      canvas.style.width = '100%'; canvas.style.height = h + 'px';
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, w, h);
      try { stageSpec.draw(ctx2d, w, h, state, (performance.now() - startTs) / 1000, api); } catch (e) { if (!drawNow.warned) { drawNow.warned = true; console.error('XC_KIT draw error', e); } }
    }
    function loop(ts) {
      if (!alive) return;
      if (stageSpec.type === 'canvas') drawNow();
      if (typeof spec.animate === 'function') { try { spec.animate(api, (ts - startTs) / 1000); } catch (e) { if (!loop.warned) { loop.warned = true; console.error('XC_KIT animate error', e); } } }
      if (ts - lastTaskCheck > 250) { lastTaskCheck = ts; computeMetrics(); checkTasks(); if (readouts.length) syncReadouts(); }
      raf = window.requestAnimationFrame(loop);
    }
    var api = {
      root: root, stage: stageEl, canvas: canvas, ctx: spec.ctx || null,
      state: state, get: get, set: set, setMany: setMany, refresh: refresh,
      get metrics() { return metrics; },
      toast: spec.ctx && spec.ctx.toast ? spec.ctx.toast : function () {},
      D: D,
      element: function (sel) { return root.querySelector(sel); },
      elements: function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); },
      setReadout: function (i, html) { var el = root.querySelector("[data-kit-readout='" + i + "']"); if (el) el.innerHTML = html; },
      setStageHtml: function (html) { if (stageSpec.type === 'html') { stageEl.innerHTML = html; } }
    };
    function refresh() {
      if (disposed) return;
      computeMetrics();
      syncReadouts();
      checkTasks();
      if (typeof spec.onState === 'function') { try { spec.onState(api); } catch (e) {} }
      if (stageSpec.type === 'html' && typeof stageSpec.update === 'function') { try { stageSpec.update(api); } catch (e) {} }
      if (stageSpec.type === 'canvas' && !loopActive && ctx2d) drawNow();
    }
    root.addEventListener('input', function (e) {
      var el = e.target.closest ? e.target.closest('[data-kit-control]') : null;
      if (!el) return;
      state[el.getAttribute('data-kit-control')] = Number(el.value);
      refresh();
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-kit-button]') : null;
      if (b) {
        var id = b.getAttribute('data-kit-button');
        var raw = b.getAttribute('data-value');
        var def = controls.find(function (c) { return c.id === id; });
        var opt = def ? optionList(def.options).find(function (o) { return String(o.value) === String(raw); }) : null;
        state[id] = opt ? opt.value : raw;
        syncControls(); refresh(); return;
      }
      var a = e.target.closest ? e.target.closest('[data-kit-action]') : null;
      if (a) {
        var ai = Number(a.getAttribute('data-kit-action'));
        var act = actions[ai];
        if (act && typeof act.run === 'function') { try { act.run(api); } catch (err) { console.error('XC_KIT action error', err); } }
      }
    });
    root.addEventListener('change', function (e) {
      var sel = e.target.closest ? e.target.closest('[data-kit-select]') : null;
      if (!sel) return;
      state[sel.getAttribute('data-kit-select')] = sel.value;
      refresh();
    });
    syncControls();
    computeMetrics(); syncReadouts();
    if (spec.setup) { try { setupCleanup = spec.setup(api) || null; } catch (e) { console.error('XC_KIT setup error', e); } }
    if (stageSpec.type === 'canvas' || typeof spec.animate === 'function') { loopActive = true; raf = window.requestAnimationFrame(loop); }
    if (typeof spec.afterRender === 'function') { try { spec.afterRender(api); } catch (e) {} }
    refresh();
    function destroy() {
      disposed = true; alive = false;
      if (raf) cancelAnimationFrame(raf);
      if (typeof setupCleanup === 'function') { try { setupCleanup(); } catch (e) {} }
      if (typeof spec.cleanup === 'function') { try { spec.cleanup(api); } catch (e) {} }
    }
    return destroy;
  };
})();
