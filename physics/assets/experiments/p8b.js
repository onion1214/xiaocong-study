/* 小从同学学习网站 · 物理八下 互动实验（第7-12章） */
(function () {
  'use strict';
  var EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  var D = XC_KIT.D;
  var C = {
    blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626',
    ink: '#0F172A', slate: '#475569', muted: '#64748B', line: '#CBD5E1', lineSoft: '#E2E8F0', bg: '#F8FBFF', white: '#FFFFFF'
  };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function f1(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }
  function txt(g, str, x, y, size, fill, weight, align) { D.txt(g, str, x, y, size || 12, fill || C.slate, weight || '600', align || 'left'); }
  function card(g, x, y, w, h, fill, stroke) { D.fillRR(g, x, y, w, h, 10, fill || '#FFFFFF'); if (stroke) D.strokeRR(g, x, y, w, h, 10, stroke, 1.2); }
  function syncRangeOutputs(api, units) {
    Object.keys(units).forEach(function (id) {
      var out = api.element("[data-out='" + id + "']");
      if (out) out.textContent = String(api.state[id]) + units[id];
    });
  }

  /* ============================================================
     实验 7：弹簧测力计与重力（第7章 力）
     ============================================================ */
  EX['exp7'] = {
    init: function (container, ctx) {
      var G_ACC = 9.8;
      var CM_PER_N = 0.75;
      var extPos = 0.1 * G_ACC * CM_PER_N;
      var extVel = 0;
      var lastT = 0;
      function draw(g, w, h, s, t, api) {
        g.fillStyle = C.bg;
        g.fillRect(0, 0, w, h);
        var G = s.mass * G_ACC;
        var target = G * CM_PER_N;
        var dt = lastT ? Math.min(0.04, Math.max(0, t - lastT)) : 0;
        lastT = t;
        if (dt > 0) {
          var acc = (target - extPos) * 130 - extVel * 13;
          extVel += acc * dt;
          extPos += extVel * dt;
        } else {
          extPos = target;
        }
        extPos = clamp(extPos, 0, 5.3 * CM_PER_N);
        var cx = w * 0.32;
        var springX = cx - 22;
        var bodyL = cx - 46, bodyR = cx + 46;
        var y0 = 64, pxPerN = 26;
        var shownG = extPos / CM_PER_N;
        var pointerY = y0 + clamp(shownG, 0, 5.05) * pxPerN;
        var n = Math.round(s.mass * 10);

        txt(g, '弹簧测力计测重力', 14, 22, 14, C.ink, '700');
        txt(g, 'g 取 9.8 N/kg', w - 14, 22, 11, C.muted, '600', 'right');

        // 顶部横梁
        D.fillRR(g, cx - 68, 38, 136, 8, 4, '#E2E8F0');
        for (var i = 0; i < 9; i++) D.line(g, cx - 64 + i * 15, 38, cx - 58 + i * 15, 31, '#CBD5E1', 1.5);
        D.line(g, cx, 46, cx, 52, '#94A3B8', 2.5);

        // 测力计外壳
        D.fillRR(g, bodyL, 52, bodyR - bodyL, 158, 12, '#FFFFFF');
        D.strokeRR(g, bodyL, 52, bodyR - bodyL, 158, 12, '#94A3B8', 1.5);

        // 刻度
        D.fillRR(g, cx + 2, y0 - 6, 28, 5 * pxPerN + 12, 5, '#F1F5F9');
        for (var N = 0; N <= 5; N += 0.5) {
          var ty = y0 + N * pxPerN;
          var major = Math.abs(N - Math.round(N)) < 1e-6;
          D.line(g, cx + 4, ty, cx + (major ? 26 : 16), ty, '#475569', major ? 1.4 : 1);
          if (major) txt(g, String(Math.round(N)), cx + 29, ty + 3.5, 9, '#475569', '700');
        }

        // 弹簧
        var sy0 = 58, sy1 = pointerY - 6;
        g.save();
        g.strokeStyle = '#475569';
        g.lineWidth = 2;
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(springX, sy0);
        g.lineTo(springX, sy0 + 4);
        var coils = 9;
        for (var k = 0; k <= coils * 2; k++) {
          var yy = sy0 + 4 + (sy1 - sy0 - 4) * k / (coils * 2);
          var xx = springX + (k % 2 === 0 ? -8 : 8);
          g.lineTo(xx, yy);
        }
        g.lineTo(springX, sy1);
        g.stroke();
        g.restore();

        // 指针
        D.fillRR(g, springX - 12, pointerY - 3, 42, 6, 3, C.orange);
        g.beginPath();
        g.moveTo(cx + 8, pointerY - 5);
        g.lineTo(cx + 17, pointerY);
        g.lineTo(cx + 8, pointerY + 5);
        g.closePath();
        g.fillStyle = C.orange;
        g.fill();

        // 挂钩
        D.line(g, springX, pointerY + 3, springX, pointerY + 13, '#475569', 2);
        g.save();
        g.strokeStyle = '#475569';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(springX, pointerY + 15, 4, 0.2, Math.PI * 1.3);
        g.stroke();
        g.restore();

        // 钩码
        var stackTop = pointerY + 20;
        for (var j = 0; j < n; j++) {
          var wy = stackTop + j * 12;
          D.fillRR(g, springX - 16, wy, 32, 11, 3, j % 2 === 0 ? '#F59E0B' : '#FB923C');
          D.strokeRR(g, springX - 16, wy, 32, 11, 3, '#D97706', 1);
          D.line(g, springX - 10, wy + 3.5, springX + 10, wy + 3.5, 'rgba(255,255,255,0.45)', 1.2);
        }
        var stackBottom = stackTop + n * 12 - 1;
        txt(g, 'm = ' + f2(s.mass) + ' kg', springX - 16, stackBottom + 15, 11, C.ink, '700');
        D.arrow(g, springX + 27, stackBottom - 8, springX + 27, stackBottom + 6, C.red, 2.5);
        txt(g, 'G', springX + 31, stackBottom + 4, 10, C.red, '700');

        // 右侧公式卡
        var cardX = w * 0.60, cardW = w - cardX - 12;
        card(g, cardX, 52, cardW, 170, '#FFFFFF', '#E2E8F0');
        var fs = w >= 420 ? 12 : 11;
        txt(g, 'G = mg', cardX + 10, 74, fs + 1, C.ink, '700');
        txt(g, '= ' + f2(s.mass) + ' × 9.8', cardX + 10, 94, fs, C.slate, '600');
        txt(g, '= ' + f2(G) + ' N', cardX + 10, 118, fs + 2, C.orange, '700');
        D.line(g, cardX + 10, 130, cardX + cardW - 10, 130, '#E2E8F0', 1);
        txt(g, 'ΔL = ' + f2(G * CM_PER_N) + ' cm', cardX + 10, 150, fs, C.slate, '600');
        txt(g, 'G/m = 9.8 N/kg', cardX + 10, 170, fs - 1, C.slate, '600');
        txt(g, '质量变为 2 倍', cardX + 10, 192, fs - 1, C.blue, '600');
        txt(g, '重力也变为 2 倍', cardX + 10, 210, fs - 1, C.blue, '600');
      }
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 300,
          ariaLabel: '弹簧测力计挂不同质量钩码，观察弹簧伸长、指针示数和重力变化',
          draw: draw
        },
        controls: [
          { type: 'range', id: 'mass', label: '钩码质量', min: 0.1, max: 0.5, step: 0.1, value: 0.1, unit: ' kg' }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ mass: 0.1 }); api.refresh(); } }
        ],
        readouts: [
          { label: '钩码重力 G = mg', value: function (s, m) { return f2(m.G); }, unit: 'N' },
          { label: '弹簧伸长量 ΔL', value: function (s, m) { return f2(m.ext); }, unit: 'cm' },
          { label: '测力计示数 F', value: function (s, m) { return f2(m.G); }, unit: 'N' },
          { label: '重力与质量之比 G/m', value: function (s, m) { return '9.8'; }, unit: 'N/kg' }
        ],
        compute: function (s) {
          var G = s.mass * 9.8;
          return { G: G, ext: G * 0.75 };
        },
        tasks: [
          { id: 't1', label: '挂上 0.2 kg 钩码，观察弹簧伸长和示数', test: function (s) { return !!s.seen02; } },
          { id: 't2', label: '再挂 0.4 kg 钩码，比较两次的示数', test: function (s) { return !!s.seen04; } },
          { id: 't3', label: '挂上 0.5 kg 钩码，读出此时的重力', test: function (s) { return !!s.seen05; } }
        ],
        onState: function (api) {
          var s = api.state;
          syncRangeOutputs(api, { mass: ' kg' });
          if (Math.abs(s.mass - 0.2) < 0.001) s.seen02 = true;
          if (Math.abs(s.mass - 0.4) < 0.001) s.seen04 = true;
          if (Math.abs(s.mass - 0.5) < 0.001) s.seen05 = true;
        },
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '拖动“钩码质量”滑块，观察弹簧伸长、指针示数和重力读数怎样变化。',
        note: '在弹性限度内，弹簧的伸长量与拉力成正比；物体所受的重力与质量成正比，G = mg。质量变为 2 倍，重力也变为 2 倍，但 G/m 始终是 9.8 N/kg。'
      });
    }
  };

  /* ============================================================
     实验 8：阻力对物体运动的影响（第8章 运动和力）
     ============================================================ */
  EX['exp8'] = {
    init: function (container, ctx) {
      var SURF = {
        towel: { name: '毛巾', mu: 0.5, color: '#FDE68A', dark: '#B45309' },
        cloth: { name: '棉布', mu: 0.25, color: '#BFDBFE', dark: '#2563EB' },
        wood: { name: '木板', mu: 0.125, color: '#FED7AA', dark: '#9A3412' },
        ideal: { name: '绝对光滑', mu: 0, color: '#CFFAFE', dark: '#0891B2' }
      };
      var V0 = 2.0, GACC = 10, MASS = 0.5, TRACK = 1.8, T_RAMP = 0.5;
      var run = null;
      var results = {};
      var lastT = 0;

      function finishRun(api) {
        results[run.surface] = run.dist;
        api.state.speed = run.speed;
        api.state.dist = run.dist;
        api.state.status = run.status;
        api.state['done_' + run.surface] = true;
        api.refresh();
      }

      function draw(g, w, h, s, t, api) {
        g.fillStyle = C.bg;
        g.fillRect(0, 0, w, h);
        var dt = lastT ? Math.min(0.04, Math.max(0, t - lastT)) : 0;
        lastT = t;

        // 物理推进
        if (run && !run.finished) {
          run.t += dt;
          if (run.phase === 'ramp') {
            var ft = clamp(run.t / T_RAMP, 0, 1);
            run.speed = V0 * ft;
            run.posF = ft * ft;
            if (ft >= 1) { run.phase = 'ground'; run.t = 0; run.speed = V0; run.posF = 1; }
          } else {
            var mu = SURF[run.surface].mu;
            if (mu === 0) {
              run.speed = V0;
              run.dist = Math.min(TRACK, V0 * run.t);
              if (run.dist >= TRACK) {
                run.finished = true;
                run.status = '匀速前进';
                finishRun(api);
              }
            } else {
              var stopT = V0 / (mu * GACC);
              if (run.t >= stopT) {
                run.dist = V0 * V0 / (2 * mu * GACC);
                run.speed = 0;
                run.finished = true;
                run.status = '已停止';
                finishRun(api);
              } else {
                run.speed = V0 - mu * GACC * run.t;
                run.dist = V0 * run.t - 0.5 * mu * GACC * run.t * run.t;
              }
            }
          }
        }
        if (run) {
          s.speed = run.speed;
          s.dist = run.dist;
          s.status = run.status;
        }

        var surfKey = run ? run.surface : s.surface;
        var surf = SURF[surfKey];
        var rampTop = { x: 40, y: 74 };
        var rampBottom = { x: Math.max(120, w * 0.22), y: 172 };
        var groundY = rampBottom.y;
        var pxPerM = (w - 24 - rampBottom.x) / TRACK;

        txt(g, '阻力对物体运动的影响', 14, 22, 14, C.ink, '700');
        txt(g, '同一小车，从同一高度由静止滑下', 14, 40, 11, C.muted, '600');

        // 斜面
        g.beginPath();
        g.moveTo(rampTop.x, rampTop.y);
        g.lineTo(rampBottom.x, groundY);
        g.lineTo(rampTop.x, groundY);
        g.closePath();
        g.fillStyle = '#EEF4FF';
        g.fill();
        D.line(g, rampTop.x, rampTop.y, rampBottom.x, groundY, '#64748B', 6);
        txt(g, '同一高度', rampTop.x + 58, rampTop.y - 12, 10, C.muted, '600');

        // 水平面
        D.fillRR(g, rampBottom.x - 4, groundY, w - 16 - (rampBottom.x - 4), 10, 4, surf.color);
        D.line(g, rampBottom.x, groundY, w - 14, groundY, '#64748B', 2);
        g.save();
        g.strokeStyle = surf.dark;
        g.globalAlpha = surfKey === 'ideal' ? 0.28 : 0.45;
        g.lineWidth = 1.2;
        if (surfKey === 'towel') {
          for (var fx = rampBottom.x + 6; fx < w - 18; fx += 6) D.line(g, fx, groundY + 2, fx + 1.5, groundY + 8, surf.dark, 1.2);
        } else if (surfKey === 'cloth') {
          for (var fx2 = rampBottom.x + 6; fx2 < w - 18; fx2 += 9) D.line(g, fx2, groundY + 2, fx2 + 5, groundY + 8, surf.dark, 1.2);
        } else if (surfKey === 'wood') {
          for (var fx3 = rampBottom.x + 8; fx3 < w - 18; fx3 += 26) D.line(g, fx3, groundY + 4, fx3 + 16, groundY + 4, surf.dark, 1.2);
        } else {
          for (var fx4 = rampBottom.x + 12; fx4 < w - 30; fx4 += 34) D.line(g, fx4, groundY + 3, fx4 + 14, groundY + 3, '#FFFFFF', 2);
        }
        g.restore();

        // 距离刻度
        for (var k = 0; k <= 4; k++) {
          var dm = k * 0.4;
          var mx = rampBottom.x + dm * pxPerM;
          D.line(g, mx, groundY + 11, mx, groundY + 17, '#94A3B8', 1.2);
          txt(g, k === 4 ? '1.6 m' : (k === 0 ? '0' : f1(dm)), mx, groundY + 30, 9.5, C.muted, '600', 'center');
        }

        // 小车位置
        var carX, carY, carAngle = 0, travelPx = 0;
        var dx = rampBottom.x - rampTop.x, dy = groundY - rampTop.y;
        var rampLen = Math.sqrt(dx * dx + dy * dy);
        if (run && run.phase === 'ramp' && !run.finished) {
          var px = rampTop.x + dx * run.posF;
          var py = rampTop.y + dy * run.posF;
          carX = px + (dy / rampLen) * 12.5;
          carY = py - (dx / rampLen) * 12.5;
          carAngle = Math.atan2(dy, dx);
          travelPx = rampLen * run.posF;
        } else if (run && (run.phase === 'ground' || run.finished)) {
          carX = rampBottom.x + run.dist * pxPerM;
          carY = groundY - 12.5;
          carAngle = 0;
          travelPx = rampLen + run.dist * pxPerM;
        } else {
          carX = rampTop.x + (dy / rampLen) * 12.5;
          carY = rampTop.y - (dx / rampLen) * 12.5;
          carAngle = Math.atan2(dy, dx);
        }

        // 理想光滑时的运动提示
        if (run && run.finished && run.surface === 'ideal') {
          for (var st = 0; st < 3; st++) {
            var off = (t * 36 + st * 9) % 30;
            g.save();
            g.globalAlpha = 0.28 + 0.22 * Math.sin(t * 5 + st);
            D.line(g, carX - 24 - off, carY - 8 + st * 7, carX - 12 - off, carY - 8 + st * 7, C.cyan, 2);
            g.restore();
          }
        }

        // 小车
        g.save();
        g.translate(carX, carY);
        g.rotate(carAngle);
        D.fillRR(g, -18, -10, 36, 18, 5, C.blue);
        D.fillRR(g, -8, -16, 16, 8, 3, '#F59E0B');
        D.line(g, -18, 8, 18, 8, '#1D4ED8', 2);
        for (var wh = -1; wh <= 1; wh += 2) {
          D.circle(g, wh * 11, 8, 4.5, '#0F172A', '#FFFFFF', 1);
          var wa = travelPx / 4.5;
          D.line(g, wh * 11 - Math.cos(wa) * 2.6, 8 - Math.sin(wa) * 2.6, wh * 11 + Math.cos(wa) * 2.6, 8 + Math.sin(wa) * 2.6, '#FFFFFF', 1);
        }
        g.restore();

        // 速度箭头
        if (run && !run.finished && run.speed > 0.05) {
          var arrowY = carY - 30;
          D.arrow(g, carX - 6, arrowY, carX - 6 + run.speed * 14, arrowY, C.blue, 2.2);
          txt(g, 'v', carX - 6 + run.speed * 14 + 4, arrowY + 4, 10, C.blue, '700');
        }

        // 理想光滑提示
        if (s.done_ideal) {
          var pillW = 112;
          var pillX = w - 14 - pillW;
          D.fillRR(g, pillX, 50, pillW, 20, 10, '#ECFEFF');
          D.strokeRR(g, pillX, 50, pillW, 20, 10, '#A5F3FC', 1);
          txt(g, '推理：一直匀速运动', pillX + pillW / 2, 64, 10, '#0E7490', '700', 'center');
        }

        // 记录面板
        card(g, 12, 214, w - 24, 78, '#FFFFFF', '#E2E8F0');
        txt(g, '滑行距离记录', 22, 232, 11, C.ink, '700');
        var colL = 22, colR = w * 0.52 + 6;
        var row1 = 254, row2 = 276;
        var keys = ['towel', 'cloth', 'wood', 'ideal'];
        for (var q = 0; q < keys.length; q++) {
          var key = keys[q];
          var cx2 = q % 2 === 0 ? colL : colR;
          var cy2 = q < 2 ? row1 : row2;
          var val = results[key];
          var label = SURF[key].name + '  ';
          if (key === 'ideal') {
            label += val == null ? '—' : '一直匀速';
          } else {
            label += val == null ? '—' : f2(val) + ' m';
          }
          txt(g, label, cx2, cy2, 11, SURF[key].dark, '700');
        }
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 300,
          ariaLabel: '小车从同一高度滑下，在不同粗糙程度的水平面上滑行，比较滑行距离',
          draw: draw
        },
        controls: [
          { type: 'buttons', id: 'surface', label: '水平面材料', value: 'towel', options: [
            { label: '毛巾', value: 'towel' },
            { label: '棉布', value: 'cloth' },
            { label: '木板', value: 'wood' },
            { label: '绝对光滑（推理）', value: 'ideal' }
          ] }
        ],
        actions: [
          { id: 'release', label: '释放小车', primary: true, run: function (api) {
            if (run && !run.finished) return;
            var surf = api.state.surface;
            run = { surface: surf, t: 0, phase: 'ramp', dist: 0, speed: 0, posF: 0, finished: false, status: '斜面下滑' };
            api.state.speed = 0;
            api.state.dist = 0;
            api.state.status = '斜面下滑';
            api.refresh();
          } },
          { id: 'reset', label: '复位小车', run: function (api) {
            run = null;
            api.state.speed = 0;
            api.state.dist = 0;
            api.state.status = '待释放';
            api.refresh();
          } }
        ],
        initial: { speed: 0, dist: 0, status: '待释放' },
        readouts: [
          { label: '接触面', value: function (s, m) { return m.surfaceName; } },
          { label: '摩擦阻力 f', value: function (s, m) { return m.frictionText; } },
          { label: '滑行距离', value: function (s, m) { return m.distText; }, unit: 'm' },
          { label: '当前速度', value: function (s, m) { return m.speed; }, unit: 'm/s' }
        ],
        compute: function (s) {
          var surf = SURF[s.surface];
          var fric = surf.mu * MASS * GACC;
          var distText = (s.surface === 'ideal' && s.status === '匀速前进') ? '> ' + f1(TRACK) : f2(s.dist || 0);
          return {
            surfaceName: surf.name,
            frictionText: surf.mu === 0 ? '0 N（理想）' : f2(fric) + ' N',
            distText: distText,
            speed: f2(s.speed || 0),
            status: s.status || '待释放'
          };
        },
        tasks: [
          { id: 't1', label: '让小车在毛巾表面滑下，观察滑行距离', test: function (s) { return !!s.done_towel; } },
          { id: 't2', label: '换用棉布和木板表面，比较三次滑行距离', test: function (s) { return !!(s.done_towel && s.done_cloth && s.done_wood); } },
          { id: 't3', label: '切换到绝对光滑表面，看小车怎样运动', test: function (s) { return !!s.done_ideal; } }
        ],
        onState: function (api) {
          var s = api.state;
          if (run && s.surface !== run.surface) {
            run = null;
            s.speed = 0;
            s.dist = 0;
            s.status = '待释放';
          }
        },
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '先选接触面，再点“释放小车”；比较毛巾、棉布、木板上的滑行距离，再试试“绝对光滑”。',
        note: '同一小车从同一高度由静止滑下，到达水平面时速度相同。表面越光滑，阻力越小，小车滑得越远。推理：如果水平面绝对光滑，小车将永远做匀速直线运动——力不是维持运动的原因。'
      });
    }
  };

  /* ============================================================
     实验 9：压强实验室（第9章 压强）
     ============================================================ */
  EX['exp9'] = {
    init: function (container, ctx) {
      var LIQ = {
        water: { name: '水', rho: 1000, color: '#7DD3FC', deep: '#38BDF8', text: '#0369A1' },
        salt: { name: '盐水', rho: 1100, color: '#5EEAD4', deep: '#14B8A6', text: '#0F766E' },
        alcohol: { name: '酒精', rho: 800, color: '#FDE68A', deep: '#F59E0B', text: '#B45309' }
      };
      var depthNow = 3;
      var hNow = 0.3;
      var lastT = 0;

      function drawSolid(g, w, h, s, t, depth) {
        var p = s.F / (s.S / 10000);
        txt(g, '压强实验室 · 固体压强', 14, 22, 14, C.ink, '700');
        txt(g, 'p = F / S', w - 14, 22, 12, C.blue, '700', 'right');
        var cx = w / 2;
        var spongeW = Math.min(300, w - 56);
        var sx = cx - spongeW / 2;
        var topY = 146, bottomY = 220;
        D.line(g, 16, 232, w - 16, 232, '#CBD5E1', 3);
        D.fillRR(g, sx, topY, spongeW, bottomY - topY, 14, '#FEF3C7');
        D.strokeRR(g, sx, topY, spongeW, bottomY - topY, 14, '#F59E0B', 1.5);
        for (var i = 0; i < 24; i++) {
          var px = sx + 12 + ((i * 37) % Math.max(1, spongeW - 24));
          var py = topY + 16 + ((i * 53) % 54);
          D.circle(g, px, py, 1.4 + (i % 3) * 0.6, 'rgba(217,119,6,0.28)');
        }
        var blockW = 40 + 150 * Math.sqrt(s.S / 200);
        var blockH = 44;
        var bx = cx - blockW / 2;
        var blockBottom = topY + depth;
        var blockTop = blockBottom - blockH;
        g.save();
        g.globalAlpha = 0.6;
        D.fillRR(g, bx, topY, blockW, Math.max(2, depth), 6, '#F59E0B');
        g.restore();
        D.fillRR(g, bx, blockTop, blockW, blockH, 8, '#D97706');
        D.strokeRR(g, bx, blockTop, blockW, blockH, 8, '#B45309', 1.5);
        D.fillRR(g, bx + 6, blockTop + 5, blockW - 12, 8, 4, 'rgba(255,255,255,0.22)');
        var innerFs = Math.min(12, blockW / 10);
        txt(g, 'S = ' + s.S + ' cm²', cx, blockTop + 26, innerFs, '#FFFFFF', '700', 'center');
        var ay1 = blockTop - 42, ay2 = blockTop - 8;
        D.arrow(g, cx, ay1, cx, ay2, C.red, 3);
        txt(g, '压力 F = ' + s.F + ' N', cx, ay1 - 8, 12, C.red, '700', 'center');
        txt(g, '海绵', sx + 10, bottomY - 10, 10, '#92400E', '600');
        var fs = w >= 420 ? 11.5 : 10.5;
        var sM2 = s.S / 10000;
        txt(g, 'S = ' + s.S + ' cm² = ' + sM2 + ' m²', 14, 254, fs, C.slate, '600');
        txt(g, 'p = F / S = ' + s.F + ' N ÷ ' + sM2 + ' m² = ' + Math.round(p) + ' Pa', 14, 278, fs, C.blue, '700');
      }

      function drawLiquid(g, w, h, s, t, liq, hh) {
        txt(g, '压强实验室 · 液体压强', 14, 22, 14, C.ink, '700');
        txt(g, 'p = ρgh', w - 14, 22, 12, C.blue, '700', 'right');
        txt(g, liq.name + '：ρ = ' + liq.rho + ' kg/m³', 14, 42, 11, liq.text, '600');
        var tankX = w * 0.07, tankW = Math.min(w * 0.42, 200);
        var tankTop = 92, tankBottom = 248;
        var surfaceY = tankTop + 12;
        var tankR = tankX + tankW;
        var probeX = tankX + tankW * 0.34;
        var probeY = surfaceY + (hh / 0.6) * (tankBottom - 12 - surfaceY);
        D.fillRR(g, tankX, tankTop, tankW, tankBottom - tankTop, 10, '#F8FAFC');
        g.save();
        g.beginPath();
        g.moveTo(tankX + 4, surfaceY);
        for (var x = 0; x <= tankW - 8; x += 4) {
          g.lineTo(tankX + 4 + x, surfaceY + Math.sin(x / 18 + t * 2.2) * 1.7);
        }
        g.lineTo(tankR - 4, tankBottom - 4);
        g.lineTo(tankX + 4, tankBottom - 4);
        g.closePath();
        g.fillStyle = liq.color;
        g.globalAlpha = 0.78;
        g.fill();
        g.restore();
        D.strokeRR(g, tankX, tankTop, tankW, tankBottom - tankTop, 10, '#94A3B8', 2);
        for (var b = 0; b < 5; b++) {
          var bx = probeX + 14 + (b % 2) * 9 + Math.sin(t * 1.3 + b) * 3;
          var by = tankBottom - 12 - ((t * 22 + b * 27) % 66);
          if (by > probeY + 9) D.circle(g, bx, by, 1.5 + (b % 2), 'rgba(255,255,255,0.55)');
        }
        D.line(g, probeX, tankTop - 8, probeX, probeY - 6, '#475569', 2);
        D.circle(g, probeX, probeY, 7, C.red, '#FFFFFF', 2);
        txt(g, 'h = ' + f2(hh) + ' m', probeX + 12, probeY - 2, 11, '#0F172A', '700');

        var x1 = w * 0.62, x2 = w * 0.80;
        var topY = 100, botY = 262;
        var baseLevel = 210;
        var pNow = liq.rho * 10 * hh;
        var delta = pNow * 0.014;
        var leftLevel = baseLevel + delta / 2;
        var rightLevel = baseLevel - delta / 2;
        D.fillRR(g, x1 - 8, topY, 16, botY - topY + 6, 6, '#F1F5F9');
        D.fillRR(g, x2 - 8, topY, 16, botY - topY + 6, 6, '#F1F5F9');
        D.fillRR(g, x1 - 8, botY - 6, x2 - x1 + 16, 16, 6, '#F1F5F9');
        g.save();
        g.globalAlpha = 0.85;
        D.fillRR(g, x1 - 5, leftLevel, 10, botY - leftLevel + 2, 3, liq.deep);
        D.fillRR(g, x2 - 5, rightLevel, 10, botY - rightLevel + 2, 3, liq.deep);
        D.fillRR(g, x1 - 5, botY - 2, x2 - x1 + 10, 8, 3, liq.deep);
        g.restore();
        D.strokeRR(g, x1 - 8, topY, 16, botY - topY + 6, 6, '#94A3B8', 1.5);
        D.strokeRR(g, x2 - 8, topY, 16, botY - topY + 6, 6, '#94A3B8', 1.5);
        D.strokeRR(g, x1 - 8, botY - 6, x2 - x1 + 16, 16, 6, '#94A3B8', 1.5);
        txt(g, '压强计', (x1 + x2) / 2, 92, 11, C.muted, '600', 'center');
        if (delta > 5) {
          var ax = x2 + 14;
          D.line(g, x2 + 9, leftLevel, ax + 4, leftLevel, '#94A3B8', 1);
          D.line(g, x2 + 9, rightLevel, ax + 4, rightLevel, '#94A3B8', 1);
          D.arrow(g, ax, leftLevel - 2, ax, rightLevel + 2, C.orange, 1.6);
          D.arrow(g, ax, rightLevel + 2, ax, leftLevel - 2, C.orange, 1.6);
          txt(g, 'Δh', ax + 5, (leftLevel + rightLevel) / 2 + 4, 10, C.orange, '700');
        }
        var fs = w >= 420 ? 11.5 : 10.5;
        txt(g, 'p = ρgh = ' + liq.rho + ' × 10 × ' + f2(s.h) + ' = ' + Math.round(liq.rho * 10 * s.h) + ' Pa', 14, 294, fs, C.blue, '700');
      }

      function draw(g, w, h, s, t, api) {
        g.fillStyle = C.bg;
        g.fillRect(0, 0, w, h);
        var dt = lastT ? Math.min(0.04, Math.max(0, t - lastT)) : 0;
        lastT = t;
        if (s.mode === 'solid') {
          var p = s.F / (s.S / 10000);
          var targetD = clamp(p / 20000 * 30, 2, 30);
          depthNow += (targetD - depthNow) * Math.min(1, dt * 7);
          drawSolid(g, w, h, s, t, depthNow);
        } else {
          var liq = LIQ[s.liquid];
          hNow += (s.h - hNow) * Math.min(1, dt * 6);
          drawLiquid(g, w, h, s, t, liq, hNow);
        }
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 300,
          ariaLabel: '改变压力和受力面积观察海绵凹陷，或改变探头深度和液体种类观察液体压强',
          draw: draw
        },
        controls: [
          { type: 'buttons', id: 'mode', label: '实验内容', value: 'solid', options: [
            { label: '固体压强', value: 'solid' },
            { label: '液体压强', value: 'liquid' }
          ] },
          { type: 'range', id: 'F', label: '压力 F', min: 5, max: 40, step: 5, value: 20, unit: ' N' },
          { type: 'range', id: 'S', label: '受力面积 S', min: 20, max: 200, step: 20, value: 100, unit: ' cm²' },
          { type: 'range', id: 'h', label: '探头深度 h', min: 0.1, max: 0.6, step: 0.05, value: 0.3, unit: ' m' },
          { type: 'buttons', id: 'liquid', label: '液体种类', value: 'water', options: [
            { label: '水', value: 'water' },
            { label: '盐水', value: 'salt' },
            { label: '酒精', value: 'alcohol' }
          ] }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) {
            api.setMany({ mode: 'solid', F: 20, S: 100, h: 0.3, liquid: 'water' });
            api.refresh();
          } }
        ],
        readouts: [
          { label: '压强 p', value: function (s, m) { return Math.round(m.p); }, unit: 'Pa' },
          { label: '压力 F', value: function (s, m) { return m.mode === 'solid' ? s.F : null; }, unit: 'N' },
          { label: '受力面积 S', value: function (s, m) { return m.mode === 'solid' ? s.S : null; }, unit: 'cm²' },
          { label: '深度 h', value: function (s, m) { return m.mode === 'liquid' ? f2(s.h) : null; }, unit: 'm' },
          { label: '液体密度 ρ', value: function (s, m) { return m.mode === 'liquid' ? LIQ[s.liquid].rho : null; }, unit: 'kg/m³' }
        ],
        compute: function (s) {
          if (s.mode === 'solid') return { mode: 'solid', p: s.F / (s.S / 10000) };
          var liq = LIQ[s.liquid];
          return { mode: 'liquid', p: liq.rho * 10 * s.h };
        },
        tasks: [
          { id: 't1', label: '压力保持 20 N，把受力面积从 200 cm² 调到 20 cm²，比较海绵凹陷', test: function (s) { return !!(s.seenAreaLarge && s.seenAreaSmall); } },
          { id: 't2', label: '受力面积保持 100 cm²，把压力从 10 N 调到 30 N，观察压强变化', test: function (s) { return !!(s.seenForceLow && s.seenForceHigh); } },
          { id: 't3', label: '切换到液体压强，把探头从 0.1 m 移到 0.5 m 深处', test: function (s) { return !!(s.seenShallow && s.seenDeep); } },
          { id: 't4', label: '同一深度下，比较水和盐水的压强', test: function (s) { return !!s.seenCompare; } }
        ],
        onState: function (api) {
          var s = api.state;
          syncRangeOutputs(api, { F: ' N', S: ' cm²', h: ' m' });
          var solid = s.mode === 'solid';
          ['F', 'S'].forEach(function (id) {
            var el = api.element("[data-control='" + id + "']");
            if (el) el.style.display = solid ? '' : 'none';
          });
          ['h', 'liquid'].forEach(function (id) {
            var el = api.element("[data-control='" + id + "']");
            if (el) el.style.display = solid ? 'none' : '';
          });
          if (solid) {
            if (s.F === 20 && s.S === 200) s.seenAreaLarge = true;
            if (s.F === 20 && s.S === 20) s.seenAreaSmall = true;
            if (s.S === 100 && s.F === 10) s.seenForceLow = true;
            if (s.S === 100 && s.F === 30) s.seenForceHigh = true;
          } else {
            if (Math.abs(s.h - 0.1) < 0.001) s.seenShallow = true;
            if (Math.abs(s.h - 0.5) < 0.001) s.seenDeep = true;
            if (s.liquid === 'water') s.waterDepth = s.h;
            if (s.liquid === 'salt' && typeof s.waterDepth === 'number' && Math.abs(s.h - s.waterDepth) < 0.001) s.seenCompare = true;
          }
        },
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '固体压强：拖动压力和受力面积，看海绵凹陷；液体压强：拖动深度、切换液体，看压强计液面差。',
        note: '压强 p = F/S；液体压强 p = ρgh。压力一定时，受力面积越小，压强越大；同种液体，深度越大，压强越大；同一深度，液体密度越大，压强越大。'
      });
    }
  };

  /* ============================================================
     实验 10：浮力与阿基米德原理（第10章 浮力）
     ============================================================ */
  EX['exp10'] = {
    init: function (container, ctx) {
      var OBJ = {
        alu: { name: '铝块', rho: 2700, V: 100, color: '#CBD5E1', dark: '#64748B', ink: '#0F172A' },
        iron: { name: '铁块', rho: 7800, V: 100, color: '#94A3B8', dark: '#334155', ink: '#FFFFFF' }
      };
      var LIQ = {
        water: { name: '水', rho: 1000, color: '#7DD3FC', deep: '#38BDF8', ink: '#0369A1' },
        salt: { name: '盐水', rho: 1100, color: '#5EEAD4', deep: '#14B8A6', ink: '#0F766E' },
        alcohol: { name: '酒精', rho: 800, color: '#FDE68A', deep: '#F59E0B', ink: '#B45309' }
      };
      var immerse = { active: false, acc: 0, auto: false };
      var lastT = 0;

      function calc(s) {
        var o = OBJ[s.obj], l = LIQ[s.liquid];
        var G = o.rho * (o.V / 1e6) * 10;
        var Vsub = o.V * s.frac / 100;
        var Fb = l.rho * 10 * (Vsub / 1e6);
        return { o: o, l: l, G: G, Vsub: Vsub, Fb: Fb, Fs: G - Fb, Gp: Fb };
      }

      function draw(g, w, h, s, t, api) {
        g.fillStyle = C.bg;
        g.fillRect(0, 0, w, h);
        var dt = lastT ? Math.min(0.04, Math.max(0, t - lastT)) : 0;
        lastT = t;

        if (immerse.active) {
          immerse.acc += dt;
          if (immerse.acc >= 0.16) {
            immerse.acc = 0;
            var next = Math.min(100, Math.round((s.frac + 10) / 10) * 10);
            if (next === s.frac && next < 100) next = Math.min(100, next + 10);
            immerse.auto = true;
            api.setMany({ frac: next });
            api.refresh();
            immerse.auto = false;
            if (next >= 100) immerse.active = false;
          }
        }

        var c = calc(s);
        var o = c.o, l = c.l;
        var objX = w * 0.36;
        var cupW = Math.min(190, w * 0.44);
        var cupX1 = objX - cupW * 0.42;
        var cupX2 = cupX1 + cupW;
        var cupTop = 184, cupBottom = 270, surfaceY = 194;
        var bucketX = cupX2 + 20, bucketW = 56, bucketTop = 232, bucketBottom = 274;
        var objW = 38, objH = 38;
        var objTop = 152 + objH * (s.frac / 100);

        txt(g, '浮力与阿基米德原理', 14, 22, 14, C.ink, '700');
        txt(g, 'F浮 = G − F示', w - 14, 22, 11, C.blue, '700', 'right');

        // 弹簧测力计
        D.fillRR(g, objX - 30, 34, 60, 10, 4, '#CBD5E1');
        D.fillRR(g, objX - 38, 40, 76, 88, 10, '#FFFFFF');
        D.strokeRR(g, objX - 38, 40, 76, 88, 10, '#94A3B8', 1.5);
        D.fillRR(g, objX + 2, 44, 26, 84, 4, '#F1F5F9');
        for (var N = 0; N <= 8; N++) {
          var ty = 48 + N * 9.5;
          var major = N % 2 === 0;
          D.line(g, objX + 6, ty, objX + (major ? 24 : 16), ty, '#475569', major ? 1.4 : 1);
          if (major) txt(g, String(N), objX + 27, ty + 3, 9, '#475569', '700');
        }
        var pointerY = 48 + c.Fs * 9.5;
        D.line(g, objX - 28, pointerY, objX + 8, pointerY, C.red, 2);
        g.beginPath();
        g.moveTo(objX + 8, pointerY - 5);
        g.lineTo(objX + 16, pointerY);
        g.lineTo(objX + 8, pointerY + 5);
        g.closePath();
        g.fillStyle = C.red;
        g.fill();
        txt(g, '弹簧测力计', objX + 42, 38, 10, C.muted, '600');
        D.line(g, objX, 128, objX, 140, '#475569', 2);
        D.line(g, objX, 140, objX, objTop, '#64748B', 1.5, [3, 3]);

        // 溢水杯
        D.fillRR(g, cupX1, cupTop, cupW, cupBottom - cupTop, 10, '#F8FAFC');
        g.save();
        g.beginPath();
        g.moveTo(cupX1 + 4, surfaceY);
        for (var x = 0; x <= cupW - 8; x += 4) g.lineTo(cupX1 + 4 + x, surfaceY + Math.sin(x / 16 + t * 2.1) * 1.5);
        g.lineTo(cupX2 - 4, cupBottom - 4);
        g.lineTo(cupX1 + 4, cupBottom - 4);
        g.closePath();
        g.fillStyle = l.color;
        g.globalAlpha = 0.78;
        g.fill();
        g.restore();
        D.strokeRR(g, cupX1, cupTop, cupW, cupBottom - cupTop, 10, '#94A3B8', 2);
        txt(g, '溢水杯', cupX1 - 4, cupTop + 16, 10, C.muted, '600', 'right');

        // 物体
        D.fillRR(g, objX - objW / 2, objTop, objW, objH, 7, o.color);
        D.strokeRR(g, objX - objW / 2, objTop, objW, objH, 7, o.dark, 1.5);
        D.fillRR(g, objX - objW / 2 + 5, objTop + 5, objW - 10, 6, 3, 'rgba(255,255,255,0.35)');
        txt(g, o.name, objX, objTop + 24, 11, o.ink, '700', 'center');

        // 力的箭头
        var gx = objX - 30;
        D.arrow(g, gx, objTop + 8, gx, objTop + 30, C.red, 2);
        txt(g, 'G', gx - 5, objTop + 26, 10, C.red, '700', 'right');
        if (s.frac > 0) {
          var len = 4 + c.Fb * 16;
          var fx = objX + 30;
          D.arrow(g, fx, objTop + 32, fx, objTop + 32 - len, C.blue, 2);
          txt(g, 'F浮', fx + 5, objTop + 32 - len + 2, 10, C.blue, '700');
        }

        // 溢水口与水流
        D.line(g, cupX2 - 4, 202, cupX2 + 14, 208, '#CBD5E1', 7);
        D.line(g, cupX2 - 4, 202, cupX2 + 14, 208, '#F8FAFC', 3);
        var sx0 = cupX2 + 14, sy0 = 208;
        var sx1 = bucketX + bucketW / 2, sy1 = bucketTop + 4;
        if (s.frac > 0) {
          D.line(g, sx0, sy0, sx1, sy1, l.deep, 2.2);
          for (var d = 0; d < 3; d++) {
            var f = ((t * 1.6 + d / 3) % 1);
            D.circle(g, sx0 + (sx1 - sx0) * f, sy0 + (sy1 - sy0) * f, 2, l.deep);
          }
        }

        // 小桶
        D.fillRR(g, bucketX, bucketTop, bucketW, bucketBottom - bucketTop, 6, '#FFFFFF');
        D.strokeRR(g, bucketX, bucketTop, bucketW, bucketBottom - bucketTop, 6, '#94A3B8', 1.8);
        var wh = 3 + (c.Vsub / 100) * 30;
        g.save();
        g.globalAlpha = 0.82;
        D.fillRR(g, bucketX + 4, bucketBottom - 5 - wh, bucketW - 8, wh, 3, l.color);
        g.restore();
        txt(g, '小桶', bucketX + bucketW + 6, bucketTop + 24, 10, C.muted, '600');

        // 底部公式
        var fs = w >= 420 ? 11.5 : 10.5;
        txt(g, 'F浮 = G − F示 = ' + f2(c.G) + ' − ' + f2(c.Fs) + ' = ' + f2(c.Fb) + ' N', 14, 292, fs, C.blue, '700');
        txt(g, 'G排 = ρ液 g V排 = ' + f2(c.Gp) + ' N，所以 F浮 = G排', 14, 310, fs, C.green, '700');

        // 右侧数据卡
        var cardX = bucketX + bucketW + 36;
        var cardW = w - cardX - 14;
        if (cardW >= 130) {
          card(g, cardX, 70, cardW, 172, '#FFFFFF', '#E2E8F0');
          txt(g, '本次数据', cardX + 10, 90, 11.5, C.ink, '700');
          var lx = cardX + 10;
          txt(g, '物重 G = ' + f2(c.G) + ' N', lx, 114, 11, C.slate, '600');
          txt(g, '示数 F示 = ' + f2(c.Fs) + ' N', lx, 136, 11, C.slate, '600');
          txt(g, '浮力 F浮 = ' + f2(c.Fb) + ' N', lx, 158, 11, C.blue, '700');
          txt(g, '排开液体重 G排 = ' + f2(c.Gp) + ' N', lx, 180, 11, C.orange, '700');
          D.fillRR(g, cardX + 10, 196, cardW - 20, 28, 8, '#DCFCE7');
          txt(g, 'F浮 = G排', cardX + cardW / 2, 215, 12, C.green, '700', 'center');
        }
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 320,
          ariaLabel: '弹簧测力计挂着铝块或铁块浸入溢水杯，比较浮力和排开液体的重力',
          draw: draw
        },
        controls: [
          { type: 'buttons', id: 'obj', label: '物体', value: 'alu', options: [
            { label: '铝块 100 cm³', value: 'alu' },
            { label: '铁块 100 cm³', value: 'iron' }
          ] },
          { type: 'buttons', id: 'liquid', label: '液体', value: 'water', options: [
            { label: '水', value: 'water' },
            { label: '盐水', value: 'salt' },
            { label: '酒精', value: 'alcohol' }
          ] },
          { type: 'range', id: 'frac', label: '浸入体积', min: 0, max: 100, step: 10, value: 0, unit: '%' }
        ],
        actions: [
          { id: 'immerse', label: '慢慢浸入', primary: true, run: function (api) {
            if (immerse.active) return;
            if (api.state.frac >= 100) { api.setMany({ frac: 0 }); api.refresh(); }
            immerse.active = true;
            immerse.acc = 0;
          } },
          { id: 'reset', label: '恢复初始', run: function (api) {
            immerse.active = false;
            api.setMany({ obj: 'alu', liquid: 'water', frac: 0 });
            api.refresh();
          } }
        ],
        readouts: [
          { label: '物重 G', value: function (s, m) { return f2(m.G); }, unit: 'N' },
          { label: '测力计示数 F示', value: function (s, m) { return f2(m.Fs); }, unit: 'N' },
          { label: '浮力 F浮 = G − F示', value: function (s, m) { return f2(m.Fb); }, unit: 'N' },
          { label: '排开液体重 G排', value: function (s, m) { return f2(m.Gp); }, unit: 'N' },
          { label: '排开液体体积 V排', value: function (s, m) { return Math.round(m.Vsub); }, unit: 'cm³' }
        ],
        compute: function (s) {
          var o = OBJ[s.obj], l = LIQ[s.liquid];
          var G = o.rho * (o.V / 1e6) * 10;
          var Vsub = o.V * s.frac / 100;
          var Fb = l.rho * 10 * (Vsub / 1e6);
          return { G: G, Vsub: Vsub, Fb: Fb, Fs: G - Fb, Gp: Fb };
        },
        tasks: [
          { id: 't1', label: '让铝块部分浸入水中，观察测力计示数变小', test: function (s) { return !!s.partialAlu; } },
          { id: 't2', label: '让铝块完全浸没水中，比较浮力与排开水的重力', test: function (s) { return !!s.fullAluWater; } },
          { id: 't3', label: '换用铁块完全浸没水中，观察浮力是否相同', test: function (s) { return !!s.fullIronWater; } },
          { id: 't4', label: '换用盐水，让物体完全浸没，观察浮力变大', test: function (s) { return !!s.fullSalt; } }
        ],
        onState: function (api) {
          var s = api.state;
          syncRangeOutputs(api, { frac: '%' });
          if (immerse.active && !immerse.auto) immerse.active = false;
          if (s.obj === 'alu' && s.liquid === 'water' && s.frac > 0 && s.frac < 100) s.partialAlu = true;
          if (s.obj === 'alu' && s.liquid === 'water' && s.frac >= 100) s.fullAluWater = true;
          if (s.obj === 'iron' && s.liquid === 'water' && s.frac >= 100) s.fullIronWater = true;
          if (s.liquid === 'salt' && s.frac >= 100) s.fullSalt = true;
        },
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '拖动“浸入体积”滑块，或点“慢慢浸入”；比较弹簧测力计示数、浮力和小桶中排开液体的重力。',
        note: 'F浮 = G − F示；阿基米德原理：F浮 = G排 = ρ液 g V排。铝块和铁块体积都是 100 cm³，完全浸没时排开液体的体积相同。'
      });
    }
  };

  /* ============================================================
     实验 11：动能大小的影响因素（第11章 功和机械能）
     ============================================================ */
  EX['exp11'] = {
    init: function (container, ctx) {
      var GACC = 10, F_FRIC = 2, T_RAMP = 0.5, T_PUSH = 0.9;
      var run = null;
      var lastT = 0;

      function finishRun(api) {
        var key = 'done_' + Math.round(run.m * 10) + '_' + Math.round(run.h * 100);
        api.state[key] = true;
        api.state.curD = run.d;
        api.refresh();
      }

      function draw(g, w, h, s, t, api) {
        g.fillStyle = C.bg;
        g.fillRect(0, 0, w, h);
        var dt = lastT ? Math.min(0.04, Math.max(0, t - lastT)) : 0;
        lastT = t;

        var groundY = 204;
        var rampTopX = w * 0.06;
        var rampBottomX = Math.max(w * 0.18, 54);
        var hView = (run && !run.finished) ? run.h : s.height;
        var rampTopY = groundY - (76 + (hView / 0.4) * 54);
        var blockW = 38, blockH = 28;
        var blockStartX = rampBottomX + 58;
        var pxPerM = Math.max(60, (w - 18 - blockStartX - blockW - 4) / 1.0);

        if (run && !run.finished) {
          run.t += dt;
          if (run.phase === 'ramp') {
            var ft = clamp(run.t / T_RAMP, 0, 1);
            run.rampF = ft * ft;
            if (ft >= 1) { run.phase = 'ground'; run.t = 0; run.x = 8 + run.m * 8; }
          } else if (run.phase === 'ground') {
            run.x += run.v * pxPerM * dt;
            var target = blockStartX - rampBottomX - (8 + run.m * 8);
            if (run.x >= target) { run.x = target; run.phase = 'push'; run.t = 0; run.disp = 0; }
          } else if (run.phase === 'push') {
            var x = clamp(run.t / T_PUSH, 0, 1);
            run.disp = run.d * (2 * x - x * x);
            s.curD = run.disp;
            if (x >= 1) {
              run.disp = run.d;
              run.finished = true;
              s.curD = run.d;
              finishRun(api);
            }
          }
        }

        var r = 8 + (run ? run.m : s.mass) * 8;
        var dx = rampBottomX - rampTopX, dy = groundY - rampTopY;
        var rampLen = Math.sqrt(dx * dx + dy * dy);
        var nx = dy / rampLen, ny = -dx / rampLen;
        var ballX, ballY;
        if (run && !run.finished && run.phase === 'ramp') {
          var px = rampTopX + dx * run.rampF;
          var py = rampTopY + dy * run.rampF;
          ballX = px + nx * (r + 1);
          ballY = py + ny * (r + 1);
        } else if (run && !run.finished && run.phase === 'ground') {
          ballX = rampBottomX + run.x;
          ballY = groundY - r;
        } else if (run && (run.phase === 'push' || run.finished)) {
          ballX = blockStartX - r + run.disp * pxPerM;
          ballY = groundY - r;
        } else {
          ballX = rampTopX + nx * (r + 1);
          ballY = rampTopY + ny * (r + 1);
        }

        txt(g, '动能大小的影响因素', 14, 22, 14, C.ink, '700');
        txt(g, '小球从斜面滚下撞击木块，木块被推得越远，说明动能越大。', 14, 38, 11, C.muted, '600');

        // 斜面
        g.beginPath();
        g.moveTo(rampTopX, rampTopY);
        g.lineTo(rampBottomX, groundY);
        g.lineTo(rampTopX, groundY);
        g.closePath();
        g.fillStyle = '#EEF4FF';
        g.fill();
        D.line(g, rampTopX, rampTopY, rampBottomX, groundY, '#64748B', 5);
        txt(g, 'h = ' + f1(hView) + ' m', rampTopX + 24, rampTopY - 22, 11, C.muted, '600');

        // 地面
        D.fillRR(g, rampBottomX - 4, groundY, w - 12 - (rampBottomX - 4), 8, 4, '#E2E8F0');
        D.line(g, rampBottomX, groundY, w - 12, groundY, '#64748B', 2);

        // 公式卡
        var cardX = w * 0.55, cardW = w - cardX - 12;
        card(g, cardX, 48, cardW, 42, '#EFF6FF', '#BFDBFE');
        var fsCard = w >= 420 ? 12 : 11;
        txt(g, 'E_k = ½mv² = mgh', cardX + 9, 65, fsCard, C.blue, '700');
        txt(g, '木块受到的阻力 f = 2 N', cardX + 9, 81, w >= 420 ? 10.5 : 9.5, C.slate, '600');

        // 距离刻度
        for (var k = 0; k <= 5; k++) {
          var dm = k * 0.2;
          var mx = blockStartX + dm * pxPerM;
          D.line(g, mx, groundY + 3, mx, groundY + 9, '#94A3B8', 1.2);
          txt(g, k === 5 ? '1.0 m' : f1(dm), mx, groundY + 21, 9.5, C.muted, '600', 'center');
        }

        // 木块
        var disp = run ? run.disp : 0;
        var blockLeft = blockStartX + disp * pxPerM;
        D.fillRR(g, blockLeft, groundY - blockH, blockW, blockH, 5, '#B45309');
        D.strokeRR(g, blockLeft, groundY - blockH, blockW, blockH, 5, '#92400E', 1.5);
        D.line(g, blockLeft + 6, groundY - blockH + 8, blockLeft + blockW - 6, groundY - blockH + 8, 'rgba(255,255,255,0.25)', 1.2);
        D.line(g, blockLeft + 6, groundY - blockH + 16, blockLeft + blockW - 6, groundY - blockH + 16, 'rgba(255,255,255,0.25)', 1.2);
        txt(g, '木块', blockLeft + blockW / 2, groundY - 9, 11, '#FFFFFF', '700', 'center');

        // 运动线
        if (run && run.phase === 'push' && !run.finished) {
          for (var ml = 0; ml < 2; ml++) {
            g.save();
            g.globalAlpha = 0.35 + 0.2 * ml;
            D.line(g, ballX - r - 8 - ml * 7, ballY - 3 + ml * 6, ballX - r - 20 - ml * 7, ballY - 3 + ml * 6, C.blue, 1.8);
            g.restore();
          }
        }

        // 小球
        D.circle(g, ballX, ballY, r, C.blue, '#1D4ED8', 1.5);
        D.circle(g, ballX - r * 0.3, ballY - r * 0.35, r * 0.28, 'rgba(255,255,255,0.6)');

        // 位移标注
        var dimY = groundY + 38;
        D.line(g, blockStartX, groundY + 8, blockStartX, dimY + 5, '#CBD5E1', 1, [3, 3]);
        if (disp > 0.001) {
          D.arrow(g, blockStartX, dimY, blockStartX + disp * pxPerM, dimY, C.blue, 2);
          D.arrow(g, blockStartX + disp * pxPerM, dimY, blockStartX, dimY, C.blue, 2);
          txt(g, 'd = ' + f2(disp) + ' m', blockStartX + disp * pxPerM / 2, dimY + 14, 11, C.blue, '700', 'center');
        } else {
          txt(g, '木块移动距离', blockStartX, dimY + 14, 10, C.muted, '600');
        }
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 300,
          ariaLabel: '小球从不同高度滚下撞击木块，观察木块被推动的距离',
          draw: draw
        },
        controls: [
          { type: 'range', id: 'mass', label: '小球质量', min: 0.1, max: 0.5, step: 0.1, value: 0.2, unit: ' kg' },
          { type: 'range', id: 'height', label: '下滑高度', min: 0.1, max: 0.4, step: 0.1, value: 0.2, unit: ' m' }
        ],
        actions: [
          { id: 'release', label: '释放小球', primary: true, run: function (api) {
            if (run && !run.finished) return;
            var m = api.state.mass, hh = api.state.height;
            run = { m: m, h: hh, v: Math.sqrt(2 * GACC * hh), d: m * GACC * hh / F_FRIC, t: 0, phase: 'ramp', rampF: 0, x: 0, disp: 0, finished: false };
            api.setMany({ curD: 0 });
            api.refresh();
          } },
          { id: 'reset', label: '复位小球', run: function (api) {
            run = null;
            api.setMany({ curD: null });
            api.refresh();
          } }
        ],
        initial: { curD: null },
        readouts: [
          { label: '小球质量 m', value: function (s) { return f1(s.mass); }, unit: 'kg' },
          { label: '下滑高度 h', value: function (s) { return f1(s.height); }, unit: 'm' },
          { label: '到达水平面速度 v', value: function (s, m) { return f2(m.v); }, unit: 'm/s' },
          { label: '小球动能 E_k', value: function (s, m) { return f2(m.Ek); }, unit: 'J' },
          { label: '木块移动距离', value: function (s) { return s.curD == null ? null : f2(s.curD); }, unit: 'm' }
        ],
        compute: function (s) {
          var v = Math.sqrt(2 * GACC * s.height);
          return { v: v, Ek: 0.5 * s.mass * v * v };
        },
        tasks: [
          { id: 't1', label: '保持小球质量 0.2 kg 不变，从 0.2 m 和 0.4 m 高度释放，比较木块移动距离', test: function (s) { return !!(s.done_2_20 && s.done_2_40); } },
          { id: 't2', label: '保持下滑高度 0.2 m 不变，换用 0.2 kg 和 0.4 kg 的小球，比较木块移动距离', test: function (s) { return !!(s.done_2_20 && s.done_4_20); } },
          { id: 't3', label: '用 0.5 kg 小球从 0.4 m 高度释放，看看木块被推多远', test: function (s) { return !!s.done_5_40; } }
        ],
        onState: function (api) {
          syncRangeOutputs(api, { mass: ' kg', height: ' m' });
        },
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '先调好小球质量和下滑高度，再点“释放小球”；木块被推得越远，说明小球动能越大。',
        note: '动能的大小与质量和速度有关：质量越大、速度越大，动能越大。小球从越高处由静止滚下，到达水平面时速度越大。木块被推得越远，说明小球动能越大。'
      });
    }
  };

  /* ============================================================
     实验 12：简单机械实验台（第12章 简单机械）
     ============================================================ */
  EX['exp12'] = {
    init: function (container, ctx) {
      var HOOK = 0.5, H_PX = 90, T_UP = 1.1, T_HOLD = 0.45, T_DOWN = 0.45;
      var tiltNow = 0;
      var lift = { active: false, phase: '', t: 0, p: 0, G: 4, Gd: 0.4, h: 0.2 };
      var lastT = 0;

      function leverCalc(s) {
        var F1 = s.n1 * HOOK, F2 = s.n2 * HOOK;
        return { F1: F1, F2: F2, t1: F1 * s.L1, t2: F2 * s.L2 };
      }
      function pulleyCalc(s) {
        var n = 2;
        var F = (s.G + s.Gd) / n;
        var sDist = n * s.h;
        var Wu = s.G * s.h;
        var Wt = F * sDist;
        return { F: F, sDist: sDist, Wu: Wu, Wt: Wt, eta: Wt > 0 ? Wu / Wt : 0 };
      }
      function finishLift(api) {
        var s = api.state;
        if (Math.abs(lift.G - 4) < 1e-6) {
          s.pulleyG4 = true;
          if (Math.abs(lift.Gd - 0.4) < 1e-6) s.pulleyG4Gd04 = true;
          if (Math.abs(lift.Gd - 1.0) < 1e-6) s.pulleyG4Gd10 = true;
        }
        if (Math.abs(lift.G - 8) < 1e-6) s.pulleyG8 = true;
        api.refresh();
      }
      function drawStack(g, hx, hy, n, color) {
        D.line(g, hx, hy, hx, hy + 14, '#475569', 2);
        for (var i = 0; i < n; i++) {
          var y = hy + 14 + i * 13;
          D.fillRR(g, hx - 12, y, 24, 11, 3, color);
          D.strokeRR(g, hx - 12, y, 24, 11, 3, '#FFFFFF', 1);
          D.line(g, hx - 7, y + 3.5, hx + 7, y + 3.5, 'rgba(255,255,255,0.55)', 1.2);
        }
      }
      function drawLever(g, w, h, s, t, lc) {
        var pivotX = w / 2, pivotY = 138;
        var half = Math.min(215, w * 0.36);
        var tilt = tiltNow;
        var cos = Math.cos(tilt), sin = Math.sin(tilt);
        var lx = pivotX - half * cos, ly = pivotY + half * sin;
        var rx = pivotX + half * cos, ry = pivotY - half * sin;
        txt(g, '简单机械实验台 · 杠杆', 14, 22, 14, C.ink, '700');
        txt(g, '每个钩码 0.5 N，调节两侧钩码和力臂使杠杆平衡', 14, 40, 11, C.muted, '600');
        if (w >= 420) {
          txt(g, 'L1 = ' + f1(s.L1) + ' m   F1 = ' + f1(lc.F1) + ' N', 16, 72, 11, C.blue, '600');
          txt(g, 'F1L1 = ' + f2(lc.t1) + ' N·m', 16, 90, 12, C.blue, '700');
          txt(g, 'L2 = ' + f1(s.L2) + ' m   F2 = ' + f1(lc.F2) + ' N', w - 16, 72, 11, C.orange, '600', 'right');
          txt(g, 'F2L2 = ' + f2(lc.t2) + ' N·m', w - 16, 90, 12, C.orange, '700', 'right');
        } else {
          txt(g, 'F1L1 = ' + f2(lc.t1) + ' N·m', 16, 76, 11, C.blue, '700');
          txt(g, 'F2L2 = ' + f2(lc.t2) + ' N·m', w - 16, 76, 11, C.orange, '700', 'right');
        }
        var balanced = Math.abs(lc.t1 - lc.t2) < 1e-6;
        var badgeText = balanced ? '水平平衡' : (lc.t1 > lc.t2 ? '左端下沉' : '右端下沉');
        var badgeColor = balanced ? C.green : C.orange;
        var bw = 78, bh = 22;
        D.fillRR(g, pivotX - bw / 2, 100, bw, bh, 11, balanced ? '#DCFCE7' : '#FFEDD5');
        txt(g, badgeText, pivotX, 115, 11, badgeColor, '700', 'center');

        // 支架
        D.fillRR(g, pivotX - 3, pivotY, 6, 130, 3, '#CBD5E1');
        D.fillRR(g, pivotX - 74, 262, 148, 10, 5, '#94A3B8');
        if (balanced) D.line(g, pivotX - half - 14, pivotY, pivotX + half + 14, pivotY, '#86EFAC', 1.5, [6, 5]);

        // 杠杆
        D.line(g, lx, ly, rx, ry, '#475569', 8);
        D.line(g, lx, ly, rx, ry, '#94A3B8', 3);
        for (var k = 1; k <= 6; k++) {
          var d = half * k / 6;
          var lxp = pivotX - d * cos, lyp = pivotY + d * sin;
          var rxp = pivotX + d * cos, ryp = pivotY - d * sin;
          D.line(g, lxp, lyp - 5, lxp, lyp + 5, '#E2E8F0', 1.2);
          D.line(g, rxp, ryp - 5, rxp, ryp + 5, '#E2E8F0', 1.2);
        }
        var lHx = pivotX - (s.L1 / 0.6) * half * cos;
        var lHy = pivotY + (s.L1 / 0.6) * half * sin;
        var rHx = pivotX + (s.L2 / 0.6) * half * cos;
        var rHy = pivotY - (s.L2 / 0.6) * half * sin;
        drawStack(g, lHx, lHy, s.n1, C.orange);
        drawStack(g, rHx, rHy, s.n2, C.blue);
        D.circle(g, pivotX, pivotY, 8, '#2563EB', '#FFFFFF', 2.5);
        D.circle(g, pivotX, pivotY, 2.5, '#FFFFFF');
        txt(g, '平衡条件：F1L1 = F2L2', pivotX, 290, 11, C.muted, '600', 'center');
      }

      function drawPulley(g, w, h, s, t) {
        var mx = w * 0.36;
        var fx = mx + 76;
        var r = 16, rf = 18;
        var my0 = 160, fy = 70, ceilingY = 48;
        var hView = lift.active ? lift.h : s.h;
        var Gv = lift.active ? lift.G : s.G;
        var p = lift.active ? lift.p : 0;
        var my = my0 - p * hView * H_PX;
        var handX = fx + rf;
        var handY = 212 + p * hView * 2 * H_PX;
        var pc = pulleyCalc(s);
        txt(g, '简单机械实验台 · 滑轮组', 14, 22, 14, C.ink, '700');
        txt(g, '不计绳重和摩擦，匀速提升时读数', 14, 40, 11, C.muted, '600');

        // 天花板
        D.fillRR(g, w * 0.12, ceilingY, w * 0.72, 8, 4, '#E2E8F0');
        for (var x = w * 0.14; x < w * 0.82; x += 14) D.line(g, x, ceilingY, x + 7, ceilingY - 7, '#CBD5E1', 1.5);
        D.fillRR(g, mx - r - 7, ceilingY + 2, 14, 8, 3, '#94A3B8');
        D.line(g, fx, ceilingY + 2, fx, fy - rf, '#94A3B8', 2.5);

        // 滑轮
        D.circle(g, mx, my, r, '#F1F5F9', '#64748B', 2);
        D.circle(g, fx, fy, rf, '#F1F5F9', '#64748B', 2);

        // 绳子
        g.save();
        g.strokeStyle = '#475569';
        g.lineWidth = 2.4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(mx - r, ceilingY + 10);
        g.lineTo(mx - r, my);
        g.arc(mx, my, r, Math.PI, 0, true);
        g.lineTo(fx - rf, fy);
        g.arc(fx, fy, rf, Math.PI, Math.PI * 2, false);
        g.lineTo(handX, handY);
        g.stroke();
        g.restore();
        D.circle(g, mx, my, 4, '#64748B');
        D.circle(g, fx, fy, 4, '#64748B');

        // 重物
        D.line(g, mx, my + r, mx, my + r + 12, '#475569', 2);
        var crateW = 48, crateH = 36;
        var crateTop = my + r + 12;
        D.fillRR(g, mx - crateW / 2, crateTop, crateW, crateH, 5, '#B45309');
        D.strokeRR(g, mx - crateW / 2, crateTop, crateW, crateH, 5, '#92400E', 1.5);
        D.line(g, mx - crateW / 2 + 6, crateTop + 9, mx + crateW / 2 - 6, crateTop + 9, 'rgba(255,255,255,0.25)', 1.2);
        txt(g, 'G = ' + f1(Gv) + ' N', mx, crateTop + 23, 11, '#FFFFFF', '700', 'center');

        // 手与拉力
        D.arrow(g, handX, handY - 34, handX, handY - 12, C.blue, 2.5);
        D.fillRR(g, handX - 7, handY - 9, 14, 18, 5, '#FDE68A');
        D.strokeRR(g, handX - 7, handY - 9, 14, 18, 5, '#D97706', 1.5);
        txt(g, 'F = ' + f2(pc.F) + ' N', handX + 12, handY - 4, 11, C.blue, '700');

        // 标签
        txt(g, '定滑轮', fx + rf + 6, fy - 8, 10, C.muted, '600');
        txt(g, '动滑轮', mx - r - 44, my - 6, 10, C.muted, '600');
        txt(g, '2 段绳子承担物重', 14, 264, 11, C.muted, '600');
        txt(g, 'F = (G + G动) / 2，s = 2h', 14, 284, 11, C.slate, '700');
        D.line(g, 12, 314, w - 12, 314, '#CBD5E1', 2);

        // 右侧数据卡
        var cardX = handX + 80;
        var cardW = w - cardX - 14;
        if (cardW >= 140) {
          card(g, cardX, 78, cardW, 162, '#FFFFFF', '#E2E8F0');
          txt(g, '省力与效率', cardX + 10, 98, 11.5, C.ink, '700');
          var lx = cardX + 10;
          txt(g, 'F = (G + G动) / 2', lx, 122, 10.5, C.slate, '600');
          txt(g, '= (' + f1(s.G) + ' + ' + f1(s.Gd) + ') / 2 = ' + f2(pc.F) + ' N', lx, 142, 10.5, C.blue, '700');
          txt(g, 's = 2h = ' + f2(pc.sDist) + ' m', lx, 164, 10.5, C.slate, '600');
          txt(g, 'W有 = Gh = ' + f2(pc.Wu) + ' J', lx, 186, 10.5, C.slate, '600');
          txt(g, 'W总 = Fs = ' + f2(pc.Wt) + ' J', lx, 206, 10.5, C.slate, '600');
          D.fillRR(g, cardX + 10, 216, cardW - 20, 22, 8, '#DCFCE7');
          txt(g, 'η = ' + f1(pc.eta * 100) + '%', cardX + cardW / 2, 232, 11.5, C.green, '700', 'center');
        }
      }

      function draw(g, w, h, s, t, api) {
        g.fillStyle = C.bg;
        g.fillRect(0, 0, w, h);
        var dt = lastT ? Math.min(0.04, Math.max(0, t - lastT)) : 0;
        lastT = t;
        if (s.mode === 'lever') {
          var lc = leverCalc(s);
          var targetTilt = clamp((lc.t1 - lc.t2) * 2.0, -0.26, 0.26);
          tiltNow += (targetTilt - tiltNow) * Math.min(1, dt * 6);
          drawLever(g, w, h, s, t, lc);
        } else {
          if (lift.active) {
            lift.t += dt;
            if (lift.phase === 'up') {
              lift.p = Math.min(1, lift.t / T_UP);
              if (lift.t >= T_UP) {
                lift.p = 1;
                lift.phase = 'hold';
                lift.t = 0;
                finishLift(api);
              }
            } else if (lift.phase === 'hold') {
              if (lift.t >= T_HOLD) { lift.phase = 'down'; lift.t = 0; }
            } else if (lift.phase === 'down') {
              lift.p = Math.max(0, 1 - lift.t / T_DOWN);
              if (lift.t >= T_DOWN) { lift.active = false; lift.phase = ''; lift.p = 0; }
            }
          }
          drawPulley(g, w, h, s, t);
        }
      }

      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 320,
          ariaLabel: '调节杠杆两侧钩码和力臂使杠杆平衡，或换用滑轮组观察拉力与机械效率',
          draw: draw
        },
        controls: [
          { type: 'buttons', id: 'mode', label: '实验内容', value: 'lever', options: [
            { label: '杠杆', value: 'lever' },
            { label: '滑轮组', value: 'pulley' }
          ] },
          { type: 'range', id: 'n1', label: '左边钩码个数', min: 1, max: 4, step: 1, value: 2, unit: ' 个' },
          { type: 'range', id: 'L1', label: '左边力臂 L1', min: 0.1, max: 0.6, step: 0.1, value: 0.2, unit: ' m' },
          { type: 'range', id: 'n2', label: '右边钩码个数', min: 1, max: 4, step: 1, value: 1, unit: ' 个' },
          { type: 'range', id: 'L2', label: '右边力臂 L2', min: 0.1, max: 0.6, step: 0.1, value: 0.3, unit: ' m' },
          { type: 'range', id: 'G', label: '物重 G', min: 2, max: 8, step: 1, value: 4, unit: ' N' },
          { type: 'range', id: 'Gd', label: '动滑轮重 G动', min: 0.2, max: 1, step: 0.2, value: 0.4, unit: ' N' },
          { type: 'range', id: 'h', label: '提升高度 h', min: 0.1, max: 0.5, step: 0.1, value: 0.2, unit: ' m' }
        ],
        actions: [
          { id: 'lift', label: '匀速提升', primary: true, run: function (api) {
            if (api.state.mode !== 'pulley' || lift.active) return;
            lift.active = true;
            lift.phase = 'up';
            lift.t = 0;
            lift.p = 0;
            lift.G = api.state.G;
            lift.Gd = api.state.Gd;
            lift.h = api.state.h;
          } },
          { id: 'reset', label: '恢复初始', run: function (api) {
            lift.active = false;
            lift.phase = '';
            lift.p = 0;
            lift.t = 0;
            if (api.state.mode === 'lever') api.setMany({ n1: 2, L1: 0.2, n2: 1, L2: 0.3 });
            else api.setMany({ G: 4, Gd: 0.4, h: 0.2 });
            api.refresh();
          } }
        ],
        readouts: [
          { label: '左：F1 × L1', value: function (s, m) { return s.mode === 'lever' ? f2(m.t1) + ' N·m' : f2(m.F) + ' N'; } },
          { label: '右：F2 × L2', value: function (s, m) { return s.mode === 'lever' ? f2(m.t2) + ' N·m' : f1(m.eta * 100) + ' %'; } },
          { label: '杠杆状态', value: function (s, m) { return s.mode === 'lever' ? (m.balanced ? '水平平衡' : (m.t1 > m.t2 ? '左端下沉' : '右端下沉')) : f2(m.Wu) + ' J'; } },
          { label: '左侧 F1 / L1', value: function (s, m) { return s.mode === 'lever' ? f1(m.F1) + ' N / ' + f1(s.L1) + ' m' : f2(m.Wt) + ' J'; } },
          { label: '右侧 F2 / L2', value: function (s, m) { return s.mode === 'lever' ? f1(m.F2) + ' N / ' + f1(s.L2) + ' m' : f2(m.sDist) + ' m'; } }
        ],
        compute: function (s) {
          if (s.mode === 'lever') {
            var F1 = s.n1 * 0.5, F2 = s.n2 * 0.5;
            var t1 = F1 * s.L1, t2 = F2 * s.L2;
            return { F1: F1, F2: F2, t1: t1, t2: t2, balanced: Math.abs(t1 - t2) < 1e-6 };
          }
          var F = (s.G + s.Gd) / 2;
          var sDist = 2 * s.h;
          var Wu = s.G * s.h;
          var Wt = F * sDist;
          return { F: F, sDist: sDist, Wu: Wu, Wt: Wt, eta: Wt > 0 ? Wu / Wt : 0 };
        },
        tasks: [
          { id: 't1', label: '调节两侧钩码的个数和位置，让杠杆在水平位置平衡', test: function (s) { return !!s.leverBalanced; } },
          { id: 't2', label: '保持左边 2 个钩码在 0.3 m 处，先让右边 2 个钩码平衡，再换 3 个钩码调到平衡', test: function (s) { return !!(s.leverA && s.leverB); } },
          { id: 't3', label: '换用滑轮组，把 4 N 的物体匀速提升一次，观察拉力与绳端移动距离', test: function (s) { return !!s.pulleyG4; } },
          { id: 't4', label: '保持物重 4 N，把动滑轮重从 0.4 N 调到 1.0 N 各提升一次，比较机械效率', test: function (s) { return !!(s.pulleyG4Gd04 && s.pulleyG4Gd10); } },
          { id: 't5', label: '换用 8 N 的物体提升一次，看看机械效率怎样变化', test: function (s) { return !!s.pulleyG8; } }
        ],
        onState: function (api) {
          var s = api.state;
          syncRangeOutputs(api, { n1: ' 个', L1: ' m', n2: ' 个', L2: ' m', G: ' N', Gd: ' N', h: ' m' });
          var lever = s.mode === 'lever';
          ['n1', 'L1', 'n2', 'L2'].forEach(function (id) {
            var el = api.element("[data-control='" + id + "']");
            if (el) el.style.display = lever ? '' : 'none';
          });
          ['G', 'Gd', 'h'].forEach(function (id) {
            var el = api.element("[data-control='" + id + "']");
            if (el) el.style.display = lever ? 'none' : '';
          });
          var liftBtn = api.element("[data-kit-action='0']");
          if (liftBtn) liftBtn.style.display = lever ? 'none' : '';
          var labels = api.elements('.readout-label');
          if (labels.length >= 5) {
            if (lever) {
              labels[0].textContent = '左：F1 × L1';
              labels[1].textContent = '右：F2 × L2';
              labels[2].textContent = '杠杆状态';
              labels[3].textContent = '左侧 F1 / L1';
              labels[4].textContent = '右侧 F2 / L2';
            } else {
              labels[0].textContent = '拉力 F';
              labels[1].textContent = '机械效率 η';
              labels[2].textContent = '有用功 W有';
              labels[3].textContent = '总功 W总';
              labels[4].textContent = '绳端移动距离 s';
            }
          }
          if (lever) {
            if (lift.active) { lift.active = false; lift.phase = ''; lift.p = 0; }
            var F1 = s.n1 * HOOK, F2 = s.n2 * HOOK;
            var t1 = F1 * s.L1, t2 = F2 * s.L2;
            if (Math.abs(t1 - t2) < 1e-6) s.leverBalanced = true;
            if (s.n1 === 2 && Math.abs(s.L1 - 0.3) < 1e-6) {
              if (s.n2 === 2 && Math.abs(s.L2 - 0.3) < 1e-6) s.leverA = true;
              if (s.n2 === 3 && Math.abs(s.L2 - 0.2) < 1e-6) s.leverB = true;
            }
          }
        },
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        stageCaption: '杠杆：拖动两侧钩码个数和力臂，让杠杆在水平位置平衡；滑轮组：调物重、动滑轮重和提升高度，再点“匀速提升”。',
        note: '杠杆平衡条件：F1L1 = F2L2；每个钩码重 0.5 N。滑轮组（不计绳重和摩擦）：F = (G + G动)/n，s = nh，η = W有/W总 = G/(G+G动)。同一滑轮组，提升的物体越重，机械效率越高。'
      });
    }
  };
})();
