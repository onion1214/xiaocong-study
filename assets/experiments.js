/* 小从同学的物理闯关 · 互动实验模块 */
(function () {
  const EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (v, n = 1) => Number(v).toFixed(n);
  const deg = (r) => r * 180 / Math.PI;
  const rad = (d) => d * Math.PI / 180;
  function polar(cx, cy, r, angle) { const a = rad(angle); return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }; }
  function arcPath(cx, cy, r, a1, a2) {
    const p1 = polar(cx, cy, r, a1), p2 = polar(cx, cy, r, a2);
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0;
    return 'M ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
  }
  function arrowDefs(prefix) {
    return "<defs>" +
      ["#f59e0b", "#2563eb", "#16a34a", "#7c3aed", "#e11d48"].map((c, i) =>
        "<marker id='" + prefix + "-arrow-" + i + "' viewBox='0 0 10 10' refX='8.5' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M 0 0 L 10 5 L 0 10 z' fill='" + c + "'/></marker>"
      ).join('') + "</defs>";
  }
  function colorIndex(color) { return ["#f59e0b", "#2563eb", "#16a34a", "#7c3aed", "#e11d48"].indexOf(color); }
  function arrowLine(x1, y1, x2, y2, color, prefix, dashed = false, width = 2.5, flow = false) {
    const idx = colorIndex(color);
    return "<line" + (flow ? " class='ray-flow'" : "") + " x1='" + x1.toFixed(1) + "' y1='" + y1.toFixed(1) + "' x2='" + x2.toFixed(1) + "' y2='" + y2.toFixed(1) + "' stroke='" + color + "' stroke-width='" + width + "' stroke-linecap='round'" + (dashed ? " stroke-dasharray='7 6'" : "") + (idx >= 0 ? " marker-end='url(#" + prefix + "-arrow-" + idx + ")'" : '') + " />";
  }
  function fitCanvas(canvas, draw, height) {
    const context = canvas.getContext('2d');
    let width = 0, cssHeight = height || 300;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(280, canvas.clientWidth || 600);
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
  }

  /* ============================================================
     实验 1：斜面小车测平均速度
     ============================================================ */
  EX.exp1 = {
    init(container, ctx) {
      container.innerHTML = `
        <div class='exp-grid'>
          <div class='exp-visual'>
            <svg id='exp1-svg' viewBox='0 0 760 360' role='img' aria-label='斜面小车实验'>
              <polygon id='exp1-ramp' points='100,80 100,300 680,300' fill='#eef4ff' />
              <line id='exp1-slope-line' x1='100' y1='80' x2='680' y2='300' stroke='#94a3b8' stroke-width='7' stroke-linecap='round' />
              <g id='exp1-ticks'></g>
              <text id='exp1-label-0' x='80' y='324' font-size='13' fill='#64748b'>0</text>
              <text id='exp1-label-mid' x='352' y='266' font-size='13' fill='#64748b'>0.4 m</text>
              <text id='exp1-label-end' x='628' y='334' font-size='13' fill='#64748b'>0.8 m</text>
              <g id='exp1-end' data-drag='end'></g>
              <g id='exp1-cart'>
                <rect x='-25' y='-22' width='50' height='21' rx='6' fill='#2563eb' />
                <rect x='-9' y='-30' width='18' height='10' rx='3' fill='#f59e0b' />
                <circle cx='-13' cy='2' r='6' fill='#0f172a' />
                <circle cx='13' cy='2' r='6' fill='#0f172a' />
              </g>
            </svg>
          </div>
          <div class='exp-panel'>
            <div class='panel-block'>
              <h3>实验控制</h3>
              <div class='exp-controls'>
                <div class='control'>
                  <div class='control-head'><span>测量路程</span><output id='exp1-dist-label'>全程 0.8 m</output></div>
                  <select id='exp1-distance'><option value='0.8'>全程（0.8 m）</option><option value='0.4'>上半程（0.4 m）</option></select>
                </div>
                <div class='control'>
                  <div class='control-head'><span>斜面坡度</span><output id='exp1-slope-label'>中</output></div>
                  <input type='range' id='exp1-slope' min='1' max='3' step='1' value='2'>
                </div>
                <p class='note'>也可以拖动图上的红色挡板，切换全程 / 上半程。</p>
                <div class='btn-row'>
                  <button class='btn btn-primary' id='exp1-run'>释放小车</button>
                  <button class='btn btn-soft' id='exp1-reset'>重置</button>
                </div>
              </div>
            </div>
            <div class='panel-block'>
              <h3>测量读数</h3>
              <div class='readout'>
                <div class='readout-item'><div class='readout-label'>路程 s</div><div class='readout-value' id='exp1-s'>0.80 <small>m</small></div></div>
                <div class='readout-item'><div class='readout-label'>时间 t</div><div class='readout-value' id='exp1-t'>0.00 <small>s</small></div></div>
                <div class='readout-item'><div class='readout-label'>平均速度 v = s/t</div><div class='readout-value' id='exp1-v'>— <small>m/s</small></div></div>
                <div class='readout-item'><div class='readout-label'>状态</div><div class='readout-value' id='exp1-state' style='font-size:14px'>准备释放</div></div>
              </div>
            </div>
            <div class='panel-block'>
              <h3>测量记录</h3>
              <div id='exp1-results'></div>
              <p class='note' style='margin-top:8px'>小车在加速下滑，所以全程的平均速度比上半程大；平均速度不是两段速度的平均值。</p>
            </div>
            <div class='panel-block'>
              <h3>实验任务</h3>
              <div class='task-list'>
                <div class='task' data-task='full'><span class='task-check'></span><span>测出全程（0.8 m）的平均速度</span></div>
                <div class='task' data-task='half'><span class='task-check'></span><span>测出上半程（0.4 m）的平均速度</span></div>
              </div>
              <p class='note' style='margin-top:8px'>斜面坡度越小，小车运动越慢，计时越方便。</p>
            </div>
          </div>
        </div>`;

      const svg = $('#exp1-svg', container);
      const cart = $('#exp1-cart', svg);
      const endMark = $('#exp1-end', svg);
      const ticks = $('#exp1-ticks', svg);
      const runBtn = $('#exp1-run', container);
      const resetBtn = $('#exp1-reset', container);
      const distSel = $('#exp1-distance', container);
      const slopeInput = $('#exp1-slope', container);
      const slopeLabel = $('#exp1-slope-label', container);
      const sEl = $('#exp1-s', container);
      const tEl = $('#exp1-t', container);
      const vEl = $('#exp1-v', container);
      const stateEl = $('#exp1-state', container);
      const resultsEl = $('#exp1-results', container);
      const results = { full: null, half: null };
      const slopeNames = ['小', '中', '大'];
      const slopeAcc = [0.25, 0.5, 0.9];
      const slopeHeights = [190, 140, 90];
      let top = { x: 120, y: 96 };
      let bottom = { x: 660, y: 292 };
      let angle = 0;
      let distance = 0.8;
      let slope = 2;
      let running = false;
      let raf = 0;
      let elapsed = 0;
      let totalTime = 0;
      let startTs = 0;
      const done = { full: ctx.isExperimentDone(), half: ctx.isExperimentDone() };

      function layout() {
        const apex = { x: 100, y: slopeHeights[slope - 1] };
        const base = { x: 680, y: 300 };
        const yAt = (x) => apex.y + (base.y - apex.y) * (x - apex.x) / (base.x - apex.x);
        top = { x: 120, y: yAt(120) };
        bottom = { x: 660, y: yAt(660) };
        angle = Math.atan2(bottom.y - top.y, bottom.x - top.x);
        const ramp = $('#exp1-ramp', svg);
        const line = $('#exp1-slope-line', svg);
        if (ramp) ramp.setAttribute('points', '100,' + apex.y + ' 100,300 680,300');
        if (line) {
          line.setAttribute('x1', '100');
          line.setAttribute('y1', String(apex.y));
          line.setAttribute('x2', '680');
          line.setAttribute('y2', '300');
        }
        const mid = { x: (top.x + bottom.x) / 2, y: (top.y + bottom.y) / 2 };
        const label0 = $('#exp1-label-0', svg);
        const labelMid = $('#exp1-label-mid', svg);
        const labelEnd = $('#exp1-label-end', svg);
        if (label0) { label0.setAttribute('x', '80'); label0.setAttribute('y', String(apex.y + 18)); }
        if (labelMid) { labelMid.setAttribute('x', String(mid.x - 18)); labelMid.setAttribute('y', String(mid.y + 24)); }
        if (labelEnd) { labelEnd.setAttribute('x', String(bottom.x - 34)); labelEnd.setAttribute('y', String(bottom.y + 28)); }
        let tickHtml = '';
        for (let i = 0; i <= 8; i++) {
          const f = i / 8;
          const p = { x: top.x + (bottom.x - top.x) * f, y: top.y + (bottom.y - top.y) * f };
          const nx = -Math.sin(angle), ny = Math.cos(angle);
          const len = i % 4 === 0 ? 14 : 8;
          tickHtml += "<line x1='" + p.x.toFixed(1) + "' y1='" + p.y.toFixed(1) + "' x2='" + (p.x + nx * len).toFixed(1) + "' y2='" + (p.y + ny * len).toFixed(1) + "' stroke='#64748b' stroke-width='1.5' />";
        }
        ticks.innerHTML = tickHtml;
      }

      function endPoint() {
        const f = distance === 0.8 ? 1 : 0.5;
        return { x: top.x + (bottom.x - top.x) * f, y: top.y + (bottom.y - top.y) * f };
      }
      function setEnd() {
        const p = endPoint();
        endMark.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ') rotate(' + deg(angle) + ')');
        endMark.innerHTML = "<circle data-drag='end' cx='0' cy='-17' r='15' fill='rgba(225,29,72,0.14)' stroke='#e11d48' stroke-width='2' /><line x1='0' y1='0' x2='0' y2='-34' stroke='#e11d48' stroke-width='4' /><polygon points='0,-34 21,-27 0,-20' fill='#e11d48' />";
      }
      function renderResults() {
        if (!resultsEl) return;
        const row = function (label, key, s) {
          const r = results[key];
          return "<tr><td>" + label + "</td><td>" + s + " m</td><td>" + (r ? fmt(r.t, 2) : '—') + " s</td><td>" + (r ? fmt(r.v, 2) : '—') + " m/s</td></tr>";
        };
        resultsEl.innerHTML = "<div class='table-wrap' style='margin:0'><table class='content-table'><thead><tr><th>路程</th><th>s</th><th>t</th><th>平均速度 v</th></tr></thead><tbody>" + row('全程', 'full', '0.80') + row('上半程', 'half', '0.40') + '</tbody></table></div>';
      }
      function setCart(fraction) {
        const x = top.x + (bottom.x - top.x) * fraction;
        const y = top.y + (bottom.y - top.y) * fraction;
        cart.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') rotate(' + deg(angle).toFixed(1) + ')');
      }
      function setTask(name, value) {
        done[name] = value;
        const el = $("[data-task='" + name + "']", container);
        if (el) el.classList.toggle('done', value);
      }
      function reset() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        elapsed = 0;
        setCart(0);
        setEnd();
        sEl.innerHTML = fmt(distance, 2) + ' <small>m</small>';
        tEl.innerHTML = '0.00 <small>s</small>';
        vEl.innerHTML = '— <small>m/s</small>';
        stateEl.textContent = '准备释放';
        runBtn.textContent = '释放小车';
        runBtn.disabled = false;
        distSel.disabled = false;
        slopeInput.disabled = false;
      }
      function finish() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        elapsed = totalTime;
        setCart(1);
        tEl.innerHTML = fmt(totalTime, 2) + ' <small>s</small>';
        vEl.innerHTML = fmt(distance / totalTime, 2) + ' <small>m/s</small>';
        stateEl.textContent = '到达终点';
        runBtn.textContent = '再测一次';
        runBtn.disabled = false;
        distSel.disabled = false;
        slopeInput.disabled = false;
        const key = distance === 0.8 ? 'full' : 'half';
        results[key] = { s: distance, t: totalTime, v: distance / totalTime };
        renderResults();
        if (distance === 0.8) setTask('full', true); else setTask('half', true);
        if (done.full && done.half) { ctx.completeExperiment(); ctx.toast('实验完成：全程和上半程都测好了！'); }
      }
      function tick(now) {
        if (!running) return;
        elapsed = Math.min((now - startTs) / 1000, totalTime);
        const p = elapsed / totalTime;
        setCart(p * p);
        tEl.innerHTML = fmt(elapsed, 2) + ' <small>s</small>';
        if (elapsed >= totalTime) finish();
        else raf = requestAnimationFrame(tick);
      }
      function start() {
        if (running) return;
        if (elapsed >= totalTime && totalTime > 0) reset();
        running = true;
        elapsed = 0;
        totalTime = Math.sqrt(2 * distance / slopeAcc[slope - 1]);
        startTs = performance.now();
        stateEl.textContent = '小车运动中…';
        runBtn.textContent = '运动中…';
        runBtn.disabled = true;
        distSel.disabled = true;
        slopeInput.disabled = true;
        raf = requestAnimationFrame(tick);
      }

      let draggingEnd = false;
      function updateEndFromPointer(e) {
        const rect = svg.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width * 760;
        const y = (e.clientY - rect.top) / rect.height * 360;
        const vx = bottom.x - top.x, vy = bottom.y - top.y;
        const t = clamp(((x - top.x) * vx + (y - top.y) * vy) / (vx * vx + vy * vy), 0, 1);
        const nextDistance = t > 0.75 ? 0.8 : 0.4;
        if (nextDistance !== distance) {
          distance = nextDistance;
          distSel.value = String(distance);
          $('#exp1-dist-label', container).textContent = distance === 0.8 ? '全程 0.8 m' : '上半程 0.4 m';
          reset();
        }
      }
      function onPointerDown(e) {
        if (!e.target.closest("[data-drag='end']") || running) return;
        draggingEnd = true;
        e.preventDefault();
        if (svg.setPointerCapture) { try { svg.setPointerCapture(e.pointerId); } catch (err) {} }
        updateEndFromPointer(e);
      }
      function onPointerMove(e) { if (!draggingEnd) return; e.preventDefault(); updateEndFromPointer(e); }
      function onPointerUp(e) {
        if (!draggingEnd) return;
        draggingEnd = false;
        if (svg.releasePointerCapture) { try { svg.releasePointerCapture(e.pointerId); } catch (err) {} }
      }
      svg.addEventListener('pointerdown', onPointerDown);
      svg.addEventListener('pointermove', onPointerMove);
      svg.addEventListener('pointerup', onPointerUp);
      svg.addEventListener('pointercancel', onPointerUp);
      runBtn.addEventListener('click', start);
      resetBtn.addEventListener('click', reset);
      distSel.addEventListener('change', () => { distance = parseFloat(distSel.value); $('#exp1-dist-label', container).textContent = distance === 0.8 ? '全程 0.8 m' : '上半程 0.4 m'; reset(); });
      slopeInput.addEventListener('input', () => { slope = parseInt(slopeInput.value, 10); slopeLabel.textContent = slopeNames[slope - 1]; results.full = null; results.half = null; layout(); reset(); renderResults(); });
      slopeLabel.textContent = slopeNames[slope - 1];
      if (done.full) $("[data-task='full']", container).classList.add('done');
      if (done.half) $("[data-task='half']", container).classList.add('done');
      layout();
      reset();
      renderResults();
      return function cleanup() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        svg.removeEventListener('pointerdown', onPointerDown);
        svg.removeEventListener('pointermove', onPointerMove);
        svg.removeEventListener('pointerup', onPointerUp);
        svg.removeEventListener('pointercancel', onPointerUp);
      };
    }
  };

  /* ============================================================
     实验 2：声音的特性波形实验
     ============================================================ */
  EX.exp2 = {
    init(container, ctx) {
      container.innerHTML = `
        <div class='exp-grid'>
          <div class='exp-visual'>
            <div class='wave-wrap'><canvas id='exp2-canvas' class='wave-canvas' aria-label='声音波形图'></canvas></div>
            <div class='exp-legend'>
              <span><i class='legend-dot' style='background:#38bdf8'></i>当前波形</span>
              <span><i class='legend-dot' style='background:#f59e0b'></i>橙色虚线：参照波形</span>
              <span><i class='legend-dot' style='background:#a78bfa'></i>丰富音波形</span>
            </div>
          </div>
          <div class='exp-panel'>
            <div class='panel-block'>
              <h3>实验控制</h3>
              <div class='exp-controls'>
                <div class='control'>
                  <div class='control-head'><span>频率（决定音调）</span><output id='exp2-freq-out'>440 Hz</output></div>
                  <input type='range' id='exp2-freq' min='200' max='800' step='10' value='440'>
                </div>
                <div class='control'>
                  <div class='control-head'><span>振幅（决定响度）</span><output id='exp2-amp-out'>3</output></div>
                  <input type='range' id='exp2-amp' min='1' max='5' step='1' value='3'>
                </div>
                <div class='control'>
                  <div class='control-head'><span>音色（波形）</span><output id='exp2-timbre-out'>纯音</output></div>
                  <select id='exp2-timbre'><option value='pure'>纯音（正弦波）</option><option value='rich'>丰富音（带谐波）</option></select>
                </div>
                <div class='btn-row'>
                  <button class='btn btn-primary' id='exp2-play'>听一听</button>
                  <button class='btn btn-soft' id='exp2-stop'>停止</button>
                  <button class='btn btn-soft' id='exp2-ref'>设为参照</button>
                  <button class='btn btn-soft' id='exp2-clear'>清除参照</button>
                </div>
                <p class='note' id='exp2-ref-note' style='margin-top:8px'>还没有参照波形。点“设为参照”把当前声音存下来，再调参数对比。</p>
              </div>
            </div>
            <div class='panel-block'>
              <h3>观察结论</h3>
              <div class='readout'>
                <div class='readout-item'><div class='readout-label'>音调</div><div class='readout-value' id='exp2-pitch' style='font-size:15px'>较高</div></div>
                <div class='readout-item'><div class='readout-label'>响度</div><div class='readout-value' id='exp2-loud' style='font-size:15px'>中等</div></div>
                <div class='readout-item'><div class='readout-label'>音色</div><div class='readout-value' id='exp2-timbre-read' style='font-size:15px'>纯音</div></div>
                <div class='readout-item'><div class='readout-label'>波形特征</div><div class='readout-value' id='exp2-wave-read' style='font-size:15px'>光滑正弦</div></div>
              </div>
              <p class='note' style='margin-top:9px'>频率越高，音调越高；振幅越大，响度越大；波形不同，音色不同。</p>
            </div>
            <div class='panel-block'>
              <h3>实验任务</h3>
              <div class='task-list'>
                <div class='task' data-task='freq'><span class='task-check'></span><span>把频率调到 600 Hz 以上，听一听音调变化</span></div>
                <div class='task' data-task='amp'><span class='task-check'></span><span>把振幅调到 4 以上，看看波峰变高</span></div>
                <div class='task' data-task='timbre'><span class='task-check'></span><span>切换到“丰富音”，比较波形差异</span></div>
                <div class='task' data-task='ref'><span class='task-check'></span><span>把当前声音设为参照，再调参数对比波形</span></div>
              </div>
            </div>
          </div>
        </div>`;

      const canvas = $('#exp2-canvas', container);
      const freqInput = $('#exp2-freq', container);
      const ampInput = $('#exp2-amp', container);
      const timbreSelect = $('#exp2-timbre', container);
      const freqOut = $('#exp2-freq-out', container);
      const ampOut = $('#exp2-amp-out', container);
      const timbreOut = $('#exp2-timbre-out', container);
      const pitchEl = $('#exp2-pitch', container);
      const loudEl = $('#exp2-loud', container);
      const timbreRead = $('#exp2-timbre-read', container);
      const waveRead = $('#exp2-wave-read', container);
      const refNote = $('#exp2-ref-note', container);
      let freq = 440, amp = 3, timbre = 'pure';
      let phase = 0;
      let ref = null;
      let raf = 0;
      let canvasObj = null;
      let audioCtx = null;
      let currentOsc = null;
      let completed = ctx.isExperimentDone();
      const done = { freq: completed, amp: completed, timbre: completed, ref: completed };

      function drawWave(g, w, h) {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#0b1220';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(148,163,184,0.13)';
        g.lineWidth = 1;
        for (let x = 0; x <= w; x += Math.max(36, w / 12)) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
        for (let y = 0; y <= h; y += Math.max(32, h / 6)) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        g.strokeStyle = 'rgba(148,163,184,0.35)';
        g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
        const mid = h / 2;
        function drawCurve(f, a, tim, color, dashed) {
          const cycles = 1.2 + (f - 200) / 600 * 5.2;
          const amplitude = (a / 5) * h * 0.36;
          g.beginPath();
          for (let x = 0; x <= w; x += 1) {
            const t = (x / w) * Math.PI * 2 * cycles + phase;
            let y = Math.sin(t);
            if (tim === 'rich') y = (y + 0.36 * Math.sin(2 * t) + 0.18 * Math.sin(3 * t)) / 1.54;
            const py = mid - y * amplitude;
            if (x === 0) g.moveTo(x, py); else g.lineTo(x, py);
          }
          g.setLineDash(dashed ? [7, 6] : []);
          g.strokeStyle = color;
          g.lineWidth = dashed ? 2.4 : 3;
          g.lineJoin = 'round';
          g.stroke();
          g.setLineDash([]);
        }
        if (ref) drawCurve(ref.freq, ref.amp, ref.timbre, '#f59e0b', true);
        drawCurve(freq, amp, timbre, timbre === 'pure' ? '#38bdf8' : '#a78bfa', false);
        g.fillStyle = 'rgba(226,232,240,0.8)';
        g.font = '12px Segoe UI, Microsoft YaHei, sans-serif';
        g.fillText('频率 ' + freq + ' Hz  ·  振幅 ' + amp + '  ·  ' + (timbre === 'pure' ? '纯音' : '丰富音'), 14, 22);
      }

      function updateUI() {
        freqOut.textContent = freq + ' Hz';
        ampOut.textContent = String(amp);
        timbreOut.textContent = timbre === 'pure' ? '纯音' : '丰富音';
        pitchEl.textContent = freq < 350 ? '较低' : freq < 600 ? '较高' : '很高';
        loudEl.textContent = amp <= 2 ? '较弱' : amp <= 3 ? '中等' : '很强';
        timbreRead.textContent = timbre === 'pure' ? '纯音' : '丰富音';
        waveRead.textContent = timbre === 'pure' ? '光滑正弦' : '带谐波，更复杂';
        updateRefUI();
      }
      function updateRefUI() {
        if (!refNote) return;
        if (!ref) refNote.textContent = '还没有参照波形。点“设为参照”把当前声音存下来，再调参数对比。';
        else refNote.textContent = '参照波形：' + ref.freq + ' Hz · 振幅 ' + ref.amp + ' · ' + (ref.timbre === 'pure' ? '纯音' : '丰富音') + '（橙色虚线）。现在只调一个参数，看看哪条波形变了。';
      }
      function setReference() {
        ref = { freq: freq, amp: amp, timbre: timbre };
        updateRefUI();
        markTask('ref');
        ctx.toast('已把当前声音设为参照，继续调参数对比吧');
      }
      function clearReference() {
        ref = null;
        updateRefUI();
      }
      function markTask(name) {
        if (done[name]) return;
        done[name] = true;
        const el = $("[data-task='" + name + "']", container);
        if (el) el.classList.add('done');
        if (done.freq && done.amp && done.timbre && done.ref && !completed) {
          completed = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：音调、响度、音色和参照对比都完成了！');
        }
      }
      function syncTasks() {
        if (freq >= 600) markTask('freq');
        if (amp >= 4) markTask('amp');
        if (timbre === 'rich') markTask('timbre');
        if (ref) markTask('ref');
      }
      function playTone() {
        try {
          if (!audioCtx || audioCtx.state === 'closed') audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === 'suspended') { const p = audioCtx.resume(); if (p && p.catch) p.catch(function () {}); }
          if (currentOsc) { try { currentOsc.stop(); } catch (e) {} }
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = timbre === 'pure' ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          const now = audioCtx.currentTime;
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.04 + amp * 0.018, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.82);
          currentOsc = osc;
        } catch (e) { ctx.toast('当前浏览器暂时不能播放声音，可以继续看波形。'); }
      }
      function stopTone() { if (currentOsc) { try { currentOsc.stop(); } catch (e) {} currentOsc = null; } }

      canvasObj = fitCanvas(canvas, drawWave, 300);
      function loop() { phase += 0.032; canvasObj.redraw(); raf = requestAnimationFrame(loop); }
      raf = requestAnimationFrame(loop);
      freqInput.addEventListener('input', () => { freq = parseInt(freqInput.value, 10); updateUI(); syncTasks(); });
      ampInput.addEventListener('input', () => { amp = parseInt(ampInput.value, 10); updateUI(); syncTasks(); });
      timbreSelect.addEventListener('change', () => { timbre = timbreSelect.value; updateUI(); syncTasks(); });
      $('#exp2-play', container).addEventListener('click', playTone);
      $('#exp2-stop', container).addEventListener('click', stopTone);
      $('#exp2-ref', container).addEventListener('click', setReference);
      $('#exp2-clear', container).addEventListener('click', clearReference);
      if (done.freq) $("[data-task='freq']", container).classList.add('done');
      if (done.amp) $("[data-task='amp']", container).classList.add('done');
      if (done.timbre) $("[data-task='timbre']", container).classList.add('done');
      if (done.ref) $("[data-task='ref']", container).classList.add('done');
      updateUI();
      return function cleanup() {
        if (raf) cancelAnimationFrame(raf);
        if (canvasObj) canvasObj.destroy();
        stopTone();
        if (audioCtx) { try { const p = audioCtx.close(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      };
    }
  };

  /* ============================================================
     实验 3：晶体熔化与水沸腾图像
     ============================================================ */
  EX.exp3 = {
    init(container, ctx) {
      container.innerHTML = `
        <div class='exp-grid'>
          <div class='exp-visual'>
            <div class='exp-tabs'>
              <button class='exp-tab active' data-mode='crystal'>晶体熔化（海波）</button>
              <button class='exp-tab' data-mode='water'>水沸腾</button>
            </div>
            <canvas id='exp3-canvas' class='chart-canvas' aria-label='温度时间图像'></canvas>
            <div class='exp-legend'>
              <span><i class='legend-dot' style='background:#2563eb'></i>温度—时间图像</span>
              <span><i class='legend-dot' style='background:#f59e0b'></i>温度不变的过程</span>
            </div>
          </div>
          <div class='exp-panel'>
            <div class='panel-block'>
              <h3>实验控制</h3>
              <div class='control' style='margin-bottom:10px'><div class='control-head'><span>演示速度</span><output id='exp3-speed-out'>1×</output></div><input type='range' id='exp3-speed' min='1' max='3' step='1' value='2'></div>
              <div class='btn-row'>
                <button class='btn btn-primary' id='exp3-run'>开始加热</button>
                <button class='btn btn-soft' id='exp3-reset'>重置</button>
              </div>
              <div class='readout' style='margin-top:10px'>
                <div class='readout-item'><div class='readout-label'>温度</div><div class='readout-value' id='exp3-temp'>40 <small>℃</small></div></div>
                <div class='readout-item'><div class='readout-label'>时间</div><div class='readout-value' id='exp3-time'>0.0 <small>min</small></div></div>
                <div class='readout-item'><div class='readout-label'>状态</div><div class='readout-value' id='exp3-state' style='font-size:14px'>固态</div></div>
                <div class='readout-item'><div class='readout-label'>阶段</div><div class='readout-value' id='exp3-stage' style='font-size:14px'>升温</div></div>
              </div>
              <div class='tip-box tip-info' id='exp3-tip' style='margin-top:10px'>开始加热，注意观察温度什么时候不再升高。</div>
            </div>
            <div class='panel-block beaker-wrap'>
              <svg viewBox='0 0 160 190' role='img' aria-label='烧杯观察'>
                <path d='M38 18 L38 158 Q38 174 54 174 L106 174 Q122 174 122 158 L122 18' fill='none' stroke='#64748b' stroke-width='3' stroke-linecap='round' />
                <path d='M41 74 L119 74 L119 158 Q119 171 106 171 L54 171 Q41 171 41 158 Z' fill='#7dd3fc' opacity='.55' />
                <g id='exp3-bubbles' class='beaker-bubbles' style='display:none'>
                  <circle cx='60' cy='150' r='5' fill='#e0f2fe' />
                  <circle cx='80' cy='146' r='4' fill='#e0f2fe' />
                  <circle cx='98' cy='152' r='5' fill='#e0f2fe' />
                  <circle cx='70' cy='138' r='3.5' fill='#e0f2fe' />
                </g>
                <g id='exp3-crystals'>
                  <rect x='52' y='150' width='12' height='12' rx='2' fill='#fde68a' stroke='#f59e0b' />
                  <rect x='68' y='154' width='10' height='10' rx='2' fill='#fde68a' stroke='#f59e0b' />
                  <rect x='84' y='148' width='12' height='12' rx='2' fill='#fde68a' stroke='#f59e0b' />
                  <rect x='100' y='154' width='9' height='9' rx='2' fill='#fde68a' stroke='#f59e0b' />
                </g>
                <text x='80' y='188' text-anchor='middle' font-size='11' fill='#64748b'>观察杯</text>
              </svg>
            </div>
            <div class='panel-block'>
              <h3>实验任务</h3>
              <div class='task-list'>
                <div class='task' data-task='crystal'><span class='task-check'></span><span>观察晶体熔化：温度达到熔点后保持不变</span></div>
                <div class='task' data-task='water'><span class='task-check'></span><span>观察水沸腾：温度达到沸点后保持不变</span></div>
              </div>
              <p class='note' style='margin-top:8px'>晶体熔化要“达到熔点 + 继续吸热”；水沸腾要“达到沸点 + 继续吸热”。</p>
            </div>
          </div>
        </div>`;

      const canvas = $('#exp3-canvas', container);
      const runBtn = $('#exp3-run', container);
      const resetBtn = $('#exp3-reset', container);
      const tempEl = $('#exp3-temp', container);
      const timeEl = $('#exp3-time', container);
      const stateEl = $('#exp3-state', container);
      const stageEl = $('#exp3-stage', container);
      const bubbles = $('#exp3-bubbles', container);
      const crystals = $('#exp3-crystals', container);
      const speedInput = $('#exp3-speed', container);
      const speedOut = $('#exp3-speed-out', container);
      const tipEl = $('#exp3-tip', container);
      const modeTabs = $$('.exp-tab', container);
      let mode = 'crystal';
      let time = 0;
      let speed = 2;
      const speedNames = ['0.5×', '1×', '2×'];
      const speedFactors = [0.5, 1, 2];
      let running = false;
      let raf = 0;
      let lastTs = 0;
      let canvasObj = null;
      let completed = ctx.isExperimentDone();
      const done = { crystal: completed, water: completed };
      const MAX_TIME = 12;

      function tempAt(t, m) {
        if (m === 'crystal') {
          if (t <= 4) return 40 + 2 * t;
          if (t <= 8) return 48;
          return 48 + 3 * (t - 8);
        }
        if (t <= 5) return 80 + 4 * t;
        return 100;
      }
      function stateAt(t, m) {
        if (m === 'crystal') {
          if (t < 4) return { state: '固态', stage: '升温' };
          if (t <= 8) return { state: '固液共存', stage: '熔化（吸热，温度不变）' };
          return { state: '液态', stage: '升温' };
        }
        if (t < 5) return { state: '液态', stage: '升温' };
        return { state: '沸腾', stage: '沸腾（吸热，温度不变）' };
      }
      function drawChart(g, w, h) {
        const m = { l: 54, r: 18, t: 26, b: 40 };
        const x0 = m.l, x1 = w - m.r, y0 = h - m.b, y1 = m.t;
        const yMin = mode === 'crystal' ? 30 : 70;
        const yMax = mode === 'crystal' ? 70 : 110;
        const X = (t) => x0 + (t / MAX_TIME) * (x1 - x0);
        const Y = (v) => y0 - ((v - yMin) / (yMax - yMin)) * (y0 - y1);
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#e8eef6';
        g.lineWidth = 1;
        for (let v = yMin; v <= yMax; v += 10) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); }
        for (let t = 0; t <= MAX_TIME; t += 2) { g.beginPath(); g.moveTo(X(t), y0); g.lineTo(X(t), y1); g.stroke(); }
        g.strokeStyle = '#94a3b8';
        g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
        g.fillStyle = '#64748b';
        g.font = '11px Segoe UI, Microsoft YaHei, sans-serif';
        g.textAlign = 'right';
        for (let v = yMin; v <= yMax; v += 10) { g.fillText(String(v), x0 - 7, Y(v) + 4); }
        g.textAlign = 'center';
        for (let t = 0; t <= MAX_TIME; t += 2) { g.fillText(String(t), X(t), y0 + 18); }
        g.textAlign = 'left';
        g.fillText('温度 / ℃', x0, 16);
        g.textAlign = 'right';
        g.fillText('时间 / min', x1, h - 8);
        // 温度不变的过程
        if (mode === 'crystal') {
          g.fillStyle = 'rgba(245, 158, 11, 0.12)';
          g.fillRect(X(4), y1, X(8) - X(4), y0 - y1);
          g.strokeStyle = '#f59e0b';
          g.lineWidth = 2;
          g.setLineDash([6, 5]);
          g.beginPath(); g.moveTo(x0, Y(48)); g.lineTo(x1, Y(48)); g.stroke();
          g.setLineDash([]);
          g.fillStyle = '#b45309';
          g.font = '12px Segoe UI, Microsoft YaHei, sans-serif';
          g.fillText('熔点 48 ℃', x0 + 8, Y(48) - 8);
        } else {
          g.fillStyle = 'rgba(245, 158, 11, 0.12)';
          g.fillRect(X(5), y1, X(12) - X(5), y0 - y1);
          g.strokeStyle = '#f59e0b';
          g.lineWidth = 2;
          g.setLineDash([6, 5]);
          g.beginPath(); g.moveTo(x0, Y(100)); g.lineTo(x1, Y(100)); g.stroke();
          g.setLineDash([]);
          g.fillStyle = '#b45309';
          g.font = '12px Segoe UI, Microsoft YaHei, sans-serif';
          g.fillText('沸点 100 ℃', x0 + 8, Y(100) - 8);
        }
        // 理论曲线（浅色）
        g.strokeStyle = '#cbd5e1';
        g.lineWidth = 2;
        g.beginPath();
        for (let i = 0; i <= 120; i++) {
          const t = i / 10;
          const px = X(t), py = Y(tempAt(t, mode));
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.stroke();
        // 已加热部分
        g.strokeStyle = '#2563eb';
        g.lineWidth = 3;
        g.lineJoin = 'round';
        g.beginPath();
        for (let i = 0; i <= Math.round(time * 10); i++) {
          const t = i / 10;
          const px = X(t), py = Y(tempAt(t, mode));
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.stroke();
        // 当前点
        const cx = X(time), cy = Y(tempAt(time, mode));
        g.fillStyle = '#2563eb';
        g.beginPath(); g.arc(cx, cy, 5, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath(); g.arc(cx, cy, 2, 0, Math.PI * 2); g.fill();
      }
      function updateUI() {
        const info = stateAt(time, mode);
        tempEl.innerHTML = fmt(tempAt(time, mode), 0) + ' <small>℃</small>';
        timeEl.innerHTML = fmt(time, 1) + ' <small>min</small>';
        stateEl.textContent = info.state;
        stageEl.textContent = info.stage;
        if (tipEl) {
          if (mode === 'crystal') {
            if (time < 4) tipEl.textContent = '固态升温：继续加热，海波的温度不断升高。';
            else if (time <= 8) tipEl.textContent = '到熔点 48 ℃ 了！继续吸热，但温度保持不变——海波正在熔化，处于固液共存状态。';
            else tipEl.textContent = '全部变成液态后，继续吸热，温度又升高了。';
          } else {
            if (time < 5) tipEl.textContent = '液态升温：水吸热，温度不断升高。';
            else tipEl.textContent = '到沸点 100 ℃ 了！继续吸热，但温度保持不变——水正在沸腾。';
          }
        }
        bubbles.style.display = mode === 'water' && time >= 5 ? 'block' : 'none';
        if (mode === 'crystal') {
          crystals.style.display = time < 8 ? 'block' : 'none';
          crystals.setAttribute('opacity', String(time <= 4 ? 1 : Math.max(0, 1 - (time - 4) / 4)));
        } else {
          crystals.style.display = 'none';
        }
        if (canvasObj) canvasObj.redraw();
      }
      function markTask(name) {
        if (done[name]) return;
        done[name] = true;
        const el = $("[data-task='" + name + "']", container);
        if (el) el.classList.add('done');
        if (done.crystal && done.water && !completed) {
          completed = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：熔化和沸腾的温度平台都找到了！');
        }
      }
      function loop(now) {
        if (!running) return;
        const dt = Math.min(0.06, (now - lastTs) / 1000);
        lastTs = now;
        time = Math.min(MAX_TIME, time + dt * speedFactors[speed - 1]);
        if (mode === 'crystal' && time >= 8) markTask('crystal');
        if (mode === 'water' && time >= 6) markTask('water');
        updateUI();
        if (time >= MAX_TIME) {
          running = false;
          runBtn.textContent = '重新加热';
          if (mode === 'crystal') markTask('crystal');
          if (mode === 'water') markTask('water');
        } else {
          raf = requestAnimationFrame(loop);
        }
      }
      function start() {
        if (running) { running = false; cancelAnimationFrame(raf); runBtn.textContent = '继续加热'; return; }
        if (time >= MAX_TIME) { time = 0; }
        running = true;
        lastTs = performance.now();
        runBtn.textContent = '暂停';
        raf = requestAnimationFrame(loop);
      }
      function reset() {
        running = false;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        time = 0;
        runBtn.textContent = '开始加热';
        updateUI();
      }
      function setMode(next) {
        mode = next;
        modeTabs.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
        reset();
      }

      canvasObj = fitCanvas(canvas, drawChart, 330);
      runBtn.addEventListener('click', start);
      resetBtn.addEventListener('click', reset);
      speedInput.addEventListener('input', () => { speed = parseInt(speedInput.value, 10); speedOut.textContent = speedNames[speed - 1]; });
      modeTabs.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
      if (done.crystal) $("[data-task='crystal']", container).classList.add('done');
      if (done.water) $("[data-task='water']", container).classList.add('done');
      updateUI();
      return function cleanup() { running = false; if (raf) cancelAnimationFrame(raf); if (canvasObj) canvasObj.destroy(); };
    }
  };

  /* ============================================================
     实验 4：光的反射、折射与平面镜成像
     ============================================================ */
  EX.exp4 = {
    init(container, ctx) {
      container.innerHTML = `
        <div class='exp-grid'>
          <div class='exp-visual'>
            <div class='exp-tabs'>
              <button class='exp-tab active' data-mode='reflect'>光的反射</button>
              <button class='exp-tab' data-mode='refract'>光的折射</button>
              <button class='exp-tab' data-mode='mirror'>平面镜成像</button>
            </div>
            <div id='exp4-svg'></div>
            <div class='exp-legend' id='exp4-legend'>
              <span><i class='legend-dot' style='background:#f59e0b'></i>入射光线</span>
              <span><i class='legend-dot' style='background:#2563eb'></i>反射/折射光线</span>
              <span><i class='legend-dot' style='background:#94a3b8'></i>法线 / 辅助线</span>
            </div>
          </div>
          <div class='exp-panel'>
            <div class='panel-block'>
              <h3>实验控制</h3>
              <div id='exp4-controls'></div>
            </div>
            <div class='panel-block'>
              <h3>观察读数</h3>
              <div id='exp4-readouts' class='readout'></div>
            </div>
            <div class='panel-block'>
              <h3>实验任务</h3>
              <div class='task-list'>
                <div class='task' data-task='reflect'><span class='task-check'></span><span>在反射实验中把入射角调到 60°</span></div>
                <div class='task' data-task='refract'><span class='task-check'></span><span>在折射实验中把入射角调到 60°</span></div>
                <div class='task' data-task='mirror'><span class='task-check'></span><span>在平面镜实验中把物距调到 4 格</span></div>
              </div>
            </div>
          </div>
        </div>`;

      const svgWrap = $('#exp4-svg', container);
      const controls = $('#exp4-controls', container);
      const readouts = $('#exp4-readouts', container);
      const modeTabs = $$('.exp-tab', container);
      let mode = 'reflect';
      let angle = 40;
      let mirrorDist = 3;
      let completed = ctx.isExperimentDone();
      const done = { reflect: completed, refract: completed, mirror: completed };

      function text(x, y, str, opts) {
        const o = opts || {};
        return "<text x='" + x.toFixed(1) + "' y='" + y.toFixed(1) + "' font-size='" + (o.size || 12) + "' fill='" + (o.fill || '#475569') + "' text-anchor='" + (o.anchor || 'start') + "'" + (o.weight ? " font-weight='" + o.weight + "'" : '') + ">" + str + "</text>";
      }
      function drawReflect() {
        const cx = 320, cy = 270, L = 155;
        const a = angle;
        const start = polar(cx, cy, L, 270 - a);
        const end = polar(cx, cy, L, 270 + a);
        let s = arrowDefs('refl');
        s += "<rect width='640' height='360' fill='#ffffff'/>";
        s += "<line x1='50' y1='270' x2='590' y2='270' stroke='#94a3b8' stroke-width='8' stroke-linecap='round'/>";
        s += "<line x1='320' y1='55' x2='320' y2='270' stroke='#94a3b8' stroke-width='2' stroke-dasharray='7 6'/>";
        s += arrowLine(start.x, start.y, cx, cy, '#f59e0b', 'refl', false, 2.5, true);
        s += arrowLine(cx, cy, end.x, end.y, '#2563eb', 'refl', false, 2.5, true);
        s += "<circle data-drag='angle' cx='" + start.x.toFixed(1) + "' cy='" + start.y.toFixed(1) + "' r='12' fill='rgba(245,158,11,0.18)' stroke='#f59e0b' stroke-width='2' />";
        s += "<circle cx='" + start.x.toFixed(1) + "' cy='" + start.y.toFixed(1) + "' r='4' fill='#f59e0b' pointer-events='none' />";
        s += text(600, 24, '拖动橙色圆点', { anchor: 'end', size: 11, fill: '#94a3b8' });
        if (a > 0) {
          s += "<path d='" + arcPath(cx, cy, 62, 270 - a, 270) + "' fill='none' stroke='#f59e0b' stroke-width='1.8'/>";
          s += "<path d='" + arcPath(cx, cy, 62, 270, 270 + a) + "' fill='none' stroke='#2563eb' stroke-width='1.8'/>";
          const pi = polar(cx, cy, 86, 270 - a / 2);
          const pr = polar(cx, cy, 86, 270 + a / 2);
          s += text(pi.x, pi.y, 'i = ' + a + '°', { anchor: 'middle', fill: '#b45309', weight: 700 });
          s += text(pr.x, pr.y, 'r = ' + a + '°', { anchor: 'middle', fill: '#1d4ed8', weight: 700 });
        }
        s += text(320, 34, '法线', { anchor: 'middle', fill: '#64748b' });
        s += text(56, 300, '平面镜', { fill: '#64748b' });
        s += text(start.x - 2, start.y - 8, '入射光线', { anchor: 'end', fill: '#b45309' });
        s += text(end.x + 2, end.y - 8, '反射光线', { fill: '#1d4ed8' });
        s += text(320, 342, '反射角 = 入射角', { anchor: 'middle', fill: '#0f172a', weight: 700, size: 14 });
        svgWrap.innerHTML = "<svg viewBox='0 0 640 360' role='img' aria-label='光的反射实验'>" + s + "</svg>";
      }
      function drawRefract() {
        const cx = 320, cy = 180, L = 150;
        const a = angle;
        const r = deg(Math.asin(Math.sin(rad(a)) / 1.33));
        const start = polar(cx, cy, L, 270 - a);
        const end = polar(cx, cy, L, 90 - r);
        let s = arrowDefs('refr');
        s += "<rect width='640' height='360' fill='#ffffff'/>";
        s += "<rect x='0' y='180' width='640' height='180' fill='#e0f2fe'/>";
        s += "<line x1='0' y1='180' x2='640' y2='180' stroke='#38bdf8' stroke-width='3'/>";
        s += "<line x1='320' y1='32' x2='320' y2='330' stroke='#94a3b8' stroke-width='2' stroke-dasharray='7 6'/>";
        s += arrowLine(start.x, start.y, cx, cy, '#f59e0b', 'refr', false, 2.5, true);
        s += arrowLine(cx, cy, end.x, end.y, '#2563eb', 'refr', false, 2.5, true);
        s += "<circle data-drag='angle' cx='" + start.x.toFixed(1) + "' cy='" + start.y.toFixed(1) + "' r='12' fill='rgba(245,158,11,0.18)' stroke='#f59e0b' stroke-width='2' />";
        s += "<circle cx='" + start.x.toFixed(1) + "' cy='" + start.y.toFixed(1) + "' r='4' fill='#f59e0b' pointer-events='none' />";
        s += text(600, 24, '拖动橙色圆点', { anchor: 'end', size: 11, fill: '#94a3b8' });
        if (a > 0) {
          s += "<path d='" + arcPath(cx, cy, 58, 270 - a, 270) + "' fill='none' stroke='#f59e0b' stroke-width='1.8'/>";
          s += "<path d='" + arcPath(cx, cy, 58, 90 - r, 90) + "' fill='none' stroke='#2563eb' stroke-width='1.8'/>";
          const pi = polar(cx, cy, 82, 270 - a / 2);
          const pr = polar(cx, cy, 82, 90 - r / 2);
          s += text(pi.x, pi.y, 'i = ' + a + '°', { anchor: 'middle', fill: '#b45309', weight: 700 });
          s += text(pr.x, pr.y, 'r = ' + fmt(r, 0) + '°', { anchor: 'middle', fill: '#1d4ed8', weight: 700 });
        }
        s += text(40, 34, '空气', { fill: '#64748b', weight: 700 });
        s += text(40, 340, '水', { fill: '#0369a1', weight: 700 });
        s += text(320, 22, '法线', { anchor: 'middle', fill: '#64748b' });
        s += text(start.x - 2, start.y - 8, '入射光线', { anchor: 'end', fill: '#b45309' });
        s += text(end.x + 4, end.y + 16, '折射光线', { fill: '#1d4ed8' });
        s += text(320, 342, '光从空气斜射入水中：折射角小于入射角', { anchor: 'middle', fill: '#0f172a', weight: 700, size: 13 });
        svgWrap.innerHTML = "<svg viewBox='0 0 640 360' role='img' aria-label='光的折射实验'>" + s + "</svg>";
      }
      function drawMirror() {
        const cx = 320, d = mirrorDist * 45;
        const xo = cx - d, xi = cx + d;
        let s = arrowDefs('mir');
        s += "<rect width='640' height='360' fill='#ffffff'/>";
        s += "<line x1='320' y1='58' x2='320' y2='322' stroke='#94a3b8' stroke-width='7' stroke-linecap='round'/>";
        s += "<line x1='320' y1='58' x2='320' y2='322' stroke='#e2e8f0' stroke-width='1.5' stroke-dasharray='4 5'/>";
        s += arrowLine(xo, 270, xo, 178, '#f59e0b', 'mir', false, 3);
        s += arrowLine(xi, 270, xi, 178, '#7c3aed', 'mir', true, 3);
        s += "<circle data-drag='mirror' cx='" + xo + "' cy='178' r='12' fill='rgba(245,158,11,0.18)' stroke='#f59e0b' stroke-width='2' />";
        s += "<circle cx='" + xo + "' cy='178' r='4' fill='#f59e0b' pointer-events='none' />";
        s += text(600, 24, '拖动橙色圆点', { anchor: 'end', size: 11, fill: '#94a3b8' });
        s += "<line x1='" + xo + "' y1='178' x2='" + xi + "' y2='178' stroke='#94a3b8' stroke-width='1.5' stroke-dasharray='6 5'/>";
        s += "<line x1='" + xo + "' y1='290' x2='320' y2='290' stroke='#64748b' stroke-width='1.5'/>";
        s += "<line x1='320' y1='290' x2='" + xi + "' y2='290' stroke='#64748b' stroke-width='1.5'/>";
        s += text((xo + cx) / 2, 308, 'd = ' + mirrorDist + ' 格', { anchor: 'middle', fill: '#475569', weight: 700 });
        s += text((cx + xi) / 2, 308, 'd′ = ' + mirrorDist + ' 格', { anchor: 'middle', fill: '#6d28d9', weight: 700 });
        s += text(xo, 166, '物', { anchor: 'middle', fill: '#b45309', weight: 700, size: 13 });
        s += text(xi, 166, '像（虚像）', { anchor: 'middle', fill: '#6d28d9', weight: 700, size: 13 });
        s += text(320, 42, '平面镜', { anchor: 'middle', fill: '#64748b', weight: 700 });
        s += text(320, 342, '像与物关于镜面对称：等大、等距、连线垂直于镜面', { anchor: 'middle', fill: '#0f172a', weight: 700, size: 13 });
        svgWrap.innerHTML = "<svg viewBox='0 0 640 360' role='img' aria-label='平面镜成像实验'>" + s + "</svg>";
      }
      function draw() {
        if (mode === 'reflect') drawReflect();
        else if (mode === 'refract') drawRefract();
        else drawMirror();
      }
      function renderReadouts() {
        if (mode === 'reflect') {
          readouts.innerHTML = "<div class='readout-item'><div class='readout-label'>入射角</div><div class='readout-value'>" + angle + "°</div></div><div class='readout-item'><div class='readout-label'>反射角</div><div class='readout-value'>" + angle + "°</div></div><div class='readout-item'><div class='readout-label'>结论</div><div class='readout-value' style='font-size:14px'>反射角 = 入射角</div></div><div class='readout-item'><div class='readout-label'>光路</div><div class='readout-value' style='font-size:14px'>可逆</div></div>";
        } else if (mode === 'refract') {
          const r = deg(Math.asin(Math.sin(rad(angle)) / 1.33));
          readouts.innerHTML = "<div class='readout-item'><div class='readout-label'>入射角（空气）</div><div class='readout-value'>" + angle + "°</div></div><div class='readout-item'><div class='readout-label'>折射角（水）</div><div class='readout-value'>" + fmt(r, 0) + "°</div></div><div class='readout-item'><div class='readout-label'>结论</div><div class='readout-value' style='font-size:14px'>折射角 &lt; 入射角</div></div><div class='readout-item'><div class='readout-label'>垂直入射</div><div class='readout-value' style='font-size:14px'>方向不变</div></div>";
        } else {
          readouts.innerHTML = "<div class='readout-item'><div class='readout-label'>物距 d</div><div class='readout-value'>" + mirrorDist + " <small>格</small></div></div><div class='readout-item'><div class='readout-label'>像距 d′</div><div class='readout-value'>" + mirrorDist + " <small>格</small></div></div><div class='readout-item'><div class='readout-label'>像的大小</div><div class='readout-value' style='font-size:14px'>与物等大</div></div><div class='readout-item'><div class='readout-label'>像的性质</div><div class='readout-value' style='font-size:14px'>正立虚像</div></div>";
        }
      }
      function markTask(name) {
        if (done[name]) return;
        done[name] = true;
        const el = $("[data-task='" + name + "']", container);
        if (el) el.classList.add('done');
        if (done.reflect && done.refract && done.mirror && !completed) {
          completed = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：反射、折射和平面镜成像都观察到了！');
        }
      }
      function syncTasks() {
        if (mode === 'reflect' && angle >= 60) markTask('reflect');
        if (mode === 'refract' && angle >= 60) markTask('refract');
        if (mode === 'mirror' && mirrorDist >= 4) markTask('mirror');
      }
      function bindControls() {
        if (mode === 'mirror') {
          controls.innerHTML = "<div class='exp-controls'><div class='control'><div class='control-head'><span>物体到镜面的距离</span><output id='exp4-dist-out'>" + mirrorDist + " 格</output></div><input type='range' id='exp4-dist' min='1' max='5' step='1' value='" + mirrorDist + "'></div></div><p class='note' style='margin-top:8px'>也可以拖动图上的橙色圆点，把物体拉远或拉近。</p>";
          const input = $('#exp4-dist', controls);
          input.addEventListener('input', () => { mirrorDist = parseInt(input.value, 10); $('#exp4-dist-out', controls).textContent = mirrorDist + ' 格'; draw(); renderReadouts(); syncTasks(); });
        } else {
          controls.innerHTML = "<div class='exp-controls'><div class='control'><div class='control-head'><span>入射角 i</span><output id='exp4-angle-out'>" + angle + "°</output></div><input type='range' id='exp4-angle' min='0' max='80' step='5' value='" + angle + "'></div><div class='btn-row'><button class='btn btn-sm btn-soft' data-preset='60'>调到 60°</button><button class='btn btn-sm btn-soft' data-preset='0'>垂直入射</button></div></div><p class='note' style='margin-top:8px'>也可以拖动图上的橙色圆点，直接改变入射角。</p>";
          const input = $('#exp4-angle', controls);
          input.addEventListener('input', () => { angle = parseInt(input.value, 10); $('#exp4-angle-out', controls).textContent = angle + '°'; draw(); renderReadouts(); syncTasks(); });
          $$('[data-preset]', controls).forEach((b) => b.addEventListener('click', () => { angle = parseInt(b.dataset.preset, 10); input.value = String(angle); $('#exp4-angle-out', controls).textContent = angle + '°'; draw(); renderReadouts(); syncTasks(); }));
        }
      }
      function renderMode() {
        modeTabs.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
        const legend = $('#exp4-legend', container);
        if (legend) {
          legend.innerHTML = mode === 'mirror'
            ? "<span><i class='legend-dot' style='background:#f59e0b'></i>物体</span><span><i class='legend-dot' style='background:#7c3aed'></i>虚像</span><span><i class='legend-dot' style='background:#94a3b8'></i>辅助线</span>"
            : "<span><i class='legend-dot' style='background:#f59e0b'></i>入射光线</span><span><i class='legend-dot' style='background:#2563eb'></i>反射/折射光线</span><span><i class='legend-dot' style='background:#94a3b8'></i>法线 / 辅助线</span>";
        }
        bindControls();
        draw();
        renderReadouts();
        syncTasks();
      }
      let dragMode = null;
      function updateFromPointer(e) {
        const svg = svgWrap.querySelector('svg');
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width * 640;
        const y = (e.clientY - rect.top) / rect.height * 360;
        if (dragMode === 'mirror') {
          const dist = Math.round(clamp(Math.abs(x - 320) / 45, 1, 5));
          if (dist !== mirrorDist) {
            mirrorDist = dist;
            const input = $('#exp4-dist', controls);
            if (input) input.value = String(dist);
            const out = $('#exp4-dist-out', controls);
            if (out) out.textContent = dist + ' 格';
            draw(); renderReadouts(); syncTasks();
          }
        } else {
          const cy = mode === 'reflect' ? 270 : 180;
          const raw = Math.atan2(Math.abs(x - 320), Math.max(1, cy - y)) * 180 / Math.PI;
          const a = Math.round(clamp(raw, 0, 80) / 5) * 5;
          if (a !== angle) {
            angle = a;
            const input = $('#exp4-angle', controls);
            if (input) input.value = String(a);
            const out = $('#exp4-angle-out', controls);
            if (out) out.textContent = a + '°';
            draw(); renderReadouts(); syncTasks();
          }
        }
      }
      function onPointerDown(e) {
        const handle = e.target.closest('[data-drag]');
        if (!handle) return;
        dragMode = handle.getAttribute('data-drag');
        e.preventDefault();
        if (svgWrap.setPointerCapture) { try { svgWrap.setPointerCapture(e.pointerId); } catch (err) {} }
        updateFromPointer(e);
      }
      function onPointerMove(e) {
        if (!dragMode) return;
        e.preventDefault();
        updateFromPointer(e);
      }
      function onPointerUp(e) {
        if (!dragMode) return;
        dragMode = null;
        if (svgWrap.releasePointerCapture) { try { svgWrap.releasePointerCapture(e.pointerId); } catch (err) {} }
      }
      svgWrap.addEventListener('pointerdown', onPointerDown);
      svgWrap.addEventListener('pointermove', onPointerMove);
      svgWrap.addEventListener('pointerup', onPointerUp);
      svgWrap.addEventListener('pointercancel', onPointerUp);
      modeTabs.forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; dragMode = null; renderMode(); }));
      if (done.reflect) $("[data-task='reflect']", container).classList.add('done');
      if (done.refract) $("[data-task='refract']", container).classList.add('done');
      if (done.mirror) $("[data-task='mirror']", container).classList.add('done');
      renderMode();
      return function cleanup() {
        svgWrap.removeEventListener('pointerdown', onPointerDown);
        svgWrap.removeEventListener('pointermove', onPointerMove);
        svgWrap.removeEventListener('pointerup', onPointerUp);
        svgWrap.removeEventListener('pointercancel', onPointerUp);
      };
    }
  };

  /* ============================================================
     实验 5：凸透镜成像实验室
     ============================================================ */
  EX.exp5 = {
    init(container, ctx) {
      container.innerHTML = `
        <div class='exp-grid'>
          <div class='exp-visual'>
            <svg id='exp5-svg' viewBox='0 0 820 420' role='img' aria-label='凸透镜成像实验'></svg>
            <div class='exp-legend'>
              <span><i class='legend-dot' style='background:#f59e0b'></i>物体 / 入射光线</span>
              <span><i class='legend-dot' style='background:#2563eb'></i>折射光线</span>
              <span><i class='legend-dot' style='background:#16a34a'></i>实像</span>
              <span><i class='legend-dot' style='background:#7c3aed'></i>虚像</span>
            </div>
          </div>
          <div class='exp-panel'>
            <div class='panel-block'>
              <h3>实验控制</h3>
              <div class='exp-controls'>
                <div class='control'>
                  <div class='control-head'><span>物距 u</span><output id='exp5-u-out'>30.0 cm</output></div>
                  <input type='range' id='exp5-u' min='2' max='40' step='0.5' value='30'>
                </div>
                <div class='control'>
                  <div class='control-head'><span>焦距 f</span><output id='exp5-f-out'>10 cm</output></div>
                  <select id='exp5-f'><option value='5'>5 cm</option><option value='10' selected>10 cm</option><option value='15'>15 cm</option></select>
                </div>
                <div class='btn-row'>
                  <button class='btn btn-sm btn-soft' data-preset='camera'>照相机</button>
                  <button class='btn btn-sm btn-soft' data-preset='projector'>投影仪</button>
                  <button class='btn btn-sm btn-soft' data-preset='magnifier'>放大镜</button>
                  <button class='btn btn-sm btn-soft' id='exp5-auto'>自动演示</button>
                </div>
                <p class='note' style='margin-top:8px'>也可以拖动图上的橙色圆点，改变物距。</p>
              </div>
            </div>
            <div class='panel-block'>
              <h3>成像读数</h3>
              <div class='readout'>
                <div class='readout-item'><div class='readout-label'>物距 u</div><div class='readout-value' id='exp5-u-read'>30.0 <small>cm</small></div></div>
                <div class='readout-item'><div class='readout-label'>焦距 f</div><div class='readout-value' id='exp5-f-read'>10 <small>cm</small></div></div>
                <div class='readout-item'><div class='readout-label'>像距 v</div><div class='readout-value' id='exp5-v-read'>15.0 <small>cm</small></div></div>
                <div class='readout-item'><div class='readout-label'>像的性质</div><div class='readout-value' id='exp5-nature' style='font-size:14px'>倒立、缩小、实像</div></div>
              </div>
              <p class='note' id='exp5-note' style='margin-top:8px'>u &gt; 2f，成倒立、缩小的实像，应用是照相机。</p>
            </div>
            <div class='panel-block'>
              <h3>实验任务</h3>
              <div class='task-list'>
                <div class='task' data-task='camera'><span class='task-check'></span><span>找到倒立、缩小的实像（照相机）</span></div>
                <div class='task' data-task='projector'><span class='task-check'></span><span>找到倒立、放大的实像（投影仪）</span></div>
                <div class='task' data-task='magnifier'><span class='task-check'></span><span>找到正立、放大的虚像（放大镜）</span></div>
              </div>
            </div>
            <div class='panel-block'>
              <h3>规律速查</h3>
              <table class='lens-table'>
                <thead><tr><th>物距</th><th>像的性质</th><th>应用</th></tr></thead>
                <tbody>
                  <tr data-kind='camera'><td>u &gt; 2f</td><td>倒立、缩小、实像</td><td>照相机</td></tr>
                  <tr data-kind='equal'><td>u = 2f</td><td>倒立、等大、实像</td><td>测焦距</td></tr>
                  <tr data-kind='projector'><td>f &lt; u &lt; 2f</td><td>倒立、放大、实像</td><td>投影仪</td></tr>
                  <tr data-kind='none'><td>u = f</td><td>不成像</td><td>—</td></tr>
                  <tr data-kind='magnifier'><td>u &lt; f</td><td>正立、放大、虚像</td><td>放大镜</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>`;

      const svg = $('#exp5-svg', container);
      const uInput = $('#exp5-u', container);
      const fSelect = $('#exp5-f', container);
      const uOut = $('#exp5-u-out', container);
      const fOut = $('#exp5-f-out', container);
      const uRead = $('#exp5-u-read', container);
      const fRead = $('#exp5-f-read', container);
      const vRead = $('#exp5-v-read', container);
      const natureEl = $('#exp5-nature', container);
      const noteEl = $('#exp5-note', container);
      const autoBtn = $('#exp5-auto', container);
      let u = 30, f = 10;
      let lastScale = 1, lastLensX = 410;
      let autoRunning = false, autoRaf = 0, autoLast = 0, autoDir = -1;
      let completed = ctx.isExperimentDone();
      const done = { camera: completed, projector: completed, magnifier: completed };

      function classify(u, f) {
        if (Math.abs(u - f) < 0.01) return 'none';
        if (u > 2 * f + 0.25) return 'camera';
        if (Math.abs(u - 2 * f) <= 0.25) return 'equal';
        if (u > f + 0.25) return 'projector';
        return 'magnifier';
      }
      function draw() {
        const kind = classify(u, f);
        const v = kind === 'none' ? null : u * f / (u - f);
        const lensX = 410, axisY = 230, objectH = 48;
        const extent = Math.max(u, v ? Math.abs(v) : 0, 2 * f, 10);
        const scale = 330 / extent;
        lastScale = scale; lastLensX = lensX;
        const xObj = lensX - u * scale;
        const rawH = v ? objectH * Math.abs(v / u) : 0;
        const showImage = v !== null && rawH <= 160;
        const imageH = showImage ? rawH : 0;
        const xImg = v !== null ? lensX + v * scale : lensX;
        const real = v !== null && v > 0;
        const yObjTip = axisY - objectH;
        const yImgTip = real ? axisY + imageH : axisY - imageH;
        const yHit = yObjTip;
        let s = arrowDefs('lens');
        s += "<rect width='820' height='420' fill='#ffffff'/>";
        // 主光轴
        s += "<line x1='28' y1='230' x2='792' y2='230' stroke='#94a3b8' stroke-width='1.5'/>";
        // 焦点标记
        [f, 2 * f].forEach((val, idx) => {
          [-1, 1].forEach((side) => {
            const x = lensX + side * val * scale;
            if (x > 30 && x < 790) {
              s += "<line x1='" + x.toFixed(1) + "' y1='224' x2='" + x.toFixed(1) + "' y2='236' stroke='#64748b' stroke-width='1.5'/>";
              s += text(x, 254, idx === 0 ? 'F' : '2F', { anchor: 'middle', fill: '#64748b', size: 11, weight: 700 });
            }
          });
        });
        // 透镜
        s += "<path d='M " + lensX + " 112 Q " + (lensX + 28) + " 230 " + lensX + " 348 Q " + (lensX - 28) + " 230 " + lensX + " 112 Z' fill='rgba(56,189,248,0.18)' stroke='#0284c7' stroke-width='3'/>";
        s += text(lensX, 102, '凸透镜', { anchor: 'middle', fill: '#0369a1', weight: 700 });
        // 光线：平行主光轴的光线
        const farF = lensX + f * scale;
        if (showImage) {
          if (real) {
            s += arrowLine(xObj, yObjTip, lensX, yHit, '#f59e0b', 'lens', false, 2.5, true);
            s += arrowLine(lensX, yHit, xImg, yImgTip, '#2563eb', 'lens', false, 2.5, true);
          } else {
            s += arrowLine(xObj, yObjTip, lensX, yHit, '#f59e0b', 'lens', false, 2.5, true);
            // 折射后发散，反向延长线过虚像
            const slope = (axisY - yHit) / (farF - lensX);
            const endX = 790;
            const endY = yHit + slope * (endX - lensX);
            s += arrowLine(lensX, yHit, endX, endY, '#2563eb', 'lens', false, 2.5, true);
            s += "<line x1='" + lensX + "' y1='" + yHit.toFixed(1) + "' x2='" + xImg.toFixed(1) + "' y2='" + yImgTip.toFixed(1) + "' stroke='#94a3b8' stroke-width='1.8' stroke-dasharray='7 6'/>";
          }
        } else {
          s += arrowLine(xObj, yObjTip, lensX, yHit, '#f59e0b', 'lens', false, 2.5, true);
          const slope = (axisY - yHit) / (farF - lensX);
          s += arrowLine(lensX, yHit, 790, yHit + slope * (790 - lensX), '#2563eb', 'lens', false, 2.5, true);
        }
        // 过光心的光线
        s += arrowLine(xObj, yObjTip, lensX, axisY, '#f59e0b', 'lens', false, 2.5, true);
        const slope2 = (axisY - yObjTip) / (lensX - xObj);
        s += arrowLine(lensX, axisY, 790, axisY + slope2 * (790 - lensX), '#2563eb', 'lens', false, 2.5, true);
        if (showImage && !real) {
          s += "<line x1='" + lensX + "' y1='" + axisY + "' x2='" + xImg.toFixed(1) + "' y2='" + yImgTip.toFixed(1) + "' stroke='#94a3b8' stroke-width='1.8' stroke-dasharray='7 6'/>";
        }
        // 物体
        s += arrowLine(xObj, axisY, xObj, yObjTip, '#f59e0b', 'lens', false, 3.5);
        s += text(xObj, yObjTip - 10, '物', { anchor: 'middle', fill: '#b45309', weight: 700, size: 13 });
        s += "<circle data-drag='object' cx='" + xObj.toFixed(1) + "' cy='" + yObjTip.toFixed(1) + "' r='12' fill='rgba(245,158,11,0.18)' stroke='#f59e0b' stroke-width='2'/>";
        s += "<circle cx='" + xObj.toFixed(1) + "' cy='" + yObjTip.toFixed(1) + "' r='4' fill='#f59e0b' pointer-events='none'/>";
        s += text(798, 24, '拖动橙色圆点', { anchor: 'end', size: 11, fill: '#94a3b8' });
        // 像
        if (showImage) {
          const color = real ? '#16a34a' : '#7c3aed';
          s += arrowLine(xImg, axisY, xImg, yImgTip, color, 'lens', !real, 3.5);
          s += text(xImg, real ? yImgTip + 20 : yImgTip - 10, real ? '实像' : '虚像', { anchor: 'middle', fill: real ? '#15803d' : '#6d28d9', weight: 700, size: 13 });
          if (real) {
            s += "<line x1='" + xImg.toFixed(1) + "' y1='90' x2='" + xImg.toFixed(1) + "' y2='370' stroke='#cbd5e1' stroke-width='1.5' stroke-dasharray='4 5'/>";
            s += text(xImg, 82, '光屏', { anchor: 'middle', fill: '#94a3b8', size: 11 });
          }
        } else if (v !== null) {
          s += text(lensX, 380, '像太大，超出显示范围，请看右侧读数', { anchor: 'middle', fill: '#64748b', size: 12 });
        }
        if (kind === 'none') {
          s += text(lensX, 380, 'u = f，折射光平行射出，不成像', { anchor: 'middle', fill: '#64748b', size: 12 });
        }
        s += text(24, 24, 'u = ' + fmt(u, 1) + ' cm   f = ' + f + ' cm', { fill: '#475569', size: 12, weight: 700 });
        svg.innerHTML = s;
        // 读数
        uOut.textContent = fmt(u, 1) + ' cm';
        fOut.textContent = f + ' cm';
        uRead.innerHTML = fmt(u, 1) + ' <small>cm</small>';
        fRead.innerHTML = f + ' <small>cm</small>';
        if (v === null) {
          vRead.innerHTML = '—';
          natureEl.textContent = '不成像';
          noteEl.textContent = 'u = f，折射光平行射出，不能会聚成像。';
        } else {
          vRead.innerHTML = fmt(Math.abs(v), 1) + ' <small>cm</small>';
          const map = {
            camera: ['倒立、缩小、实像', 'u > 2f，成倒立、缩小的实像，应用是照相机。'],
            equal: ['倒立、等大、实像', 'u = 2f，成倒立、等大的实像，像距 v = 2f。'],
            projector: ['倒立、放大、实像', 'f < u < 2f，成倒立、放大的实像，应用是投影仪。'],
            magnifier: ['正立、放大、虚像', 'u < f，成正立、放大的虚像，应用是放大镜。']
          };
          natureEl.textContent = map[kind][0];
          noteEl.textContent = map[kind][1] + (v < 0 ? ' 像与物在透镜同侧。' : '');
        }
        $$('.lens-table tr', container).forEach((tr) => tr.classList.toggle('active', tr.dataset.kind === kind));
        syncTasks(kind);
      }
      function text(x, y, str, opts) {
        const o = opts || {};
        return "<text x='" + x.toFixed(1) + "' y='" + y.toFixed(1) + "' font-size='" + (o.size || 12) + "' fill='" + (o.fill || '#475569') + "' text-anchor='" + (o.anchor || 'start') + "'" + (o.weight ? " font-weight='" + o.weight + "'" : '') + ">" + str + "</text>";
      }
      function markTask(name) {
        if (done[name]) return;
        done[name] = true;
        const el = $("[data-task='" + name + "']", container);
        if (el) el.classList.add('done');
        if (done.camera && done.projector && done.magnifier && !completed) {
          completed = true;
          ctx.completeExperiment();
          ctx.toast('实验完成：三种成像情况都找到了！');
        }
      }
      function syncTasks(kind) {
        if (kind === 'camera') markTask('camera');
        if (kind === 'projector') markTask('projector');
        if (kind === 'magnifier') markTask('magnifier');
      }
      function update() { draw(); }
      function stopAuto() {
        autoRunning = false;
        if (autoRaf) cancelAnimationFrame(autoRaf);
        autoRaf = 0;
        if (autoBtn) autoBtn.textContent = '自动演示';
      }
      function autoStep(now) {
        if (!autoRunning) return;
        const dt = Math.min(0.05, (now - autoLast) / 1000 || 0);
        autoLast = now;
        let next = u + autoDir * dt * 4.5;
        if (next <= 4) { next = 4; autoDir = 1; }
        if (next >= 40) { next = 40; autoDir = -1; }
        u = next;
        uInput.value = String(Math.round(u * 2) / 2);
        draw();
        autoRaf = requestAnimationFrame(autoStep);
      }
      function toggleAuto() {
        if (autoRunning) { stopAuto(); return; }
        autoRunning = true;
        if (autoBtn) autoBtn.textContent = '暂停演示';
        if (u <= 5) autoDir = 1; else if (u >= 38) autoDir = -1;
        autoLast = performance.now();
        autoRaf = requestAnimationFrame(autoStep);
      }
      let dragging = false;
      function updateFromPointer(e) {
        const rect = svg.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width * 820;
        const raw = (lastLensX - x) / lastScale;
        const nextU = Math.round(clamp(raw, 2, 40) * 2) / 2;
        if (nextU !== u) { u = nextU; uInput.value = String(u); draw(); }
      }
      function onPointerDown(e) {
        if (!e.target.closest('[data-drag]')) return;
        dragging = true;
        stopAuto();
        e.preventDefault();
        if (svg.setPointerCapture) { try { svg.setPointerCapture(e.pointerId); } catch (err) {} }
        updateFromPointer(e);
      }
      function onPointerMove(e) {
        if (!dragging) return;
        e.preventDefault();
        updateFromPointer(e);
      }
      function onPointerUp(e) {
        if (!dragging) return;
        dragging = false;
        if (svg.releasePointerCapture) { try { svg.releasePointerCapture(e.pointerId); } catch (err) {} }
      }
      uInput.addEventListener('input', () => { stopAuto(); u = parseFloat(uInput.value); update(); });
      fSelect.addEventListener('change', () => { stopAuto(); f = parseInt(fSelect.value, 10); update(); });
      $$('[data-preset]', container).forEach((b) => b.addEventListener('click', () => {
        stopAuto();
        const p = b.dataset.preset;
        f = 10; fSelect.value = '10';
        u = p === 'camera' ? 30 : p === 'projector' ? 15 : 6;
        uInput.value = String(u);
        update();
      }));
      if (autoBtn) autoBtn.addEventListener('click', toggleAuto);
      svg.addEventListener('pointerdown', onPointerDown);
      svg.addEventListener('pointermove', onPointerMove);
      svg.addEventListener('pointerup', onPointerUp);
      svg.addEventListener('pointercancel', onPointerUp);
      if (done.camera) $("[data-task='camera']", container).classList.add('done');
      if (done.projector) $("[data-task='projector']", container).classList.add('done');
      if (done.magnifier) $("[data-task='magnifier']", container).classList.add('done');
      update();
      return function cleanup() {
        stopAuto();
        svg.removeEventListener('pointerdown', onPointerDown);
        svg.removeEventListener('pointermove', onPointerMove);
        svg.removeEventListener('pointerup', onPointerUp);
        svg.removeEventListener('pointercancel', onPointerUp);
      };
    }
  };

  /* ============================================================
     实验 6：天平与量筒测密度
     ============================================================ */
  EX.exp6 = {
    init(container, ctx) {
      container.innerHTML = `
        <div class='exp-grid'>
          <div class='exp-visual'>
            <div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px'>
              <div class='panel-block' style='padding:8px'>
                <h3 style='text-align:center;margin-bottom:2px'>天平</h3>
                <svg id='exp6-balance' viewBox='0 0 300 280' role='img' aria-label='托盘天平'></svg>
                <div class='readout' style='margin-top:4px'><div class='readout-item'><div class='readout-label'>天平读数</div><div class='readout-value' id='exp6-balance-read'>—</div></div></div>
              </div>
              <div class='panel-block' style='padding:8px'>
                <h3 style='text-align:center;margin-bottom:2px'>量筒</h3>
                <svg id='exp6-cylinder' viewBox='0 0 220 280' role='img' aria-label='量筒'></svg>
                <div class='readout' style='margin-top:4px'><div class='readout-item'><div class='readout-label'>量筒读数</div><div class='readout-value' id='exp6-cyl-read'>—</div></div></div>
              </div>
            </div>
          </div>
          <div class='exp-panel'>
            <div class='panel-block'>
              <h3>实验控制</h3>
              <div class='exp-controls'>
                <div class='control'>
                  <div class='control-head'><span>选择样品</span><output id='exp6-sample-label'>小石块</output></div>
                  <select id='exp6-sample'><option value='stone'>小石块（固体）</option><option value='iron'>铁块（固体）</option><option value='brine'>盐水（液体）</option></select>
                </div>
                <div class='btn-row'>
                  <button class='btn btn-primary' id='exp6-next'>下一步：测质量</button>
                  <button class='btn btn-soft' id='exp6-reset'>重置</button>
                </div>
              </div>
            </div>
            <div class='panel-block'>
              <h3>动手称一称</h3>
              <div id='exp6-weigh-area'></div>
              <p class='note' id='exp6-weigh-note' style='margin-top:8px'>点“＋ / －”增减砝码，拖动游码，让天平平衡。</p>
            </div>
            <div class='panel-block'>
              <h3>实验步骤</h3>
              <div id='exp6-steps' style='display:flex;flex-direction:column;gap:6px'></div>
              <div id='exp6-result' class='note' style='margin-top:8px'></div>
            </div>
            <div class='panel-block'>
              <h3>实验任务</h3>
              <div class='task-list'>
                <div class='task' data-task='measure'><span class='task-check'></span><span>完成一次固体或液体的密度测量</span></div>
              </div>
              <p class='note' style='margin-top:8px'>测固体：先测质量后测体积；测液体：用质量差算倒出的液体质量，可减小残留误差。</p>
            </div>
          </div>
        </div>`;

      const balanceSvg = $('#exp6-balance', container);
      const cylinderSvg = $('#exp6-cylinder', container);
      const sampleSelect = $('#exp6-sample', container);
      const sampleLabel = $('#exp6-sample-label', container);
      const nextBtn = $('#exp6-next', container);
      const resetBtn = $('#exp6-reset', container);
      const balanceReadEl = $('#exp6-balance-read', container);
      const cylReadEl = $('#exp6-cyl-read', container);
      const stepsEl = $('#exp6-steps', container);
      const resultEl = $('#exp6-result', container);
      const weighArea = $('#exp6-weigh-area', container);
      const weighNote = $('#exp6-weigh-note', container);
      const taskEl = $("[data-task='measure']", container);
      const samples = {
        stone: { type: 'solid', name: '小石块', mass: 54.0, v1: 40, v2: 60, density: 2.7, unit: 'g/cm³' },
        iron: { type: 'solid', name: '铁块', mass: 79.0, v1: 30, v2: 40, density: 7.9, unit: 'g/cm³' },
        brine: { type: 'liquid', name: '盐水', m1: 154.0, v: 50, m2: 99.0, density: 1.1, unit: 'g/cm³' }
      };
      let sampleKey = 'stone';
      let step = 0;
      let weigh = { weights: { 50: 0, 20: 0, 10: 0, 5: 0 }, rider: 0 };
      let completed = ctx.isExperimentDone();

      function renderBalance(sample, showWeights, tilt) {
        const solid = sample.type === 'solid';
        let s = "<rect x='92' y='242' width='116' height='18' rx='9' fill='#cbd5e1'/>";
        s += "<rect x='144' y='92' width='12' height='152' rx='4' fill='#94a3b8'/>";
        s += "<g transform='rotate(" + (tilt || 0) + " 150 96)'>";
        s += "<line x1='54' y1='96' x2='246' y2='96' stroke='#64748b' stroke-width='8' stroke-linecap='round'/>";
        s += "<circle cx='150' cy='96' r='8' fill='#475569'/>";
        s += "<line x1='150' y1='96' x2='150' y2='54' stroke='#94a3b8' stroke-width='2'/>";
        s += "<polygon points='150,48 140,64 160,64' fill='#64748b'/>";
        s += "<line x1='54' y1='96' x2='54' y2='150' stroke='#94a3b8' stroke-width='2'/>";
        s += "<line x1='246' y1='96' x2='246' y2='150' stroke='#94a3b8' stroke-width='2'/>";
        s += "<ellipse cx='54' cy='154' rx='46' ry='9' fill='#e2e8f0' stroke='#94a3b8'/>";
        s += "<ellipse cx='246' cy='154' rx='46' ry='9' fill='#e2e8f0' stroke='#94a3b8'/>";
        if (solid) {
          s += "<polygon points='30,142 42,120 64,118 78,136 68,150 42,152' fill='#94a3b8' stroke='#64748b'/>";
        } else {
          s += "<rect x='28' y='112' width='48' height='38' rx='5' fill='#e0f2fe' stroke='#38bdf8' stroke-width='2'/>";
          s += "<rect x='32' y='124' width='40' height='22' rx='3' fill='#7dd3fc' opacity='.75'/>";
        }
        if (showWeights) {
          s += "<rect x='224' y='128' width='30' height='16' rx='4' fill='#f59e0b' stroke='#d97706'/>";
          s += "<rect x='230' y='112' width='22' height='14' rx='4' fill='#fbbf24' stroke='#d97706'/>";
          s += "<rect x='236' y='98' width='16' height='12' rx='4' fill='#fcd34d' stroke='#d97706'/>";
          s += "<text x='252' y='90' text-anchor='middle' font-size='10' fill='#b45309'>砝码</text>";
        }
        s += '</g>';
        s += "<text x='150' y='272' text-anchor='middle' font-size='11' fill='#64748b'>托盘天平</text>";
        balanceSvg.innerHTML = s;
      }
      function renderCylinder(sample, volume, withObject) {
        let s = "<rect x='60' y='40' width='100' height='200' rx='10' fill='#f8fafc' stroke='#94a3b8' stroke-width='3'/>";
        const maxH = 190;
        const h = volume ? (volume / 100) * maxH : 0;
        if (h > 0) {
          s += "<rect x='63' y='" + (240 - h) + "' width='94' height='" + h + "' rx='6' fill='#7dd3fc' opacity='.65'/>";
          s += "<ellipse cx='110' cy='" + (240 - h) + "' rx='47' ry='5' fill='#bae6fd' opacity='.85'/>";
        }
        for (let v = 0; v <= 100; v += 10) {
          const y = 240 - (v / 100) * maxH;
          const long = v % 20 === 0;
          s += "<line x1='60' y1='" + y + "' x2='" + (long ? 78 : 70) + "' y2='" + y + "' stroke='#64748b' stroke-width='1.5'/>";
          if (long) s += "<text x='38' y='" + (y + 4) + "' text-anchor='end' font-size='10' fill='#64748b'>" + v + "</text>";
        }
        if (withObject) {
          s += "<polygon points='88,224 98,206 120,204 132,220 124,236 96,238' fill='#94a3b8' stroke='#64748b'/>";
        }
        s += "<text x='110' y='20' text-anchor='middle' font-size='11' fill='#64748b'>量筒（mL）</text>";
        cylinderSvg.innerHTML = s;
      }
      function currentValues() {
        const sample = samples[sampleKey];
        let balance = null, volume = null, withObject = false;
        if (sample.type === 'solid') {
          if (step >= 1) balance = sample.mass;
          if (step >= 2) volume = sample.v1;
          if (step >= 3) { volume = sample.v2; withObject = true; }
        } else {
          if (step >= 1) balance = sample.m1;
          if (step >= 2) volume = sample.v;
          if (step >= 3) balance = sample.m2;
        }
        return { sample, balance, volume, withObject };
      }
      function weightTotal() {
        return weigh.weights[50] * 50 + weigh.weights[20] * 20 + weigh.weights[10] * 10 + weigh.weights[5] * 5 + weigh.rider;
      }
      function targetMass() {
        const sample = samples[sampleKey];
        return sample.type === 'solid' ? sample.mass : sample.m1;
      }
      function resetWeigh() {
        weigh.weights = { 50: 0, 20: 0, 10: 0, 5: 0 };
        weigh.rider = 0;
      }
      function renderWeighArea() {
        if (step !== 0) {
          weighArea.innerHTML = "<p class='note'>称量完成，继续按下面的步骤做。</p>";
          return;
        }
        const weights = [50, 20, 10, 5];
        const rows = weights.map((w) => "<div class='weight-row'><span class='weight-label'>" + w + " g</span><button type='button' class='weight-btn' data-weight='" + w + "' data-delta='-1' aria-label='减少 " + w + " g 砝码'>−</button><span class='weight-count'>" + weigh.weights[w] + "</span><button type='button' class='weight-btn' data-weight='" + w + "' data-delta='1' aria-label='增加 " + w + " g 砝码'>＋</button></div>").join('');
        weighArea.innerHTML = "<div class='weight-rows'>" + rows + "</div><div class='control' style='margin-top:8px'><div class='control-head'><span>游码（0～5 g）</span><output id='exp6-rider-out'>" + weigh.rider.toFixed(1) + " g</output></div><input type='range' id='exp6-rider' min='0' max='5' step='0.5' value='" + weigh.rider + "'></div>";
      }
      function refreshBalance() {
        const sample = samples[sampleKey];
        const target = targetMass();
        const total = weightTotal();
        const interactive = step === 0;
        let balanceValue = null;
        if (interactive) {
          balanceValue = total > 0 ? total : null;
        } else {
          balanceValue = currentValues().balance;
        }
        const tilt = interactive ? clamp((total - target) * 0.8, -8, 8) : 0;
        renderBalance(sample, interactive ? total > 0 : true, tilt);
        balanceReadEl.innerHTML = balanceValue === null ? '—' : balanceValue.toFixed(1) + ' <small>g</small>';
        if (interactive) {
          const diff = total - target;
          if (Math.abs(diff) < 0.25) weighNote.textContent = '天平平衡了！质量就是 ' + target.toFixed(1) + ' g。点“下一步”继续。';
          else if (diff < 0) weighNote.textContent = '左边（物体）重，还差 ' + Math.abs(diff).toFixed(1) + ' g。加砝码或向右移动游码。';
          else weighNote.textContent = '右边（砝码）重，多了 ' + diff.toFixed(1) + ' g。减砝码或向左移动游码。';
        } else {
          weighNote.textContent = '这一步的质量已经测出，继续按下面的步骤做。';
        }
        const balanced = interactive && Math.abs(total - target) < 0.25;
        nextBtn.disabled = step >= 4 || (interactive && !balanced);
        nextBtn.textContent = step >= 4 ? '已完成' : (interactive && !balanced ? '先让天平平衡' : nextLabel(sample));
      }
      function stepTitles(sample) {
        return sample.type === 'solid'
          ? ['测质量：用天平测出' + sample.name + '质量 m', '测 V1：量筒中倒入适量水，读出体积 V1', '测 V2：用细线系住' + sample.name + '浸没水中，读出总体积 V2', '算密度：V = V2 − V1，ρ = m/V']
          : ['测 m1：测出烧杯和盐水的总质量 m1', '测 V：将部分盐水倒入量筒，读出体积 V', '测 m2：测出烧杯和剩余盐水的质量 m2', '算密度：m = m1 − m2，ρ = m/V'];
      }
      function stepDetail(sample, i) {
        if (sample.type === 'solid') {
          if (i === 0) return 'm = ' + sample.mass.toFixed(1) + ' g';
          if (i === 1) return 'V1 = ' + sample.v1 + ' mL';
          if (i === 2) return 'V2 = ' + sample.v2 + ' mL';
          return 'V = ' + (sample.v2 - sample.v1) + ' cm³，ρ = ' + sample.density.toFixed(1) + ' g/cm³';
        }
        if (i === 0) return 'm1 = ' + sample.m1.toFixed(1) + ' g';
        if (i === 1) return 'V = ' + sample.v + ' mL';
        if (i === 2) return 'm2 = ' + sample.m2.toFixed(1) + ' g';
        return 'm = ' + (sample.m1 - sample.m2).toFixed(1) + ' g，ρ = ' + sample.density.toFixed(1) + ' g/cm³';
      }
      function nextLabel(sample) {
        if (step >= 4) return '已完成';
        if (step === 0) return sample.type === 'solid' ? '下一步：测质量' : '下一步：测总质量 m1';
        if (step === 1) return sample.type === 'solid' ? '下一步：测 V1' : '下一步：倒入量筒测 V';
        if (step === 2) return sample.type === 'solid' ? '下一步：测 V2' : '下一步：测剩余质量 m2';
        return '下一步：算密度';
      }
      function render() {
        const sample = samples[sampleKey];
        sampleLabel.textContent = sample.name;
        const v = currentValues();
        renderCylinder(sample, v.volume, v.withObject);
        cylReadEl.innerHTML = v.volume === null ? '—' : v.volume + ' <small>mL</small>';
        renderWeighArea();
        refreshBalance();
        const titles = stepTitles(sample);
        let html = '';
        titles.forEach((title, i) => {
          const cls = i < step ? 'done' : i === step ? 'current' : '';
          const detail = i < step ? '<span class="note" style="margin-left:6px">' + stepDetail(sample, i) + '</span>' : '';
          html += "<div class='task " + cls + "'><span class='task-check'></span><span>" + title + detail + "</span></div>";
        });
        stepsEl.innerHTML = html;
        if (step >= 4) {
          resultEl.innerHTML = "<strong>测量结果：</strong>" + (sample.type === 'solid' ? sample.name + '质量 m = ' + sample.mass.toFixed(1) + ' g，体积 V = ' + (sample.v2 - sample.v1) + ' cm³，密度 ρ = ' + sample.density.toFixed(1) + ' g/cm³。' : '盐水质量 m = ' + (sample.m1 - sample.m2).toFixed(1) + ' g，体积 V = ' + sample.v + ' mL = ' + sample.v + ' cm³，密度 ρ = ' + sample.density.toFixed(1) + ' g/cm³。');
        } else {
          resultEl.innerHTML = '';
        }
        if (step >= 4) {
          taskEl.classList.add('done');
          if (!completed) {
            completed = true;
            ctx.completeExperiment();
            ctx.toast('实验完成：密度测出来了！');
          }
        }
      }
      function next() {
        if (step >= 4) return;
        if (step === 0 && Math.abs(weightTotal() - targetMass()) >= 0.25) { ctx.toast('先把砝码和游码调好，让天平平衡'); return; }
        step += 1;
        render();
      }
      function reset() { step = 0; resetWeigh(); render(); }
      nextBtn.addEventListener('click', next);
      resetBtn.addEventListener('click', reset);
      sampleSelect.addEventListener('change', () => { sampleKey = sampleSelect.value; step = 0; resetWeigh(); render(); });
      weighArea.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-weight]');
        if (!btn) return;
        const w = parseInt(btn.getAttribute('data-weight'), 10);
        const delta = parseInt(btn.getAttribute('data-delta'), 10);
        weigh.weights[w] = clamp(weigh.weights[w] + delta, 0, 5);
        renderWeighArea();
        refreshBalance();
      });
      weighArea.addEventListener('input', (e) => {
        if (e.target.id !== 'exp6-rider') return;
        weigh.rider = parseFloat(e.target.value);
        const out = $('#exp6-rider-out', container);
        if (out) out.textContent = weigh.rider.toFixed(1) + ' g';
        refreshBalance();
      });
      if (completed) taskEl.classList.add('done');
      render();
      return function cleanup() {};
    }
  };

})();
