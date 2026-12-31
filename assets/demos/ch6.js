(function () {
  var DEMOS = window.PHYSICS_DEMOS;
  var H = window.DEMO_HELPERS;
  DEMOS.mass = function (container, ctx) {
    container.innerHTML = `
      <div class='demo-wrap'>
        <svg id='mass-svg' viewBox='0 0 640 330' role='img' aria-label='托盘天平称质量'></svg>
        <div class='demo-controls'>
          <div class='control' style='flex:1 1 260px'>
            <div class='control-head'><span>砝码</span><output id='mass-total-out'>0 g</output></div>
            <div class='weight-rows' id='mass-weights'></div>
          </div>
          <div class='control' style='flex:1 1 220px'>
            <div class='control-head'><span>游码（0～5 g）</span><output id='mass-rider-out'>0.0 g</output></div>
            <input type='range' id='mass-rider' min='0' max='5' step='0.5' value='0'>
            <div class='btn-row' style='margin-top:10px'>
              <button class='btn btn-soft btn-sm' data-prop='shape'>形状：方块</button>
              <button class='btn btn-soft btn-sm' data-prop='state'>状态：冰</button>
              <button class='btn btn-soft btn-sm' data-prop='place'>位置：地球</button>
            </div>
          </div>
        </div>
        <div class='readout'>
          <div class='readout-item'><div class='readout-label'>质量 m</div><div class='readout-value' id='mass-read'>—</div></div>
          <div class='readout-item'><div class='readout-label'>天平状态</div><div class='readout-value' id='mass-status' style='font-size:14px'>还没平衡</div></div>
        </div>
        <div class='demo-note' id='mass-note'>拖一拖砝码、移动游码，让天平平衡；再切换形状、状态和位置，看看质量变不变。</div>
      </div>`;
    var svg = H.$('#mass-svg', container);
    var weightsEl = H.$('#mass-weights', container);
    var totalOut = H.$('#mass-total-out', container);
    var riderOut = H.$('#mass-rider-out', container);
    var riderInput = H.$('#mass-rider', container);
    var readEl = H.$('#mass-read', container);
    var statusEl = H.$('#mass-status', container);
    var noteEl = H.$('#mass-note', container);
    var TARGET = 200;
    var weights = { 100: 0, 50: 0, 20: 0, 10: 0, 5: 0 };
    var rider = 0;
    var shape = 'cube';
    var state = 'solid';
    var place = 'earth';
    var currentTilt = 0;
    var targetTilt = 0;
    var raf = 0;
    var animating = false;
    function totalMass() {
      var sum = rider;
      [100, 50, 20, 10, 5].forEach(function (w) { sum += weights[w] * w; });
      return sum;
    }
    function renderWeights() {
      var rows = [100, 50, 20, 10, 5].map(function (w) {
        return "<div class='weight-row'><span class='weight-label'>" + w + " g</span><button type='button' class='weight-btn' data-w='" + w + "' data-d='-1'>−</button><span class='weight-count'>" + weights[w] + "</span><button type='button' class='weight-btn' data-w='" + w + "' data-d='1'>＋</button></div>";
      }).join('');
      weightsEl.innerHTML = rows;
    }
    function objectSVG() {
      if (state === 'liquid') {
        return "<path d='M 124 178 Q 160 162 196 178 Q 196 194 160 194 Q 124 194 124 178 Z' fill='#7dd3fc' opacity='.85'/>" +
          "<path d='M 128 172 L 132 196 L 188 196 L 192 172' fill='none' stroke='#38bdf8' stroke-width='2' opacity='.7'/>" +
          "<text x='160' y='144' text-anchor='middle' font-size='11' fill='#0369a1'>水</text>";
      }
      if (shape === 'ball') {
        return "<circle cx='160' cy='154' r='28' fill='#bae6fd' stroke='#38bdf8' stroke-width='2'/>" +
          "<path d='M 144 142 Q 152 134 162 134' fill='none' stroke='#e0f2fe' stroke-width='4' stroke-linecap='round'/>" +
          "<text x='160' y='116' text-anchor='middle' font-size='11' fill='#0369a1'>冰</text>";
      }
      return "<rect x='132' y='128' width='56' height='48' rx='8' fill='#bae6fd' stroke='#38bdf8' stroke-width='2'/>" +
        "<path d='M 140 140 L 180 140' stroke='#e0f2fe' stroke-width='4' stroke-linecap='round'/>" +
        "<text x='160' y='116' text-anchor='middle' font-size='11' fill='#0369a1'>冰</text>";
    }
    function draw() {
      var total = totalMass();
      var s = "<rect width='640' height='330' rx='16' fill='#fbfdff'/>";
      if (place === 'moon') {
        s += "<rect width='640' height='330' rx='16' fill='#eef4ff'/>";
        s += "<circle cx='62' cy='58' r='26' fill='#e2e8f0'/><circle cx='74' cy='50' r='22' fill='#eef4ff'/>";
        s += H.svgText(62, 102, '月球', { anchor: 'middle', size: 11, fill: '#64748b' });
      }
      s += "<rect x='236' y='276' width='168' height='18' rx='9' fill='#cbd5e1'/>";
      s += "<rect x='314' y='120' width='12' height='158' rx='4' fill='#94a3b8'/>";
      s += "<g transform='rotate(" + currentTilt.toFixed(2) + " 320 120)'>";
      s += "<line x1='160' y1='120' x2='480' y2='120' stroke='#64748b' stroke-width='8' stroke-linecap='round'/>";
      s += "<circle cx='320' cy='120' r='8' fill='#475569'/>";
      s += "<line x1='320' y1='120' x2='320' y2='68' stroke='#94a3b8' stroke-width='2'/>";
      s += "<polygon points='320,62 310,78 330,78' fill='#64748b'/>";
      s += "<line x1='160' y1='120' x2='160' y2='176' stroke='#94a3b8' stroke-width='2'/>";
      s += "<line x1='480' y1='120' x2='480' y2='176' stroke='#94a3b8' stroke-width='2'/>";
      s += "<ellipse cx='160' cy='184' rx='56' ry='10' fill='#e2e8f0' stroke='#94a3b8'/>";
      s += "<ellipse cx='480' cy='184' rx='56' ry='10' fill='#e2e8f0' stroke='#94a3b8'/>";
      s += objectSVG();
      if (total > 0) {
        s += "<rect x='458' y='132' width='40' height='18' rx='4' fill='#f59e0b' stroke='#d97706'/>";
        s += "<rect x='466' y='112' width='28' height='16' rx='4' fill='#fbbf24' stroke='#d97706'/>";
        s += "<rect x='472' y='94' width='20' height='14' rx='4' fill='#fcd34d' stroke='#d97706'/>";
        s += H.svgText(480, 84, '砝码', { anchor: 'middle', size: 10, fill: '#b45309' });
      }
      s += '</g>';
      s += H.svgText(160, 312, '物体', { anchor: 'middle', size: 12, fill: '#64748b', weight: 700 });
      s += H.svgText(480, 312, '砝码 + 游码', { anchor: 'middle', size: 12, fill: '#64748b', weight: 700 });
      s += H.svgText(320, 36, '托盘天平', { anchor: 'middle', size: 13, fill: '#0f172a', weight: 700 });
      svg.innerHTML = s;
    }
    function update() {
      var total = totalMass();
      targetTilt = H.clamp((total - TARGET) / TARGET * 10, -8, 8);
      totalOut.textContent = total.toFixed(1).replace('.0', '') + ' g';
      riderOut.textContent = rider.toFixed(1) + ' g';
      readEl.textContent = total === TARGET ? TARGET + ' g' : '—';
      statusEl.textContent = total === TARGET ? '平衡了！' : '还没平衡';
      if (total === TARGET) {
        noteEl.textContent = '平衡了！物体质量是 200 g。现在切换形状、状态、位置，天平仍然平衡——质量不变。';
      } else if (total < TARGET) {
        noteEl.textContent = '左边（物体）重，还差 ' + (TARGET - total).toFixed(1) + ' g。加砝码或向右移动游码。';
      } else {
        noteEl.textContent = '右边（砝码）重，多了 ' + (total - TARGET).toFixed(1) + ' g。减砝码或向左移动游码。';
      }
      var shapeBtn = H.$("[data-prop='shape']", container);
      var stateBtn = H.$("[data-prop='state']", container);
      var placeBtn = H.$("[data-prop='place']", container);
      if (shapeBtn) shapeBtn.textContent = '形状：' + (shape === 'cube' ? '方块' : '球');
      if (stateBtn) stateBtn.textContent = '状态：' + (state === 'solid' ? '冰' : '水');
      if (placeBtn) placeBtn.textContent = '位置：' + (place === 'earth' ? '地球' : '月球');
      if (!animating) { animating = true; raf = requestAnimationFrame(animate); }
    }
    function animate() {
      currentTilt += (targetTilt - currentTilt) * 0.18;
      if (Math.abs(targetTilt - currentTilt) < 0.05) { currentTilt = targetTilt; animating = false; draw(); return; }
      draw();
      raf = requestAnimationFrame(animate);
    }
    renderWeights();
    draw();
    container.addEventListener('click', function (e) {
      var wb = e.target.closest('[data-w]');
      if (wb) {
        var w = parseInt(wb.getAttribute('data-w'), 10);
        var d = parseInt(wb.getAttribute('data-d'), 10);
        weights[w] = H.clamp(weights[w] + d, 0, 5);
        renderWeights();
        update();
        return;
      }
      var pb = e.target.closest('[data-prop]');
      if (!pb) return;
      var prop = pb.getAttribute('data-prop');
      if (prop === 'shape') shape = shape === 'cube' ? 'ball' : 'cube';
      else if (prop === 'state') state = state === 'solid' ? 'liquid' : 'solid';
      else if (prop === 'place') place = place === 'earth' ? 'moon' : 'earth';
      draw();
      update();
    });
    riderInput.addEventListener('input', function () {
      rider = parseFloat(riderInput.value);
      update();
    });
    update();
    return function cleanup() { if (raf) cancelAnimationFrame(raf); animating = false; };
  };
})();

(function () {
  var DEMOS = window.PHYSICS_DEMOS;
  var H = window.DEMO_HELPERS;
  DEMOS.density = function (container, ctx) {
    container.innerHTML = `
      <div class='demo-wrap'>
        <canvas id='density-canvas' class='demo-canvas' aria-label='密度与粒子疏密'></canvas>
        <div class='demo-controls'>
          <div class='btn-row' id='density-presets'>
            <button class='btn btn-soft btn-sm' data-mat='wood'>木块</button>
            <button class='btn btn-soft btn-sm' data-mat='aluminum'>铝块</button>
            <button class='btn btn-soft btn-sm' data-mat='iron'>铁块</button>
          </div>
          ${H.range('density-mass', '质量 m', 1, 200, 1, 5, ' g')}
          ${H.range('density-volume', '体积 V', 1, 30, 1, 10, ' cm³')}
        </div>
        <div class='readout'>
          <div class='readout-item'><div class='readout-label'>质量 m</div><div class='readout-value' id='density-m-read'>5 <small>g</small></div></div>
          <div class='readout-item'><div class='readout-label'>体积 V</div><div class='readout-value' id='density-v-read'>10 <small>cm³</small></div></div>
          <div class='readout-item'><div class='readout-label'>密度 ρ = m/V</div><div class='readout-value' id='density-rho-read'>0.50 <small>g/cm³</small></div></div>
          <div class='readout-item'><div class='readout-label'>材料</div><div class='readout-value' id='density-mat-read' style='font-size:15px'>木块</div></div>
        </div>
        <div class='demo-note' id='density-note'>同体积下，粒子越密，质量越大，密度越大。</div>
      </div>`;
    var canvas = H.$('#density-canvas', container);
    var massInput = H.$('#density-mass', container);
    var volumeInput = H.$('#density-volume', container);
    var massOut = H.$('#density-mass-out', container);
    var volumeOut = H.$('#density-volume-out', container);
    var mRead = H.$('#density-m-read', container);
    var vRead = H.$('#density-v-read', container);
    var rhoRead = H.$('#density-rho-read', container);
    var matRead = H.$('#density-mat-read', container);
    var noteEl = H.$('#density-note', container);
    var presets = {
      wood: { m: 5, v: 10, name: '木块', color: '#b45309', label: '木块（0.5 g/cm³）' },
      aluminum: { m: 27, v: 10, name: '铝块', color: '#64748b', label: '铝块（2.7 g/cm³）' },
      iron: { m: 79, v: 10, name: '铁块', color: '#334155', label: '铁块（7.9 g/cm³）' }
    };
    var mass = 5, volume = 10, material = 'wood';
    var phase = 0;
    var particles = [];
    var particleKey = '';
    var raf = 0;
    var canvasObj = null;
    function makeParticles(count, side) {
      var seed = count * 7919 + volume * 104729 + 12345;
      function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
      var arr = [];
      for (var i = 0; i < count; i++) {
        arr.push({ x: 10 + rnd() * (side - 20), y: 10 + rnd() * (side - 20), ph: rnd() * 6.28, r: 2 + rnd() * 2 });
      }
      return arr;
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#fbfdff';
      g.fillRect(0, 0, w, h);
      var density = mass / volume;
      var side = 70 + Math.sqrt(volume) * 28;
      var depth = 18;
      var x0 = (w - side - depth) / 2;
      var y0 = (h - side - depth) / 2;
      var color = material === 'wood' ? '#b45309' : material === 'aluminum' ? '#64748b' : material === 'iron' ? '#334155' : '#2563eb';
      // 3D 立方体
      g.fillStyle = 'rgba(148,163,184,0.18)';
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0 + depth, y0 - depth);
      g.lineTo(x0 + side + depth, y0 - depth);
      g.lineTo(x0 + side, y0);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(148,163,184,0.12)';
      g.beginPath();
      g.moveTo(x0 + side, y0);
      g.lineTo(x0 + side + depth, y0 - depth);
      g.lineTo(x0 + side + depth, y0 + side - depth);
      g.lineTo(x0 + side, y0 + side);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffffff';
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 2;
      g.beginPath();
      g.rect(x0, y0, side, side);
      g.fill();
      g.stroke();
      var count = H.clamp(Math.round(density * 7), 1, 120);
      var key = count + '|' + volume;
      if (key !== particleKey) { particles = makeParticles(count, side); particleKey = key; }
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var px = x0 + p.x + Math.sin(phase + p.ph) * 2;
        var py = y0 + p.y + Math.cos(phase * 0.8 + p.ph) * 2;
        g.beginPath();
        g.arc(px, py, p.r, 0, Math.PI * 2);
        g.fillStyle = color;
        g.globalAlpha = 0.72;
        g.fill();
        g.globalAlpha = 1;
      }
      g.fillStyle = '#0f172a';
      g.font = '700 15px Segoe UI, Microsoft YaHei, sans-serif';
      g.fillText('ρ = m / V', 18, 28);
      g.fillStyle = '#64748b';
      g.font = '12px Segoe UI, Microsoft YaHei, sans-serif';
      g.fillText('同体积下，粒子越密，质量越大', 18, 48);
      g.textAlign = 'right';
      g.fillStyle = '#475569';
      g.font = '600 13px Segoe UI, Microsoft YaHei, sans-serif';
      g.fillText('m = ' + mass + ' g   V = ' + volume + ' cm³', w - 18, 28);
      g.fillText('ρ = ' + density.toFixed(2) + ' g/cm³', w - 18, 48);
      g.textAlign = 'left';
    }
    function update() {
      massOut.textContent = mass + ' g';
      volumeOut.textContent = volume + ' cm³';
      mRead.innerHTML = mass + ' <small>g</small>';
      vRead.innerHTML = volume + ' <small>cm³</small>';
      var density = mass / volume;
      rhoRead.innerHTML = density.toFixed(2) + ' <small>g/cm³</small>';
      var name = material === 'custom' ? '自定义' : presets[material].name;
      matRead.textContent = name;
      if (material === 'custom') noteEl.textContent = 'ρ = m/V = ' + mass + ' ÷ ' + volume + ' = ' + density.toFixed(2) + ' g/cm³。同体积下，粒子越密，质量越大，密度越大。';
      else noteEl.textContent = presets[material].label + '：同种物质密度相同，与它的质量、体积无关；切掉一半，质量和体积都减半，ρ 不变。';
      H.$$('#density-presets [data-mat]', container).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mat') === material); });
    }
    function loop() { phase += 0.035; if (canvasObj) canvasObj.redraw(); raf = requestAnimationFrame(loop); }
    function setPreset(key) {
      material = key;
      mass = presets[key].m; volume = presets[key].v;
      massInput.value = String(mass); volumeInput.value = String(volume);
      update();
    }
    canvasObj = H.fitCanvas(canvas, draw, 300);
    raf = requestAnimationFrame(loop);
    H.$('#density-presets', container).addEventListener('click', function (e) {
      var b = e.target.closest('[data-mat]');
      if (b) setPreset(b.getAttribute('data-mat'));
    });
    massInput.addEventListener('input', function () { mass = parseInt(massInput.value, 10); material = 'custom'; update(); });
    volumeInput.addEventListener('input', function () { volume = parseInt(volumeInput.value, 10); material = 'custom'; update(); });
    setPreset('wood');
    return function cleanup() { if (raf) cancelAnimationFrame(raf); if (canvasObj) canvasObj.destroy(); };
  };
})();

(function () {
  var DEMOS = window.PHYSICS_DEMOS;
  var H = window.DEMO_HELPERS;
  DEMOS.densityMeasure = function (container, ctx) {
    container.innerHTML = `
      <div class='demo-wrap'>
        <div style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px'>
          <div class='panel-block' style='padding:8px'><h3 style='text-align:center;margin-bottom:2px'>天平</h3><svg id='dm-balance' viewBox='0 0 300 240' role='img' aria-label='天平测质量'></svg></div>
          <div class='panel-block' style='padding:8px'><h3 style='text-align:center;margin-bottom:2px'>量筒</h3><svg id='dm-cylinder' viewBox='0 0 220 240' role='img' aria-label='量筒测体积'></svg></div>
        </div>
        <div class='demo-controls'>
          <div class='btn-row' id='dm-samples'>
            <button class='btn btn-soft btn-sm' data-sample='solid'>固体（小石块）</button>
            <button class='btn btn-soft btn-sm' data-sample='liquid'>液体（盐水）</button>
          </div>
          <div class='btn-row'>
            <button class='btn btn-primary btn-sm' id='dm-next'>下一步</button>
            <button class='btn btn-soft btn-sm' id='dm-reset'>重置</button>
          </div>
        </div>
        <div class='readout'>
          <div class='readout-item'><div class='readout-label' id='dm-mass-label'>质量 m</div><div class='readout-value' id='dm-mass-read'>—</div></div>
          <div class='readout-item'><div class='readout-label' id='dm-volume-label'>体积 V</div><div class='readout-value' id='dm-volume-read'>—</div></div>
          <div class='readout-item'><div class='readout-label'>密度 ρ</div><div class='readout-value' id='dm-density-read'>—</div></div>
          <div class='readout-item'><div class='readout-label'>当前步骤</div><div class='readout-value' id='dm-step-read' style='font-size:14px'>第 1 / 4 步</div></div>
        </div>
        <div class='demo-note' id='dm-note'>点“下一步”，跟着天平称质量、量筒读体积，最后算出密度。</div>
      </div>`;
    var balanceSvg = H.$('#dm-balance', container);
    var cylinderSvg = H.$('#dm-cylinder', container);
    var nextBtn = H.$('#dm-next', container);
    var resetBtn = H.$('#dm-reset', container);
    var massLabel = H.$('#dm-mass-label', container);
    var volumeLabel = H.$('#dm-volume-label', container);
    var massRead = H.$('#dm-mass-read', container);
    var volumeRead = H.$('#dm-volume-read', container);
    var densityRead = H.$('#dm-density-read', container);
    var stepRead = H.$('#dm-step-read', container);
    var noteEl = H.$('#dm-note', container);
    var samplesEl = H.$('#dm-samples', container);
    var samples = {
      solid: { type: 'solid', name: '小石块', mass: 54, v1: 40, v2: 60, density: 2.7 },
      liquid: { type: 'liquid', name: '盐水', m1: 154, m2: 99, v: 50, density: 1.1 }
    };
    var sampleKey = 'solid';
    var step = 0;
    function balanceSVG(sample, step) {
      var s = "<rect width='300' height='240' fill='#fbfdff'/>";
      s += "<rect x='80' y='220' width='140' height='14' rx='7' fill='#cbd5e1'/>";
      s += "<rect x='144' y='82' width='12' height='138' rx='4' fill='#94a3b8'/>";
      s += "<line x1='50' y1='86' x2='250' y2='86' stroke='#64748b' stroke-width='7' stroke-linecap='round'/>";
      s += "<circle cx='150' cy='86' r='7' fill='#475569'/>";
      s += "<line x1='150' y1='86' x2='150' y2='52' stroke='#94a3b8' stroke-width='2'/>";
      s += "<polygon points='150,46 141,62 159,62' fill='#64748b'/>";
      s += "<line x1='50' y1='86' x2='50' y2='130' stroke='#94a3b8' stroke-width='2'/>";
      s += "<line x1='250' y1='86' x2='250' y2='130' stroke='#94a3b8' stroke-width='2'/>";
      s += "<ellipse cx='50' cy='134' rx='38' ry='7' fill='#e2e8f0' stroke='#94a3b8'/>";
      s += "<ellipse cx='250' cy='134' rx='38' ry='7' fill='#e2e8f0' stroke='#94a3b8'/>";
      if (sample.type === 'solid') {
        s += "<polygon points='34,126 42,108 62,104 74,120 64,132 42,132' fill='#94a3b8' stroke='#64748b'/>";
      } else {
        s += "<rect x='28' y='96' width='44' height='36' rx='5' fill='#e0f2fe' stroke='#38bdf8' stroke-width='2'/>";
        s += "<rect x='32' y='108' width='36' height='20' rx='3' fill='#7dd3fc' opacity='.8'/>";
      }
      s += "<rect x='230' y='110' width='30' height='16' rx='4' fill='#f59e0b' stroke='#d97706'/>";
      s += "<rect x='236' y='94' width='22' height='14' rx='4' fill='#fbbf24' stroke='#d97706'/>";
      s += "<rect x='242' y='80' width='16' height='12' rx='4' fill='#fcd34d' stroke='#d97706'/>";
      s += H.svgText(50, 162, '物体', { anchor: 'middle', size: 11, fill: '#64748b' });
      s += H.svgText(250, 162, '砝码', { anchor: 'middle', size: 11, fill: '#64748b' });
      s += H.svgText(150, 230, '托盘天平', { anchor: 'middle', size: 11, fill: '#64748b' });
      return s;
    }
    function cylinderSVG(sample, step) {
      var volume = 0;
      var withObject = false;
      if (sample.type === 'solid') {
        if (step >= 1) volume = sample.v1;
        if (step >= 2) { volume = sample.v2; withObject = true; }
      } else {
        if (step >= 1) volume = sample.v;
      }
      var s = "<rect width='220' height='240' fill='#fbfdff'/>";
      s += "<rect x='60' y='38' width='100' height='184' rx='10' fill='#f8fafc' stroke='#94a3b8' stroke-width='3'/>";
      var maxH = 160;
      var h = volume / 100 * maxH;
      if (h > 0) {
        s += "<g class='dm-liquid-group'><rect x='63' y='" + (220 - h) + "' width='94' height='" + h + "' rx='6' fill='#7dd3fc' opacity='.68'/>";
        s += "<ellipse cx='110' cy='" + (220 - h) + "' rx='47' ry='5' fill='#bae6fd' opacity='.9'/></g>";
      }
      for (var v = 0; v <= 100; v += 10) {
        var y = 220 - v / 100 * maxH;
        var long = v % 20 === 0;
        s += "<line x1='60' y1='" + y + "' x2='" + (long ? 78 : 70) + "' y2='" + y + "' stroke='#64748b' stroke-width='1.5'/>";
        if (long) s += H.svgText(38, y + 4, String(v), { anchor: 'end', size: 10, fill: '#64748b' });
      }
      if (withObject) s += "<polygon points='88,218 98,200 120,198 132,214 124,222 96,222' fill='#94a3b8' stroke='#64748b'/>";
      s += H.svgText(110, 24, '量筒（mL）', { anchor: 'middle', size: 11, fill: '#64748b' });
      return s;
    }
    function update() {
      var sample = samples[sampleKey];
      var titles = sample.type === 'solid'
        ? ['测质量：用天平测出小石块的质量 m', '测 V1：量筒中倒入适量水，读 V1', '测 V2：石块浸没水中，读 V2', '算密度：V = V2 − V1，ρ = m/V']
        : ['测 m1：测出烧杯和盐水的总质量 m1', '测 V：将部分盐水倒入量筒，读 V', '测 m2：测出烧杯和剩余盐水的质量 m2', '算密度：m = m1 − m2，ρ = m/V'];
      balanceSvg.innerHTML = balanceSVG(sample, step);
      cylinderSvg.innerHTML = cylinderSVG(sample, step);
      massLabel.textContent = sample.type === 'solid' ? '质量 m' : (step >= 2 ? '质量 m2' : '质量 m1');
      volumeLabel.textContent = sample.type === 'solid' ? '体积 V' : '体积 V';
      if (sample.type === 'solid') {
        massRead.innerHTML = '54.0 <small>g</small>';
        if (step === 0) volumeRead.innerHTML = '—';
        else if (step === 1) volumeRead.innerHTML = '40 <small>mL</small>';
        else if (step === 2) volumeRead.innerHTML = '60 <small>mL</small>';
        else volumeRead.innerHTML = '20 <small>cm³</small>';
        densityRead.innerHTML = step >= 3 ? '2.7 <small>g/cm³</small>' : '—';
        if (step === 0) noteEl.textContent = '第 1 步：用天平测出小石块的质量 m = 54.0 g。' + ' 左盘放物体，右盘放砝码。';
        else if (step === 1) noteEl.textContent = '第 2 步：量筒中倒入适量水，平视凹液面最低处，读出 V1 = 40 mL。';
        else if (step === 2) noteEl.textContent = '第 3 步：用细线系住石块，浸没水中，读出 V2 = 60 mL。';
        else noteEl.textContent = '第 4 步：V = V2 − V1 = 60 − 40 = 20 cm³；ρ = m/V = 54.0 ÷ 20 = 2.7 g/cm³。';
      } else {
        if (step === 0) { massRead.innerHTML = '154.0 <small>g</small>'; volumeRead.innerHTML = '—'; densityRead.innerHTML = '—'; noteEl.textContent = '第 1 步：测出烧杯和盐水的总质量 m1 = 154.0 g。'; }
        else if (step === 1) { massRead.innerHTML = '154.0 <small>g</small>'; volumeRead.innerHTML = '50 <small>mL</small>'; densityRead.innerHTML = '—'; noteEl.textContent = '第 2 步：将部分盐水倒入量筒，读出体积 V = 50 mL。'; }
        else if (step === 2) { massRead.innerHTML = '99.0 <small>g</small>'; volumeRead.innerHTML = '50 <small>mL</small>'; densityRead.innerHTML = '—'; noteEl.textContent = '第 3 步：测出烧杯和剩余盐水的质量 m2 = 99.0 g。'; }
        else { massRead.innerHTML = '55.0 <small>g</small>'; volumeRead.innerHTML = '50 <small>cm³</small>'; densityRead.innerHTML = '1.1 <small>g/cm³</small>'; noteEl.textContent = '第 4 步：m = m1 − m2 = 154.0 − 99.0 = 55.0 g；ρ = m/V = 55.0 ÷ 50 = 1.1 g/cm³。'; }
      }
      stepRead.textContent = '第 ' + (step + 1) + ' / 4 步';
      nextBtn.textContent = step >= 3 ? '重新开始' : '下一步';
      H.$$('#dm-samples [data-sample]', container).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-sample') === sampleKey); });
    }
    samplesEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sample]');
      if (!b) return;
      sampleKey = b.getAttribute('data-sample'); step = 0; update();
    });
    nextBtn.addEventListener('click', function () { if (step >= 3) step = 0; else step += 1; update(); });
    resetBtn.addEventListener('click', function () { step = 0; update(); });
    update();
    return function cleanup() {};
  };
})();

(function () {
  var DEMOS = window.PHYSICS_DEMOS;
  var H = window.DEMO_HELPERS;
  DEMOS.densityUse = function (container, ctx) {
    container.innerHTML = `
      <div class='demo-wrap'>
        <div class='btn-row' id='du-modes'>
          <button class='btn btn-soft btn-sm' data-mode='identify'>鉴别物质</button>
          <button class='btn btn-soft btn-sm' data-mode='hollow'>判断空心球</button>
          <button class='btn btn-soft btn-sm' data-mode='bottle'>瓶子的容积</button>
        </div>
        <svg id='du-svg' viewBox='0 0 640 320' role='img' aria-label='密度的应用'></svg>
        <div class='demo-controls'>
          <div class='control'><div class='control-head'><span id='du-mass-label'>质量 m</span><output id='du-mass-out'>79 g</output></div><input type='range' id='du-mass' min='1' max='200' step='1' value='79'></div>
          <div class='control'><div class='control-head'><span id='du-volume-label'>体积 V</span><output id='du-volume-out'>10 cm³</output></div><input type='range' id='du-volume' min='1' max='50' step='1' value='10'></div>
        </div>
        <div class='readout'>
          <div class='readout-item'><div class='readout-label' id='du-density-label'>密度 ρ</div><div class='readout-value' id='du-density'>7.90 <small>g/cm³</small></div></div>
          <div class='readout-item'><div class='readout-label' id='du-extra-label'>最接近</div><div class='readout-value' id='du-extra' style='font-size:14px'>铁块</div></div>
          <div class='readout-item'><div class='readout-label' id='du-result-label'>判断</div><div class='readout-value' id='du-result' style='font-size:14px'>可能是铁块</div></div>
        </div>
        <div class='demo-note' id='du-note'>密度可以鉴别物质，但不是唯一证据。</div>
      </div>`;
    var svg = H.$('#du-svg', container);
    var modesEl = H.$('#du-modes', container);
    var massInput = H.$('#du-mass', container);
    var volumeInput = H.$('#du-volume', container);
    var massOut = H.$('#du-mass-out', container);
    var volumeOut = H.$('#du-volume-out', container);
    var massLabel = H.$('#du-mass-label', container);
    var volumeLabel = H.$('#du-volume-label', container);
    var densityLabel = H.$('#du-density-label', container);
    var densityEl = H.$('#du-density', container);
    var extraLabel = H.$('#du-extra-label', container);
    var extraEl = H.$('#du-extra', container);
    var resultLabel = H.$('#du-result-label', container);
    var resultEl = H.$('#du-result', container);
    var noteEl = H.$('#du-note', container);
    var materials = [
      { name: '木块', rho: 0.5, color: '#b45309' },
      { name: '水', rho: 1.0, color: '#38bdf8' },
      { name: '铝块', rho: 2.7, color: '#94a3b8' },
      { name: '铁块', rho: 7.9, color: '#334155' },
      { name: '铜块', rho: 8.9, color: '#c2410c' }
    ];
    var mode = 'identify';
    var mass = 79, volume = 10;
    function setRange(input, min, max, val) { input.min = String(min); input.max = String(max); input.value = String(val); }
    function closestMaterial(rho) {
      var best = materials[0], diff = Math.abs(rho - best.rho);
      materials.forEach(function (m) { var d = Math.abs(rho - m.rho); if (d < diff) { diff = d; best = m; } });
      return { mat: best, diff: diff };
    }
    function drawIdentify(rho, close) {
      var s = "<rect width='640' height='320' rx='16' fill='#fbfdff'/>";
      var mat = close ? closestMaterial(rho).mat : null;
      var color = mat ? mat.color : '#64748b';
      s += H.svgText(60, 42, '密度表', { size: 13, fill: '#0f172a', weight: 700 });
      materials.forEach(function (m, i) {
        var y = 68 + i * 38;
        if (mat && mat.name === m.name) s += "<rect x='40' y='" + (y - 22) + "' width='250' height='30' rx='9' fill='#eff6ff'/>";
        s += H.svgText(54, y, m.name, { size: 13, fill: mat && mat.name === m.name ? '#1d4ed8' : '#475569', weight: mat && mat.name === m.name ? 700 : 500 });
        s += H.svgText(272, y, m.rho.toFixed(1) + ' g/cm³', { anchor: 'end', size: 12, fill: mat && mat.name === m.name ? '#1d4ed8' : '#64748b', weight: mat && mat.name === m.name ? 700 : 500 });
      });
      s += "<g class='du-float'>";
      s += "<rect x='360' y='110' width='150' height='120' rx='14' fill='" + color + "' opacity='.88'/>";
      s += "<rect x='372' y='122' width='40' height='8' rx='4' fill='#ffffff' opacity='.35'/>";
      s += "<text x='435' y='176' text-anchor='middle' font-size='15' font-weight='700' fill='#ffffff'>ρ = " + rho.toFixed(2) + "</text>";
      s += "<text x='435' y='198' text-anchor='middle' font-size='11' fill='#ffffff' opacity='.85'>g/cm³</text>";
      s += '</g>';
      s += H.svgText(435, 270, mat ? '最接近：' + mat.name : '与常见材料都不太接近', { anchor: 'middle', size: 13, fill: mat ? '#1d4ed8' : '#64748b', weight: 700 });
      s += H.svgText(435, 296, '同体积比质量，同质量比体积', { anchor: 'middle', size: 11, fill: '#94a3b8' });
      svg.innerHTML = s;
    }
    function drawHollow(rho, status, vIron) {
      var s = "<rect width='640' height='320' rx='16' fill='#fbfdff'/>";
      var hollow = status === 'hollow';
      var bad = status === 'impossible';
      s += "<circle cx='230' cy='160' r='90' fill='#cbd5e1' stroke='" + (bad ? '#e11d48' : '#64748b') + "' stroke-width='4'/>";
      s += "<circle cx='230' cy='160' r='82' fill='#94a3b8' opacity='.55'/>";
      if (hollow) s += "<circle class='du-cavity' cx='230' cy='160' r='42' fill='#fbfdff' stroke='#64748b' stroke-width='2'/>";
      s += H.svgText(230, 276, hollow ? '铁球（切开看）' : (bad ? '密度比铁还大' : '铁球'), { anchor: 'middle', size: 13, fill: '#0f172a', weight: 700 });
      s += H.svgText(400, 96, '球的密度', { size: 12, fill: '#64748b' });
      s += H.svgText(400, 124, rho.toFixed(2) + ' g/cm³', { size: 22, fill: '#1d4ed8', weight: 700 });
      s += H.svgText(400, 168, '如果是实心铁，体积应为', { size: 12, fill: '#64748b' });
      s += H.svgText(400, 196, vIron.toFixed(1) + ' cm³', { size: 22, fill: '#0f172a', weight: 700 });
      s += H.svgText(400, 240, hollow ? '实际体积更大 → 里面有空洞' : (bad ? '实际体积更小 → 不是纯铁' : '实际体积接近 → 实心'), { size: 12, fill: '#475569' });
      svg.innerHTML = s;
    }
    function drawBottle(need, capacity, fits) {
      var s = "<rect width='640' height='320' rx='16' fill='#fbfdff'/>";
      s += H.svgText(250, 50, '需要体积 ' + need.toFixed(1) + ' mL', { anchor: 'middle', size: 13, fill: '#0f172a', weight: 700 });
      s += H.svgText(480, 50, '瓶子容积 ' + capacity + ' mL', { anchor: 'middle', size: 13, fill: '#0f172a', weight: 700 });
      s += "<rect x='300' y='70' width='40' height='40' rx='6' fill='#e2e8f0' stroke='#94a3b8' stroke-width='3'/>";
      s += "<rect x='260' y='110' width='120' height='170' rx='18' fill='#f8fafc' stroke='#94a3b8' stroke-width='3'/>";
      var fill = H.clamp(need / capacity, 0, 1);
      var h = fill * 150;
      if (h > 0) {
        s += "<g class='du-wave'><rect x='264' y='" + (270 - h) + "' width='112' height='" + h + "' rx='12' fill='#7dd3fc' opacity='.75'/></g>";
      }
      s += H.svgText(320, 306, fits ? '装得下' : '装不下，会溢出', { anchor: 'middle', size: 14, fill: fits ? '#15803d' : '#be123c', weight: 700 });
      if (!fits) {
        s += "<path d='M 250 220 Q 242 238 250 248 Q 258 238 250 220 Z' fill='#38bdf8'/>";
        s += "<path d='M 390 250 Q 382 268 390 278 Q 398 268 390 250 Z' fill='#38bdf8'/>";
      }
      svg.innerHTML = s;
    }
    function update() {
      var rho = mass / volume;
      var densityText = rho.toFixed(2);
      if (mode === 'identify') {
        var cm = closestMaterial(rho);
        var close = cm.diff <= 0.25;
        massLabel.textContent = '质量 m'; volumeLabel.textContent = '体积 V';
        massOut.textContent = mass + ' g'; volumeOut.textContent = volume + ' cm³';
        densityLabel.textContent = '密度 ρ'; extraLabel.textContent = '最接近'; resultLabel.textContent = '判断';
        densityEl.innerHTML = densityText + ' <small>g/cm³</small>';
        extraEl.textContent = close ? cm.mat.name + '（' + cm.mat.rho.toFixed(1) + ' g/cm³）' : '—';
        resultEl.textContent = close ? '可能是' + cm.mat.name : '与常见材料都不太接近';
        noteEl.textContent = '密度是物质的特性；但酒精和煤油密度相同，还要结合颜色、气味等信息一起判断。';
        drawIdentify(rho, close);
      } else if (mode === 'hollow') {
        var vIron = mass / 7.9;
        var status = volume > vIron + 0.5 ? 'hollow' : (volume < vIron - 0.5 ? 'impossible' : 'solid');
        massLabel.textContent = '质量 m'; volumeLabel.textContent = '球的体积 V';
        massOut.textContent = mass + ' g'; volumeOut.textContent = volume + ' cm³';
        densityLabel.textContent = '球的密度 ρ球'; extraLabel.textContent = '铁的实心体积'; resultLabel.textContent = '判断';
        densityEl.innerHTML = densityText + ' <small>g/cm³</small>';
        extraEl.textContent = vIron.toFixed(1) + ' cm³';
        resultEl.textContent = status === 'hollow' ? '空心' : (status === 'impossible' ? '不是纯铁' : '实心');
        noteEl.textContent = '判断空心：假设它是实心铁球，算出 V铁 = m/ρ铁，再和实际体积比较。实际体积更大，就有空洞。';
        drawHollow(rho, status, vIron);
      } else {
        var need = mass / 1.0;
        var fits = need <= volume + 0.01;
        massLabel.textContent = '水的质量 m'; volumeLabel.textContent = '瓶子容积 V';
        massOut.textContent = mass + ' g'; volumeOut.textContent = volume + ' mL';
        densityLabel.textContent = '水的密度'; extraLabel.textContent = '需要体积'; resultLabel.textContent = '判断';
        densityEl.innerHTML = '1.00 <small>g/cm³</small>';
        extraEl.textContent = need.toFixed(1) + ' mL';
        resultEl.textContent = fits ? '装得下' : '装不下';
        noteEl.textContent = '求容积：V = m/ρ。先算水需要多大体积，再和瓶子的容积比较；500 g 水正好需要 500 mL。';
        drawBottle(need, volume, fits);
      }
      H.$$('#du-modes [data-mode]', container).forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-mode') === mode); });
    }
    function setMode(next) {
      mode = next;
      if (mode === 'identify') { mass = 79; volume = 10; setRange(massInput, 1, 200, mass); setRange(volumeInput, 1, 50, volume); }
      else if (mode === 'hollow') { mass = 79; volume = 20; setRange(massInput, 1, 200, mass); setRange(volumeInput, 1, 50, volume); }
      else { mass = 500; volume = 500; setRange(massInput, 1, 500, mass); setRange(volumeInput, 50, 1000, volume); }
      update();
    }
    modesEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mode]');
      if (b) setMode(b.getAttribute('data-mode'));
    });
    massInput.addEventListener('input', function () { mass = parseInt(massInput.value, 10); update(); });
    volumeInput.addEventListener('input', function () { volume = parseInt(volumeInput.value, 10); update(); });
    setMode('identify');
    return function cleanup() {};
  };
})();
