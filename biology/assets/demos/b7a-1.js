/* 生物七上 第一单元 + 第二单元第1章 知识点动画（认识生物 / 认识细胞 / 从细胞到生物体 / 藻类与植物的类群）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff', pink: '#DB2777' };
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  var EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Microsoft YaHei", sans-serif';
  function bg(g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fbfdff'); gr.addColorStop(1, '#eef6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  function txt(g, str, x, y, size, color, align, weight) { g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT; g.fillStyle = color || C.sub; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(String(str), x, y); }
  function halo(g, str, x, y, size, color, align, weight) { g.font = (weight || '800') + ' ' + (size || 12) + 'px ' + FONT; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.94)'; g.strokeText(String(str), x, y); g.fillStyle = color || C.ink; g.fillText(String(str), x, y); }
  function emoji(g, ch, x, y, size) { g.font = (size || 24) + 'px ' + EMOJI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0f172a'; g.fillText(ch, x, y); }
  function rr(g, x, y, w, h, r, fill, stroke, lw) { D.rr(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); } }
  function circ(g, x, y, r, fill, stroke, lw) { D.circle(g, x, y, r, fill, stroke, lw); }
  function ln(g, x1, y1, x2, y2, color, width, dash) { D.line(g, x1, y1, x2, y2, color, width, dash); }
  function arr(g, x1, y1, x2, y2, color, width) { D.arrow(g, x1, y1, x2, y2, color, width); }
  function ellipse(g, x, y, rx, ry, fill, stroke, lw) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); } }
  function leaf(g, x, y, rx, ry, rot, fill, stroke) { g.save(); g.translate(x, y); g.rotate(rot || 0); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } g.restore(); }
  function tag(g, str, x, y, bgc, fg, size, anchor) { size = size || 11; g.font = '700 ' + size + 'px ' + FONT; var tw = g.measureText(str).width, pw = tw + 16, ph = size + 10; var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x); rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe'); txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700'); return pw; }
  function wave(g, x1, x2, y, amp, t, color, width, phase) { g.save(); g.strokeStyle = color || C.blue; g.lineWidth = width || 2; g.beginPath(); for (var x = x1; x <= x2; x += 4) { var yy = y + Math.sin((x - x1) * 0.06 + t * 2.2 + (phase || 0)) * amp; if (x === x1) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); g.restore(); }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function head(g, w, title, sub, tagText) {
    txt(g, title, 14, 20, 14, C.ink, 'left', '800');
    if (tagText) { g.font = '700 11px ' + FONT; var tw = g.measureText(tagText).width + 16; if (w - tw - 12 > 14 + title.length * 14 + 8) tag(g, tagText, w - 12, 20, '#e0f2fe', '#0369a1', 11, 'right'); }
    if (sub) txt(g, sub, 14, 39, 11, C.sub, 'left', '600');
  }
  function wrapText(g, str, x, y, maxW, size, color, align, weight, lh) {
    g.font = (weight || '600') + ' ' + (size || 11) + 'px ' + FONT;
    var lines = [], cur = '';
    for (var i = 0; i < str.length; i++) { var test = cur + str[i]; if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = str[i]; } else cur = test; }
    if (cur) lines.push(cur);
    for (var j = 0; j < lines.length; j++) txt(g, lines[j], x, y + j * (lh || size + 4), size, color, align || 'left', weight);
    return lines.length;
  }
  function foot(g, str, w, h, color) {
    g.font = '700 11px ' + FONT;
    var lines = [], cur = '';
    for (var i = 0; i < str.length; i++) { var test = cur + str[i]; if (g.measureText(test).width > w - 28 && cur) { lines.push(cur); cur = str[i]; } else cur = test; }
    if (cur) lines.push(cur);
    var y0 = h - 10 - (lines.length - 1) * 15;
    for (var j = 0; j < lines.length; j++) txt(g, lines[j], w / 2, y0 + j * 15, 11, color || C.ink, 'center', '700');
  }
  function check(g, x, y, ok, size) { txt(g, ok ? '✓' : '✗', x, y, size || 13, ok ? C.green : C.red, 'center', '800'); }
  function seedShape(g, x, y, s, color) { g.save(); g.translate(x, y); g.beginPath(); g.ellipse(0, 0, 18 * s, 10 * s, 0, 0, Math.PI * 2); g.fillStyle = color; g.fill(); g.beginPath(); g.moveTo(-16 * s, 0); g.lineTo(-28 * s, -9 * s); g.lineTo(-28 * s, 9 * s); g.closePath(); g.fill(); circ(g, 8 * s, -2 * s, 2.2 * s, '#0f172a'); g.restore(); }

  /* ============================================================
     b7a-u1-ch1-l1 观察周边环境中的生物：校园生物观察记录台
     ============================================================ */
  DEMOS['b7a-u1-ch1-l1'] = function (container, ctx) {
    var DATA = {
      flowerbed: { name: '花坛', color: '#fef9c3', items: [
        { name: '月季', icon: '🌹', form: '茎有刺，叶为羽状复叶', env: '花坛，阳光充足' },
        { name: '蜜蜂', icon: '🐝', form: '身体分头、胸、腹，有翅', env: '花丛中采蜜' },
        { name: '蝴蝶', icon: '🦋', form: '有两对翅，触角棒状', env: '花丛间飞舞' },
        { name: '蚂蚁', icon: '🐜', form: '身体分三部分，有三对足', env: '花坛边泥土' }
      ] },
      tree: { name: '大树下', color: '#dcfce7', items: [
        { name: '樟树', icon: '🌳', form: '高大的木本植物，叶椭圆形', env: '教学楼前，阳光充足' },
        { name: '蜗牛', icon: '🐌', form: '有螺旋形贝壳，身体柔软', env: '树干、草丛阴湿处' },
        { name: '麻雀', icon: '🐦', form: '体表覆羽，前肢变成翼', env: '树枝、草地上' },
        { name: '蚂蚁', icon: '🐜', form: '身体分三部分，有三对足', env: '树干、泥土缝隙' }
      ] },
      wall: { name: '墙角', color: '#e2e8f0', items: [
        { name: '苔藓', icon: '🌿', form: '植株矮小，有茎、叶和假根', env: '墙角背阴潮湿处' },
        { name: '鼠妇', icon: '🐛', form: '身体椭圆形，有多对足', env: '墙角、石块下阴湿处' },
        { name: '蜘蛛', icon: '🕷️', form: '身体分头胸部和腹部，有 4 对足', env: '墙角、屋檐下结网' },
        { name: '蚂蚁', icon: '🐜', form: '身体分三部分，有三对足', env: '墙角缝隙' }
      ] },
      pond: { name: '水池边', color: '#dbeafe', items: [
        { name: '荷花', icon: '🪷', form: '水生植物，叶圆形，花大', env: '池塘浅水处' },
        { name: '金鱼', icon: '🐟', form: '体表有鳞片，用鳃呼吸', env: '池塘水中' },
        { name: '青蛙', icon: '🐸', form: '幼体用鳃呼吸，成体用肺呼吸', env: '水边草丛、池塘' },
        { name: '鸭子', icon: '🦆', form: '体表覆羽，趾间有蹼', env: '池塘水面' }
      ] }
    };
    var HIT = [];
    function pickOf(s) { var p = s.place || 'flowerbed'; var items = (DATA[p] || DATA.flowerbed).items; var i = Number(s.picked) || 0; return i >= 0 && i < items.length ? i : 0; }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      initial: { picked: 0, recorded: [] },
      stage: {
        type: 'canvas', height: 320, ariaLabel: '切换花坛、大树下、墙角和水池边，点一点生物，把名称、形态和生活环境记进观察记录表',
        draw: function (g, w, h, s, t) {
          var d = DATA[s.place] || DATA.flowerbed; var picked = pickOf(s); var cx = w / 2;
          bg(g, w, h);
          head(g, w, '校园生物观察记录台', '切换环境，点一点生物，记下名称、形态和环境', '观察');
          tag(g, d.name, w - 16, 66, '#e0f2fe', '#0369a1', 10.5, 'right');
          rr(g, 14, 80, w - 28, 128, 14, d.color, '#cbd5e1', 1.5);
          rr(g, 18, 156, w - 36, 48, 10, s.place === 'pond' ? hexA('#60a5fa', 0.28) : (s.place === 'wall' ? '#cbd5e1' : '#86efac'), null);
          var boxes = [];
          for (var i = 0; i < 4; i++) {
            var it = d.items[i]; var x = 14 + (i + 0.5) * (w - 28) / 4; var on = i === picked;
            if (on) { circ(g, x, 118 + Math.sin(t * 2.4) * 2, 25, hexA(C.purple, 0.16), C.purple, 2.5); }
            emoji(g, it.icon, x, 118 + (on ? Math.sin(t * 2.4) * 2 : 0), 30);
            txt(g, it.name, x, 164, 10.5, on ? '#5b21b6' : C.ink, 'center', '800');
            boxes.push({ x: x - 26, y: 92, w: 52, h: 82 });
          }
          HIT = boxes;
          rr(g, 14, 216, w - 28, 56, 12, '#ffffff', '#cbd5e1', 1.5);
          txt(g, '观察记录表', 26, 230, 10.5, C.ink, 'left', '800');
          var rec = s.recorded || [];
          if (!rec.length) txt(g, '点一点上面的生物，把它记下来', 26, 250, 10, C.muted, 'left', '600');
          else wrapText(g, '已记录（' + rec.length + '）：' + rec.join('、'), 26, 246, w - 52, 10, C.sub, 'left', '700', 14);
          foot(g, '观察要有目的、有顺序，及时记录生物的名称、形态和生活环境，最后和同学交流。', w, h, C.ink);
        }
      },
      setup: function (api) {
        var c = api.canvas; if (!c) return null;
        function onClick(e) {
          var r = c.getBoundingClientRect(); var x = e.clientX - r.left, y = e.clientY - r.top;
          for (var i = 0; i < HIT.length; i++) { var b = HIT[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
            var p = api.state.place || 'flowerbed'; var d = DATA[p] || DATA.flowerbed; var rec = (api.state.recorded || []).slice(); var label = d.name + '·' + d.items[i].name;
            if (rec.indexOf(label) < 0) rec.push(label);
            api.setMany({ picked: i, recorded: rec }); api.refresh(); return;
          } }
        }
        c.addEventListener('click', onClick);
        return function () { c.removeEventListener('click', onClick); };
      },
      controls: [
        { type: 'buttons', id: 'place', label: '校园环境', value: 'flowerbed', options: [{ label: '花坛', value: 'flowerbed' }, { label: '大树下', value: 'tree' }, { label: '墙角', value: 'wall' }, { label: '水池边', value: 'pond' }] }
      ],
      actions: [{ id: 'clear', label: '清空记录', run: function (api) { api.setMany({ recorded: [], picked: 0 }); api.refresh(); } }],
      readouts: [
        { label: '当前环境', value: function (s, m) { return m.placeName; } },
        { label: '观察对象', value: function (s, m) { return m.itemName; } },
        { label: '形态特征', value: function (s, m) { return m.form; } },
        { label: '生活环境', value: function (s, m) { return m.env; } },
        { label: '观察记录', value: function (s, m) { return m.recordText; } }
      ],
      compute: function (s) { var d = DATA[s.place] || DATA.flowerbed; var it = d.items[pickOf(s)]; var rec = s.recorded || []; return { placeName: d.name, itemName: it.name, form: it.form, env: it.env, recordText: rec.length ? '已记录 ' + rec.length + ' 种：' + rec.join('、') : '还没有记录' }; },
      note: '观察是科学探究的基本方法：确定观察目的，明确观察对象，做好观察记录，最后交流观察结果；观察时要爱护生物，不打扰它们。'
    });
  };

  /* ============================================================
     b7a-u1-ch1-l2 生物的特征：生物特征对照台
     ============================================================ */
  DEMOS['b7a-u1-ch1-l2'] = function (container, ctx) {
    var FEATURES = ['除病毒外，由细胞构成', '生活需要营养', '能进行呼吸', '能排出体内产生的废物', '能对外界刺激作出反应', '能生长和繁殖', '有遗传和变异的特性'];
    var OBJ = {
      robot: { name: '机器人', icon: '🤖', checks: [0, 0, 0, 0, 0, 0, 0], verdict: '不是生物', color: C.blue, note: '按程序运动，不需要营养，不会生长繁殖' },
      stone: { name: '石头', icon: '🪨', checks: [0, 0, 0, 0, 0, 0, 0], verdict: '不是生物', color: C.muted, note: '没有生命活动，不会生长繁殖' },
      mimosa: { name: '含羞草', icon: '🌿', checks: [1, 1, 1, 1, 1, 1, 1], verdict: '是生物', color: C.green, note: '由细胞构成，能光合作用、呼吸、生长繁殖，碰触叶片会合拢' },
      mushroom: { name: '蘑菇', icon: '🍄', checks: [1, 1, 1, 1, 1, 1, 1], verdict: '是生物', color: C.orange, note: '真菌，由细胞构成，靠孢子繁殖，需要营养、能呼吸' },
      virus: { name: '病毒', icon: '🦠', checks: [0, 0, 0, 0, 0, 1, 1], verdict: '是生物（无细胞结构）', color: C.purple, note: '没有细胞结构，寄生在活细胞内复制繁殖，有遗传变异' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '点一点机器人、石头、含羞草、蘑菇和病毒，逐条对照生物的共同特征',
        draw: function (g, w, h, s, t) {
          var o = OBJ[s.obj] || OBJ.robot; var count = 0; for (var n = 0; n < o.checks.length; n++) count += o.checks[n];
          bg(g, w, h);
          head(g, w, '生物特征对照台', '点一点对象，逐条对照生物的共同特征', '生物的特征');
          rr(g, 14, 58, w - 28, 52, 12, '#ffffff', '#cbd5e1', 1.5);
          emoji(g, o.icon, 42, 84, 28);
          txt(g, o.name, 66, 76, 12.5, C.ink, 'left', '800');
          txt(g, '符合 ' + count + ' / 7', 66, 94, 10, C.muted, 'left', '700');
          txt(g, o.verdict, w - 22, 84, 10.5, o.color, 'right', '800');
          for (var i = 0; i < FEATURES.length; i++) {
            var y = 128 + i * 21; var on = o.checks[i] === 1;
            rr(g, 18, y - 9, w - 36, 18, 6, on ? '#f0fdf4' : '#f8fafc', null);
            check(g, 30, y, on, 12.5);
            txt(g, FEATURES[i], 44, y, 10.5, on ? C.ink : C.muted, 'left', on ? '700' : '600');
          }
          foot(g, '生物的共同特征：除病毒外由细胞构成，需要营养，能呼吸、排出废物，能对刺激作出反应，能生长、繁殖，有遗传和变异。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'obj', label: '对照对象', value: 'mimosa', options: [{ label: '机器人', value: 'robot' }, { label: '石头', value: 'stone' }, { label: '含羞草', value: 'mimosa' }, { label: '蘑菇', value: 'mushroom' }, { label: '病毒', value: 'virus' }] }
      ],
      readouts: [
        { label: '对照对象', value: function (s, m) { return m.name; } },
        { label: '符合特征', value: function (s, m) { return m.count + ' / 7'; } },
        { label: '判断', value: function (s, m) { return m.verdict; } },
        { label: '说明', value: function (s, m) { return m.note; } }
      ],
      compute: function (s) { var o = OBJ[s.obj] || OBJ.robot; var count = 0; for (var n = 0; n < o.checks.length; n++) count += o.checks[n]; return { name: o.name, count: count, verdict: o.verdict, note: o.note }; },
      note: '判断是不是生物，要看它是否具备生物的共同特征；病毒没有细胞结构，但能繁殖、有遗传变异，属于生物。'
    });
  };

  /* ============================================================
     b7a-u1-ch2-l1 学习使用显微镜：显微镜调焦观察
     ============================================================ */
  DEMOS['b7a-u1-ch2-l1'] = function (container, ctx) {
    function calc(s) {
      var lens = Number(s.lens) || 10; var mag = lens * 10; var coarse = Number(s.coarse) || 0; var fine = Number(s.fine) || 0;
      var clarity = clamp(1 - Math.abs(coarse - 60) / 60 - Math.abs(fine - 50) / 50 * 0.35, 0, 1);
      var status = clarity >= 0.85 ? '清晰' : (clarity >= 0.5 ? '有些模糊' : '模糊');
      return { lens: lens, mag: mag, clarity: clarity, status: status, bright: lens === 10 ? '明亮' : '较暗' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 320, ariaLabel: '切换低倍和高倍物镜，拖动粗准焦螺旋和细准焦螺旋，看视野里的细胞怎样变清晰、变大或变暗',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var cx = w / 2, cy = 170, r = clamp(w * 0.25, 62, 80);
          bg(g, w, h);
          head(g, w, '显微镜调焦观察', '换物镜、调准焦螺旋，看视野里的细胞', '显微镜');
          tag(g, '物镜 ' + m.lens + '× · 目镜 10× · 放大 ' + m.mag + '×', cx, 66, '#e0f2fe', '#0369a1', 10.5, 'center');
          circ(g, cx, cy, r + 6, '#1e293b');
          circ(g, cx, cy, r, '#fffef7', '#334155', 2);
          g.save(); g.beginPath(); g.arc(cx, cy, r - 2, 0, Math.PI * 2); g.clip();
          if ('filter' in g) g.filter = 'blur(' + ((1 - m.clarity) * 5).toFixed(1) + 'px)';
          var cs = 16 + (m.lens - 10) / 30 * 30; var cols = Math.ceil(r * 2 / cs) + 2;
          for (var i = -1; i < cols; i++) for (var j = -1; j < cols; j++) {
            var x = cx - r + i * cs + (j % 2 ? cs / 2 : 0) + Math.sin(i * 3.1 + j * 1.7) * 2; var y = cy - r + j * cs + Math.cos(i * 1.9 + j * 2.3) * 2;
            if (x > cx + r || y > cy + r) continue;
            rr(g, x, y, cs - 2, cs - 2, 5, '#f0fdf4', '#15803d', 1.6);
            circ(g, x + cs * 0.42, y + cs * 0.44, Math.max(2.5, cs * 0.14), '#c4b5fd', '#7c3aed', 1);
            circ(g, x + cs * 0.44, y + cs * 0.46, Math.max(1, cs * 0.05), '#5b21b6');
          }
          g.restore();
          if (m.lens === 40) { g.fillStyle = 'rgba(15,23,42,0.12)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); }
          circ(g, cx, cy, r, null, '#334155', 3);
          var col = m.status === '清晰' ? C.green : (m.status === '有些模糊' ? C.orange : C.red);
          tag(g, '观察状态：' + m.status, cx, 268, m.status === '清晰' ? '#dcfce7' : (m.status === '有些模糊' ? '#ffedd5' : '#fee2e2'), m.status === '清晰' ? '#166534' : (m.status === '有些模糊' ? '#9a3412' : '#b91c1c'), 10.5, 'center');
          foot(g, '显微镜放大倍数 = 目镜放大倍数 × 物镜放大倍数；放大倍数越大，细胞越大越少、视野越暗。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'lens', label: '物镜', value: 10, options: [{ label: '低倍物镜（10×）', value: 10 }, { label: '高倍物镜（40×）', value: 40 }] },
        { type: 'range', id: 'coarse', label: '粗准焦螺旋', min: 0, max: 100, step: 1, value: 40, unit: '' },
        { type: 'range', id: 'fine', label: '细准焦螺旋', min: 0, max: 100, step: 1, value: 50, unit: '' }
      ],
      actions: [{ id: 'reset', label: '恢复初始', run: function (api) { api.setMany({ lens: 10, coarse: 40, fine: 50 }); api.refresh(); } }],
      readouts: [
        { label: '物镜', value: function (s, m) { return m.lens + '×'; } },
        { label: '放大倍数', value: function (s, m) { return m.mag + '×'; } },
        { label: '清晰度', value: function (s, m) { return Math.round(m.clarity * 100) + '%'; } },
        { label: '视野亮度', value: function (s, m) { return m.bright; } },
        { label: '观察状态', value: function (s, m) { return m.status; } }
      ],
      compute: function (s) { return calc(s); },
      note: '先用低倍物镜找到物像，再换高倍物镜；换高倍物镜后只用细准焦螺旋调清晰，不要用粗准焦螺旋；调焦时镜筒下降，眼睛要看着物镜。'
    });
  };

  /* ============================================================
     b7a-u1-ch2-l2 植物细胞：植物细胞结构拼装
     ============================================================ */
  DEMOS['b7a-u1-ch2-l2'] = function (container, ctx) {
    var PARTS = {
      wall: { name: '细胞壁', pos: '细胞最外层', func: '支持和保护细胞', color: '#15803d' },
      membrane: { name: '细胞膜', pos: '紧贴细胞壁内侧', func: '控制物质进出', color: '#0ea5e9' },
      nucleus: { name: '细胞核', pos: '细胞质中', func: '含有遗传物质，控制细胞的生长、发育和遗传', color: '#7c3aed' },
      vacuole: { name: '液泡', pos: '细胞质中', func: '内含细胞液，溶解着糖分、色素等物质', color: '#2563eb' },
      chloroplast: { name: '叶绿体', pos: '细胞质中（绿色部分）', func: '进行光合作用的场所', color: '#16a34a' },
      mito: { name: '线粒体', pos: '细胞质中', func: '进行呼吸作用，释放能量', color: '#ea580c' }
    };
    var KEYS = ['wall', 'membrane', 'nucleus', 'vacuole', 'chloroplast', 'mito'];
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      initial: { part: 'wall', p_wall: 1, p_membrane: 1, p_nucleus: 1, p_vacuole: 1, p_chloroplast: 1, p_mito: 1 },
      stage: {
        type: 'canvas', height: 340, ariaLabel: '点一点细胞壁、细胞膜、细胞核、液泡、叶绿体和线粒体，看位置和作用，再把结构放回细胞',
        draw: function (g, w, h, s, t) {
          var part = PARTS[s.part] ? s.part : 'wall'; var cx = w / 2, cy = 146; var placed = 0; for (var q = 0; q < KEYS.length; q++) if (s['p_' + KEYS[q]] === 1) placed++;
          bg(g, w, h);
          head(g, w, '植物细胞结构拼装', '点一点结构，看位置和作用；再把它放回细胞', '植物细胞');
          txt(g, '拼装进度 ' + placed + ' / 6', 14, 62, 10.5, placed === 6 ? C.green : C.sub, 'left', '800');
          var x0 = 26, y0 = 76, cw = w - 52, chh = 144;
          var wallOn = s.p_wall === 1, memOn = s.p_membrane === 1;
          if (wallOn) { rr(g, x0, y0, cw, chh, 22, '#f0fdf4', part === 'wall' ? '#166534' : '#15803d', part === 'wall' ? 7 : 5); } else { g.save(); g.setLineDash([6, 5]); rr(g, x0, y0, cw, chh, 22, '#f8fafc', part === 'wall' ? C.blue : '#94a3b8', 2); g.restore(); }
          if (memOn) { rr(g, x0 + 7, y0 + 7, cw - 14, chh - 14, 16, null, part === 'membrane' ? '#0369a1' : '#0ea5e9', part === 'membrane' ? 4 : 2); } else { g.save(); g.setLineDash([4, 4]); rr(g, x0 + 7, y0 + 7, cw - 14, chh - 14, 16, null, part === 'membrane' ? C.blue : '#94a3b8', 1.5); g.restore(); }
          if (s.p_vacuole === 1) { ellipse(g, cx - 26, cy + 10, 58, 36, hexA('#60a5fa', 0.24), part === 'vacuole' ? '#1d4ed8' : '#2563eb', part === 'vacuole' ? 4 : 2); } else { g.save(); g.setLineDash([4, 4]); ellipse(g, cx - 26, cy + 10, 58, 36, null, part === 'vacuole' ? C.blue : '#94a3b8', 1.5); g.restore(); txt(g, '?', cx - 26, cy + 10, 16, '#94a3b8', 'center', '800'); }
          var chl = [[cx - 82, cy - 36], [cx - 48, cy - 50], [cx + 22, cy + 48], [cx + 80, cy + 34]];
          for (var c = 0; c < chl.length; c++) { if (s.p_chloroplast === 1) { leaf(g, chl[c][0], chl[c][1], 15, 8, -0.4 + c * 0.3, '#86efac', part === 'chloroplast' ? '#166534' : '#15803d'); } else { g.save(); g.setLineDash([3, 3]); leaf(g, chl[c][0], chl[c][1], 15, 8, -0.4 + c * 0.3, 'rgba(248,250,252,0.6)', part === 'chloroplast' ? C.blue : '#94a3b8'); g.restore(); } }
          if (s.p_nucleus === 1) { circ(g, cx + 62, cy - 28, 24, '#ede9fe', part === 'nucleus' ? '#5b21b6' : '#7c3aed', part === 'nucleus' ? 4 : 2.5); circ(g, cx + 68, cy - 34, 8, '#7c3aed'); } else { g.save(); g.setLineDash([4, 4]); circ(g, cx + 62, cy - 28, 24, null, part === 'nucleus' ? C.blue : '#94a3b8', 1.5); g.restore(); txt(g, '?', cx + 62, cy - 28, 16, '#94a3b8', 'center', '800'); }
          var mito = [[cx - 84, cy + 46], [cx + 46, cy - 52], [cx + 78, cy + 6]];
          for (var mi = 0; mi < mito.length; mi++) { if (s.p_mito === 1) { ellipse(g, mito[mi][0], mito[mi][1], 13, 7, '#fed7aa', part === 'mito' ? '#c2410c' : '#ea580c', part === 'mito' ? 3 : 1.6); ln(g, mito[mi][0] - 7, mito[mi][1], mito[mi][0] + 7, mito[mi][1], '#c2410c', 1.3); } else { g.save(); g.setLineDash([3, 3]); ellipse(g, mito[mi][0], mito[mi][1], 13, 7, null, part === 'mito' ? C.blue : '#94a3b8', 1.5); g.restore(); } }
          var p = PARTS[part];
          rr(g, 16, 230, w - 32, 54, 10, '#ffffff', p.color, 1.8);
          txt(g, p.name + '（' + p.pos + '）', 28, 244, 11, p.color, 'left', '800');
          wrapText(g, p.func, 28, 261, w - 56, 10, C.sub, 'left', '600', 14);
          foot(g, '植物细胞有细胞壁、细胞膜、细胞质、细胞核、液泡、叶绿体和线粒体；细胞壁支持和保护，细胞膜控制物质进出，细胞核含遗传物质，叶绿体进行光合作用，线粒体进行呼吸作用。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'part', label: '细胞结构', value: 'wall', options: [{ label: '细胞壁', value: 'wall' }, { label: '细胞膜', value: 'membrane' }, { label: '细胞核', value: 'nucleus' }, { label: '液泡', value: 'vacuole' }, { label: '叶绿体', value: 'chloroplast' }, { label: '线粒体', value: 'mito' }] }
      ],
      actions: [
        { id: 'place', label: '放回细胞', primary: true, run: function (api) { var p = PARTS[api.state.part] ? api.state.part : 'wall'; var o = {}; o['p_' + p] = 1; api.setMany(o); api.refresh(); if (ctx && ctx.toast) ctx.toast(PARTS[p].name + '已放回细胞'); } },
        { id: 'clear', label: '清空重拼', run: function (api) { api.setMany({ p_wall: 0, p_membrane: 0, p_nucleus: 0, p_vacuole: 0, p_chloroplast: 0, p_mito: 0 }); api.refresh(); } }
      ],
      readouts: [
        { label: '当前结构', value: function (s, m) { return m.name; } },
        { label: '位置', value: function (s, m) { return m.pos; } },
        { label: '主要功能', value: function (s, m) { return m.func; } },
        { label: '拼装进度', value: function (s, m) { return m.placed + ' / 6'; } },
        { label: '拼装结果', value: function (s, m) { return m.result; } }
      ],
      compute: function (s) { var p = PARTS[s.part] || PARTS.wall; var placed = 0; var miss = []; for (var i = 0; i < KEYS.length; i++) { if (s['p_' + KEYS[i]] === 1) placed++; else miss.push(PARTS[KEYS[i]].name); } return { name: p.name, pos: p.pos, func: p.func, placed: placed, result: placed === 6 ? '拼装完成' : '还差：' + miss.join('、') }; },
      note: '植物细胞有细胞壁、细胞膜、细胞质、细胞核、液泡、叶绿体和线粒体；点“放回细胞”把选中的结构放回正确位置，再对照评价表看看还有哪里可以改进。'
    });
  };

  /* ============================================================
     b7a-u1-ch2-l3 动物细胞：动植物细胞对照
     ============================================================ */
  DEMOS['b7a-u1-ch2-l3'] = function (container, ctx) {
    var INFO = {
      all: { name: '全部结构', result: '植物细胞有细胞壁、液泡、叶绿体；动物细胞没有' },
      common: { name: '共有结构', result: '动植物细胞共有：细胞膜、细胞质、细胞核、线粒体' },
      wall: { name: '细胞壁', result: '细胞壁：植物细胞有，动物细胞没有' },
      vacuole: { name: '液泡', result: '液泡：植物细胞有大液泡，动物细胞没有' },
      chloroplast: { name: '叶绿体', result: '叶绿体：植物绿色部分有，动物细胞没有' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 330, ariaLabel: '切换观察重点，比较植物细胞和动物细胞的结构',
        draw: function (g, w, h, s, t) {
          var focus = INFO[s.focus] ? s.focus : 'all'; var cx = w / 2; var px = w * 0.27, ax = w * 0.74, cy = 154;
          var arx = w < 300 ? 54 : 62; var pw = w < 300 ? 112 : 120; var x0 = px - pw / 2, y0 = 88, chh = 128;
          bg(g, w, h);
          head(g, w, '动植物细胞对照', '切换观察重点，看植物细胞和动物细胞的相同与不同', '细胞结构');
          txt(g, '植物细胞', px, 74, 11.5, C.green, 'center', '800');
          txt(g, '动物细胞', ax, 74, 11.5, C.orange, 'center', '800');
          var commonOn = focus === 'all' || focus === 'common'; var wallOn = focus === 'wall', vacOn = focus === 'vacuole', chlOn = focus === 'chloroplast';
          rr(g, x0, y0, pw, chh, 20, '#f0fdf4', null);
          g.globalAlpha = (focus === 'all' || wallOn) ? 1 : 0.3;
          if (wallOn) { rr(g, x0 - 2, y0 - 2, pw + 4, chh + 4, 22, null, hexA('#15803d', 0.22), 10); }
          rr(g, x0, y0, pw, chh, 20, null, wallOn ? '#166534' : '#15803d', wallOn ? 5.5 : 3.5);
          g.globalAlpha = (commonOn) ? 1 : 0.3;
          rr(g, x0 + 5, y0 + 5, pw - 10, chh - 10, 16, null, '#0ea5e9', commonOn ? 3 : 1.8);
          g.globalAlpha = (focus === 'all' || vacOn) ? 1 : 0.3;
          ellipse(g, px - 10, cy + 6, 36, 31, hexA('#60a5fa', 0.25), vacOn ? '#1d4ed8' : '#2563eb', vacOn ? 4 : 2);
          g.globalAlpha = (focus === 'all' || chlOn) ? 1 : 0.3;
          var chl = [[px - 40, cy - 36], [px - 12, cy - 44], [px + 34, cy + 38], [px - 38, cy + 46]];
          for (var i = 0; i < chl.length; i++) leaf(g, chl[i][0], chl[i][1], 13, 7, -0.4 + i * 0.35, '#86efac', chlOn ? '#166534' : '#15803d');
          g.globalAlpha = (focus === 'all' || focus === 'common') ? 1 : 0.35;
          circ(g, px + 28, cy - 28, 18, '#ede9fe', focus === 'common' ? '#5b21b6' : '#7c3aed', focus === 'common' ? 3.5 : 2);
          circ(g, px + 33, cy - 33, 6, '#7c3aed');
          ellipse(g, px + 34, cy + 6, 11, 6, '#fed7aa', focus === 'common' ? '#c2410c' : '#ea580c', focus === 'common' ? 3 : 1.5);
          ellipse(g, px - 42, cy + 10, 11, 6, '#fed7aa', focus === 'common' ? '#c2410c' : '#ea580c', focus === 'common' ? 3 : 1.5);
          g.globalAlpha = 1;
          ellipse(g, ax, cy, arx, 64, '#fff7ed', '#f97316', commonOn ? 3.5 : 2.2);
          g.globalAlpha = (focus === 'all' || focus === 'common') ? 1 : 0.35;
          circ(g, ax - 10, cy - 12, 19, '#ede9fe', focus === 'common' ? '#5b21b6' : '#7c3aed', focus === 'common' ? 3.5 : 2);
          circ(g, ax - 4, cy - 18, 7, '#7c3aed');
          ellipse(g, ax + 18, cy + 22, 12, 7, '#fed7aa', focus === 'common' ? '#c2410c' : '#ea580c', focus === 'common' ? 3 : 1.5);
          ellipse(g, ax - 24, cy + 30, 11, 6, '#fed7aa', focus === 'common' ? '#c2410c' : '#ea580c', focus === 'common' ? 3 : 1.5);
          g.globalAlpha = 1;
          if (wallOn || vacOn || chlOn) { var nm = wallOn ? '细胞壁' : (vacOn ? '大液泡' : '叶绿体'); tag(g, '✗ 动物细胞没有' + nm, ax, 242, '#fee2e2', '#b91c1c', 10, 'center'); }
          else tag(g, focus === 'common' ? '共有：细胞膜、细胞质、细胞核、线粒体' : '植物特有：细胞壁、液泡、叶绿体', cx, 242, '#e0f2fe', '#0369a1', 10, 'center');
          txt(g, INFO[focus].result, cx, 264, 10.5, C.ink, 'center', '700');
          foot(g, '动植物细胞都有细胞膜、细胞质、细胞核和线粒体；植物细胞还有细胞壁、液泡，绿色部分有叶绿体，动物细胞没有。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'focus', label: '观察重点', value: 'all', options: [{ label: '全部结构', value: 'all' }, { label: '共有结构', value: 'common' }, { label: '细胞壁', value: 'wall' }, { label: '液泡', value: 'vacuole' }, { label: '叶绿体', value: 'chloroplast' }] }
      ],
      readouts: [
        { label: '观察重点', value: function (s, m) { return m.name; } },
        { label: '植物细胞', value: function (s, m) { return m.plant; } },
        { label: '动物细胞', value: function (s, m) { return m.animal; } },
        { label: '结论', value: function (s, m) { return m.result; } }
      ],
      compute: function (s) { var f = INFO[s.focus] || INFO.all; var plant = '有细胞壁、液泡、叶绿体', animal = '无细胞壁、液泡、叶绿体'; if (s.focus === 'common') { plant = '有细胞膜、细胞质、细胞核、线粒体'; animal = '有细胞膜、细胞质、细胞核、线粒体'; } else if (s.focus === 'wall') { plant = '有细胞壁'; animal = '无细胞壁'; } else if (s.focus === 'vacuole') { plant = '有大液泡'; animal = '无大液泡'; } else if (s.focus === 'chloroplast') { plant = '绿色部分有叶绿体'; animal = '无叶绿体'; } return { name: f.name, plant: plant, animal: animal, result: f.result }; },
      note: '动植物细胞都有细胞膜、细胞质、细胞核和线粒体；植物细胞还有细胞壁、液泡，绿色部分有叶绿体，动物细胞没有这些结构。'
    });
  };

  /* ============================================================
     b7a-u1-ch2-l4 细胞的生活：细胞里的物质、能量与信息
     ============================================================ */
  DEMOS['b7a-u1-ch2-l4'] = function (container, ctx) {
    var INFO = {
      membrane: { name: '细胞膜', role: '控制物质进出', top: '有用物质进入，废物排出，其他物质挡在外面', result: '细胞膜让细胞有相对稳定的内部环境' },
      chloroplast: { name: '叶绿体', role: '把光能转变成化学能', top: '光能被叶绿体捕获，能量储存在制造的有机物中', result: '叶绿体是光合作用的场所' },
      mito: { name: '线粒体', role: '释放有机物中的能量', top: '有机物中的化学能释放出来，供细胞利用', result: '线粒体是呼吸作用的场所' },
      nucleus: { name: '细胞核', role: '储存遗传信息，控制细胞的活动', top: 'DNA 上的遗传信息指导细胞的生长、发育', result: '细胞核是细胞的“控制中心”' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 330, ariaLabel: '点一点细胞膜、叶绿体、线粒体和细胞核，看物质进出、能量转换和遗传信息传递的动画',
        draw: function (g, w, h, s, t) {
          var part = INFO[s.part] ? s.part : 'membrane'; var info = INFO[part]; var cx = w / 2, cy = 154;
          bg(g, w, h);
          head(g, w, '细胞里的物质、能量与信息', '点一点结构，看物质、能量和信息怎样工作', '细胞的生活');
          txt(g, info.top, cx, 64, 10, C.purple, 'center', '700');
          var x0 = cx - w * 0.36, y0 = 78, cw = w * 0.72, chh = 154;
          rr(g, x0, y0, cw, chh, 42, '#f0fdf4', null);
          var chl = [[cx - 62, 116], [cx - 28, 100], [cx - 70, 170], [cx - 26, 196]];
          g.globalAlpha = part === 'chloroplast' ? 1 : 0.32;
          for (var i = 0; i < chl.length; i++) { leaf(g, chl[i][0], chl[i][1], 17, 9, -0.4 + i * 0.3, '#86efac', '#15803d'); ln(g, chl[i][0] - 9, chl[i][1], chl[i][0] + 9, chl[i][1], '#15803d', 1.2); }
          g.globalAlpha = part === 'mito' ? 1 : 0.32;
          var mito = [[cx + 48, 190], [cx + 82, 160], [cx + 26, 208]];
          for (var m = 0; m < mito.length; m++) { ellipse(g, mito[m][0], mito[m][1], 15, 8, '#fed7aa', '#ea580c', 1.8); ln(g, mito[m][0] - 8, mito[m][1], mito[m][0] + 8, mito[m][1], '#c2410c', 1.3); }
          g.globalAlpha = part === 'nucleus' ? 1 : 0.32;
          circ(g, cx + 52, 120, 27, '#ede9fe', '#7c3aed', 2.5);
          g.save(); g.beginPath(); g.arc(cx + 52, 120, 24, 0, Math.PI * 2); g.clip();
          for (var d = 0; d < 2; d++) { g.beginPath(); for (var yy = 98; yy <= 142; yy += 2) { var xx = cx + 52 + Math.sin((yy - 98) * 0.22 + t * 2 + d * Math.PI) * 10; if (yy === 98) g.moveTo(xx, yy); else g.lineTo(xx, yy); } g.strokeStyle = d ? '#db2777' : '#2563eb'; g.lineWidth = 2.2; g.stroke(); }
          for (var rb = 0; rb < 5; rb++) { var y2 = 102 + rb * 8; ln(g, cx + 44, y2, cx + 60, y2, '#a78bfa', 1.2); }
          g.restore();
          g.globalAlpha = 1;
          var memHi = part === 'membrane';
          if (memHi) rr(g, x0, y0, cw, chh, 42, null, hexA('#0ea5e9', 0.18), 11);
          rr(g, x0, y0, cw, chh, 42, null, memHi ? '#0369a1' : '#0ea5e9', memHi ? 4 : 2.2);
          if (part === 'membrane') {
            for (var a = 0; a < 5; a++) { var ph = (t * 0.35 + a / 5) % 1; var yy3 = 104 + a * 18; var xx3 = x0 - 18 + ph * 48; circ(g, xx3, yy3, 4, ph > 0.4 ? '#22c55e' : '#86efac', '#15803d', 1.2); }
            for (var b = 0; b < 4; b++) { var ph2 = (t * 0.35 + b / 4) % 1; var yy4 = 118 + b * 20; var xx4 = x0 + 28 - ph2 * 48; circ(g, xx4, yy4, 4, '#f87171', '#b91c1c', 1.2); }
            for (var c = 0; c < 3; c++) { var ph3 = (t * 0.5 + c / 3) % 1; var yy5 = 132 + c * 22; var xx5 = x0 - 8 - Math.abs(Math.sin(ph3 * Math.PI * 2)) * 9; circ(g, xx5, yy5, 4, '#94a3b8', '#475569', 1.2); }
            txt(g, '养料进入', x0 + 8, 92, 9, '#166534', 'left', '700');
            txt(g, '废物排出', x0 + 8, 222, 9, '#b91c1c', 'left', '700');
          } else if (part === 'chloroplast') {
            emoji(g, '☀️', w - 28, 64, 24);
            for (var p = 0; p < 5; p++) { var ph4 = (t * 0.45 + p / 5) % 1; circ(g, lerp(w - 42, chl[p % 4][0], ph4), lerp(72, chl[p % 4][1], ph4), 3, '#facc15', '#ca8a04', 1); }
            for (var q = 0; q < 4; q++) { var ph5 = (t * 0.4 + q / 4) % 1; circ(g, chl[q][0] + 12 + ph5 * 22, chl[q][1] + 10 + ph5 * 6, 3.5, '#fb923c', '#c2410c', 1); }
            txt(g, '光能', w - 46, 84, 9, C.orange, 'center', '700');
            txt(g, '有机物', cx - 4, 224, 9.5, '#9a3412', 'center', '700');
          } else if (part === 'mito') {
            for (var u = 0; u < 4; u++) { var ph6 = (t * 0.45 + u / 4) % 1; circ(g, lerp(cx - 10, mito[u % 3][0], ph6), lerp(178 + (u % 2) * 8, mito[u % 3][1], ph6), 3.5, '#b45309', '#78350f', 1); }
            for (var v = 0; v < 6; v++) { var ph7 = (t * 0.6 + v / 6) % 1; var ang = v * Math.PI / 3 + t; var rr0 = 18 + ph7 * 24; circ(g, cx + 48 + Math.cos(ang) * rr0, 182 + Math.sin(ang) * rr0 * 0.65, 2.5, '#facc15', '#ca8a04', 1); }
            txt(g, '有机物', cx - 10, 212, 9.5, '#92400e', 'center', '700');
            txt(g, '能量', cx + 62, 214, 9.5, '#b45309', 'center', '700');
          } else {
            for (var u2 = 0; u2 < 4; u2++) { var ph8 = (t * 0.45 + u2 / 4) % 1; circ(g, lerp(cx + 52, cx + 8 - u2 * 16, ph8), lerp(120, 160 + (u2 % 2) * 22, ph8), 3, '#a78bfa', '#7c3aed', 1); }
            txt(g, '遗传信息', cx + 52, 158, 9.5, '#5b21b6', 'center', '700');
          }
          txt(g, info.name + '：' + info.role, cx, 252, 11, C.ink, 'center', '800');
          foot(g, '细胞的生活需要物质、能量和信息：细胞膜控制物质进出，叶绿体和线粒体转换能量，细胞核中的 DNA 储存遗传信息。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'part', label: '点一点结构', value: 'membrane', options: [{ label: '细胞膜', value: 'membrane' }, { label: '叶绿体', value: 'chloroplast' }, { label: '线粒体', value: 'mito' }, { label: '细胞核', value: 'nucleus' }] }
      ],
      readouts: [
        { label: '观察结构', value: function (s, m) { return m.name; } },
        { label: '作用', value: function (s, m) { return m.role; } },
        { label: '动画看点', value: function (s, m) { return m.top; } },
        { label: '结论', value: function (s, m) { return m.result; } }
      ],
      compute: function (s) { var i = INFO[s.part] || INFO.membrane; return { name: i.name, role: i.role, top: i.top, result: i.result }; },
      note: '细胞的生活需要物质、能量和信息：细胞膜控制物质进出，叶绿体把光能转变成化学能，线粒体释放有机物中的能量，细胞核中的 DNA 储存遗传信息。'
    });
  };

  /* ============================================================
     b7a-u1-ch3-l1 细胞通过分裂产生新细胞：细胞分裂与染色体变化
     ============================================================ */
  DEMOS['b7a-u1-ch3-l1'] = function (container, ctx) {
    function calc(s) {
      var p = clamp(Number(s.step) || 0, 0, 100); var isPlant = s.cell !== 'animal'; var stage, chrom, membrane;
      if (p < 15) { stage = '染色体复制'; chrom = '2 条 → 复制为 4 条'; membrane = '细胞核完整'; }
      else if (p < 40) { stage = '细胞核一分为二'; chrom = '4 条平均分成两份'; membrane = '细胞质还没有分开'; }
      else if (p < 70) { stage = '细胞质分成两份'; chrom = '每份 2 条'; membrane = isPlant ? '中央形成新的细胞膜和细胞壁' : '细胞膜从中部向内凹陷'; }
      else { stage = '两个新细胞'; chrom = '每个新细胞 2 条，与原细胞相同'; membrane = isPlant ? '新的细胞壁形成' : '缢裂成两个细胞'; }
      return { p: p, stage: stage, chrom: chrom, membrane: membrane, cellName: isPlant ? '植物细胞' : '动物细胞', isPlant: isPlant };
    }
    function chromDraw(g, x, y, color, long) { var hh = long ? 12 : 9; rr(g, x - 4, y - hh, 8, hh * 2, 4, color, '#ffffff', 1.2); circ(g, x, y, 1.7, '#ffffff'); }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 330, ariaLabel: '拖动时间轴，看细胞核、细胞质和细胞膜的变化，以及染色体先复制再平均分配的过程',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var p = m.p / 100; var isPlant = m.isPlant; var cx = w / 2, cy = 150;
          bg(g, w, h);
          head(g, w, '细胞分裂与染色体变化', '拖动时间轴，看细胞核、细胞质和细胞膜的变化', '细胞分裂');
          tag(g, m.stage, cx, 66, '#ede9fe', '#5b21b6', 10.5, 'center');
          var split = ease(clamp((p - 0.4) / 0.3, 0, 1)); var sep = ease(clamp((p - 0.7) / 0.3, 0, 1));
          var nucOff = p < 0.2 ? 0 : lerp(0, 38, ease(clamp((p - 0.2) / 0.2, 0, 1)));
          if (isPlant) {
            if (p < 0.7) {
              rr(g, cx - 78, cy - 56, 156, 112, 20, '#f0fdf4', '#15803d', 5);
              if (p >= 0.4) { var k = ease(clamp((p - 0.4) / 0.3, 0, 1)); ln(g, cx, cy - 56, cx, cy - 56 + 112 * k, '#15803d', 4); ln(g, cx - 4, cy - 56, cx - 4, cy - 56 + 112 * k, '#0ea5e9', 2); ln(g, cx + 4, cy - 56, cx + 4, cy - 56 + 112 * k, '#0ea5e9', 2); }
            } else {
              var gap = 8 + sep * 10; rr(g, cx - gap / 2 - 78, cy - 56, 78, 112, 20, '#f0fdf4', '#15803d', 5); rr(g, cx + gap / 2, cy - 56, 78, 112, 20, '#f0fdf4', '#15803d', 5);
            }
          } else {
            if (p < 0.4) { ellipse(g, cx, cy, 82, 58, '#fff7ed', '#f97316', 3); }
            else { var half = 22 + split * 36 + sep * 10; ellipse(g, cx - half, cy, 58, 56, '#fff7ed', '#f97316', 3); ellipse(g, cx + half, cy, 58, 56, '#fff7ed', '#f97316', 3); }
          }
          if (p < 0.2) {
            circ(g, cx, cy - 4, 28, '#ede9fe', '#7c3aed', 2.5);
            if (p < 0.08) { chromDraw(g, cx - 8, cy - 4, '#dc2626', true); chromDraw(g, cx + 8, cy - 4, '#2563eb', false); }
            else { chromDraw(g, cx - 12, cy - 12, '#dc2626', true); chromDraw(g, cx + 12, cy - 12, '#dc2626', true); chromDraw(g, cx - 12, cy + 4, '#2563eb', false); chromDraw(g, cx + 12, cy + 4, '#2563eb', false); }
          } else {
            circ(g, cx - nucOff, cy - 4, 24, '#ede9fe', '#7c3aed', 2.5); circ(g, cx + nucOff, cy - 4, 24, '#ede9fe', '#7c3aed', 2.5);
            chromDraw(g, cx - nucOff - 7, cy - 4, '#dc2626', true); chromDraw(g, cx - nucOff + 7, cy - 4, '#2563eb', false);
            chromDraw(g, cx + nucOff - 7, cy - 4, '#dc2626', true); chromDraw(g, cx + nucOff + 7, cy - 4, '#2563eb', false);
          }
          txt(g, '染色体：' + m.chrom, cx, 228, 10.5, C.ink, 'center', '800');
          txt(g, m.membrane, cx, 246, 10, C.sub, 'center', '700');
          foot(g, '细胞分裂时，细胞核先一分为二，细胞质分成两份；染色体先复制再平均分配，新细胞与原细胞的染色体形态、数目和遗传物质相同。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'cell', label: '细胞类型', value: 'plant', options: [{ label: '植物细胞', value: 'plant' }, { label: '动物细胞', value: 'animal' }] },
        { type: 'range', id: 'step', label: '分裂时间轴', min: 0, max: 100, step: 1, value: 0, unit: '' }
      ],
      actions: [{ id: 'reset', label: '回到开始', run: function (api) { api.setMany({ step: 0 }); api.refresh(); } }],
      readouts: [
        { label: '细胞类型', value: function (s, m) { return m.cellName; } },
        { label: '所处阶段', value: function (s, m) { return m.stage; } },
        { label: '染色体变化', value: function (s, m) { return m.chrom; } },
        { label: '细胞膜 / 细胞壁变化', value: function (s, m) { return m.membrane; } },
        { label: '结果', value: '新细胞与原细胞的染色体形态、数目和遗传物质相同' }
      ],
      compute: function (s) { return calc(s); },
      note: '细胞分裂时，细胞核先一分为二，细胞质分成两份；植物细胞在中央形成新的细胞膜和细胞壁，动物细胞膜从中部向内凹陷；染色体先复制再平均分配，新细胞与原细胞的遗传物质相同。'
    });
  };

  /* ============================================================
     b7a-u1-ch3-l2 动物体的结构层次：动物体的结构层次拼装
     ============================================================ */
  DEMOS['b7a-u1-ch3-l2'] = function (container, ctx) {
    var LV = {
      cell: { name: '细胞', desc: '细胞是动物体结构和功能的基本单位' },
      tissue: { name: '组织', desc: '细胞分化形成上皮组织、结缔组织、肌肉组织和神经组织' },
      organ: { name: '器官', desc: '不同的组织按一定次序结合成器官，如胃、心脏' },
      system: { name: '系统', desc: '多个器官按一定次序组合成系统，如消化系统' },
      body: { name: '人体', desc: '各系统协调配合，构成完整的动物体（人体）' }
    };
    var ORDER = ['cell', 'tissue', 'organ', 'system', 'body'];
    function placedOf(s) { var n = 0; ['tissue', 'organ', 'system', 'body'].forEach(function (k) { if (s['p_' + k] === 1) n++; }); return n; }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      initial: { level: 'cell', p_tissue: 0, p_organ: 0, p_system: 0, p_body: 0 },
      stage: {
        type: 'canvas', height: 330, ariaLabel: '选择细胞、组织、器官、系统或人体，把组织、器官、系统依次拼到正确的位置',
        draw: function (g, w, h, s, t) {
          var level = LV[s.level] ? s.level : 'cell'; var cx = w / 2; var ys = [76, 114, 152, 190, 228]; var x = cx - 100;
          bg(g, w, h);
          head(g, w, '动物体的结构层次拼装', '从细胞开始，依次把组织、器官和系统拼起来', '结构层次');
          for (var i = 0; i < ORDER.length; i++) {
            var key = ORDER[i]; var y = ys[i]; var placed = i === 0 || s['p_' + key] === 1; var sel = key === level;
            g.save(); if (!placed) g.setLineDash([5, 4]); rr(g, x, y, 200, 28, 9, placed ? (i === 0 ? '#e0f2fe' : '#dcfce7') : '#ffffff', sel ? C.blue : (placed ? '#15803d' : '#94a3b8'), sel ? 2.5 : 1.5); g.restore();
            if (i === 0) { circ(g, x + 20, y + 14, 9, '#bfdbfe', '#2563eb', 1.8); circ(g, x + 20, y + 14, 3.5, '#2563eb'); txt(g, '细胞', x + 38, y + 14, 10.5, C.ink, 'left', '800'); }
            else if (!placed) { txt(g, '?', x + 22, y + 14, 13, '#94a3b8', 'center', '800'); txt(g, LV[key].name, x + 40, y + 14, 10.5, C.muted, 'left', '700'); }
            else if (key === 'tissue') { var tc = ['#f9a8d4', '#fde68a', '#fca5a5', '#c4b5fd']; for (var k = 0; k < 4; k++) circ(g, x + 16 + k * 13, y + 14, 5, tc[k], '#64748b', 1); txt(g, '组织', x + 76, y + 14, 10.5, C.ink, 'left', '800'); }
            else if (key === 'organ') { ellipse(g, x + 22, y + 14, 12, 8, '#fca5a5', '#b91c1c', 1.5); txt(g, '器官（胃）', x + 42, y + 14, 10.5, C.ink, 'left', '800'); }
            else if (key === 'system') { ellipse(g, x + 18, y + 14, 9, 6, '#fca5a5', '#b91c1c', 1.3); ln(g, x + 28, y + 14, x + 44, y + 14, '#f59e0b', 3); ln(g, x + 32, y + 18, x + 42, y + 18, '#f59e0b', 2); txt(g, '系统（消化系统）', x + 52, y + 14, 10.5, C.ink, 'left', '800'); }
            else { emoji(g, '🧍', x + 22, y + 14, 18); txt(g, '人体', x + 40, y + 14, 10.5, C.ink, 'left', '800'); }
            if (i < 4) arr(g, cx, y + 29, cx, y + 37, '#94a3b8', 2);
          }
          var placedN = placedOf(s);
          if (placedN === 4) tag(g, '拼装完成：细胞→组织→器官→系统→人体', cx, 268, '#dcfce7', '#166534', 9.5, 'center');
          else txt(g, '拼装进度 ' + placedN + ' / 4：把组织、器官、系统、人体依次拼上', cx, 268, 10, C.sub, 'center', '700');
          foot(g, '动物体的结构层次：细胞→组织→器官→系统→动物体；细胞分化形成组织，不同的组织构成器官，多个器官构成系统，人体有八大系统。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'level', label: '选择层次', value: 'cell', options: [{ label: '细胞', value: 'cell' }, { label: '组织', value: 'tissue' }, { label: '器官', value: 'organ' }, { label: '系统', value: 'system' }, { label: '人体', value: 'body' }] }
      ],
      actions: [
        { id: 'place', label: '拼上这一层', primary: true, run: function (api) { var k = api.state.level || 'cell'; if (k === 'cell') { if (ctx && ctx.toast) ctx.toast('细胞是起点，已经在这里啦'); return; } var o = {}; o['p_' + k] = 1; api.setMany(o); api.refresh(); if (ctx && ctx.toast) ctx.toast(LV[k].name + '拼上了'); } },
        { id: 'clear', label: '清空重拼', run: function (api) { api.setMany({ p_tissue: 0, p_organ: 0, p_system: 0, p_body: 0, level: 'cell' }); api.refresh(); } }
      ],
      readouts: [
        { label: '当前层次', value: function (s, m) { return m.name; } },
        { label: '说明', value: function (s, m) { return m.desc; } },
        { label: '拼装进度', value: function (s, m) { return m.placed + ' / 4'; } },
        { label: '拼装结果', value: function (s, m) { return m.result; } }
      ],
      compute: function (s) { var l = LV[s.level] || LV.cell; var placed = placedOf(s); var miss = []; ['tissue', 'organ', 'system', 'body'].forEach(function (k) { if (s['p_' + k] !== 1) miss.push(LV[k].name); }); return { name: l.name, desc: l.desc, placed: placed, result: placed === 4 ? '拼装完成' : '还差：' + miss.join('、') }; },
      note: '动物体的结构层次：细胞→组织→器官→系统→动物体；细胞分化形成组织，不同的组织构成器官，多个器官构成系统；人体有八大系统。'
    });
  };

  /* ============================================================
     b7a-u1-ch3-l3 植物体的结构层次
     ============================================================ */
  DEMOS['b7a-u1-ch3-l3'] = function (container, ctx) {
    var ORG = {
      root: { name: '根', type: '营养器官', tissues: '保护组织、分生组织、薄壁组织、输导组织', func: '吸收水分和无机盐，固着植物体' },
      stem: { name: '茎', type: '营养器官', tissues: '保护组织、分生组织、薄壁组织、输导组织、机械组织', func: '运输水分、无机盐和有机物，支持植物体' },
      leaf: { name: '叶', type: '营养器官', tissues: '保护组织、薄壁组织、输导组织、机械组织', func: '进行光合作用、蒸腾作用' },
      flower: { name: '花', type: '生殖器官', tissues: '保护组织、薄壁组织、输导组织、分生组织', func: '与繁殖有关' },
      fruit: { name: '果实', type: '生殖器官', tissues: '保护组织、薄壁组织、输导组织、机械组织', func: '保护种子，帮助传播种子' },
      seed: { name: '种子', type: '生殖器官', tissues: '保护组织、薄壁组织、分生组织', func: '与繁殖有关，胚是新植物的幼体' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 350, ariaLabel: '点一点植物的根、茎、叶、花、果实和种子，看它们由哪些组织构成；再切换动物体比较结构层次',
        draw: function (g, w, h, s, t) {
          var mode = s.mode === 'animal' ? 'animal' : 'plant'; var organ = ORG[s.organ] ? s.organ : 'root'; var cx = w / 2;
          bg(g, w, h);
          head(g, w, '植物体的结构层次', '点一点器官，看它由哪些组织构成；再切换动物体比较', '结构层次');
          if (mode === 'plant') {
            var soilY = 180; rr(g, 14, soilY, w - 28, 24, 8, '#d6b98c', '#a16207', 2);
            if (organ === 'root') circ(g, cx, 218, 28, hexA(C.orange, 0.16), C.orange, 2.5);
            ln(g, cx, 204, cx, 228, '#a16207', 4);
            for (var r = 0; r < 5; r++) { var a = -1.1 + r * 0.55; ln(g, cx, 210 + (r % 2) * 5, cx + Math.sin(a) * 26, 210 + (r % 2) * 5 + Math.cos(a) * 20, '#a16207', 2); }
            txt(g, '根', cx, 244, 10.5, organ === 'root' ? C.orange : C.sub, 'center', '800');
            if (organ === 'stem') circ(g, cx, 154, 32, hexA(C.orange, 0.16), C.orange, 2.5);
            ln(g, cx, 180, cx, 104, '#15803d', 7);
            txt(g, '茎', cx + 12, 156, 10.5, organ === 'stem' ? C.orange : C.sub, 'left', '800');
            if (organ === 'leaf') circ(g, cx - 38, 140, 27, hexA(C.orange, 0.16), C.orange, 2.5);
            leaf(g, cx - 38, 140, 30, 14, 0.5, '#86efac', '#15803d'); leaf(g, cx + 38, 124, 28, 13, -0.5, '#86efac', '#15803d');
            txt(g, '叶', cx - 42, 112, 10.5, organ === 'leaf' ? C.orange : C.sub, 'center', '800');
            if (organ === 'flower') circ(g, cx, 88, 26, hexA(C.orange, 0.16), C.orange, 2.5);
            for (var f = 0; f < 6; f++) { var fa = f * Math.PI / 3; leaf(g, cx + Math.cos(fa) * 13, 88 + Math.sin(fa) * 13, 11, 7, fa, '#fbcfe8', '#f472b6'); }
            circ(g, cx, 88, 6, '#facc15', '#ca8a04', 1.5);
            txt(g, '花', cx, 64, 10.5, organ === 'flower' ? C.orange : C.sub, 'center', '800');
            if (organ === 'fruit') circ(g, cx + 52, 146, 24, hexA(C.orange, 0.16), C.orange, 2.5);
            circ(g, cx + 52, 146, 15, '#fca5a5', '#b91c1c', 2); ln(g, cx + 52, 131, cx + 44, 120, '#15803d', 2.5);
            txt(g, '果实', cx + 52, 170, 10.5, organ === 'fruit' ? C.orange : C.sub, 'center', '800');
            if (organ === 'seed') circ(g, cx + 82, 190, 18, hexA(C.orange, 0.16), C.orange, 2.5);
            ellipse(g, cx + 78, 190, 6, 9, '#d6b98c', '#92400e', 1.5); ellipse(g, cx + 90, 188, 6, 9, '#d6b98c', '#92400e', 1.5);
            txt(g, '种子', cx + 84, 210, 10.5, organ === 'seed' ? C.orange : C.sub, 'center', '800');
            rr(g, 16, 256, w - 32, 42, 10, '#ffffff', '#cbd5e1', 1.5);
            wrapText(g, ORG[organ].name + '（' + ORG[organ].type + '）：' + ORG[organ].tissues, 26, 268, w - 52, 9.5, C.sub, 'left', '700', 13);
          } else {
            var names = ['细胞', '组织', '器官', '系统', '动物体']; var cols = ['#e0f2fe', '#dcfce7', '#fef3c7', '#ede9fe', '#ffe4e6'];
            for (var i = 0; i < 5; i++) { var bw = (w - 28 - 4 * 6) / 5; var bx = 14 + i * (bw + 6); rr(g, bx, 100, bw, 38, 9, cols[i], '#94a3b8', 1.5); txt(g, names[i], bx + bw / 2, 119, i === 4 ? 9.5 : 10.5, C.ink, 'center', '800'); if (i < 4) arr(g, bx + bw + 1, 119, bx + bw + 5, 119, '#94a3b8', 1.5); }
            txt(g, '动物体有八大系统', cx, 164, 11, C.ink, 'center', '800');
            wrapText(g, '运动、消化、呼吸、循环、泌尿、神经、内分泌、生殖系统', cx, 182, w - 40, 9.5, C.sub, 'center', '600', 14);
            rr(g, 16, 220, w - 32, 50, 10, '#ffffff', '#cbd5e1', 1.5);
            wrapText(g, '植物体：细胞→组织→器官→植物体（没有系统）', cx, 236, w - 56, 10, C.green, 'center', '700', 15);
            wrapText(g, '动物体：细胞→组织→器官→系统→动物体（有系统）', cx, 254, w - 56, 10, C.orange, 'center', '700', 15);
          }
          foot(g, '植物体的结构层次：细胞→组织→器官→植物体，没有系统；根、茎、叶是营养器官，花、果实、种子是生殖器官。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'organ', label: '植物器官', value: 'leaf', options: [{ label: '根', value: 'root' }, { label: '茎', value: 'stem' }, { label: '叶', value: 'leaf' }, { label: '花', value: 'flower' }, { label: '果实', value: 'fruit' }, { label: '种子', value: 'seed' }] },
        { type: 'buttons', id: 'mode', label: '对比', value: 'plant', options: [{ label: '植物体', value: 'plant' }, { label: '动物体', value: 'animal' }] }
      ],
      readouts: [
        { label: '当前模式', value: function (s, m) { return m.modeName; } },
        { label: '植物器官', value: function (s, m) { return m.organ; } },
        { label: '器官类型', value: function (s, m) { return m.type; } },
        { label: '主要组织', value: function (s, m) { return m.tissues; } },
        { label: '结构层次', value: function (s, m) { return m.hierarchy; } },
        { label: '对比提示', value: function (s, m) { return m.compare; } }
      ],
      compute: function (s) { var isAnimal = s.mode === 'animal'; var o = ORG[s.organ] || ORG.leaf; return { modeName: isAnimal ? '动物体' : '植物体', organ: isAnimal ? '—（看动物体）' : o.name, type: isAnimal ? '—' : o.type, tissues: isAnimal ? '—' : o.tissues, hierarchy: isAnimal ? '细胞→组织→器官→系统→动物体' : '细胞→组织→器官→植物体', compare: isAnimal ? '动物体有系统，植物体没有系统这一层次' : '植物体没有系统；根、茎、叶是营养器官，花、果实、种子是生殖器官' }; },
      note: '植物体的结构层次：细胞→组织→器官→植物体，没有系统；绿色开花植物有根、茎、叶、花、果实、种子六大器官，根、茎、叶是营养器官，花、果实、种子是生殖器官。'
    });
  };

  /* ============================================================
     b7a-u1-ch3-l4 单细胞生物：草履虫的结构与运动
     ============================================================ */
  DEMOS['b7a-u1-ch3-l4'] = function (container, ctx) {
    var PARTS = {
      cilia: { name: '纤毛', func: '摆动，使草履虫在水中旋转前进' },
      oral: { name: '口沟', func: '摄取食物' },
      food: { name: '食物泡', func: '消化食物' },
      membrane: { name: '表膜', func: '进行气体交换，吸收氧气、排出二氧化碳' },
      contractile: { name: '收集管和伸缩泡', func: '收集并排出体内多余的水分和废物' },
      anal: { name: '胞肛', func: '排出不能消化的食物残渣' }
    };
    var STIM = { none: { name: '无刺激', react: '草履虫自由游动' }, meat: { name: '肉汁', react: '趋向有利刺激：向肉汁游去' }, salt: { name: '盐粒', react: '逃避有害刺激：向相反方向游开' } };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '点一点草履虫的纤毛、口沟、食物泡、表膜和伸缩泡，看它怎样生活；再放一点肉汁或盐粒，看它往哪边游',
        draw: function (g, w, h, s, t) {
          var part = PARTS[s.part] ? s.part : 'cilia'; var stim = s.stim || 'none'; var info = PARTS[part]; var cx0 = w / 2;
          var moveX = stim === 'meat' ? 12 + Math.sin(t * 2) * 3 : (stim === 'salt' ? -12 + Math.sin(t * 2) * 3 : Math.sin(t * 0.9) * 5);
          var cx = cx0 + moveX, cy = 142;
          bg(g, w, h);
          head(g, w, '草履虫的结构与运动', '点一点结构，看它怎样生活；再放一点肉汁或盐粒', '单细胞生物');
          if (stim === 'meat') { circ(g, w - 26, 142, 12, '#b45309', '#78350f', 1.5); txt(g, '肉汁', w - 26, 118, 9.5, '#92400e', 'center', '800'); }
          else if (stim === 'salt') { rr(g, w - 38, 132, 22, 20, 4, '#ffffff', '#64748b', 2); txt(g, '盐粒', w - 27, 116, 9.5, '#475569', 'center', '800'); }
          ellipse(g, cx, cy, 62, 32, '#fef3c7', part === 'membrane' ? '#0369a1' : '#b45309', part === 'membrane' ? 4 : 2.5);
          g.save(); g.beginPath(); g.ellipse(cx - 34, cy + 14, 16, 9, 0.35, 0, Math.PI * 2); g.fillStyle = '#fde68a'; g.fill(); g.strokeStyle = part === 'oral' ? C.orange : '#b45309'; g.lineWidth = part === 'oral' ? 3 : 1.8; g.stroke(); g.restore();
          ellipse(g, cx + 6, cy - 2, 13, 9, '#c4b5fd', '#6d28d9', 1.8); circ(g, cx + 22, cy + 4, 5, '#a78bfa', '#6d28d9', 1.2);
          var fv = [[cx - 8, cy + 10], [cx + 12, cy - 14], [cx - 20, cy - 10]];
          for (var i = 0; i < fv.length; i++) circ(g, fv[i][0], fv[i][1], 7, '#fde68a', part === 'food' ? C.orange : '#b45309', part === 'food' ? 3 : 1.5);
          var cv = [[cx - 40, cy - 8], [cx + 40, cy - 8]];
          for (var c = 0; c < cv.length; c++) { var pulse = 0.5 + 0.5 * Math.sin(t * 3 + c); if (part === 'contractile') circ(g, cv[c][0], cv[c][1], 12 + pulse * 3, hexA(C.orange, 0.15)); circ(g, cv[c][0], cv[c][1], 6, '#bae6fd', part === 'contractile' ? C.orange : '#0284c7', part === 'contractile' ? 2.5 : 1.5); for (var rd = 0; rd < 6; rd++) { var ra = rd * Math.PI / 3; ln(g, cv[c][0] + Math.cos(ra) * 7, cv[c][1] + Math.sin(ra) * 7, cv[c][0] + Math.cos(ra) * 11, cv[c][1] + Math.sin(ra) * 11, part === 'contractile' ? C.orange : '#0284c7', 1.3); } }
          for (var k = 0; k < 32; k++) { var ang = k / 32 * Math.PI * 2; var bx = cx + Math.cos(ang) * 64, by = cy + Math.sin(ang) * 34; var len = part === 'cilia' ? 11 : 7; var wob = Math.sin(t * 7 + k) * 2; ln(g, bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len + wob, part === 'cilia' ? C.orange : '#b45309', part === 'cilia' ? 2.2 : 1.2); }
          if (part === 'oral') { for (var o = 0; o < 4; o++) { var po = (t * 0.5 + o / 4) % 1; circ(g, lerp(cx - 96, cx - 36, po), lerp(cy + 8, cy + 16, po), 3, '#65a30d', '#3f6212', 1); } }
          if (part === 'food') { for (var f2 = 0; f2 < fv.length; f2++) { circ(g, fv[f2][0] - 2, fv[f2][1], 2.2, '#65a30d'); circ(g, fv[f2][0] + 3, fv[f2][1] + 1, 2.2, '#65a30d'); } }
          if (part === 'membrane') { for (var m2 = 0; m2 < 4; m2++) { var pm = (t * 0.4 + m2 / 4) % 1; circ(g, cx - 26 + m2 * 16, cy - 40 + pm * 12, 3.2, '#38bdf8', '#0369a1', 1); } for (var m3 = 0; m3 < 3; m3++) { var pm2 = (t * 0.4 + m3 / 3) % 1; circ(g, cx - 16 + m3 * 16, cy + 40 - pm2 * 12, 3.2, '#94a3b8', '#475569', 1); } }
          if (part === 'contractile') { for (var w2 = 0; w2 < 4; w2++) { var pw = (t * 0.55 + w2 / 4) % 1; circ(g, lerp(cx, w2 < 2 ? cx - 40 : cx + 40, pw), cy + 20 - pw * 14, 2.5, '#38bdf8', '#0284c7', 1); } }
          if (part === 'anal') { for (var a2 = 0; a2 < 4; a2++) { var pa = (t * 0.5 + a2 / 4) % 1; circ(g, lerp(cx + 46, cx + 82, pa), lerp(cy + 20, cy + 34, pa), 3, '#92400e', '#78350f', 1); } }
          if (stim === 'meat') { arr(g, cx + 74, 190, cx + 104, 190, C.green, 2); txt(g, '趋向肉汁', cx + 90, 204, 9.5, C.green, 'center', '800'); }
          else if (stim === 'salt') { arr(g, cx - 74, 190, cx - 104, 190, C.blue, 2); txt(g, '避开盐粒', cx - 90, 204, 9.5, C.blue, 'center', '800'); }
          rr(g, 16, 240, w - 32, 46, 10, '#ffffff', '#cbd5e1', 1.5);
          txt(g, info.name, 28, 254, 11, C.orange, 'left', '800');
          wrapText(g, info.func, 28, 270, w - 56, 10, C.sub, 'left', '600', 14);
          foot(g, '草履虫靠纤毛摆动旋转前进；口沟取食，食物泡消化，表膜呼吸，伸缩泡排出多余水分和废物，胞肛排出食物残渣；能趋利避害。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'part', label: '点一点结构', value: 'cilia', options: [{ label: '纤毛', value: 'cilia' }, { label: '口沟', value: 'oral' }, { label: '食物泡', value: 'food' }, { label: '表膜', value: 'membrane' }, { label: '伸缩泡', value: 'contractile' }, { label: '胞肛', value: 'anal' }] },
        { type: 'buttons', id: 'stim', label: '放一点刺激', value: 'none', options: [{ label: '无刺激', value: 'none' }, { label: '肉汁', value: 'meat' }, { label: '盐粒', value: 'salt' }] }
      ],
      readouts: [
        { label: '观察结构', value: function (s, m) { return m.partName; } },
        { label: '功能', value: function (s, m) { return m.func; } },
        { label: '当前刺激', value: function (s, m) { return m.stimName; } },
        { label: '草履虫反应', value: function (s, m) { return m.react; } },
        { label: '结论', value: '草履虫能对外界刺激作出反应，趋利避害' }
      ],
      compute: function (s) { var p = PARTS[s.part] || PARTS.cilia; var st = STIM[s.stim] || STIM.none; return { partName: p.name, func: p.func, stimName: st.name, react: st.react }; },
      note: '草履虫只有一个细胞，却能独立完成运动、取食、呼吸、排泄等生命活动；它能对外界刺激作出反应，趋向有利刺激、逃避有害刺激。'
    });
  };

  /* ============================================================
     b7a-u1-ch3-l5 综合实践项目 制作细胞模型：细胞模型制作台
     ============================================================ */
  DEMOS['b7a-u1-ch3-l5'] = function (container, ctx) {
    var PART = {
      wall: { name: '细胞壁', color: '#15803d' }, membrane: { name: '细胞膜', color: '#0ea5e9' }, cytoplasm: { name: '细胞质', color: '#f59e0b' },
      nucleus: { name: '细胞核', color: '#7c3aed' }, vacuole: { name: '液泡', color: '#2563eb' }, chloroplast: { name: '叶绿体', color: '#16a34a' }, mito: { name: '线粒体', color: '#ea580c' }
    };
    var KEYS = ['wall', 'membrane', 'cytoplasm', 'nucleus', 'vacuole', 'chloroplast', 'mito'];
    var MAT = { clay: { name: '黏土', color: '#f59e0b' }, card: { name: '卡纸', color: '#b45309' }, bean: { name: '豆子', color: '#92400e' }, balloon: { name: '气球', color: '#3b82f6' }, yarn: { name: '毛线', color: '#db2777' } };
    var REQ = { plant: ['wall', 'membrane', 'cytoplasm', 'nucleus', 'vacuole', 'chloroplast', 'mito'], animal: ['membrane', 'cytoplasm', 'nucleus', 'mito'] };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      initial: { kind: 'plant', mat: 'clay', part: 'wall', m_wall: 0, m_membrane: 0, m_cytoplasm: 0, m_nucleus: 0, m_vacuole: 0, m_chloroplast: 0, m_mito: 0 },
      stage: {
        type: 'canvas', height: 340, ariaLabel: '选择植物细胞或动物细胞，挑选材料，把结构放到模型上，再对照评价表改进',
        draw: function (g, w, h, s, t) {
          var kind = s.kind === 'animal' ? 'animal' : 'plant'; var part = PART[s.part] ? s.part : 'wall'; var cx = w / 2, cy = 150; var req = REQ[kind];
          var placed = function (k) { return s['m_' + k] === 1; }; var mc = function (k) { return (MAT[s['mat_' + k]] || MAT.clay).color; };
          bg(g, w, h);
          head(g, w, '细胞模型制作台', '选类型和材料，把结构放到模型上，再对照评价表改进', '综合实践');
          rr(g, 18, 78, w - 36, 142, 16, '#f8fafc', '#cbd5e1', 1.5);
          txt(g, '我的细胞模型', 30, 92, 10, C.muted, 'left', '800');
          var x0 = cx - 82, y0 = 104, cw = 164, chh = 92;
          if (placed('cytoplasm')) { rr(g, x0 + 4, y0 + 4, cw - 8, chh - 8, 24, hexA(mc('cytoplasm'), 0.22), null); }
          if (placed('wall')) { rr(g, x0, y0, cw, chh, 24, null, kind === 'animal' ? C.red : mc('wall'), 7); } else if (kind === 'plant') { g.save(); g.setLineDash([5, 4]); rr(g, x0, y0, cw, chh, 24, null, part === 'wall' ? C.blue : '#94a3b8', 2); g.restore(); }
          if (placed('membrane')) { rr(g, x0 + 6, y0 + 6, cw - 12, chh - 12, 18, null, mc('membrane'), 3); } else if (kind === 'plant') { g.save(); g.setLineDash([4, 4]); rr(g, x0 + 6, y0 + 6, cw - 12, chh - 12, 18, null, part === 'membrane' ? C.blue : '#94a3b8', 1.5); g.restore(); } else { g.save(); g.setLineDash([4, 4]); ellipse(g, cx, cy, 78, 50, null, part === 'membrane' ? C.blue : '#94a3b8', 2); g.restore(); }
          if (placed('vacuole')) { ellipse(g, cx - 26, cy + 4, 42, 26, hexA(mc('vacuole'), 0.35), kind === 'animal' ? C.red : mc('vacuole'), 2.5); } else if (kind === 'plant') { g.save(); g.setLineDash([4, 4]); ellipse(g, cx - 26, cy + 4, 42, 26, null, part === 'vacuole' ? C.blue : '#94a3b8', 1.5); g.restore(); }
          if (placed('nucleus')) { circ(g, cx + 48, cy - 12, 20, mc('nucleus'), '#ffffff', 2); circ(g, cx + 53, cy - 17, 6, hexA('#ffffff', 0.7)); } else { g.save(); g.setLineDash([4, 4]); circ(g, cx + 48, cy - 12, 20, null, part === 'nucleus' ? C.blue : '#94a3b8', 1.5); g.restore(); }
          var chl = [[cx - 66, cy - 24], [cx - 40, cy - 34], [cx - 70, cy + 26], [cx - 36, cy + 34]];
          for (var c = 0; c < chl.length; c++) { if (placed('chloroplast')) { leaf(g, chl[c][0], chl[c][1], 13, 7, -0.4 + c * 0.3, s.mat === 'bean' ? '#84cc16' : '#86efac', kind === 'animal' ? C.red : '#15803d'); } else if (kind === 'plant') { g.save(); g.setLineDash([3, 3]); leaf(g, chl[c][0], chl[c][1], 13, 7, -0.4 + c * 0.3, null, part === 'chloroplast' ? C.blue : '#94a3b8'); g.restore(); } }
          var mito = [[cx + 14, cy + 30], [cx + 60, cy + 20], [cx - 4, cy - 30]];
          for (var mi = 0; mi < mito.length; mi++) { if (placed('mito')) { ellipse(g, mito[mi][0], mito[mi][1], 12, 6, s.mat === 'bean' ? '#b45309' : mc('mito'), '#9a3412', 1.5); } else { g.save(); g.setLineDash([3, 3]); ellipse(g, mito[mi][0], mito[mi][1], 12, 6, null, part === 'mito' ? C.blue : '#94a3b8', 1.5); g.restore(); } }
          if (!KEYS.some(function (k) { return placed(k); })) txt(g, '选材料，点“放到模型上”', cx, 206, 9.5, C.muted, 'center', '700');
          if (kind === 'animal' && (placed('wall') || placed('vacuole') || placed('chloroplast'))) { txt(g, '✗ 动物细胞没有这些结构', cx, 216, 9.5, C.red, 'center', '800'); }
          var pn = PART[part];
          var reqPlaced = req.filter(function (k) { return placed(k); }).length;
          txt(g, '结构：' + reqPlaced + ' / ' + req.length + '　材料：' + (MAT[s.mat] || MAT.clay).name, cx, 236, 10, C.sub, 'center', '700');
          var tip = kind === 'plant' ? '植物细胞：细胞壁、细胞膜、细胞质、细胞核、液泡、叶绿体、线粒体' : '动物细胞：细胞膜、细胞质、细胞核、线粒体（没有细胞壁、液泡、叶绿体）';
          wrapText(g, tip, cx, 254, w - 44, 9.5, C.muted, 'center', '600', 14);
          foot(g, '模型要科学准确：植物细胞有细胞壁、液泡、叶绿体，动物细胞没有；先想清楚结构，再选材料、按比例制作、标注名称。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'kind', label: '模型类型', value: 'plant', options: [{ label: '植物细胞', value: 'plant' }, { label: '动物细胞', value: 'animal' }] },
        { type: 'buttons', id: 'mat', label: '材料', value: 'clay', options: [{ label: '黏土', value: 'clay' }, { label: '卡纸', value: 'card' }, { label: '豆子', value: 'bean' }, { label: '气球', value: 'balloon' }, { label: '毛线', value: 'yarn' }] },
        { type: 'buttons', id: 'part', label: '结构', value: 'wall', options: [{ label: '细胞壁', value: 'wall' }, { label: '细胞膜', value: 'membrane' }, { label: '细胞质', value: 'cytoplasm' }, { label: '细胞核', value: 'nucleus' }, { label: '液泡', value: 'vacuole' }, { label: '叶绿体', value: 'chloroplast' }, { label: '线粒体', value: 'mito' }] }
      ],
      actions: [
        { id: 'place', label: '放到模型上', primary: true, run: function (api) { var p = PART[api.state.part] ? api.state.part : 'wall'; var o = {}; o['m_' + p] = 1; o['mat_' + p] = api.state.mat || 'clay'; api.setMany(o); api.refresh(); if (ctx && ctx.toast) ctx.toast(PART[p].name + '放好了'); } },
        { id: 'clear', label: '清空模型', run: function (api) { api.setMany({ m_wall: 0, m_membrane: 0, m_cytoplasm: 0, m_nucleus: 0, m_vacuole: 0, m_chloroplast: 0, m_mito: 0 }); api.refresh(); } }
      ],
      readouts: [
        { label: '模型类型', value: function (s, m) { return m.kindName; } },
        { label: '已放置结构', value: function (s, m) { return m.placedText; } },
        { label: '还缺结构', value: function (s, m) { return m.missingText; } },
        { label: '多放的结构', value: function (s, m) { return m.wrongText; } },
        { label: '评价', value: function (s, m) { return m.evalText; } }
      ],
      compute: function (s) {
        var kind = s.kind === 'animal' ? 'animal' : 'plant'; var req = REQ[kind]; var placedKeys = KEYS.filter(function (k) { return s['m_' + k] === 1; });
        var missing = req.filter(function (k) { return s['m_' + k] !== 1; }); var wrong = placedKeys.filter(function (k) { return req.indexOf(k) < 0; });
        var evalText = wrong.length ? '多了不该有的结构：' + wrong.map(function (k) { return PART[k].name; }).join('、') : (missing.length ? '还缺：' + missing.map(function (k) { return PART[k].name; }).join('、') : '结构完整，科学准确');
        return { kindName: kind === 'plant' ? '植物细胞' : '动物细胞', placedText: placedKeys.length ? placedKeys.map(function (k) { return PART[k].name + '（' + (MAT[s['mat_' + k]] || MAT.clay).name + '）'; }).join('、') : '还没有', missingText: missing.length ? missing.map(function (k) { return PART[k].name; }).join('、') : '—', wrongText: wrong.length ? wrong.map(function (k) { return PART[k].name; }).join('、') : '—', evalText: evalText };
      },
      note: '做模型前先想清楚植物细胞和动物细胞的区别：植物细胞有细胞壁、液泡、叶绿体，动物细胞没有；模型是真实细胞的简化，科学准确比美观更重要。'
    });
  };

  /* ============================================================
     b7a-u2-ch1-l1 藻类、苔藓植物和蕨类植物
     ============================================================ */
  DEMOS['b7a-u2-ch1-l1'] = function (container, ctx) {
    var DATA = {
      algae: { name: '藻类', parts: '没有根、茎、叶的分化', vascular: '无输导组织', env: '大多生活在水中', examples: '衣藻、水绵、海带、紫菜', key: '全身都能吸收水分和无机盐，全身都能进行光合作用；靠孢子繁殖' },
      moss: { name: '苔藓植物', parts: '有茎、叶，根是假根', vascular: '无输导组织（茎无导管、叶无叶脉）', env: '阴湿处', examples: '葫芦藓、地钱、墙藓', key: '假根只起固着作用；叶片只有一层细胞，可作空气污染指示植物' },
      fern: { name: '蕨类植物', parts: '有根、茎、叶', vascular: '有输导组织', env: '阴湿处', examples: '肾蕨、贯众、卷柏、满江红、桫椤', key: '有输导组织，能长得比苔藓高大；古代蕨类遗体形成煤' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      initial: { burst: 0 },
      stage: {
        type: 'canvas', height: 340, ariaLabel: '切换藻类、苔藓植物和蕨类植物，观察根、茎、叶和输导组织，点一点孢子看它们怎样繁殖',
        draw: function (g, w, h, s, t) {
          var grp = DATA[s.group] ? s.group : 'algae'; var d = DATA[grp]; var cx = w / 2; var burst = s.burst ? clamp(1 - (performance.now() - s.burst) / 2200, 0, 1) : 0;
          bg(g, w, h);
          head(g, w, '藻类、苔藓和蕨类对照', '切换类群，看根、茎、叶和输导组织；再点一点孢子', '孢子植物');
          txt(g, d.parts, cx, 70, 10.5, grp === 'algae' ? C.blue : (grp === 'moss' ? C.green : C.orange), 'center', '800');
          if (grp === 'algae') {
            rr(g, 14, 80, w - 28, 146, 14, '#dbeafe', '#93c5fd', 1.5);
            wave(g, 24, w - 24, 100, 2.5, t, '#60a5fa', 1.8);
            for (var i = 0; i < 6; i++) { circ(g, 38 + i * 9, 142, 7.5, '#86efac', '#15803d', 1.5); }
            g.save(); g.strokeStyle = '#15803d'; g.lineWidth = 1.6; g.beginPath(); for (var sp = 0; sp < 6; sp++) { if (sp === 0) g.moveTo(40, 137); else g.lineTo(40 + sp * 9, sp % 2 ? 146 : 137); } g.stroke(); g.restore();
            g.save(); g.translate(cx + 30, 152); g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(-18, 0, -6, -36); g.quadraticCurveTo(14, -20, 10, 10); g.quadraticCurveTo(8, 24, 0, 30); g.fillStyle = '#a16207'; g.fill(); g.strokeStyle = '#78350f'; g.lineWidth = 1.5; g.stroke(); g.restore();
            ellipse(g, w - 46, 112, 9, 12, '#86efac', '#15803d', 1.5); ln(g, w - 46, 100, w - 52, 90, '#15803d', 1.5); ln(g, w - 46, 100, w - 40, 90, '#15803d', 1.5);
            txt(g, '水绵', 54, 166, 9.5, '#166534', 'center', '700'); txt(g, '海带', cx + 30, 200, 9.5, '#78350f', 'center', '700'); txt(g, '衣藻', w - 46, 134, 9.5, '#166534', 'center', '700');
          } else if (grp === 'moss') {
            rr(g, 14, 198, w - 28, 28, 8, '#d6b98c', '#a16207', 2);
            for (var m = 0; m < 3; m++) { var mx = 60 + m * (w - 120) / 2; ln(g, mx, 198, mx, 150, '#15803d', 3); for (var l = 0; l < 4; l++) { leaf(g, mx - 8, 184 - l * 9, 7, 4, 0.6, '#86efac', '#15803d'); leaf(g, mx + 8, 180 - l * 9, 7, 4, -0.6, '#86efac', '#15803d'); } ln(g, mx, 150, mx, 124, '#a16207', 2); ellipse(g, mx, 118, 7, 10, '#fbbf24', '#92400e', 1.5); for (var r = 0; r < 3; r++) { ln(g, mx, 198, mx - 10 + r * 8, 214, '#a16207', 1.5); } }
            txt(g, '假根', 42, 226, 9.5, '#92400e', 'left', '700'); txt(g, '茎、叶', cx, 142, 9.5, '#166534', 'center', '700'); txt(g, '孢蒴（内有孢子）', cx, 100, 9.5, '#92400e', 'center', '700');
          } else {
            rr(g, 14, 200, w - 28, 26, 8, '#d6b98c', '#a16207', 2);
            ln(g, cx - 22, 200, cx + 22, 200, '#92400e', 5);
            for (var r2 = 0; r2 < 5; r2++) { ln(g, cx - 16 + r2 * 8, 202, cx - 22 + r2 * 11, 220, '#a16207', 1.8); }
            for (var f = -1; f <= 1; f++) { var ex = cx + f * 46; g.beginPath(); g.moveTo(cx, 198); g.quadraticCurveTo(ex, 120, ex + f * 18, 88); g.strokeStyle = '#15803d'; g.lineWidth = 3; g.stroke(); for (var l2 = 0; l2 < 6; l2++) { var tt = 0.2 + l2 * 0.13; var fx = cx + (ex - cx) * tt + f * 6; var fy = 198 - tt * 100; leaf(g, fx, fy, 10, 5, f * 0.8 + 0.2, '#86efac', '#15803d'); leaf(g, fx - f * 4, fy + 8, 10, 5, -f * 0.8 + 0.2, '#86efac', '#15803d'); } }
            txt(g, '叶', cx + 58, 100, 9.5, '#166534', 'center', '700'); txt(g, '根', cx - 30, 230, 9.5, '#92400e', 'center', '700'); txt(g, '茎（根状茎）', cx + 34, 216, 9.5, '#92400e', 'center', '700');
          }
          for (var sp2 = 0; sp2 < 10; sp2++) { var ph = (t * 0.22 + sp2 / 10) % 1; var sx = cx + Math.sin(sp2 * 2.1) * (w * 0.32); var sy = 210 - ph * 100; circ(g, sx, sy, 2.2, '#f59e0b', '#ca8a04', 1); }
          if (burst > 0) { for (var b2 = 0; b2 < 14; b2++) { var ang2 = b2 * Math.PI * 2 / 14; var rad = (1 - burst) * 80 + 16; circ(g, cx + Math.cos(ang2) * rad, 160 + Math.sin(ang2) * rad * 0.6, 2.8, hexA('#f59e0b', burst), '#ca8a04', 1); } }
          txt(g, '代表植物：' + d.examples, cx, 246, 9.5, C.sub, 'center', '700');
          txt(g, '繁殖方式：孢子繁殖（孢子是生殖细胞）', cx, 264, 9.5, C.orange, 'center', '700');
          foot(g, '藻类没有根、茎、叶的分化；苔藓植物有茎、叶和假根，没有输导组织；蕨类植物有根、茎、叶和输导组织；它们都靠孢子繁殖，生殖离不开水。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'group', label: '植物类群', value: 'algae', options: [{ label: '藻类', value: 'algae' }, { label: '苔藓植物', value: 'moss' }, { label: '蕨类植物', value: 'fern' }] }
      ],
      actions: [{ id: 'spore', label: '释放孢子', primary: true, run: function (api) { api.setMany({ burst: performance.now() }); api.refresh(); if (ctx && ctx.toast) ctx.toast('孢子释放出来，能发育成新个体'); } }],
      readouts: [
        { label: '类群', value: function (s, m) { return m.name; } },
        { label: '根、茎、叶', value: function (s, m) { return m.parts; } },
        { label: '输导组织', value: function (s, m) { return m.vascular; } },
        { label: '生活环境', value: function (s, m) { return m.env; } },
        { label: '繁殖方式', value: '孢子繁殖' },
        { label: '代表植物', value: function (s, m) { return m.examples; } }
      ],
      compute: function (s) { var d = DATA[s.group] || DATA.algae; return { name: d.name, parts: d.parts, vascular: d.vascular, env: d.env, examples: d.examples }; },
      note: '藻类没有根、茎、叶的分化；苔藓植物有茎、叶和假根，没有输导组织；蕨类植物有根、茎、叶和输导组织；它们都靠孢子繁殖，生殖过程离不开水。'
    });
  };

  /* ============================================================
     b7a-u2-ch1-l2 种子植物：种子结构与植物类群
     ============================================================ */
  DEMOS['b7a-u2-ch1-l2'] = function (container, ctx) {
    var PARTS = {
      coat: { name: '种皮', func: '包在种子外面，保护胚' },
      plumule: { name: '胚芽', func: '将来发育成茎和叶' },
      hypocotyl: { name: '胚轴', func: '连接胚芽和胚根，将来发育成连接根和茎的部位' },
      radicle: { name: '胚根', func: '将来发育成根' },
      cotyledon: { name: '子叶', func: '储存或转运营养物质' },
      endosperm: { name: '胚乳', func: '储存营养物质（玉米有，菜豆没有）' }
    };
    var GROUP = {
      gymno: { name: '裸子植物', feature: '种子裸露，外面没有果皮包被；没有真正的花和果实', examples: '松、杉、柏、银杏、苏铁', key: '种子裸露' },
      angio: { name: '被子植物', feature: '种子外面有果皮包被；有根、茎、叶、花、果实、种子六大器官', examples: '桃、大豆、水稻、小麦、玉米', key: '种子有果皮包被，有真正的花和果实' }
    };
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 340, ariaLabel: '点开菜豆种子和玉米种子，看胚芽、胚轴、胚根、子叶和胚乳；再切换裸子植物和被子植物比较种子外面有没有果皮',
        draw: function (g, w, h, s, t) {
          var scene = s.scene || 'bean'; var part = PARTS[s.part] ? s.part : 'plumule'; var cx = w / 2;
          var on = function (k) { return part === k; };
          bg(g, w, h);
          head(g, w, '种子结构与植物类群', '点一点结构，看胚的组成；再切换裸子植物和被子植物', '种子植物');
          if (scene === 'bean') {
            if (on('coat')) circ(g, cx, 150, 88, hexA(C.orange, 0.12));
            ellipse(g, cx, 150, 82, 58, '#d6b98c', on('coat') ? C.orange : '#78350f', on('coat') ? 4 : 3);
            ellipse(g, cx, 150, 74, 50, '#fef3c7', '#ca8a04', 1.5);
            if (on('cotyledon')) { circ(g, cx - 30, 150, 42, hexA(C.orange, 0.12)); circ(g, cx + 10, 150, 42, hexA(C.orange, 0.12)); }
            ellipse(g, cx - 30, 150, 30, 42, '#fde68a', on('cotyledon') ? C.orange : '#ca8a04', on('cotyledon') ? 3.5 : 2);
            ellipse(g, cx + 10, 150, 30, 42, '#fde68a', on('cotyledon') ? C.orange : '#ca8a04', on('cotyledon') ? 3.5 : 2);
            if (on('plumule')) circ(g, cx + 60, 122, 15, hexA(C.orange, 0.16), C.orange, 2.5);
            leaf(g, cx + 60, 122, 12, 7, -0.6, '#86efac', '#15803d'); leaf(g, cx + 60, 122, 12, 7, 0.6, '#86efac', '#15803d');
            if (on('hypocotyl')) circ(g, cx + 60, 148, 13, hexA(C.orange, 0.16), C.orange, 2.5);
            ln(g, cx + 60, 132, cx + 60, 166, '#65a30d', 5);
            if (on('radicle')) circ(g, cx + 60, 178, 14, hexA(C.orange, 0.16), C.orange, 2.5);
            g.beginPath(); g.moveTo(cx + 55, 166); g.lineTo(cx + 60, 190); g.lineTo(cx + 65, 166); g.closePath(); g.fillStyle = '#65a30d'; g.fill(); g.strokeStyle = '#3f6212'; g.lineWidth = 1.5; g.stroke();
            txt(g, '种皮', cx - 72, 98, 9.5, on('coat') ? C.orange : C.sub, 'center', '800');
            txt(g, '子叶', cx - 10, 150, 9.5, on('cotyledon') ? C.orange : C.sub, 'center', '800');
            txt(g, '胚芽', cx + 60, 102, 9.5, on('plumule') ? C.orange : C.sub, 'center', '800');
            txt(g, '胚轴', cx + 86, 148, 9.5, on('hypocotyl') ? C.orange : C.sub, 'left', '800');
            txt(g, '胚根', cx + 86, 184, 9.5, on('radicle') ? C.orange : C.sub, 'left', '800');
            if (part === 'endosperm') txt(g, '菜豆种子没有胚乳', cx, 218, 10, C.red, 'center', '800');
          } else if (scene === 'corn') {
            if (on('coat')) circ(g, cx, 150, 70, hexA(C.orange, 0.12));
            ellipse(g, cx, 150, 56, 72, '#fde68a', on('coat') ? C.orange : '#ca8a04', on('coat') ? 4 : 3);
            if (on('endosperm')) circ(g, cx - 12, 138, 44, hexA(C.orange, 0.12));
            ellipse(g, cx - 12, 138, 36, 48, '#fef9c3', on('endosperm') ? C.orange : '#eab308', on('endosperm') ? 3.5 : 2);
            if (on('cotyledon')) circ(g, cx + 26, 162, 20, hexA(C.orange, 0.16), C.orange, 2.5);
            ellipse(g, cx + 26, 162, 12, 22, '#fde68a', on('cotyledon') ? C.orange : '#ca8a04', on('cotyledon') ? 3 : 2);
            if (on('plumule')) circ(g, cx + 34, 142, 12, hexA(C.orange, 0.16), C.orange, 2.5);
            leaf(g, cx + 34, 142, 8, 5, -0.5, '#86efac', '#15803d'); leaf(g, cx + 34, 142, 8, 5, 0.5, '#86efac', '#15803d');
            if (on('hypocotyl')) circ(g, cx + 34, 160, 10, hexA(C.orange, 0.16), C.orange, 2.5);
            ln(g, cx + 34, 148, cx + 34, 172, '#65a30d', 4);
            if (on('radicle')) circ(g, cx + 34, 182, 12, hexA(C.orange, 0.16), C.orange, 2.5);
            g.beginPath(); g.moveTo(cx + 29, 172); g.lineTo(cx + 34, 194); g.lineTo(cx + 39, 172); g.closePath(); g.fillStyle = '#65a30d'; g.fill(); g.strokeStyle = '#3f6212'; g.lineWidth = 1.2; g.stroke();
            txt(g, '果皮和种皮', cx - 48, 92, 9.5, on('coat') ? C.orange : C.sub, 'left', '800');
            txt(g, '胚乳', cx - 14, 138, 9.5, on('endosperm') ? C.orange : '#92400e', 'center', '800');
            txt(g, '胚芽', cx + 52, 136, 9.5, on('plumule') ? C.orange : C.sub, 'left', '800');
            txt(g, '胚轴', cx + 52, 158, 9.5, on('hypocotyl') ? C.orange : C.sub, 'left', '800');
            txt(g, '胚根', cx + 52, 186, 9.5, on('radicle') ? C.orange : C.sub, 'left', '800');
            txt(g, '子叶', cx + 26, 198, 9.5, on('cotyledon') ? C.orange : C.sub, 'center', '800');
          } else if (scene === 'gymno') {
            ln(g, 20, 160, w - 20, 150, '#78350f', 6);
            for (var i = 0; i < 8; i++) { var nx = 36 + i * (w - 72) / 7; ln(g, nx, 156, nx + 12, 130, '#15803d', 2); ln(g, nx, 156, nx - 8, 132, '#15803d', 2); }
            ellipse(g, cx, 164, 32, 46, '#a16207', '#78350f', 2.5);
            for (var sc = 0; sc < 5; sc++) { g.beginPath(); g.arc(cx, 132 + sc * 14, 28, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = '#78350f'; g.lineWidth = 1.5; g.stroke(); }
            for (var sd = 0; sd < 3; sd++) { ellipse(g, cx - 16 + sd * 16, 204, 7, 9, '#fde68a', '#92400e', 1.5); }
            txt(g, '球果', cx - 42, 140, 9.5, '#78350f', 'right', '700'); txt(g, '种子裸露', cx + 40, 204, 9.5, C.orange, 'left', '800');
            tag(g, '种子裸露，无果皮包被', cx, 228, '#ffedd5', '#9a3412', 10, 'center');
          } else {
            circ(g, cx, 150, 48, '#fca5a5', '#b91c1c', 2.5);
            circ(g, cx, 150, 34, '#fde68a', '#ca8a04', 2);
            ellipse(g, cx, 150, 14, 20, '#92400e', '#78350f', 2);
            leaf(g, cx + 22, 100, 22, 10, -0.5, '#86efac', '#15803d'); ln(g, cx, 102, cx, 112, '#78350f', 3);
            txt(g, '果皮', cx + 42, 124, 9.5, C.sub, 'left', '700'); txt(g, '种子', cx + 20, 152, 9.5, '#78350f', 'left', '800');
            tag(g, '种子外有果皮包被', cx, 228, '#dcfce7', '#166534', 10, 'center');
          }
          var isSeed = scene === 'bean' || scene === 'corn';
          if (isSeed) {
            var pt = PARTS[part]; var func = (scene === 'bean' && part === 'endosperm') ? '菜豆种子没有胚乳，营养物质储存在子叶里' : pt.func;
            rr(g, 16, 240, w - 32, 44, 10, '#ffffff', '#cbd5e1', 1.5);
            txt(g, pt.name + '：', 28, 254, 10.5, C.orange, 'left', '800');
            wrapText(g, func, 28, 270, w - 56, 10, C.sub, 'left', '600', 14);
          } else {
            var gd = GROUP[scene]; wrapText(g, gd.feature, cx, 246, w - 44, 10.5, C.ink, 'center', '700', 15);
          }
          foot(g, '种子由种皮和胚组成，胚包括胚芽、胚轴、胚根和子叶，是新植物的幼体；菜豆种子无胚乳，玉米种子有胚乳；裸子植物种子裸露，被子植物种子有果皮包被。', w, h, C.ink);
        }
      },
      controls: [
        { type: 'buttons', id: 'scene', label: '观察对象', value: 'bean', options: [{ label: '菜豆种子', value: 'bean' }, { label: '玉米种子', value: 'corn' }, { label: '裸子植物', value: 'gymno' }, { label: '被子植物', value: 'angio' }] },
        { type: 'buttons', id: 'part', label: '种子结构', value: 'plumule', options: [{ label: '种皮', value: 'coat' }, { label: '胚芽', value: 'plumule' }, { label: '胚轴', value: 'hypocotyl' }, { label: '胚根', value: 'radicle' }, { label: '子叶', value: 'cotyledon' }, { label: '胚乳', value: 'endosperm' }] }
      ],
      readouts: [
        { label: '观察对象', value: function (s, m) { return m.sceneName; } },
        { label: '结构 / 特点', value: function (s, m) { return m.item; } },
        { label: '位置或作用', value: function (s, m) { return m.detail; } },
        { label: '代表植物', value: function (s, m) { return m.examples; } },
        { label: '关键结论', value: function (s, m) { return m.key; } }
      ],
      compute: function (s) {
        var scene = s.scene || 'bean'; var part = PARTS[s.part] || PARTS.plumule;
        if (scene === 'gymno' || scene === 'angio') { var gd = GROUP[scene]; return { sceneName: gd.name, item: gd.feature, detail: '—', examples: gd.examples, key: gd.key }; }
        var isBean = scene === 'bean'; var name = isBean ? '菜豆种子' : '玉米种子'; var detail = (isBean && s.part === 'endosperm') ? '菜豆种子没有胚乳，营养物质储存在子叶里' : part.func; var item = (isBean && s.part === 'endosperm') ? '胚乳（无）' : (scene === 'corn' && s.part === 'coat' ? '果皮和种皮' : part.name);
        return { sceneName: name, item: item, detail: detail, examples: '—', key: isBean ? '菜豆种子有两片子叶，无胚乳，营养物质储存在子叶里' : '玉米种子有一片子叶，有胚乳，营养物质储存在胚乳里；玉米粒是果实' };
      },
      note: '种子由种皮和胚组成，胚包括胚芽、胚轴、胚根和子叶，是新植物的幼体；菜豆种子无胚乳，玉米种子有胚乳；裸子植物种子裸露，被子植物种子有果皮包被。'
    });
  };
})();


