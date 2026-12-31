/* 小从同学的物理闯关 · 九年级全一册 第13-17章 互动实验（p9a） */
(function () {
  'use strict';
  var EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  var D = XC_KIT.D;
  var clamp = D.clamp;
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';

  function fx(v, n) { return Number(v).toFixed(n == null ? 2 : n); }
  function sup(n) {
    var map = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
    return String(n).split('').map(function (c) { return map[c] || c; }).join('');
  }
  function sci(v, digits) {
    v = Number(v);
    if (!isFinite(v) || v === 0) return '0';
    var e = Math.floor(Math.log(v) / Math.LN10);
    var m = v / Math.pow(10, e);
    if (m >= 9.995) { m /= 10; e += 1; }
    return m.toFixed(digits == null ? 2 : digits) + '×10' + sup(e);
  }
  function bg(g, w, h) {
    var grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#FFFFFF');
    grd.addColorStop(1, '#F1F5F9');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  }
  function outlined(g, str, x, y, size, fill, weight, align) {
    g.font = (weight || '800') + ' ' + size + 'px ' + FONT;
    g.textAlign = align || 'center';
    g.textBaseline = 'alphabetic';
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255,255,255,0.88)';
    g.strokeText(String(str), x, y);
    g.fillStyle = fill;
    g.fillText(String(str), x, y);
  }

  /* ---------- 电路图共用绘图小工具（exp15-17） ---------- */
  function drawDots(g, pts, spacing, speed, t, color, r) {
    var segs = [], total = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1];
      var len = Math.sqrt(dx * dx + dy * dy);
      segs.push({ x: pts[i][0], y: pts[i][1], dx: dx, dy: dy, len: len, start: total });
      total += len;
    }
    if (total <= 0) return;
    var n = Math.max(1, Math.round(total / spacing));
    var gap = total / n;
    var off = (t * speed) % gap;
    for (var k = 0; k < n; k++) {
      var d = (off + k * gap) % total;
      for (var j = 0; j < segs.length; j++) {
        var sg = segs[j];
        if (d >= sg.start && d <= sg.start + sg.len) {
          var f = sg.len ? (d - sg.start) / sg.len : 0;
          D.circle(g, sg.x + sg.dx * f, sg.y + sg.dy * f, r, color);
          break;
        }
      }
    }
  }
  function drawBattery(g, x, y, voltage) {
    D.line(g, x - 14, y, x - 7, y, '#475569', 2.4);
    D.line(g, x - 7, y - 13, x - 7, y + 13, '#0F172A', 2.6);
    D.line(g, x + 7, y - 7, x + 7, y + 7, '#0F172A', 5);
    D.line(g, x + 7, y, x + 14, y, '#475569', 2.4);
    D.txt(g, '＋', x - 12, y - 17, 11, '#DC2626', '800', 'center');
    D.txt(g, '－', x + 12, y - 17, 11, '#2563EB', '800', 'center');
    D.txt(g, fx(voltage, 1) + ' V', x, y + 22, 11.5, '#334155', '750', 'center');
  }
  function drawSwitch(g, x, y, closed) {
    D.line(g, x - 13, y, x + 13, y, 'rgba(0,0,0,0)', 1);
    if (closed) D.line(g, x - 13, y, x + 13, y, '#334155', 2.8);
    else D.line(g, x - 13, y, x + 9, y - 13, '#334155', 2.8);
    D.circle(g, x - 13, y, 3.4, '#334155');
    D.circle(g, x + 13, y, 3.4, closed ? '#334155' : '#FFFFFF', '#334155', 1.5);
  }
  function drawBulb(g, x, y, I, R, t) {
    var P = I * I * R;
    var b = clamp(P / 0.9, 0, 1);
    var lit = I > 0.001;
    if (lit) {
      var pulse = 0.92 + 0.08 * Math.sin(t * 7 + x);
      var rad = 22 + 13 * b;
      var grd = g.createRadialGradient(x, y, 2, x, y, rad);
      grd.addColorStop(0, 'rgba(250,204,21,' + ((0.55 + 0.35 * b) * pulse).toFixed(3) + ')');
      grd.addColorStop(0.6, 'rgba(253,224,71,' + ((0.22 + 0.18 * b) * pulse).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(253,224,71,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
    D.circle(g, x, y, 16, lit ? '#FEF9C3' : '#F8FAFC', lit ? '#D97706' : '#94A3B8', 2.2);
    D.line(g, x - 7, y - 7, x + 7, y + 7, lit ? '#D97706' : '#94A3B8', 2);
    D.line(g, x - 7, y + 7, x + 7, y - 7, lit ? '#D97706' : '#94A3B8', 2);
    if (lit) D.circle(g, x - 5, y - 5, 2.6, 'rgba(255,255,255,0.85)');
  }
  function drawAmmeter(g, x, y, reading) {
    D.circle(g, x, y, 16, '#FFFFFF', '#334155', 2.2);
    D.txt(g, 'A', x, y + 5, 14, '#334155', '800', 'center');
    D.txt(g, fx(reading, 2) + ' A', x, y + 31, 11, '#2563EB', '750', 'center');
  }
  function drawRheostat(g, x, y, ww, hh, pct) {
    D.fillRR(g, x - ww / 2, y - hh / 2, ww, hh, 5, '#FFF7ED');
    D.strokeRR(g, x - ww / 2, y - hh / 2, ww, hh, 5, '#EA580C', 2);
    var n = 8;
    g.beginPath();
    for (var i = 0; i <= n * 2; i++) {
      var px = x - ww / 2 + 6 + (ww - 12) * i / (n * 2);
      var py = y - 4 + (i % 2 ? -4 : 4);
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.strokeStyle = '#F97316'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
    var sx = x - ww / 2 + ww * clamp(pct, 0, 100) / 100;
    D.line(g, x - ww / 2 + 2, y + hh / 2 - 5, sx, y + hh / 2 - 5, '#EA580C', 3);
    D.line(g, sx, y + hh / 2 - 5, x + ww / 2 - 2, y + hh / 2 - 5, '#CBD5E1', 3);
    D.arrow(g, sx, y - 26, sx, y - hh / 2 - 2, '#EA580C', 2.2);
    D.txt(g, '滑片', sx, y - 34, 10, '#B45309', '700', 'center');
    return sx;
  }
  function drawVoltmeter(g, x, y, reading, wireY, color) {
    color = color || '#2563EB';
    D.line(g, x - 32, wireY, x - 32, y, color, 2);
    D.line(g, x - 32, y, x - 17, y, color, 2);
    D.line(g, x + 32, wireY, x + 32, y, color, 2);
    D.line(g, x + 32, y, x + 17, y, color, 2);
    D.circle(g, x, y, 16, '#FFFFFF', color, 2.2);
    D.txt(g, 'V', x, y + 5, 14, color, '800', 'center');
    D.txt(g, reading, x, wireY - 12, 10.5, color, '750', 'center');
  }

  /* ============================================================
     实验 13：比较不同物质的吸热能力
     ============================================================ */
  EX.exp13 = {
    init: function (container, ctx) {
      var C_W = 4200, C_O = 2000, T0 = 20;
      var sim = { time: 0, waterT: T0, oilT: T0, records: [], valid: 0, power: 200, mass: 200, lastT: null };

      function resetSim(power, mass) {
        sim.time = 0; sim.waterT = T0; sim.oilT = T0; sim.records = []; sim.valid = 0;
        sim.power = power; sim.mass = mass; sim.lastT = null;
      }
      function compute(s) {
        var mkg = s.mass / 1000;
        var Q = s.power * sim.time;
        return {
          time: sim.time,
          waterT: sim.waterT,
          oilT: sim.oilT,
          diff: sim.oilT - sim.waterT,
          Q: Q,
          needW10: C_W * mkg * 10,
          needO10: C_O * mkg * 10,
          records: sim.records.length,
          valid: sim.valid
        };
      }
      function recordHtml() {
        if (!sim.records.length) return '<span style="font-size:11px;font-weight:600;color:#94a3b8">还没有记录</span>';
        var list = sim.records.slice(-3);
        var start = sim.records.length - list.length + 1;
        var rows = list.map(function (r, i) {
          return '#' + (start + i) + ' t=' + fx(r.time, 1) + 's 水' + fx(r.waterT, 1) + '℃ 油' + fx(r.oilT, 1) + '℃';
        });
        return '<span style="font-size:11px;line-height:1.7;font-weight:650;color:#334155">共 ' + sim.records.length + ' 组<br>' + rows.join('<br>') + '</span>';
      }

      function drawBeaker(g, cx, top, bottom, halfW, temp, c1, c2, heating, t) {
        var yL = bottom - (bottom - top) * 0.78;
        g.save();
        g.beginPath();
        g.moveTo(cx - halfW, top);
        g.lineTo(cx - halfW, bottom - 12);
        g.quadraticCurveTo(cx - halfW, bottom, cx - halfW + 12, bottom);
        g.lineTo(cx + halfW - 12, bottom);
        g.quadraticCurveTo(cx + halfW, bottom, cx + halfW, bottom - 12);
        g.lineTo(cx + halfW, top);
        g.closePath();
        g.fillStyle = 'rgba(241,245,249,0.9)'; g.fill();
        g.save();
        g.beginPath();
        g.moveTo(cx - halfW + 2, yL);
        g.lineTo(cx - halfW + 2, bottom - 12);
        g.quadraticCurveTo(cx - halfW + 2, bottom - 2, cx - halfW + 12, bottom - 2);
        g.lineTo(cx + halfW - 12, bottom - 2);
        g.quadraticCurveTo(cx + halfW - 2, bottom - 2, cx + halfW - 2, bottom - 12);
        g.lineTo(cx + halfW - 2, yL);
        g.closePath();
        var grd = g.createLinearGradient(0, yL, 0, bottom);
        grd.addColorStop(0, c1); grd.addColorStop(1, c2);
        g.fillStyle = grd; g.fill();
        g.beginPath();
        for (var px = 0; px <= 2 * halfW - 8; px += 3) {
          var yy = yL + Math.sin(px * 0.12 + t * 2.2) * 1.4;
          if (px === 0) g.moveTo(cx - halfW + 4 + px, yy); else g.lineTo(cx - halfW + 4 + px, yy);
        }
        g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.6; g.stroke();
        if (heating) {
          for (var i = 0; i < 7; i++) {
            var ph = (t * (0.35 + i * 0.07) + i * 0.37) % 1;
            var bx = cx + Math.sin(i * 1.7 + t * 1.2) * (halfW - 14);
            var by = bottom - 14 - ph * (bottom - 14 - (yL + 10));
            D.circle(g, bx, by, 1.4 + (i % 3) * 0.7, 'rgba(255,255,255,' + (0.55 * (1 - ph) + 0.15).toFixed(3) + ')');
          }
        }
        g.restore();
        g.beginPath();
        g.moveTo(cx - halfW, top);
        g.lineTo(cx - halfW, bottom - 12);
        g.quadraticCurveTo(cx - halfW, bottom, cx - halfW + 12, bottom);
        g.lineTo(cx + halfW - 12, bottom);
        g.quadraticCurveTo(cx + halfW, bottom, cx + halfW, bottom - 12);
        g.lineTo(cx + halfW, top);
        g.strokeStyle = '#94A3B8'; g.lineWidth = 2; g.stroke();
        D.line(g, cx - halfW - 3, top, cx + halfW + 3, top, '#64748B', 3);
        D.line(g, cx - halfW + 8, top + 14, cx - halfW + 8, bottom - 30, 'rgba(255,255,255,0.7)', 3);
        g.restore();
      }
      function drawThermo(g, x, yTop, yBottom, temp, color) {
        var bulbR = 7;
        var tubeTop = yTop + 4, tubeBot = yBottom - bulbR - 2;
        D.fillRR(g, x - 3.5, tubeTop, 7, tubeBot - tubeTop + 2, 3.5, '#FFFFFF');
        D.strokeRR(g, x - 3.5, tubeTop, 7, tubeBot - tubeTop + 2, 3.5, '#94A3B8', 1.4);
        var f = clamp((temp - 20) / 80, 0, 1);
        var colH = Math.max(2, (tubeBot - tubeTop) * f);
        D.fillRR(g, x - 2, tubeBot - colH + 1, 4, colH, 2, color);
        D.circle(g, x, yBottom - bulbR, bulbR, color, '#FFFFFF', 1.5);
        [20, 60, 100].forEach(function (v) {
          var ty = tubeBot - (tubeBot - tubeTop) * (v - 20) / 80;
          D.line(g, x + 5, ty, x + 9, ty, '#CBD5E1', 1.2);
        });
      }
      function drawHeater(g, cx, halfW, y, heating, t) {
        var ww = halfW * 2 + 14;
        if (heating) {
          var glow = 0.22 + 0.1 * Math.sin(t * 7);
          var grd = g.createLinearGradient(0, y - 8, 0, y + 28);
          grd.addColorStop(0, 'rgba(251,146,60,0)');
          grd.addColorStop(0.5, 'rgba(251,146,60,' + glow.toFixed(3) + ')');
          grd.addColorStop(1, 'rgba(251,146,60,0)');
          g.fillStyle = grd; g.fillRect(cx - ww / 2 - 8, y - 8, ww + 16, 36);
        }
        D.fillRR(g, cx - ww / 2, y, ww, 20, 7, '#E2E8F0');
        D.strokeRR(g, cx - ww / 2, y, ww, 20, 7, '#CBD5E1', 1.5);
        g.beginPath();
        for (var i = 0; i <= 12; i++) {
          var px = cx - ww / 2 + 8 + (ww - 16) * i / 12;
          var py = y + 10 + (i % 2 ? -4 : 4);
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.strokeStyle = heating ? '#EA580C' : '#94A3B8';
        g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
        D.line(g, cx - ww / 2 + 10, y + 20, cx - ww / 2 + 10, y + 26, '#94A3B8', 2);
        D.line(g, cx + ww / 2 - 10, y + 20, cx + ww / 2 - 10, y + 26, '#94A3B8', 2);
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 312,
          ariaLabel: '水和食用油吸热升温对比实验',
          draw: function (g, w, h, s, t) {
            bg(g, w, h);
            var heating = s.heat === 'on';
            D.txt(g, '控制变量：质量相同、热源相同', 18, 26, 11, '#64748B', '600');
            D.txt(g, (heating ? '加热中 · ' : '已停止 · ') + 't = ' + fx(sim.time, 1) + ' s', w - 18, 26, 12, heating ? '#EA580C' : '#64748B', '750', 'right');
            var halfW = Math.min(52, Math.max(34, w * 0.155));
            var top = 80, bottom = 206;
            var cxW = w * 0.29, cxO = w * 0.71;
            D.txt(g, '水 · ' + s.mass + ' g', cxW, 66, 12, '#0369A1', '750', 'center');
            D.txt(g, '食用油 · ' + s.mass + ' g', cxO, 66, 12, '#B45309', '750', 'center');
            drawBeaker(g, cxW, top, bottom, halfW, sim.waterT, 'rgba(125,211,252,0.9)', 'rgba(14,165,233,0.92)', heating, t);
            drawBeaker(g, cxO, top, bottom, halfW, sim.oilT, 'rgba(253,230,138,0.95)', 'rgba(245,158,11,0.92)', heating, t);
            outlined(g, fx(sim.waterT, 1) + '℃', cxW, top + 40, 21, '#075985', '800', 'center');
            outlined(g, fx(sim.oilT, 1) + '℃', cxO, top + 40, 21, '#92400E', '800', 'center');
            drawThermo(g, cxW + halfW + 22, top + 4, bottom - 4, sim.waterT, '#0EA5E9');
            drawThermo(g, cxO + halfW + 22, top + 4, bottom - 4, sim.oilT, '#F59E0B');
            drawHeater(g, cxW, halfW, bottom + 8, heating, t);
            drawHeater(g, cxO, halfW, bottom + 8, heating, t);
            D.txt(g, '相同电加热器 · 忽略热损失', w / 2, 258, 11, '#64748B', '600', 'center');
            D.txt(g, '水的比热容 c水 = 4.2×10³ J/(kg·℃)', 18, 280, 11, '#0369A1', '650');
            D.txt(g, '食用油 c油 ≈ 2.0×10³ J/(kg·℃)', 18, 297, 11, '#B45309', '650');
          }
        },
        controls: [
          { type: 'range', id: 'power', label: '电加热器功率', min: 100, max: 400, step: 50, value: 200, unit: ' W' },
          { type: 'range', id: 'mass', label: '液体质量（水、油相同）', min: 100, max: 300, step: 50, value: 200, unit: ' g' },
          { type: 'buttons', id: 'heat', label: '加热开关', value: 'off', options: [{ label: '停止加热', value: 'off' }, { label: '开始加热', value: 'on' }] }
        ],
        actions: [
          { id: 'record', label: '记录数据', primary: true, run: function (api) {
            sim.records.push({ time: sim.time, waterT: sim.waterT, oilT: sim.oilT });
            if (sim.time >= 20) sim.valid += 1;
            api.refresh();
            api.toast('已记录第 ' + sim.records.length + ' 组数据');
          } },
          { id: 'reset', label: '恢复初始', run: function (api) {
            api.setMany({ power: 200, mass: 200, heat: 'off' });
            resetSim(200, 200);
            api.refresh();
          } }
        ],
        readouts: [
          { label: '加热时间 t', value: function (s, m) { return fx(m.time, 1); }, unit: 's' },
          { label: '水的温度', value: function (s, m) { return fx(m.waterT, 1); }, unit: '℃' },
          { label: '食用油的温度', value: function (s, m) { return fx(m.oilT, 1); }, unit: '℃' },
          { label: '加热器供给的热量 Q = Pt', value: function (s, m) { return sci(m.Q, 2); }, unit: 'J' },
          { label: '升高 10℃ 需要吸收的热量', html: true, value: function (s, m) {
            return '<span style="font-size:11.5px;font-weight:750">水 ' + sci(m.needW10, 2) + ' J　油 ' + sci(m.needO10, 2) + ' J</span>';
          } },
          { label: '数据记录', html: true, value: function (s, m) { return recordHtml(); } }
        ],
        compute: compute,
        tasks: [
          { id: 't1', label: '开始加热，让水的温度升到 30℃ 以上', test: function (s, m) { return m.waterT >= 30; } },
          { id: 't2', label: '加热至少 20 s 后，记录一组水和食用油的温度', test: function (s, m) { return m.valid >= 1; } },
          { id: 't3', label: '比较升温快慢：让食用油的温度比水高 8℃ 以上', test: function (s, m) { return m.diff >= 8; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        animate: function (api, t) {
          var s = api.state;
          if (s.power !== sim.power || s.mass !== sim.mass) resetSim(s.power, s.mass);
          if (sim.lastT == null) sim.lastT = t;
          var dt = Math.min(0.1, Math.max(0, t - sim.lastT));
          sim.lastT = t;
          if (s.heat === 'on') {
            var mkg = s.mass / 1000;
            var dQ = s.power * dt;
            sim.time += dt;
            if (sim.waterT < 100) sim.waterT = Math.min(100, sim.waterT + dQ / (C_W * mkg));
            if (sim.oilT < 250) sim.oilT = Math.min(250, sim.oilT + dQ / (C_O * mkg));
          }
        },
        stageCaption: '先把“加热开关”切到开始加热，观察温度计；加热一会儿再点“记录数据”，比较不同时刻的温度。',
        note: '质量相同的水和食用油用相同的电加热器加热，相同时间内吸收的热量相同。食用油的比热容小，升温更快；要让水升高相同的温度，需要加热更长时间。比热容是物质本身的特性，可用 Q = cmΔt 计算热量。'
      });
    }
  };

  /* ============================================================
     实验 14：热机效率模拟
     ============================================================ */
  EX.exp14 = {
    init: function (container, ctx) {
      var QVAL = { gasoline: 4.6e7, diesel: 4.3e7, hydrogen: 1.4e8 };
      var FNAME = { gasoline: '汽油', diesel: '柴油', hydrogen: '氢' };
      function compute(s) {
        var q = QVAL[s.fuel] || QVAL.gasoline;
        var qOut = q * s.mass;
        var lossPct = s.exhaust + s.heat + s.friction + s.incomplete;
        var eta = Math.max(0, 100 - lossPct);
        return {
          q: q, qOut: qOut, lossPct: lossPct, eta: eta,
          wUse: qOut * eta / 100,
          lossExhaust: qOut * s.exhaust / 100,
          lossHeat: qOut * s.heat / 100,
          lossFriction: qOut * s.friction / 100,
          lossIncomplete: qOut * s.incomplete / 100,
          lossTotal: qOut * lossPct / 100
        };
      }
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '热机能量流向与效率模拟',
          draw: function (g, w, h, s, t) {
            bg(g, w, h);
            var m = compute(s);
            var fuelName = FNAME[s.fuel] || '汽油';
            D.txt(g, '热机能量流向', 18, 24, 14, '#0F172A', '800');
            D.txt(g, fuelName + ' ' + fx(s.mass, 1) + ' kg · q = ' + sci(m.q, 1) + ' J/kg', 18, 44, 11, '#64748B', '650');
            D.txt(g, '燃料完全燃烧放出的能量 Q放 = ' + sci(m.qOut, 2) + ' J', 18, 64, 12, '#334155', '750');
            var bx = 18, by = 74, bw = w - 36, bh = 32;
            var segs = [
              { label: '有用功', pct: m.eta, color: '#059669' },
              { label: '废气', pct: s.exhaust, color: '#EA580C' },
              { label: '散热', pct: s.heat, color: '#DC2626' },
              { label: '摩擦', pct: s.friction, color: '#7C3AED' },
              { label: '不充分', pct: s.incomplete, color: '#64748B' }
            ];
            D.fillRR(g, bx, by, bw, bh, 10, '#E2E8F0');
            g.save();
            D.rr(g, bx, by, bw, bh, 10); g.clip();
            var x = bx;
            segs.forEach(function (seg) {
              var sw = bw * seg.pct / 100;
              if (sw > 0.5) { g.fillStyle = seg.color; g.fillRect(x, by, sw, bh); }
              x += sw;
            });
            for (var i = 0; i < 7; i++) {
              var dx = bx + ((t * 46 + i * bw / 7) % bw);
              D.circle(g, dx, by + bh / 2, 2.2, 'rgba(255,255,255,0.45)');
            }
            g.restore();
            D.strokeRR(g, bx, by, bw, bh, 10, 'rgba(15,23,42,0.12)', 1);
            x = bx;
            segs.forEach(function (seg) {
              var sw = bw * seg.pct / 100;
              if (sw > 46) D.txt(g, seg.label + ' ' + fx(seg.pct, 0) + '%', x + sw / 2, by + 21, 11, '#FFFFFF', '750', 'center');
              x += sw;
            });
            var legend = [
              { label: '有用功', pct: m.eta, val: m.wUse, color: '#059669' },
              { label: '废气带走', pct: s.exhaust, val: m.lossExhaust, color: '#EA580C' },
              { label: '机器散热', pct: s.heat, val: m.lossHeat, color: '#DC2626' },
              { label: '摩擦损耗', pct: s.friction, val: m.lossFriction, color: '#7C3AED' },
              { label: '燃烧不充分', pct: s.incomplete, val: m.lossIncomplete, color: '#64748B' },
              { label: '损失合计', pct: m.lossPct, val: m.lossTotal, color: '#475569' }
            ];
            var colW = (w - 36) / 2;
            legend.forEach(function (it, i) {
              var col = i % 2, row = Math.floor(i / 2);
              var lx = 18 + col * colW, ly = 130 + row * 42;
              D.fillRR(g, lx, ly - 8, 9, 9, 2.5, it.color);
              D.txt(g, it.label + ' ' + fx(it.pct, 0) + '%', lx + 15, ly, 11.5, '#334155', '750');
              D.txt(g, sci(it.val, 2) + ' J', lx + 15, ly + 15, 10.5, '#64748B', '600');
            });
            D.txt(g, '热机效率 η', 20, 260, 12, '#64748B', '700');
            var etaColor = m.eta >= 50 ? '#059669' : (m.eta >= 35 ? '#EA580C' : '#DC2626');
            D.txt(g, fx(m.eta, 0) + '%', 20, 296, 30, etaColor, '800');
            D.txt(g, 'η = W有用 / Q放', 20, 318, 10.5, '#94A3B8', '600');
            var wx = w - 64, wy = 286, wr = 26;
            var ang = t * (0.7 + 2.6 * m.eta / 100);
            D.circle(g, wx, wy, wr + 7, 'rgba(5,150,105,0.08)');
            D.circle(g, wx, wy, wr, '#FFFFFF', '#059669', 3);
            for (var k = 0; k < 6; k++) {
              var a = ang + k * Math.PI / 3;
              D.line(g, wx + Math.cos(a) * 5, wy + Math.sin(a) * 5, wx + Math.cos(a) * (wr - 4), wy + Math.sin(a) * (wr - 4), '#059669', 2.4);
            }
            D.circle(g, wx, wy, 5, '#059669');
            D.txt(g, '对外做有用功', wx, wy + wr + 16, 10.5, '#047857', '700', 'center');
          }
        },
        controls: [
          { type: 'select', id: 'fuel', label: '燃料种类', value: 'gasoline', options: [
            { label: '汽油（q = 4.6×10⁷ J/kg）', value: 'gasoline' },
            { label: '柴油（q = 4.3×10⁷ J/kg）', value: 'diesel' },
            { label: '氢（q = 1.4×10⁸ J/kg）', value: 'hydrogen' }
          ] },
          { type: 'range', id: 'mass', label: '燃料质量', min: 0.1, max: 1, step: 0.1, value: 0.5, unit: ' kg' },
          { type: 'range', id: 'exhaust', label: '废气带走的热量', min: 20, max: 45, step: 1, value: 35, unit: '%' },
          { type: 'range', id: 'heat', label: '机器散热损失', min: 5, max: 20, step: 1, value: 15, unit: '%' },
          { type: 'range', id: 'friction', label: '摩擦损失', min: 2, max: 15, step: 1, value: 10, unit: '%' },
          { type: 'range', id: 'incomplete', label: '燃烧不充分损失', min: 0, max: 10, step: 1, value: 5, unit: '%' }
        ],
        actions: [
          { id: 'optimize', label: '减少各种损失', primary: true, run: function (api) {
            api.setMany({ exhaust: 20, heat: 5, friction: 2, incomplete: 0 });
            api.refresh();
          } },
          { id: 'reset', label: '恢复初始', run: function (api) {
            api.setMany({ fuel: 'gasoline', mass: 0.5, exhaust: 35, heat: 15, friction: 10, incomplete: 5 });
            api.refresh();
          } }
        ],
        readouts: [
          { label: '燃料热值 q', value: function (s, m) { return sci(m.q, 1); }, unit: 'J/kg' },
          { label: '完全燃烧放热 Q放 = mq', value: function (s, m) { return sci(m.qOut, 2); }, unit: 'J' },
          { label: '有用功 W有用 = ηQ放', value: function (s, m) { return sci(m.wUse, 2); }, unit: 'J' },
          { label: '热机效率 η', value: function (s, m) { return fx(m.eta, 0); }, unit: '%' },
          { label: '损失能量合计', value: function (s, m) { return sci(m.lossTotal, 2); }, unit: 'J' }
        ],
        compute: compute,
        tasks: [
          { id: 't1', label: '减少废气带走的热量，使废气损失不超过 25%', test: function (s, m) { return s.exhaust <= 25; } },
          { id: 't2', label: '把热机效率提高到 50% 以上', test: function (s, m) { return m.eta >= 50; } },
          { id: 't3', label: '换用氢燃料并装 1 kg，使有用功超过 5×10⁷ J', test: function (s, m) { return s.fuel === 'hydrogen' && Math.abs(s.mass - 1) < 1e-6 && m.wUse > 5e7; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '拖动四个损失滑块，观察能量流向条、有用功和效率的变化；也可以换一种燃料，比较相同质量下放热和有用功的多少。',
        note: '热值是燃料本身的特性，与质量无关，Q放 = mq。热机效率 η = W有用 / Q放 × 100%，总小于 100%；废气带走、机器散热、摩擦和燃烧不充分都会造成损失，减少这些损失能提高效率，但不可能达到 100%。'
      });
    }
  };

  /* ============================================================
     实验 15：连接串联和并联电路
     ============================================================ */
  EX.exp15 = {
    init: function (container, ctx) {
      var R1 = 10, R2 = 15;
      var flags = { seriesBoth: false, parallelBoth: false, oneBranch: false, meterAll: false };
      var meterSeen = { main: false, l1: false, l2: false };

      function calc(s) {
        var U = s.voltage;
        var I1 = 0, I2 = 0, It = 0;
        var sOn = s.switchS === 'closed', s1On = s.switchS1 === 'closed', s2On = s.switchS2 === 'closed';
        if (s.mode === 'series') {
          if (sOn && s1On && s2On) { I1 = I2 = It = U / (R1 + R2); }
        } else if (sOn) {
          if (s1On) I1 = U / R1;
          if (s2On) I2 = U / R2;
          It = I1 + I2;
        }
        var meter = s.mode === 'series' ? It : (s.meterPos === 'main' ? It : (s.meterPos === 'l1' ? I1 : I2));
        var lit1 = I1 > 0.001, lit2 = I2 > 0.001;
        var stateText;
        if (s.mode === 'series') {
          stateText = It > 0 ? '通路：两灯串联，同时发光' : '断路：两灯都不亮';
        } else if (It <= 0) {
          stateText = '断路：两灯都不亮';
        } else if (lit1 && lit2) {
          stateText = '通路：两灯并联，同时发光';
        } else {
          stateText = '通路：一条支路断开，另一灯仍亮';
        }
        return { U: U, I1: I1, I2: I2, It: It, meter: meter, lit1: lit1, lit2: lit2, stateText: stateText };
      }
      function compute(s) {
        var m = calc(s);
        if (s.mode === 'series' && m.lit1 && m.lit2) flags.seriesBoth = true;
        if (s.mode === 'parallel' && m.lit1 && m.lit2) {
          flags.parallelBoth = true;
          if (s.meterPos === 'main') meterSeen.main = true;
          if (s.meterPos === 'l1') meterSeen.l1 = true;
          if (s.meterPos === 'l2') meterSeen.l2 = true;
          if (meterSeen.main && meterSeen.l1 && meterSeen.l2) flags.meterAll = true;
        }
        if (s.mode === 'parallel' && ((m.lit1 && !m.lit2) || (m.lit2 && !m.lit1))) flags.oneBranch = true;
        m.flagSeries = flags.seriesBoth;
        m.flagParallel = flags.parallelBoth;
        m.flagOneBranch = flags.oneBranch;
        m.flagMeter = flags.meterAll;
        return m;
      }

      function drawSeries(g, w, s, m, t) {
        var top = 94, bottom = 264, left = 34, right = w - 34;
        var span = right - left;
        var bx = left + span * 0.34, sx = left + span * 0.70;
        var l1x = left + span * 0.20, l2x = left + span * 0.40;
        var s1x = left + span * 0.60, s2x = left + span * 0.80;
        var wire = '#475569';
        D.line(g, left, top, s1x - 13, top, wire, 2.4);
        D.line(g, s1x + 13, top, s2x - 13, top, wire, 2.4);
        D.line(g, s2x + 13, top, right, top, wire, 2.4);
        D.line(g, left, top, left, bottom, wire, 2.4);
        D.line(g, right, top, right, bottom, wire, 2.4);
        D.line(g, left, bottom, bx - 14, bottom, wire, 2.4);
        D.line(g, bx + 14, bottom, sx - 13, bottom, wire, 2.4);
        D.line(g, sx + 13, bottom, right, bottom, wire, 2.4);
        if (m.It > 0.001) {
          drawDots(g, [[bx - 14, bottom], [left, bottom], [left, top], [right, top], [right, bottom], [bx + 14, bottom]], 34, 24 + 420 * m.It, t, '#F59E0B', 2.4);
        }
        drawBattery(g, bx, bottom, s.voltage);
        drawSwitch(g, sx, bottom, s.switchS === 'closed');
        drawBulb(g, l1x, top, m.I1, R1, t);
        drawBulb(g, l2x, top, m.I2, R2, t);
        drawSwitch(g, s1x, top, s.switchS1 === 'closed');
        drawSwitch(g, s2x, top, s.switchS2 === 'closed');
        drawAmmeter(g, left, (top + bottom) / 2, m.It);
        D.txt(g, 'L1', l1x, top - 24, 11.5, '#334155', '750', 'center');
        D.txt(g, 'L2', l2x, top - 24, 11.5, '#334155', '750', 'center');
        D.txt(g, 'S1', s1x, top - 24, 11.5, '#334155', '750', 'center');
        D.txt(g, 'S2', s2x, top - 24, 11.5, '#334155', '750', 'center');
        D.txt(g, 'S', sx, bottom + 22, 11.5, '#334155', '750', 'center');
        D.txt(g, '电流表', left, bottom + 22, 10.5, '#64748B', '650', 'center');
      }

      function drawParallel(g, w, s, m, t) {
        var top1 = 98, top2 = 170, bottom = 266, left = 62, right = w - 62;
        var span = right - left;
        var mainMeter = s.meterPos === 'main';
        var b1Meter = s.meterPos === 'l1';
        var b2Meter = s.meterPos === 'l2';
        var l1x = left + span * (b1Meter ? 0.27 : 0.33);
        var s1x = left + span * (b1Meter ? 0.73 : 0.67);
        var l2x = left + span * (b2Meter ? 0.27 : 0.33);
        var s2x = left + span * (b2Meter ? 0.73 : 0.67);
        var a1x = left + span * 0.5;
        var bx = left + span * (mainMeter ? 0.50 : 0.40);
        var sx = left + span * (mainMeter ? 0.76 : 0.68);
        var ax = left + span * 0.26;
        var wire = '#475569';
        D.line(g, left, top1, left, bottom, wire, 2.4);
        D.line(g, right, top1, right, bottom, wire, 2.4);
        D.line(g, left, top1, s1x - 13, top1, wire, 2.4);
        D.line(g, s1x + 13, top1, right, top1, wire, 2.4);
        D.line(g, left, top2, s2x - 13, top2, wire, 2.4);
        D.line(g, s2x + 13, top2, right, top2, wire, 2.4);
        D.line(g, left, bottom, bx - 14, bottom, wire, 2.4);
        D.line(g, bx + 14, bottom, sx - 13, bottom, wire, 2.4);
        D.line(g, sx + 13, bottom, right, bottom, wire, 2.4);
        D.circle(g, left, top2, 3.4, '#475569');
        D.circle(g, right, top2, 3.4, '#475569');
        if (m.It > 0.001) {
          drawDots(g, [[bx - 14, bottom], [left, bottom], [left, top2]], 34, 24 + 420 * m.It, t, '#F59E0B', 2.6);
          drawDots(g, [[right, top2], [right, bottom], [bx + 14, bottom]], 34, 24 + 420 * m.It, t, '#F59E0B', 2.6);
        }
        if (m.I1 > 0.001) drawDots(g, [[left, top2], [left, top1], [right, top1], [right, top2]], 34, 24 + 420 * m.I1, t, '#EA580C', 2.3);
        if (m.I2 > 0.001) drawDots(g, [[left, top2], [right, top2]], 34, 24 + 420 * m.I2, t, '#EA580C', 2.3);
        drawBattery(g, bx, bottom, s.voltage);
        drawSwitch(g, sx, bottom, s.switchS === 'closed');
        drawBulb(g, l1x, top1, m.I1, R1, t);
        drawSwitch(g, s1x, top1, s.switchS1 === 'closed');
        drawBulb(g, l2x, top2, m.I2, R2, t);
        drawSwitch(g, s2x, top2, s.switchS2 === 'closed');
        if (b1Meter) drawAmmeter(g, a1x, top1, m.I1);
        if (b2Meter) drawAmmeter(g, a1x, top2, m.I2);
        if (mainMeter) drawAmmeter(g, ax, bottom, m.It);
        D.txt(g, 'L1', l1x, top1 - 24, 11.5, '#334155', '750', 'center');
        D.txt(g, 'S1', s1x, top1 - 24, 11.5, '#334155', '750', 'center');
        D.txt(g, 'L2', l2x, top2 + 36, 11.5, '#334155', '750', 'center');
        D.txt(g, 'S2', s2x, top2 + 36, 11.5, '#334155', '750', 'center');
        D.txt(g, 'S', sx, bottom + 22, 11.5, '#334155', '750', 'center');
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 330,
          ariaLabel: '串联和并联电路搭建与电流表测量',
          draw: function (g, w, h, s, t) {
            bg(g, w, h);
            var m = calc(s);
            var series = s.mode === 'series';
            D.txt(g, series ? '串联电路' : '并联电路', 18, 26, 14, '#0F172A', '800');
            D.txt(g, 'L1 10 Ω · L2 15 Ω', w - 18, 26, 11, '#64748B', '650', 'right');
            D.txt(g, series ? '电流只有一条路径，用电器互相影响' : '电流有两条支路，各支路互不影响', 18, 44, 11, '#64748B', '600');
            if (series) drawSeries(g, w, s, m, t);
            else drawParallel(g, w, s, m, t);
          }
        },
        controls: [
          { type: 'buttons', id: 'mode', label: '连接方式', value: 'series', options: [{ label: '串联', value: 'series' }, { label: '并联', value: 'parallel' }] },
          { type: 'range', id: 'voltage', label: '电源电压', min: 1.5, max: 4.5, step: 0.5, value: 3, unit: ' V' },
          { type: 'buttons', id: 'switchS', label: '总开关 S', value: 'open', options: [{ label: '闭合', value: 'closed' }, { label: '断开', value: 'open' }] },
          { type: 'buttons', id: 'switchS1', label: '开关 S1（L1 所在路径）', value: 'closed', options: [{ label: '闭合', value: 'closed' }, { label: '断开', value: 'open' }] },
          { type: 'buttons', id: 'switchS2', label: '开关 S2（L2 所在路径）', value: 'closed', options: [{ label: '闭合', value: 'closed' }, { label: '断开', value: 'open' }] },
          { type: 'select', id: 'meterPos', label: '电流表接在', value: 'main', options: [
            { label: '干路（总电流）', value: 'main' },
            { label: 'L1 支路', value: 'l1' },
            { label: 'L2 支路', value: 'l2' }
          ] }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) {
            api.setMany({ mode: 'series', voltage: 3, switchS: 'open', switchS1: 'closed', switchS2: 'closed', meterPos: 'main' });
            api.refresh();
          } }
        ],
        readouts: [
          { label: '电路状态', html: true, value: function (s, m) { return '<span style="font-size:12.5px;line-height:1.45;font-weight:750">' + m.stateText + '</span>'; } },
          { label: '干路电流 I', value: function (s, m) { return fx(m.It, 2); }, unit: 'A' },
          { label: 'L1 中的电流 I1', value: function (s, m) { return fx(m.I1, 2); }, unit: 'A' },
          { label: 'L2 中的电流 I2', value: function (s, m) { return fx(m.I2, 2); }, unit: 'A' },
          { label: '电流表示数', value: function (s, m) { return fx(m.meter, 2); }, unit: 'A' }
        ],
        compute: compute,
        tasks: [
          { id: 't1', label: '串联：闭合开关，让两只灯泡同时发光', test: function (s, m) { return m.flagSeries; } },
          { id: 't2', label: '并联：让两只灯泡同时发光', test: function (s, m) { return m.flagParallel; } },
          { id: 't3', label: '并联：只断开一条支路，另一只灯泡仍然发光', test: function (s, m) { return m.flagOneBranch; } },
          { id: 't4', label: '并联：用电流表分别测出干路和两条支路的电流', test: function (s, m) { return m.flagMeter; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '先闭合总开关 S，再切换“串联 / 并联”；试着断开 S1 或 S2，看看另一只灯泡还亮不亮，再用电流表分别测一测。',
        note: '串联电路中电流只有一条路径，各处电流相等，用电器互相影响；并联电路中电流有多条路径，干路电流等于各支路电流之和，各支路互不影响。开关与它控制的用电器串联，干路开关控制整个电路，支路开关只控制本支路。'
      });
    }
  };

  /* ============================================================
     实验 16：电压、电阻与变阻器
     ============================================================ */
  EX.exp16 = {
    init: function (container, ctx) {
      var RMAX = 20;
      var seen = { u3: false, lowI: false, highU: false, design: false };

      function calc(s) {
        var rSlide = RMAX * s.slide / 100;
        var Rtot = s.r0 + rSlide;
        var I = s.voltage / Rtot;
        return { Rslide: rSlide, Rtot: Rtot, I: I, U0: I * s.r0, Us: I * rSlide };
      }
      function compute(s) {
        var m = calc(s);
        if (Math.abs(m.U0 - 3) < 0.06) seen.u3 = true;
        if (s.slide >= 70 && m.I < 0.25) seen.lowI = true;
        if (s.voltage >= 9) seen.highU = true;
        if (s.r0 === 20 && Math.abs(m.I - 0.2) < 0.006) seen.design = true;
        m.flagU3 = seen.u3;
        m.flagLowI = seen.lowI;
        m.flagHighU = seen.highU;
        m.flagDesign = seen.design;
        return m;
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '改变电压、定值电阻和滑动变阻器滑片，观察电表示数',
          draw: function (g, w, h, s, t) {
            bg(g, w, h);
            var m = calc(s);
            var top = 118, bottom = 282, left = 34, right = w - 34;
            var span = right - left;
            var xR0 = left + span * 0.30;
            var xR = left + span * 0.68;
            var wire = '#475569';
            D.txt(g, 'R0 与滑动变阻器串联', 18, 24, 13, '#0F172A', '800');
            D.txt(g, '电压表并联在 R0 两端，电流表串联在电路中', 18, 42, 11, '#64748B', '600');
            D.line(g, left, top, right, top, wire, 2.4);
            D.line(g, left, top, left, bottom, wire, 2.4);
            D.line(g, right, top, right, bottom, wire, 2.4);
            D.line(g, left, bottom, w / 2 - 14, bottom, wire, 2.4);
            D.line(g, w / 2 + 14, bottom, right, bottom, wire, 2.4);
            if (m.I > 0.001) {
              drawDots(g, [[w / 2 - 14, bottom], [left, bottom], [left, top], [right, top], [right, bottom], [w / 2 + 14, bottom]], 34, Math.min(620, 26 + 320 * m.I), t, '#F59E0B', 2.4);
            }
            D.fillRR(g, xR0 - 32, top - 13, 64, 26, 5, '#EFF6FF');
            D.strokeRR(g, xR0 - 32, top - 13, 64, 26, 5, '#2563EB', 2);
            D.txt(g, 'R0', xR0, top + 5, 13, '#1D4ED8', '800', 'center');
            D.txt(g, 'R0 = ' + s.r0 + ' Ω', xR0, top + 30, 11, '#1D4ED8', '750', 'center');
            drawRheostat(g, xR, top, 78, 26, s.slide);
            D.txt(g, 'R滑 = ' + fx(m.Rslide, 1) + ' Ω', xR, top + 30, 11, '#B45309', '750', 'center');
            drawAmmeter(g, left, (top + bottom) / 2, m.I);
            D.txt(g, '电流表', left, 250, 10.5, '#64748B', '650', 'center');
            drawBattery(g, w / 2, bottom, s.voltage);
            drawVoltmeter(g, xR0, 74, 'U0 = ' + fx(m.U0, 2) + ' V', top);
            var x0 = 92, x1 = w - 30, by = 188, bh = 16;
            var barW = x1 - x0;
            var f = m.U0 / s.voltage;
            D.fillRR(g, x0, by, barW, bh, 6, '#FFEDD5');
            g.save();
            D.rr(g, x0, by, barW, bh, 6); g.clip();
            g.fillStyle = '#2563EB'; g.fillRect(x0, by, barW * f, bh);
            g.restore();
            D.strokeRR(g, x0, by, barW, bh, 6, 'rgba(15,23,42,0.1)', 1);
            D.txt(g, 'U0 ' + fx(m.U0, 2) + ' V', x0, by - 7, 10.5, '#1D4ED8', '750', 'left');
            D.txt(g, 'U滑 ' + fx(m.Us, 2) + ' V', x1, by - 7, 10.5, '#B45309', '750', 'right');
            D.txt(g, 'U0 + U滑 = ' + fx(s.voltage, 1) + ' V = 电源电压', w / 2, by + bh + 18, 11, '#64748B', '650', 'center');
          }
        },
        controls: [
          { type: 'range', id: 'voltage', label: '电源电压 U', min: 3, max: 12, step: 0.5, value: 6, unit: ' V' },
          { type: 'range', id: 'r0', label: '定值电阻 R0', min: 5, max: 20, step: 1, value: 10, unit: ' Ω' },
          { type: 'range', id: 'slide', label: '变阻器滑片位置（接入长度）', min: 0, max: 100, step: 5, value: 20, unit: '%' }
        ],
        actions: [
          { id: 'left', label: '滑片移到最左端', run: function (api) { api.set('slide', 0); api.refresh(); } },
          { id: 'right', label: '滑片移到最右端', run: function (api) { api.set('slide', 100); api.refresh(); } },
          { id: 'reset', label: '恢复初始', run: function (api) {
            api.setMany({ voltage: 6, r0: 10, slide: 20 });
            api.refresh();
          } }
        ],
        readouts: [
          { label: '电流表示数 I', value: function (s, m) { return fx(m.I, 2); }, unit: 'A' },
          { label: '电压表示数 U0', value: function (s, m) { return fx(m.U0, 2); }, unit: 'V' },
          { label: '变阻器两端电压 U滑', value: function (s, m) { return fx(m.Us, 2); }, unit: 'V' },
          { label: '变阻器接入电阻 R滑', value: function (s, m) { return fx(m.Rslide, 1); }, unit: 'Ω' },
          { label: '电路总电阻 R总', value: function (s, m) { return fx(m.Rtot, 1); }, unit: 'Ω' }
        ],
        compute: compute,
        tasks: [
          { id: 't1', label: '移动滑片，使电压表示数正好为 3.0 V', test: function (s, m) { return m.flagU3; } },
          { id: 't2', label: '把滑片移到接入阻值较大的位置，使电流表示数降到 0.25 A 以下', test: function (s, m) { return m.flagLowI; } },
          { id: 't3', label: '把电源电压调到 9 V 及以上，观察两表示数一起变大', test: function (s, m) { return m.flagHighU; } },
          { id: 't4', label: '让 R0 = 20 Ω，并把电流表示数调到 0.20 A', test: function (s, m) { return m.flagDesign; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '先移动滑片，观察电流表、电压表和电压分配条；再改变 R0 或电源电压，看看 U0 和 U滑 怎样重新分配。',
        note: '滑片向右移，变阻器接入电阻变大，电路总电阻变大，电流变小；R0 两端电压 U0 = I R0 随之变小，变阻器两端电压 U滑 变大。改变 R0 或电源电压，两表示数也会变化。'
      });
    }
  };

  /* ============================================================
     实验 17：探究电流与电压、电阻的关系
     ============================================================ */
  EX.exp17 = {
    init: function (container, ctx) {
      var RMAX = 20, UT = 6;
      var records = [];
      var recCount = 0;
      var flags = { highU: false, ui: false, ir: false };

      function calc(s) {
        var rSlide = RMAX * s.slide / 100;
        var Rtot = s.R + rSlide;
        var I = UT / Rtot;
        return { Rslide: rSlide, Rtot: Rtot, I: I, U: I * s.R };
      }
      function uiDone() {
        var groups = {};
        records.forEach(function (r) {
          if (r.mode === 'ui') (groups[r.R] = groups[r.R] || []).push(r.U);
        });
        return Object.keys(groups).some(function (k) {
          var us = [];
          groups[k].forEach(function (u) {
            if (!us.some(function (x) { return Math.abs(x - u) < 0.03; })) us.push(u);
          });
          return us.length >= 3;
        });
      }
      function irDone() {
        var rs = {};
        records.forEach(function (r) {
          if (r.mode === 'ir' && Math.abs(r.U - 3.0) <= 0.04) rs[r.R] = true;
        });
        return Object.keys(rs).length >= 3;
      }
      function buildTable() {
        if (!records.length) return '<span style="font-size:11px;font-weight:600;color:#94a3b8">还没有记录。调好电路后点“记录数据”。</span>';
        var list = records.slice(-4);
        var start = records.length - list.length + 1;
        var lines = list.map(function (r, i) {
          return '#' + (start + i) + ' ' + (r.mode === 'ui' ? 'I-U' : 'I-R') + ' R=' + r.R + 'Ω U=' + fx(r.U, 2) + 'V I=' + fx(r.I, 2) + 'A';
        });
        return '<span style="font-size:10.5px;line-height:1.7;font-weight:650;color:#334155">共 ' + records.length + ' 组<br>' + lines.join('<br>') + '</span>';
      }
      function relationText(s) {
        if (s.mode === 'ui') {
          if (flags.ui) return 'R 一定时，U/I 保持不变：电流与电压成正比';
          return '保持 R 不变，移动滑片改变电压，记录 3 组数据';
        }
        if (flags.ir) return 'U 一定时，I×R 保持不变：电流与电阻成反比';
        return '保持电压表示数为 3.0 V，换用 3 个不同电阻，各记录一组';
      }
      function compute(s) {
        var m = calc(s);
        if (m.U >= 4.5) flags.highU = true;
        if (uiDone()) flags.ui = true;
        if (irDone()) flags.ir = true;
        m.flagHighU = flags.highU;
        m.flagUi = flags.ui;
        m.flagIr = flags.ir;
        m.tableHtml = buildTable();
        m.relText = relationText(s);
        return m;
      }

      function drawPlot(g, w, s, m) {
        var plotW = Math.min(280, w - 160);
        var x0 = (w - plotW) / 2 + 8;
        var x1 = x0 + plotW;
        var y0 = 168, y1 = 250;
        var H = y1 - y0;
        var ui = s.mode === 'ui';
        var xMax = ui ? 6 : 20;
        var yMax = ui ? 6 / s.R : 1.2;
        D.fillRR(g, x0 - 26, y0 - 8, plotW + 34, H + 28, 10, '#FFFFFF');
        D.strokeRR(g, x0 - 26, y0 - 8, plotW + 34, H + 28, 10, '#E2E8F0', 1.2);
        var X = function (v) { return x0 + (v / xMax) * plotW; };
        var Y = function (v) { return y1 - (v / yMax) * H; };
        D.line(g, x0, y0, x0, y1, '#94A3B8', 1.2);
        D.line(g, x0, y1, x1, y1, '#94A3B8', 1.2);
        D.line(g, x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, '#F1F5F9', 1);
        D.line(g, (x0 + x1) / 2, y0, (x0 + x1) / 2, y1, '#F1F5F9', 1);
        D.txt(g, '0', x0 - 4, y1 + 12, 9, '#94A3B8', '600', 'right');
        D.txt(g, ui ? '3' : '10', (x0 + x1) / 2, y1 + 12, 9, '#94A3B8', '600', 'center');
        D.txt(g, ui ? '6' : '20', x1, y1 + 12, 9, '#94A3B8', '600', 'center');
        D.txt(g, fx(yMax, 1), x0 - 4, y0 + 8, 9, '#94A3B8', '600', 'right');
        D.txt(g, fx(yMax / 2, 2), x0 - 4, (y0 + y1) / 2 + 3, 9, '#94A3B8', '600', 'right');
        D.txt(g, 'I / A', x0 + 4, y0 + 9, 9.5, '#64748B', '700', 'left');
        D.txt(g, ui ? 'U / V' : 'R / Ω', x1 - 2, y0 + 9, 9.5, '#64748B', '700', 'right');
        g.save();
        g.beginPath(); g.rect(x0, y0, plotW, H); g.clip();
        if (ui) {
          D.line(g, X(0), Y(0), X(6), Y(6 / s.R), 'rgba(37,99,235,0.35)', 2);
          records.forEach(function (r) {
            if (r.mode === 'ui' && r.R === s.R) D.circle(g, X(r.U), Y(r.I), 3.6, '#2563EB');
          });
        } else {
          g.beginPath();
          for (var k = 0; k <= 30; k++) {
            var rr = 5 + 15 * k / 30;
            var ii = 3 / rr;
            if (k === 0) g.moveTo(X(rr), Y(ii)); else g.lineTo(X(rr), Y(ii));
          }
          g.strokeStyle = 'rgba(37,99,235,0.4)'; g.lineWidth = 2; g.stroke();
          records.forEach(function (r) {
            if (r.mode === 'ir' && Math.abs(r.U - 3.0) <= 0.04) D.circle(g, X(r.R), Y(r.I), 3.6, '#2563EB');
          });
        }
        D.circle(g, ui ? X(m.U) : X(s.R), Y(m.I), 5, '#FFFFFF', '#EA580C', 2.4);
        g.restore();
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '探究电流与电压、电阻的关系，记录数据并观察图像',
          draw: function (g, w, h, s, t) {
            bg(g, w, h);
            var m = calc(s);
            var top = 118, bottom = 282, left = 34, right = w - 34;
            var span = right - left;
            var xR = left + span * 0.30;
            var xRh = left + span * 0.68;
            var wire = '#475569';
            D.txt(g, '探究电流与电压、电阻的关系', 18, 24, 13, '#0F172A', '800');
            var sub = s.mode === 'ui' ? '研究 I 与 U：保持 R 不变，改变电压' : '研究 I 与 R：换电阻后调滑片，保持 U = 3.0 V';
            D.txt(g, sub, 18, 42, 10, '#64748B', '600');
            D.line(g, left, top, right, top, wire, 2.4);
            D.line(g, left, top, left, bottom, wire, 2.4);
            D.line(g, right, top, right, bottom, wire, 2.4);
            D.line(g, left, bottom, w / 2 - 14, bottom, wire, 2.4);
            D.line(g, w / 2 + 14, bottom, right, bottom, wire, 2.4);
            if (m.I > 0.001) {
              drawDots(g, [[w / 2 - 14, bottom], [left, bottom], [left, top], [right, top], [right, bottom], [w / 2 + 14, bottom]], 34, Math.min(620, 26 + 320 * m.I), t, '#F59E0B', 2.4);
            }
            D.fillRR(g, xR - 32, top - 13, 64, 26, 5, '#EFF6FF');
            D.strokeRR(g, xR - 32, top - 13, 64, 26, 5, '#2563EB', 2);
            D.txt(g, 'R', xR, top + 5, 13, '#1D4ED8', '800', 'center');
            D.txt(g, 'R = ' + s.R + ' Ω', xR, top + 30, 11, '#1D4ED8', '750', 'center');
            drawRheostat(g, xRh, top, 78, 26, s.slide);
            D.txt(g, 'R滑 = ' + fx(m.Rslide, 1) + ' Ω', xRh, top + 30, 11, '#B45309', '750', 'center');
            drawAmmeter(g, left, (top + bottom) / 2, m.I);
            D.txt(g, '电流表', left, 250, 10.5, '#64748B', '650', 'center');
            drawBattery(g, w / 2, bottom, UT);
            drawVoltmeter(g, xR, 74, 'U = ' + fx(m.U, 2) + ' V', top);
            drawPlot(g, w, s, m);
          }
        },
        controls: [
          { type: 'buttons', id: 'mode', label: '研究内容', value: 'ui', options: [{ label: '电流与电压的关系', value: 'ui' }, { label: '电流与电阻的关系', value: 'ir' }] },
          { type: 'range', id: 'R', label: '定值电阻 R', min: 5, max: 20, step: 1, value: 10, unit: ' Ω' },
          { type: 'range', id: 'slide', label: '变阻器滑片位置（接入长度）', min: 0, max: 100, step: 5, value: 40, unit: '%' }
        ],
        actions: [
          { id: 'record', label: '记录数据', primary: true, run: function (api) {
            var s = api.state;
            var m = calc(s);
            records.push({ mode: s.mode, R: s.R, U: m.U, I: m.I });
            recCount++;
            if (records.length > 12) records.shift();
            api.refresh();
            api.toast('已记录第 ' + recCount + ' 组数据');
          } },
          { id: 'clear', label: '清空记录', run: function (api) { records = []; recCount = 0; api.refresh(); } },
          { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'ui', R: 10, slide: 40 }); api.refresh(); } }
        ],
        readouts: [
          { label: '电流表示数 I', value: function (s, m) { return fx(m.I, 2); }, unit: 'A' },
          { label: '电压表示数 U', value: function (s, m) { return fx(m.U, 2); }, unit: 'V' },
          { label: '定值电阻 R', value: function (s, m) { return s.R; }, unit: 'Ω' },
          { label: '变阻器接入电阻 R滑', value: function (s, m) { return fx(m.Rslide, 1); }, unit: 'Ω' },
          { label: '数据记录', html: true, value: function (s, m) { return m.tableHtml; } },
          { label: '观察到的关系', html: true, value: function (s, m) { return '<span style="font-size:11.5px;line-height:1.55;font-weight:650;color:#334155">' + m.relText + '</span>'; } }
        ],
        compute: compute,
        tasks: [
          { id: 't1', label: '保持 R 不变，记录 3 组电压不同、电流也不同的数据', test: function (s, m) { return m.flagUi; } },
          { id: 't2', label: '保持电压表示数为 3.0 V，换用 3 个不同阻值，各记录一组', test: function (s, m) { return m.flagIr; } },
          { id: 't3', label: '移动滑片，让定值电阻两端电压达到 4.5 V 以上', test: function (s, m) { return m.flagHighU; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '调好电路后点“记录数据”。图中蓝点是已记录的数据，橙点是当前状态；研究电流与电阻的关系时，换电阻后要调滑片保持电压 3.0 V。',
        note: '探究电流与电压、电阻的关系要用控制变量法：研究电流与电压时保持电阻不变；研究电流与电阻时，换用不同电阻后要调节滑片，使电压表示数保持 3.0 V 不变。结论：电阻一定时，电流与电压成正比；电压一定时，电流与电阻成反比。'
      });
    }
  };
})();
