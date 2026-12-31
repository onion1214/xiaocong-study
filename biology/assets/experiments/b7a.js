/* 小从同学学习网站 · 生物互动实验 · 七年级上册（第一、二单元）
   实验 5～11：认识生物、认识细胞、从细胞到生物体、植物类群、动物类群、微生物与发酵、生物分类。
   全部基于公共工具 XC_KIT.ui 实现。 */
(function () {
  'use strict';
  var EX = window.PHYSICS_EXPERIMENTS = window.PHYSICS_EXPERIMENTS || {};
  var D = XC_KIT.D;
  var clamp = D.clamp;
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  var EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

  function bg(g, w, h, top, bottom) {
    var gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
  function rr(g, x, y, w, h, r, fill, stroke, lw) {
    D.rr(g, x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
  }
  function rrDash(g, x, y, w, h, r, stroke, lw, dash) {
    g.save(); g.setLineDash(dash || [5, 4]); g.strokeStyle = stroke; g.lineWidth = lw || 1.5;
    D.rr(g, x, y, w, h, r); g.stroke(); g.restore();
  }
  function txt(g, s, x, y, size, color, weight, align) {
    g.font = (weight || '600') + ' ' + size + 'px ' + FONT;
    g.fillStyle = color || '#334155';
    g.textAlign = align || 'left';
    g.textBaseline = 'middle';
    g.fillText(String(s), x, y);
  }
  function tag(g, s, x, y, size, color, weight, align) {
    g.save();
    g.font = (weight || '700') + ' ' + size + 'px ' + FONT;
    g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.strokeText(String(s), x, y);
    g.fillStyle = color || '#334155'; g.fillText(String(s), x, y);
    g.restore();
  }
  function emoji(g, ch, x, y, size) {
    g.save(); g.font = size + 'px ' + EMOJI_FONT;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#0f172a'; g.fillText(ch, x, y); g.restore();
  }
  function wrap(g, str, x, y, maxW, lineH, size, color, weight, align) {
    g.save();
    g.font = (weight || '500') + ' ' + size + 'px ' + FONT;
    g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillStyle = color || '#475569';
    var line = '', lines = [];
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (line && g.measureText(line + ch).width > maxW) { lines.push(line); line = ch; }
      else line += ch;
    }
    if (line) lines.push(line);
    for (var j = 0; j < lines.length; j++) g.fillText(lines[j], x, y + j * lineH);
    g.restore();
    return lines.length;
  }
  function check(g, x, y, size, color) {
    g.save(); g.strokeStyle = color || '#ffffff'; g.lineWidth = Math.max(1.6, size * 0.22);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - size * 0.5, y); g.lineTo(x - size * 0.1, y + size * 0.4); g.lineTo(x + size * 0.55, y - size * 0.45); g.stroke();
    g.restore();
  }
  function countList(str) { return str ? String(str).split(',').filter(function (x) { return !!x; }).length : 0; }
  function has(str, item) { return (',' + (str || '') + ',').indexOf(',' + item + ',') >= 0; }
  function add(str, item) { return has(str, item) ? (str || '') : ((str ? str + ',' : '') + item); }
  function bindClicks(api, hits, onHit) {
    api.canvas.addEventListener('click', function (e) {
      var r = api.canvas.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      for (var i = hits.length - 1; i >= 0; i--) {
        var h = hits[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { onHit(h); return; }
      }
    });
  }

  /* ============================================================
     实验 5 · 校园生物观察（认识生物）
     ============================================================ */
  var FEATURE_NAMES = {
    food: '需要营养', breath: '能进行呼吸', waste: '能排出废物',
    react: '能对外界刺激作出反应', grow: '能生长和繁殖',
    heredity: '有遗传和变异的特性', cell: '除病毒外由细胞构成'
  };
  var CAMPUS = {
    playground: { name: '操场', orgs: [
      { id: 'ant', name: '蚂蚁', icon: '🐜', traits: ['food', 'react', 'grow'], note: '工蚁排着队搬运食物，遇到障碍会绕道走。' },
      { id: 'sparrow', name: '麻雀', icon: '🐦', traits: ['food', 'breath', 'grow'], note: '麻雀在地上蹦跳着啄食草籽，一有动静就飞走。' },
      { id: 'dandelion', name: '蒲公英', icon: '🌼', traits: ['food', 'react', 'grow'], note: '蒲公英的种子带着绒毛，风一吹就飘向远处。' }
    ] },
    garden: { name: '花坛', orgs: [
      { id: 'rose', name: '月季', icon: '🌹', traits: ['food', 'grow', 'heredity'], note: '月季开花后结出果实，花色有红有粉。' },
      { id: 'bee', name: '蜜蜂', icon: '🐝', traits: ['food', 'breath', 'react'], note: '蜜蜂在花丛中采蜜，顺便帮植物传粉。' },
      { id: 'ladybug', name: '瓢虫', icon: '🐞', traits: ['food', 'react', 'grow'], note: '瓢虫受惊时会装死，或分泌有气味的液体。' }
    ] },
    wall: { name: '墙角', orgs: [
      { id: 'moss', name: '葫芦藓', icon: '🌿', traits: ['food', 'breath', 'grow'], note: '葫芦藓长在背阴潮湿的墙角，有茎和叶，没有真正的根。' },
      { id: 'woodlouse', name: '鼠妇', icon: '🐛', traits: ['food', 'react', 'breath'], note: '鼠妇喜欢阴暗潮湿，一见到光就迅速爬开。' },
      { id: 'snail', name: '蜗牛', icon: '🐌', traits: ['food', 'breath', 'react'], note: '蜗牛背着壳爬行，用触角感受周围的环境。' }
    ] },
    pond: { name: '池塘', orgs: [
      { id: 'duckweed', name: '浮萍', icon: '🍀', traits: ['food', 'grow', 'react'], note: '浮萍漂在水面上，靠光合作用制造有机物。' },
      { id: 'fish', name: '小鱼', icon: '🐟', traits: ['food', 'breath', 'react'], note: '小鱼用鳃呼吸，听到响声会成群游开。' },
      { id: 'frog', name: '青蛙', icon: '🐸', traits: ['food', 'breath', 'grow'], note: '青蛙用肺呼吸、皮肤辅助呼吸，受惊会跳进水里。' }
    ] }
  };
  function drawCampus(g, x, y, w, h, env, t) {
    var sky = g.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#e0f2fe'); sky.addColorStop(1, '#f8fafc');
    g.fillStyle = sky; g.fillRect(x, y, w, h);
    D.circle(g, x + w - 30, y + 26, 12, '#fde68a');
    g.save(); g.globalAlpha = 0.25; D.circle(g, x + w - 30, y + 26, 20, '#fde68a'); g.restore();
    for (var i = 0; i < 2; i++) {
      var cxp = x + ((t * 8 + i * 190) % (w + 120)) - 60;
      g.save(); g.globalAlpha = 0.75;
      D.circle(g, cxp, y + 28 + i * 14, 12, '#ffffff');
      D.circle(g, cxp + 14, y + 26 + i * 14, 16, '#ffffff');
      D.circle(g, cxp + 30, y + 29 + i * 14, 11, '#ffffff');
      g.restore();
    }
    var gy = y + h - 34;
    if (env === 'pond') {
      g.fillStyle = '#bae6fd'; g.fillRect(x, gy, w, 34);
      g.save(); g.strokeStyle = 'rgba(14,116,144,0.35)'; g.lineWidth = 1.5;
      for (var r = 0; r < 3; r++) {
        g.beginPath();
        for (var px = 0; px <= w; px += 6) {
          var py = gy + 8 + r * 9 + Math.sin(px * 0.06 + t * 1.6 + r) * 2;
          if (px === 0) g.moveTo(x + px, py); else g.lineTo(x + px, py);
        }
        g.stroke();
      }
      g.restore();
    } else {
      g.fillStyle = env === 'playground' ? '#bbf7d0' : (env === 'garden' ? '#d9f99d' : '#e2e8f0');
      g.fillRect(x, gy, w, 34);
      if (env === 'wall') {
        g.save(); g.strokeStyle = 'rgba(100,116,139,0.25)'; g.lineWidth = 1;
        for (var row = 0; row < 3; row++) { g.beginPath(); g.moveTo(x, gy + row * 12); g.lineTo(x + w, gy + row * 12); g.stroke(); }
        g.restore();
      }
      if (env === 'garden') {
        for (var f = 0; f < 8; f++) D.circle(g, x + 16 + f * ((w - 32) / 7), gy + 10 + (f % 2) * 8, 3, f % 2 ? '#f472b6' : '#fbbf24');
      }
      if (env === 'playground') {
        g.save(); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2;
        g.beginPath(); g.ellipse(x + w / 2, gy + 20, w * 0.42, 12, 0, 0, Math.PI * 2); g.stroke(); g.restore();
      }
    }
  }
  EX.exp5 = {
    init: function (container, ctx) {
      var hits = [];
      var prevEnv = 'playground';
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '校园生物观察站：切换操场、花坛、墙角、池塘，点击生物观察并记录共同特征',
          draw: function (g, w, h, s, t, api) {
            hits.length = 0;
            var env = CAMPUS[s.env] || CAMPUS.playground;
            bg(g, w, h, '#f8fafc', '#eef6ff');
            txt(g, '校园生物观察站', 14, 20, w < 420 ? 14 : 16, '#0f172a', '800');
            txt(g, '点击画面里的生物进行观察，再用“记录当前生物的特征”写下它的共同特征', 14, 38, w < 420 ? 9 : 10.5, '#475569', '500');
            var sx = 12, sy = 52, sw = w - 24, sh = 132;
            rr(g, sx, sy, sw, sh, 14, '#ffffff', '#e2e8f0', 1.5);
            g.save(); D.rr(g, sx, sy, sw, sh, 14); g.clip();
            drawCampus(g, sx, sy, sw, sh, s.env, t);
            g.restore();
            txt(g, env.name + ' · ' + env.orgs.length + ' 种生物', sx + 12, sy + 14, w < 420 ? 9.5 : 11, '#0f172a', '700');
            var n = env.orgs.length, gap = 10;
            var cw = Math.min(132, (sw - 28 - gap * (n - 1)) / n);
            var chh = 90;
            var startX = sx + (sw - (cw * n + gap * (n - 1))) / 2;
            var cy = sy + 26;
            for (var i = 0; i < n; i++) {
              var o = env.orgs[i];
              var x = startX + i * (cw + gap);
              var sel = s.sel === o.id;
              var seen = has(s.observed, o.id);
              var bob = Math.sin(t * 1.6 + i * 1.1) * 2;
              rr(g, x, cy + bob, cw, chh, 12, sel ? '#f0fdf4' : 'rgba(255,255,255,0.93)', sel ? '#16a34a' : '#cbd5e1', sel ? 2.5 : 1.2);
              emoji(g, o.icon, x + cw / 2, cy + bob + 28, cw < 62 ? 28 : 36);
              txt(g, o.name, x + cw / 2, cy + bob + 58, cw < 62 ? 10 : 12.5, '#0f172a', '700', 'center');
              txt(g, sel ? '正在观察' : (seen ? '已观察' : '点击观察'), x + cw / 2, cy + bob + 76, cw < 62 ? 8 : 9.5, sel ? '#16a34a' : '#94a3b8', '500', 'center');
              if (seen) { D.circle(g, x + cw - 11, cy + bob + 11, 7, '#16a34a'); check(g, x + cw - 11, cy + bob + 11, 7); }
              hits.push({ x: x, y: cy + bob, w: cw, h: chh, kind: 'org', value: o.id });
            }
            var py = sy + sh + 12, ph = h - py - 12;
            rr(g, 12, py, w - 24, ph, 14, '#ffffff', '#e2e8f0', 1.5);
            var cur = null, curEnv = null;
            for (var e2 in CAMPUS) {
              if (!CAMPUS.hasOwnProperty(e2)) continue;
              for (var j = 0; j < CAMPUS[e2].orgs.length; j++) {
                if (CAMPUS[e2].orgs[j].id === s.sel) { cur = CAMPUS[e2].orgs[j]; curEnv = CAMPUS[e2]; }
              }
            }
            if (!cur) {
              tag(g, '先选一种生物，开始观察吧', w / 2, py + ph / 2 - 12, w < 420 ? 11 : 12.5, '#475569', '700', 'center');
              tag(g, '切到操场、花坛、墙角或池塘，看看不同环境里有哪些生物', w / 2, py + ph / 2 + 12, w < 420 ? 8.5 : 10, '#94a3b8', '500', 'center');
            } else {
              var ix = 42, iy = py + 38;
              D.circle(g, ix, iy, 24, '#f0fdf4', '#bbf7d0', 2);
              emoji(g, cur.icon, ix, iy, 26);
              txt(g, cur.name, 76, py + 24, w < 420 ? 13 : 14.5, '#0f172a', '800');
              var nameW = g.measureText(cur.name).width;
              txt(g, curEnv.name, 84 + nameW, py + 25, w < 420 ? 9 : 10, '#64748b', '500');
              var recorded = has(s.recOrgs, cur.id);
              if (recorded) { rr(g, w - 96, py + 15, 72, 20, 10, '#dcfce7', '#86efac', 1); txt(g, '已记录 ✓', w - 60, py + 25, 9.5, '#15803d', '700', 'center'); }
              var tx = 76, tw = w - tx - 24;
              var lines = wrap(g, cur.note, tx, py + 48, tw, 15, w < 420 ? 9.5 : 10.5, '#475569', '500');
              var chipY = py + 52 + Math.min(lines, 2) * 15 + 6;
              var cx2 = tx;
              for (var k = 0; k < cur.traits.length; k++) {
                var label = FEATURE_NAMES[cur.traits[k]] || cur.traits[k];
                g.font = '600 ' + (w < 420 ? 9 : 10) + 'px ' + FONT;
                var cwid = g.measureText(label).width + 16;
                if (cx2 + cwid > w - 20) break;
                rr(g, cx2, chipY, cwid, 21, 10.5, '#ecfdf5', '#a7f3d0', 1);
                txt(g, label, cx2 + cwid / 2, chipY + 11, w < 420 ? 9 : 10, '#047857', '600', 'center');
                cx2 += cwid + 6;
              }
            }
          }
        },
        controls: [
          { type: 'buttons', id: 'env', label: '观察环境', value: 'playground', options: [
            { label: '操场', value: 'playground' }, { label: '花坛', value: 'garden' },
            { label: '墙角', value: 'wall' }, { label: '池塘', value: 'pond' }
          ] }
        ],
        actions: [
          { id: 'record', label: '记录当前生物的特征', primary: true, run: function (api) {
            var s = api.state, env = CAMPUS[s.env], org = null;
            for (var i = 0; i < env.orgs.length; i++) if (env.orgs[i].id === s.sel) org = env.orgs[i];
            if (!org) { api.toast('先点击一种生物，再记录它的特征。'); return; }
            if (has(s.recOrgs, org.id)) { api.toast('这种生物的特征已经记录过啦，换一种试试。'); return; }
            var recs = s.recs, recOrgs = add(s.recOrgs, org.id);
            for (var j = 0; j < org.traits.length; j++) recs = add(recs, org.traits[j]);
            api.setMany({ recs: recs, recOrgs: recOrgs });
            api.refresh();
            api.toast('已把“' + org.name + '”的共同特征记入观察记录。');
          } },
          { id: 'reset', label: '恢复初始', run: function (api) {
            prevEnv = 'playground';
            api.setMany({ env: 'playground', sel: '', observed: '', envs: '', recs: '', recOrgs: '' });
            api.refresh();
            api.toast('已恢复初始状态。');
          } }
        ],
        readouts: [
          { label: '当前生物', value: function (s) {
            if (!s.sel) return '还没选择';
            for (var e in CAMPUS) {
              if (!CAMPUS.hasOwnProperty(e)) continue;
              for (var i = 0; i < CAMPUS[e].orgs.length; i++) if (CAMPUS[e].orgs[i].id === s.sel) return CAMPUS[e].orgs[i].name + '（' + CAMPUS[e].name + '）';
            }
            return '还没选择';
          } },
          { label: '已观察生物', value: function (s, m) { return m.obs; }, unit: '种' },
          { label: '覆盖环境', value: function (s, m) { return m.envN + ' / 4'; }, unit: '处' },
          { label: '已记录生物', value: function (s, m) { return m.recOrgN; }, unit: '种' },
          { label: '已记录特征', value: function (s, m) { return m.recN; }, unit: '条' },
          { label: '观察记录表', value: function (s, m) { return m.recText; } }
        ],
        compute: function (s) {
          var recs = s.recs ? s.recs.split(',') : [];
          var names = recs.map(function (k) { return FEATURE_NAMES[k] || k; });
          return {
            obs: countList(s.observed), envN: countList(s.envs),
            recN: recs.length, recOrgN: countList(s.recOrgs),
            recText: names.length ? names.join('、') : '还没有记录'
          };
        },
        tasks: [
          { id: 't1', label: '在 3 处不同的校园环境里各观察至少 1 种生物', test: function (s, m) { return m.envN >= 3; } },
          { id: 't2', label: '为 2 种生物记录它们的共同特征', test: function (s, m) { return m.recOrgN >= 2; } },
          { id: 't3', label: '累计收集 5 条不同的共同特征', test: function (s, m) { return m.recN >= 5; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        onState: function (api) {
          var s = api.state;
          if (s.env !== prevEnv) { prevEnv = s.env; s.sel = ''; api.refresh(); }
        },
        setup: function (api) {
          bindClicks(api, hits, function (h) {
            if (h.kind !== 'org') return;
            var s = api.state, env = CAMPUS[s.env], org = null;
            for (var i = 0; i < env.orgs.length; i++) if (env.orgs[i].id === h.value) org = env.orgs[i];
            if (!org) return;
            var first = !has(s.observed, org.id);
            s.sel = org.id;
            s.observed = add(s.observed, org.id);
            s.envs = add(s.envs, s.env);
            api.refresh();
            if (first) api.toast('观察到' + org.name + '：' + org.traits.map(function (k) { return FEATURE_NAMES[k]; }).join('、') + '。');
          });
        },
        labels: { controls: '观察工具', readouts: '观察记录', tasks: '实验任务' },
        note: '观察要有目的、有顺序：先看整体形态，再看生活环境。生物的共同特征有：需要营养、能进行呼吸、能排出废物、能对外界刺激作出反应、能生长和繁殖、有遗传和变异的特性，除病毒外都由细胞构成。'
      });
    }
  };

  /* ============================================================
     实验 6 · 显微镜观察细胞（认识细胞）
     ============================================================ */
  var MICRO = {
    plant: { name: '菠菜叶肉细胞', short: '植物细胞' },
    animal: { name: '人的口腔上皮细胞', short: '动物细胞' }
  };
  function focusTarget(s) { return s.objective === 'high' ? 6.5 : 5.0; }
  function drawMicroscope(g, leftW, h, s, t) {
    var cx = leftW * 0.48;
    var baseY = h - 26;
    var topY = 78;
    g.save(); g.globalAlpha = 0.12; g.fillStyle = '#0f172a'; g.beginPath(); g.ellipse(cx, baseY + 5, 48, 8, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.strokeStyle = '#64748b'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx + 34, baseY - 12); g.quadraticCurveTo(cx + 58, (topY + baseY) / 2, cx + 24, topY + 6); g.stroke(); g.restore();
    rr(g, cx - 44, baseY - 14, 88, 16, 8, '#475569');
    rr(g, cx - 15, topY + 6, 32, 84, 8, '#475569');
    rr(g, cx - 20, topY - 8, 42, 18, 5, '#334155');
    rr(g, cx - 14, topY - 16, 30, 10, 4, '#1e293b');
    var noseY = topY + 90;
    D.circle(g, cx + 1, noseY, 17, '#64748b');
    g.save(); g.translate(cx + 1, noseY); g.rotate(0.9); rr(g, -6, 9, 12, 20, 4, '#94a3b8'); g.restore();
    var lensLen = s.objective === 'high' ? 38 : 22;
    g.save(); g.translate(cx + 1, noseY); rr(g, -7, 9, 14, lensLen, 4, '#cbd5e1', '#64748b', 1.5); g.restore();
    var stageY = noseY + lensLen + 26;
    rr(g, cx - 34, stageY - 9, 70, 8, 2, '#bae6fd', '#38bdf8', 1);
    rr(g, cx - 22, stageY - 11, 44, 4, 2, '#e0f2fe');
    rr(g, cx - 46, stageY, 96, 9, 4, '#64748b');
    var lightY = stageY + 38;
    var glow = s.lamp === 1;
    if (glow) {
      var gr = g.createRadialGradient(cx + 2, lightY, 2, cx + 2, lightY, 34);
      gr.addColorStop(0, 'rgba(253,230,138,0.9)'); gr.addColorStop(1, 'rgba(253,230,138,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx + 2, lightY, 34, 0, Math.PI * 2); g.fill();
      g.save(); g.globalAlpha = 0.16; g.fillStyle = '#fbbf24';
      g.beginPath(); g.moveTo(cx - 12, lightY - 12); g.lineTo(cx + 16, lightY - 12); g.lineTo(cx + 22, stageY + 8); g.lineTo(cx - 18, stageY + 8); g.closePath(); g.fill(); g.restore();
    }
    D.circle(g, cx + 2, lightY, 13, glow ? '#fde68a' : '#475569', '#94a3b8', 1.5);
    var kx = cx + 40;
    var ky = stageY + 14;
    var ang = (s.focus || 0) * 0.55;
    D.circle(g, kx, ky, 11, '#475569');
    g.save(); g.translate(kx, ky); g.rotate(ang); D.line(g, -8, 0, 8, 0, '#cbd5e1', 2.5); g.restore();
    D.circle(g, kx, ky + 22, 7, '#475569');
    g.save(); g.translate(kx, ky + 22); g.rotate(ang * 2.2); D.line(g, -5, 0, 5, 0, '#cbd5e1', 2); g.restore();
    var fs = leftW < 150 ? 8.5 : 10;
    tag(g, '目镜 10×', cx, topY - 26, fs, '#334155', '700', 'center');
    if (leftW >= 150) {
      tag(g, '物镜 ' + (s.objective === 'high' ? '40×' : '10×'), cx - 24, noseY + lensLen * 0.55, fs, '#334155', '700', 'right');
      tag(g, '准焦螺旋', kx + 14, ky, fs, '#475569', '600', 'left');
    }
    tag(g, glow ? '光源（开）' : '光源（关）', cx + 2, lightY + 20, fs, glow ? '#b45309' : '#64748b', '600', 'center');
  }
  function drawLowCells(g, fx, fy, R, s, t) {
    if (s.specimen === 'plant') {
      var cols = 5, rows = 5;
      var cellW = (R * 1.7) / cols, cellH = (R * 1.5) / rows;
      var x0 = fx - cellW * cols / 2, y0 = fy - cellH * rows / 2;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var x = x0 + c * cellW, y = y0 + r * cellH;
          rr(g, x + 1, y + 1, cellW - 2, cellH - 2, 4, '#dcfce7', '#16a34a', 2);
          g.save(); g.beginPath(); g.ellipse(x + cellW / 2, y + cellH / 2, cellW * 0.26, cellH * 0.24, 0, 0, Math.PI * 2); g.fillStyle = '#bae6fd'; g.fill(); g.restore();
          D.circle(g, x + cellW * 0.68, y + cellH * 0.34, Math.max(2, cellW * 0.09), '#7c3aed');
          for (var k = 0; k < 3; k++) D.circle(g, x + cellW * (0.22 + k * 0.12), y + cellH * (0.68 + (k % 2) * 0.1), Math.max(1.2, cellW * 0.05), '#16a34a');
        }
      }
    } else {
      var cells = [[-0.42, -0.36], [0.28, -0.42], [-0.2, 0.18], [0.44, 0.12], [-0.5, 0.48], [0.12, 0.52], [0.58, 0.52]];
      for (var i = 0; i < cells.length; i++) {
        var cx2 = fx + cells[i][0] * R, cy2 = fy + cells[i][1] * R;
        var rad = R * (0.23 + (i % 2) * 0.03);
        g.beginPath(); g.ellipse(cx2, cy2, rad * 1.15, rad, i * 0.6, 0, Math.PI * 2);
        g.fillStyle = '#fce7f3'; g.fill(); g.strokeStyle = '#db2777'; g.lineWidth = 2; g.stroke();
        D.circle(g, cx2 + rad * 0.18, cy2 - rad * 0.1, rad * 0.36, '#c4b5fd', '#7c3aed', 1.5);
        for (var j = 0; j < 2; j++) {
          g.save(); g.translate(cx2 - rad * 0.4 + j * rad * 0.25, cy2 + rad * 0.45); g.rotate(0.4 * j);
          g.beginPath(); g.ellipse(0, 0, rad * 0.16, rad * 0.08, 0, 0, Math.PI * 2); g.fillStyle = '#fb923c'; g.fill(); g.restore();
        }
      }
    }
  }
  function drawHighCell(g, fx, fy, R, s, t) {
    if (s.specimen === 'plant') {
      var cw = R * 1.34, ch = R * 1.12;
      var x = fx - cw / 2, y = fy - ch / 2;
      rr(g, x, y, cw, ch, R * 0.12, '#86efac', '#15803d', Math.max(5, R * 0.055));
      rr(g, x + R * 0.07, y + R * 0.07, cw - R * 0.14, ch - R * 0.14, R * 0.08, '#f0fdf4', '#059669', 1.6);
      g.beginPath(); g.ellipse(fx - R * 0.16, fy + R * 0.02, R * 0.34, R * 0.27, -0.15, 0, Math.PI * 2);
      g.fillStyle = '#bae6fd'; g.fill(); g.strokeStyle = '#38bdf8'; g.lineWidth = 1.5; g.stroke();
      var nx = fx + R * 0.38, ny = fy - R * 0.28;
      D.circle(g, nx, ny, R * 0.16, '#ddd6fe', '#7c3aed', 2);
      D.circle(g, nx + R * 0.04, ny - R * 0.02, R * 0.055, '#7c3aed');
      var chl = [[-0.5, -0.32, 0.5], [-0.48, 0.34, -0.4], [0.05, 0.42, 0.2], [0.5, 0.28, -0.6], [0.02, -0.38, 0.1]];
      for (var i = 0; i < chl.length; i++) {
        g.save(); g.translate(fx + chl[i][0] * R, fy + chl[i][1] * R); g.rotate(chl[i][2]);
        g.beginPath(); g.ellipse(0, 0, R * 0.085, R * 0.045, 0, 0, Math.PI * 2); g.fillStyle = '#16a34a'; g.fill(); g.restore();
      }
      var mito = [[0.1, 0.2, 0.5], [0.48, 0.02, -0.7], [-0.42, -0.08, 0.3]];
      for (var j = 0; j < mito.length; j++) {
        g.save(); g.translate(fx + mito[j][0] * R, fy + mito[j][1] * R); g.rotate(mito[j][2]);
        g.beginPath(); g.ellipse(0, 0, R * 0.075, R * 0.038, 0, 0, Math.PI * 2); g.fillStyle = '#fdba74'; g.fill(); g.strokeStyle = '#ea580c'; g.lineWidth = 1; g.stroke(); g.restore();
      }
    } else {
      var rad = R * 0.62;
      g.beginPath(); g.ellipse(fx, fy, rad * 1.12, rad, 0.1, 0, Math.PI * 2);
      g.fillStyle = '#fce7f3'; g.fill(); g.strokeStyle = '#db2777'; g.lineWidth = Math.max(3, R * 0.03); g.stroke();
      g.save(); g.globalAlpha *= 0.6;
      for (var k = 0; k < 8; k++) D.circle(g, fx + Math.cos(k * 0.9) * rad * 0.7, fy + Math.sin(k * 1.3) * rad * 0.55, 2, '#f9a8d4');
      g.restore();
      var nx2 = fx + R * 0.22, ny2 = fy - R * 0.08;
      D.circle(g, nx2, ny2, R * 0.19, '#ddd6fe', '#7c3aed', 2.2);
      D.circle(g, nx2 + R * 0.05, ny2 - R * 0.03, R * 0.065, '#7c3aed');
      var mm = [[-0.34, -0.28, 0.4], [-0.28, 0.3, -0.5], [0.38, 0.36, 0.9], [0.1, -0.44, -0.2]];
      for (var m = 0; m < mm.length; m++) {
        g.save(); g.translate(fx + mm[m][0] * R, fy + mm[m][1] * R); g.rotate(mm[m][2]);
        g.beginPath(); g.ellipse(0, 0, R * 0.085, R * 0.042, 0, 0, Math.PI * 2); g.fillStyle = '#fdba74'; g.fill(); g.strokeStyle = '#ea580c'; g.lineWidth = 1; g.stroke(); g.restore();
      }
    }
  }
  function drawCellLabels(g, fx, fy, R, s) {
    var fs = R < 95 ? 8 : 9.5;
    var lc = 'rgba(71,85,105,0.7)';
    if (s.specimen === 'plant') {
      D.line(g, fx - R * 0.42, fy - R * 0.44, fx - R * 0.6, fy - R * 0.52, lc, 1, [3, 3]);
      tag(g, '细胞壁', fx - R * 0.26, fy - R * 0.43, fs, '#334155', '700', 'center');
      D.line(g, fx - R * 0.46, fy + R * 0.3, fx - R * 0.59, fy + R * 0.36, lc, 1, [3, 3]);
      tag(g, '细胞膜', fx - R * 0.44, fy + R * 0.34, fs, '#334155', '700', 'center');
      tag(g, '液泡', fx - R * 0.16, fy + R * 0.02, fs, '#0369a1', '700', 'center');
      tag(g, '细胞核', fx + R * 0.38, fy - R * 0.02, fs, '#5b21b6', '700', 'center');
      D.line(g, fx + R * 0.1, fy + R * 0.44, fx + R * 0.06, fy + R * 0.42, lc, 1, [3, 3]);
      tag(g, '叶绿体', fx + R * 0.14, fy + R * 0.46, fs, '#166534', '700', 'center');
      D.line(g, fx + R * 0.47, fy + R * 0.28, fx + R * 0.48, fy + R * 0.07, lc, 1, [3, 3]);
      tag(g, '线粒体', fx + R * 0.46, fy + R * 0.34, fs, '#9a3412', '700', 'center');
    } else {
      D.line(g, fx - R * 0.42, fy - R * 0.48, fx - R * 0.5, fy - R * 0.42, lc, 1, [3, 3]);
      tag(g, '细胞膜', fx - R * 0.42, fy - R * 0.52, fs, '#334155', '700', 'center');
      tag(g, '细胞质', fx - R * 0.34, fy + R * 0.14, fs, '#9d174d', '700', 'center');
      tag(g, '细胞核', fx + R * 0.22, fy + R * 0.2, fs, '#5b21b6', '700', 'center');
      D.line(g, fx + R * 0.4, fy + R * 0.42, fx + R * 0.38, fy + R * 0.37, lc, 1, [3, 3]);
      tag(g, '线粒体', fx + R * 0.38, fy + R * 0.48, fs, '#9a3412', '700', 'center');
    }
  }
  function drawFOV(g, fx, fy, R, s, t) {
    D.circle(g, fx, fy, R + 7, '#1e293b');
    D.circle(g, fx, fy, R + 2, '#475569');
    g.save();
    g.beginPath(); g.arc(fx, fy, R, 0, Math.PI * 2); g.clip();
    if (s.lamp !== 1) {
      g.fillStyle = '#0f172a'; g.fillRect(fx - R, fy - R, R * 2, R * 2);
      tag(g, '视野黑暗', fx, fy - 12, R < 95 ? 12 : 14, '#e2e8f0', '700', 'center');
      tag(g, '先点“对光”打开光源', fx, fy + 12, R < 95 ? 8.5 : 10.5, '#cbd5e1', '500', 'center');
    } else {
      var bright = s.aperture === 'big';
      g.fillStyle = bright ? '#fffbea' : '#e9e6d6'; g.fillRect(fx - R, fy - R, R * 2, R * 2);
      var vg = g.createRadialGradient(fx, fy, R * 0.55, fx, fy, R);
      vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, bright ? 'rgba(120,100,40,0.16)' : 'rgba(60,50,20,0.3)');
      g.fillStyle = vg; g.fillRect(fx - R, fy - R, R * 2, R * 2);
      var sharp = clamp(1 - Math.abs(s.focus - focusTarget(s)) / 2.4, 0, 1);
      g.save();
      g.globalAlpha = 0.3 + 0.7 * sharp;
      try { g.filter = 'blur(' + ((1 - sharp) * 7).toFixed(1) + 'px)'; } catch (e) {}
      if (s.objective === 'high') drawHighCell(g, fx, fy, R, s, t); else drawLowCells(g, fx, fy, R, s, t);
      g.restore();
      if (sharp < 0.9) { g.fillStyle = 'rgba(255,251,234,' + ((1 - sharp) * 0.38).toFixed(2) + ')'; g.fillRect(fx - R, fy - R, R * 2, R * 2); }
      if (sharp >= 0.85) {
        if (s.objective === 'high') drawCellLabels(g, fx, fy, R, s);
        tag(g, s.specimen === 'plant' ? '植物细胞' : '动物细胞', fx, fy + R - 14, R < 95 ? 9 : 10.5, s.specimen === 'plant' ? '#15803d' : '#be185d', '800', 'center');
      } else {
        tag(g, '物像模糊', fx, fy - R + 18, R < 95 ? 9.5 : 11, '#92400e', '700', 'center');
      }
    }
    g.restore();
    g.strokeStyle = '#1e293b'; g.lineWidth = 3; g.beginPath(); g.arc(fx, fy, R + 4, 0, Math.PI * 2); g.stroke();
  }
  EX.exp6 = {
    init: function (container, ctx) {
      var prevObj = 'low', prevSpec = 'plant';
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 340,
          ariaLabel: '显微镜与圆形视野：对光、换物镜、调焦，比较植物细胞和动物细胞的结构',
          draw: function (g, w, h, s, t, api) {
            bg(g, w, h, '#f8fafc', '#eef6ff');
            txt(g, '显微镜观察细胞', 14, 18, w < 420 ? 13.5 : 15, '#0f172a', '800');
            txt(g, '先对光，再调焦；换高倍镜后要重新调焦', 14, 36, w < 420 ? 9 : 10.5, '#475569', '500');
            var leftW = w < 420 ? Math.min(122, w * 0.4) : Math.min(220, w * 0.36);
            drawMicroscope(g, leftW, h, s, t);
            var R = Math.max(60, Math.min(126, Math.min((w - leftW) / 2 - 12, (h - 84) / 2)));
            var fx = leftW + (w - leftW) / 2;
            var fy = 58 + R;
            drawFOV(g, fx, fy, R, s, t);
            if (w >= 420) txt(g, '视野 · ' + MICRO[s.specimen].short + ' · ' + (s.objective === 'high' ? '高倍镜 400×' : '低倍镜 100×'), fx, 46, 10.5, '#334155', '700', 'center');
          }
        },
        controls: [
          { type: 'range', id: 'focus', label: '准焦螺旋', min: 0, max: 10, step: 0.1, value: 0 },
          { type: 'buttons', id: 'objective', label: '物镜', value: 'low', options: [
            { label: '低倍镜 10×', value: 'low' }, { label: '高倍镜 40×', value: 'high' }
          ] },
          { type: 'buttons', id: 'specimen', label: '玻片标本', value: 'plant', options: [
            { label: '菠菜叶肉（植物细胞）', value: 'plant' }, { label: '口腔上皮（动物细胞）', value: 'animal' }
          ] },
          { type: 'buttons', id: 'aperture', label: '光圈', value: 'big', options: [
            { label: '大光圈', value: 'big' }, { label: '小光圈', value: 'small' }
          ] }
        ],
        actions: [
          { id: 'lampOn', label: '对光（开灯）', primary: true, run: function (api) { api.set('lamp', 1); api.refresh(); api.toast('光源亮了，视野变明亮。'); } },
          { id: 'lampOff', label: '关闭光源', run: function (api) { api.set('lamp', 0); api.refresh(); } },
          { id: 'reset', label: '恢复初始', run: function (api) {
            prevObj = 'low'; prevSpec = 'plant';
            api.setMany({ focus: 0, objective: 'low', specimen: 'plant', aperture: 'big', lamp: 0, seenLight: 0, seenLow: 0, seenHigh: 0, seenPlant: 0, seenAnimal: 0 });
            api.refresh(); api.toast('已恢复初始状态。');
          } }
        ],
        readouts: [
          { label: '放大倍数', value: function (s, m) { return m.mag; }, unit: '×' },
          { label: '视野亮度', value: function (s, m) { return m.bright; } },
          { label: '清晰度', value: function (s, m) { return Math.round(m.sharp * 100); }, unit: '%' },
          { label: '调焦提示', value: function (s, m) { return m.hint; } },
          { label: '当前标本', value: function (s) { return MICRO[s.specimen].name; } },
          { label: '看到的结构', value: function (s, m) { return m.structures; } }
        ],
        compute: function (s) {
          var target = focusTarget(s);
          var sharp = clamp(1 - Math.abs(s.focus - target) / 2.4, 0, 1);
          var mag = s.objective === 'high' ? 400 : 100;
          var bright = s.lamp !== 1 ? '黑暗' : (s.aperture === 'big' ? '明亮' : '较暗');
          var hint = s.lamp !== 1 ? '先点“对光”打开光源' : (sharp >= 0.85 ? '物像清晰，可以观察细胞结构' : (sharp >= 0.5 ? '快清晰了，再轻轻微调准焦螺旋' : '物像模糊，继续转动准焦螺旋'));
          var structures = s.lamp !== 1 ? '视野黑暗，看不到结构' : (sharp < 0.85 ? '物像模糊，调清晰后再观察' : (s.specimen === 'plant' ? '细胞壁、细胞膜、细胞质、细胞核、液泡、叶绿体、线粒体' : '细胞膜、细胞质、细胞核、线粒体'));
          return { target: target, sharp: sharp, mag: mag, bright: bright, hint: hint, structures: structures };
        },
        tasks: [
          { id: 't1', label: '完成对光：打开光源并选用大光圈，看到明亮视野', test: function (s) { return s.seenLight === 1; } },
          { id: 't2', label: '用低倍镜调出清晰的细胞图像', test: function (s) { return s.seenLow === 1; } },
          { id: 't3', label: '换用高倍镜并重新调焦，看清细胞结构', test: function (s) { return s.seenHigh === 1; } },
          { id: 't4', label: '分别看清植物细胞和动物细胞，比较它们结构的不同', test: function (s) { return s.seenPlant === 1 && s.seenAnimal === 1; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        onState: function (api) {
          var s = api.state, m = api.metrics;
          if (s.lamp === 1 && s.aperture === 'big') s.seenLight = 1;
          if (m.sharp >= 0.85) {
            if (s.objective === 'low') s.seenLow = 1;
            if (s.objective === 'high') s.seenHigh = 1;
            if (s.specimen === 'plant') s.seenPlant = 1;
            if (s.specimen === 'animal') s.seenAnimal = 1;
          }
          if (s.objective !== prevObj) {
            prevObj = s.objective;
            if (s.objective === 'high') api.toast('换上高倍物镜：视野变暗、细胞变大，需要重新调焦。');
            else api.toast('换回低倍物镜：视野变亮，看到的细胞变多。');
          }
          if (s.specimen !== prevSpec) {
            prevSpec = s.specimen;
            api.toast('换上了' + MICRO[s.specimen].name + '，重新调焦看清它的结构。');
          }
        },
        initial: { lamp: 0, seenLight: 0, seenLow: 0, seenHigh: 0, seenPlant: 0, seenAnimal: 0 },
        labels: { controls: '显微镜操作台', readouts: '观察读数', tasks: '实验任务' },
        note: '显微镜的放大倍数 = 目镜倍数 × 物镜倍数。对光时要看到明亮视野；换高倍镜后视野会变暗、细胞变大，需要重新调焦。植物细胞有细胞壁、液泡和叶绿体，动物细胞没有这些结构。'
      });
    }
  };
  /* ============================================================
     实验 7 · 细胞分裂与结构层次（从细胞到生物体）
     ============================================================ */
  var HIER_COLORS = {
    '细胞': { bg: '#dbeafe', line: '#2563eb', text: '#1d4ed8' },
    '组织': { bg: '#d1fae5', line: '#059669', text: '#047857' },
    '器官': { bg: '#ffedd5', line: '#ea580c', text: '#c2410c' },
    '系统': { bg: '#ede9fe', line: '#7c3aed', text: '#6d28d9' },
    '动物体': { bg: '#fee2e2', line: '#dc2626', text: '#b91c1c' },
    '植物体': { bg: '#fee2e2', line: '#dc2626', text: '#b91c1c' }
  };
  var HIER_LEVELS = { animal: ['细胞', '组织', '器官', '系统', '动物体'], plant: ['细胞', '组织', '器官', '植物体'] };
  var HIER_TRAY = { animal: ['组织', '动物体', '细胞', '系统', '器官'], plant: ['系统', '器官', '植物体', '细胞', '组织'] };
  function divisionStage(p) {
    if (p < 25) return { i: 0, name: '① 染色体复制', text: '细胞生长，染色体复制，每条染色体上出现两条染色单体。' };
    if (p < 50) return { i: 1, name: '② 排列到中央', text: '染色体排列到细胞中央，准备平均分开。' };
    if (p < 75) return { i: 2, name: '③ 平均分向两极', text: '两条染色单体分开，分别移向细胞的两极。' };
    return { i: 3, name: '④ 缢裂成两个细胞', text: '细胞质从中间缢裂，形成两个新细胞。' };
  }
  function drawChromX(g, x, y, size, color, alpha) {
    g.save(); g.globalAlpha *= alpha;
    g.strokeStyle = color; g.lineWidth = Math.max(3, size * 0.55); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - size, y - size); g.lineTo(x + size, y + size); g.stroke();
    g.beginPath(); g.moveTo(x + size, y - size); g.lineTo(x - size, y + size); g.stroke();
    D.circle(g, x, y, Math.max(1.8, size * 0.32), '#ffffff', color, 1.2);
    g.restore();
  }
  function drawRod(g, x, y, size, color, alpha) {
    g.save(); g.globalAlpha *= alpha;
    g.strokeStyle = color; g.lineWidth = Math.max(3, size * 0.5); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - size); g.lineTo(x, y + size); g.stroke();
    D.circle(g, x, y, Math.max(1.6, size * 0.3), '#ffffff', color, 1.2);
    g.restore();
  }
  function drawSquiggle(g, x, y, size, color, alpha) {
    g.save(); g.globalAlpha *= alpha; g.strokeStyle = color; g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath();
    for (var i = 0; i <= 10; i++) {
      var px = x - size + (size * 2 * i) / 10;
      var py = y + Math.sin(i * 1.6) * size * 0.4;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke(); g.restore();
  }
  function drawDivision(g, w, h, s, t) {
    g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, h);
    var p = clamp(s.phase, 0, 100);
    var info = divisionStage(p);
    txt(g, '细胞分裂（示意）', 14, 20, w < 420 ? 13.5 : 15, '#0f172a', '800');
    txt(g, '染色体先复制，再平均分配，新细胞与原细胞的遗传物质相同', 14, 38, w < 420 ? 8.5 : 10, '#475569', '500');
    var names = ['① 复制', '② 排列', '③ 分向两极', '④ 缢裂'];
    var cw = (w - 28 - 18) / 4;
    for (var i = 0; i < 4; i++) {
      var x = 14 + i * (cw + 6);
      rr(g, x, 52, cw, 24, 12, i === info.i ? '#dbeafe' : '#ffffff', i === info.i ? '#2563eb' : '#e2e8f0', i === info.i ? 2 : 1);
      txt(g, names[i], x + cw / 2, 64, w < 420 ? 9 : 10.5, i === info.i ? '#1d4ed8' : '#64748b', '700', 'center');
    }
    var cx = w / 2, cy = h * 0.57;
    var r = clamp(w * 0.16, 46, 80);
    var e = clamp((p - 72) / 28, 0, 1);
    var rx = r * (1 + 0.5 * e), ry = r * (1 - 0.08 * e);
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = '#eff6ff'; g.fill(); g.strokeStyle = '#2563eb'; g.lineWidth = 3; g.stroke();
    if (e > 0.02) {
      var depth = e * ry * 1.08;
      g.beginPath();
      g.moveTo(cx - rx * 0.4, cy - ry - 6);
      g.quadraticCurveTo(cx - rx * 0.12, cy - ry + depth * 0.5, cx, cy - ry + depth);
      g.quadraticCurveTo(cx + rx * 0.12, cy - ry + depth * 0.5, cx + rx * 0.4, cy - ry - 6);
      g.closePath(); g.fillStyle = '#f8fafc'; g.fill();
      g.beginPath();
      g.moveTo(cx - rx * 0.4, cy + ry + 6);
      g.quadraticCurveTo(cx - rx * 0.12, cy + ry - depth * 0.5, cx, cy + ry - depth);
      g.quadraticCurveTo(cx + rx * 0.12, cy + ry - depth * 0.5, cx + rx * 0.4, cy + ry + 6);
      g.closePath(); g.fillStyle = '#f8fafc'; g.fill();
      g.save(); g.strokeStyle = '#2563eb'; g.lineWidth = 2.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - rx * 0.4, cy - ry + 2); g.quadraticCurveTo(cx - rx * 0.12, cy - ry + depth * 0.5, cx, cy - ry + depth); g.stroke();
      g.beginPath(); g.moveTo(cx + rx * 0.4, cy - ry + 2); g.quadraticCurveTo(cx + rx * 0.12, cy - ry + depth * 0.5, cx, cy - ry + depth); g.stroke();
      g.beginPath(); g.moveTo(cx - rx * 0.4, cy + ry - 2); g.quadraticCurveTo(cx - rx * 0.12, cy + ry - depth * 0.5, cx, cy + ry - depth); g.stroke();
      g.beginPath(); g.moveTo(cx + rx * 0.4, cy + ry - 2); g.quadraticCurveTo(cx + rx * 0.12, cy + ry - depth * 0.5, cx, cy + ry - depth); g.stroke();
      g.restore();
    }
    var rep = clamp((p - 8) / 12, 0, 1);
    var align = clamp((p - 25) / 10, 0, 1);
    var sep = clamp((p - 50) / 18, 0, 1);
    var nuc1 = p < 42 ? 1 - clamp((p - 30) / 12, 0, 1) : 0;
    var nuc2 = p >= 70 ? clamp((p - 70) / 8, 0, 1) : 0;
    if (nuc1 > 0.02) D.circle(g, cx, cy, r * 0.44, 'rgba(196,181,253,' + (0.28 * nuc1).toFixed(2) + ')', 'rgba(124,58,237,' + (0.75 * nuc1).toFixed(2) + ')', 2);
    if (nuc2 > 0.02) {
      D.circle(g, cx - r * 0.52, cy, r * 0.33, 'rgba(196,181,253,' + (0.3 * nuc2).toFixed(2) + ')', 'rgba(124,58,237,' + (0.75 * nuc2).toFixed(2) + ')', 2);
      D.circle(g, cx + r * 0.52, cy, r * 0.33, 'rgba(196,181,253,' + (0.3 * nuc2).toFixed(2) + ')', 'rgba(124,58,237,' + (0.75 * nuc2).toFixed(2) + ')', 2);
    }
    var colors = ['#dc2626', '#dc2626', '#2563eb', '#2563eb'];
    var scatter = [[-0.3, -0.22], [0.28, -0.2], [-0.24, 0.24], [0.3, 0.22]];
    if (p < 50) {
      for (var k = 0; k < 4; k++) {
        var sx0 = cx + scatter[k][0] * r, sy0 = cy + scatter[k][1] * r;
        var ax = cx, ay = cy + (k - 1.5) * r * 0.22;
        var px = sx0 + (ax - sx0) * align, py = sy0 + (ay - sy0) * align;
        px += Math.sin(t * 1.6 + k) * (p >= 25 ? 1.2 : 0);
        if (rep < 1) drawSquiggle(g, px, py, r * 0.12, colors[k], 1 - rep);
        if (rep > 0) drawChromX(g, px, py, r * 0.085 * (0.55 + 0.45 * rep), colors[k], rep);
      }
    } else {
      for (var q = 0; q < 4; q++) {
        var baseY = cy + (q - 1.5) * r * 0.22;
        var ty2 = cy + (q - 1.5) * r * 0.17;
        var lx0 = cx - r * 0.04, lx1 = cx - r * 0.52 + (q % 2 ? r * 0.06 : -r * 0.06);
        var rx0 = cx + r * 0.04, rx1 = cx + r * 0.52 + (q % 2 ? r * 0.06 : -r * 0.06);
        drawRod(g, lx0 + (lx1 - lx0) * sep, baseY + (ty2 - baseY) * sep, r * 0.1, colors[q], 1);
        drawRod(g, rx0 + (rx1 - rx0) * sep, baseY + (ty2 - baseY) * sep, r * 0.1, colors[q], 1);
      }
    }
    var fs = w < 420 ? 9 : 10.5;
    tag(g, '细胞膜', cx - rx - 4, cy, fs, '#1d4ed8', '700', 'right');
    if (p < 32) tag(g, '细胞核', cx + r * 0.5, cy - r * 0.5, fs, '#5b21b6', '700', 'left');
    if (p >= 25 && p < 50) tag(g, '染色体', cx + r * 0.42, cy + r * 0.36, fs, '#b91c1c', '700', 'left');
    wrap(g, info.text, w / 2, h - 34, w - 32, 15, w < 420 ? 9.5 : 11, '#475569', '600', 'center');
    txt(g, '示意：4 条染色体，红、蓝各一对', w / 2, h - 14, w < 420 ? 8 : 9, '#94a3b8', '500', 'center');
  }
  function drawHierarchy(g, w, h, s, t, hits) {
    g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, h);
    var animal = s.body !== 'plant';
    var levels = HIER_LEVELS[animal ? 'animal' : 'plant'];
    var tray = HIER_TRAY[animal ? 'animal' : 'plant'];
    var placed = s.placed ? s.placed.split(',') : [];
    var n = levels.length;
    txt(g, '结构层次组装台', 14, 20, w < 420 ? 13.5 : 15, '#0f172a', '800');
    txt(g, '点击下方卡片，按“从低到高”的顺序拼出' + (animal ? '动物体' : '植物体') + '的结构层次', 14, 38, w < 420 ? 8.5 : 10, '#475569', '500');
    var margin = 12, gap = 8;
    var slotW = (w - margin * 2 - gap * (n - 1)) / n;
    var slotH = 58, sy = 96;
    for (var i = 0; i < n; i++) {
      var x = margin + i * (slotW + gap);
      txt(g, '第 ' + (i + 1) + ' 层', x + slotW / 2, sy - 13, w < 420 ? 8.5 : 10, '#64748b', '600', 'center');
      var token = placed[i];
      if (token) {
        var c = HIER_COLORS[token] || HIER_COLORS['细胞'];
        rr(g, x, sy, slotW, slotH, 12, c.bg, c.line, 2);
        txt(g, token, x + slotW / 2, sy + slotH / 2, slotW < 62 ? 10.5 : 13.5, c.text, '800', 'center');
      } else {
        rr(g, x, sy, slotW, slotH, 12, '#ffffff', '#e2e8f0', 1.2);
        rrDash(g, x, sy, slotW, slotH, 12, '#cbd5e1', 1.5, [5, 4]);
        txt(g, '?', x + slotW / 2, sy + slotH / 2, 16, '#cbd5e1', '700', 'center');
      }
      if (i < n - 1) txt(g, '›', x + slotW + gap / 2, sy + slotH / 2, 16, '#94a3b8', '700', 'center');
    }
    var remaining = [];
    for (var j = 0; j < tray.length; j++) if (placed.indexOf(tray[j]) === -1) remaining.push(tray[j]);
    txt(g, '待放入的卡片（点击卡片，放入下一层）', margin, 190, w < 420 ? 9 : 10.5, '#64748b', '600', 'left');
    var tw = (w - margin * 2 - gap * 4) / 5;
    var th = 46, ty = 204;
    for (var k = 0; k < remaining.length; k++) {
      var tok = remaining[k];
      var tx = margin + k * (tw + gap);
      var cc = HIER_COLORS[tok] || HIER_COLORS['细胞'];
      var distractor = (!animal && tok === '系统');
      rr(g, tx, ty, tw, th, 12, distractor ? '#f1f5f9' : cc.bg, distractor ? '#cbd5e1' : cc.line, distractor ? 1.2 : 1.8);
      txt(g, tok, tx + tw / 2, ty + th / 2, tw < 62 ? 10.5 : 13.5, distractor ? '#94a3b8' : cc.text, '800', 'center');
      hits.push({ x: tx, y: ty, w: tw, h: th, kind: 'token', value: tok });
    }
    var py = 270;
    rr(g, margin, py, w - margin * 2, 68, 12, '#ffffff', '#e2e8f0', 1.2);
    if (placed.length === n) {
      var doneMsg = animal ? '✓ 细胞 → 组织 → 器官 → 系统 → 动物体' : '✓ 细胞 → 组织 → 器官 → 植物体';
      txt(g, doneMsg, w / 2, py + 22, w < 420 ? 10.5 : 12.5, '#047857', '800', 'center');
      txt(g, animal ? '例如：上皮组织 → 胃 → 消化系统 → 人体' : '植物体没有系统这一层次', w / 2, py + 46, w < 420 ? 9 : 11, '#475569', '600', 'center');
    } else {
      txt(g, '已放入 ' + placed.length + ' / ' + n + ' 层', w / 2, py + 22, w < 420 ? 10.5 : 12, '#334155', '700', 'center');
      var tip = placed.length === 0 ? '生物体是由什么构成的？先放第一层。' : ('已经放了“' + placed[placed.length - 1] + '”，它的下一层是什么？');
      txt(g, tip, w / 2, py + 46, w < 420 ? 9 : 11, '#64748b', '600', 'center');
    }
  }
  EX.exp7 = {
    init: function (container, ctx) {
      var hits = [];
      var prevBody = 'animal', prevView = 'division';
      var lastT = 0;
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 360,
          ariaLabel: '细胞分裂过程与动植物体结构层次组装示意图',
          draw: function (g, w, h, s, t, api) {
            hits.length = 0;
            if (s.view === 'hierarchy') drawHierarchy(g, w, h, s, t, hits);
            else drawDivision(g, w, h, s, t);
          }
        },
        controls: [
          { type: 'buttons', id: 'view', label: '实验场景', value: 'division', options: [
            { label: '细胞分裂', value: 'division' }, { label: '结构层次组装', value: 'hierarchy' }
          ] },
          { type: 'buttons', id: 'body', label: '组装对象', value: 'animal', options: [
            { label: '动物体', value: 'animal' }, { label: '植物体', value: 'plant' }
          ] },
          { type: 'range', id: 'phase', label: '分裂时间轴', min: 0, max: 100, step: 1, value: 0, unit: '%' },
          { type: 'buttons', id: 'play', label: '分裂演示', value: 0, options: [
            { label: '▶ 自动播放', value: 1 }, { label: '⏸ 暂停', value: 0 }
          ] }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) {
            prevBody = 'animal'; prevView = 'division'; lastT = 0;
            api.setMany({ view: 'division', body: 'animal', phase: 0, play: 0, placed: '', maxPhase: 0, doneAnimal: 0, donePlant: 0 });
            api.refresh(); api.toast('已恢复初始状态。');
          } }
        ],
        readouts: [
          { label: '当前场景', value: function (s) { return s.view === 'hierarchy' ? '结构层次组装' : '细胞分裂'; } },
          { label: '分裂阶段', value: function (s, m) { return m.stage; } },
          { label: '分裂进度', value: function (s, m) { return m.phase; }, unit: '%' },
          { label: '组装进度', value: function (s, m) { return m.hier; } },
          { label: '实验记录', value: function (s, m) { return m.record; } }
        ],
        compute: function (s) {
          var animal = s.body !== 'plant';
          var levels = HIER_LEVELS[animal ? 'animal' : 'plant'];
          var placed = s.placed ? s.placed.split(',') : [];
          var phase = Math.round(clamp(s.phase, 0, 100));
          return {
            stage: s.view === 'division' ? divisionStage(phase).name : '切到“细胞分裂”查看',
            phase: phase,
            hier: (animal ? '动物体 ' : '植物体 ') + placed.length + ' / ' + levels.length + ' 层',
            record: (s.maxPhase >= 95 ? '分裂过程 ✓' : '分裂过程 ○') + ' · ' + (s.doneAnimal === 1 ? '动物体 ✓' : '动物体 ○') + ' · ' + (s.donePlant === 1 ? '植物体 ✓' : '植物体 ○')
          };
        },
        tasks: [
          { id: 't1', label: '拖动时间轴或自动播放，观察细胞分裂的完整过程', test: function (s) { return s.maxPhase >= 95; } },
          { id: 't2', label: '按从低到高的顺序，把动物体的结构层次拼完整', test: function (s) { return s.doneAnimal === 1; } },
          { id: 't3', label: '拼出植物体的结构层次，并注意植物没有系统这一层', test: function (s) { return s.donePlant === 1; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        animate: function (api, t) {
          var s = api.state;
          if (lastT === 0) lastT = t;
          var dt = Math.min(0.08, Math.max(0, t - lastT));
          lastT = t;
          if (s.view !== 'division' || s.play !== 1) return;
          var np = Math.min(100, s.phase + dt * 16);
          var ni = Math.floor(np);
          if (ni > s.phase) {
            api.set('phase', ni);
            if (s.phase > s.maxPhase) s.maxPhase = s.phase;
          }
          if (np >= 100) api.set('play', 0);
        },
        onState: function (api) {
          var s = api.state;
          if (s.phase > s.maxPhase) s.maxPhase = s.phase;
          if (s.play === 1 && s.phase >= 100) api.set('phase', 0);
          if (s.body !== prevBody) { prevBody = s.body; s.placed = ''; api.refresh(); }
          if (s.view !== prevView) {
            prevView = s.view;
            if (s.view === 'hierarchy' && s.play === 1) api.set('play', 0);
          }
        },
        setup: function (api) {
          bindClicks(api, hits, function (h) {
            if (h.kind !== 'token') return;
            var s = api.state;
            var animal = s.body !== 'plant';
            var levels = HIER_LEVELS[animal ? 'animal' : 'plant'];
            var placed = s.placed ? s.placed.split(',') : [];
            var next = levels[placed.length];
            if (h.value === next) {
              placed.push(h.value);
              s.placed = placed.join(',');
              if (placed.length === levels.length) {
                if (animal) s.doneAnimal = 1; else s.donePlant = 1;
              }
              api.refresh();
              if (placed.length === levels.length) api.toast(animal ? '动物体的结构层次拼好啦！' : '植物体的结构层次拼好啦！');
            } else if (!animal && h.value === '系统') {
              api.toast('植物体没有系统这一层次，再想想该放哪张卡片。');
            } else {
              api.toast(placed.length ? ('“' + placed[placed.length - 1] + '”之后应该放什么呢？') : '生物体是由什么构成的呢？');
            }
          });
        },
        initial: { view: 'division', body: 'animal', play: 0, phase: 0, placed: '', maxPhase: 0, doneAnimal: 0, donePlant: 0 },
        labels: { controls: '实验控制', readouts: '观察读数', tasks: '实验任务' },
        note: '细胞分裂时，染色体先复制再平均分配，新细胞与原细胞的染色体数目和遗传物质相同。细胞分化形成组织：动物体的结构层次是细胞→组织→器官→系统→动物体；植物体由细胞→组织→器官→植物体直接构成，没有系统这一层次。'
      });
    }
  };
  /* ============================================================
     实验 8 · 植物类群检索（藻类与植物的类群）
     ============================================================ */
  var PLANT_GROUPS = ['藻类', '苔藓植物', '蕨类植物', '裸子植物', '被子植物'];
  var PLANT_GROUP_STYLE = {
    '藻类': { bg: '#d1fae5', line: '#059669', text: '#047857' },
    '苔藓植物': { bg: '#dcfce7', line: '#16a34a', text: '#15803d' },
    '蕨类植物': { bg: '#ccfbf1', line: '#0d9488', text: '#0f766e' },
    '裸子植物': { bg: '#fef3c7', line: '#b45309', text: '#92400e' },
    '被子植物': { bg: '#fce7f3', line: '#db2777', text: '#be185d' }
  };
  var PLANTS = [
    { id: 'shuimian', name: '水绵', group: '藻类', traits: '无根、茎、叶的分化；生活在水中；用孢子繁殖', hint: '水绵全身都能吸收水分和无机盐，没有根、茎、叶的分化。' },
    { id: 'huluxian', name: '葫芦藓', group: '苔藓植物', traits: '有茎和叶、假根；无输导组织；用孢子繁殖', hint: '葫芦藓有茎和叶，但没有真正的根，也没有输导组织。' },
    { id: 'shenjue', name: '肾蕨', group: '蕨类植物', traits: '有根、茎、叶和输导组织；用孢子繁殖', hint: '肾蕨有真正的根、茎、叶，体内有输导组织，但用孢子繁殖。' },
    { id: 'yousong', name: '油松', group: '裸子植物', traits: '有种子；种子裸露，无果皮包被', hint: '油松的种子长在球果里，种子外面没有果皮包被，是裸子植物。' },
    { id: 'tao', name: '桃', group: '被子植物', traits: '有种子；种子外有果皮包被，形成果实', hint: '桃的种子被果皮包在里面，形成果实，是被子植物。' }
  ];
  function plantById(id) {
    for (var i = 0; i < PLANTS.length; i++) if (PLANTS[i].id === id) return PLANTS[i];
    return PLANTS[0];
  }
  function drawPlantIcon(g, id, x, y, s) {
    g.save();
    if (id === 'shuimian') {
      g.lineCap = 'round';
      for (var k = 0; k < 3; k++) {
        g.beginPath(); g.strokeStyle = '#16a34a'; g.lineWidth = Math.max(2, s * 0.1);
        var yy = y - s * 0.5 + k * s * 0.5;
        g.moveTo(x - s * 0.8, yy);
        g.bezierCurveTo(x - s * 0.35, yy - s * 0.42, x + s * 0.2, yy + s * 0.42, x + s * 0.8, yy);
        g.stroke();
      }
      for (var d = 0; d < 7; d++) D.circle(g, x - s * 0.65 + d * s * 0.22, y + Math.sin(d * 1.6) * s * 0.28, Math.max(1.2, s * 0.055), '#86efac');
    } else if (id === 'huluxian') {
      D.line(g, x, y + s * 0.85, x, y - s * 0.35, '#15803d', Math.max(2, s * 0.1));
      for (var i = 0; i < 4; i++) {
        var ly = y + s * 0.15 - i * s * 0.28;
        var dir = i % 2 ? 1 : -1;
        g.save(); g.translate(x + dir * s * 0.24, ly); g.rotate(dir * 0.55);
        g.beginPath(); g.ellipse(0, 0, s * 0.36, s * 0.14, 0, 0, Math.PI * 2);
        g.fillStyle = '#4ade80'; g.fill(); g.strokeStyle = '#15803d'; g.lineWidth = 1; g.stroke(); g.restore();
      }
      D.line(g, x, y - s * 0.35, x, y - s * 0.68, '#15803d', 2);
      g.beginPath(); g.ellipse(x, y - s * 0.82, s * 0.16, s * 0.24, 0.3, 0, Math.PI * 2);
      g.fillStyle = '#fbbf24'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1.2; g.stroke();
    } else if (id === 'shenjue') {
      g.strokeStyle = '#15803d'; g.lineWidth = Math.max(2, s * 0.09); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y + s * 0.9); g.quadraticCurveTo(x - s * 0.12, y, x + s * 0.28, y - s * 0.9); g.stroke();
      for (var j = 0; j < 6; j++) {
        var u = 0.18 + j * 0.14;
        var px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * (x - s * 0.12) + u * u * (x + s * 0.28);
        var py = (1 - u) * (1 - u) * (y + s * 0.9) + 2 * (1 - u) * u * y + u * u * (y - s * 0.9);
        var len = s * (0.42 - j * 0.035);
        D.line(g, px, py, px - len, py - len * 0.35, '#16a34a', Math.max(2, s * 0.1));
        D.line(g, px, py, px + len, py - len * 0.35, '#16a34a', Math.max(2, s * 0.1));
      }
    } else if (id === 'yousong') {
      D.line(g, x, y + s * 0.9, x, y - s * 0.2, '#92400e', Math.max(3, s * 0.16));
      g.beginPath(); g.moveTo(x, y - s * 0.95); g.lineTo(x - s * 0.5, y - s * 0.35); g.lineTo(x + s * 0.5, y - s * 0.35); g.closePath(); g.fillStyle = '#15803d'; g.fill();
      g.beginPath(); g.moveTo(x, y - s * 0.65); g.lineTo(x - s * 0.62, y + s * 0.02); g.lineTo(x + s * 0.62, y + s * 0.02); g.closePath(); g.fillStyle = '#16a34a'; g.fill();
      g.beginPath(); g.moveTo(x, y - s * 0.35); g.lineTo(x - s * 0.72, y + s * 0.38); g.lineTo(x + s * 0.72, y + s * 0.38); g.closePath(); g.fillStyle = '#22c55e'; g.fill();
      g.beginPath(); g.ellipse(x + s * 0.52, y + s * 0.18, s * 0.16, s * 0.24, 0.4, 0, Math.PI * 2); g.fillStyle = '#b45309'; g.fill();
    } else if (id === 'tao') {
      g.strokeStyle = '#92400e'; g.lineWidth = Math.max(2, s * 0.11); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - s * 0.75, y + s * 0.55); g.quadraticCurveTo(x - s * 0.2, y + s * 0.1, x + s * 0.15, y - s * 0.25); g.stroke();
      g.save(); g.translate(x - s * 0.42, y + s * 0.2); g.rotate(-0.7); g.beginPath(); g.ellipse(0, 0, s * 0.38, s * 0.14, 0, 0, Math.PI * 2); g.fillStyle = '#4ade80'; g.fill(); g.restore();
      g.save(); g.translate(x + s * 0.2, y - s * 0.02); g.rotate(0.5); g.beginPath(); g.ellipse(0, 0, s * 0.38, s * 0.14, 0, 0, Math.PI * 2); g.fillStyle = '#22c55e'; g.fill(); g.restore();
      var grd = g.createRadialGradient(x + s * 0.3, y + s * 0.3, s * 0.05, x + s * 0.34, y + s * 0.36, s * 0.55);
      grd.addColorStop(0, '#fecdd3'); grd.addColorStop(0.6, '#fb7185'); grd.addColorStop(1, '#e11d48');
      g.beginPath(); g.arc(x + s * 0.34, y + s * 0.36, s * 0.46, 0, Math.PI * 2); g.fillStyle = grd; g.fill();
      g.strokeStyle = 'rgba(190,18,60,0.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + s * 0.34, y - s * 0.08); g.quadraticCurveTo(x + s * 0.2, y + s * 0.36, x + s * 0.36, y + s * 0.8); g.stroke();
    }
    g.restore();
  }
  function drawSeedZoom(g, w, h, plant, s, t) {
    var ox = 14, oy = 150, ow = w - 28, oh = h - oy - 50;
    rr(g, ox, oy, ow, oh, 14, '#ffffff', '#cbd5e1', 1.5);
    var isSeed = plant.id === 'yousong' || plant.id === 'tao';
    txt(g, (isSeed ? '种子放大镜 · ' : '孢子观察 · ') + plant.name, ox + 14, oy + 20, w < 420 ? 11 : 12.5, '#0f172a', '800');
    if (isSeed) {
      var ix = ox + (w < 420 ? 70 : 100), iy = oy + 84;
      if (plant.id === 'yousong') {
        g.save(); g.translate(ix - 12, iy - 6); g.rotate(-0.25);
        g.beginPath(); g.ellipse(0, 0, 26, 38, 0, 0, Math.PI * 2); g.fillStyle = '#d97706'; g.fill(); g.strokeStyle = '#92400e'; g.lineWidth = 2; g.stroke();
        for (var r = -2; r <= 2; r++) { g.beginPath(); g.moveTo(-22, r * 13); g.quadraticCurveTo(0, r * 13 + 8, 22, r * 13); g.strokeStyle = 'rgba(120,53,15,0.5)'; g.lineWidth = 1.5; g.stroke(); }
        g.restore();
        for (var i = 0; i < 2; i++) {
          g.save(); g.translate(ix + 34 + i * 26, iy + 34 - i * 10); g.rotate(0.5 - i * 0.8);
          g.beginPath(); g.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2); g.fillStyle = '#b45309'; g.fill(); g.strokeStyle = '#78350f'; g.lineWidth = 1.5; g.stroke();
          g.restore();
        }
        tag(g, '种子裸露', ix + 44, iy + 62, w < 420 ? 9 : 10.5, '#92400e', '700', 'center');
      } else {
        g.beginPath(); g.arc(ix - 8, iy - 2, 40, 0, Math.PI * 2); g.fillStyle = '#fda4af'; g.fill(); g.strokeStyle = '#e11d48'; g.lineWidth = 2; g.stroke();
        g.beginPath(); g.arc(ix - 8, iy - 2, 30, 0, Math.PI * 2); g.fillStyle = '#fde68a'; g.fill();
        g.beginPath(); g.ellipse(ix - 8, iy - 2, 14, 19, 0.3, 0, Math.PI * 2); g.fillStyle = '#92400e'; g.fill(); g.strokeStyle = '#78350f'; g.lineWidth = 1.5; g.stroke();
        D.line(g, ix + 16, iy + 24, ix + 42, iy + 44, 'rgba(71,85,105,0.7)', 1, [3, 3]);
        tag(g, '果皮', ix + 50, iy + 48, w < 420 ? 9 : 10.5, '#be185d', '700', 'center');
        D.line(g, ix - 8, iy + 20, ix - 8, iy + 44, 'rgba(71,85,105,0.7)', 1, [3, 3]);
        tag(g, '种子', ix - 8, iy + 54, w < 420 ? 9 : 10.5, '#92400e', '700', 'center');
      }
      var tx = w < 420 ? ox + 138 : ox + 200;
      var tw = w - tx - 22;
      var msg = plant.id === 'yousong' ? '种子裸露，外面没有果皮包被，这样的植物叫裸子植物。' : '种子外有果皮包被，形成果实，这样的植物叫被子植物。';
      wrap(g, msg, tx, oy + 58, tw, 17, w < 420 ? 9.5 : 11, '#475569', '600');
    } else {
      var sx = ox + 60, sy2 = oy + 92;
      for (var k = 0; k < 3; k++) {
        D.circle(g, sx + (k - 1) * 26, sy2 + (k % 2 ? -8 : 6), 14, '#dcfce7', '#16a34a', 1.5);
        for (var d = 0; d < 4; d++) D.circle(g, sx + (k - 1) * 26 + Math.cos(d * 1.7) * 5, sy2 + (k % 2 ? -8 : 6) + Math.sin(d * 1.7) * 5, 1.6, '#16a34a');
      }
      tag(g, '孢子', sx, sy2 + 38, w < 420 ? 9 : 10.5, '#15803d', '700', 'center');
      var tx2 = w < 420 ? ox + 122 : ox + 150;
      wrap(g, '用孢子繁殖，没有种子。藻类、苔藓植物和蕨类植物都靠孢子繁殖。', tx2, oy + 58, w - tx2 - 22, 17, w < 420 ? 9.5 : 11, '#475569', '600');
    }
  }
  EX.exp8 = {
    init: function (container, ctx) {
      var hits = [];
      var pulseGroup = '', pulseAt = 0;
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 360,
          ariaLabel: '植物类群检索台：点击植物卡片，观察特征，再点击类群之家；可用种子放大镜观察油松和桃的种子',
          draw: function (g, w, h, s, t, api) {
            hits.length = 0;
            bg(g, w, h, '#f8fafc', '#f0fdf4');
            txt(g, '植物类群检索台', 14, 18, w < 420 ? 13.5 : 15, '#0f172a', '800');
            txt(g, '先点植物卡片看特征，再点它所属的类群之家', 14, 36, w < 420 ? 8.5 : 10, '#475569', '500');
            var cw = (w - 24 - 4 * 8) / 5;
            for (var i = 0; i < PLANTS.length; i++) {
              var p = PLANTS[i];
              var x = 12 + i * (cw + 8);
              var sel = s.plant === p.id;
              var done = has(s.placed, p.id);
              var bob = Math.sin(t * 1.5 + i) * 1.5;
              rr(g, x, 54 + bob, cw, 90, 12, sel ? '#f0fdf4' : '#ffffff', sel ? '#16a34a' : '#e2e8f0', sel ? 2.5 : 1.2);
              drawPlantIcon(g, p.id, x + cw / 2, 54 + bob + 36, Math.min(24, cw * 0.36));
              txt(g, p.name, x + cw / 2, 54 + bob + 73, cw < 62 ? 9.5 : 12, '#0f172a', '700', 'center');
              if (done) { D.circle(g, x + cw - 11, 54 + bob + 11, 7, '#16a34a'); check(g, x + cw - 11, 54 + bob + 11, 7); }
              hits.push({ x: x, y: 54 + bob, w: cw, h: 90, kind: 'plant', value: p.id });
            }
            var cur = plantById(s.plant);
            if (s.zoom === 'zoom') {
              drawSeedZoom(g, w, h, cur, s, t);
            } else {
              rr(g, 12, 152, w - 24, 48, 12, '#ffffff', '#e2e8f0', 1.2);
              txt(g, cur.name + '的特征', 22, 167, w < 420 ? 9.5 : 11, '#0f172a', '700');
              txt(g, cur.traits, 22, 185, w < 420 ? 8.8 : 10, '#475569', '500');
              txt(g, '类群之家（点击把当前植物送进去）', 14, 210, w < 420 ? 9 : 10.5, '#64748b', '600');
              for (var gi = 0; gi < PLANT_GROUPS.length; gi++) {
                var gname = PLANT_GROUPS[gi];
                var gs = PLANT_GROUP_STYLE[gname];
                var gx = 12 + gi * (cw + 8);
                var count = 0;
                for (var q = 0; q < PLANTS.length; q++) if (PLANTS[q].group === gname && has(s.placed, PLANTS[q].id)) count++;
                var glowing = pulseGroup === gname && (Date.now() - pulseAt) < 1000;
                g.save();
                if (glowing) { g.shadowColor = gs.line; g.shadowBlur = 14; }
                rr(g, gx, 220, cw, 86, 12, gs.bg, gs.line, glowing ? 2.5 : 1.2);
                g.restore();
                var hx = gx + cw / 2, hy = 242;
                g.beginPath(); g.moveTo(hx, hy - 12); g.lineTo(hx - 14, hy); g.lineTo(hx + 14, hy); g.closePath(); g.fillStyle = gs.line; g.fill();
                g.fillStyle = '#ffffff'; g.fillRect(hx - 10, hy, 20, 12);
                g.strokeStyle = gs.line; g.lineWidth = 1.2; g.strokeRect(hx - 10, hy, 20, 12);
                txt(g, gname, gx + cw / 2, 276, cw < 62 ? 8.5 : 11, gs.text, '800', 'center');
                txt(g, count ? ('✓ ' + count + ' 株') : '0 株', gx + cw / 2, 293, cw < 62 ? 8.5 : 9.5, count ? gs.text : '#94a3b8', '600', 'center');
                hits.push({ x: gx, y: 220, w: cw, h: 86, kind: 'group', value: gname });
              }
            }
            txt(g, '提示：先看有无根、茎、叶的分化，再看有无种子和果皮。', 14, 336, w < 420 ? 8.5 : 9.8, '#64748b', '500');
          }
        },
        controls: [
          { type: 'select', id: 'plant', label: '当前植物', value: 'shuimian', options: [
            { label: '水绵', value: 'shuimian' }, { label: '葫芦藓', value: 'huluxian' }, { label: '肾蕨', value: 'shenjue' },
            { label: '油松', value: 'yousong' }, { label: '桃', value: 'tao' }
          ] },
          { type: 'buttons', id: 'zoom', label: '种子观察', value: 'normal', options: [
            { label: '普通视角', value: 'normal' }, { label: '种子放大镜', value: 'zoom' }
          ] }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) {
            pulseGroup = ''; pulseAt = 0;
            api.setMany({ plant: 'shuimian', zoom: 'normal', placed: '', zoomSeen: '' });
            api.refresh(); api.toast('已恢复初始状态。');
          } }
        ],
        readouts: [
          { label: '当前植物', value: function (s) { return plantById(s.plant).name; } },
          { label: '主要特征', value: function (s) { return plantById(s.plant).traits; } },
          { label: '已归类', value: function (s, m) { return m.placedN + ' / 5'; }, unit: '种' },
          { label: '放大镜观察', value: function (s, m) { return m.zoomText; } },
          { label: '检索思路', value: function (s) { return s.zoom === 'zoom' ? '看种子外面有没有果皮包被' : '先看有无根、茎、叶的分化，再看有无种子'; } }
        ],
        compute: function (s) {
          var zs = s.zoomSeen ? s.zoomSeen.split(',') : [];
          var names = [];
          for (var i = 0; i < zs.length; i++) names.push(plantById(zs[i]).name);
          return { placedN: countList(s.placed), zoomText: names.length ? names.join('、') + ' 的种子' : '还没用放大镜观察' };
        },
        tasks: [
          { id: 't1', label: '把水绵和葫芦藓送进各自的类群', test: function (s) { return has(s.placed, 'shuimian') && has(s.placed, 'huluxian'); } },
          { id: 't2', label: '把肾蕨、油松、桃送进各自的类群', test: function (s) { return has(s.placed, 'shenjue') && has(s.placed, 'yousong') && has(s.placed, 'tao'); } },
          { id: 't3', label: '用“种子放大镜”分别观察油松和桃的种子', test: function (s) { return has(s.zoomSeen, 'yousong') && has(s.zoomSeen, 'tao'); } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        onState: function (api) {
          var s = api.state;
          if (s.zoom === 'zoom' && (s.plant === 'yousong' || s.plant === 'tao')) {
            var z = add(s.zoomSeen, s.plant);
            if (z !== s.zoomSeen) s.zoomSeen = z;
          }
        },
        setup: function (api) {
          bindClicks(api, hits, function (h) {
            var s = api.state;
            if (h.kind === 'plant') { api.set('plant', h.value); api.refresh(); return; }
            if (h.kind === 'group') {
              var p = plantById(s.plant);
              if (has(s.placed, p.id)) { api.toast('这株植物已经找到类群啦，换一株试试。'); return; }
              if (p.group === h.value) {
                s.placed = add(s.placed, p.id);
                pulseGroup = h.value; pulseAt = Date.now();
                api.refresh();
                api.toast('✓ ' + p.name + '：' + p.hint);
              } else {
                api.toast('再对照一下特征：' + p.hint);
              }
            }
          });
        },
        initial: { plant: 'shuimian', zoom: 'normal', placed: '', zoomSeen: '' },
        labels: { controls: '检索工具', readouts: '检索记录', tasks: '实验任务' },
        note: '藻类没有根、茎、叶的分化；苔藓植物有茎和叶，但没有真正的根和输导组织；蕨类植物有根、茎、叶和输导组织；它们都用孢子繁殖。种子植物包括裸子植物（种子裸露）和被子植物（种子外有果皮包被）。'
      });
    }
  };
  /* ============================================================
     实验 9 · 动物类群检索（动物的类群）
     ============================================================ */
  var ANIMALS = [
    { id: 'qiuyin', name: '蚯蚓', icon: '🪱', spine: false, group: '环节动物', body: '身体分节，体表湿润', breath: '靠湿润的体壁呼吸', other: '有刚毛，协助运动', hint: '蚯蚓没有脊柱，身体由许多相似的体节构成，靠湿润的体壁呼吸。' },
    { id: 'huangchong', name: '蝗虫', icon: '🦗', spine: false, group: '节肢动物', body: '体表有外骨骼', breath: '用气管呼吸', other: '足和触角分节', hint: '蝗虫没有脊柱，体表有外骨骼，足和触角分节，用气管呼吸。' },
    { id: 'woniu', name: '蜗牛', icon: '🐌', spine: false, group: '软体动物', body: '身体柔软，有外套膜和贝壳', breath: '用鳃或肺呼吸', other: '用腹足运动', hint: '蜗牛没有脊柱，身体柔软，外面有外套膜和贝壳。' },
    { id: 'haixing', name: '海星', icon: '⭐', spine: false, group: '棘皮动物', body: '体表有棘，辐射对称', breath: '用皮鳃呼吸', other: '生活在海中', hint: '海星没有脊柱，体表有棘，身体呈辐射对称。' },
    { id: 'jiyu', name: '鲫鱼', icon: '🐟', spine: true, group: '鱼类', body: '体表有鳞片和黏液', breath: '用鳃呼吸', other: '用鳍游泳，终生生活在水中', hint: '鲫鱼有脊柱，终生生活在水中，用鳃呼吸，用鳍游泳。' },
    { id: 'qingwa', name: '青蛙', icon: '🐸', spine: true, group: '两栖动物', body: '皮肤裸露、湿润', breath: '幼体用鳃，成体用肺、皮肤辅助', other: '幼体生活在水中，成体可上陆地', hint: '青蛙有脊柱，幼体用鳃呼吸，成体用肺呼吸、皮肤辅助。' },
    { id: 'xiyi', name: '蜥蜴', icon: '🦎', spine: true, group: '爬行动物', body: '体表覆盖角质鳞片', breath: '用肺呼吸', other: '卵有坚韧的卵壳', hint: '蜥蜴有脊柱，体表覆盖角质鳞片，用肺呼吸，卵外有坚韧的卵壳。' },
    { id: 'maque', name: '麻雀', icon: '🐦', spine: true, group: '鸟类', body: '体表覆羽，前肢变成翼', breath: '用肺呼吸，气囊辅助', other: '体温恒定', hint: '麻雀有脊柱，体表覆羽，前肢变成翼，用肺呼吸并有气囊辅助。' },
    { id: 'tu', name: '兔', icon: '🐰', spine: true, group: '哺乳动物', body: '体表被毛', breath: '用肺呼吸', other: '胎生哺乳，牙齿有分化', hint: '兔有脊柱，体表被毛，胎生哺乳。' }
  ];
  var INV_GROUPS = ['环节动物', '节肢动物', '软体动物', '棘皮动物'];
  var VERT_GROUPS = ['鱼类', '两栖动物', '爬行动物', '鸟类', '哺乳动物'];
  function animalById(id) {
    for (var i = 0; i < ANIMALS.length; i++) if (ANIMALS[i].id === id) return ANIMALS[i];
    return ANIMALS[0];
  }
  EX.exp9 = {
    init: function (container, ctx) {
      var hits = [];
      var pulse = '', pulseAt = 0;
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 390,
          ariaLabel: '动物类群检索台：选择动物，用脊柱透视观察，先分无脊柱和有脊柱，再找具体类群',
          draw: function (g, w, h, s, t, api) {
            hits.length = 0;
            var a = animalById(s.animal);
            bg(g, w, h, '#f8fafc', '#fff7ed');
            txt(g, '动物类群检索台', 14, 18, w < 420 ? 13.5 : 15, '#0f172a', '800');
            txt(g, '选一种动物，用“脊柱透视”观察，再点击类群', 14, 36, w < 420 ? 8.5 : 10, '#475569', '500');
            rr(g, 12, 52, w - 24, 98, 14, '#ffffff', '#e2e8f0', 1.2);
            var bob = Math.sin(t * 1.6) * 2;
            D.circle(g, 52, 101, 34, '#fff7ed', '#fed7aa', 2);
            emoji(g, a.icon, 52, 101 + bob * 0.5, 44);
            if (s.xray === 'xray') {
              D.circle(g, 52, 101, 34, 'rgba(15,23,42,0.88)', '#38bdf8', 2);
              if (a.spine) {
                for (var v = 0; v < 6; v++) rr(g, 47, 78 + v * 8.2, 10, 6, 3, '#67e8f9', '#0e7490', 1);
                D.circle(g, 52, 79, 5, '#a5f3fc');
                tag(g, '脊柱', 52, 143, 8.5, '#0ea5e9', '700', 'center');
              } else {
                g.save(); g.setLineDash([4, 3]); g.strokeStyle = '#94a3b8'; g.lineWidth = 1.5; g.beginPath(); g.arc(52, 101, 21, 0, Math.PI * 2); g.stroke(); g.restore();
                tag(g, '无脊柱', 52, 101, 9.5, '#f1f5f9', '800', 'center');
              }
            }
            txt(g, a.name, 98, 72, w < 420 ? 14 : 16, '#0f172a', '800');
            var fs = w < 420 ? 9.2 : 10.5;
            txt(g, '体表：' + a.body, 98, 94, fs, '#475569', '500');
            txt(g, '呼吸：' + a.breath, 98, 113, fs, '#475569', '500');
            txt(g, '其他：' + a.other, 98, 132, fs, '#475569', '500');
            txt(g, '第一步：身体有没有脊柱？', 14, 162, w < 420 ? 9.5 : 11, '#334155', '700');
            var bw = (w - 24 - 12) / 2;
            var bins = [{ label: '无脊柱', sub: '无脊椎动物', value: 'none', x: 12 }, { label: '有脊柱', sub: '脊椎动物', value: 'spine', x: 12 + bw + 12 }];
            for (var bi = 0; bi < 2; bi++) {
              var bn = bins[bi];
              var want = a.spine ? 'spine' : 'none';
              var placedHere = has(s.spineDone, a.id) && bn.value === want;
              var count = 0;
              for (var ai = 0; ai < ANIMALS.length; ai++) if (ANIMALS[ai].spine === (bn.value === 'spine') && has(s.spineDone, ANIMALS[ai].id)) count++;
              rr(g, bn.x, 170, bw, 62, 12, placedHere ? '#eff6ff' : '#ffffff', placedHere ? '#2563eb' : '#cbd5e1', placedHere ? 2.5 : 1.2);
              txt(g, bn.label, bn.x + 14, 190, w < 420 ? 12 : 13.5, '#0f172a', '800');
              txt(g, bn.sub, bn.x + 14, 208, w < 420 ? 8.8 : 10, '#64748b', '500');
              txt(g, '已分 ' + count + ' 种', bn.x + bw - 12, 190, w < 420 ? 8.8 : 10, '#64748b', '500', 'right');
              if (placedHere) { D.circle(g, bn.x + bw - 16, 207, 7, '#2563eb'); check(g, bn.x + bw - 16, 207, 7); }
              hits.push({ x: bn.x, y: 170, w: bw, h: 62, kind: 'bin', value: bn.value });
            }
            txt(g, '第二步：找它的具体类群', 14, 246, w < 420 ? 9.5 : 11, '#334155', '700');
            if (!has(s.spineDone, a.id)) {
              rr(g, 12, 256, w - 24, 66, 12, '#ffffff', '#e2e8f0', 1.2);
              tag(g, '先完成第一步，类群卡片就会出现在这里', w / 2, 289, w < 420 ? 9.5 : 11, '#94a3b8', '600', 'center');
            } else {
              var list = a.spine ? VERT_GROUPS : INV_GROUPS;
              var gap2 = 8;
              var gw = (w - 24 - gap2) / 2;
              var gh = 30;
              for (var gi = 0; gi < list.length; gi++) {
                var gx = 12 + (gi % 2) * (gw + gap2);
                var gy = 256 + Math.floor(gi / 2) * (gh + 8);
                var gname = list[gi];
                var isDone = has(s.groupDone, a.id) && a.group === gname;
                var dim = has(s.groupDone, a.id) && a.group !== gname;
                var glowing = pulse === gname && (Date.now() - pulseAt) < 1000;
                g.save(); if (glowing) { g.shadowColor = '#16a34a'; g.shadowBlur = 12; }
                rr(g, gx, gy, gw, gh, 10, isDone ? '#dcfce7' : '#ffffff', isDone ? '#16a34a' : (dim ? '#e2e8f0' : '#cbd5e1'), isDone ? 2 : 1.2);
                g.restore();
                txt(g, gname, gx + gw / 2, gy + gh / 2, w < 420 ? 10.5 : 12, isDone ? '#15803d' : (dim ? '#cbd5e1' : '#334155'), '700', 'center');
                if (isDone) check(g, gx + gw - 18, gy + gh / 2, 8, '#16a34a');
                hits.push({ x: gx, y: gy, w: gw, h: gh, kind: 'group', value: gname });
              }
            }
            txt(g, '无脊柱的动物属于无脊椎动物；有脊柱的动物属于脊椎动物。', 14, 378, w < 420 ? 8.5 : 9.5, '#64748b', '500');
          }
        },
        controls: [
          { type: 'select', id: 'animal', label: '观察对象', value: 'qiuyin', options: [
            { label: '蚯蚓', value: 'qiuyin' }, { label: '蝗虫', value: 'huangchong' }, { label: '蜗牛', value: 'woniu' },
            { label: '海星', value: 'haixing' }, { label: '鲫鱼', value: 'jiyu' }, { label: '青蛙', value: 'qingwa' },
            { label: '蜥蜴', value: 'xiyi' }, { label: '麻雀', value: 'maque' }, { label: '兔', value: 'tu' }
          ] },
          { type: 'buttons', id: 'xray', label: '观察方式', value: 'normal', options: [
            { label: '普通观察', value: 'normal' }, { label: '脊柱透视', value: 'xray' }
          ] }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) {
            pulse = ''; pulseAt = 0;
            api.setMany({ animal: 'qiuyin', xray: 'normal', spineDone: '', groupDone: '', xraySeen: '' });
            api.refresh(); api.toast('已恢复初始状态。');
          } }
        ],
        readouts: [
          { label: '当前动物', value: function (s) { return animalById(s.animal).name; } },
          { label: '体表特征', value: function (s) { return animalById(s.animal).body; } },
          { label: '呼吸方式', value: function (s) { return animalById(s.animal).breath; } },
          { label: '脊柱观察', value: function (s, m) { return m.spineText; } },
          { label: '透视观察', value: function (s, m) { return m.xrayN; }, unit: '种' },
          { label: '已分两大类', value: function (s, m) { return m.spineN + ' / 9'; }, unit: '种' },
          { label: '已找到类群', value: function (s, m) { return m.groupN + ' / 9'; }, unit: '种' }
        ],
        compute: function (s) {
          var a = animalById(s.animal);
          return {
            spineText: s.xray === 'xray' ? (a.spine ? '有脊柱' : '没有脊柱') : '切到“脊柱透视”看看',
            xrayN: countList(s.xraySeen), spineN: countList(s.spineDone), groupN: countList(s.groupDone)
          };
        },
        tasks: [
          { id: 't1', label: '用“脊柱透视”观察 3 种不同的动物', test: function (s, m) { return m.xrayN >= 3; } },
          { id: 't2', label: '把 4 种动物按有无脊柱分入“无脊柱”和“有脊柱”两类', test: function (s, m) { return m.spineN >= 4; } },
          { id: 't3', label: '为 4 种动物找到具体的类群', test: function (s, m) { return m.groupN >= 4; } },
          { id: 't4', label: '完成全部 9 种动物的类群检索', test: function (s, m) { return m.groupN === 9; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        onState: function (api) {
          var s = api.state;
          if (s.xray === 'xray') {
            var x = add(s.xraySeen, s.animal);
            if (x !== s.xraySeen) s.xraySeen = x;
          }
        },
        setup: function (api) {
          bindClicks(api, hits, function (h) {
            var s = api.state, a = animalById(s.animal);
            if (h.kind === 'bin') {
              if (has(s.spineDone, a.id)) { api.toast('它已经分好第一步啦，接着找具体类群吧。'); return; }
              var want = a.spine ? 'spine' : 'none';
              if (h.value === want) {
                s.spineDone = add(s.spineDone, a.id);
                api.refresh();
                api.toast('第一步分好啦：' + a.name + (a.spine ? '有脊柱，属于脊椎动物。' : '没有脊柱，属于无脊椎动物。'));
              } else {
                api.toast('再观察一下：' + a.hint);
              }
            } else if (h.kind === 'group') {
              if (has(s.groupDone, a.id)) { api.toast('它已经找到类群啦，换一种动物试试。'); return; }
              if (a.group === h.value) {
                s.groupDone = add(s.groupDone, a.id);
                pulse = h.value; pulseAt = Date.now();
                api.refresh();
                api.toast('✓ ' + a.name + '属于' + a.group + '。' + a.hint);
              } else {
                api.toast('再对照体表和呼吸方式：' + a.hint);
              }
            }
          });
        },
        initial: { animal: 'qiuyin', xray: 'normal', spineDone: '', groupDone: '', xraySeen: '' },
        labels: { controls: '观察工具', readouts: '观察记录', tasks: '实验任务' },
        note: '无脊柱的动物属于无脊椎动物，包括刺胞动物、环节动物、软体动物、节肢动物、棘皮动物等；有脊柱的动物属于脊椎动物，包括鱼类、两栖动物、爬行动物、鸟类和哺乳动物。判断时先看有无脊柱，再结合体表、呼吸方式和生活环境。'
      });
    }
  };
  /* ============================================================
     实验 10 · 微生物与发酵（微生物）
     ============================================================ */
  function fermentTempFactor(temp, microbe) {
    var opt = microbe === 'yeast' ? 30 : 42;
    var f = Math.max(0, 1 - Math.abs(temp - opt) / 26);
    if (temp > 46) f = Math.min(f, Math.max(0, 1 - (temp - 46) / 12));
    return f;
  }
  function fermentRate(s) {
    var tF = fermentTempFactor(s.temp, s.microbe);
    var sugarF = clamp(s.sugar / 4, 0, 1);
    var aerobic = s.oxygen === 'air';
    var co2 = 0, alcohol = 0, lactic = 0;
    if (s.microbe === 'yeast') {
      if (aerobic) co2 = 7 * tF * sugarF;
      else { alcohol = 8 * tF * sugarF; co2 = 5 * tF * sugarF; }
    } else if (!aerobic) {
      lactic = 8 * tF * sugarF;
    }
    return { tF: tF, sugarF: sugarF, aerobic: aerobic, co2: co2, alcohol: alcohol, lactic: lactic };
  }
  function drawFerment(g, w, h, s, t, m) {
    bg(g, w, h, '#f8fafc', '#fff7ed');
    txt(g, '微生物与发酵', 14, 18, w < 420 ? 13.5 : 15, '#0f172a', '800');
    txt(g, '调节温度、氧气和糖分，观察发酵的变化', 14, 36, w < 420 ? 8.5 : 10, '#475569', '500');
    var fx = w < 420 ? w * 0.36 : w * 0.38;
    var fw = w < 420 ? 62 : 78;
    var neckHalf = w < 420 ? 18 : 22;
    var fy0 = 70, neckBottom = 122, bodyBottom = 276;
    function flaskPath() {
      g.beginPath();
      g.moveTo(fx - neckHalf, fy0);
      g.lineTo(fx - neckHalf, neckBottom);
      g.quadraticCurveTo(fx - neckHalf, 142, fx - fw, 160);
      g.lineTo(fx - fw, bodyBottom - 12);
      g.quadraticCurveTo(fx - fw, bodyBottom, fx - fw + 12, bodyBottom);
      g.lineTo(fx + fw - 12, bodyBottom);
      g.quadraticCurveTo(fx + fw, bodyBottom, fx + fw, bodyBottom - 12);
      g.lineTo(fx + fw, 160);
      g.quadraticCurveTo(fx + neckHalf, 142, fx + neckHalf, neckBottom);
      g.lineTo(fx + neckHalf, fy0);
      g.closePath();
    }
    flaskPath(); g.fillStyle = 'rgba(226,232,240,0.55)'; g.fill(); g.strokeStyle = '#94a3b8'; g.lineWidth = 2.5; g.stroke();
    var liqTop = 174;
    g.save(); flaskPath(); g.clip();
    g.fillStyle = s.microbe === 'yeast' ? '#fde68a' : '#f8fafc';
    g.fillRect(fx - fw, liqTop, fw * 2, bodyBottom - liqTop + 4);
    g.fillStyle = s.microbe === 'yeast' ? 'rgba(245,158,11,0.16)' : 'rgba(148,163,184,0.18)';
    g.fillRect(fx - fw, liqTop, fw * 2, 12);
    D.line(g, fx - fw, liqTop, fx + fw, liqTop, s.microbe === 'yeast' ? '#f59e0b' : '#94a3b8', 2);
    if (s.run === 1 && s.microbe === 'yeast' && m.tF > 0.08 && s.sugar > 0) {
      for (var bi = 0; bi < 12; bi++) {
        var ph = (t * 0.55 + bi * 0.29) % 1;
        var by = bodyBottom - 8 - ph * (bodyBottom - liqTop - 14);
        var bx = fx + Math.sin(bi * 1.9 + t * 1.4) * fw * 0.62 * (0.4 + 0.6 * (1 - ph));
        g.beginPath(); g.arc(bx, by, 2 + (bi % 3) * 0.8, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.fill(); g.strokeStyle = 'rgba(180,120,20,0.35)'; g.lineWidth = 1; g.stroke();
      }
    }
    var yCount = Math.round(s.yeastPop / 100 * 16);
    var bCount = Math.round(s.bacteriaPop / 100 * 16);
    for (var yi = 0; yi < yCount; yi++) {
      var yx = fx + (((yi * 37) % 100) / 100 - 0.5) * fw * 1.55;
      var yy = liqTop + 14 + ((yi * 53) % 100) / 100 * (bodyBottom - liqTop - 28);
      yx += Math.sin(t * 2 + yi) * 2; yy += Math.cos(t * 1.5 + yi) * 1.5;
      g.save(); g.translate(yx, yy); g.rotate(0.5 + Math.sin(t + yi) * 0.2);
      g.beginPath(); g.ellipse(0, 0, 6.5, 4.2, 0, 0, Math.PI * 2); g.fillStyle = '#f59e0b'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1; g.stroke();
      if (yi % 3 === 0) { g.beginPath(); g.ellipse(5, -4, 3.4, 2.4, 0.5, 0, Math.PI * 2); g.fillStyle = '#fbbf24'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 0.8; g.stroke(); }
      g.restore();
    }
    for (var xi = 0; xi < bCount; xi++) {
      var bx2 = fx + (((xi * 41) % 100) / 100 - 0.5) * fw * 1.55;
      var by2 = liqTop + 14 + ((xi * 59) % 100) / 100 * (bodyBottom - liqTop - 28);
      bx2 += Math.sin(t * 1.8 + xi * 1.3) * 2; by2 += Math.cos(t * 1.3 + xi) * 1.5;
      g.save(); g.translate(bx2, by2); g.rotate(0.6 + Math.sin(t + xi) * 0.3);
      g.beginPath(); g.ellipse(0, 0, 6.5, 2.8, 0, 0, Math.PI * 2); g.fillStyle = '#db2777'; g.fill(); g.strokeStyle = '#9d174d'; g.lineWidth = 0.8; g.stroke();
      g.restore();
    }
    if (s.microbe === 'yeast') {
      g.fillStyle = 'rgba(255,255,255,0.86)'; D.rr(g, fx - 46, 236, 92, 22, 11); g.fill();
      txt(g, s.oxygen === 'none' ? ('酒精 ' + Math.round(s.alcohol) + ' · CO₂ ' + Math.round(s.co2)) : ('CO₂ ' + Math.round(s.co2)), fx, 247, 9.2, '#92400e', '700', 'center');
    } else {
      g.fillStyle = 'rgba(255,255,255,0.9)'; D.rr(g, fx - 34, 236, 68, 22, 11); g.fill();
      txt(g, '乳酸 ' + Math.round(s.lactic), fx, 247, 9.5, '#9d174d', '700', 'center');
    }
    g.restore();
    flaskPath(); g.strokeStyle = '#94a3b8'; g.lineWidth = 2.5; g.stroke();
    rr(g, fx - neckHalf - 4, 56, (neckHalf + 4) * 2, 16, 6, '#a16207', '#854d0e', 1.5);
    g.save(); g.globalAlpha = 0.35; D.line(g, fx - neckHalf + 6, 80, fx - neckHalf + 6, 116, '#ffffff', 3); g.restore();
    tag(g, s.microbe === 'yeast' ? '酵母菌' : '乳酸菌', fx, 47, w < 420 ? 9.5 : 11, '#334155', '700', 'center');
    var rcx = w - (w < 420 ? 56 : 70);
    var air = s.oxygen === 'air';
    rr(g, rcx - 46, 58, 92, 26, 13, air ? '#dcfce7' : '#e2e8f0', air ? '#16a34a' : '#94a3b8', 1.5);
    txt(g, air ? 'O₂ 有氧' : '无氧', rcx, 71, w < 420 ? 10 : 11.5, air ? '#15803d' : '#475569', '800', 'center');
    rr(g, rcx - 46, 92, 92, 26, 13, '#fffbeb', '#f59e0b', 1.5);
    txt(g, '糖分 ' + s.sugar, rcx, 105, w < 420 ? 10 : 11.5, '#b45309', '800', 'center');
    var tColor = s.temp >= 50 ? '#dc2626' : (s.temp >= 42 ? '#ea580c' : (s.temp >= 24 ? '#16a34a' : '#2563eb'));
    tag(g, s.temp + '℃' + (s.temp >= 50 ? ' 过高' : ''), rcx, 136, w < 420 ? 11 : 12.5, tColor, '800', 'center');
    rr(g, rcx - 8, 148, 16, 128, 8, '#ffffff', '#94a3b8', 1.5);
    var fillH = (clamp(s.temp, 0, 60) / 60) * 112;
    rr(g, rcx - 4, 272 - fillH, 8, fillH + 4, 4, tColor);
    D.circle(g, rcx, 280, 12, tColor, '#64748b', 1.5);
    for (var ti = 0; ti <= 3; ti++) {
      var tv = ti * 20, tyy = 272 - (tv / 60) * 112;
      D.line(g, rcx - 14, tyy, rcx - 9, tyy, '#94a3b8', 1.5);
      txt(g, String(tv), rcx - 18, tyy, 8.5, '#64748b', '600', 'right');
    }
    wrap(g, m.status, w / 2, 312, w - 28, 16, w < 420 ? 9.5 : 10.5, '#475569', '600', 'center');
  }
  EX.exp10 = {
    init: function (container, ctx) {
      var lastT = 0, hotTime = 0;
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 350,
          ariaLabel: '发酵瓶与温度计：调节温度、氧气和糖分，观察酵母菌、乳酸菌数量与酒精、乳酸、二氧化碳的变化',
          draw: function (g, w, h, s, t, api) {
            drawFerment(g, w, h, s, t, api.metrics);
          }
        },
        controls: [
          { type: 'buttons', id: 'microbe', label: '微生物', value: 'yeast', options: [
            { label: '酵母菌', value: 'yeast' }, { label: '乳酸菌', value: 'lactic' }
          ] },
          { type: 'range', id: 'temp', label: '温度', min: 0, max: 60, step: 1, value: 30, unit: '℃' },
          { type: 'buttons', id: 'oxygen', label: '氧气条件', value: 'air', options: [
            { label: '有氧', value: 'air' }, { label: '无氧', value: 'none' }
          ] },
          { type: 'range', id: 'sugar', label: '糖分', min: 0, max: 10, step: 1, value: 5, unit: 'g' },
          { type: 'buttons', id: 'run', label: '发酵', value: 0, options: [
            { label: '▶ 开始', value: 1 }, { label: '⏸ 暂停', value: 0 }
          ] }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) {
            lastT = 0; hotTime = 0;
            api.setMany({ microbe: 'yeast', temp: 30, oxygen: 'air', sugar: 5, run: 0, alcohol: 0, lactic: 0, co2: 0, yeastPop: 15, bacteriaPop: 15, seenAlcohol: 0, seenLactic: 0, seenAerobic: 0, hotSeen: 0 });
            api.refresh(); api.toast('已恢复初始状态。');
          } }
        ],
        readouts: [
          { label: '酒精（相对量）', value: function (s) { return Math.round(s.alcohol); }, unit: '%' },
          { label: '乳酸（相对量）', value: function (s) { return Math.round(s.lactic); }, unit: '%' },
          { label: '二氧化碳（相对量）', value: function (s) { return Math.round(s.co2); }, unit: '%' },
          { label: '酵母菌数量（相对）', value: function (s) { return Math.round(s.yeastPop); }, unit: '%' },
          { label: '乳酸菌数量（相对）', value: function (s) { return Math.round(s.bacteriaPop); }, unit: '%' },
          { label: '发酵状态', value: function (s, m) { return m.status; } }
        ],
        compute: function (s) {
          var r = fermentRate(s);
          var st;
          if (s.run !== 1) st = '已暂停，点“开始”继续发酵';
          else if (s.temp >= 50) st = '温度过高，微生物活性下降，发酵变慢';
          else if (r.tF < 0.08) st = '温度不适宜，发酵几乎停止';
          else if (s.microbe === 'yeast' && r.aerobic) st = '有氧：酵母菌大量繁殖，产生二氧化碳和水';
          else if (s.microbe === 'yeast') st = '无氧：酵母菌把糖分解成酒精和二氧化碳';
          else if (r.aerobic) st = '有氧：乳酸菌的发酵被抑制';
          else st = '无氧：乳酸菌把糖分解成乳酸';
          return { tF: r.tF, sugarF: r.sugarF, status: st };
        },
        tasks: [
          { id: 't1', label: '无氧条件下，让酵母菌产生酒精（酒精相对量达到 40%）', test: function (s) { return s.seenAlcohol === 1; } },
          { id: 't2', label: '无氧条件下，让乳酸菌产生乳酸（乳酸相对量达到 40%）', test: function (s) { return s.seenLactic === 1; } },
          { id: 't3', label: '有氧条件下，让酵母菌大量繁殖（数量相对值达到 80%）', test: function (s) { return s.seenAerobic === 1; } },
          { id: 't4', label: '把温度调到 50℃ 以上并开始发酵，观察微生物数量下降', test: function (s) { return s.hotSeen === 1; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        animate: function (api, t) {
          var s = api.state;
          if (lastT === 0) lastT = t;
          var dt = Math.min(0.08, Math.max(0, t - lastT));
          lastT = t;
          if (s.run !== 1) return;
          var r = fermentRate(s);
          var dY = 0, dB = 0;
          if (s.microbe === 'yeast') {
            if (s.temp >= 48) dY = -10 * (1 - r.tF) * dt;
            else if (r.aerobic) dY = 9 * r.tF * (0.35 + 0.65 * r.sugarF) * dt;
            else dY = 5 * r.tF * (0.35 + 0.65 * r.sugarF) * dt;
            dB = -3 * dt;
          } else {
            if (s.temp >= 48) dB = -10 * (1 - r.tF) * dt;
            else if (r.aerobic) { dB = -2 * dt; dY = -2 * dt; }
            else dB = 9 * r.tF * (0.35 + 0.65 * r.sugarF) * dt;
            if (s.temp < 48 && !r.aerobic) dY = -3 * dt;
          }
          s.yeastPop = clamp(s.yeastPop + dY, 0, 100);
          s.bacteriaPop = clamp(s.bacteriaPop + dB, 0, 100);
          s.alcohol = clamp(s.alcohol + r.alcohol * dt, 0, 100);
          s.lactic = clamp(s.lactic + r.lactic * dt, 0, 100);
          s.co2 = clamp(s.co2 + r.co2 * dt, 0, 100);
          if (s.microbe === 'yeast' && !r.aerobic && s.alcohol >= 40) s.seenAlcohol = 1;
          if (s.microbe === 'lactic' && !r.aerobic && s.lactic >= 40) s.seenLactic = 1;
          if (s.microbe === 'yeast' && r.aerobic && s.yeastPop >= 80) s.seenAerobic = 1;
          if (s.temp >= 50) { hotTime += dt; if (hotTime >= 1.5) s.hotSeen = 1; } else { hotTime = 0; }
        },
        initial: { microbe: 'yeast', temp: 30, oxygen: 'air', sugar: 5, run: 0, alcohol: 0, lactic: 0, co2: 0, yeastPop: 15, bacteriaPop: 15, seenAlcohol: 0, seenLactic: 0, seenAerobic: 0, hotSeen: 0 },
        labels: { controls: '发酵条件', readouts: '观察读数', tasks: '实验任务' },
        note: '酵母菌在有氧条件下大量繁殖，把糖分解成二氧化碳和水；在无氧条件下发酵，把糖分解成酒精和二氧化碳。乳酸菌在无氧条件下把糖分解成乳酸，制作酸奶时温度控制在 42℃ 左右并密封。温度过高会使微生物活性下降，所以发酵要控温。'
      });
    }
  };
  /* ============================================================
     实验 11 · 给生物找家（生物分类的方法）
     ============================================================ */
  var TAXA = ['界', '门', '纲', '目', '科', '属', '种'];
  var TAXON_POOL = {
    '界': ['动物界', '植物界', '真菌界'],
    '门': ['脊索动物门', '节肢动物门', '软体动物门'],
    '纲': ['哺乳纲', '鸟纲', '爬行纲'],
    '目': ['食肉目', '偶蹄目', '灵长目'],
    '科': ['犬科', '猫科', '熊科'],
    '属': ['犬属', '狐属', '豹属'],
    '种': ['狼', '郊狼', '狐', '虎']
  };
  var SPECIES = [
    { id: 'wolf', name: '狼', icon: '🐺', latin: 'Canis lupus', address: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '犬科', '犬属', '狼'] },
    { id: 'coyote', name: '郊狼', icon: '🐕', latin: 'Canis latrans', address: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '犬科', '犬属', '郊狼'] },
    { id: 'fox', name: '狐', icon: '🦊', latin: 'Vulpes vulpes', address: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '犬科', '狐属', '狐'] },
    { id: 'tiger', name: '虎', icon: '🐯', latin: 'Panthera tigris', address: ['动物界', '脊索动物门', '哺乳纲', '食肉目', '猫科', '豹属', '虎'] }
  ];
  function speciesById(id) {
    for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i].id === id) return SPECIES[i];
    return SPECIES[0];
  }
  EX.exp11 = {
    init: function (container, ctx) {
      var hits = [];
      return XC_KIT.ui(container, {
        ctx: ctx,
        mode: 'experiment',
        stage: {
          type: 'canvas',
          height: 390,
          ariaLabel: '给生物找家：为狼、郊狼、狐、虎逐级填写界门纲目科属种，并比较不同等级包含的生物和亲缘关系',
          draw: function (g, w, h, s, t, api) {
            hits.length = 0;
            bg(g, w, h, '#f8fafc', '#eff6ff');
            txt(g, '给生物找家', 14, 18, w < 420 ? 13.5 : 15, '#0f172a', '800');
            txt(g, '从界到种，把生物逐级放进分类阶元', 14, 36, w < 420 ? 8.5 : 10, '#475569', '500');
            var sp = speciesById(s.species);
            var cw = (w - 24 - 3 * 8) / 4;
            for (var i = 0; i < SPECIES.length; i++) {
              var item = SPECIES[i];
              var x = 12 + i * (cw + 8);
              var sel = s.species === item.id;
              var included = true;
              if (s.mode === 'lineage') included = item.address[clamp(s.level, 1, 7) - 1] === sp.address[clamp(s.level, 1, 7) - 1];
              var arr = s.addr[item.id] || [];
              rr(g, x, 54, cw, 80, 12, !included ? '#f1f5f9' : (sel ? '#eff6ff' : '#ffffff'), !included ? '#e2e8f0' : (sel ? '#2563eb' : '#cbd5e1'), sel ? 2.5 : 1.2);
              g.save(); if (!included) g.globalAlpha = 0.35;
              emoji(g, item.icon, x + cw / 2, 80, Math.min(28, cw * 0.46));
              g.restore();
              txt(g, item.name, x + cw / 2, 106, cw < 62 ? 10 : 12.5, included ? '#0f172a' : '#94a3b8', '700', 'center');
              if (s.mode === 'lineage') {
                txt(g, included ? '在本级' : '不在本级', x + cw / 2, 123, cw < 62 ? 8 : 9, included ? '#2563eb' : '#94a3b8', '600', 'center');
              } else {
                txt(g, arr.length + ' / 7', x + cw / 2, 123, cw < 62 ? 8 : 9, arr.length >= 7 ? '#16a34a' : '#64748b', '600', 'center');
                if (arr.length >= 7) { D.circle(g, x + cw - 11, 65, 7, '#16a34a'); check(g, x + cw - 11, 65, 7); }
              }
              hits.push({ x: x, y: 54, w: cw, h: 80, kind: 'species', value: item.id });
            }
            if (s.mode === 'lineage') {
              var level = clamp(s.level, 1, 7);
              txt(g, '分类等级（从界到种，可点击节点）', 14, 150, w < 420 ? 8.5 : 10, '#64748b', '600');
              var nw = (w - 24 - 6 * 4) / 7;
              for (var li = 0; li < 7; li++) {
                var lx = 12 + li * (nw + 4);
                var on = (li + 1) === level;
                rr(g, lx, 160, nw, 28, 8, on ? '#2563eb' : '#ffffff', on ? '#2563eb' : '#cbd5e1', on ? 2 : 1.2);
                txt(g, TAXA[li], lx + nw / 2, 174, w < 420 ? 10.5 : 12, on ? '#ffffff' : '#475569', '800', 'center');
                hits.push({ x: lx, y: 160, w: nw, h: 28, kind: 'level', value: li + 1 });
              }
              var incNames = [];
              for (var si = 0; si < SPECIES.length; si++) if (SPECIES[si].address[level - 1] === sp.address[level - 1]) incNames.push(SPECIES[si].name);
              rr(g, 12, 200, w - 24, 110, 14, '#ffffff', '#e2e8f0', 1.2);
              txt(g, '第 ' + level + ' 级 · ' + TAXA[level - 1], 24, 220, w < 420 ? 11.5 : 13, '#0f172a', '800');
              txt(g, '这一级包含：' + incNames.join('、'), 24, 242, w < 420 ? 9.2 : 10.5, '#475569', '600');
              var bars = [
                { label: '包含种类', v: [1, 0.78, 0.58, 0.42, 0.26, 0.12, 0.04][level - 1], color: '#2563eb' },
                { label: '共同特征', v: level / 7, color: '#059669' },
                { label: '亲缘关系', v: level / 7, color: '#ea580c' }
              ];
              for (var bi = 0; bi < bars.length; bi++) {
                var by = 262 + bi * 18;
                txt(g, bars[bi].label, 24, by + 4, w < 420 ? 8.8 : 10, '#475569', '600');
                rr(g, 96, by, w - 24 - 96, 8, 4, '#f1f5f9');
                rr(g, 96, by, (w - 24 - 96) * bars[bi].v, 8, 4, bars[bi].color);
              }
              var tip;
              if (level === 7) tip = '种是最基本的分类单位，同种生物的共同特征最多，亲缘关系最近。';
              else if (level === 6) tip = '同属的生物亲缘关系很近：狼和郊狼同属犬属；狐属于狐属；虎属于豹属。';
              else if (level === 5) tip = '同科的生物亲缘关系较近：狼、郊狼、狐同属犬科；虎属于猫科。';
              else if (level === 4) tip = '同目的生物亲缘关系较远：狼、郊狼、狐、虎同属食肉目。';
              else tip = '等级越高，包含的生物种类越多，共同特征越少，亲缘关系越远。';
              wrap(g, tip, w / 2, 334, w - 28, 16, w < 420 ? 9.2 : 10.5, '#475569', '600', 'center');
              txt(g, '等级越低，共同特征越多，亲缘关系越近。', w / 2, 372, w < 420 ? 8.8 : 9.8, '#64748b', '500', 'center');
            } else {
              var leftW = w < 420 ? w * 0.46 : w * 0.44;
              var rx = 12 + leftW + 10;
              var rw = w - rx - 12;
              var addr = s.addr[sp.id] || [];
              for (var ri = 0; ri < 7; ri++) {
                var ry = 148 + ri * 32;
                var filled = ri < addr.length;
                var current = ri === addr.length;
                rr(g, 12, ry, leftW, 29, 8, filled ? '#eff6ff' : '#ffffff', filled ? '#2563eb' : (current ? '#2563eb' : '#e2e8f0'), current ? 2 : (filled ? 1.8 : 1.2));
                txt(g, TAXA[ri], 12 + 15, ry + 15, w < 420 ? 9.5 : 11, filled || current ? '#1d4ed8' : '#64748b', '800', 'center');
                if (filled) txt(g, addr[ri], 12 + 32, ry + 15, w < 420 ? 9.5 : 11, '#0f172a', '700');
                else txt(g, '?', 12 + 32, ry + 15, w < 420 ? 9.5 : 11, '#cbd5e1', '700');
              }
              if (addr.length >= 7) {
                rr(g, rx, 188, rw, 170, 12, '#f0fdf4', '#86efac', 1.5);
                txt(g, '✓ 地址完成', rx + rw / 2, 210, w < 420 ? 10.5 : 12, '#15803d', '800', 'center');
                wrap(g, sp.name + '的学名是 ' + sp.latin + '。分类等级越低，共同特征越多，亲缘关系越近。', rx + 10, 236, rw - 20, 16, w < 420 ? 9 : 10, '#475569', '600');
              } else {
                var lv = addr.length;
                txt(g, '第 ' + (lv + 1) + ' 级 · ' + TAXA[lv], rx, 160, w < 420 ? 10.5 : 12, '#0f172a', '800');
                txt(g, '学名 ' + sp.latin, rx, 177, w < 420 ? 8.5 : 9.5, '#64748b', '500');
                var pool = TAXON_POOL[TAXA[lv]];
                for (var ci = 0; ci < pool.length; ci++) {
                  var cy = 190 + ci * 40;
                  rr(g, rx, cy, rw, 34, 10, '#ffffff', '#cbd5e1', 1.5);
                  txt(g, pool[ci], rx + rw / 2, cy + 17, w < 420 ? 10.5 : 11.5, '#334155', '700', 'center');
                  hits.push({ x: rx, y: cy, w: rw, h: 34, kind: 'candidate', value: pool[ci] });
                }
              }
              txt(g, '界→门→纲→目→科→属→种，种是最基本的分类单位。', 14, 383, w < 420 ? 8.5 : 9.5, '#64748b', '500');
            }
          }
        },
        controls: [
          { type: 'buttons', id: 'mode', label: '实验模式', value: 'find', options: [
            { label: '逐级找家', value: 'find' }, { label: '等级与亲缘', value: 'lineage' }
          ] },
          { type: 'select', id: 'species', label: '当前生物', value: 'wolf', options: [
            { label: '狼', value: 'wolf' }, { label: '郊狼', value: 'coyote' }, { label: '狐', value: 'fox' }, { label: '虎', value: 'tiger' }
          ] },
          { type: 'range', id: 'level', label: '分类等级（1 界 → 7 种）', min: 1, max: 7, step: 1, value: 1, unit: ' 级' }
        ],
        actions: [
          { id: 'reset', label: '恢复初始', run: function (api) {
            api.setMany({ mode: 'find', species: 'wolf', level: 1, maxLevel: 1, addr: {}, doneWolf: 0, doneAll: 0 });
            api.refresh(); api.toast('已恢复初始状态。');
          } }
        ],
        readouts: [
          { label: '当前等级', value: function (s, m) { return m.levelName; } },
          { label: '这一级包含', value: function (s, m) { return m.included; } },
          { label: '共同特征', value: function (s, m) { return m.shared; } },
          { label: '亲缘关系', value: function (s, m) { return m.kin; } },
          { label: '地址进度', value: function (s, m) { return m.progress; } }
        ],
        compute: function (s) {
          var ref = speciesById(s.species);
          var level = clamp(s.level, 1, 7);
          var inc = [];
          for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i].address[level - 1] === ref.address[level - 1]) inc.push(SPECIES[i].name);
          var prog = [];
          for (var j = 0; j < SPECIES.length; j++) { var a = s.addr[SPECIES[j].id]; prog.push(SPECIES[j].name + ' ' + (a ? a.length : 0) + '/7'); }
          return {
            levelName: TAXA[level - 1] + '（第 ' + level + ' 级）',
            included: inc.join('、'),
            shared: level <= 2 ? '少' : (level <= 4 ? '较少' : (level <= 6 ? '较多' : '最多')),
            kin: level <= 2 ? '远' : (level <= 4 ? '较远' : (level <= 6 ? '较近' : '最近')),
            progress: prog.join(' · ')
          };
        },
        tasks: [
          { id: 't1', label: '给狼填好从界到种的分类地址', test: function (s) { return s.doneWolf === 1; } },
          { id: 't2', label: '给郊狼、狐、虎也填好分类地址', test: function (s) { return s.doneAll === 1; } },
          { id: 't3', label: '把分类等级从界调到种，观察共同特征和亲缘关系的变化', test: function (s) { return s.maxLevel >= 7; } }
        ],
        onComplete: function () { ctx.completeExperiment(); ctx.toast('实验完成！'); },
        onState: function (api) {
          var s = api.state;
          if (s.level > s.maxLevel) s.maxLevel = s.level;
        },
        setup: function (api) {
          bindClicks(api, hits, function (h) {
            var s = api.state;
            if (h.kind === 'species') { api.set('species', h.value); api.refresh(); return; }
            if (h.kind === 'level') { api.set('level', h.value); api.refresh(); return; }
            if (h.kind === 'candidate') {
              var sp = speciesById(s.species);
              var arr = s.addr[sp.id] ? s.addr[sp.id].slice() : [];
              var lv = arr.length;
              if (lv >= 7) { api.toast('地址已经填好啦，换一种生物试试。'); return; }
              if (h.value === sp.address[lv]) {
                arr.push(h.value); s.addr[sp.id] = arr;
                if (arr.length === 7) {
                  if (sp.id === 'wolf') s.doneWolf = 1;
                  var allDone = true;
                  for (var i = 0; i < SPECIES.length; i++) { var a = s.addr[SPECIES[i].id]; if (!a || a.length < 7) allDone = false; }
                  if (allDone) s.doneAll = 1;
                  api.refresh();
                  api.toast('✓ ' + sp.name + '的分类地址填好啦！');
                } else {
                  api.refresh();
                  api.toast('✓ 第 ' + arr.length + ' 级：' + h.value);
                }
              } else {
                api.toast('这一级是“' + TAXA[lv] + '”，再对照' + sp.name + '的特征想一想。');
              }
            }
          });
        },
        initial: { mode: 'find', species: 'wolf', level: 1, maxLevel: 1, addr: {}, doneWolf: 0, doneAll: 0 },
        labels: { controls: '分类工具', readouts: '分类记录', tasks: '实验任务' },
        note: '生物分类从大到小依次是界、门、纲、目、科、属、种，种是最基本的分类单位。等级越低，包含的生物种类越少，共同特征越多，亲缘关系越近。林奈创立的双名法用“属名 + 种加词”给物种命名，例如狼的学名是 Canis lupus。'
      });
    }
  };
})();
