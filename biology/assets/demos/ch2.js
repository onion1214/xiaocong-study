/* 小从同学的生物 · 第 7 章（健康地生活）知识点动画：传染病及其预防、免疫与免疫规划、用药与急救、选择健康的生活方式、健康生活宣传展演 */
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
  function fillRR(g, x, y, w, h, r, fill) { rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); }
  function strokeRR(g, x, y, w, h, r, stroke, width, dash) {
    rr(g, x, y, w, h, r);
    g.strokeStyle = stroke;
    g.lineWidth = width || 1.5;
    if (dash) g.setLineDash(dash);
    g.stroke();
    if (dash) g.setLineDash([]);
  }
  function txt(g, str, x, y, size, fill, weight, align) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = fill || '#334155';
    g.textAlign = align || 'left';
    g.textBaseline = 'alphabetic';
    g.fillText(str, x, y);
  }
  function line(g, x1, y1, x2, y2, color, width, dash) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokeStyle = color;
    g.lineWidth = width || 1.5;
    g.lineCap = 'round';
    if (dash) g.setLineDash(dash);
    g.stroke();
    if (dash) g.setLineDash([]);
  }
  function dot(g, x, y, r, fill) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  function rng(seed) {
    var s = (seed % 2147483646) + 1;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }
  function wrapLines(g, str, maxW) {
    var lines = [], cur = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (cur && g.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function heartPath(g, cx, cy, r) {
    g.beginPath();
    g.moveTo(cx, cy + r * 0.95);
    g.bezierCurveTo(cx - r * 1.65, cy - r * 0.05, cx - r * 0.95, cy - r * 1.15, cx, cy - r * 0.4);
    g.bezierCurveTo(cx + r * 0.95, cy - r * 1.15, cx + r * 1.65, cy - r * 0.05, cx, cy + r * 0.95);
    g.closePath();
  }
  function shieldPath(g, x, y, s) {
    g.beginPath();
    g.moveTo(x, y - s);
    g.lineTo(x + s * 0.82, y - s * 0.62);
    g.lineTo(x + s * 0.82, y + s * 0.12);
    g.quadraticCurveTo(x + s * 0.82, y + s * 0.72, x, y + s);
    g.quadraticCurveTo(x - s * 0.82, y + s * 0.72, x - s * 0.82, y + s * 0.12);
    g.lineTo(x - s * 0.82, y - s * 0.62);
    g.closePath();
  }
  function drawShield(g, x, y, s, color) {
    shieldPath(g, x, y, s);
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = Math.max(1.2, s * 0.16);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - s * 0.32, y);
    g.lineTo(x - s * 0.05, y + s * 0.3);
    g.lineTo(x + s * 0.4, y - s * 0.28);
    g.stroke();
  }
  function drawVirus(g, x, y, r, color, spin, alpha) {
    g.save();
    if (alpha !== undefined) g.globalAlpha = alpha;
    g.translate(x, y);
    g.rotate(spin || 0);
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = Math.max(1.6, r * 0.26);
    g.lineCap = 'round';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      g.beginPath();
      g.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
      g.lineTo(Math.cos(a) * r * 1.42, Math.sin(a) * r * 1.42);
      g.stroke();
      g.beginPath();
      g.arc(Math.cos(a) * r * 1.48, Math.sin(a) * r * 1.48, Math.max(1.3, r * 0.24), 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath();
    g.arc(0, 0, r * 0.9, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(-r * 0.28, -r * 0.28, r * 0.32, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fill();
    if (r > 6.5) {
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(-r * 0.28, -r * 0.02, r * 0.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(r * 0.28, -r * 0.02, r * 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0f172a';
      g.beginPath(); g.arc(-r * 0.24, 0, r * 0.1, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(r * 0.32, 0, r * 0.1, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  function drawAntibody(g, x, y, angle, s, color) {
    g.save();
    g.translate(x, y);
    g.rotate(angle || 0);
    g.strokeStyle = color || '#0d9488';
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-s, 0); g.lineTo(0, 0);
    g.moveTo(0, 0); g.lineTo(s * 0.8, -s * 0.72);
    g.moveTo(0, 0); g.lineTo(s * 0.8, s * 0.72);
    g.stroke();
    g.restore();
  }
  function drawChip(g, cx, cy, text, bg, fg, size) {
    var s = size || 12;
    g.font = '700 ' + s + 'px ' + FONT;
    var w = g.measureText(text).width + 18;
    var h = s + 14;
    fillRR(g, cx - w / 2, cy - h / 2, w, h, h / 2, bg);
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, cx, cy + 0.5);
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    return w;
  }

  /* ============================================================
     1. infection：传染病及其预防
     ============================================================ */
  DEMOS.infection = function (container, ctx) {
    container.innerHTML = [
      "<div class='demo-wrap'>",
        "<canvas id='infection-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='传染病在人群中传播与预防措施的动画'></canvas>",
        "<div class='demo-controls'>",
          "<div class='control' style='flex:1 1 100%'>",
            "<div class='control-head'><span>预防措施（可多选）</span><output id='infection-guard-out'>暂无防护</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-soft btn-sm' id='infection-isolate' aria-pressed='false'>隔离患者</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='infection-mask' aria-pressed='false'>戴口罩</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='infection-wash' aria-pressed='false'>勤洗手</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='infection-vaccine' aria-pressed='false'>接种疫苗</button>",
            "</div>",
          "</div>",
          "<div class='control'>",
            "<div class='control-head'><span>传播过程</span><output id='infection-run-out'>正在传播</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='infection-pause'>暂停</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='infection-reset'>重新开始</button>",
            "</div>",
          "</div>",
        "</div>",
        "<div class='readout' style='margin-top:10px'>",
          "<div class='readout-item'><div class='readout-label'>已感染人数</div><div class='readout-value' id='infection-infected'>1 <small>/ 12 人</small></div></div>",
          "<div class='readout-item'><div class='readout-label'>被挡下的传播</div><div class='readout-value' id='infection-blocked'>0 <small>次</small></div></div>",
          "<div class='readout-item'><div class='readout-label'>每次接触的传播机会</div><div class='readout-value' id='infection-chance'>62 <small>%</small></div></div>",
          "<div class='readout-item'><div class='readout-label'>传染链</div><div class='readout-value' id='infection-chain' style='font-size:14px'>正在传播</div></div>",
        "</div>",
        "<div class='demo-note' id='infection-note' style='font-size:13px'></div>",
      "</div>"
    ].join('');

    var canvas = H.$('#infection-canvas', container);
    var guardOut = H.$('#infection-guard-out', container);
    var runOut = H.$('#infection-run-out', container);
    var pauseBtn = H.$('#infection-pause', container);
    var resetBtn = H.$('#infection-reset', container);
    var noteEl = H.$('#infection-note', container);
    var infectedEl = H.$('#infection-infected', container);
    var blockedEl = H.$('#infection-blocked', container);
    var chanceEl = H.$('#infection-chance', container);
    var chainEl = H.$('#infection-chain', container);
    var guardBtns = {
      isolate: H.$('#infection-isolate', container),
      mask: H.$('#infection-mask', container),
      wash: H.$('#infection-wash', container),
      vaccine: H.$('#infection-vaccine', container)
    };

    var COUNT = 12;
    var BASE_CHANCE = 0.62;
    var people = [];
    var guard = { isolate: false, mask: false, wash: false, vaccine: false };
    var contact = null;
    var contactTimer = 0.9;
    var blocked = 0;
    var paused = false;
    var time = 0;
    var shuffle = 13;
    var rand = rng(shuffle);
    var floaters = [];
    var raf = 0, last = 0, alive = true;
    var canvasObj = null;
    var readoutKey = '';

    function makePeople() {
      people = [];
      for (var i = 0; i < COUNT; i++) people.push({ state: 's', vac: false, flash: 0, block: 0, wob: i * 0.7 });
      people[5].state = 'i';
      if (guard.vaccine) {
        for (var j = 0; j < COUNT; j++) if (people[j].state === 's') people[j].vac = true;
      }
    }
    function infectedCount() {
      var c = 0;
      for (var i = 0; i < COUNT; i++) if (people[i].state === 'i') c++;
      return c;
    }
    function safeCount() { return COUNT - infectedCount(); }
    function chanceNow() {
      return BASE_CHANCE * (guard.mask ? 0.35 : 1) * (guard.wash ? 0.55 : 1) * (guard.vaccine ? 0.2 : 1);
    }
    function guardSummary() {
      var names = [];
      if (guard.isolate) names.push('隔离');
      if (guard.mask) names.push('口罩');
      if (guard.wash) names.push('洗手');
      if (guard.vaccine) names.push('疫苗');
      return names.length ? names.join(' + ') + ' 生效' : '暂无防护';
    }
    function chainText() {
      if (safeCount() === 0) return '没有易感者';
      if (guard.isolate) return '已隔离传染源';
      if (infectedCount() === 0) return '没有传染源';
      return '正在传播';
    }
    function noteText() {
      var parts = [];
      if (guard.isolate) parts.push('隔离患者：把传染源和健康人分开，接触不再发生，传播链被切断。');
      if (guard.mask) parts.push('戴口罩：挡住飞沫，每次接触的传播机会明显下降。');
      if (guard.wash) parts.push('勤洗手：减少接触传播。');
      if (guard.vaccine) parts.push('接种疫苗：易感人群获得免疫力，传播机会大大降低。');
      if (!parts.length) parts.push('传染源、传播途径、易感人群三个环节同时存在，接触就可能被传染。');
      return parts.join('') + ' 切断任何一个环节，传播都会慢下来。';
    }
    function updateUI(force) {
      var inf = infectedCount();
      var p = Math.round(chanceNow() * 100);
      var chain = chainText();
      var key = inf + '|' + p + '|' + blocked + '|' + chain + '|' + guardSummary() + '|' + (paused ? 1 : 0);
      if (!force && key === readoutKey) return;
      readoutKey = key;
      infectedEl.innerHTML = inf + " <small>/ " + COUNT + " 人</small>";
      blockedEl.innerHTML = blocked + " <small>次</small>";
      chanceEl.innerHTML = p + " <small>%</small>";
      chainEl.textContent = chain;
      chainEl.style.color = chain === '正在传播' ? '#b91c1c' : '#15803d';
      guardOut.textContent = guardSummary();
      runOut.textContent = paused ? '已暂停' : '正在传播';
      noteEl.innerHTML = '<strong>提示：</strong>' + noteText();
    }
    function resetAll() {
      shuffle = (shuffle + 37) % 9973;
      rand = rng(shuffle + 11);
      makePeople();
      contact = null;
      contactTimer = 0.9;
      blocked = 0;
      time = 0;
      floaters = [];
      paused = false;
      pauseBtn.textContent = '暂停';
      updateUI(true);
    }
    function applyGuard(key, on) {
      guard[key] = on;
      setPressed(guardBtns[key], on);
      if (key === 'vaccine') {
        for (var i = 0; i < COUNT; i++) if (people[i].state === 's') people[i].vac = on;
      }
      if (key === 'isolate' && on) { contact = null; contactTimer = 0.6; }
      updateUI(true);
    }
    function addFloater(index, text, color) {
      floaters.push({ i: index, text: text, color: color, t: 0 });
    }
    function beginContact() {
      if (guard.isolate) { contactTimer = 0.3; return; }
      var sources = [], targets = [];
      for (var i = 0; i < COUNT; i++) {
        if (people[i].state === 'i') sources.push(i);
        else if (people[i].state === 's') targets.push(i);
      }
      if (!sources.length || !targets.length) { contactTimer = 0.4; return; }
      var from = sources[Math.floor(rand() * sources.length)];
      var to = targets[Math.floor(rand() * targets.length)];
      var willInfect = rand() < chanceNow();
      var by = '';
      if (!willInfect) by = people[to].vac ? 'vaccine' : ((guard.mask || guard.wash) ? 'guard' : '');
      contact = { from: from, to: to, t: 0, dur: 0.8, willInfect: willInfect, by: by };
    }
    function step(dt) {
      if (paused) return;
      time += dt;
      for (var i = 0; i < COUNT; i++) {
        people[i].flash = Math.max(0, people[i].flash - dt * 2.4);
        people[i].block = Math.max(0, people[i].block - dt * 1.9);
      }
      for (var f = floaters.length - 1; f >= 0; f--) {
        floaters[f].t += dt;
        if (floaters[f].t > 1.15) floaters.splice(f, 1);
      }
      if (contact) {
        contact.t += dt;
        if (contact.t >= contact.dur) {
          var to = contact.to;
          if (contact.willInfect) {
            people[to].state = 'i';
            people[to].flash = 1;
            addFloater(to, '被传染', '#dc2626');
          } else if (contact.by === 'vaccine') {
            blocked += 1;
            people[to].block = 1;
            addFloater(to, '疫苗保护', '#15803d');
          } else if (contact.by === 'guard') {
            blocked += 1;
            people[to].block = 1;
            addFloater(to, '防护生效', '#0d9488');
          } else {
            addFloater(to, '这次没传染', '#64748b');
          }
          contact = null;
          contactTimer = 0.5;
        }
      } else {
        contactTimer -= dt;
        if (contactTimer <= 0) {
          if (guard.isolate || safeCount() === 0) contactTimer = 0.35;
          else beginContact();
        }
      }
    }
    function layout(w) {
      var gx0 = 38, gx1 = w - 38;
      var ys = [92, 156, 220];
      var pts = [];
      for (var i = 0; i < COUNT; i++) {
        pts.push({ x: gx0 + (i % 4) * ((gx1 - gx0) / 3), y: ys[Math.floor(i / 4)] });
      }
      return pts;
    }
    function drawPerson(g, x, y, p, t) {
      var infected = p.state === 'i';
      var bob = paused ? 0 : Math.sin(t * 1.6 + p.wob) * 1.2;
      var cy = y + bob;
      if (guard.isolate && infected) {
        fillRR(g, x - 23, cy - 32, 46, 62, 11, 'rgba(59,130,246,0.08)');
        strokeRR(g, x - 23, cy - 32, 46, 62, 11, '#3b82f6', 1.6, [5, 4]);
        dot(g, x - 20, cy - 31, 8, '#3b82f6');
        txt(g, '隔', x - 20, cy - 27, 10, '#ffffff', '700', 'center');
      }
      if (p.flash > 0) {
        g.beginPath();
        g.arc(x, cy - 4, 25 + (1 - p.flash) * 8, 0, Math.PI * 2);
        g.fillStyle = 'rgba(239,68,68,' + (0.22 * p.flash).toFixed(3) + ')';
        g.fill();
      }
      if (p.block > 0) {
        g.beginPath();
        g.arc(x, cy - 4, 25 + p.block * 3, 0, Math.PI * 2);
        g.strokeStyle = 'rgba(13,148,136,' + (0.85 * p.block).toFixed(3) + ')';
        g.lineWidth = 3;
        g.stroke();
      }
      fillRR(g, x - 14, cy - 2, 28, 25, 11, infected ? '#fecdd3' : '#fde68a');
      strokeRR(g, x - 14, cy - 2, 28, 25, 11, infected ? '#ef4444' : '#f59e0b', 1.6);
      dot(g, x, cy - 14, 10, infected ? '#ffe4e6' : '#fff1d6');
      g.beginPath();
      g.arc(x, cy - 14, 10, 0, Math.PI * 2);
      g.strokeStyle = infected ? '#ef4444' : '#f59e0b';
      g.lineWidth = 1.8;
      g.stroke();
      dot(g, x - 3.6, cy - 16, 1.4, '#334155');
      dot(g, x + 3.6, cy - 16, 1.4, '#334155');
      if (guard.mask) {
        fillRR(g, x - 7, cy - 13.5, 14, 6, 2.5, '#93c5fd');
        line(g, x - 7, cy - 11, x - 10, cy - 13, '#60a5fa', 1.2);
        line(g, x + 7, cy - 11, x + 10, cy - 13, '#60a5fa', 1.2);
      } else if (infected) {
        dot(g, x, cy - 9, 2.2, '#b91c1c');
      } else {
        g.beginPath();
        g.arc(x, cy - 10.5, 3, 0.25 * Math.PI, 0.75 * Math.PI);
        g.strokeStyle = '#b45309';
        g.lineWidth = 1.4;
        g.lineCap = 'round';
        g.stroke();
      }
      if (p.vac) drawShield(g, x + 13, cy - 27, 7, '#16a34a');
    }
    function drawContact(g, pts, t) {
      if (!contact) return;
      var a = pts[contact.from], b = pts[contact.to];
      var x1 = a.x, y1 = a.y - 2, x2 = b.x, y2 = b.y - 2;
      var k = Math.min(1, contact.t / contact.dur);
      line(g, x1, y1, x2, y2, 'rgba(220,38,38,0.38)', 2, [5, 5]);
      for (var j = 0; j < 3; j++) {
        var u = mod(k + j * 0.33, 1);
        drawVirus(g, x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 4.6, '#dc2626', t * 1.5 + j, 0.95);
      }
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var pts = layout(w);
      var labels = [
        ['传染源', guard.isolate ? '#dcfce7' : '#fee2e2', guard.isolate ? '#15803d' : '#b91c1c'],
        ['传播途径', (guard.mask || guard.wash) ? '#dcfce7' : '#fef3c7', (guard.mask || guard.wash) ? '#15803d' : '#b45309'],
        ['易感人群', guard.vaccine ? '#dcfce7' : '#dbeafe', guard.vaccine ? '#15803d' : '#1d4ed8']
      ];
      g.font = '700 12px ' + FONT;
      var ws = labels.map(function (l) { return g.measureText(l[0]).width + 18; });
      var gap = 18;
      var total = ws[0] + ws[1] + ws[2] + gap * 2;
      var cx = Math.max(12, (w - total) / 2);
      for (var i = 0; i < 3; i++) {
        drawChip(g, cx + ws[i] / 2, 24, labels[i][0], labels[i][1], labels[i][2], 12);
        cx += ws[i];
        if (i < 2) {
          line(g, cx + 4, 24, cx + gap - 4, 24, '#94a3b8', 1.6);
          g.beginPath();
          g.moveTo(cx + gap - 6, 20.5); g.lineTo(cx + gap - 2, 24); g.lineTo(cx + gap - 6, 27.5);
          g.fillStyle = '#94a3b8';
          g.fill();
          cx += gap;
        }
      }
      fillRR(g, 10, 56, w - 20, 208, 16, '#ffffff');
      strokeRR(g, 10, 56, w - 20, 208, 16, '#e2e8f0', 1.2);
      for (var pi = 0; pi < COUNT; pi++) drawPerson(g, pts[pi].x, pts[pi].y + 4, people[pi], time + pi * 0.2);
      if (contact) drawContact(g, pts, time);
      for (var f = 0; f < floaters.length; f++) {
        var fl = floaters[f], p = pts[fl.i] || pts[0];
        var k = fl.t / 1.15;
        g.save();
        g.globalAlpha = Math.max(0, 1 - k * k);
        txt(g, fl.text, p.x, p.y - 34 - k * 12, 12, fl.color, '700', 'center');
        g.restore();
      }
      /* 图例 */
      var lx = 16, ly = 286;
      dot(g, lx + 5, ly - 4, 5, '#ef4444');
      txt(g, '已感染', lx + 14, ly, 11, '#64748b', '600');
      lx += 14 + g.measureText('已感染').width + 10;
      dot(g, lx + 5, ly - 4, 5, '#f59e0b');
      txt(g, '易感', lx + 14, ly, 11, '#64748b', '600');
      lx += 14 + g.measureText('易感').width + 10;
      drawShield(g, lx + 5, ly - 5, 5.5, '#16a34a');
      txt(g, '已接种', lx + 14, ly, 11, '#64748b', '600');
      lx += 14 + g.measureText('已接种').width + 10;
      strokeRR(g, lx, ly - 11, 11, 11, 3, '#3b82f6', 1.4, [2.5, 2]);
      txt(g, '隔离', lx + 15, ly, 11, '#64748b', '600');
    }
    resetAll();
    canvasObj = H.fitCanvas(canvas, draw, 300);
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.textContent = paused ? '继续' : '暂停';
      updateUI(true);
    });
    resetBtn.addEventListener('click', function () { resetAll(); });
    Object.keys(guardBtns).forEach(function (key) {
      guardBtns[key].addEventListener('click', function () { applyGuard(key, !guard[key]); });
    });
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      step(dt);
      updateUI(false);
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      if (canvasObj) canvasObj.destroy();
    };
  };

  /* ============================================================
     2. immune：免疫与免疫规划
     ============================================================ */
  DEMOS.immune = function (container, ctx) {
    container.innerHTML = [
      "<div class='demo-wrap'>",
        "<canvas id='immune-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='人体三道防线阻挡病原体的动画'></canvas>",
        "<div class='demo-controls'>",
          "<div class='control' style='flex:1 1 100%'>",
            "<div class='control-head'><span>免疫类型</span><output id='immune-mode-out'>非特异性免疫</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='immune-mode-innate' aria-pressed='true'>非特异性免疫</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='immune-mode-adaptive' aria-pressed='false'>特异性免疫</button>",
            "</div>",
          "</div>",
          "<div class='control' id='immune-skin-ctrl'>",
            "<div class='control-head'><span>皮肤和黏膜</span><output id='immune-skin-out'>有破损</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='immune-skin-broken' aria-pressed='true'>有破损</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='immune-skin-intact' aria-pressed='false'>完好</button>",
            "</div>",
          "</div>",
          "<div class='control'>",
            "<div class='control-head'><span>操作</span><output id='immune-act-out'>待命</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-soft btn-sm' id='immune-vaccine'>接种疫苗</button>",
              "<button type='button' class='btn btn-primary btn-sm' id='immune-release'>放出病原体</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='immune-reset'>重新开始</button>",
            "</div>",
          "</div>",
        "</div>",
        "<div class='readout' style='margin-top:10px'>",
          "<div class='readout-item'><div class='readout-label' id='immune-r1-label'>皮肤黏膜挡住</div><div class='readout-value' id='immune-r1'>0 <small>个</small></div></div>",
          "<div class='readout-item'><div class='readout-label' id='immune-r2-label'>吞噬细胞清除</div><div class='readout-value' id='immune-r2'>0 <small>个</small></div></div>",
          "<div class='readout-item'><div class='readout-label' id='immune-r3-label'>突破防线</div><div class='readout-value' id='immune-r3'>0 <small>个</small></div></div>",
          "<div class='readout-item'><div class='readout-label' id='immune-r4-label'>皮肤状态</div><div class='readout-value' id='immune-r4'>有破损</div></div>",
        "</div>",
        "<div class='demo-note' id='immune-note' style='font-size:13px'></div>",
      "</div>"
    ].join('');

    var canvas = H.$('#immune-canvas', container);
    var modeOut = H.$('#immune-mode-out', container);
    var modeInnateBtn = H.$('#immune-mode-innate', container);
    var modeAdaptiveBtn = H.$('#immune-mode-adaptive', container);
    var skinCtrl = H.$('#immune-skin-ctrl', container);
    var skinOut = H.$('#immune-skin-out', container);
    var skinBrokenBtn = H.$('#immune-skin-broken', container);
    var skinIntactBtn = H.$('#immune-skin-intact', container);
    var actOut = H.$('#immune-act-out', container);
    var vaccineBtn = H.$('#immune-vaccine', container);
    var releaseBtn = H.$('#immune-release', container);
    var resetBtn = H.$('#immune-reset', container);
    var noteEl = H.$('#immune-note', container);
    var r1 = H.$('#immune-r1', container), r2 = H.$('#immune-r2', container), r3 = H.$('#immune-r3', container), r4 = H.$('#immune-r4', container);
    var r1Label = H.$('#immune-r1-label', container), r2Label = H.$('#immune-r2-label', container), r3Label = H.$('#immune-r3-label', container), r4Label = H.$('#immune-r4-label', container);

    var mode = 'innate';
    var skinBroken = true;
    var germs = [];
    var phagocytes = [];
    var antibodies = [];
    var bursts = [];
    var floaters = [];
    var time = 0;
    var autoTimer = 1.1;
    var delayTimer = 0;
    var prodTimer = 0;
    var memory = false;
    var learnCount = 0;
    var wallCount = 0, eatCount = 0, breachInnate = 0, neutralCount = 0, breachAdaptive = 0;
    var vaccineT = 0;
    var memoryGlow = 0;
    var rand = rng(20260707);
    var raf = 0, last = 0, alive = true;
    var canvasObj = null;
    var readoutKey = '';

    function geoInnate(w) {
      var wallX = Math.max(64, w * 0.26);
      var zone2End = Math.min(w - 62, Math.max(wallX + 86, w * 0.64));
      return { wallX: wallX, zone2End: zone2End };
    }
    function geoAdaptive(w) {
      return { bx: w * 0.42, mx: w * 0.62, cellY: 224 };
    }
    function germY(gm) { return gm.y + Math.sin(time * 2.2 + gm.phase) * 5; }
    function addBurst(x, y, color) { bursts.push({ x: x, y: y, t: 0, dur: 0.55, color: color }); }
    function addFloater(x, y, text, color) {
      for (var i = 0; i < floaters.length; i++) {
        if (floaters[i].text === text && floaters[i].t < 0.55) return;
      }
      floaters.push({ x: x, y: y, text: text, color: color, t: 0 });
    }
    function stepFx(dt) {
      for (var i = bursts.length - 1; i >= 0; i--) { bursts[i].t += dt; if (bursts[i].t > bursts[i].dur) bursts.splice(i, 1); }
      for (var f = floaters.length - 1; f >= 0; f--) { floaters[f].t += dt; if (floaters[f].t > 1.15) floaters.splice(f, 1); }
      if (memoryGlow > 0) memoryGlow = Math.max(0, memoryGlow - dt);
      if (vaccineT > 0) vaccineT = Math.max(0, vaccineT - dt);
    }
    function makePhagocytes(w) {
      var q = geoInnate(w);
      var span = q.zone2End - q.wallX;
      phagocytes = [];
      for (var i = 0; i < 3; i++) {
        var hx = q.wallX + 22 + i * Math.max(20, (span - 44) / 2);
        var hy = 104 + i * 58;
        phagocytes.push({ x: hx, y: hy, phase: i * 1.9, cool: 0, flash: 0 });
      }
    }
    function spawnGerm() {
      if (mode === 'innate') {
        var palette = ['#dc2626', '#9333ea', '#0d9488', '#ea580c'];
        germs.push({ x: -14, y: 90 + rand() * 144, r: 8 + rand() * 2, color: palette[Math.floor(rand() * palette.length)], phase: rand() * 6.28, speed: 26 + rand() * 8, dead: false, fade: 1, neutral: false, neutralT: 0, spin: rand() * 6.28, learned: false });
      } else {
        germs.push({ x: -16, y: 90 + rand() * 96, r: 9.5, color: '#dc2626', phase: rand() * 6.28, speed: 32 + rand() * 6, dead: false, fade: 1, neutral: false, neutralT: 0, spin: rand() * 6.28, learned: false });
      }
    }
    function spawnAntibody(w, q) {
      var fromMemory = memory && rand() < 0.5;
      var sx = fromMemory ? q.mx + (rand() - 0.5) * 12 : q.bx + (rand() - 0.5) * 16;
      var sy = q.cellY - 18;
      antibodies.push({ x: sx, y: sy, angle: -Math.PI / 2 + (rand() - 0.5) * 1.6, life: 5 });
    }
    function stepInnate(dt, w) {
      var q = geoInnate(w);
      autoTimer -= dt;
      if (autoTimer <= 0) { autoTimer = 2.6; spawnGerm(); }
      for (var i = germs.length - 1; i >= 0; i--) {
        var gm = germs[i];
        if (gm.dead) { gm.fade -= dt * 4; if (gm.fade <= 0) germs.splice(i, 1); continue; }
        gm.x += gm.speed * dt;
        var gy = germY(gm);
        if (gm.x > q.zone2End - 2) {
          breachInnate++;
          addBurst(q.zone2End, gy, '#ef4444');
          addFloater(q.zone2End, gy - 14, '进入体内', '#dc2626');
          gm.dead = true;
          gm.fade = 1;
          gm.x = q.zone2End;
          continue;
        }
        if (!skinBroken && gm.x + gm.r + 2 >= q.wallX - 5) {
          wallCount++;
          addBurst(q.wallX - 4, gy, '#0d9488');
          if (wallCount <= 5 || wallCount % 5 === 0) addFloater(q.wallX, gy - 14, '被挡住', '#0d9488');
          gm.dead = true;
          gm.fade = 1;
          gm.x = q.wallX - 8;
        }
      }
      for (var p = 0; p < phagocytes.length; p++) {
        var ph = phagocytes[p];
        ph.cool = Math.max(0, ph.cool - dt);
        ph.flash = Math.max(0, ph.flash - dt * 2);
        var span = q.zone2End - q.wallX;
        var hx = q.wallX + 22 + p * Math.max(20, (span - 44) / 2);
        var hy = 104 + p * 58;
        var best = null, bd = 1e9;
        if (ph.cool <= 0) {
          for (var k = 0; k < germs.length; k++) {
            var g2 = germs[k];
            if (g2.dead || g2.neutral) continue;
            if (g2.x < q.wallX - 8 || g2.x > q.zone2End - 6) continue;
            var d = Math.hypot(g2.x - ph.x, germY(g2) - ph.y);
            if (d < bd) { bd = d; best = g2; }
          }
        }
        if (best) {
          var dx = best.x - ph.x, dy = germY(best) - ph.y;
          var dist = Math.hypot(dx, dy) || 1;
          var stepLen = 58 * dt;
          if (dist > 1) { ph.x += dx / dist * Math.min(stepLen, dist); ph.y += dy / dist * Math.min(stepLen, dist); }
          if (dist < 13 + best.r) {
            best.dead = true;
            best.fade = 1;
            eatCount++;
            ph.cool = 1.05;
            ph.flash = 1;
            addBurst(best.x, germY(best), '#7c3aed');
            addFloater(best.x, germY(best) - 16, '被吞噬', '#7c3aed');
          }
        } else {
          ph.x += (hx - ph.x) * Math.min(1, dt * 1.8);
          ph.y += (hy - ph.y) * Math.min(1, dt * 1.8);
        }
        ph.x = H.clamp(ph.x, q.wallX + 14, q.zone2End - 12);
        ph.y = H.clamp(ph.y, 88, 246);
      }
    }
    function stepAdaptive(dt, w) {
      var q = geoAdaptive(w);
      var active = 0;
      for (var i = germs.length - 1; i >= 0; i--) {
        var gm = germs[i];
        if (gm.dead) { gm.fade -= dt * 4; if (gm.fade <= 0) germs.splice(i, 1); continue; }
        if (gm.neutral) {
          gm.neutralT += dt;
          if (gm.neutralT > 1.25) { gm.dead = true; gm.fade = 1; }
          continue;
        }
        gm.x += gm.speed * dt;
        gm.spin += dt * 0.8;
        if (gm.x > w - 24) {
          breachAdaptive++;
          addBurst(w - 24, germY(gm), '#ef4444');
          addFloater(w - 34, germY(gm) - 14, '突破防线', '#dc2626');
          gm.dead = true;
          gm.fade = 1;
          continue;
        }
        active++;
      }
      if (active > 0) {
        delayTimer = Math.max(0, delayTimer - dt);
        if (delayTimer <= 0) {
          prodTimer -= dt;
          if (prodTimer <= 0) {
            prodTimer = memory ? 0.17 : 0.36;
            spawnAntibody(w, q);
          }
        }
      }
      for (var a = antibodies.length - 1; a >= 0; a--) {
        var ab = antibodies[a];
        ab.life -= dt;
        var target = null, bd = 1e9;
        for (var k = 0; k < germs.length; k++) {
          var g2 = germs[k];
          if (g2.dead || g2.neutral) continue;
          var d = Math.hypot(g2.x - ab.x, germY(g2) - ab.y);
          if (d < bd) { bd = d; target = g2; }
        }
        if (target) {
          var dx = target.x - ab.x, dy = germY(target) - ab.y;
          var dist = Math.hypot(dx, dy) || 1;
          var stepLen = 130 * dt;
          ab.angle = Math.atan2(dy, dx);
          if (dist <= stepLen + 8) {
            target.neutral = true;
            target.neutralT = 0;
            neutralCount++;
            addBurst(target.x, germY(target), '#0d9488');
            addFloater(target.x, germY(target) - 16, '抗体结合', '#0d9488');
            if (!memory && !target.learned) {
              target.learned = true;
              learnCount++;
              if (learnCount >= 2) {
                memory = true;
                memoryGlow = 1.4;
                addFloater(q.mx, q.cellY - 36, '记忆细胞形成', '#15803d');
              }
            }
            antibodies.splice(a, 1);
            continue;
          }
          ab.x += dx / dist * stepLen;
          ab.y += dy / dist * stepLen;
        } else {
          ab.x += Math.cos(ab.angle) * 80 * dt;
          ab.y += Math.sin(ab.angle) * 80 * dt;
          if (ab.life <= 0 || ab.x > w + 20 || ab.x < -20 || ab.y < 40 || ab.y > 290) { antibodies.splice(a, 1); continue; }
        }
      }
    }
    function updateReadouts(force) {
      var key = mode + '|' + wallCount + '|' + eatCount + '|' + breachInnate + '|' + neutralCount + '|' + breachAdaptive + '|' + (memory ? 1 : 0) + '|' + (skinBroken ? 1 : 0);
      if (!force && key === readoutKey) return;
      readoutKey = key;
      if (mode === 'innate') {
        r1Label.textContent = '皮肤黏膜挡住';
        r1.innerHTML = wallCount + " <small>个</small>"; r1.style.fontSize = '17px'; r1.style.color = '#0f172a';
        r2Label.textContent = '吞噬细胞清除';
        r2.innerHTML = eatCount + " <small>个</small>"; r2.style.fontSize = '17px'; r2.style.color = '#0f172a';
        r3Label.textContent = '突破防线';
        r3.innerHTML = breachInnate + " <small>个</small>"; r3.style.fontSize = '17px'; r3.style.color = breachInnate ? '#dc2626' : '#0f172a';
        r4Label.textContent = '皮肤状态';
        r4.textContent = skinBroken ? '有破损' : '完好'; r4.style.fontSize = '14px'; r4.style.color = skinBroken ? '#b45309' : '#15803d';
      } else {
        r1Label.textContent = '抗体中和';
        r1.innerHTML = neutralCount + " <small>个</small>"; r1.style.fontSize = '17px'; r1.style.color = '#0f172a';
        r2Label.textContent = '记忆细胞';
        r2.textContent = memory ? '已建立' : '未建立'; r2.style.fontSize = '14px'; r2.style.color = memory ? '#15803d' : '#64748b';
        r3Label.textContent = '当前应答';
        r3.textContent = memory ? '记忆应答（更快）' : '首次应答（较慢）'; r3.style.fontSize = '14px'; r3.style.color = memory ? '#15803d' : '#b45309';
        r4Label.textContent = '突破防线';
        r4.innerHTML = breachAdaptive + " <small>个</small>"; r4.style.fontSize = '17px'; r4.style.color = breachAdaptive ? '#dc2626' : '#0f172a';
      }
    }
    function updateNote() {
      if (mode === 'innate') {
        noteEl.innerHTML = '<strong>非特异性免疫：</strong>皮肤和黏膜是“第一道防线”，体液中的杀菌物质和吞噬细胞是“第二道防线”。它们人生来就有，对多种病原体都起作用，不针对某一种病原体。把皮肤和黏膜切换成“完好”，病原体就会被挡在身体外面；有破损时，吞噬细胞在体液里追着病原体吞噬。';
      } else {
        noteEl.innerHTML = '<strong>特异性免疫：</strong>病原体表面的抗原，会被 B 细胞产生的抗体专门识别并结合，病原体被清除后，身体还会留下记忆细胞。接种疫苗，就是让身体提前认识抗原、建立记忆；同样的病原体再来时，抗体产生得更快、更多。';
      }
    }
    function enterMode(next) {
      mode = next;
      setPressed(modeInnateBtn, mode === 'innate');
      setPressed(modeAdaptiveBtn, mode === 'adaptive');
      modeOut.textContent = mode === 'innate' ? '非特异性免疫' : '特异性免疫';
      germs = []; antibodies = []; bursts = []; floaters = [];
      autoTimer = 1.0;
      delayTimer = 0; prodTimer = 0; vaccineT = 0; memoryGlow = 0;
      skinCtrl.style.display = mode === 'innate' ? '' : 'none';
      if (mode === 'innate') {
        wallCount = 0; eatCount = 0; breachInnate = 0;
        makePhagocytes(canvasObj ? canvasObj.width : 340);
        actOut.textContent = '皮肤和吞噬细胞待命';
      } else {
        neutralCount = 0; breachAdaptive = 0; learnCount = 0;
        actOut.textContent = memory ? '记忆细胞待命' : '等待病原体';
      }
      readoutKey = '';
      updateReadouts(true);
      updateNote();
    }
    function setSkin(broken) {
      skinBroken = broken;
      setPressed(skinBrokenBtn, broken);
      setPressed(skinIntactBtn, !broken);
      skinOut.textContent = broken ? '有破损' : '完好';
      updateReadouts(true);
    }
    function drawPhagocyte(g, ph, t) {
      var R = 13 + ph.flash * 2.5;
      g.beginPath();
      for (var k = 0; k <= 24; k++) {
        var a = k / 24 * Math.PI * 2;
        var rr2 = R + Math.sin(a * 5 + t * 2.6 + ph.phase) * 2.2;
        var px = ph.x + Math.cos(a) * rr2, py = ph.y + Math.sin(a) * rr2;
        if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.fillStyle = ph.cool > 0 ? '#ddd6fe' : '#ede9fe';
      g.fill();
      g.strokeStyle = '#8b5cf6';
      g.lineWidth = 1.8;
      g.stroke();
      dot(g, ph.x - 2.5 + Math.sin(t * 1.3 + ph.phase) * 1.5, ph.y + 1, 4.6, '#a78bfa');
      dot(g, ph.x - 3.5, ph.y - 0.5, 1.2, '#4c1d95');
      dot(g, ph.x + 1.5, ph.y - 0.5, 1.2, '#4c1d95');
    }
    function drawBCell(g, x, y, r, fill, stroke, nucleus, t, glow, inner) {
      if (glow) {
        g.beginPath();
        g.arc(x, y, r + 5 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2);
        g.strokeStyle = 'rgba(37,99,235,0.18)';
        g.lineWidth = 4;
        g.stroke();
      }
      dot(g, x, y, r, fill);
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.strokeStyle = stroke;
      g.lineWidth = 2.2;
      g.stroke();
      if (inner) {
        txt(g, inner, x, y + 4.5, 13, '#166534', '800', 'center');
      } else {
        g.beginPath();
        g.arc(x - r * 0.18, y - r * 0.1, r * 0.36, 0, Math.PI * 2);
        g.fillStyle = nucleus;
        g.fill();
        dot(g, x - r * 0.32, y - r * 0.24, r * 0.14, 'rgba(255,255,255,0.55)');
      }
    }
    function drawFx(g, w) {
      for (var i = 0; i < bursts.length; i++) {
        var b = bursts[i], k = b.t / b.dur;
        g.save();
        g.globalAlpha = Math.max(0, 1 - k);
        g.beginPath();
        g.arc(b.x, b.y, 5 + k * 20, 0, Math.PI * 2);
        g.strokeStyle = b.color;
        g.lineWidth = 2.5;
        g.stroke();
        g.restore();
      }
      for (var f = 0; f < floaters.length; f++) {
        var fl = floaters[f], kk = fl.t / 1.15;
        g.save();
        g.globalAlpha = Math.max(0, 1 - kk * kk);
        txt(g, fl.text, H.clamp(fl.x, 42, w - 42), fl.y - kk * 14, 12, fl.color, '700', 'center');
        g.restore();
      }
    }
    function drawInnate(g, w, h) {
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var q = geoInnate(w);
      var top = 72, bottom = 262;
      fillRR(g, 10, top, q.wallX - 10, bottom - top, 12, '#f0fdf4');
      fillRR(g, q.wallX, top, q.zone2End - q.wallX, bottom - top, 12, '#eff6ff');
      fillRR(g, q.zone2End, top, w - q.zone2End - 10, bottom - top, 12, '#fff1f2');
      txt(g, '非特异性免疫：第一、二道防线', 16, 24, 14, '#0f172a', '800');
      txt(g, '人生来就有，对多种病原体都起作用', 16, 45, 12, '#64748b', '600');
      if (skinBroken) {
        g.save();
        g.globalAlpha = 0.35;
        fillRR(g, q.wallX - 5, top + 4, 10, bottom - top - 8, 5, '#fca5a5');
        g.restore();
        strokeRR(g, q.wallX - 5, top + 4, 10, bottom - top - 8, 5, '#f87171', 1.6, [5, 4]);
        for (var c = 0; c < 3; c++) {
          var cy = 102 + c * 54;
          g.beginPath();
          g.moveTo(q.wallX - 9, cy); g.lineTo(q.wallX + 3, cy + 7); g.lineTo(q.wallX - 4, cy + 14); g.lineTo(q.wallX + 8, cy + 21);
          g.strokeStyle = '#ef4444';
          g.lineWidth = 1.8;
          g.lineCap = 'round';
          g.stroke();
        }
        txt(g, '破损', q.wallX, top - 6, 11, '#dc2626', '700', 'center');
      } else {
        fillRR(g, q.wallX - 6, top + 2, 12, bottom - top - 4, 6, '#fecaca');
        strokeRR(g, q.wallX - 6, top + 2, 12, bottom - top - 4, 6, '#f87171', 1.8);
        g.save();
        rr(g, q.wallX - 6, top + 2, 12, bottom - top - 4, 6);
        g.clip();
        for (var yy = top + 18; yy < bottom; yy += 16) line(g, q.wallX - 6, yy, q.wallX + 6, yy, 'rgba(185,28,28,0.3)', 1);
        line(g, q.wallX, top, q.wallX, bottom, 'rgba(185,28,28,0.3)', 1);
        g.restore();
        txt(g, '完好', q.wallX, top - 6, 11, '#15803d', '700', 'center');
      }
      for (var p = 0; p < phagocytes.length; p++) drawPhagocyte(g, phagocytes[p], time + p);
      for (var i = 0; i < germs.length; i++) {
        var gm = germs[i];
        var alpha = gm.dead ? Math.max(0, gm.fade) : 1;
        drawVirus(g, gm.x, germY(gm), gm.r, gm.color, gm.spin + time * 0.6, alpha);
      }
      drawFx(g, w);
      txt(g, '体外', 16, 90, 11, '#64748b', '600');
      txt(g, '皮肤黏膜', q.wallX, 287, 11, '#b91c1c', '700', 'center');
      txt(g, '吞噬细胞', (q.wallX + q.zone2End) / 2, 287, 11, '#1d4ed8', '700', 'center');
      txt(g, '体内', (q.zone2End + w - 10) / 2, 287, 11, '#64748b', '600', 'center');
    }
    function drawAdaptive(g, w, h) {
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var q = geoAdaptive(w);
      fillRR(g, 10, 60, w - 20, 184, 16, '#ffffff');
      strokeRR(g, 10, 60, w - 20, 184, 16, '#e2e8f0', 1.2);
      txt(g, '特异性免疫：第三道防线', 16, 24, 14, '#0f172a', '800');
      txt(g, '抗体专门识别抗原，与它结合后清除病原体', 16, 45, 12, '#64748b', '600');
      if (vaccineT > 0) {
        var k = 1 - vaccineT / 1.5;
        for (var v = 0; v < 4; v++) {
          var u = H.clamp(k * 1.4 - v * 0.12, 0, 1);
          if (u <= 0.02 || u >= 0.98) continue;
          var x0 = 26 + v * 6, y0 = 252, x1 = q.bx, y1 = q.cellY;
          var mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 46;
          var px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
          var py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
          dot(g, px, py, 4.5, '#2563eb');
        }
        txt(g, '疫苗抗原', 16, 274, 11, '#2563eb', '700');
      }
      drawBCell(g, q.bx, q.cellY, 16, '#dbeafe', '#2563eb', '#60a5fa', time, vaccineT > 0 || memoryGlow > 0, '');
      txt(g, 'B细胞', q.bx, 262, 12, '#1e40af', '700', 'center');
      if (memory) {
        var glow = memoryGlow > 0 ? Math.abs(Math.sin(memoryGlow * 10)) * 2 : 0;
        g.beginPath();
        g.arc(q.mx, q.cellY, 19 + glow, 0, Math.PI * 2);
        g.fillStyle = 'rgba(22,163,74,0.12)';
        g.fill();
        drawBCell(g, q.mx, q.cellY, 14, '#dcfce7', '#16a34a', '#86efac', time + 1, false, '记');
        txt(g, '记忆细胞', q.mx, 262, 12, '#15803d', '700', 'center');
      } else {
        g.beginPath();
        g.arc(q.mx, q.cellY, 14, 0, Math.PI * 2);
        g.setLineDash([4, 4]);
        g.strokeStyle = '#cbd5e1';
        g.lineWidth = 2;
        g.stroke();
        g.setLineDash([]);
        txt(g, '?', q.mx, q.cellY + 5, 14, '#94a3b8', '700', 'center');
        txt(g, '记忆细胞', q.mx, 262, 12, '#94a3b8', '600', 'center');
      }
      for (var a = 0; a < antibodies.length; a++) {
        var ab = antibodies[a];
        drawAntibody(g, ab.x, ab.y, ab.angle, 8, '#0d9488');
      }
      for (var i = 0; i < germs.length; i++) {
        var gm = germs[i];
        var alpha = gm.dead ? Math.max(0, gm.fade) : 1;
        if (gm.neutral) alpha *= Math.max(0, 1 - Math.max(0, gm.neutralT - 0.45) / 0.8);
        drawVirus(g, gm.x, germY(gm), gm.r, gm.neutral ? '#64748b' : gm.color, gm.spin + time * 0.5, alpha);
        if (gm.neutral) {
          drawAntibody(g, gm.x - 6, germY(gm) - 8, Math.PI * 0.75, 6, '#0d9488');
          drawAntibody(g, gm.x + 7, germY(gm) + 6, -Math.PI * 0.25, 6, '#0d9488');
        }
      }
      drawFx(g, w);
      var msg, col;
      if (vaccineT > 0) { msg = '疫苗让身体提前认识抗原，产生记忆细胞'; col = '#2563eb'; }
      else if (memory) { msg = '有记忆细胞：再次遇到，抗体来得更快'; col = '#15803d'; }
      else { msg = '首次遇到：需要时间识别并产生抗体'; col = '#b45309'; }
      txt(g, msg, w / 2, 287, 11, col, '700', 'center');
    }
    function draw(g, w, h) {
      if (mode === 'innate') drawInnate(g, w, h);
      else drawAdaptive(g, w, h);
    }
    canvasObj = H.fitCanvas(canvas, draw, 300);
    modeInnateBtn.addEventListener('click', function () { if (mode !== 'innate') enterMode('innate'); });
    modeAdaptiveBtn.addEventListener('click', function () { if (mode !== 'adaptive') enterMode('adaptive'); });
    skinBrokenBtn.addEventListener('click', function () { setSkin(true); });
    skinIntactBtn.addEventListener('click', function () { setSkin(false); });
    releaseBtn.addEventListener('click', function () {
      if (mode === 'innate') {
        for (var i = 0; i < 3; i++) spawnGerm();
        actOut.textContent = '病原体进入';
      } else {
        for (var j = 0; j < 6; j++) {
          spawnGerm();
          var gj = germs[germs.length - 1];
          gj.y = 90 + (j + 0.25 + rand() * 0.5) / 6 * 96;
          gj.x = -16 - (j % 3) * 14;
        }
        delayTimer = memory ? 0.25 : 2.3;
        prodTimer = 0;
        actOut.textContent = memory ? '记忆应答启动' : '免疫细胞识别中';
      }
      updateReadouts(true);
    });
    vaccineBtn.addEventListener('click', function () {
      if (mode !== 'adaptive') enterMode('adaptive');
      memory = true;
      memoryGlow = 1.8;
      vaccineT = 1.5;
      if (germs.length) delayTimer = Math.min(delayTimer, 0.25);
      actOut.textContent = '疫苗建立免疫记忆';
      updateReadouts(true);
    });
    resetBtn.addEventListener('click', function () {
      memory = false;
      memoryGlow = 0;
      vaccineT = 0;
      learnCount = 0;
      germs = []; antibodies = []; bursts = []; floaters = [];
      enterMode(mode);
    });
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      stepFx(dt);
      if (mode === 'innate') stepInnate(dt, canvasObj.width);
      else stepAdaptive(dt, canvasObj.width);
      updateReadouts(false);
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    enterMode('innate');
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      if (canvasObj) canvasObj.destroy();
    };
  };

  /* ============================================================
     3. medicine：用药与急救
     ============================================================ */
  DEMOS.medicine = function (container, ctx) {
    container.innerHTML = [
      "<div class='demo-wrap'>",
        "<canvas id='medicine-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='安全用药与急救步骤的动画'></canvas>",
        "<div class='demo-controls'>",
          "<div class='control'>",
            "<div class='control-head'><span>场景</span><output id='medicine-scene-out'>安全用药</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='medicine-scene-safe' aria-pressed='true'>安全用药</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='medicine-scene-first' aria-pressed='false'>急救</button>",
            "</div>",
          "</div>",
          "<div class='control' id='medicine-exp-ctrl'>",
            "<div class='control-head'><span>药品有效期</span><output id='medicine-exp-out'>在有效期内</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='medicine-exp-ok' aria-pressed='true'>在有效期内</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='medicine-exp-bad' aria-pressed='false'>已过期</button>",
            "</div>",
          "</div>",
          "<div class='control' id='medicine-dose-ctrl'>",
            "<div class='control-head'><span>每次服用片数（说明书：1 片）</span><output id='medicine-dose-out'>1 片</output></div>",
            "<input type='range' id='medicine-dose' min='1' max='4' step='1' value='1' aria-label='每次服用片数'>",
          "</div>",
          "<div class='control' id='medicine-take-ctrl'>",
            "<div class='control-head'><span>今天的服药记录</span><output id='medicine-take-out'>还没服用</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='medicine-take'>服药 1 片</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='medicine-safe-reset'>重置</button>",
            "</div>",
          "</div>",
          "<div class='control' id='medicine-step-ctrl' style='display:none;flex:1 1 100%'>",
            "<div class='control-head'><span>急救步骤</span><output id='medicine-step-out'>1 / 4 判断意识与呼吸</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-soft btn-sm' id='medicine-prev'>上一步</button>",
              "<button type='button' class='btn btn-primary btn-sm' id='medicine-next'>下一步</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='medicine-restart'>从头开始</button>",
            "</div>",
          "</div>",
          "<div class='control' id='medicine-cpr-ctrl' style='display:none'>",
            "<div class='control-head'><span>胸外按压频率</span><output id='medicine-freq-out'>110 次/分 · 合适</output></div>",
            "<input type='range' id='medicine-freq' min='60' max='140' step='5' value='110' aria-label='胸外按压频率'>",
            "<div class='btn-row' style='margin-top:6px'>",
              "<button type='button' class='btn btn-primary btn-sm' id='medicine-cpr-toggle'>暂停按压</button>",
            "</div>",
          "</div>",
          "<div class='control' id='medicine-stop-ctrl' style='display:none'>",
            "<div class='control-head'><span>止血操作</span><output id='medicine-stop-out'>正在出血</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='medicine-stop-btn'>加压止血</button>",
            "</div>",
          "</div>",
        "</div>",
        "<div class='readout' style='margin-top:10px'>",
          "<div class='readout-item'><div class='readout-label' id='medicine-r1-label'>说明书用量</div><div class='readout-value' id='medicine-r1'>每次 1 片 · 每日 3 次</div></div>",
          "<div class='readout-item'><div class='readout-label' id='medicine-r2-label'>每次服用</div><div class='readout-value' id='medicine-r2'>1 <small>片</small></div></div>",
          "<div class='readout-item'><div class='readout-label' id='medicine-r3-label'>今日已服</div><div class='readout-value' id='medicine-r3'>0 次（共 0 片）</div></div>",
          "<div class='readout-item'><div class='readout-label' id='medicine-r4-label'>用药提示</div><div class='readout-value' id='medicine-r4'>还没服药，记得按说明书来</div></div>",
        "</div>",
        "<div class='demo-note' id='medicine-note' style='font-size:13px'></div>",
      "</div>"
    ].join('');

    var canvas = H.$('#medicine-canvas', container);
    var sceneOut = H.$('#medicine-scene-out', container);
    var safeTab = H.$('#medicine-scene-safe', container);
    var firstTab = H.$('#medicine-scene-first', container);
    var expCtrl = H.$('#medicine-exp-ctrl', container);
    var expOut = H.$('#medicine-exp-out', container);
    var expOkBtn = H.$('#medicine-exp-ok', container);
    var expBadBtn = H.$('#medicine-exp-bad', container);
    var doseCtrl = H.$('#medicine-dose-ctrl', container);
    var doseInput = H.$('#medicine-dose', container);
    var doseOut = H.$('#medicine-dose-out', container);
    var takeCtrl = H.$('#medicine-take-ctrl', container);
    var takeOut = H.$('#medicine-take-out', container);
    var takeBtn = H.$('#medicine-take', container);
    var safeResetBtn = H.$('#medicine-safe-reset', container);
    var stepCtrl = H.$('#medicine-step-ctrl', container);
    var stepOut = H.$('#medicine-step-out', container);
    var prevBtn = H.$('#medicine-prev', container);
    var nextBtn = H.$('#medicine-next', container);
    var restartBtn = H.$('#medicine-restart', container);
    var cprCtrl = H.$('#medicine-cpr-ctrl', container);
    var freqInput = H.$('#medicine-freq', container);
    var freqOut = H.$('#medicine-freq-out', container);
    var cprToggleBtn = H.$('#medicine-cpr-toggle', container);
    var stopCtrl = H.$('#medicine-stop-ctrl', container);
    var stopOut = H.$('#medicine-stop-out', container);
    var stopBtn = H.$('#medicine-stop-btn', container);
    var noteEl = H.$('#medicine-note', container);
    var r1 = H.$('#medicine-r1', container), r2 = H.$('#medicine-r2', container), r3 = H.$('#medicine-r3', container), r4 = H.$('#medicine-r4', container);
    var r1Label = H.$('#medicine-r1-label', container), r2Label = H.$('#medicine-r2-label', container), r3Label = H.$('#medicine-r3-label', container), r4Label = H.$('#medicine-r4-label', container);

    var STEPS = [
      { name: '判断意识与呼吸', key: '轻拍双肩，大声呼唤', tip: '先确认现场环境安全，再判断意识和呼吸' },
      { name: '拨打 120', key: '说清地点、伤情、人数', tip: '保持电话畅通，按调度员的指引操作' },
      { name: '心肺复苏', key: '胸外按压 30 次 + 人工呼吸 2 次', tip: '按压两乳头连线中点，深度约 5 厘米' },
      { name: '止血包扎', key: '直接加压止血', tip: '用干净纱布或毛巾持续按压，尽快就医' }
    ];
    var scene = 'safe';
    var expired = false;
    var doseSize = 1;
    var doses = 0;
    var pillsToday = 0;
    var level = 0;
    var targetLevel = 0;
    var pills = [];
    var shakeT = 0;
    var step = 0;
    var cprRunning = false;
    var cprTime = 0;
    var cprFreq = 110;
    var stopStage = 0;
    var stopT = 0;
    var drops = [];
    var dropTimer = 0.3;
    var rand = rng(4242);
    var time = 0;
    var raf = 0, last = 0, alive = true;
    var canvasObj = null;
    var readoutKey = '';

    function freqComment(f) { return f < 100 ? '偏慢' : (f > 120 ? '偏快' : '合适'); }
    function safeSeverity() {
      if (expired) return 2;
      if (doseSize > 1 || pillsToday > 3) return 1;
      return 0;
    }
    function safeWarning() {
      if (expired) return '药品已过期，不能再服用';
      if (doseSize > 1) return '每次 ' + doseSize + ' 片，超过说明书每次用量';
      if (pillsToday > 3) return '今日共 ' + pillsToday + ' 片，超过每日 3 片';
      if (doses === 0) return '还没服药，记得按说明书来';
      return '按说明书服用，留意两次间隔';
    }
    function stopStatusText() {
      if (stopStage === 0) return '伤口正在出血';
      if (stopStage === 3) return '出血已止住';
      return '正在加压止血';
    }
    function updateReadouts(force) {
      var key = scene === 'safe'
        ? 's|' + doseSize + '|' + doses + '|' + pillsToday + '|' + (expired ? 1 : 0)
        : 'f|' + step + '|' + cprFreq + '|' + (cprRunning ? 1 : 0) + '|' + stopStage;
      if (!force && key === readoutKey) return;
      readoutKey = key;
      if (scene === 'safe') {
        var sev = safeSeverity();
        r1Label.textContent = '说明书用量';
        r1.textContent = '每次 1 片 · 每日 3 次';
        r1.style.fontSize = '13px';
        r1.style.color = '#0f172a';
        r2Label.textContent = '每次服用';
        r2.innerHTML = doseSize + " <small>片</small>";
        r2.style.fontSize = '17px';
        r2.style.color = doseSize > 1 ? '#dc2626' : '#0f172a';
        r3Label.textContent = '今日已服';
        r3.textContent = doses + ' 次（共 ' + pillsToday + ' 片）';
        r3.style.fontSize = '13px';
        r3.style.color = pillsToday > 3 ? '#dc2626' : '#0f172a';
        r4Label.textContent = '用药提示';
        r4.textContent = safeWarning();
        r4.style.fontSize = '13px';
        r4.style.color = sev === 2 ? '#dc2626' : (sev === 1 ? '#b45309' : '#15803d');
        takeOut.textContent = doses === 0 ? '还没服用' : ('已服 ' + doses + ' 次');
        takeBtn.textContent = '服药 ' + doseSize + ' 片';
      } else {
        var st = STEPS[step];
        r1Label.textContent = '当前步骤';
        r1.textContent = '第 ' + (step + 1) + ' 步 · ' + st.name;
        r1.style.fontSize = '13px';
        r1.style.color = '#0f172a';
        r2Label.textContent = '关键动作';
        r2.textContent = st.key;
        r2.style.fontSize = '13px';
        r2.style.color = '#1d4ed8';
        r3Label.textContent = '当前状态';
        var stateText;
        if (step === 0) stateText = '观察胸廓起伏';
        else if (step === 1) stateText = '正在呼叫 120';
        else if (step === 2) stateText = (cprRunning ? '按压中' : '已暂停') + ' · ' + cprFreq + ' 次/分 ' + freqComment(cprFreq);
        else stateText = stopStatusText();
        r3.textContent = stateText;
        r3.style.fontSize = '13px';
        r3.style.color = (step === 2 && freqComment(cprFreq) !== '合适') ? '#b45309' : (step === 3 && stopStage === 3 ? '#15803d' : '#0f172a');
        r4Label.textContent = '温馨提醒';
        r4.textContent = st.tip;
        r4.style.fontSize = '12.5px';
        r4.style.color = '#475569';
        stepOut.textContent = (step + 1) + ' / 4 ' + st.name;
      }
    }
    function updateNote() {
      if (scene === 'safe') {
        noteEl.innerHTML = '<strong>安全用药：</strong>用药前先看说明书——适应症、用法用量、有效期、OTC 或处方药标识都要看清。按说明书剂量服用，不自行加量；过期药不能吃；处方药必须凭医生处方才可购买和使用。';
        return;
      }
      var notes = [
        '<strong>急救第一步：</strong>先确认现场环境安全，再轻拍伤者双肩、大声呼唤，观察有没有反应、胸廓有没有起伏。',
        '<strong>拨打 120：</strong>说清事发地点、伤者情况和人数，保持电话畅通，按调度员的指引操作。',
        '<strong>心肺复苏：</strong>胸外按压 30 次，再做 2 次人工呼吸，如此循环。按压频率约每分钟 100～120 次，按压深度约 5 厘米。拖动滑块调一调按压频率，感受合适的按压节奏。',
        '<strong>止血包扎：</strong>伤口出血时，用干净的纱布或毛巾直接压迫伤口止血，必要时加压包扎，并尽快就医。'
      ];
      noteEl.innerHTML = notes[step];
    }
    function updateControls() {
      var safe = scene === 'safe';
      expCtrl.style.display = safe ? '' : 'none';
      doseCtrl.style.display = safe ? '' : 'none';
      takeCtrl.style.display = safe ? '' : 'none';
      stepCtrl.style.display = safe ? 'none' : '';
      cprCtrl.style.display = (!safe && step === 2) ? '' : 'none';
      stopCtrl.style.display = (!safe && step === 3) ? '' : 'none';
    }
    function setScene(next) {
      scene = next;
      setPressed(safeTab, scene === 'safe');
      setPressed(firstTab, scene === 'first');
      sceneOut.textContent = scene === 'safe' ? '安全用药' : '急救';
      if (scene === 'first') {
        setStep(0);
      } else {
        cprRunning = false;
        updateControls();
        updateReadouts(true);
        updateNote();
      }
    }
    function setStep(next) {
      step = next;
      cprRunning = step === 2;
      cprTime = 0;
      stopStage = 0;
      stopT = 0;
      drops = [];
      dropTimer = 0.25;
      cprToggleBtn.textContent = '暂停按压';
      stopBtn.textContent = '加压止血';
      stopBtn.disabled = false;
      stopOut.textContent = '正在出血';
      updateControls();
      updateReadouts(true);
      updateNote();
    }
    function setExpired(bad) {
      expired = bad;
      setPressed(expOkBtn, !bad);
      setPressed(expBadBtn, bad);
      expOut.textContent = bad ? '已过期' : '在有效期内';
      if (bad) shakeT = 0.7;
      updateReadouts(true);
    }
    function resetSafe() {
      expired = false;
      doseSize = 1;
      doses = 0;
      pillsToday = 0;
      level = 0;
      targetLevel = 0;
      pills = [];
      shakeT = 0;
      doseInput.value = '1';
      doseOut.textContent = '1 片';
      setPressed(expOkBtn, true);
      setPressed(expBadBtn, false);
      expOut.textContent = '在有效期内';
      updateReadouts(true);
    }
    function drawStomach(g, cx, cy, over, t) {
      var pulse = over ? Math.sin(t * 6) * 2 : 0;
      g.beginPath();
      g.moveTo(cx - 16, cy - 12);
      g.bezierCurveTo(cx - 32 - pulse, cy - 24, cx - 34, cy + 6, cx - 17, cy + 10);
      g.bezierCurveTo(cx - 6, cy + 13, cx + 7, cy + 23, cx + 22, cy + 15);
      g.bezierCurveTo(cx + 35, cy + 8, cx + 31, cy - 15, cx + 15, cy - 13);
      g.bezierCurveTo(cx + 4, cy - 11, cx - 8, cy - 9, cx - 16, cy - 12);
      g.closePath();
      g.fillStyle = over ? '#fecaca' : '#fde2d6';
      g.fill();
      g.strokeStyle = over ? '#ef4444' : '#e89b7b';
      g.lineWidth = 2;
      g.stroke();
      dot(g, cx - 6, cy - 2, 1.8, '#7c2d12');
      dot(g, cx + 6, cy - 2, 1.8, '#7c2d12');
      if (over) {
        g.beginPath();
        g.arc(cx, cy + 9, 4, Math.PI * 1.1, Math.PI * 1.9);
        g.strokeStyle = '#b91c1c';
      } else {
        g.beginPath();
        g.arc(cx, cy + 5, 6, 0.15 * Math.PI, 0.85 * Math.PI);
        g.strokeStyle = '#b45309';
      }
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      g.stroke();
    }
    function drawWarn(g, x, y, t) {
      var r = 10 + Math.sin(t * 6) * 1;
      g.beginPath();
      g.moveTo(x, y - r);
      g.lineTo(x + r, y + r * 0.8);
      g.lineTo(x - r, y + r * 0.8);
      g.closePath();
      g.fillStyle = '#f59e0b';
      g.fill();
      txt(g, '!', x, y + r * 0.55, 13, '#ffffff', '800', 'center');
    }
    function drawCapsule(g, x, y, rot) {
      g.save();
      g.translate(x, y);
      g.rotate(rot || 0);
      fillRR(g, -8, -4, 16, 8, 4, '#3b82f6');
      g.save();
      rr(g, -8, -4, 16, 8, 4);
      g.clip();
      fillRR(g, -8, -4, 8, 8, 4, '#fbbf24');
      g.restore();
      g.restore();
    }
    function drawSafe(g, w, h) {
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var boxX = 16, boxY = 42, boxW = w - 32, boxH = 104;
      var sh = shakeT > 0 ? Math.sin(shakeT * 46) * 4 * Math.min(1, shakeT * 3) : 0;
      g.save();
      g.translate(sh, 0);
      fillRR(g, boxX, boxY, boxW, boxH, 14, '#ffffff');
      strokeRR(g, boxX, boxY, boxW, boxH, 14, expired ? '#ef4444' : '#cbd5e1', expired ? 2.2 : 1.5);
      fillRR(g, boxX, boxY + 14, 6, boxH - 28, 3, expired ? '#ef4444' : '#2563eb');
      txt(g, '某感冒药（示例）', boxX + 16, boxY + 24, 14, '#0f172a', '800');
      drawChip(g, boxX + boxW - 54, boxY + 20, 'OTC 非处方药', '#dcfce7', '#15803d', 11);
      txt(g, '适应症：缓解发热、头痛', boxX + 16, boxY + 48, 12, '#475569', '600');
      txt(g, '用法用量：每次 1 片，每日 3 次', boxX + 16, boxY + 68, 12, doseSize > 1 ? '#b91c1c' : '#1d4ed8', doseSize > 1 ? '800' : '700');
      txt(g, '有效期至：' + (expired ? '2024 年 3 月' : '2027 年 6 月'), boxX + 16, boxY + 88, 12, expired ? '#b91c1c' : '#475569', '600');
      if (expired) {
        g.save();
        g.translate(boxX + boxW - 44, boxY + 80);
        g.rotate(-0.16);
        fillRR(g, -27, -13, 54, 26, 6, 'rgba(254,226,226,0.92)');
        strokeRR(g, -27, -13, 54, 26, 6, '#dc2626', 1.8);
        txt(g, '已过期', 0, 5, 13, '#dc2626', '800', 'center');
        g.restore();
      }
      g.restore();
      var cardY = 158, cardH = 130;
      var leftX = 16, leftW = Math.max(100, (w - 32) * 0.56);
      var rightX = leftX + leftW + 12;
      var rightW = w - 16 - rightX;
      fillRR(g, leftX, cardY, leftW, cardH, 14, '#f0f9ff');
      strokeRR(g, leftX, cardY, leftW, cardH, 14, '#dbeafe', 1.2);
      fillRR(g, rightX, cardY, rightW, cardH, 14, '#fff7ed');
      strokeRR(g, rightX, cardY, rightW, cardH, 14, '#ffedd5', 1.2);
      txt(g, '服药后的身体', leftX + 10, cardY + 20, 11, '#64748b', '700');
      txt(g, '今天的服药', rightX + 10, cardY + 20, 11, '#64748b', '700');
      var over = doseSize > 1 || pillsToday > 3;
      var sx = leftX + leftW / 2, sy = cardY + 54;
      drawStomach(g, sx, sy, over, time);
      if (over && !expired) drawWarn(g, leftX + leftW - 22, cardY + 30, time);
      for (var i = 0; i < pills.length; i++) {
        var p = pills[i];
        if (p.t < p.delay) continue;
        var u = (p.t - p.delay) / p.dur;
        if (u > 1) continue;
        var x0 = boxX + boxW / 2, y0 = boxY + boxH;
        var x1 = sx, y1 = sy - 12;
        var cxp = (x0 + x1) / 2, cyp = Math.min(y0, y1) - 26;
        var px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cxp + u * u * x1;
        var py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cyp + u * u * y1;
        drawCapsule(g, px, py, u * 2.6);
      }
      var barX = leftX + 12, barW = leftW - 24, barY = cardY + 98, barH = 10;
      txt(g, '体内药量', barX, barY - 8, 11, '#475569', '700');
      txt(g, Math.round(level) + '%', barX + barW, barY - 8, 11, level >= 90 ? '#dc2626' : (level >= 70 ? '#b45309' : '#15803d'), '800', 'right');
      fillRR(g, barX, barY, barW, barH, 5, '#e2e8f0');
      if (level > 0) fillRR(g, barX, barY, Math.max(8, barW * level / 100), barH, 5, level >= 90 ? '#ef4444' : (level >= 70 ? '#f59e0b' : '#16a34a'));
      var slotW = (rightW - 16) / 3;
      for (var s = 0; s < 3; s++) {
        var cx2 = rightX + 8 + slotW * (s + 0.5);
        var cy2 = cardY + 54;
        if (doses > s) {
          dot(g, cx2, cy2, 10.5, '#2563eb');
          g.beginPath();
          g.moveTo(cx2 - 5, cy2);
          g.lineTo(cx2 - 1, cy2 + 4);
          g.lineTo(cx2 + 5, cy2 - 4);
          g.strokeStyle = '#ffffff';
          g.lineWidth = 2;
          g.lineCap = 'round';
          g.lineJoin = 'round';
          g.stroke();
        } else {
          g.beginPath();
          g.arc(cx2, cy2, 10.5, 0, Math.PI * 2);
          g.setLineDash([3, 3]);
          g.strokeStyle = '#cbd5e1';
          g.lineWidth = 1.8;
          g.stroke();
          g.setLineDash([]);
        }
        txt(g, String(s + 1), cx2, cy2 + 30, 11, doses > s ? '#1d4ed8' : '#94a3b8', '700', 'center');
      }
      txt(g, '已服 ' + doses + ' 次', rightX + rightW / 2, cardY + 104, 11, doses > 3 ? '#dc2626' : '#475569', '700', 'center');
      if (doses > 3) txt(g, '次数偏多', rightX + rightW / 2, cardY + 120, 11, '#dc2626', '700', 'center');
    }
    function drawStepDots(g, w) {
      var labels = ['判断', '呼救', '按压', '止血'];
      var dotY = 24;
      var x0 = 30, x1 = w - 30;
      var stepW = (x1 - x0) / 3;
      line(g, x0, dotY, x1, dotY, '#e2e8f0', 3);
      for (var i = 0; i < 4; i++) {
        var cx = x0 + i * stepW;
        var active = i === step;
        var done = i < step;
        dot(g, cx, dotY, 10, active ? '#2563eb' : (done ? '#93c5fd' : '#ffffff'));
        g.beginPath();
        g.arc(cx, dotY, 10, 0, Math.PI * 2);
        g.strokeStyle = active ? '#2563eb' : '#cbd5e1';
        g.lineWidth = 1.6;
        g.stroke();
        txt(g, String(i + 1), cx, dotY + 4, 11, active ? '#ffffff' : (done ? '#ffffff' : '#64748b'), '700', 'center');
        txt(g, labels[i], cx, dotY + 28, 11, active ? '#1d4ed8' : '#64748b', active ? '700' : '600', 'center');
      }
    }
    function drawStep0(g, w) {
      var groundY = 256;
      txt(g, '轻拍双肩，大声呼唤', w / 2, 90, 13, '#0f172a', '800', 'center');
      line(g, 24, groundY, w - 24, groundY, '#e2e8f0', 3);
      var hx = w * 0.20;
      var lx = w * 0.42;
      var shoulderX = lx + 18;
      fillRR(g, hx - 17, 166, 34, 52, 12, '#93c5fd');
      strokeRR(g, hx - 17, 166, 34, 52, 12, '#3b82f6', 1.6);
      fillRR(g, hx - 22, 214, 52, 22, 11, '#475569');
      dot(g, hx, 150, 14, '#fde3c8');
      g.beginPath();
      g.arc(hx, 150, 14, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.8;
      g.stroke();
      g.beginPath();
      g.arc(hx, 148, 14, Math.PI * 1.08, Math.PI * 1.92);
      g.strokeStyle = '#334155';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.stroke();
      dot(g, hx - 5, 150, 1.6, '#334155');
      dot(g, hx + 5, 150, 1.6, '#334155');
      g.beginPath();
      g.arc(hx, 155, 4, 0.15 * Math.PI, 0.85 * Math.PI);
      g.strokeStyle = '#b45309';
      g.lineWidth = 1.5;
      g.lineCap = 'round';
      g.stroke();
      fillRR(g, lx + 13, 213, 68, 27, 13, '#f9a8d4');
      strokeRR(g, lx + 13, 213, 68, 27, 13, '#db2777', 1.6);
      fillRR(g, lx + 81, 218, 52, 18, 9, '#475569');
      dot(g, lx, 224, 14, '#fde3c8');
      g.beginPath();
      g.arc(lx, 224, 14, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.8;
      g.stroke();
      g.beginPath();
      g.arc(lx, 222, 14, Math.PI * 0.95, Math.PI * 1.75);
      g.strokeStyle = '#334155';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.stroke();
      line(g, lx - 7, 226, lx - 3, 226, '#334155', 1.6);
      line(g, lx + 3, 226, lx + 7, 226, '#334155', 1.6);
      var tap = Math.abs(Math.sin(time * 6.2));
      var handX = shoulderX + 2 + Math.sin(time * 6.2) * 3;
      var handY = 206 + tap * 6;
      g.beginPath();
      g.moveTo(hx + 14, 180);
      g.quadraticCurveTo(hx + 40, 178, (hx + handX) / 2 + 10, 194);
      g.quadraticCurveTo(handX - 8, 198, handX, handY);
      g.strokeStyle = '#fde3c8';
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.stroke();
      dot(g, handX, handY, 6.5, '#fde3c8');
      g.beginPath();
      g.arc(handX, handY, 6.5, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.4;
      g.stroke();
      for (var k = 0; k < 2; k++) {
        g.save();
        g.globalAlpha = 0.5 - k * 0.18;
        g.beginPath();
        g.arc(shoulderX + 4, 212, 10 + k * 7 + tap * 5, Math.PI * 0.2, Math.PI * 0.9);
        g.strokeStyle = '#f59e0b';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      var breath = Math.sin(time * 2.2) * 1.5;
      g.beginPath();
      g.arc(lx + 48, 220, 10 + breath, Math.PI * 1.1, Math.PI * 1.9);
      g.strokeStyle = 'rgba(37,99,235,0.5)';
      g.lineWidth = 1.6;
      g.stroke();
      txt(g, '看胸廓有没有起伏', lx + 48, 180, 11, '#2563eb', '700', 'center');
      txt(g, '先确认现场安全，再判断意识和呼吸', w / 2, 282, 11, '#64748b', '600', 'center');
    }
    function drawStep1(g, w) {
      txt(g, '拨打 120，说清地点、伤情、人数', w / 2, 90, 13, '#0f172a', '800', 'center');
      var cx = w / 2, cy = 184;
      for (var k = 0; k < 3; k++) {
        var a = 0.3 + 0.6 * Math.abs(Math.sin(time * 3.6 - k * 0.7));
        g.save();
        g.globalAlpha = a;
        g.strokeStyle = '#f59e0b';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(cx - 48, cy - 26, 14 + k * 10, Math.PI - 0.65, Math.PI + 0.65);
        g.stroke();
        g.beginPath();
        g.arc(cx + 48, cy - 26, 14 + k * 10, -0.65, 0.65);
        g.stroke();
        g.restore();
      }
      fillRR(g, cx - 46, cy - 72, 92, 148, 18, '#0f172a');
      strokeRR(g, cx - 46, cy - 72, 92, 148, 18, '#334155', 2);
      fillRR(g, cx - 38, cy - 62, 76, 126, 11, '#f0f9ff');
      fillRR(g, cx - 12, cy - 66, 24, 5, 2.5, '#475569');
      var pr = 20 + 6 * Math.abs(Math.sin(time * 3));
      g.save();
      g.globalAlpha = 0.2 + 0.25 * Math.abs(Math.sin(time * 3));
      g.beginPath();
      g.arc(cx, cy - 18, pr + 14, 0, Math.PI * 2);
      g.strokeStyle = '#ef4444';
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      txt(g, '急救电话', cx, cy - 38, 11, '#64748b', '700', 'center');
      txt(g, '120', cx, cy - 4, 32, '#dc2626', '800', 'center');
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) dot(g, cx - 18 + c * 18, cy + 22 + r * 15, 4, '#cbd5e1');
      txt(g, '保持电话畅通，按调度员指引操作', w / 2, 282, 11, '#64748b', '600', 'center');
    }
    function drawStep2(g, w) {
      txt(g, '按压 30 次 + 人工呼吸 2 次', w / 2, 90, 13, '#0f172a', '800', 'center');
      var tcomp = cprTime * cprFreq / 60;
      var c = Math.floor(tcomp);
      var phase = tcomp % 32;
      var compressing = cprRunning && phase < 30;
      var press = compressing ? Math.abs(Math.sin(phase * Math.PI)) : 0;
      var groundY = 252;
      line(g, 24, groundY, w - 24, groundY, '#e2e8f0', 3);
      var lx = w * 0.20;
      var hx = w * 0.50;
      var chestX = lx + 48;
      fillRR(g, hx - 17, 154, 34, 52, 12, '#93c5fd');
      strokeRR(g, hx - 17, 154, 34, 52, 12, '#3b82f6', 1.6);
      dot(g, hx, 138, 14, '#fde3c8');
      g.beginPath();
      g.arc(hx, 138, 14, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.8;
      g.stroke();
      g.beginPath();
      g.arc(hx, 136, 14, Math.PI * 1.08, Math.PI * 1.92);
      g.strokeStyle = '#334155';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.stroke();
      dot(g, hx - 5, 139, 1.6, '#334155');
      dot(g, hx + 5, 139, 1.6, '#334155');
      fillRR(g, lx + 13, 203, 88, 27, 13, '#f9a8d4');
      strokeRR(g, lx + 13, 203, 88, 27, 13, '#db2777', 1.6);
      fillRR(g, lx + 103, 208, 50, 18, 9, '#475569');
      dot(g, lx, 214, 14, '#fde3c8');
      g.beginPath();
      g.arc(lx, 214, 14, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.8;
      g.stroke();
      g.beginPath();
      g.arc(lx, 212, 14, Math.PI * 0.95, Math.PI * 1.75);
      g.strokeStyle = '#334155';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.stroke();
      line(g, lx - 7, 216, lx - 3, 216, '#334155', 1.6);
      line(g, lx + 3, 216, lx + 7, 216, '#334155', 1.6);
      if (cprRunning) {
        g.save();
        g.globalAlpha = 0.25 + 0.3 * press;
        g.beginPath();
        g.ellipse(chestX, 216, 20 + press * 4, 11 + press * 2, 0, 0, Math.PI * 2);
        g.strokeStyle = '#ef4444';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      var handY = 199 + press * 8;
      line(g, hx - 12, 162, chestX + 3, handY, '#fde3c8', 8);
      line(g, hx + 12, 162, chestX - 3, handY, '#fde3c8', 8);
      dot(g, chestX - 4, handY, 6.5, '#fde3c8');
      dot(g, chestX + 4, handY - 1, 6.5, '#fde3c8');
      g.beginPath();
      g.arc(chestX + 4, handY - 1, 6.5, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.4;
      g.stroke();
      if (compressing) {
        var ay = 164 + press * 8;
        g.save();
        g.globalAlpha = 0.35 + 0.6 * press;
        line(g, chestX, ay - 14, chestX, ay, '#dc2626', 3);
        g.beginPath();
        g.moveTo(chestX - 6, ay - 5);
        g.lineTo(chestX, ay + 4);
        g.lineTo(chestX + 6, ay - 5);
        g.strokeStyle = '#dc2626';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.stroke();
        g.restore();
      }
      var status = !cprRunning ? '已暂停' : (phase >= 30 ? '人工呼吸 2 次' : '按压中');
      txt(g, '已按压 ' + c + ' 次 · ' + status, w / 2, 282, 12, cprRunning ? '#1d4ed8' : '#64748b', '700', 'center');
    }
    function drawStep3(g, w) {
      var titles = ['伤口正在出血', '直接压迫伤口', '加压包扎', '出血已止住'];
      var cols = ['#b91c1c', '#b45309', '#b45309', '#15803d'];
      txt(g, titles[stopStage], w / 2, 90, 13, cols[stopStage], '800', 'center');
      var armX = w * 0.16, armW = w * 0.68, armY = 186, armH = 46;
      var wx = w * 0.44, wy = 194;
      fillRR(g, armX, armY, armW, armH, 23, '#fde3c8');
      strokeRR(g, armX, armY, armW, armH, 23, '#d6a06a', 1.8);
      g.beginPath();
      g.ellipse(wx, wy, 11 + (stopStage === 1 ? Math.sin(time * 9) : 0), 9, 0, 0, Math.PI * 2);
      g.fillStyle = '#dc2626';
      g.fill();
      g.beginPath();
      g.ellipse(wx, wy, 5, 4, 0, 0, Math.PI * 2);
      g.fillStyle = '#991b1b';
      g.fill();
      for (var d = 0; d < drops.length; d++) {
        var dr = drops[d];
        dot(g, dr.x, dr.y, 3.4, 'rgba(220,38,38,' + Math.max(0.2, 0.95 - dr.t * 0.4).toFixed(2) + ')');
      }
      if (stopStage >= 2) {
        for (var k = 0; k < 3; k++) {
          var prog = stopStage === 3 ? 1 : H.clamp((stopT - k * 0.28) / 0.55, 0, 1);
          if (prog <= 0) continue;
          g.save();
          g.translate(wx - 30 + k * 22, 209);
          g.rotate(-0.5);
          fillRR(g, -7, -34 * prog, 14, 68 * prog, 7, '#fef3c7');
          strokeRR(g, -7, -34 * prog, 14, 68 * prog, 7, '#d97706', 1.6);
          g.restore();
        }
      }
      if (stopStage >= 1) {
        var press = stopStage === 1 ? Math.sin(time * 8) * 1.6 : 0;
        fillRR(g, wx - 16, wy - 15, 32, 22, 7, '#ffffff');
        strokeRR(g, wx - 16, wy - 15, 32, 22, 7, '#94a3b8', 1.4);
        line(g, wx - 8, wy - 14, wx - 8, wy + 5, 'rgba(148,163,184,0.5)', 1);
        line(g, wx + 8, wy - 14, wx + 8, wy + 5, 'rgba(148,163,184,0.5)', 1);
        g.save();
        g.translate(0, press);
        line(g, Math.min(w - 30, wx + 58), 118, wx + 8, wy - 28, '#fde3c8', 10);
        fillRR(g, wx - 12, wy - 40, 30, 26, 10, '#fde3c8');
        strokeRR(g, wx - 12, wy - 40, 30, 26, 10, '#d6a06a', 1.6);
        line(g, wx + 18, wy - 32, wx + 5, wy - 22, '#fde3c8', 8);
        g.restore();
      }
      var hint = stopStage === 0 ? '用干净纱布或毛巾，直接按住伤口' : (stopStage === 1 ? '持续用力按压，不要频繁松开' : (stopStage === 2 ? '再用绷带加压包扎' : '出血止住了，也要尽快就医处理'));
      txt(g, hint, w / 2, 282, 11, '#64748b', '600', 'center');
    }
    function draw(g, w, h) {
      if (scene === 'safe') {
        drawSafe(g, w, h);
        return;
      }
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      drawStepDots(g, w);
      fillRR(g, 10, 62, w - 20, 234, 16, '#ffffff');
      strokeRR(g, 10, 62, w - 20, 234, 16, '#e2e8f0', 1.2);
      if (step === 0) drawStep0(g, w);
      else if (step === 1) drawStep1(g, w);
      else if (step === 2) drawStep2(g, w);
      else drawStep3(g, w);
    }
    canvasObj = H.fitCanvas(canvas, draw, 310);
    safeTab.addEventListener('click', function () { if (scene !== 'safe') setScene('safe'); });
    firstTab.addEventListener('click', function () { if (scene !== 'first') setScene('first'); });
    expOkBtn.addEventListener('click', function () { setExpired(false); });
    expBadBtn.addEventListener('click', function () { setExpired(true); });
    doseInput.addEventListener('input', function () {
      doseSize = Number(doseInput.value);
      doseOut.textContent = doseSize + ' 片';
      updateReadouts(true);
    });
    takeBtn.addEventListener('click', function () {
      if (expired) {
        shakeT = 0.7;
        updateReadouts(true);
        return;
      }
      doses += 1;
      pillsToday += doseSize;
      for (var k = 0; k < doseSize; k++) pills.push({ t: 0, delay: k * 0.14, dur: 0.65 });
      targetLevel = Math.min(100, pillsToday * 20);
      updateReadouts(true);
    });
    safeResetBtn.addEventListener('click', function () { resetSafe(); });
    prevBtn.addEventListener('click', function () { setStep((step + 3) % 4); });
    nextBtn.addEventListener('click', function () { setStep((step + 1) % 4); });
    restartBtn.addEventListener('click', function () { setStep(0); });
    cprToggleBtn.addEventListener('click', function () {
      cprRunning = !cprRunning;
      cprToggleBtn.textContent = cprRunning ? '暂停按压' : '开始按压';
      updateReadouts(true);
    });
    freqInput.addEventListener('input', function () {
      cprFreq = Number(freqInput.value);
      var cm = freqComment(cprFreq);
      freqOut.textContent = cprFreq + ' 次/分 · ' + cm;
      freqOut.style.color = cm === '合适' ? '#15803d' : '#b45309';
      updateReadouts(true);
    });
    stopBtn.addEventListener('click', function () {
      if (stopStage === 0 || stopStage === 3) {
        stopStage = 1;
        stopT = 0;
        drops = [];
        dropTimer = 0.4;
        stopBtn.textContent = '正在止血…';
        stopBtn.disabled = true;
        stopOut.textContent = '正在加压止血';
        updateReadouts(true);
      }
    });
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      var w = canvasObj.width;
      if (scene === 'safe') {
        level += (targetLevel - level) * Math.min(1, dt * 3.2);
        if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
        for (var i = pills.length - 1; i >= 0; i--) {
          pills[i].t += dt;
          if (pills[i].t > pills[i].dur + pills[i].delay) pills.splice(i, 1);
        }
      } else {
        if (step === 2 && cprRunning) cprTime += dt;
        if (step === 3) {
          if (stopStage === 1) {
            stopT += dt;
            if (stopT >= 1.2) {
              stopStage = 2;
              stopT = 0;
              updateReadouts(true);
            }
          } else if (stopStage === 2) {
            stopT += dt;
            if (stopT >= 1.6) {
              stopStage = 3;
              stopT = 0;
              stopBtn.textContent = '再演示一次';
              stopBtn.disabled = false;
              stopOut.textContent = '出血已止住';
              updateReadouts(true);
            }
          }
          if (stopStage < 3) {
            dropTimer -= dt;
            if (dropTimer <= 0) {
              dropTimer = stopStage === 0 ? 0.55 : 0.8;
              drops.push({ x: w * 0.44 + (rand() - 0.5) * 8, y: 204, t: 0 });
            }
          }
          for (var d = drops.length - 1; d >= 0; d--) {
            drops[d].y += (80 + drops[d].t * 70) * dt;
            drops[d].t += dt;
            if (drops[d].y > 302) drops.splice(d, 1);
          }
        }
      }
      updateReadouts(false);
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    setScene('safe');
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      if (canvasObj) canvasObj.destroy();
    };
  };

  /* ============================================================
     4. healthy：选择健康的生活方式
     ============================================================ */
  DEMOS.healthy = function (container, ctx) {
    container.innerHTML = [
      "<div class='demo-wrap'>",
        "<canvas id='healthy-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='生活方式与健康指数变化的动画'></canvas>",
        "<div class='demo-controls'>",
          "<div class='control'>",
            "<div class='control-head'><span>吸烟</span><output id='healthy-smoke-out'>不吸烟</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='healthy-smoke-off' aria-pressed='true'>不吸烟</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthy-smoke-on' aria-pressed='false'>吸烟</button>",
            "</div>",
          "</div>",
          "<div class='control'>",
            "<div class='control-head'><span>饮酒</span><output id='healthy-drink-out'>不饮酒</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='healthy-drink-off' aria-pressed='true'>不饮酒</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthy-drink-on' aria-pressed='false'>饮酒</button>",
            "</div>",
          "</div>",
          "<div class='control'>",
            "<div class='control-head'><span>合理膳食</span><output id='healthy-diet-out'>均衡饮食</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='healthy-diet-on' aria-pressed='true'>均衡饮食</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthy-diet-off' aria-pressed='false'>偏食挑食</button>",
            "</div>",
          "</div>",
          "<div class='control'>",
            "<div class='control-head'><span>心理调节</span><output id='healthy-mind-out'>会调节</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='healthy-mind-on' aria-pressed='true'>会调节</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthy-mind-off' aria-pressed='false'>闷在心里</button>",
            "</div>",
          "</div>",
          "<div class='control'>",
            "<div class='control-head'><span>每晚睡眠</span><output id='healthy-sleep-out'>7 小时</output></div>",
            "<input type='range' id='healthy-sleep' min='4' max='9' step='1' value='7' aria-label='每晚睡眠小时数'>",
          "</div>",
          "<div class='control'>",
            "<div class='control-head'><span>每周运动</span><output id='healthy-exercise-out'>3 天</output></div>",
            "<input type='range' id='healthy-exercise' min='0' max='7' step='1' value='3' aria-label='每周运动天数'>",
          "</div>",
        "</div>",
        "<div class='readout' style='margin-top:10px'>",
          "<div class='readout-item'><div class='readout-label'>健康指数</div><div class='readout-value' id='healthy-score'>76 <small>/ 100</small></div></div>",
          "<div class='readout-item'><div class='readout-label'>身体状态</div><div class='readout-value' id='healthy-state' style='font-size:14px'>状态不错</div></div>",
          "<div class='readout-item'><div class='readout-label'>每晚睡眠</div><div class='readout-value' id='healthy-sleep-read'>7 <small>小时</small></div></div>",
          "<div class='readout-item'><div class='readout-label'>每周运动</div><div class='readout-value' id='healthy-exercise-read'>3 <small>天</small></div></div>",
        "</div>",
        "<div class='demo-note' id='healthy-note' style='font-size:13px'></div>",
      "</div>"
    ].join('');

    var canvas = H.$('#healthy-canvas', container);
    var noteEl = H.$('#healthy-note', container);
    var scoreEl = H.$('#healthy-score', container);
    var stateEl = H.$('#healthy-state', container);
    var sleepReadEl = H.$('#healthy-sleep-read', container);
    var exerciseReadEl = H.$('#healthy-exercise-read', container);
    var smokeOut = H.$('#healthy-smoke-out', container);
    var drinkOut = H.$('#healthy-drink-out', container);
    var dietOut = H.$('#healthy-diet-out', container);
    var mindOut = H.$('#healthy-mind-out', container);
    var sleepOut = H.$('#healthy-sleep-out', container);
    var exerciseOut = H.$('#healthy-exercise-out', container);
    var sleepInput = H.$('#healthy-sleep', container);
    var exerciseInput = H.$('#healthy-exercise', container);
    var btns = {
      smokeOff: H.$('#healthy-smoke-off', container), smokeOn: H.$('#healthy-smoke-on', container),
      drinkOff: H.$('#healthy-drink-off', container), drinkOn: H.$('#healthy-drink-on', container),
      dietOn: H.$('#healthy-diet-on', container), dietOff: H.$('#healthy-diet-off', container),
      mindOn: H.$('#healthy-mind-on', container), mindOff: H.$('#healthy-mind-off', container)
    };

    var smoke = false, drink = false, diet = true, mind = true, sleep = 7, exercise = 3;
    var time = 0;
    var raf = 0, last = 0, alive = true;
    var canvasObj = null;

    function scoreNow() {
      var s = 36;
      if (smoke) s -= 20;
      if (drink) s -= 14;
      if (sleep >= 8) s += 14; else if (sleep >= 7) s += 8; else if (sleep < 6) s -= 10;
      s += Math.min(exercise, 5) * 3;
      if (diet) s += 13;
      if (mind) s += 10;
      return H.clamp(Math.round(s), 5, 96);
    }
    function stateText(s) {
      if (s >= 80) return { text: '活力满满', color: '#15803d' };
      if (s >= 60) return { text: '状态不错', color: '#0d9488' };
      if (s >= 40) return { text: '需要调整', color: '#b45309' };
      return { text: '透支身体', color: '#dc2626' };
    }
    function noteContent() {
      var tips = [];
      if (smoke) tips.push('戒烟');
      if (drink) tips.push('少喝酒');
      if (sleep < 7) tips.push('早点睡');
      if (exercise < 3) tips.push('多运动');
      if (!diet) tips.push('均衡饮食');
      if (!mind) tips.push('学会调节情绪');
      if (!tips.length) return '<strong>提示：</strong>作息、运动、饮食、心情都照顾到了，身体状态很棒，继续保持这样的好习惯。';
      return '<strong>提示：</strong>现在可以先从「' + tips[0] + '」开始改' + (tips.length > 1 ? '，另外「' + tips.slice(1, 3).join('」「') + '」也值得留意' : '') + '。每改一项，健康指数和身体状态都会立刻变化，看看哪一项影响最大。';
    }
    function sync() {
      var s = scoreNow();
      scoreEl.innerHTML = s + " <small>/ 100</small>";
      scoreEl.style.color = s >= 80 ? '#15803d' : (s >= 60 ? '#0d9488' : (s >= 40 ? '#b45309' : '#dc2626'));
      var st = stateText(s);
      stateEl.textContent = st.text;
      stateEl.style.color = st.color;
      sleepReadEl.innerHTML = sleep + " <small>小时</small>";
      exerciseReadEl.innerHTML = exercise + " <small>天</small>";
      smokeOut.textContent = smoke ? '吸烟' : '不吸烟';
      drinkOut.textContent = drink ? '饮酒' : '不饮酒';
      dietOut.textContent = diet ? '均衡饮食' : '偏食挑食';
      mindOut.textContent = mind ? '会调节' : '闷在心里';
      sleepOut.textContent = sleep + ' 小时';
      exerciseOut.textContent = exercise + ' 天';
      setPressed(btns.smokeOff, !smoke); setPressed(btns.smokeOn, smoke);
      setPressed(btns.drinkOff, !drink); setPressed(btns.drinkOn, drink);
      setPressed(btns.dietOn, diet); setPressed(btns.dietOff, !diet);
      setPressed(btns.mindOn, mind); setPressed(btns.mindOff, !mind);
      noteEl.innerHTML = noteContent();
    }
    function drawGauge(g, cx, cy, r, s) {
      g.beginPath();
      g.arc(cx, cy, r, Math.PI, Math.PI * 2);
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 11;
      g.lineCap = 'round';
      g.stroke();
      var val = H.clamp(s, 0, 100) / 100;
      var col = s >= 80 ? '#16a34a' : (s >= 60 ? '#0d9488' : (s >= 40 ? '#f59e0b' : '#dc2626'));
      if (val > 0.005) {
        g.beginPath();
        g.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * val);
        g.strokeStyle = col;
        g.lineWidth = 11;
        g.lineCap = 'round';
        g.stroke();
      }
      var ang = Math.PI + Math.PI * val;
      g.beginPath();
      g.moveTo(cx + Math.cos(ang) * r * 0.35, cy + Math.sin(ang) * r * 0.35);
      g.lineTo(cx + Math.cos(ang) * (r - 13), cy + Math.sin(ang) * (r - 13));
      g.strokeStyle = '#0f172a';
      g.lineWidth = 2.4;
      g.lineCap = 'round';
      g.stroke();
      dot(g, cx, cy, 3.5, '#0f172a');
      txt(g, String(s), cx, cy + 36, 28, col, '800', 'center');
      txt(g, '健康指数', cx, cy + 54, 11, '#64748b', '700', 'center');
      var st = stateText(s);
      txt(g, st.text, cx, cy + 76, 12, st.color, '800', 'center');
      txt(g, '0', cx - r - 2, cy + 15, 9, '#94a3b8', '600', 'center');
      txt(g, '100', cx + r + 4, cy + 15, 9, '#94a3b8', '600', 'center');
    }
    function drawAvatar(g, cx, hy, bob, score) {
      var by = 122 - bob;
      var footY = 236 - bob * 0.5;
      g.beginPath();
      g.ellipse(cx, 242, 32 - bob * 0.4, 5, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(100,116,139,0.12)';
      g.fill();
      var swing = exercise >= 3 ? Math.sin(time * 4.2) * 8 : 0;
      line(g, cx - 10, by + 70, cx - 12 + swing, footY - 5, '#475569', 9);
      line(g, cx + 10, by + 70, cx + 12 - swing, footY - 5, '#475569', 9);
      fillRR(g, cx - 23 + swing, footY - 7, 21, 9, 4.5, '#1e293b');
      fillRR(g, cx + 2 - swing, footY - 7, 21, 9, 4.5, '#1e293b');
      var armSwing = exercise >= 3 ? Math.sin(time * 4.2) * 11 : 0;
      line(g, cx - 24, by + 18, cx - 37, by + 55 + armSwing, '#fde3c8', 8);
      line(g, cx + 24, by + 18, cx + 38, by + 55 - armSwing, '#fde3c8', 8);
      dot(g, cx - 37, by + 55 + armSwing, 5.5, '#fde3c8');
      dot(g, cx + 38, by + 55 - armSwing, 5.5, '#fde3c8');
      var shirt = score >= 60 ? '#60a5fa' : (score >= 40 ? '#fbbf24' : '#94a3b8');
      fillRR(g, cx - 25, by, 50, 74, 21, shirt);
      strokeRR(g, cx - 25, by, 50, 74, 21, 'rgba(15,23,42,0.12)', 1.5);
      var pulse = 1 + 0.14 * Math.sin(time * (exercise >= 3 ? 9 : 5.2));
      g.save();
      g.translate(cx, by + 30);
      g.scale(pulse, pulse);
      heartPath(g, 0, 0, 8);
      g.fillStyle = '#ef4444';
      g.fill();
      g.restore();
      fillRR(g, cx - 6, by - 6, 12, 12, 4, '#fde3c8');
      dot(g, cx, hy, 23, '#fde3c8');
      g.beginPath();
      g.arc(cx, hy, 23, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.8;
      g.stroke();
      g.beginPath();
      g.arc(cx, hy - 2, 23, Math.PI * 1.02, Math.PI * 1.98);
      g.strokeStyle = '#334155';
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.stroke();
      if (drink) {
        g.save();
        g.globalAlpha = 0.55;
        dot(g, cx - 14, hy + 7, 4.5, '#fb7185');
        dot(g, cx + 14, hy + 7, 4.5, '#fb7185');
        g.restore();
      }
      if (sleep < 7) {
        g.save();
        g.globalAlpha = 0.4;
        g.beginPath();
        g.ellipse(cx - 8, hy + 4, 6, 3, 0, 0, Math.PI * 2);
        g.fillStyle = '#64748b';
        g.fill();
        g.beginPath();
        g.ellipse(cx + 8, hy + 4, 6, 3, 0, 0, Math.PI * 2);
        g.fillStyle = '#64748b';
        g.fill();
        g.restore();
      }
      if (sleep < 6) {
        line(g, cx - 12, hy - 2, cx - 5, hy - 2, '#334155', 2);
        line(g, cx + 5, hy - 2, cx + 12, hy - 2, '#334155', 2);
      } else {
        dot(g, cx - 8, hy - 2, 2, '#334155');
        dot(g, cx + 8, hy - 2, 2, '#334155');
      }
      if (mind) {
        g.beginPath();
        g.arc(cx, hy + 8, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        g.strokeStyle = '#b45309';
      } else {
        g.beginPath();
        g.arc(cx, hy + 18, 7, 1.15 * Math.PI, 1.85 * Math.PI);
        g.strokeStyle = '#b45309';
      }
      g.lineWidth = 2;
      g.lineCap = 'round';
      g.stroke();
      if (smoke) {
        fillRR(g, cx + 6, hy + 6, 22, 4.5, 2, '#f8fafc');
        strokeRR(g, cx + 6, hy + 6, 22, 4.5, 2, '#94a3b8', 1);
        dot(g, cx + 28, hy + 8, 2.6, '#f97316');
        for (var k = 0; k < 5; k++) {
          var ph = (time * 0.42 + k * 0.2) % 1;
          var px = cx + 32 + Math.sin(ph * 5 + k * 1.3) * 8 + ph * 6;
          var py = hy + 2 - ph * 44;
          g.save();
          g.globalAlpha = 0.5 * (1 - ph * 0.8);
          dot(g, px, py, 3 + ph * 5, '#94a3b8');
          g.restore();
        }
      }
      if (drink) {
        fillRR(g, cx + 40, by + 42, 14, 19, 4, '#fef3c7');
        strokeRR(g, cx + 40, by + 42, 14, 19, 4, '#d97706', 1.4);
        fillRR(g, cx + 42, by + 49, 10, 10, 3, '#f59e0b');
        line(g, cx + 54, by + 48, cx + 59, by + 52, '#d97706', 2);
        line(g, cx + 59, by + 52, cx + 54, by + 56, '#d97706', 2);
      }
      if (exercise >= 3) {
        for (var s2 = 0; s2 < 2; s2++) {
          var ph2 = (time * 1.6 + s2 * 0.5) % 1;
          g.save();
          g.globalAlpha = 0.85 * (1 - ph2);
          dot(g, cx - 31 - s2 * 7, hy - 4 - ph2 * 14, 2.8, '#38bdf8');
          g.restore();
        }
      }
      if (mind) {
        for (var h = 0; h < 2; h++) {
          var hx = cx - 40 - h * 9;
          var hy2 = hy - 16 - h * 10 + Math.sin(time * 2 + h * 1.6) * 3;
          heartPath(g, hx, hy2, 5 + h);
          g.fillStyle = 'rgba(251,113,133,' + (0.8 - h * 0.2).toFixed(2) + ')';
          g.fill();
        }
        if (sleep < 7) {
          var mx = cx - 44, my = hy - 38;
          dot(g, mx, my, 9, '#fbbf24');
          dot(g, mx + 5, my - 3, 8, '#f8fbff');
          for (var z = 0; z < 2; z++) {
            var pz = (time * 0.7 + z * 0.5) % 1;
            g.save();
            g.globalAlpha = 0.9 * (1 - pz);
            txt(g, 'z', mx + 12 + z * 7, my + 4 - pz * 14, 10 + z * 2, '#f59e0b', '800', 'center');
            g.restore();
          }
        }
      } else {
        var clx = cx - 30, cly = hy - 36;
        dot(g, clx - 10, cly + 4, 9, '#cbd5e1');
        dot(g, clx + 2, cly - 2, 12, '#cbd5e1');
        dot(g, clx + 14, cly + 4, 9, '#cbd5e1');
        fillRR(g, clx - 18, cly + 4, 44, 10, 5, '#cbd5e1');
        for (var r = 0; r < 3; r++) {
          var pr = (time * 1.3 + r * 0.33) % 1;
          line(g, clx - 10 + r * 12, cly + 18 + pr * 12, clx - 13 + r * 12, cly + 25 + pr * 12, 'rgba(96,165,250,' + (0.9 - pr * 0.7).toFixed(2) + ')', 2);
        }
      }
      var plx = Math.max(24, cx - 54), ply = 244;
      dot(g, plx, ply, 13, '#ffffff');
      g.beginPath();
      g.arc(plx, ply, 13, 0, Math.PI * 2);
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 1.6;
      g.stroke();
      if (diet) {
        dot(g, plx - 5, ply - 2, 4, '#22c55e');
        dot(g, plx + 4, ply - 4, 3.6, '#f97316');
        dot(g, plx + 3, ply + 5, 3.6, '#ef4444');
        dot(g, plx - 4, ply + 5, 3.2, '#84cc16');
      } else {
        fillRR(g, plx - 8, ply - 6, 16, 12, 5, '#b45309');
        fillRR(g, plx - 8, ply, 16, 4, 2, '#22c55e');
        fillRR(g, plx - 8, ply + 4, 16, 4, 2, '#78350f');
        dot(g, plx - 3, ply - 3, 1, '#fde68a');
        dot(g, plx + 4, ply - 2, 1, '#fde68a');
      }
    }
    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      var s = scoreNow();
      txt(g, '生活方式 → 身体状态', 16, 24, 13, '#0f172a', '800');
      var bob = exercise >= 3 ? Math.abs(Math.sin(time * 4.2)) * 5 : (exercise >= 1 ? Math.abs(Math.sin(time * 2.2)) * 2 : 0);
      drawAvatar(g, w * 0.27, 96, bob, s);
      drawGauge(g, w * 0.76, 100, Math.min(52, w * 0.16), s);
      var bandY = 268;
      fillRR(g, 16, bandY, w - 32, 50, 14, '#ffffff');
      strokeRR(g, 16, bandY, w - 32, 50, 14, '#e2e8f0', 1.2);
      var l1 = '睡眠 ' + sleep + ' 小时 · 运动 ' + exercise + ' 天 · ' + (diet ? '膳食均衡' : '偏食挑食');
      var l2 = (smoke ? '吸烟' : '不吸烟') + ' · ' + (drink ? '饮酒' : '不饮酒') + ' · ' + (mind ? '心情放松' : '心情压抑');
      var l1bad = sleep < 7 || exercise < 3 || !diet;
      var l2bad = smoke || drink || !mind;
      txt(g, l1, w / 2, bandY + 21, 11, l1bad ? '#b45309' : '#15803d', '700', 'center');
      txt(g, l2, w / 2, bandY + 39, 11, l2bad ? '#b91c1c' : '#15803d', '700', 'center');
    }
    canvasObj = H.fitCanvas(canvas, draw, 324);
    btns.smokeOff.addEventListener('click', function () { smoke = false; sync(); });
    btns.smokeOn.addEventListener('click', function () { smoke = true; sync(); });
    btns.drinkOff.addEventListener('click', function () { drink = false; sync(); });
    btns.drinkOn.addEventListener('click', function () { drink = true; sync(); });
    btns.dietOn.addEventListener('click', function () { diet = true; sync(); });
    btns.dietOff.addEventListener('click', function () { diet = false; sync(); });
    btns.mindOn.addEventListener('click', function () { mind = true; sync(); });
    btns.mindOff.addEventListener('click', function () { mind = false; sync(); });
    sleepInput.addEventListener('input', function () { sleep = Number(sleepInput.value); sync(); });
    exerciseInput.addEventListener('input', function () { exercise = Number(exerciseInput.value); sync(); });
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    sync();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      if (canvasObj) canvasObj.destroy();
    };
  };

  /* ============================================================
     5. healthShow：综合实践项目 健康生活宣传展演
     ============================================================ */
  DEMOS.healthShow = function (container, ctx) {
    container.innerHTML = [
      "<div class='demo-wrap'>",
        "<canvas id='healthShow-canvas' class='demo-canvas' style='display:block;width:100%' aria-label='健康生活宣传展板与短视频、演讲的动态预览'></canvas>",
        "<div class='demo-controls'>",
          "<div class='control' style='flex:1 1 100%'>",
            "<div class='control-head'><span>宣传主题</span><output id='healthShow-theme-out'>控烟</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='healthShow-theme-smoke' aria-pressed='true'>控烟</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthShow-theme-eye' aria-pressed='false'>护眼</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthShow-theme-diet' aria-pressed='false'>合理膳食</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthShow-theme-mind' aria-pressed='false'>心理健康</button>",
            "</div>",
          "</div>",
          "<div class='control' style='flex:1 1 100%'>",
            "<div class='control-head'><span>展示形式</span><output id='healthShow-form-out'>海报</output></div>",
            "<div class='btn-row'>",
              "<button type='button' class='btn btn-primary btn-sm' id='healthShow-form-poster' aria-pressed='true'>海报</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthShow-form-video' aria-pressed='false'>短视频</button>",
              "<button type='button' class='btn btn-soft btn-sm' id='healthShow-form-speech' aria-pressed='false'>演讲</button>",
            "</div>",
          "</div>",
          "<div class='control' style='flex:1 1 100%'>",
            "<div class='control-head'><span>添加要点（可多选）</span><output id='healthShow-points-out'>3 条</output></div>",
            "<div class='btn-row' id='healthShow-points'></div>",
          "</div>",
        "</div>",
        "<div class='readout' style='margin-top:10px'>",
          "<div class='readout-item'><div class='readout-label'>当前主题</div><div class='readout-value' id='healthShow-r1' style='font-size:15px'>控烟</div></div>",
          "<div class='readout-item'><div class='readout-label'>展示形式</div><div class='readout-value' id='healthShow-r2' style='font-size:15px'>海报</div></div>",
          "<div class='readout-item'><div class='readout-label'>要点数量</div><div class='readout-value' id='healthShow-r3'>3 <small>条</small></div></div>",
          "<div class='readout-item'><div class='readout-label'>播放状态</div><div class='readout-value' id='healthShow-r4' style='font-size:13px'>循环展示 · 画面会动</div></div>",
        "</div>",
        "<div class='demo-note' id='healthShow-note' style='font-size:13px'></div>",
      "</div>"
    ].join('');

    var THEMES = {
      smoke: {
        name: '控烟', accent: '#0d9488', dark: '#115e59', bg: '#ecfdf5',
        title: '无烟青春 自由呼吸', sub: '拒绝烟草，做不吸烟的新一代',
        points: ['拒绝第一支烟', '远离二手烟', '公共场所不吸烟', '戒烟越早越好'],
        note: '吸烟和二手烟会损害呼吸系统、心血管等多个器官，青少年更要拒绝第一支烟。海报用冷色和禁烟标志突出主题，短视频把要点做成滚动字幕，演讲则逐条讲清楚。'
      },
      eye: {
        name: '护眼', accent: '#16a34a', dark: '#166534', bg: '#f0fdf4',
        title: '爱护眼睛 看见更远', sub: '好习惯，让眼睛更明亮',
        points: ['读写姿势要端正', '用眼 20 分钟远眺', '少看电子屏幕', '每天户外 2 小时'],
        note: '读写姿势端正、用眼一段时间后远眺、控制电子屏幕时间、保证户外活动，都是保护视力的好办法。'
      },
      diet: {
        name: '合理膳食', accent: '#ea580c', dark: '#9a3412', bg: '#fff7ed',
        title: '均衡膳食 健康成长', sub: '三餐规律，少油少盐少糖',
        points: ['三餐规律', '少油少盐少糖', '多吃蔬果', '足量饮水'],
        note: '三餐规律、少油少盐少糖、多吃蔬果、足量饮水，让身体获得全面的营养。'
      },
      mind: {
        name: '心理健康', accent: '#7c3aed', dark: '#5b21b6', bg: '#f5f3ff',
        title: '向阳生长 从心出发', sub: '照顾情绪，也照顾自己',
        points: ['接纳自己的情绪', '主动和朋友聊聊', '保证充足睡眠', '必要时寻求帮助'],
        note: '接纳自己的情绪、主动和朋友聊聊、保证充足睡眠，遇到困难时懂得寻求帮助，都是照顾心理的好方法。'
      }
    };
    var FORM_NAMES = { poster: '海报', video: '短视频', speech: '演讲' };
    var canvas = H.$('#healthShow-canvas', container);
    var themeOut = H.$('#healthShow-theme-out', container);
    var formOut = H.$('#healthShow-form-out', container);
    var pointsOut = H.$('#healthShow-points-out', container);
    var pointsBox = H.$('#healthShow-points', container);
    var noteEl = H.$('#healthShow-note', container);
    var r1 = H.$('#healthShow-r1', container), r2 = H.$('#healthShow-r2', container), r3 = H.$('#healthShow-r3', container), r4 = H.$('#healthShow-r4', container);
    var themeBtns = {
      smoke: H.$('#healthShow-theme-smoke', container),
      eye: H.$('#healthShow-theme-eye', container),
      diet: H.$('#healthShow-theme-diet', container),
      mind: H.$('#healthShow-theme-mind', container)
    };
    var formBtns = {
      poster: H.$('#healthShow-form-poster', container),
      video: H.$('#healthShow-form-video', container),
      speech: H.$('#healthShow-form-speech', container)
    };

    var themeKey = 'smoke';
    var form = 'poster';
    var selected = [0, 1, 2];
    var time = 0;
    var raf = 0, last = 0, alive = true;
    var canvasObj = null;

    function theme() { return THEMES[themeKey]; }
    function selectedPoints() {
      var pts = theme().points, out = [];
      for (var i = 0; i < selected.length; i++) out.push(pts[selected[i]]);
      return out;
    }
    function sync() {
      var th = theme();
      themeOut.textContent = th.name;
      formOut.textContent = FORM_NAMES[form];
      pointsOut.textContent = selected.length + ' 条';
      r1.textContent = th.name;
      r2.textContent = FORM_NAMES[form];
      r3.innerHTML = selected.length + " <small>条</small>";
      var dur = Math.max(4, selected.length * (form === 'video' ? 4 : 6));
      r4.textContent = form === 'poster' ? '循环展示 · 画面会动' : '循环播放 · 约 ' + dur + ' 秒';
      noteEl.innerHTML = '<strong>' + th.name + '宣传：</strong>' + th.note + ' 选主题、换形式、增减要点，预览会立刻变样。';
    }
    function rebuildPoints() {
      pointsBox.innerHTML = '';
      var pts = theme().points;
      for (var i = 0; i < pts.length; i++) {
        (function (idx) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn btn-sm ' + (selected.indexOf(idx) >= 0 ? 'btn-primary' : 'btn-soft');
          b.textContent = pts[idx];
          b.setAttribute('aria-pressed', selected.indexOf(idx) >= 0 ? 'true' : 'false');
          b.addEventListener('click', function () {
            var pos = selected.indexOf(idx);
            if (pos >= 0) selected.splice(pos, 1); else selected.push(idx);
            selected.sort(function (a, b2) { return a - b2; });
            rebuildPoints();
            sync();
          });
          pointsBox.appendChild(b);
        })(i);
      }
    }
    function artSmoke(g, cx, cy, R, t) {
      dot(g, cx, cy, R * 1.02, 'rgba(13,148,136,0.12)');
      g.save();
      g.translate(cx - R * 0.04, cy + R * 0.2);
      g.rotate(-0.32);
      fillRR(g, -R * 0.56, -R * 0.11, R * 0.86, R * 0.22, R * 0.1, '#ffffff');
      strokeRR(g, -R * 0.56, -R * 0.11, R * 0.86, R * 0.22, R * 0.1, '#94a3b8', 1.4);
      fillRR(g, -R * 0.56, -R * 0.11, R * 0.2, R * 0.22, R * 0.1, '#f59e0b');
      g.restore();
      for (var k = 0; k < 3; k++) {
        var ph = (t * 0.55 + k * 0.34) % 1;
        var sx = cx + R * 0.26 + Math.sin(ph * 5 + k * 1.4) * R * 0.12;
        var sy = cy + R * 0.04 - ph * R * 0.5;
        g.save();
        g.globalAlpha = 0.55 * (1 - ph);
        dot(g, sx, sy, R * 0.07 + ph * R * 0.08, '#94a3b8');
        g.restore();
      }
      var ry = cy - R * 0.06;
      g.beginPath();
      g.arc(cx, ry, R * 0.66, 0, Math.PI * 2);
      g.strokeStyle = '#ef4444';
      g.lineWidth = R * 0.13;
      g.stroke();
      g.save();
      g.translate(cx, ry);
      g.rotate(-Math.PI / 4);
      fillRR(g, -R * 0.62, -R * 0.065, R * 1.24, R * 0.13, R * 0.065, '#ef4444');
      g.restore();
    }
    function artEye(g, cx, cy, R, t) {
      dot(g, cx, cy, R * 1.02, 'rgba(22,163,74,0.1)');
      var blink = (t % 3.2) > 3.02 ? 0.12 : 1;
      var ey = cy + R * 0.04;
      g.beginPath();
      g.moveTo(cx - R * 0.82, ey);
      g.quadraticCurveTo(cx, ey - R * 0.74 * blink, cx + R * 0.82, ey);
      g.quadraticCurveTo(cx, ey + R * 0.74 * blink, cx - R * 0.82, ey);
      g.closePath();
      g.fillStyle = '#ffffff';
      g.fill();
      g.strokeStyle = '#16a34a';
      g.lineWidth = Math.max(2, R * 0.065);
      g.lineJoin = 'round';
      g.stroke();
      if (blink > 0.5) {
        var look = Math.sin(t * 0.9);
        var ix = cx + look * R * 0.3, iy = ey - R * 0.02;
        dot(g, ix, iy, R * 0.32, '#34d399');
        dot(g, ix, iy, R * 0.2, '#16a34a');
        dot(g, ix, iy, R * 0.1, '#0f172a');
        dot(g, ix - R * 0.1, iy - R * 0.1, R * 0.06, '#ffffff');
      }
      line(g, cx - R * 0.82, ey, cx - R * 0.98, ey - R * 0.14, '#16a34a', Math.max(1.6, R * 0.05));
      line(g, cx + R * 0.82, ey, cx + R * 0.98, ey - R * 0.14, '#16a34a', Math.max(1.6, R * 0.05));
      for (var k = 0; k < 3; k++) {
        var a = -1.9 + k * 1.3;
        var ph = 0.5 + 0.5 * Math.sin(t * 2 + k * 1.7);
        var sx = cx + Math.cos(a) * R * 1.12, sy = cy + Math.sin(a) * R * 0.94;
        g.save();
        g.globalAlpha = 0.35 + 0.55 * ph;
        line(g, sx - R * 0.07, sy, sx + R * 0.07, sy, '#22c55e', 2);
        line(g, sx, sy - R * 0.07, sx, sy + R * 0.07, '#22c55e', 2);
        g.restore();
      }
    }
    function artDiet(g, cx, cy, R, t) {
      dot(g, cx, cy, R * 1.0, 'rgba(234,88,12,0.08)');
      dot(g, cx - R * 0.1, cy, R * 0.86, '#ffffff');
      g.beginPath();
      g.arc(cx - R * 0.1, cy, R * 0.86, 0, Math.PI * 2);
      g.strokeStyle = '#fdba74';
      g.lineWidth = Math.max(2, R * 0.07);
      g.stroke();
      var foods = [
        { a: -2.3, r: 0.24, c: '#22c55e' }, { a: -1.2, r: 0.22, c: '#f97316' }, { a: -0.1, r: 0.23, c: '#ef4444' },
        { a: 1.0, r: 0.21, c: '#eab308' }, { a: 2.2, r: 0.22, c: '#84cc16' }, { a: 3.3, r: 0.2, c: '#fb923c' }
      ];
      for (var i = 0; i < foods.length; i++) {
        var f = foods[i];
        var wob = Math.sin(t * 1.3 + i * 0.9) * 0.05;
        var fx = cx - R * 0.1 + Math.cos(f.a + wob) * R * 0.5;
        var fy = cy + Math.sin(f.a + wob) * R * 0.5;
        dot(g, fx, fy, R * f.r, f.c);
        dot(g, fx - R * 0.06, fy - R * 0.06, R * f.r * 0.3, 'rgba(255,255,255,0.4)');
      }
      var gx = cx + R * 0.92, gy = cy - R * 0.15;
      fillRR(g, gx, gy, R * 0.44, R * 0.8, R * 0.12, '#e0f2fe');
      strokeRR(g, gx, gy, R * 0.44, R * 0.8, R * 0.12, '#38bdf8', 1.6);
      fillRR(g, gx + R * 0.05, gy + R * 0.32, R * 0.34, R * 0.42, R * 0.08, '#7dd3fc');
      for (var b = 0; b < 2; b++) {
        var pb = (t * 0.6 + b * 0.5) % 1;
        dot(g, gx + R * (0.16 + b * 0.14), gy + R * (0.68 - pb * 0.3), R * 0.05, 'rgba(255,255,255,0.85)');
      }
    }
    function artMind(g, cx, cy, R, t) {
      var br = 0.5 + 0.5 * Math.sin(t * 1.3);
      for (var k = 0; k < 2; k++) {
        g.beginPath();
        g.arc(cx, cy, R * (0.78 + k * 0.2 + br * 0.08), 0, Math.PI * 2);
        g.strokeStyle = 'rgba(124,58,237,' + (0.3 - k * 0.12).toFixed(2) + ')';
        g.lineWidth = Math.max(2, R * 0.07);
        g.stroke();
      }
      var sr = R * 0.5;
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4 + Math.sin(t * 0.7) * 0.1;
        line(g, cx + Math.cos(a) * sr * 1.18, cy + Math.sin(a) * sr * 1.18, cx + Math.cos(a) * sr * 1.46, cy + Math.sin(a) * sr * 1.46, '#f59e0b', Math.max(2, R * 0.06));
      }
      dot(g, cx, cy, sr, '#fbbf24');
      dot(g, cx, cy, sr * 0.82, '#fcd34d');
      dot(g, cx - sr * 0.32, cy - sr * 0.14, sr * 0.1, '#7c2d12');
      dot(g, cx + sr * 0.32, cy - sr * 0.14, sr * 0.1, '#7c2d12');
      g.beginPath();
      g.arc(cx, cy + sr * 0.06, sr * 0.36, 0.15 * Math.PI, 0.85 * Math.PI);
      g.strokeStyle = '#7c2d12';
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      g.stroke();
      for (var h = 0; h < 2; h++) {
        var ph = (t * 0.35 + h * 0.5) % 1;
        heartPath(g, cx + (h ? R * 0.66 : -R * 0.68), cy - R * 0.46 - ph * R * 0.22, R * 0.12);
        g.fillStyle = 'rgba(244,114,182,' + (0.9 - ph * 0.55).toFixed(2) + ')';
        g.fill();
      }
    }
    function drawArt(g, key, cx, cy, R, t) {
      if (key === 'smoke') artSmoke(g, cx, cy, R, t);
      else if (key === 'eye') artEye(g, cx, cy, R, t);
      else if (key === 'diet') artDiet(g, cx, cy, R, t);
      else artMind(g, cx, cy, R, t);
    }
    function drawPoster(g, w, h, th, t) {
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      fillRR(g, 10, 10, w - 20, h - 20, 18, th.bg);
      strokeRR(g, 10, 10, w - 20, h - 20, 18, th.accent, 1.6);
      drawChip(g, w - 44, 34, FORM_NAMES.poster, th.accent, '#ffffff', 11);
      txt(g, '健康生活 · ' + th.name, 24, 38, 11, th.accent, '700');
      txt(g, th.title, w / 2, 77, w < 280 ? 18 : 20, th.dark, '800', 'center');
      txt(g, th.sub, w / 2, 98, 12, '#475569', '600', 'center');
      fillRR(g, 22, 110, w - 44, 82, 14, 'rgba(255,255,255,0.65)');
      drawArt(g, themeKey, w / 2, 150, 36, t);
      fillRR(g, 22, 204, w - 44, 100, 14, '#ffffff');
      strokeRR(g, 22, 204, w - 44, 100, 14, 'rgba(15,23,42,0.08)', 1.2);
      txt(g, '宣传要点', 34, 222, 11, th.accent, '700');
      var pts = selectedPoints();
      if (!pts.length) {
        txt(g, '还没有要点，点下面的按钮添加', w / 2, 264, 12, '#94a3b8', '600', 'center');
      } else {
        for (var i = 0; i < pts.length; i++) {
          var yy = 244 + i * 18.5;
          dot(g, 38, yy - 4, 3.2, th.accent);
          txt(g, pts[i], 47, yy, 12, '#334155', '700');
        }
      }
    }
    function drawVideo(g, w, h, th, t) {
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      fillRR(g, 10, 10, w - 20, h - 20, 18, '#0f172a');
      txt(g, '健康生活 · 短视频', w / 2, 32, 11, '#e2e8f0', '700', 'center');
      var pw = Math.min(160, w - 84), ph = 250;
      var px = (w - pw) / 2, py = 44;
      fillRR(g, px, py, pw, ph, 24, '#111827');
      strokeRR(g, px, py, pw, ph, 24, '#334155', 2);
      fillRR(g, px + 6, py + 8, pw - 12, ph - 16, 17, th.bg);
      fillRR(g, w / 2 - 14, py + 3, 28, 5, 2.5, '#334155');
      var cx = w / 2;
      txt(g, '健康生活 · ' + th.name, cx, py + 32, 10, th.accent, '700', 'center');
      drawArt(g, themeKey, cx, py + 94, 30, t);
      txt(g, th.title, cx, py + 158, 13, th.dark, '800', 'center');
      var pts = selectedPoints();
      var cap = pts.length ? pts[Math.floor(t / 2.4) % pts.length] : '点下面按钮添加要点';
      fillRR(g, cx - (pw - 24) / 2, py + 174, pw - 24, 26, 13, 'rgba(15,23,42,0.82)');
      txt(g, cap, cx, py + 191, 11, '#ffffff', '700', 'center');
      var barW = pw - 36, barX = cx - barW / 2, barY = py + 216;
      fillRR(g, barX, barY, barW, 4, 2, 'rgba(255,255,255,0.7)');
      var loop = (t % 6) / 6;
      fillRR(g, barX, barY, Math.max(4, barW * loop), 4, 2, th.accent);
      var pr = 10 + Math.sin(t * 4) * 1.2;
      dot(g, px + pw - 24, py + 32, pr, th.accent);
      g.beginPath();
      g.moveTo(px + pw - 27, py + 26);
      g.lineTo(px + pw - 27, py + 38);
      g.lineTo(px + pw - 17, py + 32);
      g.closePath();
      g.fillStyle = '#ffffff';
      g.fill();
      for (var k = 0; k < 2; k++) {
        var lx = 22 + k * 8, ly = 150 + k * 46 + Math.sin(t * 1.6 + k) * 8;
        heartPath(g, lx, ly, 7 - k * 1.5);
        g.fillStyle = 'rgba(244,114,182,' + (0.75 - k * 0.2).toFixed(2) + ')';
        g.fill();
        var rx = w - 22 - k * 8, ry = 190 + k * 30 + Math.sin(t * 1.4 + k * 1.3) * 8;
        heartPath(g, rx, ry, 7 - k * 1.5);
        g.fillStyle = 'rgba(56,189,248,' + (0.7 - k * 0.2).toFixed(2) + ')';
        g.fill();
      }
    }
    function drawSpeech(g, w, h, th, t) {
      g.fillStyle = '#f8fbff';
      g.fillRect(0, 0, w, h);
      fillRR(g, 10, 10, w - 20, h - 20, 18, th.bg);
      strokeRR(g, 10, 10, w - 20, h - 20, 18, th.accent, 1.6);
      drawChip(g, w - 44, 34, FORM_NAMES.speech, th.accent, '#ffffff', 11);
      txt(g, '健康生活 · ' + th.name, 24, 38, 11, th.accent, '700');
      fillRR(g, 24, 50, w - 48, 32, 10, '#ffffff');
      strokeRR(g, 24, 50, w - 48, 32, 10, th.accent, 1.2);
      txt(g, th.title, w / 2, 71, 15, th.dark, '800', 'center');
      fillRR(g, w / 2 - 58, 90, 116, 84, 12, '#ffffff');
      strokeRR(g, w / 2 - 58, 90, 116, 84, 12, 'rgba(15,23,42,0.08)', 1.2);
      drawArt(g, themeKey, w / 2, 132, 31, t);
      for (var a = 0; a < 5; a++) {
        var ax = 30 + a * (w - 60) / 4;
        var ac = a % 2 ? '#94a3b8' : '#cbd5e1';
        dot(g, ax, 301, 9, ac);
        fillRR(g, ax - 12, 307, 24, 11, 7, ac);
      }
      fillRR(g, w / 2 - 34, 240, 68, 48, 8, '#1e293b');
      fillRR(g, w / 2 - 41, 234, 82, 11, 4, '#334155');
      fillRR(g, w / 2 - 18, 210, 36, 34, 12, th.accent);
      dot(g, w / 2, 194, 15, '#fde3c8');
      g.beginPath();
      g.arc(w / 2, 194, 15, 0, Math.PI * 2);
      g.strokeStyle = '#d6a06a';
      g.lineWidth = 1.8;
      g.stroke();
      g.beginPath();
      g.arc(w / 2, 192, 15, Math.PI * 1.05, Math.PI * 1.95);
      g.strokeStyle = '#334155';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.stroke();
      dot(g, w / 2 - 5, 194, 1.5, '#334155');
      dot(g, w / 2 + 5, 194, 1.5, '#334155');
      g.beginPath();
      g.arc(w / 2, 198, 4, 0.15 * Math.PI, 0.85 * Math.PI);
      g.strokeStyle = '#b45309';
      g.lineWidth = 1.5;
      g.lineCap = 'round';
      g.stroke();
      line(g, w / 2 + 24, 214, w / 2 + 24, 234, '#334155', 2.4);
      dot(g, w / 2 + 24, 208, 5, '#334155');
      for (var k = 0; k < 3; k++) {
        var al = 0.25 + 0.55 * Math.abs(Math.sin(t * 3.2 - k * 0.7));
        g.save();
        g.globalAlpha = al;
        g.beginPath();
        g.arc(w / 2 - 10, 196, 16 + k * 9, Math.PI * 0.75, Math.PI * 1.25);
        g.strokeStyle = th.accent;
        g.lineWidth = 2.2;
        g.lineCap = 'round';
        g.stroke();
        g.restore();
      }
      var pts = selectedPoints();
      var idx = pts.length ? Math.floor(t / 2.6) % pts.length : -1;
      var text = idx >= 0 ? pts[idx] : '还没有要点';
      var bx = w / 2 + 22, bw = w - 14 - bx;
      var by = 176;
      var pph = pts.length ? (t / 2.6) % 1 : 0.5;
      var pop = 1 - 0.08 * Math.max(0, 1 - pph * 6);
      g.save();
      g.translate(bx + bw / 2, by + 20);
      g.scale(pop, pop);
      g.translate(-(bx + bw / 2), -(by + 20));
      fillRR(g, bx, by, bw, 40, 12, '#ffffff');
      strokeRR(g, bx, by, bw, 40, 12, th.accent, 1.4);
      g.beginPath();
      g.moveTo(bx + 2, by + 16);
      g.lineTo(bx - 8, by + 20);
      g.lineTo(bx + 2, by + 26);
      g.closePath();
      g.fillStyle = '#ffffff';
      g.fill();
      txt(g, text, bx + bw / 2, by + 25, 11, th.dark, '700', 'center');
      g.restore();
    }
    function draw(g, w, h) {
      var th = theme();
      if (form === 'poster') drawPoster(g, w, h, th, time);
      else if (form === 'video') drawVideo(g, w, h, th, time);
      else drawSpeech(g, w, h, th, time);
    }
    canvasObj = H.fitCanvas(canvas, draw, 330);
    Object.keys(THEMES).forEach(function (key) {
      themeBtns[key].addEventListener('click', function () {
        if (themeKey === key) return;
        themeKey = key;
        selected = [0, 1, 2];
        Object.keys(THEMES).forEach(function (k) { setPressed(themeBtns[k], k === themeKey); });
        rebuildPoints();
        sync();
      });
    });
    Object.keys(FORM_NAMES).forEach(function (key) {
      formBtns[key].addEventListener('click', function () {
        form = key;
        Object.keys(FORM_NAMES).forEach(function (k) { setPressed(formBtns[k], k === form); });
        sync();
      });
    });
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      time += dt;
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }
    rebuildPoints();
    sync();
    raf = requestAnimationFrame(loop);
    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      if (canvasObj) canvasObj.destroy();
    };
  };
})();
