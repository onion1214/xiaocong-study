/* 小从同学学习网站 · 物理互动实验（九年级全一册 第18—22章） */
(function () {
  'use strict';
  var EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  var D = XC_KIT.D;
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function bgFill(g, w, h) {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#f8fafc';
    g.fillRect(0, 0, w, h);
  }
  function txt(g, str, x, y, size, fill, align, weight) {
    D.txt(g, str, x, y, size || 11, fill || '#334155', weight || '600', align || 'left');
  }
  function glow(g, x, y, r, rgb, alpha) {
    var gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.save();
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.restore();
  }
  function flowDots(g, x1, y1, x2, y2, t, speed, color, gap, rad) {
    var len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;
    var n = Math.max(1, Math.round(len / (gap || 34)));
    var step = len / n;
    for (var i = 0; i < n; i++) {
      var d = ((t * (speed || 30) + i * step) % len + len) % len;
      var px = x1 + (x2 - x1) * d / len;
      var py = y1 + (y2 - y1) * d / len;
      D.dot(g, px, py, rad || 2.4, color || '#f59e0b');
    }
  }
  function oval(g, x, y, rx, ry, stroke, width) {
    g.save();
    g.translate(x, y);
    g.scale(rx / ry, 1);
    g.beginPath();
    g.arc(0, 0, ry, 0, TAU);
    g.restore();
    g.strokeStyle = stroke || '#334155';
    g.lineWidth = width || 2;
    g.stroke();
  }

  // 任务“已达成即保留”：适合需要依次观察不同状态的任务
  function latching() {
    var seen = {};
    return function (id, cond) {
      if (cond) seen[id] = true;
      return !!seen[id];
    };
  }

  /* ============================================================
     实验 18：测量小灯泡的电功率
     ============================================================ */
  EX.exp18 = {
    init: function (container, ctx) {
      var lat = latching();
      function lampAt(U) {
        var u = Math.max(0.05, Number(U));
        var i = 0.0083333 * u * u + 0.0225 * u + 0.1716667;
        return { U: u, I: i, P: u * i, R: u / i };
      }
      function brightAt(U) {
        if (U < 2.35) return '较暗';
        if (U < 2.45) return '偏暗';
        if (U <= 2.55) return '正常发光';
        if (U <= 2.9) return '较亮';
        return '过亮（易损坏）';
      }
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '测量小灯泡电功率的电路，灯泡亮度随电压变化',
          draw: function (g, w, h, s, t) {
            bgFill(g, w, h);
            var U = Number(s.voltage);
            var q = lampAt(U);
            var I = q.I, P = q.P;
            var k = clamp(P / 0.84, 0, 1.12);
            var narrow = w < 500;
            var pad = narrow ? 16 : 30;
            var x0 = pad, x1 = w - pad;
            var topY = 110, botY = 216, midY = (topY + botY) / 2;
            var span = x1 - x0;
            var xBat = x0 + span * 0.17;
            var xSw = x0 + span * 0.42;
            var xLamp = x0 + span * 0.75;
            var xRheo = x0 + span * 0.36;

            D.fillRR(g, 14, 12, 110, 26, 13, 'rgba(37,99,235,0.10)');
            txt(g, 'P = U I', 69, 30, 13, '#1d4ed8', 'center', '700');
            txt(g, '额定 2.5 V · 0.7 W', w - 14, 23, 11, '#64748b', 'right');
            txt(g, '调节电压，比较不同电压下的实际功率', w - 14, 40, 10, '#94a3b8', 'right');

            // 电路导线
            var wire = '#475569';
            D.line(g, x0, topY, x1, topY, wire, 2.5);
            D.line(g, x1, topY, x1, botY, wire, 2.5);
            D.line(g, x1, botY, x0, botY, wire, 2.5);
            D.line(g, x0, botY, x0, topY, wire, 2.5);

            // 沿导线流动的小点，表示电流
            var sp = 46 + 280 * I;
            flowDots(g, x0, topY, x1, topY, t, sp, '#f59e0b', 34, 2.3);
            flowDots(g, x1, topY, x1, botY, t, sp, '#f59e0b', 34, 2.3);
            flowDots(g, x1, botY, x0, botY, t, sp, '#f59e0b', 34, 2.3);
            flowDots(g, x0, botY, x0, topY, t, sp, '#f59e0b', 34, 2.3);

            // 电源：长线为正极，短线为负极
            g.fillStyle = '#f8fafc';
            g.fillRect(xBat - 19, topY - 12, 38, 24);
            D.line(g, xBat + 6, topY - 10, xBat + 6, topY + 10, '#334155', 2.5);
            D.line(g, xBat - 3, topY - 5, xBat - 3, topY + 5, '#334155', 4.5);
            txt(g, '+', xBat + 13, topY - 8, 11, '#334155', 'left', '700');
            txt(g, '电源', xBat, topY + 26, 10, '#64748b', 'center');

            // 开关（闭合）
            g.fillStyle = '#f8fafc';
            g.fillRect(xSw - 18, topY - 10, 36, 20);
            D.dot(g, xSw - 11, topY, 3.2, '#475569');
            D.dot(g, xSw + 11, topY, 3.2, '#475569');
            D.line(g, xSw - 11, topY, xSw + 11, topY, '#475569', 2.5);
            txt(g, '开关', xSw, topY + 26, 10, '#64748b', 'center');

            // 滑动变阻器
            g.fillStyle = '#f8fafc';
            g.fillRect(xRheo - 28, botY - 14, 56, 28);
            D.fillRR(g, xRheo - 24, botY - 11, 48, 22, 4, '#ffffff');
            D.strokeRR(g, xRheo - 24, botY - 11, 48, 22, 4, '#334155', 2);
            D.arrow(g, xRheo - 21, botY + 8, xRheo + 23, botY - 9, '#b45309', 2);
            txt(g, '滑动变阻器', xRheo, botY + 27, 10, '#64748b', 'center');

            // 电流表
            g.fillStyle = '#f8fafc';
            g.beginPath(); g.arc(xLamp, botY, 17, 0, TAU); g.fill();
            D.circle(g, xLamp, botY, 14, '#ffffff', '#334155', 2.5);
            txt(g, 'A', xLamp, botY + 4, 12, '#334155', 'center', '700');
            txt(g, '电流表', xLamp, botY + 27, 10, '#64748b', 'center');

            // 灯泡光晕、灯泡与灯丝
            glow(g, xLamp, topY, 22 + 34 * k, '250,204,21', 0.14 + 0.46 * k);
            g.fillStyle = '#ffffff';
            g.beginPath(); g.arc(xLamp, topY, 17, 0, TAU); g.fill();
            D.circle(g, xLamp, topY, 17, null, '#334155', 2.5);
            var lampFill = P < 0.40 ? '#e2e8f0' : (P < 0.58 ? '#fef9c3' : (P < 0.74 ? '#fde68a' : '#fde047'));
            D.circle(g, xLamp, topY, 13, lampFill);
            g.save();
            g.strokeStyle = P < 0.5 ? '#94a3b8' : '#b45309';
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(xLamp - 6, topY + 7);
            g.lineTo(xLamp - 3, topY - 5);
            g.lineTo(xLamp, topY + 5);
            g.lineTo(xLamp + 3, topY - 5);
            g.lineTo(xLamp + 6, topY + 7);
            g.stroke();
            g.restore();
            if (k > 0.45) {
              var ra = clamp((k - 0.4) * 1.25, 0, 0.85);
              for (var ri = 0; ri < 8; ri++) {
                var ang = ri * TAU / 8 + 0.35;
                var rr1 = 21, rr2 = 24 + 6 * k;
                D.line(g, xLamp + Math.cos(ang) * rr1, topY + Math.sin(ang) * rr1, xLamp + Math.cos(ang) * rr2, topY + Math.sin(ang) * rr2, 'rgba(245,158,11,' + ra.toFixed(2) + ')', 2);
              }
            }
            txt(g, '小灯泡 L', xLamp, topY - 30, 10, '#92400e', 'center', '700');

            // 电压表并联在灯泡两端
            var vx = 24;
            var dash = [4, 4];
            D.line(g, xLamp - vx, topY, xLamp - vx, midY, '#64748b', 1.5, dash);
            D.line(g, xLamp - vx, midY, xLamp - 13, midY, '#64748b', 1.5, dash);
            D.line(g, xLamp + vx, topY, xLamp + vx, midY, '#64748b', 1.5, dash);
            D.line(g, xLamp + vx, midY, xLamp + 13, midY, '#64748b', 1.5, dash);
            D.circle(g, xLamp, midY, 13, '#ffffff', '#334155', 2.5);
            txt(g, 'V', xLamp, midY + 4, 12, '#334155', 'center', '700');
            txt(g, '电压表', xLamp, midY + 28, 10, '#64748b', 'center');

            // 三组电压下的记录
            var ty = 248;
            D.fillRR(g, pad - 2, ty, w - 2 * pad + 4, 88, 10, '#ffffff');
            D.strokeRR(g, pad - 2, ty, w - 2 * pad + 4, 88, 10, '#e2e8f0', 1);
            var lx = pad + 6, rw = w - 2 * pad - 12;
            var cols = [lx + rw * 0.11, lx + rw * 0.35, lx + rw * 0.59, lx + rw * 0.84];
            var heads = ['U / V', 'I / A', 'P / W', '亮度'];
            var rows = [[2.0, '0.25', '0.50', '较暗'], [2.5, '0.28', '0.70', '正常'], [2.8, '0.30', '0.84', '较亮']];
            for (var hi = 0; hi < heads.length; hi++) txt(g, heads[hi], cols[hi], ty + 17, 10.5, '#64748b', 'center');
            for (var rowI = 0; rowI < rows.length; rowI++) {
              var row = rows[rowI];
              var ry = ty + 38 + rowI * 20;
              var on = Math.abs(U - row[0]) <= 0.06;
              if (on) D.fillRR(g, lx - 1, ry - 14, rw + 2, 20, 6, 'rgba(37,99,235,0.10)');
              var col = on ? '#1d4ed8' : '#475569';
              txt(g, row[0].toFixed(1), cols[0], ry, 11, col, 'center', on ? '700' : '600');
              txt(g, row[1], cols[1], ry, 11, col, 'center', on ? '700' : '600');
              txt(g, row[2], cols[2], ry, 11, col, 'center', on ? '700' : '600');
              txt(g, row[3], cols[3], ry, 11, col, 'center', on ? '700' : '600');
            }
          }
        },
        controls: [
          { type: 'range', id: 'voltage', label: '灯泡两端电压', min: 1, max: 3, step: 0.1, value: 2.2, unit: ' V' }
        ],
        readouts: [
          { label: '电压 U', value: function (s) { return Number(s.voltage).toFixed(1); }, unit: 'V' },
          { label: '电流 I', value: function (s, m) { return m.I.toFixed(2); }, unit: 'A' },
          { label: '实际功率 P = UI', value: function (s, m) { return m.P.toFixed(2); }, unit: 'W' },
          { label: '灯泡亮度', value: function (s, m) { return m.bright; } }
        ],
        compute: function (s) {
          var q = lampAt(s.voltage);
          return { I: q.I, P: q.P, R: q.R, bright: brightAt(Number(s.voltage)) };
        },
        tasks: [
          { id: 'rated', label: '把电压调到 2.5 V，测出额定电流和额定功率', test: function (s) { return lat('rated', Math.abs(Number(s.voltage) - 2.5) <= 0.06); } },
          { id: 'low', label: '把电压调到 2.0 V，比较实际功率与额定功率', test: function (s) { return lat('low', Math.abs(Number(s.voltage) - 2.0) <= 0.06); } },
          { id: 'high', label: '把电压调到 2.8 V，观察灯泡变亮', test: function (s) { return lat('high', Math.abs(Number(s.voltage) - 2.8) <= 0.06); } }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ voltage: 2.2 }); api.refresh(); } }
        ],
        onComplete: function () {
          if (ctx && ctx.completeExperiment) ctx.completeExperiment();
          if (ctx && ctx.toast) ctx.toast('实验完成！');
        },
        note: '用电压表测出灯泡两端的电压 U，用电流表测出通过灯泡的电流 I，由 P = UI 算出实际功率。实际电压等于额定电压时，实际功率才等于额定功率；电压偏高时灯更亮，但容易损坏。'
      });
    }
  };

  /* ============================================================
     实验 19：家庭电路与安全用电
     ============================================================ */
  EX.exp19 = {
    init: function (container, ctx) {
      var lat = latching();
      function calc(s) {
        var P = Number(s.power);
        var rating = Number(s.breaker);
        var I = P / 220;
        var tripped = I > rating + 0.001;
        var hand = s.hand;
        var bodyR = hand === 'away' ? 0 : (hand === 'dry' ? 10000 : 1000);
        var bodyI = hand === 'away' ? 0 : (hand === 'dry' ? 22 : 220);
        return {
          P: P, rating: rating, I: I, tripped: tripped,
          bodyR: bodyR, bodyI: bodyI,
          stateText: tripped ? '已跳闸' : '正常供电',
          riskText: hand === 'away' ? '未接触带电体，注意安全' : (hand === 'dry' ? '干手接触：明显麻痛' : '湿手接触：非常危险')
        };
      }
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '家庭电路示意：调节总功率与空气开关，观察跳闸和人体电流',
          draw: function (g, w, h, s, t) {
            bgFill(g, w, h);
            var m = calc(s);
            var L = Math.max(14, w * 0.04), R = w - Math.max(10, w * 0.03);
            var span = R - L;
            var yL = 54, yN = 112, yE = 134;
            var xA = L + span * 0.70;
            var xB = L + span * 0.90;
            var brkX0 = L + span * 0.33, brkX1 = L + span * 0.53;

            // 图例
            D.dot(g, L + 4, 17, 4, '#dc2626'); txt(g, '火线 L', L + 12, 21, 10.5, '#334155');
            D.dot(g, L + 68, 17, 4, '#2563eb'); txt(g, '零线 N', L + 76, 21, 10.5, '#334155');
            D.dot(g, L + 132, 17, 4, '#059669'); txt(g, '地线', L + 140, 21, 10.5, '#334155');
            txt(g, '220 V', R, 21, 11, '#64748b', 'right', '700');

            // 进户线与地线
            D.line(g, L, yL, R, yL, '#dc2626', 3);
            D.line(g, L, yN, R, yN, '#2563eb', 3);
            D.line(g, L, yE, xB, yE, '#059669', 3);

            // 电流方向的小点
            var dotSpeed = 26 + 16 * m.I;
            if (m.tripped) {
              flowDots(g, L, yL, brkX0, yL, t, dotSpeed, '#f59e0b', 32, 2.3);
            } else {
              flowDots(g, L, yL, R, yL, t, dotSpeed, '#f59e0b', 32, 2.3);
              flowDots(g, R, yN, L, yN, t, dotSpeed, '#f59e0b', 32, 2.3);
            }

            // 干路上的电能表、总开关、空气开关
            function box(x0b, x1b, label, fill, stroke, textColor) {
              var bw = x1b - x0b;
              D.fillRR(g, x0b, yL - 13, bw, 26, 7, fill);
              D.strokeRR(g, x0b, yL - 13, bw, 26, 7, stroke, 2);
              txt(g, label, (x0b + x1b) / 2, yL + 4, bw > 42 ? 10.5 : 9.5, textColor, 'center', '700');
            }
            var meterX0 = L + span * 0.02, meterX1 = L + span * 0.16;
            var swX0 = L + span * 0.19, swX1 = L + span * 0.30;
            box(meterX0, meterX1, '电能表', '#ffffff', '#334155', '#334155');
            box(swX0, swX1, '总开关', '#ffffff', '#334155', '#334155');
            box(brkX0, brkX1, m.tripped ? '已跳闸' : '空气开关', m.tripped ? '#fee2e2' : '#eff6ff', m.tripped ? '#dc2626' : '#2563eb', m.tripped ? '#b91c1c' : '#1d4ed8');
            txt(g, m.rating + ' A', (brkX0 + brkX1) / 2, yL + 27, 10.5, m.tripped ? '#b91c1c' : '#1d4ed8', 'center', '700');

            // 照明灯支路
            D.line(g, xA, yL, xA, yN, '#475569', 2.5);
            var lampOn = !m.tripped;
            if (lampOn) glow(g, xA, 84, 24, '250,204,21', 0.55);
            D.circle(g, xA, 84, 12, lampOn ? '#fde047' : '#e2e8f0', '#334155', 2.2);
            g.save();
            g.strokeStyle = lampOn ? '#b45309' : '#94a3b8';
            g.lineWidth = 1.8;
            g.beginPath();
            g.moveTo(xA - 4, 88); g.lineTo(xA - 2, 81); g.lineTo(xA, 87); g.lineTo(xA + 2, 81); g.lineTo(xA + 4, 88);
            g.stroke();
            g.restore();
            txt(g, '灯', xA + 17, 88, 10.5, '#475569');

            // 三孔插座支路
            D.line(g, xB, yL, xB, 72, '#475569', 2.5);
            D.line(g, xB - 8, 106, xB - 8, yN, '#2563eb', 2.5);
            D.line(g, xB, 106, xB, yE, '#059669', 2.5);
            D.fillRR(g, xB - 17, 72, 34, 34, 6, '#ffffff');
            D.strokeRR(g, xB - 17, 72, 34, 34, 6, '#334155', 2);
            D.dot(g, xB, 82, 3, '#059669');
            D.dot(g, xB - 8, 94, 3, '#2563eb');
            D.dot(g, xB + 8, 94, 3, '#dc2626');
            txt(g, '插座', xB, yE + 16, 10, '#64748b', 'center');

            // 干路电流与空气开关额定电流比较
            txt(g, '干路电流 ' + m.I.toFixed(1) + ' A', L, 166, 11, '#334155', 'left', '700');
            txt(g, '空气开关 ' + m.rating + ' A', R, 166, 11, m.tripped ? '#b91c1c' : '#1d4ed8', 'right', '700');
            var gy = 176, gh = 14, maxA = 40;
            D.fillRR(g, L, gy, span, gh, 7, '#e2e8f0');
            var frac = clamp(m.I / maxA, 0, 1);
            var fillCol = m.tripped ? '#dc2626' : (m.I > m.rating * 0.8 ? '#f59e0b' : '#059669');
            if (frac > 0.01) D.fillRR(g, L, gy, Math.max(8, span * frac), gh, 7, fillCol);
            var tickX = L + span * clamp(m.rating / maxA, 0, 1);
            D.line(g, tickX, gy - 6, tickX, gy + gh + 6, '#1e293b', 2);

            // 人体与通过人体的电流
            var py = 200, ph = 130;
            D.fillRR(g, L - 4, py, span + 8, ph, 14, '#ffffff');
            D.strokeRR(g, L - 4, py, span + 8, ph, 14, '#e2e8f0', 1);
            var fx = L + 38;
            var xHot = L + 88;
            var hand = s.hand;
            var touching = hand !== 'away';
            var bodyCol = hand === 'wet' ? '#dc2626' : (hand === 'dry' ? '#ea580c' : '#475569');
            D.line(g, xHot, 216, xHot, 288, '#dc2626', 3);
            txt(g, '火线', xHot - 4, 222, 9.5, '#b91c1c', 'right');
            // 地面
            D.line(g, fx - 24, 305, fx + 24, 305, '#94a3b8', 2);
            D.line(g, fx, 305, fx, 309, '#64748b', 2);
            D.line(g, fx - 9, 310, fx + 9, 310, '#64748b', 2);
            D.line(g, fx - 5, 314, fx + 5, 314, '#64748b', 2);
            // 人体
            D.circle(g, fx, 230, 11, '#ffffff', bodyCol, 2.5);
            D.line(g, fx, 241, fx, 278, bodyCol, 3.5);
            D.line(g, fx, 278, fx - 13, 300, bodyCol, 3.5);
            D.line(g, fx, 278, fx + 13, 300, bodyCol, 3.5);
            if (touching) {
              D.line(g, fx, 250, xHot - 2, 252, bodyCol, 3);
              D.dot(g, xHot, 252, 4.5, '#dc2626');
              if (hand === 'wet') glow(g, xHot, 252, 22, '239,68,68', 0.55);
              g.save();
              g.strokeStyle = '#f59e0b';
              g.lineWidth = 2;
              g.setLineDash([4, 4]);
              g.lineDashOffset = -t * 16;
              g.beginPath();
              g.moveTo(xHot, 252); g.lineTo(fx, 250); g.lineTo(fx, 300);
              g.stroke();
              g.restore();
              D.line(g, xHot + 7, 240, xHot + 13, 247, '#f59e0b', 2);
              D.line(g, xHot + 13, 247, xHot + 7, 254, '#f59e0b', 2);
            } else {
              D.line(g, fx, 250, fx + 13, 268, bodyCol, 3);
            }
            // 右侧读数条
            var rx = xHot + 14;
            var rw2 = R - 8 - rx;
            txt(g, '通过人体电流', rx, 222, 11, '#334155', 'left', '700');
            txt(g, m.bodyI > 0 ? m.bodyI + ' mA' : '0 mA', R - 8, 222, 12, m.bodyI >= 100 ? '#dc2626' : (m.bodyI > 0 ? '#ea580c' : '#64748b'), 'right', '700');
            var bgy = 233, bgh = 14;
            D.fillRR(g, rx, bgy, rw2, bgh, 7, '#e2e8f0');
            var bfrac = clamp(m.bodyI / 300, 0, 1);
            if (bfrac > 0.005) D.fillRR(g, rx, bgy, Math.max(8, rw2 * bfrac), bgh, 7, m.bodyI >= 100 ? '#dc2626' : '#f59e0b');
            txt(g, touching ? ('人体电阻：' + m.bodyR + ' Ω') : '人体电阻：未接触', rx, 268, 10, '#64748b');
            txt(g, m.riskText, rx, 286, 10.5, m.bodyI >= 100 ? '#b91c1c' : (m.bodyI > 0 ? '#b45309' : '#64748b'), 'left', '700');
          }
        },
        controls: [
          { type: 'range', id: 'power', label: '同时使用的用电器总功率', min: 0, max: 6000, step: 100, value: 2200, unit: ' W' },
          { type: 'buttons', id: 'breaker', label: '空气开关额定电流', value: 20, options: [ { label: '10 A', value: 10 }, { label: '16 A', value: 16 }, { label: '20 A', value: 20 }, { label: '32 A', value: 32 } ] },
          { type: 'buttons', id: 'hand', label: '手部状态（模拟）', value: 'away', options: [ { label: '远离带电体', value: 'away' }, { label: '干手接触', value: 'dry' }, { label: '湿手接触', value: 'wet' } ] }
        ],
        readouts: [
          { label: '干路电流 I = P / U', value: function (s, m) { return m.I.toFixed(1); }, unit: 'A' },
          { label: '空气开关状态', value: function (s, m) { return m.stateText; } },
          { label: '通过人体电流', value: function (s, m) { return m.bodyI; }, unit: 'mA' },
          { label: '人体电阻', value: function (s, m) { return m.bodyR > 0 ? (m.bodyR + ' Ω') : '未接触'; } }
        ],
        compute: function (s) { return calc(s); },
        tasks: [
          { id: 'normal', label: '把总功率调到 3500 W，选 20 A 的空气开关，让电路正常供电', test: function (s, m) { return lat('normal', Math.abs(Number(s.power) - 3500) <= 60 && Number(s.breaker) === 20 && !m.tripped); } },
          { id: 'overload', label: '增大总功率，让空气开关因过载自动断开', test: function (s, m) { return lat('overload', m.tripped && Number(s.power) >= 3600); } },
          { id: 'wet', label: '切换到“湿手接触”，观察通过人体的电流', test: function (s) { return lat('wet', s.hand === 'wet'); } }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ power: 2200, breaker: 20, hand: 'away' }); api.refresh(); } }
        ],
        onComplete: function () {
          if (ctx && ctx.completeExperiment) ctx.completeExperiment();
          if (ctx && ctx.toast) ctx.toast('实验完成！');
        },
        note: '家庭电路电压为 220 V。用电器总功率越大，干路电流 I = P / U 越大；电流超过空气开关的额定电流时，它会自动断开。模拟中把总功率降回额定范围，供电会自动恢复。人体是导体，湿手时电阻变小、电流成倍增大，所以不用湿手接触开关和插头。'
      });
    }
  };

  /* ============================================================
     实验 20：电生磁、电动机与发电机
     ============================================================ */
  EX.exp20 = {
    init: function (container, ctx) {
      var lat = latching();
      var st = { motorAngle: 0, genPhase: 0, lastT: 0 };
      var LBL = {
        magnet: ['吸起大头针', 'N 极位置', '线圈电流'],
        motor: ['线圈转向', '转速', '线圈电流'],
        generator: ['感应电流', '指针偏转', '运动快慢']
      };
      function arcArrow(g, cx, cy, r, a1, a2, color, width) {
        g.save();
        g.strokeStyle = color;
        g.lineWidth = width || 2.5;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(cx, cy, r, a1, a2, a2 < a1);
        g.stroke();
        var ex = cx + Math.cos(a2) * r, ey = cy + Math.sin(a2) * r;
        var tx, ty;
        if (a2 >= a1) { tx = -Math.sin(a2); ty = Math.cos(a2); }
        else { tx = Math.sin(a2); ty = -Math.cos(a2); }
        var len = 9, nx = -ty * 0.55, ny = tx * 0.55;
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(ex + tx * len, ey + ty * len);
        g.lineTo(ex + nx, ey + ny);
        g.lineTo(ex - nx, ey - ny);
        g.closePath();
        g.fill();
        g.restore();
      }
      function metricsOf(s) {
        var cur = Number(s.current), spd = Number(s.speed), turns = Number(s.turns);
        var dirSign = s.dir === 'fwd' ? 1 : -1;
        var fieldSign = s.field === 'left' ? 1 : -1;
        var turnSign = dirSign * fieldSign;
        var pins = Math.round(cur * (turns / 40) * 4.2);
        var rps = cur >= 0.3 ? cur * 3 : 0;
        var genI = spd * 4;
        return {
          mode: s.mode, cur: cur, spd: spd, turns: turns, pins: pins,
          dirSign: dirSign, fieldSign: fieldSign, turnSign: turnSign,
          pole: dirSign > 0 ? 'N 极在右端' : 'N 极在左端',
          turnText: cur < 0.3 ? '不转动' : (turnSign > 0 ? '顺时针' : '逆时针'),
          rps: rps,
          genI: genI,
          pointerText: spd <= 0.05 ? '不偏转' : '左右摆动'
        };
      }
      function poleBlock(g, x, y, pw, ph, label, color) {
        D.fillRR(g, x, y, pw, ph, 8, color);
        D.strokeRR(g, x, y, pw, ph, 8, 'rgba(15,23,42,0.22)', 1.5);
        txt(g, label, x + pw / 2, y + ph / 2 + 6, 18, '#ffffff', 'center', '700');
      }
      function drawMagnet(g, w, h, s, t, m) {
        var cx = w / 2, cy = 148;
        var spanX = Math.min(130, w * 0.36);
        var outX = Math.min(spanX + 32, w / 2 - 16);
        var wireY = 292;
        D.fillRR(g, 14, 12, 96, 26, 13, 'rgba(37,99,235,0.10)');
        txt(g, '电磁铁', 62, 30, 13, '#1d4ed8', 'center', '700');
        txt(g, '电能 → 磁能', w - 14, 30, 11, '#64748b', 'right');
        txt(g, '吸起大头针 ' + m.pins + ' 枚', w / 2, 66, 12, m.pins >= 12 ? '#059669' : '#475569', 'center', '700');
        // 铁芯与线圈
        D.fillRR(g, cx - spanX, cy - 16, spanX * 2, 32, 10, '#cbd5e1');
        D.strokeRR(g, cx - spanX, cy - 16, spanX * 2, 32, 10, '#64748b', 2);
        txt(g, '铁芯', cx, cy + 5, 11, '#475569', 'center');
        var loops = clamp(Math.round(3 + m.turns / 20), 4, 9);
        var firstX = cx - spanX + 12;
        var stepX = (spanX * 2 - 24) / (loops - 1);
        for (var i = 0; i < loops; i++) oval(g, firstX + i * stepX, cy, 8, 27, '#b45309', 3.2);
        var midI = Math.floor((loops - 1) / 2);
        var ax = firstX + midI * stepX;
        var up = s.dir === 'fwd' ? 1 : -1;
        var ay = cy + 38;
        D.arrow(g, ax, ay - 8 * up, ax, ay + 8 * up, '#dc2626', 2.4);
        txt(g, 'I', ax + 8, ay + 4, 11, '#dc2626', 'left', '700');
        // 磁极
        var nRight = s.dir === 'fwd';
        var nX = cx + (nRight ? spanX - 12 : -(spanX - 12));
        var sX = cx + (nRight ? -(spanX - 12) : (spanX - 12));
        D.circle(g, nX, 106, 11, '#dc2626');
        txt(g, 'N', nX, 110, 12, '#ffffff', 'center', '700');
        D.circle(g, sX, 106, 11, '#2563eb');
        txt(g, 'S', sX, 110, 12, '#ffffff', 'center', '700');
        // 吸起的大头针
        var half = Math.ceil(m.pins / 2);
        for (var side = -1; side <= 1; side += 2) {
          for (var pi = 0; pi < half; pi++) {
            var px = cx + side * (spanX + 7 + (pi % 3) * 7);
            var py = cy - 21 + Math.floor(pi / 3) * 8 + Math.sin(t * 3 + pi * 1.3) * 1.5;
            D.line(g, px, py, px + side * 6, py - 3 + Math.sin(t * 2 + pi) * 1.2, '#334155', 2);
          }
        }
        // 导线与电源
        D.line(g, cx - spanX, cy, cx - outX, cy, '#64748b', 2.5);
        D.line(g, cx - outX, cy, cx - outX, wireY, '#64748b', 2.5);
        D.line(g, cx - outX, wireY, cx - 38, wireY, '#64748b', 2.5);
        D.line(g, cx + spanX, cy, cx + outX, cy, '#64748b', 2.5);
        D.line(g, cx + outX, cy, cx + outX, wireY, '#64748b', 2.5);
        D.line(g, cx + 38, wireY, cx + outX, wireY, '#64748b', 2.5);
        D.fillRR(g, cx - 38, wireY - 14, 76, 28, 9, '#dbeafe');
        D.strokeRR(g, cx - 38, wireY - 14, 76, 28, 9, '#2563eb', 2);
        txt(g, '电源', cx, wireY + 5, 12, '#1d4ed8', 'center', '700');
        var ds = 26 + 46 * m.cur;
        if (s.dir === 'fwd') {
          flowDots(g, cx + 38, wireY, cx + outX, wireY, t, ds, '#f59e0b', 28, 2.2);
          flowDots(g, cx + outX, wireY, cx + outX, cy, t, ds, '#f59e0b', 28, 2.2);
          flowDots(g, cx - outX, cy, cx - outX, wireY, t, ds, '#f59e0b', 28, 2.2);
          flowDots(g, cx - outX, wireY, cx - 38, wireY, t, ds, '#f59e0b', 28, 2.2);
        } else {
          flowDots(g, cx + outX, wireY, cx + 38, wireY, t, ds, '#f59e0b', 28, 2.2);
          flowDots(g, cx + outX, cy, cx + outX, wireY, t, ds, '#f59e0b', 28, 2.2);
          flowDots(g, cx - outX, wireY, cx - outX, cy, t, ds, '#f59e0b', 28, 2.2);
          flowDots(g, cx - 38, wireY, cx - outX, wireY, t, ds, '#f59e0b', 28, 2.2);
        }
        txt(g, '电流方向变，磁极变；电流大、匝数多，磁性更强', w / 2, 328, 10, '#64748b', 'center');
      }
      function drawMotor(g, w, h, s, t, m) {
        var cx = w / 2, cy = 148;
        var gap = Math.min(120, w * 0.32);
        var pw = Math.max(28, Math.min(40, w * 0.085));
        D.fillRR(g, 14, 12, 96, 26, 13, 'rgba(37,99,235,0.10)');
        txt(g, '电动机', 62, 30, 13, '#1d4ed8', 'center', '700');
        txt(g, '电能 → 机械能', w - 14, 30, 11, '#64748b', 'right');
        var nLeft = s.field === 'left';
        poleBlock(g, cx - gap - pw, cy - 42, pw, 84, nLeft ? 'N' : 'S', nLeft ? '#dc2626' : '#2563eb');
        poleBlock(g, cx + gap, cy - 42, pw, 84, nLeft ? 'S' : 'N', nLeft ? '#2563eb' : '#dc2626');
        var fa = nLeft ? 1 : -1;
        for (var i = 0; i < 4; i++) {
          var fy = cy - 30 + i * 20;
          D.arrow(g, cx - gap * fa * 0.92, fy, cx + gap * fa * 0.92, fy, 'rgba(124,58,237,0.35)', 1.6);
        }
        if (m.cur >= 0.3) {
          var r = Math.min(gap * 0.72, 86);
          if (m.turnSign > 0) arcArrow(g, cx, cy, r, -Math.PI * 0.84, -Math.PI * 0.16, '#0f766e', 2.6);
          else arcArrow(g, cx, cy, r, -Math.PI * 0.16, -Math.PI * 0.84, '#0f766e', 2.6);
        }
        // 线圈
        var a = Math.max(26, gap * 0.42), b = Math.min(18, gap * 0.16);
        g.save();
        g.translate(cx, cy);
        g.rotate(st.motorAngle);
        g.lineCap = 'round';
        g.strokeStyle = '#b45309';
        g.lineWidth = 7;
        g.beginPath(); g.moveTo(-a, -b); g.lineTo(a, -b); g.stroke();
        g.beginPath(); g.moveTo(-a, b); g.lineTo(a, b); g.stroke();
        g.lineWidth = 5;
        g.beginPath(); g.moveTo(-a, -b); g.lineTo(-a, b); g.stroke();
        g.beginPath(); g.moveTo(a, -b); g.lineTo(a, b); g.stroke();
        g.restore();
        D.circle(g, cx, cy, 5, '#334155');
        // 换向器与电刷
        var ringY = cy + 68;
        g.save();
        g.lineWidth = 6;
        g.strokeStyle = '#f59e0b';
        g.beginPath(); g.arc(cx, ringY, 13, -Math.PI / 2, Math.PI / 2); g.stroke();
        g.strokeStyle = '#60a5fa';
        g.beginPath(); g.arc(cx, ringY, 13, Math.PI / 2, Math.PI * 1.5); g.stroke();
        g.restore();
        D.fillRR(g, cx - 26, ringY - 4, 9, 8, 2, '#334155');
        D.fillRR(g, cx + 17, ringY - 4, 9, 8, 2, '#334155');
        txt(g, '换向器', cx, ringY + 30, 10.5, '#64748b', 'center');
        txt(g, '换向器在刚转过平衡位置时改变电流方向', w / 2, 272, 10.5, '#475569', 'center', '700');
        txt(g, '只改变电流方向或磁场方向，线圈转向会改变', w / 2, 294, 10, '#64748b', 'center');
      }
      function drawGenerator(g, w, h, s, t, m) {
        var cx = w / 2, cy = 148;
        var x0 = 18, x1 = w - 18;
        var into = s.field === 'left';
        D.fillRR(g, 14, 12, 96, 26, 13, 'rgba(37,99,235,0.10)');
        txt(g, '发电机', 62, 30, 13, '#1d4ed8', 'center', '700');
        txt(g, '机械能 → 电能', w - 14, 30, 11, '#64748b', 'right');
        // 磁场区域
        D.fillRR(g, x0, cy - 72, x1 - x0, 148, 14, '#eef2ff');
        D.strokeRR(g, x0, cy - 72, x1 - x0, 148, 14, '#c7d2fe', 1.5);
        txt(g, '磁场方向：' + (into ? '向里 ×' : '向外 ·'), x0 + 12, cy - 54, 11, '#4338ca');
        txt(g, '感应电流 ' + m.genI.toFixed(1) + ' mA', x1 - 12, cy - 54, 11, m.genI > 0.1 ? '#059669' : '#64748b', 'right', '700');
        for (var fy = cy - 34; fy <= cy + 38; fy += 22) {
          for (var fx = x0 + 22; fx <= x1 - 22; fx += 26) {
            if (into) {
              D.circle(g, fx, fy, 5, null, '#a5b4fc', 1.4);
              D.line(g, fx - 3, fy - 3, fx + 3, fy + 3, '#a5b4fc', 1.2);
              D.line(g, fx - 3, fy + 3, fx + 3, fy - 3, '#a5b4fc', 1.2);
            } else {
              D.circle(g, fx, fy, 5, null, '#a5b4fc', 1.4);
              D.dot(g, fx, fy, 1.8, '#a5b4fc');
            }
          }
        }
        // 导轨、电流计
        var ry1 = cy - 26, ry2 = cy + 26;
        var gx = x0 + 66;
        D.line(g, x0 + 38, ry1, x1 - 24, ry1, '#b45309', 3);
        D.line(g, x0 + 38, ry2, gx - 19, ry2, '#b45309', 3);
        D.line(g, gx + 19, ry2, x1 - 24, ry2, '#b45309', 3);
        D.line(g, x0 + 38, ry1, x0 + 38, ry2, '#b45309', 3);
        D.circle(g, gx, ry2, 19, '#ffffff', '#334155', 2.5);
        for (var ti = -1; ti <= 1; ti++) {
          var ta = -Math.PI / 2 + ti * 0.8;
          D.line(g, gx + Math.cos(ta) * 10, ry2 + Math.sin(ta) * 10, gx + Math.cos(ta) * 14, ry2 + Math.sin(ta) * 14, '#94a3b8', 1.5);
        }
        var spd = m.spd;
        var phase = st.genPhase;
        var dirSign = s.dir === 'fwd' ? 1 : -1;
        var velSign = Math.cos(phase) * dirSign;
        var fieldS = into ? 1 : -1;
        var needleSign = spd > 0.05 ? ((velSign >= 0 ? 1 : -1) * fieldS) : 0;
        var nAngle = -Math.PI / 2 + needleSign * 0.85 * clamp(spd / 3, 0.25, 1);
        D.line(g, gx, ry2, gx + Math.cos(nAngle) * 14, ry2 + Math.sin(nAngle) * 14, '#dc2626', 2.2);
        D.dot(g, gx, ry2, 2.5, '#334155');
        txt(g, '电流计', gx, ry2 + 36, 10, '#64748b', 'center');
        // 导体棒
        var leftLimit = gx + 36, rightLimit = x1 - 34;
        var midX = (leftLimit + rightLimit) / 2;
        var amp = Math.max(10, (rightLimit - leftLimit) / 2);
        var rodX = midX + Math.sin(phase) * amp;
        D.line(g, rodX, ry1 - 5, rodX, ry2 + 5, '#b45309', 8);
        D.circle(g, rodX, ry1, 5, '#fbbf24', '#92400e', 1.5);
        D.circle(g, rodX, ry2, 5, '#fbbf24', '#92400e', 1.5);
        if (spd > 0.05) {
          var vs = Math.cos(phase) * dirSign >= 0 ? 1 : -1;
          D.arrow(g, rodX, ry1 - 15, rodX + vs * 24, ry1 - 15, '#ea580c', 2.5);
        }
        txt(g, '闭合电路的一部分导体切割磁感线，产生感应电流', w / 2, 250, 10.5, '#475569', 'center', '700');
        txt(g, '运动方向或磁场方向改变，感应电流方向也改变', w / 2, 272, 10, '#64748b', 'center');
      }
      function animate(api, t) {
        var s = api.state;
        var dt = Math.min(0.05, Math.max(0, t - st.lastT));
        st.lastT = t;
        if (s.mode === 'motor' && Number(s.current) >= 0.3) {
          var ts = (s.dir === 'fwd' ? 1 : -1) * (s.field === 'left' ? 1 : -1);
          st.motorAngle += dt * (1.0 + Number(s.current) * 1.9) * ts;
        }
        if (s.mode === 'generator' && Number(s.speed) > 0.05) {
          st.genPhase += dt * (0.9 + Number(s.speed) * 1.5) * (s.dir === 'fwd' ? 1 : -1);
        }
      }
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '电磁铁、电动机和发电机三种模式的互动演示',
          draw: function (g, w, h, s, t) {
            bgFill(g, w, h);
            var m = metricsOf(s);
            if (s.mode === 'motor') drawMotor(g, w, h, s, t, m);
            else if (s.mode === 'generator') drawGenerator(g, w, h, s, t, m);
            else drawMagnet(g, w, h, s, t, m);
          }
        },
        animate: animate,
        controls: [
          { type: 'buttons', id: 'mode', label: '实验模式', value: 'magnet', options: [ { label: '电磁铁', value: 'magnet' }, { label: '电动机', value: 'motor' }, { label: '发电机', value: 'generator' } ] },
          { type: 'buttons', id: 'dir', label: '电流方向', value: 'fwd', options: [ { label: '正向', value: 'fwd' }, { label: '反向', value: 'rev' } ] },
          { type: 'range', id: 'current', label: '电流大小', min: 0, max: 3, step: 0.1, value: 0.4, unit: ' A' },
          { type: 'range', id: 'turns', label: '线圈匝数', min: 20, max: 120, step: 5, value: 40, unit: ' 匝' },
          { type: 'range', id: 'speed', label: '运动快慢', min: 0, max: 3, step: 0.1, value: 0.4, unit: '' },
          { type: 'buttons', id: 'field', label: '磁场方向', value: 'left', options: [ { label: 'N 极在左', value: 'left' }, { label: 'N 极在右', value: 'right' } ] }
        ],
        readouts: [
          { label: '读数一', value: function (s, m) {
            if (s.mode === 'magnet') return m.pins + ' 枚';
            if (s.mode === 'motor') return m.turnText;
            return m.genI.toFixed(1) + ' mA';
          } },
          { label: '读数二', value: function (s, m) {
            if (s.mode === 'magnet') return m.pole;
            if (s.mode === 'motor') return m.rps.toFixed(1) + ' r/s';
            return m.pointerText;
          } },
          { label: '读数三', value: function (s, m) {
            if (s.mode === 'generator') return m.spd.toFixed(1) + ' 档';
            return Number(s.current).toFixed(1) + ' A';
          } }
        ],
        compute: function (s) { return metricsOf(s); },
        tasks: [
          { id: 'magnet', label: '电磁铁：增大电流和匝数，吸起至少 12 枚大头针', test: function (s, m) { return lat('magnet', s.mode === 'magnet' && m.pins >= 12); } },
          { id: 'motor', label: '电动机：闭合开关让线圈转起来，观察顺时针转动', test: function (s, m) { return lat('motor', s.mode === 'motor' && Number(s.current) >= 0.8 && m.turnSign > 0); } },
          { id: 'reverse', label: '只改变电流方向或只改变磁场方向，让线圈反向转动', test: function (s, m) { return lat('reverse', s.mode === 'motor' && Number(s.current) >= 0.8 && m.turnSign < 0); } },
          { id: 'gen', label: '发电机：提高运动快慢，让感应电流达到 8 mA 以上', test: function (s, m) { return lat('gen', s.mode === 'generator' && m.genI >= 7.99); } }
        ],
        onState: function (api) {
          var mode = api.state.mode;
          var showCtrl = { current: mode !== 'generator', turns: mode === 'magnet', speed: mode === 'generator', field: mode !== 'magnet' };
          Object.keys(showCtrl).forEach(function (id) {
            var el = api.element('[data-control="' + id + '"]');
            if (el) el.style.display = showCtrl[id] ? '' : 'none';
          });
          var dlab = api.element('[data-control="dir"] .control-head span');
          if (dlab) dlab.textContent = mode === 'generator' ? '运动方向' : '电流方向';
          var flab = api.element('[data-control="field"] .control-head span');
          if (flab) flab.textContent = mode === 'generator' ? '磁场方向' : '磁场方向（N 极位置）';
          var labels = LBL[mode] || LBL.magnet;
          var items = api.elements('.readout-item');
          items.forEach(function (it, i) {
            var l = it.querySelector('.readout-label');
            if (l && labels[i]) l.textContent = labels[i];
          });
          var fbtns = api.elements('[data-kit-button="field"]');
          var fl = mode === 'generator' ? ['向里', '向外'] : ['N 极在左', 'N 极在右'];
          fbtns.forEach(function (b, i) { if (fl[i]) b.textContent = fl[i]; });
        },
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mode: 'magnet', dir: 'fwd', current: 0.4, turns: 40, speed: 0.4, field: 'left' }); api.refresh(); } }
        ],
        onComplete: function () {
          if (ctx && ctx.completeExperiment) ctx.completeExperiment();
          if (ctx && ctx.toast) ctx.toast('实验完成！');
        },
        note: '在通电螺线管中插入铁芯就做成了电磁铁：电流越大、匝数越多，磁性越强；电流方向改变，磁极随之改变。电动机靠磁场对通电导体有力的作用转动，换向器在刚转过平衡位置时改变电流方向。发电机利用电磁感应，闭合电路的一部分导体切割磁感线时产生感应电流；只改变运动方向或磁场方向，感应电流方向就会改变。'
      });
    }
  };

  /* ============================================================
     实验 21：电磁波与通信
     ============================================================ */
  EX.exp21 = {
    init: function (container, ctx) {
      var lat = latching();
      function calc(s) {
        var f = Number(s.freq);
        var lam = 300 / f;
        var uses = f < 30 ? '短波广播' : (f < 300 ? '调频广播、电视' : '微波、移动通信');
        return { f: f, lam: lam, uses: uses, mode: s.mode };
      }
      function drawBroadcast(g, w, t) {
        var baseY = 318;
        var tx = Math.max(46, w * 0.14), ty = 212;
        for (var i = 0; i < 3; i++) {
          var r = 24 + ((t * 46 + i * 34) % 102);
          var a = clamp(0.95 - r / 130, 0, 1);
          g.save();
          g.strokeStyle = 'rgba(37,99,235,' + a.toFixed(2) + ')';
          g.lineWidth = 2.2;
          g.beginPath();
          g.arc(tx, ty, r, -Math.PI * 0.36, Math.PI * 0.36);
          g.stroke();
          g.restore();
        }
        D.line(g, tx - 16, baseY, tx, ty, '#475569', 3);
        D.line(g, tx + 16, baseY, tx, ty, '#475569', 3);
        for (var j = 0; j < 3; j++) {
          var yy = ty + (baseY - ty) * (0.25 + j * 0.25);
          var ww = 16 * (1 - (yy - ty) / (baseY - ty));
          D.line(g, tx - ww, yy, tx + ww, yy, '#475569', 2);
        }
        D.circle(g, tx, ty, 5, '#2563eb');
        var hw = 58, hx = w - 22 - hw, hy = baseY - 46;
        D.fillRR(g, hx, hy, hw, 46, 5, '#dbeafe');
        D.strokeRR(g, hx, hy, hw, 46, 5, '#2563eb', 2);
        g.save();
        g.fillStyle = '#93c5fd';
        g.beginPath();
        g.moveTo(hx - 6, hy);
        g.lineTo(hx + hw / 2, hy - 22);
        g.lineTo(hx + hw + 6, hy);
        g.closePath();
        g.fill();
        g.restore();
        D.line(g, hx + hw / 2, hy - 22, hx + hw / 2, hy - 42, '#334155', 2);
        D.circle(g, hx + hw / 2, hy - 44, 3, '#2563eb');
        D.fillRR(g, hx + 14, hy + 12, 30, 20, 3, '#ffffff');
        D.strokeRR(g, hx + 14, hy + 12, 30, 20, 3, '#2563eb', 1.5);
        txt(g, '发射塔', tx, baseY + 16, 10.5, '#475569', 'center');
        txt(g, '接收端', hx + hw / 2, baseY + 16, 10.5, '#475569', 'center');
      }
      function drawSatellite(g, w, t) {
        var half = w / 2;
        function groundY(x) {
          var u = (x - half) / half;
          return 250 + 42 * u * u;
        }
        g.save();
        g.beginPath();
        g.moveTo(8, 332);
        for (var x = 8; x <= w - 8; x += 4) g.lineTo(x, groundY(x));
        g.lineTo(w - 8, 332);
        g.closePath();
        g.fillStyle = '#dcfce7';
        g.fill();
        g.strokeStyle = '#86efac';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
        var lx = w * 0.14, rx = w * 0.86;
        var ly = groundY(lx) - 6, ry = groundY(rx) - 6;
        function station(x, y) {
          D.fillRR(g, x - 15, y - 6, 30, 14, 4, '#e2e8f0');
          D.strokeRR(g, x - 15, y - 6, 30, 14, 4, '#64748b', 1.5);
          D.line(g, x, y - 6, x - 7, y - 24, '#475569', 2.5);
          D.line(g, x, y - 6, x + 7, y - 24, '#475569', 2.5);
          D.line(g, x - 7, y - 24, x + 7, y - 24, '#475569', 2.5);
          D.circle(g, x, y - 24, 2.5, '#2563eb');
        }
        station(lx, ly);
        station(rx, ry);
        var sx = w * 0.63, sy = 220;
        D.fillRR(g, sx - 10, sy - 8, 20, 16, 3, '#64748b');
        D.strokeRR(g, sx - 10, sy - 8, 20, 16, 3, '#334155', 1.5);
        D.fillRR(g, sx - 36, sy - 6, 22, 12, 2, '#60a5fa');
        D.strokeRR(g, sx - 36, sy - 6, 22, 12, 2, '#2563eb', 1.2);
        D.fillRR(g, sx + 14, sy - 6, 22, 12, 2, '#60a5fa');
        D.strokeRR(g, sx + 14, sy - 6, 22, 12, 2, '#2563eb', 1.2);
        D.line(g, sx, sy - 8, sx, sy - 20, '#334155', 2);
        D.circle(g, sx, sy - 21, 3, '#f59e0b');
        g.save();
        g.strokeStyle = '#ea580c';
        g.lineWidth = 2;
        g.setLineDash([6, 5]);
        g.lineDashOffset = -t * 26;
        g.beginPath();
        g.moveTo(lx, ly - 26);
        g.lineTo(sx - 12, sy);
        g.moveTo(sx + 12, sy);
        g.lineTo(rx, ry - 26);
        g.stroke();
        g.restore();
        txt(g, '同步卫星', sx + 42, sy - 4, 10.5, '#1d4ed8', 'left', '700');
        txt(g, '3.6×10⁴ km', sx, sy + 28, 9.5, '#64748b', 'center');
        txt(g, '地面站', lx, ly + 24, 10, '#475569', 'center');
        txt(g, '地面站', rx, ry + 24, 10, '#475569', 'center');
        txt(g, '信号上天再下地，单程约 0.24 s', w / 2, 332, 10, '#475569', 'center');
      }
      function drawFiber(g, w, t) {
        var cyF = 258;
        var fx0 = 30, fx1 = w - 30;
        function yc(x) { return cyF + Math.sin((x - fx0) / (fx1 - fx0) * TAU) * 14; }
        g.save();
        g.beginPath();
        var x;
        for (x = fx0; x <= fx1; x += 2) {
          var yy = yc(x) - 11;
          if (x === fx0) g.moveTo(x, yy); else g.lineTo(x, yy);
        }
        for (x = fx1; x >= fx0; x -= 2) g.lineTo(x, yc(x) + 11);
        g.closePath();
        g.fillStyle = 'rgba(125,211,252,0.30)';
        g.fill();
        g.strokeStyle = '#38bdf8';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
        g.save();
        g.strokeStyle = '#ea580c';
        g.lineWidth = 2.2;
        g.lineJoin = 'round';
        g.beginPath();
        for (x = fx0; x <= fx1; x += 2) {
          var tri = (2 / Math.PI) * Math.asin(Math.sin((x - fx0) * 0.11 - t * 5));
          var zy = yc(x) + tri * 9;
          if (x === fx0) g.moveTo(x, zy); else g.lineTo(x, zy);
        }
        g.stroke();
        g.restore();
        glow(g, fx0, yc(fx0), 24, '234,88,12', 0.5);
        D.circle(g, fx0, yc(fx0), 4, '#ea580c');
        txt(g, '激光', fx0 + 6, yc(fx0) - 24, 10.5, '#c2410c');
        txt(g, '光导纤维', w / 2, yc(w / 2) - 24, 10.5, '#0369a1', 'center');
        txt(g, '接收端', fx1 - 6, yc(fx1) - 24, 10.5, '#475569', 'right');
        txt(g, '光在纤芯与包层的界面不断全反射', w / 2, 326, 10.5, '#475569', 'center');
      }
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 348,
          ariaLabel: '调节频率观察电磁波波长，并切换广播、卫星和光纤三种通信方式',
          draw: function (g, w, h, s, t) {
            bgFill(g, w, h);
            var f = Number(s.freq);
            var lam = 300 / f;
            var mode = s.mode;
            D.fillRR(g, 14, 12, 126, 26, 13, 'rgba(37,99,235,0.10)');
            txt(g, '电磁波 c = λf', 77, 30, 12, '#1d4ed8', 'center', '700');
            txt(g, 'c ≈ 3×10⁸ m/s', w - 14, 24, 11, '#64748b', 'right');
            txt(g, 'f = ' + f + ' MHz', w - 14, 40, 10, '#94a3b8', 'right');
            var x0 = 20, x1 = w - 20;
            var waveY = 98, amp = 24;
            var lamPx = clamp(9000 / f, 10, 170);
            D.line(g, x0, waveY, x1, waveY, '#e2e8f0', 1, [4, 5]);
            g.save();
            g.strokeStyle = '#2563eb';
            g.lineWidth = 2.5;
            g.lineJoin = 'round';
            g.beginPath();
            for (var x = x0; x <= x1; x += 2) {
              var y = waveY + Math.sin((x - x0) / lamPx * TAU - t * 3.4) * amp;
              if (x === x0) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.stroke();
            g.restore();
            if (lamPx >= 42) {
              var by = waveY - 44;
              D.line(g, x0, by, x0 + lamPx, by, '#7c3aed', 1.6);
              D.line(g, x0, by - 5, x0, by + 5, '#7c3aed', 1.6);
              D.line(g, x0 + lamPx, by - 5, x0 + lamPx, by + 5, '#7c3aed', 1.6);
              txt(g, 'λ = ' + lam.toFixed(lam >= 10 ? 1 : 2) + ' m', x0 + lamPx / 2, by - 8, 11, '#6d28d9', 'center', '700');
            }
            D.arrow(g, x0, 134, x0 + 46, 134, '#94a3b8', 2);
            txt(g, '传播方向', x0 + 54, 138, 10, '#94a3b8');
            D.line(g, 20, 152, w - 20, 152, '#e2e8f0', 1.5);
            var heading = mode === 'broadcast' ? '无线电广播：信号调制到高频载波上发射' : (mode === 'satellite' ? '卫星通信：同步卫星是太空中的中继站' : '光纤通信：激光在光纤中不断全反射');
            txt(g, heading, 20, 176, 11, '#0f172a', 'left', '700');
            if (mode === 'broadcast') drawBroadcast(g, w, t);
            else if (mode === 'satellite') drawSatellite(g, w, t);
            else drawFiber(g, w, t);
          }
        },
        controls: [
          { type: 'range', id: 'freq', label: '电磁波频率 f', min: 1, max: 1000, step: 1, value: 60, unit: ' MHz' },
          { type: 'buttons', id: 'mode', label: '通信方式', value: 'broadcast', options: [ { label: '广播与电视', value: 'broadcast' }, { label: '卫星通信', value: 'satellite' }, { label: '光纤通信', value: 'fiber' } ] }
        ],
        readouts: [
          { label: '频率 f', value: function (s) { return Number(s.freq).toFixed(0); }, unit: 'MHz' },
          { label: '波长 λ = c / f', value: function (s, m) { return m.lam >= 10 ? m.lam.toFixed(1) : (m.lam >= 1 ? m.lam.toFixed(2) : m.lam.toFixed(3)); }, unit: 'm' },
          { label: '传播速度 c', value: function () { return '3×10⁸'; }, unit: 'm/s' },
          { label: '常见用途', value: function (s, m) { return m.uses; } }
        ],
        compute: function (s) { return calc(s); },
        tasks: [
          { id: 'fm', label: '把频率调到 100 MHz，读出波长约为 3 m', test: function (s) { return lat('fm', Math.abs(Number(s.freq) - 100) <= 2); } },
          { id: 'high', label: '把频率提高到 1000 MHz，观察波长变短', test: function (s) { return lat('high', Number(s.freq) >= 995); } },
          { id: 'satellite', label: '切换到卫星通信，观察信号经同步卫星转发', test: function (s) { return lat('satellite', s.mode === 'satellite'); } },
          { id: 'fiber', label: '切换到光纤通信，观察激光不断发生全反射', test: function (s) { return lat('fiber', s.mode === 'fiber'); } }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ freq: 60, mode: 'broadcast' }); api.refresh(); } }
        ],
        onComplete: function () {
          if (ctx && ctx.completeExperiment) ctx.completeExperiment();
          if (ctx && ctx.toast) ctx.toast('实验完成！');
        },
        note: '电磁波在真空中传播速度 c ≈ 3×10⁸ m/s，波长、波速、频率满足 c = λf，所以频率越高波长越短。广播、电视、卫星通信和光纤通信都靠电磁波传递信息：卫星通信覆盖广，信号经同步卫星转发，单程约有 0.24 s 延迟；光纤通信让激光在光纤中不断全反射，容量大、损耗小。'
      });
    }
  };

  /* ============================================================
     实验 22：能源与可持续发展
     ============================================================ */
  EX.exp22 = {
    init: function (container, ctx) {
      var lat = latching();
      function calc(s) {
        var clean = Number(s.clean);
        var coalShare = Number(s.coalShare);
        var factor = s.plan === 'save' ? 0.88 : (s.plan === 'green' ? 0.78 : 1);
        var demand = 10000 * factor;
        var fossil = 100 - clean;
        var coalPct = fossil * coalShare / 100;
        var oilPct = fossil - coalPct;
        var intensity = (coalPct * 0.82 + oilPct * 0.55 + clean * 0.02) / 100;
        var carbon = demand * intensity / 1000;
        var planText = s.plan === 'save' ? '节电行动' : (s.plan === 'green' ? '节电＋绿色出行' : '常规使用');
        return { clean: clean, coalShare: coalShare, coalPct: coalPct, oilPct: oilPct, demand: demand, intensity: intensity, carbon: carbon, planText: planText };
      }
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 350,
          ariaLabel: '能源结构场景：调整非化石能源占比、煤炭比例与节能方案，观察碳排放变化',
          draw: function (g, w, h, s, t) {
            var m = calc(s);
            g.clearRect(0, 0, w, h);
            var sky = g.createLinearGradient(0, 0, 0, 250);
            sky.addColorStop(0, '#e0f2fe');
            sky.addColorStop(1, '#f0f9ff');
            g.fillStyle = sky;
            g.fillRect(0, 0, w, h);
            var horizon = 236;
            // 太阳
            var sunX = w * 0.52, sunY = 68;
            glow(g, sunX, sunY, 42, '253,224,71', 0.5);
            D.circle(g, sunX, sunY, 15, '#fde047', '#facc15', 2);
            for (var si = 0; si < 8; si++) {
              var sa = si * TAU / 8 + t * 0.18;
              D.line(g, sunX + Math.cos(sa) * 20, sunY + Math.sin(sa) * 20, sunX + Math.cos(sa) * 27, sunY + Math.sin(sa) * 27, 'rgba(250,204,21,0.8)', 2);
            }
            // 远山
            g.save();
            g.fillStyle = '#bbf7d0';
            g.beginPath();
            g.moveTo(w * 0.34, horizon + 2);
            g.quadraticCurveTo(w * 0.58, horizon - 52, w * 0.98, horizon + 2);
            g.closePath();
            g.fill();
            g.fillStyle = '#a7f3d0';
            g.beginPath();
            g.moveTo(w * 0.02, horizon + 2);
            g.quadraticCurveTo(w * 0.2, horizon - 36, w * 0.42, horizon + 2);
            g.closePath();
            g.fill();
            g.restore();
            // 地面
            g.fillStyle = '#dcfce7';
            g.fillRect(0, horizon, w, h - horizon);
            D.line(g, 0, horizon, w, horizon, '#86efac', 2);

            // 燃煤电厂与烟尘
            var plantX = Math.max(16, w * 0.07);
            var plantW = clamp(w * 0.22, 64, 92);
            var plantH = 40;
            var chimX1 = plantX + plantW * 0.26, chimX2 = plantX + plantW * 0.58;
            var chimTop1 = horizon - 80, chimTop2 = horizon - 70;
            var coalF = clamp(m.coalPct / 55, 0, 1);
            function smoke(cx, topY, k) {
              for (var i = 0; i < 5; i++) {
                var rise = (t * 16 + i * 15) % 62;
                var alpha = (0.42 * coalF) * (1 - rise / 62);
                if (alpha <= 0.01) continue;
                var px = cx + Math.sin(t * 1.2 + i * 1.7 + k) * (5 + rise * 0.16);
                var py = topY - 6 - rise;
                g.save();
                g.fillStyle = 'rgba(100,116,139,' + alpha.toFixed(2) + ')';
                g.beginPath();
                g.arc(px, py, 4 + rise * 0.16, 0, TAU);
                g.fill();
                g.restore();
              }
            }
            smoke(chimX1, chimTop1, 0);
            smoke(chimX2, chimTop2, 2);
            D.fillRR(g, chimX1 - 5, chimTop1, 10, horizon - chimTop1, 2, '#94a3b8');
            D.fillRR(g, chimX2 - 5, chimTop2, 10, horizon - chimTop2, 2, '#94a3b8');
            D.fillRR(g, plantX, horizon - plantH, plantW, plantH, 4, '#cbd5e1');
            D.strokeRR(g, plantX, horizon - plantH, plantW, plantH, 4, '#64748b', 1.5);
            for (var wi = 0; wi < 3; wi++) {
              var ww2 = (plantW - 20) / 3;
              D.fillRR(g, plantX + 8 + wi * ww2, horizon - plantH + 10, ww2 - 5, 9, 2, '#64748b');
            }
            txt(g, '燃煤电厂', plantX + plantW / 2, horizon + 16, 10, '#475569', 'center', '700');

            // 风力发电机
            function turbine(tx, phase) {
              var hubY = horizon - 56;
              var alpha = 0.38 + 0.62 * clamp(m.clean / 80, 0, 1);
              g.save();
              g.globalAlpha = alpha;
              D.line(g, tx, horizon, tx, hubY, '#0f766e', 3);
              g.strokeStyle = '#0f766e';
              g.lineWidth = 2.6;
              g.lineCap = 'round';
              for (var bi = 0; bi < 3; bi++) {
                var ba = phase + bi * TAU / 3;
                g.beginPath();
                g.moveTo(tx, hubY);
                g.lineTo(tx + Math.cos(ba) * 22, hubY + Math.sin(ba) * 22);
                g.stroke();
              }
              D.circle(g, tx, hubY, 4, '#0f766e');
              g.restore();
            }
            var wRot = t * (1.2 + m.clean / 30);
            turbine(w * 0.47, wRot);
            turbine(w * 0.60, wRot + 0.8);
            txt(g, '风电', w * 0.535, horizon + 16, 10, '#0f766e', 'center', '700');

            // 光伏板
            function panel(px) {
              var alpha = 0.45 + 0.55 * clamp(m.clean / 80, 0, 1);
              var baseY = horizon - 4;
              g.save();
              g.globalAlpha = alpha;
              g.fillStyle = '#2563eb';
              g.beginPath();
              g.moveTo(px - 17, baseY);
              g.lineTo(px + 17, baseY);
              g.lineTo(px + 23, baseY - 24);
              g.lineTo(px - 11, baseY - 24);
              g.closePath();
              g.fill();
              g.strokeStyle = '#93c5fd';
              g.lineWidth = 1;
              for (var k = 1; k < 4; k++) {
                var f2 = k / 4;
                g.beginPath();
                g.moveTo(px - 17 + 34 * f2, baseY);
                g.lineTo(px - 11 + 34 * f2, baseY - 24);
                g.stroke();
              }
              D.line(g, px, baseY, px, baseY + 12, '#64748b', 3);
              g.restore();
            }
            panel(w * 0.70);
            panel(w * 0.84);
            txt(g, '光伏', w * 0.77, horizon + 16, 10, '#1d4ed8', 'center', '700');

            // 底部能源结构条
            var py = 262, ph = 82;
            D.fillRR(g, 12, py, w - 24, ph, 12, 'rgba(255,255,255,0.94)');
            D.strokeRR(g, 12, py, w - 24, ph, 12, '#e2e8f0', 1);
            txt(g, '能源结构', 24, 280, 11.5, '#334155', 'left', '700');
            txt(g, m.planText, w - 24, 280, 10.5, s.plan === 'green' ? '#059669' : '#64748b', 'right', '700');
            var bx0 = 24, bx1 = w - 24, by = 290, bh = 14;
            var total = bx1 - bx0;
            D.fillRR(g, bx0, by, total, bh, 7, '#e2e8f0');
            var wCoal = total * m.coalPct / 100;
            var wOil = total * m.oilPct / 100;
            var wClean = total * m.clean / 100;
            if (wCoal > 1) D.fillRR(g, bx0, by, wCoal, bh, 7, '#64748b');
            if (wOil > 1) D.fillRR(g, bx0 + wCoal, by, wOil, bh, 7, '#f59e0b');
            if (wClean > 1) D.fillRR(g, bx0 + wCoal + wOil, by, wClean, bh, 7, '#059669');
            var ly = 326;
            var legW = w - 48;
            var lx1 = 24, lx2 = 24 + legW * 0.29, lx3 = 24 + legW * 0.58;
            D.dot(g, lx1 + 4, ly - 3, 4, '#64748b'); txt(g, '煤 ' + Math.round(m.coalPct) + '%', lx1 + 12, ly, 10, '#475569');
            D.dot(g, lx2 + 4, ly - 3, 4, '#f59e0b'); txt(g, '油气 ' + Math.round(m.oilPct) + '%', lx2 + 12, ly, 10, '#475569');
            D.dot(g, lx3 + 4, ly - 3, 4, '#059669'); txt(g, '非化石 ' + Math.round(m.clean) + '%', lx3 + 12, ly, 10, '#475569');

            // 顶部标题与碳排放读数
            D.fillRR(g, 14, 12, 132, 26, 13, 'rgba(37,99,235,0.10)');
            txt(g, '能源与可持续发展', 80, 30, 12.5, '#1d4ed8', 'center', '700');
            var cCol = m.carbon > 5 ? '#dc2626' : (m.carbon > 3.5 ? '#ea580c' : (m.carbon > 2.5 ? '#d97706' : '#059669'));
            txt(g, '年碳排放 ' + m.carbon.toFixed(2) + ' 亿吨', w - 14, 26, 12, cCol, 'right', '700');
            txt(g, '非化石能源占比 ' + Math.round(m.clean) + '%', w - 14, 44, 10.5, m.clean >= 40 ? '#047857' : '#64748b', 'right', '700');
          }
        },
        controls: [
          { type: 'range', id: 'clean', label: '非化石能源占比', min: 0, max: 80, step: 1, value: 18, unit: '%' },
          { type: 'range', id: 'coalShare', label: '煤炭在化石能源中的比例', min: 0, max: 100, step: 1, value: 70, unit: '%' },
          { type: 'buttons', id: 'plan', label: '节能方案', value: 'base', options: [ { label: '常规使用', value: 'base' }, { label: '节电行动', value: 'save' }, { label: '节电＋绿色出行', value: 'green' } ] }
        ],
        readouts: [
          { label: '煤炭占比（全部能源）', value: function (s, m) { return m.coalPct.toFixed(1); }, unit: '%' },
          { label: '非化石能源占比', value: function (s, m) { return m.clean.toFixed(0); }, unit: '%' },
          { label: '年用电量', value: function (s, m) { return m.demand.toFixed(0); }, unit: '亿 kW·h' },
          { label: '年碳排放', value: function (s, m) { return m.carbon.toFixed(2); }, unit: '亿吨' }
        ],
        compute: function (s) { return calc(s); },
        tasks: [
          { id: 'clean', label: '把非化石能源占比提高到 40% 以上', test: function (s, m) { return lat('clean', m.clean >= 40); } },
          { id: 'coal', label: '把煤炭在化石能源中的比例降到 50% 以下', test: function (s, m) { return lat('coal', m.coalShare <= 50); } },
          { id: 'plan', label: '采用“节电＋绿色出行”方案', test: function (s) { return lat('plan', s.plan === 'green'); } },
          { id: 'carbon', label: '综合调整能源结构和节能方案，使年碳排放降到 3 亿吨以下', test: function (s, m) { return lat('carbon', m.carbon <= 3); } }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ clean: 18, coalShare: 70, plan: 'base' }); api.refresh(); } }
        ],
        onComplete: function () {
          if (ctx && ctx.completeExperiment) ctx.completeExperiment();
          if (ctx && ctx.toast) ctx.toast('实验完成！');
        },
        note: '煤炭燃烧排放的二氧化碳最多。提高非化石能源占比、降低煤炭比例，能让电力更清洁；节电和绿色出行能减少用电需求，进一步降低碳排放。评价能源方案，还要同时考虑供电稳定、成本和环境。'
      });
    }
  };

  /* END_OF_FILE */
})();
