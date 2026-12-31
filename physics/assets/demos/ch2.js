/* 小从同学的物理 · 第 2 章知识点动画（声音的产生与传播、声音的特性、声的利用、噪声的危害和控制、制作隔音房间模型） */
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
  function rng(seed) {
    var s = seed;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  /* ============================================================
     5. soundTravel：声音的产生与传播
     ============================================================ */
  DEMOS.soundTravel = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='soundTravel-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='鼓面振动、声波在空气和真空中传播的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control'>" +
            "<div class='control-head'><span>鼓面</span><output id='soundTravel-run-out'>正在振动</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='soundTravel-run'>停止敲击</button>" +
            "</div>" +
          "</div>" +
          "<div class='control'>" +
            "<div class='control-head'><span>鼓周围的介质</span><output id='soundTravel-med-out'>空气</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='soundTravel-air' aria-pressed='true'>空气</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='soundTravel-vacuum' aria-pressed='false'>真空</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>鼓面状态</div><div class='readout-value' id='soundTravel-state' style='font-size:15px'>正在振动</div></div>" +
          "<div class='readout-item'><div class='readout-label'>耳朵听到</div><div class='readout-value' id='soundTravel-hear' style='font-size:15px;color:#15803d'>听到了</div></div>" +
          "<div class='readout-item'><div class='readout-label'>空气中的声速</div><div class='readout-value' style='font-size:15px'>约 340 <small>m/s</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>水中的声速</div><div class='readout-value' style='font-size:15px'>约 1500 <small>m/s</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>钢铁中的声速</div><div class='readout-value' style='font-size:15px'>约 5200 <small>m/s</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>真空传声</div><div class='readout-value' style='font-size:15px'>不能</div></div>" +
        "</div>" +
        "<div class='demo-note' id='soundTravel-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#soundTravel-canvas', container);
    var runBtn = H.$('#soundTravel-run', container);
    var airBtn = H.$('#soundTravel-air', container);
    var vacBtn = H.$('#soundTravel-vacuum', container);
    var runOut = H.$('#soundTravel-run-out', container);
    var medOut = H.$('#soundTravel-med-out', container);
    var stateEl = H.$('#soundTravel-state', container);
    var hearEl = H.$('#soundTravel-hear', container);
    var noteEl = H.$('#soundTravel-note', container);

    var running = true;
    var airTarget = 1;
    var airAmount = 1;
    var runAmount = 1;
    var time = 0;
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;

    var rand = rng(20260102);
    var particles = [];
    for (var pi = 0; pi < 34; pi++) {
      particles.push({ fx: rand(), fy: rand(), r: 1.6 + rand() * 1.2, ph: rand() * 6.28 });
    }

    function drawParticles(g, rx0, rx1, ry0, ry1) {
      if (airAmount < 0.03) return;
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var x = rx0 + 8 + p.fx * (rx1 - rx0 - 16);
        var y = ry0 + 10 + p.fy * (ry1 - ry0 - 20);
        var dx = 4.5 * runAmount * Math.sin((x - rx0) * 0.125 - time * 8.8 + p.ph * 0.35);
        g.beginPath();
        g.arc(x + dx * airAmount, y, p.r, 0, Math.PI * 2);
        g.fillStyle = 'rgba(2,132,199,' + (0.62 * airAmount).toFixed(3) + ')';
        g.fill();
      }
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var eco = airTarget === 1;
      var cx = 48, cy = 150, r = 23;
      var rx0 = 88, rx1 = w - 68, ry0 = 76, ry1 = 224;
      var heard = eco && running;

      txt(g, eco ? '鼓面振动 → 声波在空气中传播 → 耳朵' : '鼓面振动 → 真空里没有介质 → 耳朵听不到', 18, 30, 12, '#64748b', '600');

      /* 介质区域 */
      fillRR(g, rx0, ry0, rx1 - rx0, ry1 - ry0, 14, eco ? '#eaf6ff' : '#f1f5f9');
      if (!eco) {
        g.save();
        rr(g, rx0, ry0, rx1 - rx0, ry1 - ry0, 14);
        g.clip();
        g.strokeStyle = 'rgba(148,163,184,0.3)';
        g.lineWidth = 1;
        for (var hx = rx0 - 90; hx < rx1 + 90; hx += 16) {
          g.beginPath(); g.moveTo(hx, ry1); g.lineTo(hx + 90, ry0); g.stroke();
        }
        g.restore();
      }
      strokeRR(g, rx0, ry0, rx1 - rx0, ry1 - ry0, 14, eco ? '#bae6fd' : '#cbd5e1', 1.5);
      txt(g, eco ? '空气（有介质）' : '真空（没有介质）', (rx0 + rx1) / 2, 64, 13, eco ? '#0369a1' : '#64748b', '700', 'center');

      /* 声波（向右传播的圆弧） */
      if (runAmount > 0.02 && airAmount > 0.02) {
        var maxR = w - 38 - cx;
        var span = Math.max(60, maxR - 28);
        g.save();
        g.beginPath(); g.rect(0, 70, w, 164); g.clip();
        for (var i = 0; i < 4; i++) {
          var rad = 28 + ((time * 72 + i * span / 4) % span);
          var k = (rad - 28) / span;
          var alpha = (1 - k) * 0.8 * airAmount * runAmount;
          g.beginPath();
          g.arc(cx, cy, rad, -0.82, 0.82);
          g.strokeStyle = 'rgba(245,158,11,' + alpha.toFixed(3) + ')';
          g.lineWidth = 3;
          g.lineCap = 'round';
          g.stroke();
        }
        g.restore();
      }

      drawParticles(g, rx0, rx1, ry0, ry1);

      if (airAmount < 0.98) {
        var va = 1 - airAmount;
        txt(g, '真空不能传声', (rx0 + rx1) / 2, cy - 2, 15, 'rgba(100,116,139,' + va.toFixed(2) + ')', '800', 'center');
        txt(g, '声音的传播需要介质', (rx0 + rx1) / 2, cy + 21, 12, 'rgba(100,116,139,' + (va * 0.9).toFixed(2) + ')', '600', 'center');
      }

      /* 鼓与支架 */
      g.beginPath(); g.moveTo(cx, cy + r); g.lineTo(cx, 206);
      g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.moveTo(cx - 18, 207); g.lineTo(cx + 18, 207);
      g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.lineCap = 'round'; g.stroke();
      var vib = runAmount * Math.sin(time * 2 * Math.PI * 6.5);
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = '#f59e0b'; g.fill();
      g.strokeStyle = '#b45309'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.ellipse(cx, cy, r * (0.82 + 0.08 * vib), r * 0.82, 0, 0, Math.PI * 2);
      g.fillStyle = '#fde68a'; g.fill();
      g.strokeStyle = '#d97706'; g.lineWidth = 1.5; g.stroke();
      if (runAmount > 0.05) {
        g.beginPath(); g.arc(cx, cy, r * (0.86 + 0.05 * vib), 0.2, 1.15);
        g.strokeStyle = 'rgba(180,83,9,0.65)'; g.lineWidth = 1.6; g.stroke();
      }
      txt(g, '鼓面', cx, 232, 12, '#475569', '700', 'center');

      /* 耳朵 */
      var ex = w - 36, ey = 140;
      g.beginPath(); g.arc(ex, ey, 17, 0, Math.PI * 2);
      g.fillStyle = '#fcd34d'; g.fill();
      g.strokeStyle = '#d97706'; g.lineWidth = 1.5; g.stroke();
      g.beginPath(); g.arc(ex, ey, 17, Math.PI * 1.05, Math.PI * 1.95);
      g.strokeStyle = '#78350f'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.arc(ex - 13, ey + 2, 6, -1.0, 1.0);
      g.strokeStyle = '#b45309'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(ex + 4, ey - 1, 2, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      txt(g, '耳朵', ex, 178, 12, '#64748b', '600', 'center');
      txt(g, heard ? '听到了' : '听不到', ex, 202, 14, heard ? '#15803d' : '#94a3b8', '800', 'center');
    }

    canvasObj = H.fitCanvas(canvas, draw, 252);

    function update() {
      var eco = airTarget === 1;
      var heard = eco && running;
      runOut.textContent = running ? '正在振动' : '已停止';
      runBtn.textContent = running ? '停止敲击' : '敲响鼓面';
      medOut.textContent = eco ? '空气' : '真空';
      setPressed(airBtn, eco);
      setPressed(vacBtn, !eco);
      stateEl.textContent = running ? '正在振动' : '已停止';
      hearEl.textContent = heard ? '听到了' : '听不到';
      hearEl.style.color = heard ? '#15803d' : '#94a3b8';
      noteEl.textContent = !eco
        ? '把空气抽走后，鼓面仍在振动，但真空不能传声，耳朵听不到。声音的传播需要介质。'
        : running
          ? '鼓面振动带动周围的空气，空气又把振动传给耳朵——声音靠介质传播。介质不同，声速也不同。'
          : '停止敲击，鼓面不再振动，发声也停止；声音靠空气传到耳朵。';
      canvasObj.redraw();
    }
    runBtn.addEventListener('click', function () { running = !running; update(); });
    airBtn.addEventListener('click', function () { airTarget = 1; update(); });
    vacBtn.addEventListener('click', function () { airTarget = 0; update(); });

    update();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      runAmount += ((running ? 1 : 0) - runAmount) * Math.min(1, dt * 9);
      airAmount += (airTarget - airAmount) * Math.min(1, dt * 7);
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
     6. soundFeature：声音的特性
     ============================================================ */
  DEMOS.soundFeature = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='soundFeature-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='声波波形随频率、振幅和音色变化的动画'></canvas>" +
        "<div class='demo-controls'>" +
          H.range('soundFeature-freq', '频率 f', 100, 800, 10, 440, ' Hz') +
          H.range('soundFeature-amp', '振幅', 0, 100, 5, 60, ' %') +
          "<div class='control'>" +
            "<div class='control-head'><span>声音的波形</span><output id='soundFeature-timbre-out'>纯音</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='soundFeature-pure' aria-pressed='true'>纯音</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='soundFeature-rich' aria-pressed='false'>丰富音</button>" +
            "</div>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-primary btn-sm' id='soundFeature-play'>听一听</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>音调（由频率决定）</div><div class='readout-value' id='soundFeature-pitch'>440 <small>Hz</small><br><small>音调适中</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>响度（由振幅决定）</div><div class='readout-value' id='soundFeature-loud'>60<small>%</small><br><small>响度适中</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>音色（由波形决定）</div><div class='readout-value' id='soundFeature-timbre' style='font-size:15px'>纯音</div></div>" +
          "<div class='readout-item'><div class='readout-label'>试听</div><div class='readout-value' id='soundFeature-status' style='font-size:14px'>未播放</div></div>" +
        "</div>" +
        "<div class='demo-note' id='soundFeature-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#soundFeature-canvas', container);
    var freqInput = H.$('#soundFeature-freq', container), freqOut = H.$('#soundFeature-freq-out', container);
    var ampInput = H.$('#soundFeature-amp', container), ampOut = H.$('#soundFeature-amp-out', container);
    var pureBtn = H.$('#soundFeature-pure', container), richBtn = H.$('#soundFeature-rich', container);
    var timbreOut = H.$('#soundFeature-timbre-out', container);
    var playBtn = H.$('#soundFeature-play', container);
    var pitchEl = H.$('#soundFeature-pitch', container);
    var loudEl = H.$('#soundFeature-loud', container);
    var timbreEl = H.$('#soundFeature-timbre', container);
    var statusEl = H.$('#soundFeature-status', container);
    var noteEl = H.$('#soundFeature-note', container);

    var freq = 440;
    var amp = 60;
    var timbre = 'pure';
    var time = 0;
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;
    var audioCtx = null;
    var masterGain = null;
    var oscList = [];
    var audioPlaying = false;
    var audioFailed = false;

    function draw(g, w, h) {
      g.fillStyle = '#0f1b2d';
      g.fillRect(0, 0, w, h);
      var cy = h * 0.55;
      var A = (amp / 100) * h * 0.34;
      var win = 10; // ms

      /* 网格 */
      g.strokeStyle = 'rgba(148,163,184,0.12)';
      g.lineWidth = 1;
      var cols = 8, rows = 6;
      for (var c = 1; c < cols; c++) {
        var gx = w * c / cols;
        g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, h); g.stroke();
      }
      for (var r = 1; r < rows; r++) {
        var gy = h * r / rows;
        g.beginPath(); g.moveTo(0, gy); g.lineTo(w, gy); g.stroke();
      }
      g.beginPath(); g.moveTo(0, cy); g.lineTo(w, cy);
      g.strokeStyle = 'rgba(148,163,184,0.35)'; g.lineWidth = 1; g.stroke();

      /* 振幅参考线 */
      g.save();
      g.setLineDash([4, 5]);
      g.strokeStyle = 'rgba(56,189,248,0.26)';
      g.beginPath(); g.moveTo(0, cy - A); g.lineTo(w, cy - A); g.stroke();
      g.beginPath(); g.moveTo(0, cy + A); g.lineTo(w, cy + A); g.stroke();
      g.restore();

      /* 波形 */
      g.beginPath();
      for (var x = 0; x <= w; x += 1) {
        var tt = time + (x / w) * win / 1000;
        var ph = 2 * Math.PI * freq * tt;
        var v;
        if (timbre === 'pure') {
          v = Math.sin(ph);
        } else {
          v = (Math.sin(ph) + 0.5 * Math.sin(2 * ph + 0.4) + 0.28 * Math.sin(3 * ph + 0.9) + 0.15 * Math.sin(4 * ph + 0.2)) / 1.93;
        }
        var y = cy - v * A;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2.4;
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.shadowColor = 'rgba(56,189,248,0.55)';
      g.shadowBlur = 8;
      g.stroke();
      g.shadowBlur = 0;

      txt(g, timbre === 'pure' ? '纯音：正弦波' : '丰富音：基音 + 泛音', 16, 28, 12, '#bae6fd', '700');
      txt(g, 'f = ' + freq + ' Hz · ' + amp + '%', w - 14, 28, 12, '#e2e8f0', '700', 'right');
      txt(g, '时间 →', w - 14, h - 12, 12, '#94a3b8', '600', 'right');
    }

    canvasObj = H.fitCanvas(canvas, draw, 230);

    function pitchWord() { return freq < 250 ? '音调较低' : freq < 500 ? '音调适中' : '音调较高'; }
    function loudWord() { return amp < 20 ? '响度很弱' : amp < 50 ? '响度较轻' : amp < 75 ? '响度适中' : '响度较大'; }
    function update() {
      freqOut.textContent = freq + ' Hz';
      ampOut.textContent = amp + ' %';
      timbreOut.textContent = timbre === 'pure' ? '纯音' : '丰富音';
      setPressed(pureBtn, timbre === 'pure');
      setPressed(richBtn, timbre === 'rich');
      pitchEl.innerHTML = freq + ' <small>Hz</small><br><small>' + pitchWord() + '</small>';
      loudEl.innerHTML = '振幅 ' + amp + '<small>%</small><br><small>' + loudWord() + '</small>';
      timbreEl.textContent = timbre === 'pure' ? '纯音' : '丰富音';
      var status = audioPlaying ? '播放中' : audioFailed ? '当前环境不能播放' : '未播放';
      statusEl.textContent = status;
      statusEl.style.color = audioPlaying ? '#15803d' : audioFailed ? '#b45309' : '#64748b';
      playBtn.textContent = audioPlaying ? '停止播放' : '听一听';
      var note = timbre === 'pure'
        ? '纯音只有基音，波形是光滑的正弦曲线，听起来单一、干净。'
        : '丰富音由基音和泛音叠加而成，波形更复杂，音色不同。';
      note += ' 频率越高，音调越高；振幅越大，响度越大。';
      note += audioFailed ? ' 当前环境不能播放声音，仍可以观察波形。' : ' 点“听一听”可以试听。';
      noteEl.textContent = note;
      canvasObj.redraw();
    }
    function ensureAudio() {
      if (audioCtx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error('audio unavailable');
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0;
      masterGain.connect(audioCtx.destination);
      for (var i = 0; i < 4; i++) {
        var osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq * (i + 1);
        var gn = audioCtx.createGain();
        gn.gain.value = 0;
        osc.connect(gn);
        gn.connect(masterGain);
        osc.start(0);
        oscList.push({ osc: osc, gain: gn });
      }
    }
    function updateAudio() {
      if (!audioCtx || !masterGain) return;
      var now = audioCtx.currentTime;
      var weights = timbre === 'rich' ? [1, 0.5, 0.28, 0.15] : [1, 0, 0, 0];
      for (var i = 0; i < oscList.length; i++) {
        oscList[i].osc.frequency.setTargetAtTime(freq * (i + 1), now, 0.025);
        oscList[i].gain.gain.setTargetAtTime(audioPlaying ? weights[i] : 0, now, 0.035);
      }
      masterGain.gain.setTargetAtTime(audioPlaying ? (amp / 100) * 0.14 : 0, now, 0.04);
    }
    function onFreq() {
      freq = H.clamp(Number(freqInput.value) || 440, 100, 800);
      updateAudio();
      update();
    }
    function onAmp() {
      amp = H.clamp(Number(ampInput.value) || 0, 0, 100);
      updateAudio();
      update();
    }
    function setTimbre(next) {
      timbre = next;
      updateAudio();
      update();
    }
    freqInput.addEventListener('input', onFreq);
    ampInput.addEventListener('input', onAmp);
    pureBtn.addEventListener('click', function () { setTimbre('pure'); });
    richBtn.addEventListener('click', function () { setTimbre('rich'); });
    playBtn.addEventListener('click', function () {
      if (audioPlaying) {
        audioPlaying = false;
        try { updateAudio(); } catch (e) {}
        update();
        return;
      }
      try {
        ensureAudio();
        if (audioCtx.state === 'suspended' && audioCtx.resume) {
          var pr = audioCtx.resume();
          if (pr && pr.catch) pr.catch(function () {});
        }
        audioFailed = false;
        audioPlaying = true;
        updateAudio();
      } catch (e) {
        audioFailed = true;
        audioPlaying = false;
      }
      update();
    });

    update();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvasObj.destroy();
      audioPlaying = false;
      try {
        for (var i = 0; i < oscList.length; i++) {
          try { oscList[i].osc.stop(); } catch (e) {}
        }
        if (audioCtx && audioCtx.close) {
          var cp = audioCtx.close();
          if (cp && cp.catch) cp.catch(function () {});
        }
      } catch (e) {}
    };
  };

  /* ============================================================
     7. soundUse：声的利用
     ============================================================ */
  DEMOS.soundUse = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='soundUse-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='声呐测距、B 超和超声波清洗的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control'>" +
            "<div class='control-head'><span>场景</span><output id='soundUse-scene-out'>声呐测距</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='soundUse-sonar' aria-pressed='true'>声呐测距</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='soundUse-bscan' aria-pressed='false'>B 超</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='soundUse-clean' aria-pressed='false'>超声波清洗</button>" +
            "</div>" +
          "</div>" +
          "<div class='control' id='soundUse-depth-wrap'>" +
            "<div class='control-head'><span id='soundUse-depth-label'>海底深度</span><output id='soundUse-depth-out'>900 m</output></div>" +
            "<input type='range' id='soundUse-depth' min='300' max='1500' step='50' value='900'>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-primary' id='soundUse-fire'>发射超声波</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label' id='soundUse-l1'>声音的作用</div><div class='readout-value' id='soundUse-v1' style='font-size:15px'>传递信息</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='soundUse-l2'>往返时间 t</div><div class='readout-value' id='soundUse-v2'>—</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='soundUse-l3'>往返路程 s = vt</div><div class='readout-value' id='soundUse-v3'>—</div></div>" +
          "<div class='readout-item'><div class='readout-label' id='soundUse-l4'>海底深度 h = s ÷ 2</div><div class='readout-value' id='soundUse-v4'>—</div></div>" +
        "</div>" +
        "<div class='demo-note' id='soundUse-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#soundUse-canvas', container);
    var sceneOut = H.$('#soundUse-scene-out', container);
    var sonarBtn = H.$('#soundUse-sonar', container);
    var bscanBtn = H.$('#soundUse-bscan', container);
    var cleanBtn = H.$('#soundUse-clean', container);
    var depthWrap = H.$('#soundUse-depth-wrap', container);
    var depthLabel = H.$('#soundUse-depth-label', container);
    var depthInput = H.$('#soundUse-depth', container);
    var depthOut = H.$('#soundUse-depth-out', container);
    var fireBtn = H.$('#soundUse-fire', container);
    var l1El = H.$('#soundUse-l1', container), l2El = H.$('#soundUse-l2', container);
    var l3El = H.$('#soundUse-l3', container), l4El = H.$('#soundUse-l4', container);
    var v1El = H.$('#soundUse-v1', container), v2El = H.$('#soundUse-v2', container);
    var v3El = H.$('#soundUse-v3', container), v4El = H.$('#soundUse-v4', container);
    var noteEl = H.$('#soundUse-note', container);

    var scene = 'sonar';
    var phase = 'ready'; // ready | running | done
    var progress = 0;
    var sonarDepth = 900;
    var bscanDepth = 12;
    var time = 0;
    var SPEED = 1500;
    var durations = { sonar: 2.6, bscan: 2.4, clean: 3.4 };
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;

    function sceneTitle() {
      return scene === 'sonar' ? '声呐测距' : scene === 'bscan' ? 'B 超' : '超声波清洗';
    }
    function depthMeters() {
      return scene === 'sonar' ? sonarDepth : bscanDepth / 100;
    }
    function roundTripTime() {
      return 2 * depthMeters() / SPEED;
    }
    function timeHtml(tSec) {
      return scene === 'sonar' ? H.fmt(tSec, 2) + ' <small>s</small>' : H.fmt(tSec * 1000, 2) + ' <small>ms</small>';
    }
    function distHtml(meters) {
      return scene === 'sonar' ? H.fmt(meters, 0) + ' <small>m</small>' : H.fmt(meters * 100, 1) + ' <small>cm</small>';
    }
    function depthHtml() {
      return scene === 'sonar' ? H.fmt(sonarDepth, 0) + ' <small>m</small>' : H.fmt(bscanDepth, 0) + ' <small>cm</small>';
    }
    function statusText() {
      if (phase === 'ready') return scene === 'clean' ? '待清洗' : '等待发射';
      if (phase === 'done') return scene === 'clean' ? '污垢已脱落' : '已收到回波';
      if (scene === 'clean') return '清洗中…';
      return progress < 0.5 ? '发射中…' : '回波返回中…';
    }
    function buildNote() {
      if (scene === 'clean') {
        if (phase === 'running') return '超声波正在使清洗液剧烈振动，把污垢从物体表面一点点振落…';
        if (phase === 'done') return '污垢已经脱落。超声波清洗靠的是声波的能量，不是靠回波测距离。';
        return '超声波清洗：换能器使清洗液剧烈振动，把污垢从物体表面振落。这里利用的是声音的能量。';
      }
      if (phase === 'running') {
        return scene === 'sonar' ? '超声波正在从海面射向海底… 往返路程是海底深度的 2 倍。' : '超声波正在射向体内器官，再等待回波… 往返路程是探测深度的 2 倍。';
      }
      if (phase === 'done') {
        if (scene === 'sonar') {
          return '往返时间 t = ' + H.fmt(roundTripTime(), 2) + ' s，往返路程 s = ' + H.fmt(2 * sonarDepth, 0) + ' m，所以深度 h = s ÷ 2 = ' + H.fmt(sonarDepth, 0) + ' m。声音携带了海底位置的信息。';
        }
        return '往返时间 t = ' + H.fmt(roundTripTime() * 1000, 2) + ' ms，往返路程 s = ' + H.fmt(2 * bscanDepth, 0) + ' cm，所以探测深度 h = s ÷ 2 = ' + H.fmt(bscanDepth, 0) + ' cm。声波携带了体内结构的信息。';
      }
      return scene === 'sonar'
        ? '声呐向海底发射超声波，再接收海底反射回来的声波。测出往返时间 t，深度 h = vt ÷ 2（海水中声速约 1500 m/s）。'
        : 'B 超探头向体内发射超声波，不同组织反射的回波带来信息，用来成像。这里把人体软组织中的声速近似为 1500 m/s。';
    }
    function refreshLive() {
      if (phase !== 'running' || scene === 'clean') return;
      var e = progress * roundTripTime();
      var sM = progress * 2 * depthMeters();
      v2El.innerHTML = timeHtml(e);
      v3El.innerHTML = distHtml(sM);
    }
    function refresh() {
      setPressed(sonarBtn, scene === 'sonar');
      setPressed(bscanBtn, scene === 'bscan');
      setPressed(cleanBtn, scene === 'clean');
      sceneOut.textContent = sceneTitle();
      if (scene === 'clean') {
        l1El.textContent = '声音的作用'; v1El.innerHTML = '传递<strong>能量</strong>';
        l2El.textContent = '声波频率'; v2El.innerHTML = '约 40 <small>kHz</small>';
        l3El.textContent = '能量作用'; v3El.innerHTML = '振落污垢';
        l4El.textContent = '清洗状态'; v4El.innerHTML = phase === 'ready' ? '待清洗' : phase === 'running' ? '清洗中…' : '已洗净';
      } else {
        l1El.textContent = '声音的作用'; v1El.innerHTML = '传递<strong>信息</strong>';
        l2El.textContent = '往返时间 t';
        v2El.innerHTML = phase === 'ready' ? '—' : timeHtml(phase === 'done' ? roundTripTime() : progress * roundTripTime());
        l3El.textContent = '往返路程 s = vt';
        v3El.innerHTML = phase === 'ready' ? '—' : distHtml(phase === 'done' ? 2 * depthMeters() : progress * 2 * depthMeters());
        l4El.textContent = (scene === 'sonar' ? '海底深度' : '探测深度') + ' h = s ÷ 2';
        v4El.innerHTML = phase === 'done' ? depthHtml() : '—';
      }
      if (phase === 'running') {
        fireBtn.disabled = true;
        fireBtn.textContent = scene === 'clean' ? '清洗中…' : '发射中…';
      } else {
        fireBtn.disabled = false;
        fireBtn.textContent = phase === 'done' ? (scene === 'clean' ? '再洗一次' : '再发射一次') : '发射超声波';
      }
      noteEl.textContent = buildNote();
      canvasObj.redraw();
    }
    function setDepthUI() {
      if (scene === 'sonar') {
        depthWrap.style.display = '';
        depthLabel.textContent = '海底深度';
        depthInput.min = '300'; depthInput.max = '1500'; depthInput.step = '50';
        depthInput.value = String(sonarDepth);
        depthOut.textContent = sonarDepth + ' m';
      } else if (scene === 'bscan') {
        depthWrap.style.display = '';
        depthLabel.textContent = '探测深度';
        depthInput.min = '6'; depthInput.max = '18'; depthInput.step = '1';
        depthInput.value = String(bscanDepth);
        depthOut.textContent = bscanDepth + ' cm';
      } else {
        depthWrap.style.display = 'none';
      }
    }
    function applyScene(next) {
      scene = next;
      phase = 'ready';
      progress = 0;
      setDepthUI();
      refresh();
    }
    function drawPulse(g, x, y, color) {
      g.beginPath(); g.arc(x, y, 13, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill();
      g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2);
      g.fillStyle = color; g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
    }
    function drawSceneTitle(g, w) {
      var title = scene === 'sonar' ? '声呐测距（传递信息）' : scene === 'bscan' ? 'B 超检查（传递信息）' : '超声波清洗（传递能量）';
      txt(g, title, 18, 28, 13, '#0f172a', '800');
      txt(g, statusText(), w - 18, 28, 12, '#64748b', '700', 'right');
    }
    function drawShip(g, sx) {
      g.beginPath();
      g.moveTo(sx - 36, 58); g.lineTo(sx + 36, 58); g.lineTo(sx + 25, 78); g.lineTo(sx - 25, 78); g.closePath();
      g.fillStyle = '#1e293b'; g.fill();
      fillRR(g, sx - 13, 42, 26, 17, 4, '#f8fafc');
      fillRR(g, sx - 7, 46, 8, 6, 1.5, '#7dd3fc');
      g.beginPath(); g.moveTo(sx + 8, 42); g.lineTo(sx + 8, 30);
      g.strokeStyle = '#334155'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(sx + 6, 30, 3, 0, Math.PI * 2); g.fillStyle = '#ef4444'; g.fill();
    }
    function drawSonar(g, w, h) {
      var sky = g.createLinearGradient(0, 0, 0, 70);
      sky.addColorStop(0, '#e0f2fe'); sky.addColorStop(1, '#f0f9ff');
      g.fillStyle = sky; g.fillRect(0, 0, w, 70);
      var sea = g.createLinearGradient(0, 64, 0, h);
      sea.addColorStop(0, '#7dd3fc'); sea.addColorStop(0.55, '#0ea5e9'); sea.addColorStop(1, '#075985');
      g.fillStyle = sea; g.fillRect(0, 64, w, h - 64);
      g.beginPath(); g.moveTo(0, 66);
      for (var x = 0; x <= w; x += 8) g.lineTo(x, 66 + Math.sin(x * 0.05 + time * 1.8) * 2.5);
      g.lineTo(w, 76); g.lineTo(0, 76); g.closePath();
      g.fillStyle = '#bae6fd'; g.fill();

      var yBed = 180 + (sonarDepth - 300) / 1200 * (h - 34 - 180);
      g.beginPath(); g.moveTo(0, yBed + 5);
      for (var bx = 0; bx <= w; bx += 12) g.lineTo(bx, yBed + 5 + Math.sin(bx * 0.045 + 1) * 4);
      g.lineTo(w, h); g.lineTo(0, h); g.closePath();
      g.fillStyle = '#d6c08a'; g.fill();
      for (var i = 0; i < 9; i++) {
        var rx = (i * 97 + 38) % Math.max(1, w - 40) + 20;
        var ry = yBed + 16 + (i * 13) % 18;
        g.beginPath(); g.arc(rx, ry, 2.5 + (i % 2), 0, Math.PI * 2);
        g.fillStyle = 'rgba(120,53,15,0.3)'; g.fill();
      }
      var sx = Math.max(84, w * 0.28);
      var yStart = 88;
      var yEnd = yBed;
      var bxx = sx + 56;

      g.save();
      g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(bxx, yStart); g.lineTo(bxx, yEnd);
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 1.5; g.stroke();
      g.restore();
      g.beginPath();
      g.moveTo(bxx - 5, yStart); g.lineTo(bxx + 5, yStart);
      g.moveTo(bxx - 5, yEnd); g.lineTo(bxx + 5, yEnd);
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2; g.stroke();
      txt(g, '深度 h', bxx + 8, (yStart + yEnd) / 2 + 4, 12, '#ffffff', '700');

      /* 传播路径 */
      g.save();
      g.setLineDash([3, 5]);
      g.beginPath(); g.moveTo(sx, yStart); g.lineTo(sx, yEnd);
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; g.stroke();
      g.restore();

      var p = phase === 'ready' ? 0 : progress;
      var down = p <= 0.5;
      var frac = down ? p * 2 : (1 - p) * 2;
      var py = down ? yStart + (yEnd - yStart) * frac : yEnd - (yEnd - yStart) * frac;
      if (phase === 'ready' || phase === 'running') {
        drawPulse(g, sx, py, down ? '#fbbf24' : '#f87171');
        if (phase === 'running') {
          txt(g, down ? '超声波' : '回波', sx + 18, py - 10, 12, '#ffffff', '700');
        }
      }
      drawShip(g, sx);
      txt(g, '海面', 16, 58, 12, '#0369a1', '700');
      txt(g, '海底', w - 16, Math.min(h - 8, yBed + 26), 12, '#78350f', '800', 'right');
      drawSceneTitle(g, w);
    }
    function drawBscan(g, w, h) {
      g.fillStyle = '#f8fbff'; g.fillRect(0, 0, w, h);
      var bodyX = 18, bodyY = 62, bodyW = w - 36, bodyH = h - 24 - bodyY;
      fillRR(g, bodyX, bodyY, bodyW, bodyH, 20, '#fff1f2');
      strokeRR(g, bodyX, bodyY, bodyW, bodyH, 20, '#fecdd3', 1.5);
      txt(g, '人体软组织', bodyX + 12, bodyY + bodyH - 12, 12, '#9f1239', '700');

      var probeX = Math.max(98, w * 0.36);
      var organY = 152 + (bscanDepth - 6) / 12 * (h - 88 - 152);
      var yStart = 78;
      var yEnd = organY - 16;
      var bxx = probeX + 66;

      /* 器官与回波路径 */
      g.beginPath(); g.ellipse(probeX, organY, 46, 17, 0, 0, Math.PI * 2);
      g.fillStyle = '#fda4af'; g.fill();
      g.strokeStyle = '#e11d48'; g.lineWidth = 2; g.stroke();
      g.save();
      g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(probeX, yStart); g.lineTo(probeX, yEnd);
      g.strokeStyle = 'rgba(225,29,72,0.4)'; g.lineWidth = 1.5; g.stroke();
      g.restore();
      g.beginPath(); g.moveTo(probeX, yEnd); g.lineTo(probeX, organY);
      g.strokeStyle = 'rgba(225,29,72,0.25)'; g.lineWidth = 1.5; g.stroke();

      /* 深度标注 */
      g.beginPath();
      g.moveTo(bxx - 5, yStart); g.lineTo(bxx + 5, yStart);
      g.moveTo(bxx - 5, yEnd); g.lineTo(bxx + 5, yEnd);
      g.moveTo(bxx, yStart); g.lineTo(bxx, yEnd);
      g.strokeStyle = '#e11d48'; g.lineWidth = 1.8; g.stroke();
      txt(g, '深度 h', bxx + 8, (yStart + yEnd) / 2 + 4, 12, '#be123c', '700');
      txt(g, '器官', probeX, organY + 33, 12, '#9f1239', '700', 'center');

      /* 探头 */
      fillRR(g, probeX - 21, 48, 42, 22, 7, '#334155');
      fillRR(g, probeX - 13, 52, 26, 6, 3, '#94a3b8');
      g.beginPath(); g.moveTo(probeX, 48); g.quadraticCurveTo(probeX - 6, 38, probeX - 22, 36);
      g.strokeStyle = '#334155'; g.lineWidth = 2.5; g.stroke();
      txt(g, '探头', probeX - 28, 64, 12, '#475569', '700', 'end');

      var p = phase === 'ready' ? 0 : progress;
      var down = p <= 0.5;
      var frac = down ? p * 2 : (1 - p) * 2;
      var py = down ? yStart + (yEnd - yStart) * frac : yEnd - (yEnd - yStart) * frac;
      if (phase === 'ready' || phase === 'running') {
        drawPulse(g, probeX, py, down ? '#fbbf24' : '#f87171');
        if (phase === 'running') txt(g, down ? '超声波' : '回波', probeX + 18, py - 10, 12, '#be123c', '700');
      }
      drawSceneTitle(g, w);
    }
    function drawClean(g, w, h) {
      g.fillStyle = '#f8fbff'; g.fillRect(0, 0, w, h);
      drawSceneTitle(g, w);
      var tx0 = 22, ty0 = 62, tx1 = w - 22, ty1 = h - 34;
      fillRR(g, tx0, ty0, tx1 - tx0, ty1 - ty0, 16, '#e0f2fe');
      g.save();
      rr(g, tx0 + 2, ty0 + 14, tx1 - tx0 - 4, ty1 - ty0 - 16, 14);
      g.clip();
      var wg = g.createLinearGradient(0, ty0, 0, ty1);
      wg.addColorStop(0, '#bae6fd'); wg.addColorStop(1, '#7dd3fc');
      g.fillStyle = wg;
      g.fillRect(tx0, ty0 + 14, tx1 - tx0, ty1 - ty0);
      g.beginPath(); g.moveTo(tx0, ty0 + 16);
      for (var x = tx0; x <= tx1; x += 6) g.lineTo(x, ty0 + 16 + Math.sin(x * 0.08 + time * 2) * 2.4);
      g.lineTo(tx1, ty0 + 30); g.lineTo(tx0, ty0 + 30); g.closePath();
      g.fillStyle = '#e0f2fe'; g.fill();
      g.restore();
      strokeRR(g, tx0, ty0, tx1 - tx0, ty1 - ty0, 16, '#94a3b8', 2);

      /* 待清洗的盘子与杯子 */
      var plateX = w * 0.36, plateY = ty1 - 26;
      g.beginPath(); g.ellipse(plateX, plateY, 44, 13, 0, 0, Math.PI * 2);
      g.fillStyle = '#f1f5f9'; g.fill();
      g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.ellipse(plateX, plateY - 4, 30, 8, 0, 0, Math.PI * 2);
      g.fillStyle = '#e2e8f0'; g.fill();
      var cupX = w * 0.67, cupY = ty1 - 40;
      fillRR(g, cupX - 18, cupY - 16, 36, 42, 6, '#cbd5e1');
      strokeRR(g, cupX - 18, cupY - 16, 36, 42, 6, '#64748b', 2);
      g.beginPath(); g.ellipse(cupX, cupY - 16, 18, 6, 0, 0, Math.PI * 2);
      g.fillStyle = '#e2e8f0'; g.fill();

      /* 污垢 */
      var dirtAlpha = Math.max(0, 1 - progress * 1.12);
      if (dirtAlpha > 0.01) {
        var drift = (1 - dirtAlpha) * 28;
        for (var d = 0; d < 14; d++) {
          var dx, dy;
          if (d < 9) {
            var ang = (d / 9) * Math.PI * 2;
            dx = plateX + Math.cos(ang) * (16 + (d % 3) * 8);
            dy = plateY - 3 + Math.sin(ang) * 6 - drift * 0.8;
          } else {
            dx = cupX - 12 + ((d - 9) * 7) % 24;
            dy = cupY - 8 + ((d - 9) % 3) * 7 - drift;
          }
          g.beginPath(); g.arc(dx, dy, 2.4, 0, Math.PI * 2);
          g.fillStyle = 'rgba(161,98,7,' + dirtAlpha.toFixed(2) + ')';
          g.fill();
        }
      }

      /* 气泡 */
      if (phase !== 'ready') {
        for (var b = 0; b < 16; b++) {
          var seedx = ((b * 79 + 23) % 100) / 100;
          var bx = tx0 + 26 + seedx * (tx1 - tx0 - 52);
          var sp = 0.35 + ((b * 37) % 10) / 25;
          var cycle = (time * sp + b * 0.13) % 1;
          var by = ty1 - 24 - cycle * (ty1 - ty0 - 50);
          var br = 2 + ((b * 13) % 4);
          g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2);
          g.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.35 * (1 - cycle)).toFixed(2) + ')';
          g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.stroke();
        }
      }

      /* 换能器与超声波 */
      var trX = w / 2, trY = ty1 - 6;
      fillRR(g, trX - 30, trY - 8, 60, 12, 5, '#334155');
      txt(g, '换能器', trX, ty1 + 20, 12, '#475569', '700', 'center');
      if (phase === 'running' || phase === 'done') {
        var arcA = phase === 'running' ? 1 : 0.35;
        for (var a = 0; a < 4; a++) {
          var k = phase === 'running' ? ((time * 1.5 + a / 4) % 1) : (0.25 + a * 0.18);
          var rad = 30 + k * 90;
          var alpha = (1 - k) * 0.75 * arcA;
          g.beginPath(); g.arc(trX, trY - 8, rad, -Math.PI * 0.5 - 0.55, -Math.PI * 0.5 + 0.55);
          g.strokeStyle = 'rgba(245,158,11,' + alpha.toFixed(3) + ')';
          g.lineWidth = 3; g.lineCap = 'round'; g.stroke();
        }
      }
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      if (scene === 'sonar') drawSonar(g, w, h);
      else if (scene === 'bscan') drawBscan(g, w, h);
      else drawClean(g, w, h);
    }

    canvasObj = H.fitCanvas(canvas, draw, 300);

    sonarBtn.addEventListener('click', function () { applyScene('sonar'); });
    bscanBtn.addEventListener('click', function () { applyScene('bscan'); });
    cleanBtn.addEventListener('click', function () { applyScene('clean'); });
    depthInput.addEventListener('input', function () {
      var v = Number(depthInput.value) || 0;
      if (scene === 'sonar') {
        sonarDepth = H.clamp(v, 300, 1500);
        depthOut.textContent = sonarDepth + ' m';
      } else if (scene === 'bscan') {
        bscanDepth = H.clamp(v, 6, 18);
        depthOut.textContent = bscanDepth + ' cm';
      }
      phase = 'ready';
      progress = 0;
      refresh();
    });
    fireBtn.addEventListener('click', function () {
      if (phase === 'running') return;
      phase = 'running';
      progress = 0;
      refresh();
    });

    setDepthUI();
    refresh();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      if (phase === 'running') {
        progress += dt / durations[scene];
        if (progress >= 1) {
          progress = 1;
          phase = 'done';
          refresh();
        } else {
          refreshLive();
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
  /* ============================================================
     8. noise：噪声的危害和控制
     ============================================================ */
  DEMOS.noise = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='noise-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='减弱噪声三种途径的动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='btn-row' style='flex:1 1 100%'>" +
            "<button type='button' class='btn btn-soft btn-sm' id='noise-source' aria-pressed='false'>声源处：加消声器</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='noise-path' aria-pressed='false'>传播过程中：设隔音墙</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='noise-ear' aria-pressed='false'>人耳处：戴耳塞</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='noise-reset'>全部取消</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>当前噪声等级</div><div class='readout-value' id='noise-level'>90 <small>dB</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>噪声感受</div><div class='readout-value' id='noise-feel' style='font-size:13px'>很吵，损伤听力</div></div>" +
          "<div class='readout-item'><div class='readout-label'>声源处</div><div class='readout-value' id='noise-source-v' style='font-size:14px'>未处理</div></div>" +
          "<div class='readout-item'><div class='readout-label'>传播过程中</div><div class='readout-value' id='noise-path-v' style='font-size:14px'>未处理</div></div>" +
          "<div class='readout-item'><div class='readout-label'>人耳处</div><div class='readout-value' id='noise-ear-v' style='font-size:14px'>未处理</div></div>" +
          "<div class='readout-item'><div class='readout-label'>合计减弱</div><div class='readout-value' id='noise-cut'>0 <small>dB</small></div></div>" +
        "</div>" +
        "<div class='demo-note' id='noise-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#noise-canvas', container);
    var srcBtn = H.$('#noise-source', container);
    var pathBtn = H.$('#noise-path', container);
    var earBtn = H.$('#noise-ear', container);
    var resetBtn = H.$('#noise-reset', container);
    var levelEl = H.$('#noise-level', container);
    var feelEl = H.$('#noise-feel', container);
    var srcV = H.$('#noise-source-v', container);
    var pathV = H.$('#noise-path-v', container);
    var earV = H.$('#noise-ear-v', container);
    var cutEl = H.$('#noise-cut', container);
    var noteEl = H.$('#noise-note', container);

    var BASE = 90;
    var CUT_SRC = 20, CUT_PATH = 15, CUT_EAR = 20;
    var srcOn = false, pathOn = false, earOn = false;
    var shownLevel = 90;
    var srcAmt = 0, pathAmt = 0, earAmt = 0;
    var time = 0;
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;

    function currentLevel() {
      return BASE - (srcOn ? CUT_SRC : 0) - (pathOn ? CUT_PATH : 0) - (earOn ? CUT_EAR : 0);
    }
    function tier(db) {
      if (db >= 85) return { short: '很吵', desc: '损伤听力', color: '#dc2626' };
      if (db >= 65) return { short: '较吵', desc: '影响休息', color: '#ea580c' };
      if (db >= 45) return { short: '一般', desc: '像室内谈话', color: '#ca8a04' };
      return { short: '安静', desc: '像图书馆', color: '#15803d' };
    }
    function drawTag(g, cx, cy, str, amt) {
      if (amt <= 0.02) return;
      g.save();
      g.globalAlpha = H.clamp(amt, 0, 1);
      fillRR(g, cx - 30, cy, 60, 22, 8, '#16a34a');
      txt(g, str, cx, cy + 15.5, 12, '#ffffff', '800', 'center');
      g.restore();
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff'; g.fillRect(0, 0, w, h);

      /* 噪声等级表 */
      var mx0 = 20, mx1 = w - 20, my = 26, mh = 12;
      var segs = [[0, 45, '#86efac'], [45, 65, '#fde047'], [65, 85, '#fdba74'], [85, 110, '#f87171']];
      for (var si = 0; si < segs.length; si++) {
        var sx = mx0 + (segs[si][0] / 110) * (mx1 - mx0);
        var sw = ((segs[si][1] - segs[si][0]) / 110) * (mx1 - mx0);
        g.fillStyle = segs[si][2];
        g.fillRect(sx, my, sw, mh);
      }
      strokeRR(g, mx0, my, mx1 - mx0, mh, 6, 'rgba(100,116,139,0.35)', 1);
      var curTier = tier(currentLevel());
      txt(g, '噪声等级', 20, 18, 12, '#475569', '700');
      txt(g, Math.round(shownLevel) + ' dB', w - 20, 18, 15, curTier.color, '800', 'right');
      var mk = mx0 + (H.clamp(shownLevel, 0, 110) / 110) * (mx1 - mx0);
      g.beginPath(); g.arc(mk, my + mh / 2, 7, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
      g.strokeStyle = '#0f172a'; g.lineWidth = 2; g.stroke();
      var ticks = [['安静', 22.5], ['一般', 55], ['较吵', 75], ['很吵', 97.5]];
      for (var ti = 0; ti < ticks.length; ti++) {
        txt(g, ticks[ti][0], mx0 + (ticks[ti][1] / 110) * (mx1 - mx0), 56, 12, '#64748b', '600', 'center');
      }

      /* 地面 */
      g.fillStyle = '#f1f5f9'; g.fillRect(0, 244, w, h - 244);
      g.beginPath(); g.moveTo(0, 244); g.lineTo(w, 244);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 2; g.stroke();

      var cy = 162;
      var srcX = 46, wallX = w * 0.52, earX = w - 42, earFace = earX - 20;
      var x1 = 84, x2 = earFace - 4;
      var A = 11;

      /* 声波 */
      for (var tr = 0; tr < 3; tr++) {
        var off = (tr - 1) * 12;
        var ph = tr * 1.1;
        g.beginPath();
        var started = false;
        for (var x = x1; x <= x2; x += 3) {
          var m = 1;
          m *= 1 - 0.42 * srcAmt;
          if (pathAmt > 0.01 && x > wallX + 2) m *= 1 - 0.55 * pathAmt;
          if (earAmt > 0.01 && x > earFace - 56) m *= 1 - 0.85 * earAmt * H.clamp((x - (earFace - 56)) / 56, 0, 1);
          var yy = cy + off + A * m * Math.sin((x - x1) * 0.23 - time * 7 + ph);
          if (!started) { g.moveTo(x, yy); started = true; } else g.lineTo(x, yy);
        }
        g.strokeStyle = 'rgba(251,146,60,0.9)';
        g.lineWidth = 2.2; g.lineCap = 'round'; g.stroke();
      }

      /* 隔音墙 */
      if (pathAmt > 0.02) {
        g.save();
        g.globalAlpha = H.clamp(pathAmt, 0, 1);
        fillRR(g, wallX - 8, 126, 16, 118, 5, '#64748b');
        g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1;
        for (var by = 142; by < 244; by += 18) {
          g.beginPath(); g.moveTo(wallX - 8, by); g.lineTo(wallX + 8, by); g.stroke();
        }
        g.restore();
      }

      /* 声源 */
      fillRR(g, 24, 140, 32, 44, 7, '#475569');
      g.beginPath(); g.arc(40, 152, 8, 0, Math.PI * 2); g.fillStyle = '#cbd5e1'; g.fill();
      g.beginPath(); g.arc(40, 170, 4.5, 0, Math.PI * 2); g.fillStyle = '#cbd5e1'; g.fill();
      g.beginPath(); g.moveTo(56, 148); g.lineTo(74, 136); g.lineTo(74, 188); g.lineTo(56, 176); g.closePath();
      g.fillStyle = '#334155'; g.fill();
      if (srcAmt > 0.02) {
        g.save();
        g.globalAlpha = H.clamp(srcAmt, 0, 1);
        fillRR(g, 14, 130, 68, 64, 10, 'rgba(22,163,74,0.12)');
        strokeRR(g, 14, 130, 68, 64, 10, '#16a34a', 2.5);
        g.restore();
      }

      /* 人耳 */
      fillRR(g, earX - 23, 168, 46, 64, 17, '#60a5fa');
      g.beginPath(); g.arc(earX, 146, 17, 0, Math.PI * 2);
      g.fillStyle = '#fcd34d'; g.fill();
      g.strokeStyle = '#d97706'; g.lineWidth = 1.5; g.stroke();
      g.beginPath(); g.arc(earX, 146, 17, Math.PI * 1.05, Math.PI * 1.95);
      g.strokeStyle = '#78350f'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.arc(earX - 12, 148, 5.5, -1.0, 1.0);
      g.strokeStyle = '#b45309'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(earX + 4, 145, 2, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();
      if (earAmt > 0.02) {
        g.save();
        g.globalAlpha = H.clamp(earAmt, 0, 1);
        g.beginPath(); g.arc(earX, 147, 22, Math.PI * 1.05, Math.PI * 1.95);
        g.strokeStyle = '#16a34a'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke();
        fillRR(g, earX - 27, 138, 9, 18, 4, '#16a34a');
        g.restore();
      }

      /* 减弱量标签 */
      drawTag(g, srcX, 86, '−' + CUT_SRC + ' dB', srcAmt);
      drawTag(g, wallX, 86, '−' + CUT_PATH + ' dB', pathAmt);
      drawTag(g, earX, 86, '−' + CUT_EAR + ' dB', earAmt);

      /* 底部名称 */
      txt(g, '声源', srcX, 266, 12, '#475569', '700', 'center');
      if (pathAmt > 0.05) txt(g, '隔音墙', wallX, 266, 12, '#475569', '700', 'center');
      txt(g, '人耳', earX, 266, 12, '#475569', '700', 'center');
    }

    canvasObj = H.fitCanvas(canvas, draw, 280);

    function update() {
      var level = currentLevel();
      var tr = tier(level);
      var cut = BASE - level;
      levelEl.innerHTML = level + ' <small>dB</small>';
      levelEl.style.color = tr.color;
      feelEl.textContent = tr.short + '，' + tr.desc;
      feelEl.style.color = tr.color;
      srcV.textContent = srcOn ? '已减弱 ' + CUT_SRC + ' dB' : '未处理';
      srcV.style.color = srcOn ? '#15803d' : '#64748b';
      pathV.textContent = pathOn ? '已减弱 ' + CUT_PATH + ' dB' : '未处理';
      pathV.style.color = pathOn ? '#15803d' : '#64748b';
      earV.textContent = earOn ? '已减弱 ' + CUT_EAR + ' dB' : '未处理';
      earV.style.color = earOn ? '#15803d' : '#64748b';
      cutEl.innerHTML = cut + ' <small>dB</small>';
      setPressed(srcBtn, srcOn);
      setPressed(pathBtn, pathOn);
      setPressed(earBtn, earOn);
      var active = [];
      if (srcOn) active.push('声源处');
      if (pathOn) active.push('传播过程中');
      if (earOn) active.push('人耳处');
      if (!active.length) {
        noteEl.textContent = '声音从声源发出，经过空气传到人耳。减弱噪声有三条途径：在声源处、在传播过程中、在人耳处。点一点下面的按钮试试。';
      } else if (active.length === 3) {
        noteEl.textContent = '三条途径一起用：在声源处减弱 20 dB、传播过程中减弱 15 dB、人耳处减弱 20 dB，噪声从 90 dB 降到 35 dB，安静多了。';
      } else {
        noteEl.textContent = '已经在' + active.join('、') + '减弱噪声，共减弱 ' + cut + ' dB，现在约 ' + level + ' dB（' + tr.short + '）。三条途径可以单独用，也可以一起用。';
      }
      canvasObj.redraw();
    }
    srcBtn.addEventListener('click', function () { srcOn = !srcOn; update(); });
    pathBtn.addEventListener('click', function () { pathOn = !pathOn; update(); });
    earBtn.addEventListener('click', function () { earOn = !earOn; update(); });
    resetBtn.addEventListener('click', function () {
      srcOn = false; pathOn = false; earOn = false;
      update();
    });

    update();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      var target = currentLevel();
      shownLevel += (target - shownLevel) * Math.min(1, dt * 6);
      srcAmt += ((srcOn ? 1 : 0) - srcAmt) * Math.min(1, dt * 8);
      pathAmt += ((pathOn ? 1 : 0) - pathAmt) * Math.min(1, dt * 8);
      earAmt += ((earOn ? 1 : 0) - earAmt) * Math.min(1, dt * 8);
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
     9. soundProof：制作隔音房间模型
     ============================================================ */
  DEMOS.soundProof = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='soundProof-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='不同材料、厚度和层数的隔音效果动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control'>" +
            "<div class='control-head'><span>隔音材料</span><output id='soundProof-material-out'>泡沫</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='soundProof-foam' aria-pressed='true'>泡沫</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='soundProof-cotton' aria-pressed='false'>棉</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='soundProof-board' aria-pressed='false'>纸板</button>" +
            "</div>" +
          "</div>" +
          H.range('soundProof-thick', '厚度', 1, 6, 0.5, 3, ' cm') +
          "<div class='control'>" +
            "<div class='control-head'><span>层数</span><output id='soundProof-layers-out'>单层</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='soundProof-single' aria-pressed='true'>单层</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='soundProof-double' aria-pressed='false'>双层（留空气层）</button>" +
            "</div>" +
          "</div>" +
          "<div class='btn-row'>" +
            "<button type='button' class='btn btn-soft btn-sm' id='soundProof-save'>记下这个方案</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='soundProof-clear'>清空记录</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' style='margin-top:10px'>" +
          "<div class='readout-item'><div class='readout-label'>隔音材料</div><div class='readout-value' id='soundProof-material-v' style='font-size:15px'>泡沫</div></div>" +
          "<div class='readout-item'><div class='readout-label'>方案</div><div class='readout-value' id='soundProof-plan' style='font-size:14px'>3 cm · 单层</div></div>" +
          "<div class='readout-item'><div class='readout-label'>声源噪声</div><div class='readout-value'>90 <small>dB</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>传到房间里的噪声</div><div class='readout-value' id='soundProof-inside'>约 77 <small>dB</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>隔声量</div><div class='readout-value' id='soundProof-cut'>约 13 <small>dB</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>隔音效果</div><div class='readout-value' id='soundProof-grade' style='font-size:15px'>一般</div></div>" +
        "</div>" +
        "<div class='demo-note' id='soundProof-note' style='font-size:13px'></div>" +
      "</div>";

    var canvas = H.$('#soundProof-canvas', container);
    var foamBtn = H.$('#soundProof-foam', container);
    var cottonBtn = H.$('#soundProof-cotton', container);
    var boardBtn = H.$('#soundProof-board', container);
    var materialOut = H.$('#soundProof-material-out', container);
    var thickInput = H.$('#soundProof-thick', container), thickOut = H.$('#soundProof-thick-out', container);
    var singleBtn = H.$('#soundProof-single', container), doubleBtn = H.$('#soundProof-double', container);
    var layersOut = H.$('#soundProof-layers-out', container);
    var saveBtn = H.$('#soundProof-save', container), clearBtn = H.$('#soundProof-clear', container);
    var materialV = H.$('#soundProof-material-v', container);
    var planV = H.$('#soundProof-plan', container);
    var insideV = H.$('#soundProof-inside', container);
    var cutV = H.$('#soundProof-cut', container);
    var gradeV = H.$('#soundProof-grade', container);
    var noteEl = H.$('#soundProof-note', container);

    var MATERIALS = {
      foam: { name: '泡沫', k: 4.2 },
      cotton: { name: '棉', k: 3.2 },
      board: { name: '纸板', k: 1.8 }
    };
    var material = 'foam';
    var thick = 3;
    var layers = 1;
    var history = [];
    var time = 0;
    var raf = 0;
    var alive = true;
    var last = 0;
    var canvasObj = null;

    function calc() {
      var base = MATERIALS[material].k * thick;
      var cut = layers === 2 ? base * 1.2 + 4 : base;
      return { cut: cut, inside: Math.max(0, 90 - cut) };
    }
    function gradeOf(cut) {
      if (cut < 8) return { label: '较弱', color: '#b45309' };
      if (cut < 16) return { label: '一般', color: '#ca8a04' };
      if (cut < 24) return { label: '较好', color: '#0d9488' };
      return { label: '很好', color: '#15803d' };
    }
    var shownCut = calc().cut;

    function buildNote() {
      var line = material === 'foam'
        ? '泡沫疏松多孔，声波在孔隙里不断反射、被吸收，隔音效果较好。'
        : material === 'cotton'
          ? '棉纤维疏松多孔，也能吸收声波，隔音效果较好。'
          : '纸板比较致密、孔隙少，同样厚度下隔音效果较弱。';
      var rule = '规律：材料越厚、越疏松多孔，隔音效果越好；双层中间留空气层，比单层更隔音。';
      var hist = history.length ? ' 我记下的方案：' + history.join('；') + '。' : '';
      return line + rule + hist;
    }

    function drawSlab(g, x, y, w, h, mat) {
      if (w < 1) return;
      g.save();
      rr(g, x, y, w, h, 3);
      g.clip();
      if (mat === 'foam') {
        g.fillStyle = '#e0f2fe'; g.fillRect(x, y, w, h);
        g.fillStyle = '#93c5fd';
        var row = 0;
        for (var yy = y + 5; yy < y + h - 2; yy += 8, row++) {
          for (var xx = x + 3 + (row % 2) * 4; xx < x + w - 1; xx += 8) {
            g.beginPath(); g.arc(xx, yy, 1.7, 0, Math.PI * 2); g.fill();
          }
        }
      } else if (mat === 'cotton') {
        g.fillStyle = '#fef3c7'; g.fillRect(x, y, w, h);
        g.strokeStyle = 'rgba(217,119,6,0.55)'; g.lineWidth = 1.2;
        for (var cy = y + 6; cy < y + h - 2; cy += 7) {
          g.beginPath();
          for (var cx = x; cx <= x + w; cx += 3) {
            var yy2 = cy + Math.sin(cx * 0.9 + cy * 0.4) * 2;
            if (cx === x) g.moveTo(cx, yy2); else g.lineTo(cx, yy2);
          }
          g.stroke();
        }
      } else {
        g.fillStyle = '#e7c9a0'; g.fillRect(x, y, w, h);
        g.strokeStyle = 'rgba(120,53,15,0.42)'; g.lineWidth = 1.2;
        for (var by = y + 5; by < y + h - 2; by += 7) {
          g.beginPath();
          for (var bx = x; bx <= x + w; bx += 4) {
            var yy3 = by + ((Math.round((bx - x) / 4) % 2 === 0) ? -1.5 : 1.5);
            if (bx === x) g.moveTo(bx, yy3); else g.lineTo(bx, yy3);
          }
          g.stroke();
        }
      }
      g.restore();
      strokeRR(g, x, y, w, h, 3, mat === 'foam' ? '#60a5fa' : mat === 'cotton' ? '#f59e0b' : '#a16207', 1.5);
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff'; g.fillRect(0, 0, w, h);

      var wallCx = w * 0.5;
      var thickPx = 8 + thick * 7;
      var gap = 8;
      if (layers === 2 && 2 * thickPx + gap > w * 0.30) thickPx = Math.max(10, (w * 0.30 - gap) / 2);
      if (layers === 1 && thickPx > w * 0.30) thickPx = Math.max(10, w * 0.30);
      var yWallTop = 86, yWallBot = 246, floorY = 252;
      var slab1X, slab2X, wallLeft, wallRight;
      if (layers === 2) {
        slab1X = wallCx - thickPx - gap / 2;
        slab2X = wallCx + gap / 2;
        wallLeft = slab1X;
        wallRight = slab2X + thickPx;
      } else {
        slab1X = wallCx - thickPx / 2;
        slab2X = slab1X;
        wallLeft = slab1X;
        wallRight = slab1X + thickPx;
      }
      var cy = 164, earX = w - 44, earFace = earX - 20;
      var res = calc();
      var trans = H.clamp(1 - shownCut / 40, 0.08, 1);
      var midAmp = Math.sqrt(trans);
      var A = 11;

      /* 地面与房间 */
      g.beginPath(); g.moveTo(14, floorY); g.lineTo(w - 12, floorY);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 2; g.stroke();
      var roomX0 = wallRight + 4;
      fillRR(g, roomX0, 58, Math.max(10, w - roomX0 - 12), floorY - 58, 14, '#f0fdf4');
      strokeRR(g, roomX0, 58, Math.max(10, w - roomX0 - 12), floorY - 58, 14, '#bbf7d0', 1.5);
      txt(g, '房间', w - 20, 78, 12, '#15803d', '700', 'right');

      /* 声波：墙前、夹层、墙后 */
      function waveSeg(xa, xb, mult) {
        if (xb <= xa + 2) return;
        for (var tr = 0; tr < 3; tr++) {
          var off = (tr - 1) * 12;
          var ph = tr * 1.1;
          g.beginPath();
          var first = true;
          for (var x = xa; x <= xb; x += 3) {
            var yy = cy + off + A * mult * Math.sin((x - 74) * 0.23 - time * 7 + ph);
            if (first) { g.moveTo(x, yy); first = false; } else g.lineTo(x, yy);
          }
          g.strokeStyle = 'rgba(251,146,60,0.9)';
          g.lineWidth = 2.2; g.lineCap = 'round'; g.stroke();
        }
      }
      waveSeg(76, wallLeft - 1, 1);
      if (layers === 2) {
        waveSeg(wallCx - gap / 2 + 1, wallCx + gap / 2 - 1, midAmp);
      }
      waveSeg(wallRight + 1, earFace - 4, trans);

      /* 墙板 */
      if (layers === 2) {
        drawSlab(g, slab1X, yWallTop, thickPx, yWallBot - yWallTop, material);
        drawSlab(g, slab2X, yWallTop, thickPx, yWallBot - yWallTop, material);
      } else {
        drawSlab(g, slab1X, yWallTop, thickPx, yWallBot - yWallTop, material);
      }

      /* 声源 */
      fillRR(g, 24, 144, 32, 42, 7, '#475569');
      g.beginPath(); g.arc(40, 156, 7, 0, Math.PI * 2); g.fillStyle = '#cbd5e1'; g.fill();
      g.beginPath(); g.arc(40, 172, 4, 0, Math.PI * 2); g.fillStyle = '#cbd5e1'; g.fill();
      g.beginPath(); g.moveTo(56, 154); g.lineTo(74, 142); g.lineTo(74, 188); g.lineTo(56, 176); g.closePath();
      g.fillStyle = '#334155'; g.fill();

      /* 人耳 */
      fillRR(g, earX - 22, 172, 44, 62, 16, '#60a5fa');
      g.beginPath(); g.arc(earX, 150, 17, 0, Math.PI * 2);
      g.fillStyle = '#fcd34d'; g.fill();
      g.strokeStyle = '#d97706'; g.lineWidth = 1.5; g.stroke();
      g.beginPath(); g.arc(earX, 150, 17, Math.PI * 1.05, Math.PI * 1.95);
      g.strokeStyle = '#78350f'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke();
      g.beginPath(); g.arc(earX - 12, 152, 5.5, -1.0, 1.0);
      g.strokeStyle = '#b45309'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(earX + 4, 149, 2, 0, Math.PI * 2); g.fillStyle = '#0f172a'; g.fill();

      /* 墙的文字说明 */
      txt(g, layers === 2 ? '双层 · 中间留空气层' : '单层', wallCx, 78, 12, '#475569', '700', 'center');
      txt(g, MATERIALS[material].name + ' ' + thick + ' cm' + (layers === 2 ? ' × 2' : ''), wallCx, 270, 12, '#475569', '700', 'center');
      txt(g, '声源', 44, 270, 12, '#475569', '700', 'center');
      txt(g, '人耳', earX, 270, 12, '#475569', '700', 'center');

      /* 顶部读数与噪声条 */
      var inside = Math.round(res.inside);
      txt(g, '声源 90 dB', 18, 30, 13, '#334155', '700');
      var inColor = inside >= 80 ? '#ef4444' : inside >= 70 ? '#f59e0b' : '#15803d';
      txt(g, '房间内约 ' + inside + ' dB', w - 18, 30, 13, inColor, '800', 'right');
      fillRR(g, w - 130, 38, 112, 8, 4, '#e2e8f0');
      fillRR(g, w - 130, 38, Math.max(4, 112 * (res.inside / 90)), 8, 4, inColor);
    }

    canvasObj = H.fitCanvas(canvas, draw, 300);

    function update() {
      var res = calc();
      var gr = gradeOf(res.cut);
      materialOut.textContent = MATERIALS[material].name;
      materialV.textContent = MATERIALS[material].name;
      planV.textContent = thick + ' cm · ' + (layers === 2 ? '双层' : '单层');
      insideV.innerHTML = '约 ' + Math.round(res.inside) + ' <small>dB</small>';
      cutV.innerHTML = '约 ' + Math.round(res.cut) + ' <small>dB</small>';
      gradeV.textContent = gr.label;
      gradeV.style.color = gr.color;
      layersOut.textContent = layers === 2 ? '双层' : '单层';
      thickOut.textContent = thick + ' cm';
      setPressed(foamBtn, material === 'foam');
      setPressed(cottonBtn, material === 'cotton');
      setPressed(boardBtn, material === 'board');
      setPressed(singleBtn, layers === 1);
      setPressed(doubleBtn, layers === 2);
      noteEl.textContent = buildNote();
      canvasObj.redraw();
    }
    function selectMaterial(next) { material = next; update(); }
    foamBtn.addEventListener('click', function () { selectMaterial('foam'); });
    cottonBtn.addEventListener('click', function () { selectMaterial('cotton'); });
    boardBtn.addEventListener('click', function () { selectMaterial('board'); });
    thickInput.addEventListener('input', function () {
      thick = H.clamp(Number(thickInput.value) || 3, 1, 6);
      update();
    });
    singleBtn.addEventListener('click', function () { layers = 1; update(); });
    doubleBtn.addEventListener('click', function () { layers = 2; update(); });
    saveBtn.addEventListener('click', function () {
      var res = calc();
      var entry = MATERIALS[material].name + ' ' + thick + ' cm ' + (layers === 2 ? '双层' : '单层') + ' → 房间内约 ' + Math.round(res.inside) + ' dB';
      if (history[history.length - 1] !== entry) history.push(entry);
      if (history.length > 4) history.shift();
      update();
    });
    clearBtn.addEventListener('click', function () {
      history = [];
      update();
    });

    update();
    last = performance.now();
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      time += dt;
      var target = calc().cut;
      shownCut += (target - shownCut) * Math.min(1, dt * 6);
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
