/* 生物七下 第四单元第2-5章知识点动画（人体的营养 / 呼吸 / 物质运输 / 废物排出）
   统一使用 XC_KIT.ui；只写本文件。 */
(function () {
  'use strict';
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var D = XC_KIT.D;
  var C = { blue: '#2563EB', green: '#059669', purple: '#7C3AED', orange: '#EA580C', cyan: '#0891B2', red: '#DC2626', pink: '#DB2777', ink: '#0f172a', sub: '#475569', muted: '#64748b', line: '#cbd5e1', bg: '#f8fbff', white: '#ffffff', amber: '#f59e0b' };
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  var EMOJI = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

  function bg(g, w, h) { g.fillStyle = C.bg; g.fillRect(0, 0, w, h); }
  function txt(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = color || C.sub; g.textAlign = align || 'left'; g.textBaseline = 'middle';
    g.fillText(String(str), x, y);
  }
  function halo(g, str, x, y, size, color, align, weight) {
    g.font = (weight || '800') + ' ' + (size || 12) + 'px ' + FONT;
    g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.strokeText(String(str), x, y);
    g.fillStyle = color || C.ink; g.fillText(String(str), x, y);
  }
  function rr(g, x, y, w, h, r, fill, stroke, lw) {
    D.rr(g, x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.5; g.stroke(); }
  }
  function circ(g, x, y, r, fill, stroke, lw) { D.circle(g, x, y, r, fill, stroke, lw); }
  function ln(g, x1, y1, x2, y2, color, width, dash) { D.line(g, x1, y1, x2, y2, color, width, dash); }
  function arr(g, x1, y1, x2, y2, color, width) { D.arrow(g, x1, y1, x2, y2, color, width); }
  function bigEmoji(g, emoji, x, y, size) {
    g.save(); g.font = (size || 30) + 'px ' + EMOJI; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(emoji, x, y); g.restore();
  }
  function tag(g, str, x, y, bgc, fg, size, anchor) {
    size = size || 11;
    g.font = '700 ' + size + 'px ' + FONT;
    var tw = g.measureText(str).width, pw = tw + 14, ph = size + 9;
    var left = anchor === 'right' ? x - pw : (anchor === 'center' ? x - pw / 2 : x);
    rr(g, left, y - ph / 2, pw, ph, ph / 2, bgc || '#e0f2fe');
    txt(g, str, left + pw / 2, y + 0.5, size, fg || '#0369a1', 'center', '700');
    return pw;
  }
  function wrap(g, str, x, y, maxW, lh, size, color, weight) {
    g.font = (weight || '600') + ' ' + (size || 12) + 'px ' + FONT;
    g.fillStyle = color || C.sub; g.textAlign = 'left'; g.textBaseline = 'middle';
    var line = '', yy = y;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if (line && g.measureText(line + ch).width > maxW) { g.fillText(line, x, yy); line = ch; yy += lh; }
      else line += ch;
    }
    if (line) { g.fillText(line, x, yy); }
    return yy;
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(c1, c2, k) {
    var a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    var r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, k));
    var g2 = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k));
    var bl = Math.round(lerp(a & 255, b & 255, k));
    return 'rgb(' + r + ',' + g2 + ',' + bl + ')';
  }
  function panel(g, x, y, w, h) { rr(g, x, y, w, h, 12, '#ffffff', '#e2e8f0', 1.5); }
  var RANGE_UNITS = { pos: '%', dust: '%', diaphragm: '%', flow: '%', settle: '%', wound: '%', progress: '%', filter: '%', reabsorb: '%' };
  function syncRangeOutputs(api) {
    api.elements('output[data-out]').forEach(function (o) {
      var id = o.getAttribute('data-out');
      if (RANGE_UNITS[id] !== undefined) o.textContent = String(api.state[id]) + RANGE_UNITS[id];
    });
  }

  /* ============================================================
     b7b-u4-ch2-l1 食物中的营养物质
     ============================================================ */
  DEMOS['b7b-u4-ch2-l1'] = function (container, ctx) {
    var NUTRI = ['糖类', '蛋白质', '脂肪', '维生素', '无机盐', '水'];
    var NCOL = ['#f59e0b', '#dc2626', '#a16207', '#7c3aed', '#0891b2', '#2563eb'];
    var FOODS = {
      rice: { name: '米饭', emoji: '🍚', bg: '#fef3c7', bars: [3, 1, 0, 0, 0, 2], main: '米饭、面条、馒头等主食富含糖类（淀粉），是人体最主要的供能物质。', iodine: '变蓝黑色', oil: '油迹不明显', heat: '变软，没有明显凝固', iodineNote: '淀粉遇碘变蓝黑色，说明米饭含淀粉。', oilNote: '白纸上没有明显油迹。', heatNote: '加热后变软，没有明显凝固。' },
      peanut: { name: '花生', emoji: '🥜', bg: '#fde68a', bars: [1, 2, 3, 1, 1, 0], main: '花生富含脂肪和蛋白质；脂肪是备用能源物质。', iodine: '基本不变色', oil: '留下明显油迹', heat: '没有明显凝固', iodineNote: '颜色基本不变，说明淀粉很少。', oilNote: '白纸上留下油迹，说明花生含脂肪。', heatNote: '加热后没有明显凝固。' },
      egg: { name: '鸡蛋', emoji: '🥚', bg: '#fef9c3', bars: [0, 3, 2, 1, 1, 2], main: '鸡蛋富含蛋白质；蛋白质是建造和修复身体的重要原料。', iodine: '基本不变色', oil: '油迹不明显', heat: '蛋清凝固变白', iodineNote: '颜色基本不变，说明淀粉很少。', oilNote: '白纸上没有明显油迹。', heatNote: '蛋清凝固成白色固体，说明鸡蛋含蛋白质。' },
      spinach: { name: '菠菜', emoji: '🥬', bg: '#dcfce7', bars: [1, 1, 0, 3, 2, 3], main: '菠菜富含维生素、无机盐和膳食纤维，有助于肠道健康。', iodine: '基本不变色', oil: '油迹不明显', heat: '叶片变软', iodineNote: '颜色基本不变，说明淀粉很少。', oilNote: '白纸上没有明显油迹。', heatNote: '叶片变软，没有明显凝固。' },
      liver: { name: '猪肝', emoji: '🥩', bg: '#fecaca', bars: [1, 3, 1, 3, 3, 2], main: '猪肝富含铁和维生素 A，也含有较多蛋白质。', iodine: '基本不变色', oil: '油迹不明显', heat: '颜色加深变硬', iodineNote: '颜色基本不变，说明淀粉很少。', oilNote: '白纸上没有明显油迹。', heatNote: '颜色加深、变硬，没有明显凝固。' }
    };
    var LACK = {
      ca: { name: '缺钙', part: 'bone', text: '儿童缺钙会影响骨骼发育，容易得佝偻病；中老年人缺钙容易骨质疏松。', foods: '牛奶、豆制品、虾皮、绿叶蔬菜' },
      fe: { name: '缺铁', part: 'blood', text: '铁是血红蛋白的组成成分，缺铁容易得缺铁性贫血，面色苍白、容易乏力。', foods: '瘦肉、动物肝脏、动物血、蛋黄' },
      iod: { name: '缺碘', part: 'neck', text: '碘是合成甲状腺激素的原料，缺碘会引起甲状腺肿大（大脖子病）。', foods: '加碘盐、海带、紫菜、海鱼' },
      va: { name: '缺维生素 A', part: 'eyes', text: '皮肤干燥，夜间看不清东西（夜盲症）。', foods: '动物肝脏、蛋黄、胡萝卜、深绿色蔬菜' },
      vc: { name: '缺维生素 C', part: 'gums', text: '牙龈容易出血，抵抗力下降。', foods: '新鲜蔬菜、水果，如柑橘、猕猴桃、青椒' },
      vd: { name: '缺维生素 D', part: 'bone', text: '影响钙的吸收，儿童容易得佝偻病，成人容易骨质疏松。', foods: '鱼肝油、蛋黄、动物肝脏；多晒太阳' }
    };
    function calc(s) {
      var f = FOODS[s.food] || FOODS.rice;
      var lack = LACK[s.lack] || LACK.ca;
      var testName = s.test === 'iodine' ? '滴碘液' : (s.test === 'oil' ? '白纸挤压' : '加热');
      var testShort = s.test === 'iodine' ? f.iodine : (s.test === 'oil' ? f.oil : f.heat);
      var testNote = s.test === 'iodine' ? f.iodineNote : (s.test === 'oil' ? f.oilNote : f.heatNote);
      return { f: f, lack: lack, testName: testName, testShort: testShort, testNote: testNote };
    }
    function drawBody(g, cx, top, lack, t) {
      var hy = top + 34, hr = 18;
      circ(g, cx, hy, hr, '#fde7d7', '#d6a27a', 1.5);
      circ(g, cx - 6, hy - 3, 1.8, '#334155'); circ(g, cx + 6, hy - 3, 1.8, '#334155');
      ln(g, cx - 5, hy + 8, cx + 5, hy + 8, '#b45309', 1.6);
      rr(g, cx - 20, hy + 18, 40, 58, 12, '#e0f2fe', '#7dd3fc', 1.5);
      ln(g, cx - 20, hy + 28, cx - 34, hy + 62, '#7dd3fc', 6); ln(g, cx + 20, hy + 28, cx + 34, hy + 62, '#7dd3fc', 6);
      ln(g, cx - 10, hy + 76, cx - 14, hy + 112, '#7dd3fc', 7); ln(g, cx + 10, hy + 76, cx + 14, hy + 112, '#7dd3fc', 7);
      var pulse = 0.2 + 0.14 * Math.sin(t * 3);
      var hx = cx, hyy = hy + 48, hrx = 24, hry = 28, label = '血液';
      if (lack.part === 'bone') { hyy = hy + 64; hrx = 28; hry = 54; label = '骨骼'; }
      else if (lack.part === 'neck') { hyy = hy + 17; hrx = 14; hry = 9; label = '甲状腺'; }
      else if (lack.part === 'eyes') { hyy = hy - 3; hrx = 16; hry = 10; label = '眼睛'; }
      else if (lack.part === 'gums') { hyy = hy + 9; hrx = 11; hry = 7; label = '牙龈'; }
      g.save(); g.globalAlpha = pulse + 0.25; g.fillStyle = '#f97316'; g.beginPath(); g.ellipse(hx, hyy, hrx, hry, 0, 0, Math.PI * 2); g.fill(); g.restore();
      if (lack.part === 'blood') { for (var i = 0; i < 5; i++) circ(g, cx - 12 + i * 6, hy + 40 + (i % 2) * 9, 2.6, '#dc2626'); }
      tag(g, label, cx, top + 166, '#ffedd5', '#c2410c', 11, 'center');
    }
    function drawTest(g, test, f, cx, cy, t) {
      var ph = (t % 2.4) / 2.4;
      if (test === 'iodine') {
        g.beginPath(); g.ellipse(cx, cy + 26, 34, 10, 0, 0, Math.PI * 2); g.fillStyle = '#e2e8f0'; g.fill();
        bigEmoji(g, f.emoji, cx, cy + 12, 34);
        rr(g, cx - 4, cy - 46, 8, 22, 3, '#cbd5e1', '#94a3b8', 1);
        rr(g, cx - 7, cy - 54, 14, 10, 3, '#94a3b8');
        var dy = cy - 26 + Math.min(1, ph * 1.6) * 30;
        circ(g, cx, dy, 3.2, '#78350f');
        if (ph > 0.55) {
          var isStarch = f.iodine.indexOf('蓝黑') >= 0;
          g.save(); g.globalAlpha = 0.78; circ(g, cx, cy + 12, 14, isStarch ? '#1e3a8a' : '#b45309'); g.restore();
          txt(g, isStarch ? '变蓝黑' : '颜色基本不变', cx, cy + 48, 11, C.sub, 'center', '700');
        }
        txt(g, '滴碘液（检测淀粉）', cx, cy + 64, 10, C.muted, 'center', '600');
      } else if (test === 'oil') {
        rr(g, cx - 38, cy - 14, 76, 58, 6, '#ffffff', '#cbd5e1', 1.5);
        bigEmoji(g, f.emoji, cx, cy + 12, 32);
        var hasOil = f.oil.indexOf('明显油迹') >= 0;
        var rad = 6 + 22 * Math.min(1, ph * 1.4);
        if (hasOil) { g.save(); g.globalAlpha = 0.5; circ(g, cx + 8, cy + 22, rad, '#f59e0b'); g.restore(); }
        else { g.save(); g.globalAlpha = 0.25; circ(g, cx + 4, cy + 20, 7, '#60a5fa'); g.restore(); }
        txt(g, '白纸挤压（检测脂肪）', cx, cy + 64, 10, C.muted, 'center', '600');
      } else {
        g.beginPath(); g.ellipse(cx, cy + 26, 34, 9, 0, 0, Math.PI * 2); g.fillStyle = '#e2e8f0'; g.fill();
        for (var k = -1; k <= 1; k++) {
          var hgt = 18 + 6 * Math.sin(t * 9 + k * 1.7);
          g.beginPath(); g.moveTo(cx + k * 12 - 6, cy + 42); g.quadraticCurveTo(cx + k * 12, cy + 42 - hgt, cx + k * 12 + 6, cy + 42); g.closePath();
          g.fillStyle = k === 0 ? '#f97316' : '#fbbf24'; g.fill();
        }
        bigEmoji(g, f.emoji, cx, cy + 12, 34);
        if (f.heat.indexOf('凝固') >= 0 && ph > 0.5) {
          g.save(); g.globalAlpha = 0.88; g.beginPath(); g.ellipse(cx, cy + 14, 20, 15, 0, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#e2e8f0'; g.stroke(); g.restore();
          txt(g, '蛋清凝固', cx, cy + 58, 10, C.sub, 'center', '700');
        }
        txt(g, '加热（检测蛋白质）', cx, cy + 66, 10, C.muted, 'center', '600');
      }
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 316, ariaLabel: '选择食物，查看它含有的营养物质，或做检测、看缺乏某种营养的表现',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var f = m.f;
          bg(g, w, h);
          txt(g, '食物营养检测台', 14, 18, 14, C.ink, 'left', '800');
          tag(g, s.view === 'nut' ? '看营养组成' : (s.view === 'test' ? '做检测实验' : '看缺乏表现'), w - 12, 18, '#e0f2fe', '#0369a1', 11, 'right');
          var lx = 12, lw = Math.min(148, w * 0.42), ly = 34, lh = h - 46;
          var rx = lx + lw + 8, rw = w - rx - 12;
          panel(g, lx, ly, lw, lh); panel(g, rx, ly, rw, lh);
          var cxL = lx + lw / 2;
          if (s.view === 'lack') {
            drawBody(g, cxL, ly + 22, m.lack, t);
          } else if (s.view === 'nut') {
            circ(g, cxL, ly + 62, Math.min(44, lw * 0.33), hexA(f.bg, 0.9), '#e2e8f0', 1.5);
            bigEmoji(g, f.emoji, cxL, ly + 62, Math.min(48, lw * 0.34));
            txt(g, f.name, cxL, ly + 110, 15, C.ink, 'center', '800');
            wrap(g, f.main, lx + 12, ly + 134, lw - 24, 17, 11, C.sub, '600');
          } else {
            txt(g, f.name, cxL, ly + 20, 14, C.ink, 'center', '800');
            drawTest(g, s.test, f, cxL, ly + 82, t);
            wrap(g, m.testNote, lx + 12, ly + 164, lw - 24, 16, 11, C.sub, '600');
          }
          if (s.view === 'nut') {
            txt(g, '营养组成', rx + 12, ly + 18, 13, C.ink, 'left', '800');
            for (var i = 0; i < NUTRI.length; i++) {
              var y = ly + 48 + i * 30;
              txt(g, NUTRI[i], rx + 12, y, 11, C.sub, 'left', '700');
              for (var k = 0; k < 3; k++) rr(g, rx + 62 + k * 16, y - 5, 12, 10, 3, k < f.bars[i] ? NCOL[i] : '#e2e8f0');
              txt(g, f.bars[i] >= 3 ? '富含' : (f.bars[i] === 2 ? '较多' : (f.bars[i] === 1 ? '少量' : '很少')), rx + rw - 10, y, 10, C.muted, 'right', '600');
            }
            wrap(g, '不同食物营养不同，要搭配着吃。', rx + 12, ly + 238, rw - 24, 15, 10, C.muted, '600');
          } else if (s.view === 'test') {
            txt(g, '检测结果', rx + 12, ly + 18, 13, C.ink, 'left', '800');
            tag(g, m.testName, rx + 12, ly + 46, '#e0f2fe', '#0369a1', 10, 'left');
            var yy = wrap(g, m.testNote, rx + 12, ly + 72, rw - 24, 18, 12, C.ink, '700');
            wrap(g, '检测只帮助判断一种成分，营养还要全面看。', rx + 12, Math.min(ly + lh - 40, yy + 26), rw - 24, 15, 10, C.muted, '600');
          } else {
            txt(g, m.lack.name, rx + 12, ly + 18, 13, C.orange, 'left', '800');
            var yy2 = wrap(g, m.lack.text, rx + 12, ly + 48, rw - 24, 18, 12, C.ink, '700');
            var y3 = Math.min(ly + lh - 62, yy2 + 26);
            txt(g, '推荐食物', rx + 12, y3, 11, C.green, 'left', '800');
            wrap(g, m.lack.foods, rx + 12, y3 + 20, rw - 24, 16, 11, C.sub, '600');
          }
        }
      },
      controls: [
        { type: 'buttons', id: 'food', label: '选择食物', value: 'rice', options: [{ label: '米饭', value: 'rice' }, { label: '花生', value: 'peanut' }, { label: '鸡蛋', value: 'egg' }, { label: '菠菜', value: 'spinach' }, { label: '猪肝', value: 'liver' }] },
        { type: 'buttons', id: 'view', label: '查看内容', value: 'nut', options: [{ label: '营养组成', value: 'nut' }, { label: '检测实验', value: 'test' }, { label: '缺乏表现', value: 'lack' }] },
        { type: 'buttons', id: 'test', label: '检测方法（检测实验时用）', value: 'iodine', options: [{ label: '滴碘液', value: 'iodine' }, { label: '白纸挤压', value: 'oil' }, { label: '加热', value: 'heat' }] },
        { type: 'select', id: 'lack', label: '缺乏哪种营养（缺乏表现时用）', value: 'ca', options: [{ label: '缺钙', value: 'ca' }, { label: '缺铁', value: 'fe' }, { label: '缺碘', value: 'iod' }, { label: '缺维生素 A', value: 'va' }, { label: '缺维生素 C', value: 'vc' }, { label: '缺维生素 D', value: 'vd' }] }
      ],
      readouts: [
        { label: '主要营养物质', value: function (s, m) { return m.f.main; } },
        { label: '检测现象', value: function (s, m) { return s.view === 'test' ? m.testName + '：' + m.testShort : '—'; } },
        { label: '缺乏表现', value: function (s, m) { return s.view === 'lack' ? m.lack.text : '—'; } },
        { label: '推荐食物', value: function (s, m) { return s.view === 'lack' ? m.lack.foods : '—'; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      note: '糖类是主要供能物质，蛋白质是建造和修复身体的重要原料，脂肪是备用能源物质；维生素不供能但不可缺少。检测时碘液不能入口，实验后要洗手。'
    });
  };

  /* ============================================================
     b7b-u4-ch2-l2 消化和吸收：食物在消化道里的旅行
     ============================================================ */
  DEMOS['b7b-u4-ch2-l2'] = function (container, ctx) {
    var NUTRI = {
      starch: { name: '淀粉', emoji: '🍚', color: '#f59e0b', final: '葡萄糖', stages: [
        { text: '唾液淀粉酶把部分淀粉分解成麦芽糖', juice: '唾液', product: '麦芽糖' },
        { text: '胃液不能分解淀粉，淀粉基本不消化', juice: '胃液', product: '淀粉' },
        { text: '胰液、肠液把淀粉彻底分解成葡萄糖', juice: '胰液、肠液', product: '葡萄糖' },
        { text: '营养物质已在小肠被吸收，大肠吸收少量水、无机盐和维生素', juice: '—', product: '—' }
      ] },
      protein: { name: '蛋白质', emoji: '🥩', color: '#dc2626', final: '氨基酸', stages: [
        { text: '牙齿咀嚼磨碎食物，蛋白质基本不消化', juice: '唾液', product: '蛋白质' },
        { text: '胃蛋白酶把部分蛋白质分解成多肽', juice: '胃液', product: '多肽' },
        { text: '胰液、肠液把蛋白质彻底分解成氨基酸', juice: '胰液、肠液', product: '氨基酸' },
        { text: '营养物质已在小肠被吸收，大肠吸收少量水、无机盐和维生素', juice: '—', product: '—' }
      ] },
      fat: { name: '脂肪', emoji: '🥜', color: '#a16207', final: '甘油和脂肪酸', stages: [
        { text: '牙齿咀嚼磨碎食物，脂肪基本不消化', juice: '唾液', product: '脂肪' },
        { text: '胃液不能分解脂肪，脂肪基本不消化', juice: '胃液', product: '脂肪' },
        { text: '胆汁把脂肪乳化成脂肪微粒，胰液、肠液把脂肪分解成甘油和脂肪酸', juice: '胆汁、胰液、肠液', product: '甘油和脂肪酸' },
        { text: '营养物质已在小肠被吸收，大肠吸收少量水、无机盐和维生素', juice: '—', product: '—' }
      ] }
    };
    var STATIONS = ['口腔', '胃', '小肠', '大肠'];
    var lastT = 0;
    function stationIndex(pos) { return pos < 16 ? 0 : (pos < 49 ? 1 : (pos < 82 ? 2 : 3)); }
    function calc(s) {
      var n = NUTRI[s.nutrient] || NUTRI.starch;
      var idx = stationIndex(Number(s.pos) || 0);
      var st = n.stages[idx];
      return { n: n, idx: idx, station: STATIONS[idx], effect: st.text, juice: st.juice, product: st.product, final: n.final };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '选择淀粉、蛋白质或脂肪，跟随食物经过口腔、胃、小肠和大肠，观察它在哪里被怎样消化',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var n = m.n; var pos = Number(s.pos) || 0;
          bg(g, w, h);
          txt(g, '食物在消化道里的旅行', 14, 18, 14, C.ink, 'left', '800');
          tag(g, n.name + ' · 最终变成' + n.final, w - 12, 18, hexA(n.color, 0.16), n.color, 11, 'right');
          var xs = [w * 0.14, w * 0.38, w * 0.62, w * 0.86];
          var ry = 92;
          ln(g, xs[0], ry, xs[3], ry, '#e2e8f0', 5);
          var px = xs[0] + (xs[3] - xs[0]) * pos / 100;
          ln(g, xs[0], ry, px, ry, hexA(n.color, 0.55), 5);
          for (var i = 0; i < xs.length; i++) {
            var active = i === m.idx;
            if (active) { circ(g, xs[i], ry, 27 + 3 * Math.sin(t * 4), hexA(n.color, 0.16), hexA(n.color, 0.5), 2); }
            circ(g, xs[i], ry, 21, active ? hexA(n.color, 0.2) : '#ffffff', active ? n.color : '#94a3b8', active ? 2.5 : 1.8);
            txt(g, ['口', '胃', '肠', '大'][i], xs[i], ry + 0.5, 15, active ? n.color : C.sub, 'center', '800');
            txt(g, STATIONS[i], xs[i], ry + 38, 11.5, active ? C.ink : C.muted, 'center', active ? '800' : '600');
          }
          txt(g, '咽、食道', (xs[0] + xs[1]) / 2, ry - 34, 10, C.muted, 'center', '600');
          txt(g, '肛门', xs[3] + 12, ry - 34, 10, C.muted, 'center', '600');
          bigEmoji(g, n.emoji, px, ry - 4 + Math.sin(t * 4) * 3, 22);
          circ(g, px, ry - 4 + Math.sin(t * 4) * 3, 14, null, hexA(n.color, 0.7), 1.5);
          rr(g, 12, 142, w - 24, 124, 12, '#ffffff', '#e2e8f0', 1.5);
          txt(g, '当前站点：' + m.station, 26, 162, 14, n.color, 'left', '800');
          var yy = wrap(g, m.effect, 26, 188, w - 52, 19, 12.5, C.ink, '700');
          var infoY = Math.min(240, yy + 24);
          txt(g, '消化液：' + m.juice, 26, infoY, 11.5, C.sub, 'left', '700');
          txt(g, '这里得到：' + m.product, 26, infoY + 18, 11.5, C.sub, 'left', '700');
          txt(g, '最终产物：' + n.final, w - 26, 254, 11.5, n.color, 'right', '800');
          txt(g, '拖动“食物位置”滑块，或点“自动走一遍”，看看每一站发生了什么', w / 2, 284, 11, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'nutrient', label: '选择营养物质', value: 'starch', options: [{ label: '淀粉', value: 'starch' }, { label: '蛋白质', value: 'protein' }, { label: '脂肪', value: 'fat' }] },
        { type: 'range', id: 'pos', label: '食物在消化道中的位置', min: 0, max: 100, step: 1, value: 0, unit: '%' }
      ],
      actions: [
        { id: 'play', label: '自动走一遍', primary: true, run: function (api) { if (api.state.pos >= 100) api.set('pos', 0); api.state.auto = 1; api.refresh(); } },
        { id: 'pause', label: '暂停', run: function (api) { api.state.auto = 0; api.refresh(); } },
        { id: 'reset', label: '从头开始', run: function (api) { api.state.auto = 0; api.set('pos', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '当前站点', value: function (s, m) { return m.station; } },
        { label: '在这里的变化', value: function (s, m) { return m.effect; } },
        { label: '消化液', value: function (s, m) { return m.juice; } },
        { label: '最终产物', value: function (s, m) { return m.final; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) {
          var np = Math.min(100, Number(api.state.pos) + dt * 26);
          api.set('pos', np);
          if (np >= 100) api.state.auto = 0;
          api.refresh();
        }
      },
      note: '淀粉在口腔开始消化，蛋白质在胃开始消化，脂肪在小肠开始消化；最终都在小肠被分解成小分子并被吸收。胆汁只乳化脂肪，不含消化酶。'
    });
  };

  /* ============================================================
     b7b-u4-ch2-l3 合理营养与食品安全：三餐搭配 + 食品标签
     ============================================================ */
  DEMOS['b7b-u4-ch2-l3'] = function (container, ctx) {
    var esc = XC_KIT.util.esc;
    var FOODS = [
      { id: 'rice', name: '米饭', emoji: '🍚', group: '主食' },
      { id: 'bread', name: '全麦面包', emoji: '🍞', group: '主食' },
      { id: 'porridge', name: '小米粥', emoji: '🥣', group: '主食' },
      { id: 'broccoli', name: '西兰花', emoji: '🥦', group: '蔬果' },
      { id: 'spinach', name: '菠菜', emoji: '🥬', group: '蔬果' },
      { id: 'apple', name: '苹果', emoji: '🍎', group: '蔬果' },
      { id: 'egg', name: '鸡蛋', emoji: '🥚', group: '肉蛋奶豆' },
      { id: 'milk', name: '牛奶', emoji: '🥛', group: '肉蛋奶豆' },
      { id: 'meat', name: '瘦肉', emoji: '🥩', group: '肉蛋奶豆' },
      { id: 'tofu', name: '豆腐', emoji: '🧈', group: '肉蛋奶豆' },
      { id: 'fried', name: '炸鸡', emoji: '🍗', group: '零食饮料' },
      { id: 'milktea', name: '奶茶', emoji: '🧋', group: '零食饮料' },
      { id: 'chips', name: '薯片', emoji: '🍟', group: '零食饮料' },
      { id: 'soda', name: '含糖饮料', emoji: '🥤', group: '零食饮料' }
    ];
    var BYID = {}; FOODS.forEach(function (f) { BYID[f.id] = f; });
    var GROUPS = ['主食', '蔬果', '肉蛋奶豆', '零食饮料'];
    var MEALS = [{ id: 'breakfast', name: '早餐' }, { id: 'lunch', name: '午餐' }, { id: 'dinner', name: '晚餐' }];
    var RECOMMEND = { breakfast: ['bread', 'egg', 'milk', 'apple'], lunch: ['rice', 'meat', 'broccoli'], dinner: ['porridge', 'spinach', 'tofu'] };
    var LABELS = {
      milk: { name: '纯牛奶', emoji: '🥛', ingredients: '生牛乳', prod: '2026-12-01', shelf: '6 个月', expiry: '2027-06-01', store: '常温避光保存，开封后冷藏并尽快喝完', tip: '配料表只有生牛乳，蛋白质含量较高；买时看生产日期和保质期，临期不要囤太多。' },
      chips: { name: '薯片', emoji: '🍟', ingredients: '马铃薯、植物油、食用盐、味精、香精', prod: '2026-11-20', shelf: '9 个月', expiry: '2027-08-20', store: '阴凉干燥处，开封后尽快吃完', tip: '配料表前两位是马铃薯和植物油，油和盐较多；偶尔吃可以，别天天当零食。' },
      soda: { name: '含糖饮料', emoji: '🥤', ingredients: '水、白砂糖、果葡糖浆、柠檬酸、香精', prod: '2026-12-15', shelf: '12 个月', expiry: '2027-12-15', store: '阴凉干燥处，开封后冷藏', tip: '白砂糖和果葡糖浆排在前面，糖较多；不能用它代替白开水。' }
    };
    var CSS = '<style>' +
      '.b7m{font-family:"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif;font-size:12px;color:#334155;line-height:1.5}' +
      '.b7m *{box-sizing:border-box}' +
      '.b7m-meals{display:flex;gap:8px;flex-wrap:wrap}' +
      '.b7m-meal{flex:1 1 150px;min-width:136px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:8px 10px;transition:box-shadow .2s}' +
      '.b7m-meal.on{border-color:#93c5fd;background:#f8fbff}' +
      '.b7m-h{display:flex;align-items:center;justify-content:space-between;font-weight:800;font-size:13px;color:#0f172a;margin-bottom:4px}' +
      '.b7m-badge{font-size:10px;color:#2563eb;background:#dbeafe;border-radius:999px;padding:1px 7px}' +
      '.b7m-chip{display:inline-flex;align-items:center;gap:3px;border:1px solid #e2e8f0;background:#fff;border-radius:999px;padding:2px 8px;margin:3px 4px 0 0;cursor:pointer;font-size:11px;color:#0f172a}' +
      '.b7m-chip:hover{border-color:#fca5a5;background:#fef2f2}' +
      '.b7m-empty{color:#94a3b8;font-size:11px;padding:4px 0}' +
      '.b7m-tray{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:8px 10px;margin-top:8px}' +
      '.b7m-group{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:3px 0}' +
      '.b7m-glabel{font-size:11px;font-weight:800;color:#475569;width:58px;flex:0 0 58px}' +
      '.b7m-add{border:1px solid #e2e8f0;background:#f8fafc;border-radius:8px;padding:3px 8px;font-size:11px;cursor:pointer;color:#0f172a}' +
      '.b7m-add:hover{border-color:#93c5fd;background:#eff6ff}' +
      '.b7m-advice{margin-top:8px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:7px 10px;font-size:11.5px;color:#78350f}' +
      '.b7m-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}' +
      '.b7m-tab{border:1px solid #e2e8f0;background:#fff;border-radius:999px;padding:4px 12px;font-size:11.5px;cursor:pointer;color:#475569}' +
      '.b7m-tab.on{background:#2563eb;border-color:#2563eb;color:#fff;font-weight:700}' +
      '.b7m-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px}' +
      '.b7m-row{display:flex;gap:8px;padding:4px 0;border-bottom:1px dashed #e2e8f0;font-size:11.5px}' +
      '.b7m-row:last-child{border-bottom:0}' +
      '.b7m-k{flex:0 0 62px;color:#64748b;font-weight:700}' +
      '.b7m-v{flex:1;color:#0f172a}' +
      '</style>';
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function stats(ids) {
      var st = { main: 0, protein: 0, veg: 0, junk: 0 };
      (ids || []).forEach(function (id) {
        var f = BYID[id]; if (!f) return;
        if (f.group === '主食') st.main++; else if (f.group === '肉蛋奶豆') st.protein++; else if (f.group === '蔬果') st.veg++; else st.junk++;
      });
      return st;
    }
    function calc(s) {
      var meals = s.meals || RECOMMEND;
      var mstats = {}, missing = [], texts = {};
      MEALS.forEach(function (ml) {
        var st = stats(meals[ml.id] || []); mstats[ml.id] = st;
        var lack = []; if (!st.main) lack.push('主食'); if (!st.protein) lack.push('蛋白质'); if (!st.veg) lack.push('蔬果');
        if (lack.length) missing.push(ml.name + '缺' + lack.join('、'));
        var ids = meals[ml.id] || [];
        texts[ml.id] = ids.length ? ids.map(function (id) { return BYID[id] ? BYID[id].name : ''; }).join('、') : '还没选';
      });
      var junk = mstats.breakfast.junk + mstats.lunch.junk + mstats.dinner.junk;
      var balanced = missing.length === 0 && junk === 0;
      var label = balanced ? '较均衡' : (missing.length === 0 ? '有零食，需注意' : '需调整');
      var detail = balanced ? '三餐都有主食、蛋白质和蔬果，没有高油高糖零食，搭配较均衡。' : (missing.length ? missing.join('；') + '。' : '') + (junk ? '有 ' + junk + ' 份零食，偶尔可以，别天天吃。' : '');
      return { label: label, detail: detail, text: texts };
    }
    function render(api) {
      var s = api.state, m = calc(s), h = '';
      if (s.view === 'labels') {
        var lab = LABELS[s.labelId] || LABELS.milk;
        h += CSS + '<div class="b7m">';
        h += '<div class="b7m-tabs">' + Object.keys(LABELS).map(function (k) {
          return '<button type="button" class="b7m-tab ' + (k === s.labelId ? 'on' : '') + '" data-label="' + k + '">' + LABELS[k].emoji + ' ' + esc(LABELS[k].name) + '</button>';
        }).join('') + '</div>';
        h += '<div class="b7m-card"><div style="font-weight:800;font-size:13px;color:#0f172a;margin-bottom:4px">' + lab.emoji + ' ' + esc(lab.name) + '</div>';
        h += '<div class="b7m-row"><div class="b7m-k">配料表</div><div class="b7m-v">' + esc(lab.ingredients) + '<br><span style="color:#64748b;font-size:10.5px">配料表按含量从多到少排列，排在前面的是含量较多的原料。</span></div></div>';
        h += '<div class="b7m-row"><div class="b7m-k">生产日期</div><div class="b7m-v">' + lab.prod + '</div></div>';
        h += '<div class="b7m-row"><div class="b7m-k">保质期</div><div class="b7m-v">' + lab.shelf + '</div></div>';
        h += '<div class="b7m-row"><div class="b7m-k">到期时间</div><div class="b7m-v"><strong>' + lab.expiry + '</strong>（生产日期 + 保质期）</div></div>';
        h += '<div class="b7m-row"><div class="b7m-k">贮存条件</div><div class="b7m-v">' + esc(lab.store) + '</div></div></div>';
        h += '<div class="b7m-advice">小提醒：' + esc(lab.tip) + '</div></div>';
        api.setStageHtml(h); return;
      }
      h += CSS + '<div class="b7m">';
      h += '<div class="b7m-meals">';
      MEALS.forEach(function (ml) {
        var ids = s.meals[ml.id] || [];
        h += '<div class="b7m-meal ' + (s.meal === ml.id ? 'on' : '') + '" data-meal-card="' + ml.id + '">';
        h += '<div class="b7m-h"><span>' + ml.name + '</span>' + (s.meal === ml.id ? '<span class="b7m-badge">当前餐</span>' : '') + '</div>';
        if (!ids.length) h += '<div class="b7m-empty">还没有食物，点下面的食物放进来</div>';
        else ids.forEach(function (id) { var f = BYID[id]; if (f) h += '<button type="button" class="b7m-chip" data-remove="' + id + '" title="点一下移除">' + f.emoji + ' ' + esc(f.name) + ' ×</button>'; });
        h += '</div>';
      });
      h += '</div>';
      h += '<div class="b7m-tray">';
      GROUPS.forEach(function (grp) {
        h += '<div class="b7m-group"><span class="b7m-glabel">' + grp + '</span>';
        FOODS.filter(function (f) { return f.group === grp; }).forEach(function (f) { h += '<button type="button" class="b7m-add" data-add="' + f.id + '">' + f.emoji + ' ' + esc(f.name) + '</button>'; });
        h += '</div>';
      });
      h += '</div>';
      h += '<div class="b7m-advice">搭配提示：' + esc(m.detail) + '</div></div>';
      api.setStageHtml(h);
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: { type: 'html', ariaLabel: '搭配一日三餐，查看营养是否均衡，并查看食品标签', html: '', update: render },
      setup: function (api) {
        function onClick(e) {
          var add = e.target.closest ? e.target.closest('[data-add]') : null;
          if (add) {
            var id = add.getAttribute('data-add');
            var meal = api.state.meal;
            var arr = api.state.meals[meal] || (api.state.meals[meal] = []);
            if (arr.indexOf(id) !== -1) { api.toast('这一餐已经有它了'); return; }
            if (arr.length >= 6) { api.toast('这一餐已经很多啦，先点掉一些吧'); return; }
            arr.push(id); api.refresh(); return;
          }
          var rem = e.target.closest ? e.target.closest('[data-remove]') : null;
          if (rem) {
            var rid = rem.getAttribute('data-remove');
            var list = api.state.meals[api.state.meal] || [];
            var k = list.indexOf(rid); if (k >= 0) list.splice(k, 1);
            api.refresh(); return;
          }
          var tab = e.target.closest ? e.target.closest('[data-label]') : null;
          if (tab) { api.state.labelId = tab.getAttribute('data-label'); api.refresh(); return; }
        }
        api.stage.addEventListener('click', onClick);
        return function () { api.stage.removeEventListener('click', onClick); };
      },
      controls: [
        { type: 'buttons', id: 'meal', label: '要往哪一餐放食物', value: 'breakfast', options: [{ label: '早餐', value: 'breakfast' }, { label: '午餐', value: 'lunch' }, { label: '晚餐', value: 'dinner' }] },
        { type: 'buttons', id: 'view', label: '查看内容', value: 'meals', options: [{ label: '搭配三餐', value: 'meals' }, { label: '看食品标签', value: 'labels' }] }
      ],
      actions: [
        { id: 'clear', label: '清空本餐', run: function (api) { api.state.meals[api.state.meal] = []; api.refresh(); } },
        { id: 'reset', label: '恢复推荐搭配', primary: true, run: function (api) { api.state.meals = clone(RECOMMEND); api.state.meal = 'breakfast'; api.refresh(); } }
      ],
      readouts: [
        { label: '早餐', value: function (s, m) { return m.text.breakfast; } },
        { label: '午餐', value: function (s, m) { return m.text.lunch; } },
        { label: '晚餐', value: function (s, m) { return m.text.dinner; } },
        { label: '均衡情况', value: function (s, m) { return m.label; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      initial: { meals: clone(RECOMMEND), labelId: 'milk' },
      animate: function (api, t) {
        if (api.state.view !== 'meals') return;
        var el = api.element('[data-meal-card="' + api.state.meal + '"]');
        if (el) { var a = 0.18 + 0.16 * Math.sin(t * 3); el.style.boxShadow = '0 0 0 3px rgba(37,99,235,' + a.toFixed(3) + ')'; }
      },
      note: '合理营养要全面、平衡：三餐都要有主食，搭配蛋白质和蔬果，少油少盐少糖。买食品先看配料表（按含量从多到少排列）、生产日期和保质期；过期食品不要吃。'
    });
  };

  /* ============================================================
     b7b-u4-ch3-l1 呼吸道对空气的处理
     ============================================================ */
  DEMOS['b7b-u4-ch3-l1'] = function (container, ctx) {
    var PARTS = {
      hair: { name: '鼻毛', text: '鼻腔前部的鼻毛能挡住较大的灰尘和细菌。' },
      mucus: { name: '黏液', text: '鼻黏膜分泌的黏液能粘住灰尘和病菌，还能湿润空气。' },
      capillary: { name: '毛细血管', text: '鼻黏膜里丰富的毛细血管能温暖吸入的冷空气。' },
      cilia: { name: '纤毛', text: '气管和支气管内表面的纤毛向咽喉方向摆动，把粘住灰尘的黏液送走。' },
      epiglottis: { name: '会厌软骨', text: '吞咽时会厌软骨盖住喉口，防止食物进入气管；吃饭时说笑容易呛到。' }
    };
    function calc(s) {
      var env = s.env === 'smoke' ? 'smoke' : 'healthy';
      var eff = env === 'smoke' ? 0.4 : 0.8;
      var dust = Number(s.dust) || 0;
      var part = PARTS[s.part] || PARTS.hair;
      var trapped = Math.round(eff * 100);
      return { part: part, env: env, eff: eff, dust: dust, trapped: trapped, reach: 100 - trapped, envName: env === 'smoke' ? '吸烟受损' : '健康呼吸道' };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 264, ariaLabel: '空气从鼻、咽、喉、气管进入肺，鼻毛、黏液、毛细血管、纤毛和会厌软骨各有作用',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var partKey = s.part || 'hair';
          bg(g, w, h);
          txt(g, '空气进入肺之前，经过了什么', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.envName, w - 12, 18, m.env === 'smoke' ? '#fee2e2' : '#dcfce7', m.env === 'smoke' ? '#b91c1c' : '#15803d', 11, 'right');
          circ(g, 20, 42, 3, '#b45309'); txt(g, '灰尘和病菌', 28, 42, 10, C.muted, 'left', '600');
          circ(g, 110, 42, 3, '#60a5fa'); txt(g, '空气', 118, 42, 10, C.muted, 'left', '600');
          var noseX = 22, noseY = 78, noseW = 88, noseH = 66;
          rr(g, noseX, noseY, noseW, noseH, 16, '#eff6ff', '#93c5fd', 2);
          for (var i = 0; i < 6; i++) { ln(g, noseX + 10 + i * 5, noseY + 12, noseX + 8 + i * 5, noseY + 54, '#475569', 1.6); }
          for (var c = 0; c < 7; c++) { circ(g, noseX + 18 + c * 10, noseY + 8, 2, '#ef4444'); }
          D.wave(g, noseX + 30, noseY + 56, noseW - 38, 2.2, 2, t * 2, '#60a5fa');
          txt(g, '鼻', noseX + noseW / 2, noseY - 12, 12, C.blue, 'center', '800');
          txt(g, '鼻毛·黏液·毛细血管', noseX + noseW / 2, noseY + noseH + 14, 10, C.muted, 'center', '600');
          var tubeX = 128, tubeW = 118, tubeY = 104, tubeH = 32;
          ln(g, tubeX, tubeY, tubeX + tubeW, tubeY, '#94a3b8', 3); ln(g, tubeX, tubeY + tubeH, tubeX + tubeW, tubeY + tubeH, '#94a3b8', 3);
          var cilN = m.env === 'smoke' ? 9 : 16;
          for (var ci = 0; ci < cilN; ci++) {
            var cx2 = tubeX + 8 + ci * (tubeW - 16) / (cilN - 1);
            var sway = Math.sin(t * 6 + ci * 0.7) * 1.6;
            ln(g, cx2, tubeY + 1, cx2 + sway, tubeY + (m.env === 'smoke' ? 5 : 9), '#0ea5e9', 1.5);
            ln(g, cx2, tubeY + tubeH - 1, cx2 + sway, tubeY + tubeH - (m.env === 'smoke' ? 5 : 9), '#0ea5e9', 1.5);
          }
          txt(g, '气管、支气管（纤毛）', tubeX + tubeW / 2, tubeY + tubeH + 16, 10, C.muted, 'center', '600');
          if (m.env === 'smoke') txt(g, '纤毛受损', tubeX + tubeW / 2, tubeY - 10, 10, C.red, 'center', '800');
          ln(g, noseX + noseW, noseY + 36, tubeX, tubeY + 10, '#93c5fd', 6);
          txt(g, '咽', 116, 76, 11, C.sub, 'center', '800');
          g.save(); g.translate(120, 98); g.rotate(-0.25 + Math.sin(t * 1.6) * 0.12); rr(g, -4, 0, 8, 22, 4, '#fb923c', '#c2410c', 1.5); g.restore();
          txt(g, '会厌软骨', 156, 64, 10, C.orange, 'left', '700');
          var lungX = tubeX + tubeW + 8, lungW = Math.max(44, w - lungX - 12);
          g.save(); g.beginPath(); g.ellipse(lungX + lungW * 0.28, 124, lungW * 0.26, 40, 0, 0, Math.PI * 2); g.fillStyle = '#fecdd3'; g.fill(); g.strokeStyle = '#fb7185'; g.lineWidth = 2; g.stroke(); g.restore();
          g.save(); g.beginPath(); g.ellipse(lungX + lungW * 0.72, 124, lungW * 0.26, 40, 0, 0, Math.PI * 2); g.fillStyle = '#fecdd3'; g.fill(); g.strokeStyle = '#fb7185'; g.lineWidth = 2; g.stroke(); g.restore();
          txt(g, '肺', lungX + lungW / 2, 82, 12, '#be123c', 'center', '800');
          ln(g, tubeX + tubeW, tubeY + 16, lungX, 118, '#94a3b8', 5);
          var airN = 6;
          for (var a = 0; a < airN; a++) {
            var ph = (t * 0.32 + a / airN) % 1;
            var ax = 18 + ph * (w - 36), ay = 120 + Math.sin(a * 2 + t * 1.5) * 9;
            circ(g, ax, ay, 2.4, 'rgba(96,165,250,0.7)');
          }
          var dustN = Math.round((Number(s.dust) || 0) / 8);
          var trappedN = Math.round(dustN * m.eff);
          for (var d = 0; d < dustN; d++) {
            if (d < trappedN) {
              var sx = noseX + 24 + (d % 5) * 10, sy = noseY + 24 + Math.floor(d / 5) * 12;
              circ(g, sx, sy, 2.4, '#92400e');
            } else {
              var p2 = (t * 0.28 + d * 0.13) % 1;
              var dx = 20 + p2 * (w - 40);
              var dy = 120 + Math.sin(d * 1.9 + t * 1.2) * 7;
              circ(g, dx, dy, 2.4, '#b45309');
            }
          }
          var pulse = 0.55 + 0.35 * Math.sin(t * 4);
          g.save(); g.globalAlpha = pulse; g.strokeStyle = C.orange; g.lineWidth = 2.6;
          if (partKey === 'hair') { g.strokeRect(noseX + 6, noseY + 8, 32, 50); }
          else if (partKey === 'mucus') { g.beginPath(); g.ellipse(noseX + 56, noseY + 54, 34, 10, 0, 0, Math.PI * 2); g.stroke(); }
          else if (partKey === 'capillary') { g.beginPath(); g.ellipse(noseX + 56, noseY + 8, 40, 8, 0, 0, Math.PI * 2); g.stroke(); }
          else if (partKey === 'cilia') { g.strokeRect(tubeX + 2, tubeY + 2, tubeW - 4, tubeH - 4); }
          else { g.strokeRect(106, 84, 28, 30); }
          g.restore();
          txt(g, '呼吸道的作用：温暖、湿润、清洁空气；但处理能力有限', w / 2, 246, 11, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'buttons', id: 'part', label: '点一点，看结构的作用', value: 'hair', options: [{ label: '鼻毛', value: 'hair' }, { label: '黏液', value: 'mucus' }, { label: '毛细血管', value: 'capillary' }, { label: '纤毛', value: 'cilia' }, { label: '会厌软骨', value: 'epiglottis' }] },
        { type: 'range', id: 'dust', label: '空气里的灰尘和病菌', min: 0, max: 100, step: 5, value: 40, unit: '%' },
        { type: 'buttons', id: 'env', label: '呼吸道状态', value: 'healthy', options: [{ label: '健康呼吸道', value: 'healthy' }, { label: '吸烟受损', value: 'smoke' }] }
      ],
      readouts: [
        { label: '所选结构', value: function (s, m) { return m.part.name + '：' + m.part.text; } },
        { label: '空气灰尘量', value: function (s, m) { return m.dust; }, unit: '%' },
        { label: '被呼吸道挡住', value: function (s, m) { return s.dust > 0 ? m.trapped + '%' : '—'; } },
        { label: '进入肺部', value: function (s, m) { return s.dust > 0 ? m.reach + '%' : '—'; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      note: '呼吸道能温暖、湿润、清洁空气：鼻毛挡灰尘，黏液粘灰尘和病菌并湿润空气，毛细血管温暖空气，纤毛把黏液送向咽部；会厌软骨在吞咽时盖住喉口。呼吸道的处理能力有限，要远离烟草、粉尘和二手烟。'
    });
  };

  /* ============================================================
     b7b-u4-ch3-l2 发生在肺内的气体交换
     ============================================================ */
  DEMOS['b7b-u4-ch3-l2'] = function (container, ctx) {
    var lastT = 0;
    function calc(s) {
      var mode = s.mode === 'exchange' ? 'exchange' : 'breath';
      var pos = clamp(Number(s.diaphragm) || 0, 0, 100);
      var flow = Number(s.flow) || 0;
      var breathState = pos > 55 ? '吸气' : (pos < 45 ? '呼气' : '平静');
      return {
        mode: mode, pos: pos, flow: flow,
        state: mode === 'exchange' ? '肺泡与血液的气体交换' : breathState,
        muscle: mode === 'exchange' ? '—' : (pos > 55 ? '收缩' : (pos < 45 ? '舒张' : '—')),
        thorax: mode === 'exchange' ? '—' : (pos > 55 ? '扩大' : (pos < 45 ? '缩小' : '不变')),
        pressure: mode === 'exchange' ? '—' : (pos > 55 ? '低于大气压' : (pos < 45 ? '高于大气压' : '与大气压相等')),
        air: mode === 'exchange' ? 'O₂：肺泡→血液；CO₂：血液→肺泡' : (pos > 55 ? '外界 → 肺' : (pos < 45 ? '肺 → 外界' : '—')),
        blood: mode === 'exchange' ? '静脉血 → 动脉血' : '—'
      };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '拖动膈肌，观察胸廓容积、肺内气压和气球变化；切换到肺泡与血液，观察氧气和二氧化碳的扩散方向',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, m.mode === 'breath' ? '拉一拉膈肌，看看肺怎么呼吸' : '肺泡与血液：气体往哪里扩散', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.mode === 'breath' ? '呼吸运动模型' : '肺泡处的气体交换', w - 12, 18, m.mode === 'breath' ? '#e0f2fe' : '#fee2e2', m.mode === 'breath' ? '#0369a1' : '#b91c1c', 11, 'right');
          if (m.mode === 'breath') {
            var cx = w / 2, bw = Math.min(170, w * 0.56), bx = cx - bw / 2;
            txt(g, '塑料瓶→胸廓　气球→肺　橡皮膜→膈肌', cx, 34, 10.5, C.muted, 'center', '600');
            g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 2.2; g.beginPath();
            g.moveTo(bx, 232); g.lineTo(bx, 92); g.quadraticCurveTo(bx, 76, bx + 16, 76);
            g.lineTo(bx + bw - 16, 76); g.quadraticCurveTo(bx + bw, 76, bx + bw, 92); g.lineTo(bx + bw, 232); g.stroke(); g.restore();
            ln(g, cx - 17, 76, cx - 17, 56, '#94a3b8', 2.2); ln(g, cx + 17, 76, cx + 17, 56, '#94a3b8', 2.2);
            rr(g, cx - 21, 48, 42, 10, 4, '#cbd5e1', '#94a3b8', 1.5);
            var pos = m.pos, r = 12 + pos * 0.16, by = 150;
            ln(g, cx, 76, cx, 104, '#94a3b8', 3); ln(g, cx, 104, cx - 26, by - r, '#94a3b8', 3); ln(g, cx, 104, cx + 26, by - r, '#94a3b8', 3);
            g.save(); g.beginPath(); g.ellipse(cx - 26, by, r * 0.9, r, 0, 0, Math.PI * 2); g.fillStyle = '#fecdd3'; g.fill(); g.strokeStyle = '#fb7185'; g.lineWidth = 2; g.stroke(); g.restore();
            g.save(); g.beginPath(); g.ellipse(cx + 26, by, r * 0.9, r, 0, 0, Math.PI * 2); g.fillStyle = '#fecdd3'; g.fill(); g.strokeStyle = '#fb7185'; g.lineWidth = 2; g.stroke(); g.restore();
            g.save(); g.strokeStyle = '#f97316'; g.lineWidth = 5; g.beginPath(); g.moveTo(bx + 2, 232); g.quadraticCurveTo(cx, 250 + pos * 0.5, bx + bw - 2, 232); g.stroke(); g.restore();
            ln(g, cx, 242 + pos * 0.25, cx, 262 + pos * 0.25, '#f97316', 2); circ(g, cx, 264 + pos * 0.25, 4, '#f97316');
            if (pos > 50) { for (var i = 0; i < 4; i++) { var py = 34 + ((t * 0.9 + i / 4) % 1) * 30; circ(g, cx - 12 + i * 8, py, 2.4, C.blue); } txt(g, '吸气', cx + 40, 64, 11, C.blue, 'left', '800'); }
            else if (pos < 50) { for (var j = 0; j < 4; j++) { var py2 = 64 - ((t * 0.9 + j / 4) % 1) * 30; circ(g, cx - 12 + j * 8, py2, 2.4, C.blue); } txt(g, '呼气', cx + 40, 64, 11, C.muted, 'left', '800'); }
            else { txt(g, '平静', cx + 40, 64, 11, C.muted, 'left', '800'); }
            txt(g, '橡皮膜（膈肌）', cx, 278, 11, C.orange, 'center', '700');
            var tip = pos > 55 ? '吸气：膈肌收缩、膈顶部下降，胸廓扩大，肺内气压降低' : (pos < 45 ? '呼气：膈肌舒张、膈顶部上升，胸廓缩小，肺内气压升高' : '拖动滑块，把膈肌往下拉，看看气球怎么变');
            txt(g, tip, w / 2, 296, 10.5, C.muted, 'center', '600');
          } else {
            var cy = 150, ax = w * 0.26, ar = Math.min(46, w * 0.135);
            circ(g, ax, cy, ar, '#fecdd3', '#fb7185', 2.5);
            txt(g, '肺泡', ax, cy - ar - 12, 12, '#be123c', 'center', '800');
            for (var k = 0; k < 4; k++) {
              circ(g, ax - ar * 0.5 + k * ar * 0.3, cy - 12 + Math.sin(t * 2 + k) * 7, 2.4, C.blue);
              circ(g, ax - ar * 0.35 + k * ar * 0.25, cy + 12 + Math.sin(t * 2 + k * 1.3) * 6, 2.4, '#64748b');
            }
            var capX = w * 0.46, capY = cy - 18, capH = 36, capW = w - capX - 14;
            rr(g, capX, capY, capW, capH, 8, '#fee2e2', '#f87171', 2);
            txt(g, '毛细血管', capX + capW / 2, capY - 12, 12, '#b91c1c', 'center', '800');
            var speed = 0.03 + (m.flow / 100) * 0.65, nR = Math.max(3, Math.floor(capW / 26));
            for (var r2 = 0; r2 < nR; r2++) {
              var ph = (t * speed + r2 / nR) % 1; var rx = capX + 8 + ph * (capW - 16); var ry = cy + Math.sin(r2 * 1.7 + t * 2) * 4;
              g.save(); g.beginPath(); g.ellipse(rx, ry, 9, 6, 0, 0, Math.PI * 2); g.fillStyle = '#dc2626'; g.fill(); g.beginPath(); g.ellipse(rx, ry, 5, 3, 0, 0, Math.PI * 2); g.fillStyle = '#f87171'; g.fill(); g.restore();
            }
            for (var o = 0; o < 3; o++) {
              var p1 = (t * 0.35 + o / 3) % 1; var sx = ax + ar * 0.6, sy = cy - 8 + o * 8; var ex = capX + 12 + o * 8, ey = cy - 6 + o * 6;
              circ(g, lerp(sx, ex, p1), lerp(sy, ey, p1), 2.6, C.blue);
            }
            for (var c2 = 0; c2 < 3; c2++) {
              var p3 = (t * 0.35 + 0.5 + c2 / 3) % 1; var sx2 = capX + 10 + c2 * 8, sy2 = cy + 6 + c2 * 5; var ex2 = ax + ar * 0.6, ey2 = cy + 8 + c2 * 5;
              circ(g, lerp(sx2, ex2, p3), lerp(sy2, ey2, p3), 2.6, '#64748b');
            }
            if (capX - (ax + ar) > 18) { arr(g, ax + ar + 2, cy - 24, capX - 2, cy - 24, C.blue, 2); arr(g, capX - 2, cy + 24, ax + ar + 2, cy + 24, '#64748b', 2); }
            txt(g, 'O₂：肺泡 → 血液　　CO₂：血液 → 肺泡', w / 2, 232, 11.5, C.ink, 'center', '700');
            txt(g, '肺泡壁和毛细血管壁都只有一层上皮细胞，便于气体扩散', w / 2, 256, 10.5, C.muted, 'center', '600');
            txt(g, '交换后：静脉血 → 动脉血', w / 2, 280, 11.5, C.red, 'center', '800');
            txt(g, '拖动“血流速度”滑块，看看红细胞和气体扩散的变化', w / 2, 298, 10, C.muted, 'center', '600');
          }
        }
      },
      controls: [
        { type: 'buttons', id: 'mode', label: '看哪一部分', value: 'breath', options: [{ label: '呼吸运动', value: 'breath' }, { label: '肺泡与血液', value: 'exchange' }] },
        { type: 'range', id: 'diaphragm', label: '膈肌位置（下拉=吸气）', min: 0, max: 100, step: 1, value: 0, unit: '%' },
        { type: 'range', id: 'flow', label: '血流速度（肺泡与血液时用）', min: 0, max: 100, step: 5, value: 50, unit: '%' }
      ],
      actions: [
        { id: 'auto', label: '自动呼吸', primary: true, run: function (api) { api.state.mode = 'breath'; api.state.auto = 1; api.refresh(); } },
        { id: 'pause', label: '暂停', run: function (api) { api.state.auto = 0; api.refresh(); } },
        { id: 'reset', label: '恢复初始', run: function (api) { api.state.auto = 0; api.state._dir = 1; api.state.mode = 'breath'; api.set('diaphragm', 0); api.set('flow', 50); api.refresh(); } }
      ],
      readouts: [
        { label: '当前状态', value: function (s, m) { return m.state; } },
        { label: '膈肌与肋间肌', value: function (s, m) { return m.muscle; } },
        { label: '胸廓容积', value: function (s, m) { return m.thorax; } },
        { label: '肺内气压', value: function (s, m) { return m.pressure; } },
        { label: '气体去向', value: function (s, m) { return m.air; } },
        { label: '血液变化', value: function (s, m) { return m.blood; } },
        { label: '血流速度', value: function (s, m) { return s.mode === 'exchange' ? m.flow + '%' : '—'; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      initial: { auto: 0, _dir: 1 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.mode === 'breath' && api.state.auto) {
          var dir = api.state._dir || 1;
          var np = Number(api.state.diaphragm) + dir * dt * 60;
          if (np >= 100) { np = 100; dir = -1; } else if (np <= 0) { np = 0; dir = 1; }
          api.state._dir = dir;
          api.set('diaphragm', Math.round(np));
          api.refresh();
        }
      },
      note: '吸气时肋间肌和膈肌收缩，膈顶部下降，胸廓扩大，肺内气压降低；呼气时舒张，胸廓缩小，肺内气压升高。肺泡数量多、壁薄、外绕毛细血管，肺泡壁和毛细血管壁都只有一层上皮细胞，便于气体交换。'
    });
  };

  /* ============================================================
     b7b-u4-ch4-l1 流动的组织——血液
     ============================================================ */
  DEMOS['b7b-u4-ch4-l1'] = function (container, ctx) {
    var LAYERS = {
      plasma: { name: '血浆', color: '#f59e0b', shape: '淡黄色液体，约 90% 是水，还含有蛋白质、葡萄糖、无机盐等', fn: '运载血细胞，运输养料和废物', count: '—', abn: '不属于血细胞' },
      rbc: { name: '红细胞', color: '#dc2626', shape: '两面凹的圆饼状，成熟后没有细胞核，含血红蛋白', fn: '运输氧气，也能运输部分二氧化碳', count: '最多', abn: '过少或血红蛋白过少 → 贫血' },
      wbc: { name: '白细胞', color: '#7c3aed', shape: '体积较大，有细胞核', fn: '吞噬病菌，防御和保护', count: '最少', abn: '增多 → 可能有炎症' },
      platelet: { name: '血小板', color: '#b45309', shape: '体积最小，没有细胞核', fn: '止血和凝血', count: '较多', abn: '过少 → 出血不止；过多 → 易形成血栓' }
    };
    function calc(s) {
      var layer = LAYERS[s.layer] || LAYERS.rbc;
      var settle = clamp(Number(s.settle) || 0, 0, 100);
      return { layer: layer, settle: settle, sep: settle / 100 };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 310, ariaLabel: '把血液静置分层，点选血浆、红细胞、白细胞或血小板，观察形态和功能',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var sep = m.sep; var key = s.layer || 'rbc';
          bg(g, w, h);
          txt(g, '一管血里的三种血细胞', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '静置分层 ' + m.settle + '%', w - 12, 18, '#fee2e2', '#b91c1c', 11, 'right');
          var tx = 28, tw = 56, ty = 56, th = 206;
          g.save(); g.strokeStyle = '#94a3b8'; g.lineWidth = 2.2; g.beginPath();
          g.moveTo(tx, ty); g.lineTo(tx, ty + th - 18); g.quadraticCurveTo(tx, ty + th, tx + tw / 2, ty + th); g.quadraticCurveTo(tx + tw, ty + th, tx + tw, ty + th - 18); g.lineTo(tx + tw, ty); g.stroke(); g.restore();
          ln(g, tx - 4, ty, tx + tw + 4, ty, '#64748b', 3);
          g.save(); g.beginPath(); g.moveTo(tx + 2, ty + 2); g.lineTo(tx + 2, ty + th - 18); g.quadraticCurveTo(tx + 2, ty + th - 2, tx + tw / 2, ty + th - 2); g.quadraticCurveTo(tx + tw - 2, ty + th - 2, tx + tw - 2, ty + th - 18); g.lineTo(tx + tw - 2, ty + 2); g.closePath(); g.clip();
          g.fillStyle = 'rgba(220,38,38,0.85)'; g.fillRect(tx, ty, tw, th);
          if (sep > 0) {
            g.fillStyle = 'rgba(253,230,138,' + (0.95 * sep).toFixed(3) + ')'; g.fillRect(tx, ty, tw, th * 0.52 * sep);
            g.fillStyle = 'rgba(153,27,27,' + (0.92 * sep).toFixed(3) + ')'; g.fillRect(tx, ty + th - th * 0.44 * sep, tw, th * 0.44 * sep);
            g.fillStyle = 'rgba(255,255,255,' + (0.92 * sep).toFixed(3) + ')'; g.fillRect(tx, ty + th * 0.52 * sep, tw, 3 * sep + 1);
          }
          g.restore();
          for (var i = 0; i < 18; i++) {
            var mixY = ty + 10 + ((i * 37) % (th - 24));
            var rbcTarget = ty + th - th * 0.44 + 12 + ((i * 29) % (th * 0.44 - 20));
            var y = lerp(mixY, rbcTarget, sep) + Math.sin(t * 2 + i) * 1.2;
            var x = tx + 9 + ((i * 23) % (tw - 18)) + Math.sin(t * 1.7 + i * 0.6) * 1.5;
            g.save(); g.globalAlpha = 0.95; circ(g, x, y, 3.4, '#b91c1c'); g.restore();
          }
          for (var j = 0; j < 3; j++) {
            var wy = lerp(ty + 26 + j * 58, ty + th * 0.52 * sep, sep) + Math.sin(t * 2 + j) * 1.2;
            var wx = tx + 16 + j * 13;
            circ(g, wx, wy, 4.6, '#ffffff', '#7c3aed', 1.4); circ(g, wx + 1, wy, 2, '#7c3aed');
          }
          for (var k = 0; k < 9; k++) {
            var py = lerp(ty + 16 + k * 21, ty + th * 0.52 * sep + 1, sep) + Math.sin(t * 2.4 + k) * 1;
            var px = tx + 12 + ((k * 17) % (tw - 24));
            circ(g, px, py, 1.9, '#fbbf24');
          }
          if (sep > 0.55) {
            var hy, hh, hx = tx - 3, hw = tw + 6;
            if (key === 'plasma') { hy = ty + 2; hh = th * 0.52 * sep - 4; }
            else if (key === 'rbc') { hy = ty + th - th * 0.44 * sep + 2; hh = th * 0.44 * sep - 4; }
            else { hy = ty + th * 0.52 * sep - 5; hh = 10; }
            g.save(); g.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4); g.strokeStyle = C.orange; g.lineWidth = 2.4; g.strokeRect(hx, hy, hw, hh); g.restore();
            txt(g, '血浆', 92, ty + th * 0.24, 10, '#92400e', 'left', '700');
            txt(g, '白细胞', 92, ty + th * 0.52 - 8, 10, C.purple, 'left', '700');
            txt(g, '血小板', 92, ty + th * 0.52 + 8, 10, '#b45309', 'left', '700');
            txt(g, '红细胞', 92, ty + th * 0.80, 10, C.red, 'left', '700');
          } else {
            txt(g, '血液还没分层', 92, ty + 70, 10.5, C.muted, 'left', '700');
            txt(g, '向右拖动', 92, ty + 88, 10.5, C.muted, 'left', '600');
            txt(g, '“静置”滑块', 92, ty + 106, 10.5, C.muted, 'left', '600');
          }
          var rx = w * 0.56, rw = w - rx - 12, ry = 50, rh = 232;
          panel(g, rx, ry, rw, rh);
          var rcx = rx + rw / 2;
          txt(g, m.layer.name, rcx, ry + 18, 14, m.layer.color, 'center', '800');
          if (key === 'plasma') {
            circ(g, rcx, ry + 56, 20, '#fde68a', '#f59e0b', 2); circ(g, rcx - 6, ry + 50, 5, 'rgba(255,255,255,0.6)');
            txt(g, '淡黄色液体', rcx, ry + 88, 10, C.muted, 'center', '600');
          } else if (key === 'rbc') {
            for (var d = -1; d <= 1; d++) { circ(g, rcx + d * 22, ry + 56 + Math.abs(d) * 5, 16, '#dc2626', '#991b1b', 1.5); circ(g, rcx + d * 22, ry + 56 + Math.abs(d) * 5, 9, '#f87171'); }
            txt(g, '两面凹的圆饼状', rcx, ry + 88, 10, C.muted, 'center', '600');
          } else if (key === 'wbc') {
            circ(g, rcx, ry + 56, 21, '#ede9fe', '#7c3aed', 2);
            circ(g, rcx - 7, ry + 52, 7, '#7c3aed'); circ(g, rcx + 6, ry + 55, 7, '#7c3aed'); circ(g, rcx, ry + 62, 6, '#7c3aed');
            txt(g, '体积较大，有细胞核', rcx, ry + 88, 10, C.muted, 'center', '600');
          } else {
            for (var p2 = 0; p2 < 4; p2++) { g.save(); g.beginPath(); g.ellipse(rcx - 18 + p2 * 12, ry + 56 + (p2 % 2) * 10, 7, 4.5, 0.4, 0, Math.PI * 2); g.fillStyle = '#fbbf24'; g.fill(); g.strokeStyle = '#b45309'; g.lineWidth = 1.2; g.stroke(); g.restore(); }
            txt(g, '体积最小，没有细胞核', rcx, ry + 88, 10, C.muted, 'center', '600');
          }
          var yy = wrap(g, m.layer.shape, rx + 10, ry + 112, rw - 20, 15, 10.5, C.ink, '700');
          wrap(g, '功能：' + m.layer.fn, rx + 10, Math.min(ry + rh - 38, yy + 18), rw - 20, 15, 10.5, C.sub, '600');
          txt(g, m.layer.count === '—' ? m.layer.abn : '数量' + m.layer.count, rx + 10, ry + rh - 16, 10, C.muted, 'left', '700');
        }
      },
      controls: [
        { type: 'range', id: 'settle', label: '静置分层程度', min: 0, max: 100, step: 5, value: 100, unit: '%' },
        { type: 'buttons', id: 'layer', label: '点一点，看血液成分', value: 'rbc', options: [{ label: '血浆', value: 'plasma' }, { label: '红细胞', value: 'rbc' }, { label: '白细胞', value: 'wbc' }, { label: '血小板', value: 'platelet' }] }
      ],
      actions: [
        { id: 'mix', label: '摇匀', run: function (api) { api.set('settle', 0); api.refresh(); } },
        { id: 'settle', label: '静置分层', primary: true, run: function (api) { api.set('settle', 100); api.refresh(); } }
      ],
      readouts: [
        { label: '所选成分', value: function (s, m) { return m.layer.name; } },
        { label: '形态特点', value: function (s, m) { return m.layer.shape; } },
        { label: '主要功能', value: function (s, m) { return m.layer.fn; } },
        { label: '数量与异常', value: function (s, m) { return (m.layer.count === '—' ? '' : '数量' + m.layer.count + '；') + m.layer.abn; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      note: '血液由血浆和血细胞组成。血浆运载血细胞、运输养料和废物；红细胞两面凹、含血红蛋白，运输氧气；白细胞有细胞核，吞噬病菌；血小板最小，止血凝血。贫血与红细胞或血红蛋白过少有关，炎症时白细胞会增多。'
    });
  };

  /* ============================================================
     b7b-u4-ch4-l2 血流的管道——血管
     ============================================================ */
  DEMOS['b7b-u4-ch4-l2'] = function (container, ctx) {
    var VESSELS = {
      artery: { name: '动脉', wall: 14, lumen: 32, speed: 1.5, dir: '心脏 → 全身', wallText: '厚、弹性大', lumenText: '较小', speedText: '快', rbcText: '多个红细胞并排通过', bleed: '鲜红、涌出或喷出', stop: '近心端', stopText: '伤口靠近心脏的一端' },
      vein: { name: '静脉', wall: 7, lumen: 46, speed: 0.6, dir: '全身 → 心脏', wallText: '薄、弹性小', lumenText: '较大', speedText: '慢', rbcText: '多个红细胞并排通过', bleed: '暗红、缓慢流出', stop: '远心端', stopText: '伤口远离心脏的一端' },
      capillary: { name: '毛细血管', wall: 3, lumen: 12, speed: 0.15, dir: '动脉端 → 静脉端', wallText: '极薄，只由一层上皮细胞构成', lumenText: '极小', speedText: '最慢', rbcText: '红细胞单行通过', bleed: '少量渗出', stop: '伤口处', stopText: '直接按压伤口' }
    };
    function calc(s) {
      var v = VESSELS[s.vessel] || VESSELS.artery;
      var mode = s.mode === 'bleed' ? 'bleed' : 'view';
      var wound = clamp(Number(s.wound) || 50, 0, 100);
      var stopPos = clamp(s.vessel === 'artery' ? wound - 18 : (s.vessel === 'vein' ? wound + 18 : wound), 6, 94);
      var stopName = s.vessel === 'artery' ? '近心端' : (s.vessel === 'vein' ? '远心端' : '伤口处');
      var stopText = s.vessel === 'artery' ? '伤口靠近心脏的一端' : (s.vessel === 'vein' ? '伤口远离心脏的一端' : '直接按压伤口');
      return { v: v, mode: mode, wound: wound, stopPos: stopPos, stopName: stopName, stopText: stopText, bleedStop: v.bleed + ' → 按压' + stopName };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 300, ariaLabel: '切换动脉、静脉和毛细血管，观察管壁、管腔、血流速度和红细胞通过方式；再切换到出血止血，拖动伤口位置看该按哪里',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var v = m.v;
          bg(g, w, h);
          if (m.mode === 'view') {
            txt(g, '三种血管，血流有什么不同', 14, 18, 14, C.ink, 'left', '800');
            tag(g, v.name, w - 12, 18, hexA(v.name === '动脉' ? '#dc2626' : (v.name === '静脉' ? '#2563eb' : '#059669'), 0.16), v.name === '动脉' ? '#b91c1c' : (v.name === '静脉' ? '#1d4ed8' : '#047857'), 11, 'right');
            txt(g, '管壁：' + v.wallText, 20, 44, 11, C.sub, 'left', '700');
            txt(g, '管腔：' + v.lumenText + '　血流：' + v.speedText, 20, 62, 11, C.sub, 'left', '700');
            txt(g, '血流方向：' + v.dir, w / 2, 84, 12, C.ink, 'center', '800');
            var cy = 160, x0 = 22, x1 = w - 22, outerH = v.lumen + 2 * v.wall;
            rr(g, x0, cy - outerH / 2, x1 - x0, outerH, 12, '#fecaca', '#f87171', 1.5);
            rr(g, x0, cy - v.lumen / 2, x1 - x0, v.lumen, v.lumen / 2, '#fff1f2');
            arr(g, x0, cy - outerH / 2 - 14, x1, cy - outerH / 2 - 14, '#94a3b8', 2);
            if (s.vessel === 'capillary') {
              for (var i = 0; i < 5; i++) {
                var ph = (t * 0.08 + i / 5) % 1; var x = x0 + ph * (x1 - x0);
                g.save(); g.beginPath(); g.ellipse(x, cy, 8.5, 4.6, 0, 0, Math.PI * 2); g.fillStyle = '#dc2626'; g.fill(); g.strokeStyle = '#991b1b'; g.lineWidth = 1; g.stroke(); g.restore();
              }
            } else {
              var rows = v.lumen > 30 ? 2 : 1, n = v.lumen > 30 ? 8 : 5;
              for (var r = 0; r < rows; r++) {
                for (var j = 0; j < n; j++) {
                  var ph2 = (t * 0.1 * v.speed + j / n + r * 0.13) % 1;
                  var x2 = x0 + ph2 * (x1 - x0); var y2 = cy + (r - (rows - 1) / 2) * (v.lumen * 0.42);
                  circ(g, x2, y2, 5.2, '#dc2626', '#991b1b', 1); circ(g, x2, y2, 2.6, '#f87171');
                }
              }
            }
            txt(g, '红细胞通过：' + v.rbcText, w / 2, 230, 11.5, C.sub, 'center', '700');
            txt(g, '毛细血管壁极薄，只由一层上皮细胞构成，红细胞单行通过', w / 2, 254, 10.5, C.muted, 'center', '600');
            txt(g, '动脉、静脉按血流方向命名，不按血液含氧量', w / 2, 278, 10.5, C.muted, 'center', '600');
          } else {
            txt(g, '出血了，该按哪里？', 14, 18, 14, C.ink, 'left', '800');
            tag(g, v.name + '出血', w - 12, 18, '#fee2e2', '#b91c1c', 11, 'right');
            var lx = 64, ly = 122, lw = w - 100, lh = 58;
            rr(g, lx, ly, lw, lh, 26, '#fde7d7', '#d6a27a', 2);
            bigEmoji(g, '❤️', 34, 140, 22); txt(g, '心脏', 34, 164, 10, C.muted, 'center', '700');
            var wx = 80 + (w - 150) * m.wound / 100;
            var px = 80 + (w - 150) * m.stopPos / 100;
            circ(g, wx, 150, 7 + Math.sin(t * 5) * 1.2, '#dc2626', '#7f1d1d', 1.5);
            var drops = s.vessel === 'capillary' ? 2 : 4;
            for (var d = 0; d < drops; d++) {
              var dp = (t * 0.7 + d / drops) % 1;
              circ(g, wx + Math.sin(d * 2.1) * 5, 160 + dp * 28, s.vessel === 'capillary' ? 2 : 3, hexA('#dc2626', 0.85 - dp * 0.6));
            }
            g.save(); g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5); circ(g, px, 150, 18, '#2563eb'); g.restore();
            circ(g, px, 150, 12, '#2563eb', '#ffffff', 2);
            txt(g, '按', px, 150.5, 12, '#ffffff', 'center', '800');
            txt(g, '按压点', px, 122, 10, C.blue, 'center', '800');
            ln(g, 20, 200, w - 20, 200, '#e2e8f0', 1);
            txt(g, '← 近心端（靠近心脏）', 20, 216, 10, C.muted, 'left', '700');
            txt(g, '远心端（远离心脏）→', w - 20, 216, 10, C.muted, 'right', '700');
            txt(g, '出血表现：' + v.bleed, w / 2, 244, 11.5, C.ink, 'center', '700');
            txt(g, '止血位置：按压' + m.stopName + '（' + m.stopText + '）', w / 2, 266, 11.5, C.ink, 'center', '800');
            txt(g, '动脉出血按近心端，静脉出血按远心端，毛细血管出血按压伤口', w / 2, 288, 10.5, C.muted, 'center', '600');
          }
        }
      },
      controls: [
        { type: 'buttons', id: 'vessel', label: '选择血管', value: 'artery', options: [{ label: '动脉', value: 'artery' }, { label: '静脉', value: 'vein' }, { label: '毛细血管', value: 'capillary' }] },
        { type: 'buttons', id: 'mode', label: '查看内容', value: 'view', options: [{ label: '观察血管', value: 'view' }, { label: '出血止血', value: 'bleed' }] },
        { type: 'range', id: 'wound', label: '伤口位置（0=靠心脏，100=远离心脏；出血止血时用）', min: 0, max: 100, step: 1, value: 50, unit: '%' }
      ],
      readouts: [
        { label: '血管类型', value: function (s, m) { return m.v.name; } },
        { label: '管壁与管腔', value: function (s, m) { return '管壁' + m.v.wallText + '；管腔' + m.v.lumenText; } },
        { label: '血流速度', value: function (s, m) { return m.v.speedText; } },
        { label: '红细胞通过', value: function (s, m) { return m.v.rbcText; } },
        { label: '出血与止血', value: function (s, m) { return s.mode === 'bleed' ? m.bleedStop : '—'; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      note: '动脉把血液从心脏送到全身，管壁厚、弹性大、血流快；静脉把血液送回心脏，管壁薄、有静脉瓣；毛细血管壁只由一层上皮细胞构成，红细胞单行通过，是物质交换的场所。动脉出血按近心端，静脉出血按远心端，毛细血管出血按压伤口。'
    });
  };

  /* ============================================================
     b7b-u4-ch4-l3 输送血液的泵——心脏
     ============================================================ */
  DEMOS['b7b-u4-ch4-l3'] = function (container, ctx) {
    var PARTS = {
      lv: { name: '左心室', desc: '连主动脉，把血液泵向全身（体循环起点）' },
      rv: { name: '右心室', desc: '连肺动脉，把血液泵向肺（肺循环起点）' },
      la: { name: '左心房', desc: '连肺静脉，接收肺部回来的含氧丰富的血' },
      ra: { name: '右心房', desc: '连上、下腔静脉，接收全身回流的血' },
      aorta: { name: '主动脉', desc: '把血液从左心室送往全身' },
      pulmonary: { name: '肺动脉', desc: '把血液从右心室送往肺；里面流的是静脉血' },
      pulmvein: { name: '肺静脉', desc: '把血液从肺送回左心房；里面流的是动脉血' },
      vena: { name: '上、下腔静脉', desc: '把全身的血液送回右心房' }
    };
    var lastT = 0;
    function calc(s) {
      var part = PARTS[s.part] || PARTS.lv;
      var route = s.route === 'pulmonary' ? 'pulmonary' : 'systemic';
      var progress = clamp(Number(s.progress) || 0, 0, 100);
      return {
        part: part, route: route, progress: progress,
        routeName: route === 'pulmonary' ? '肺循环' : '体循环',
        pathText: route === 'pulmonary' ? '右心室 → 肺动脉 → 肺部毛细血管网 → 肺静脉 → 左心房' : '左心室 → 主动脉 → 全身毛细血管网 → 上、下腔静脉 → 右心房',
        changeText: route === 'pulmonary' ? '静脉血 → 动脉血' : '动脉血 → 静脉血',
        startEnd: route === 'pulmonary' ? '右心室 → 左心房' : '左心室 → 右心房'
      };
    }
    function poly(g, pts, color, width, dash) {
      g.save(); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash);
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.restore();
    }
    function pathPoint(pts, k) {
      var total = 0, i, lens = [];
      for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
      var target = clamp(k, 0, 1) * total, acc = 0;
      for (i = 0; i < lens.length; i++) { if (acc + lens[i] >= target) { var f = (target - acc) / lens[i]; return { x: lerp(pts[i][0], pts[i + 1][0], f), y: lerp(pts[i][1], pts[i + 1][1], f) }; } acc += lens[i]; }
      return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 332, ariaLabel: '点一点心脏的四个腔和相连的血管，拖动血液位置，看看体循环和肺循环的路线',
        draw: function (g, w, h, s, t) {
          var m = calc(s); var cx = w / 2, cy = 170;
          bg(g, w, h);
          txt(g, '跟着血液走一圈：心脏与两条循环', 14, 18, 14, C.ink, 'left', '800');
          tag(g, m.routeName, w - 12, 18, m.route === 'pulmonary' ? '#dbeafe' : '#fee2e2', m.route === 'pulmonary' ? '#1d4ed8' : '#b91c1c', 11, 'right');
          var pPulm = [[cx - 28, cy + 18], [cx - 92, cy + 18], [cx - 92, 62], [cx - 65, 62]];
          var pVena = [[cx - 70, 282], [cx - 74, 282], [cx - 74, cy - 28], [cx - 28, cy - 28]];
          var pPulmVein = [[cx + 65, 62], [cx + 74, 62], [cx + 74, cy - 28], [cx + 30, cy - 28]];
          var pAorta = [[cx + 28, cy + 18], [cx + 92, cy + 18], [cx + 92, 282], [cx + 70, 282]];
          poly(g, pPulm, '#93c5fd', 9); poly(g, pVena, '#93c5fd', 9); poly(g, pPulmVein, '#fca5a5', 9); poly(g, pAorta, '#fca5a5', 9);
          rr(g, cx - 65, 38, 130, 48, 12, '#fecdd3', '#fb7185', 2);
          txt(g, '肺', cx, 56, 13, '#be123c', 'center', '800');
          txt(g, '肺泡处气体交换', cx, 73, 10, '#9f1239', 'center', '600');
          rr(g, cx - 70, 262, 140, 40, 12, '#fef3c7', '#fbbf24', 2);
          txt(g, '全身组织', cx, 276, 12, '#92400e', 'center', '800');
          txt(g, '组织处物质交换', cx, 292, 10, '#a16207', 'center', '600');
          rr(g, cx - 56, cy - 50, 112, 100, 16, '#fff1f2', '#fda4af', 2);
          var chambers = [
            { id: 'ra', x: cx - 54, y: cy - 48, w: 52, h: 44, fill: '#dbeafe', stroke: '#60a5fa', label: '右心房', color: '#1d4ed8' },
            { id: 'la', x: cx + 2, y: cy - 48, w: 52, h: 44, fill: '#fee2e2', stroke: '#f87171', label: '左心房', color: '#b91c1c' },
            { id: 'rv', x: cx - 54, y: cy + 2, w: 52, h: 46, fill: '#bfdbfe', stroke: '#3b82f6', label: '右心室', color: '#1d4ed8' },
            { id: 'lv', x: cx + 2, y: cy + 2, w: 52, h: 46, fill: '#fecaca', stroke: '#ef4444', label: '左心室', color: '#b91c1c' }
          ];
          for (var c = 0; c < chambers.length; c++) {
            var ch = chambers[c]; rr(g, ch.x, ch.y, ch.w, ch.h, 9, ch.fill, ch.stroke, 1.5);
            txt(g, ch.label, ch.x + ch.w / 2, ch.y + ch.h / 2, 10.5, ch.color, 'center', '800');
          }
          var sel = s.part || 'lv';
          g.save(); g.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4); g.strokeStyle = C.orange; g.lineWidth = 2.6;
          if (sel === 'aorta') poly(g, pAorta, 'rgba(234,88,12,0.8)', 13);
          else if (sel === 'pulmonary') poly(g, pPulm, 'rgba(234,88,12,0.8)', 13);
          else if (sel === 'pulmvein') poly(g, pPulmVein, 'rgba(234,88,12,0.8)', 13);
          else if (sel === 'vena') poly(g, pVena, 'rgba(234,88,12,0.8)', 13);
          else { for (var c2 = 0; c2 < chambers.length; c2++) { if (chambers[c2].id === sel) g.strokeRect(chambers[c2].x - 2, chambers[c2].y - 2, chambers[c2].w + 4, chambers[c2].h + 4); } }
          g.restore();
          tag(g, '肺动脉', cx - 92, 132, '#dbeafe', '#1d4ed8', 10, 'center');
          tag(g, '肺静脉', cx + 74, 124, '#fee2e2', '#b91c1c', 10, 'center');
          tag(g, '上、下腔静脉', cx - 74, 240, '#dbeafe', '#1d4ed8', 10, 'center');
          tag(g, '主动脉', cx + 92, 240, '#fee2e2', '#b91c1c', 10, 'center');
          var routePts = m.route === 'pulmonary' ? [[cx - 28, cy + 18], [cx - 92, cy + 18], [cx - 92, 62], [cx, 62], [cx + 74, 62], [cx + 74, cy - 28], [cx + 30, cy - 28]] : [[cx + 28, cy + 18], [cx + 92, cy + 18], [cx + 92, 282], [cx, 282], [cx - 74, 282], [cx - 74, cy - 28], [cx - 28, cy - 28]];
          var k = m.progress / 100;
          var pt = pathPoint(routePts, k);
          var col = m.route === 'pulmonary' ? mix('#2563EB', '#DC2626', clamp((k - 0.42) / 0.2, 0, 1)) : mix('#DC2626', '#2563EB', clamp((k - 0.42) / 0.2, 0, 1));
          circ(g, pt.x, pt.y, 11 + 2 * Math.sin(t * 5), hexA(m.route === 'pulmonary' ? '#2563EB' : '#DC2626', 0.2));
          circ(g, pt.x, pt.y, 7, col, '#ffffff', 2);
          txt(g, '体循环和肺循环同时进行，在心脏处汇合', w / 2, 322, 10.5, C.muted, 'center', '600');
        }
      },
      setup: function (api) {
        function near(pts, x, y, tol) {
          for (var i = 1; i < pts.length; i++) {
            var ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1];
            var dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1;
            var t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
            if (Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) <= tol) return true;
          }
          return false;
        }
        function onClick(e) {
          var r = api.canvas.getBoundingClientRect();
          var x = e.clientX - r.left, y = e.clientY - r.top;
          var w = r.width, cx = w / 2, cy = 170;
          var part = '';
          if (x >= cx - 56 && x <= cx - 2 && y >= cy - 50 && y <= cy - 4) part = 'ra';
          else if (x >= cx + 2 && x <= cx + 56 && y >= cy - 50 && y <= cy - 4) part = 'la';
          else if (x >= cx - 56 && x <= cx - 2 && y >= cy + 2 && y <= cy + 50) part = 'rv';
          else if (x >= cx + 2 && x <= cx + 56 && y >= cy + 2 && y <= cy + 50) part = 'lv';
          else if (near([[cx - 28, cy + 18], [cx - 92, cy + 18], [cx - 92, 62], [cx - 65, 62]], x, y, 14)) part = 'pulmonary';
          else if (near([[cx + 65, 62], [cx + 74, 62], [cx + 74, cy - 28], [cx + 30, cy - 28]], x, y, 14)) part = 'pulmvein';
          else if (near([[cx + 28, cy + 18], [cx + 92, cy + 18], [cx + 92, 282], [cx + 70, 282]], x, y, 14)) part = 'aorta';
          else if (near([[cx - 70, 282], [cx - 74, 282], [cx - 74, cy - 28], [cx - 28, cy - 28]], x, y, 14)) part = 'vena';
          if (part) { api.set('part', part); api.refresh(); }
        }
        api.canvas.style.cursor = 'pointer';
        api.canvas.addEventListener('click', onClick);
        return function () { api.canvas.removeEventListener('click', onClick); };
      },
      controls: [
        { type: 'select', id: 'part', label: '点一点：看心脏结构和相连的血管', value: 'lv', options: [{ label: '左心室', value: 'lv' }, { label: '右心室', value: 'rv' }, { label: '左心房', value: 'la' }, { label: '右心房', value: 'ra' }, { label: '主动脉', value: 'aorta' }, { label: '肺动脉', value: 'pulmonary' }, { label: '肺静脉', value: 'pulmvein' }, { label: '上、下腔静脉', value: 'vena' }] },
        { type: 'buttons', id: 'route', label: '选择循环路线', value: 'systemic', options: [{ label: '体循环', value: 'systemic' }, { label: '肺循环', value: 'pulmonary' }] },
        { type: 'range', id: 'progress', label: '血液走到了哪里', min: 0, max: 100, step: 1, value: 0, unit: '%' }
      ],
      actions: [
        { id: 'play', label: '自动走一圈', primary: true, run: function (api) { if (api.state.progress >= 100) api.set('progress', 0); api.state.auto = 1; api.refresh(); } },
        { id: 'pause', label: '暂停', run: function (api) { api.state.auto = 0; api.refresh(); } },
        { id: 'reset', label: '回到起点', run: function (api) { api.state.auto = 0; api.set('progress', 0); api.refresh(); } }
      ],
      readouts: [
        { label: '所选结构', value: function (s, m) { return m.part.name + '：' + m.part.desc; } },
        { label: '循环路线', value: function (s, m) { return m.pathText; } },
        { label: '血液变化', value: function (s, m) { return m.changeText; } },
        { label: '起点 → 终点', value: function (s, m) { return m.startEnd; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      initial: { auto: 0 },
      animate: function (api, t) {
        var dt = Math.min(0.06, Math.max(0, t - lastT)); lastT = t;
        if (api.state.auto) {
          var np = Number(api.state.progress) + dt * 32;
          if (np >= 100) { np = 100; api.state.auto = 0; }
          api.set('progress', Math.round(np));
          api.refresh();
        }
      },
      note: '体循环：左心室→主动脉→全身毛细血管网→上、下腔静脉→右心房，动脉血变成静脉血；肺循环：右心室→肺动脉→肺部毛细血管网→肺静脉→左心房，静脉血变成动脉血。两条循环同时进行，在心脏处汇合。肺动脉里流静脉血，肺静脉里流动脉血。'
    });
  };

  /* ============================================================
     b7b-u4-ch5-l1 人体内废物的排出：肾单位
     ============================================================ */
  DEMOS['b7b-u4-ch5-l1'] = function (container, ctx) {
    function calc(s) {
      var filter = clamp(Number(s.filter) || 0, 0, 100);
      var reabsorb = clamp(Number(s.reabsorb) || 0, 0, 100);
      var damaged = s.membrane === 'damaged';
      var primaryL = 150 * filter / 100;
      var urineL = primaryL * (1 - 0.99 * reabsorb / 100);
      var glucose = reabsorb < 100;
      var primaryComp = ['水', '无机盐', '葡萄糖', '尿素'];
      if (damaged) primaryComp.push('蛋白质', '血细胞');
      var urineComp = ['水', '无机盐', '尿素'];
      if (glucose) urineComp.push('葡萄糖');
      if (damaged) urineComp.push('蛋白质', '血细胞');
      var notes = [];
      if (filter < 100) notes.push('滤过减少：原尿量减少');
      if (reabsorb < 100) notes.push('重吸收不足：葡萄糖随尿排出，尿量增多');
      if (damaged) notes.push('滤过膜受损：蛋白质和血细胞进入原尿');
      return { filter: filter, reabsorb: reabsorb, damaged: damaged, primaryL: primaryL, urineL: urineL, glucose: glucose, primaryComp: primaryComp, urineComp: urineComp, status: notes.length ? notes.join('；') : '正常：尿中只有水、无机盐、尿素' };
    }
    function pp(pts, k) {
      var total = 0, i, lens = [];
      for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
      var target = clamp(k, 0, 1) * total, acc = 0;
      for (i = 0; i < lens.length; i++) { if (acc + lens[i] >= target) { var f = (target - acc) / lens[i]; return { x: lerp(pts[i][0], pts[i + 1][0], f), y: lerp(pts[i][1], pts[i + 1][1], f) }; } acc += lens[i]; }
      return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
    }
    function poly(g, pts, color, width) {
      g.save(); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.restore();
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: {
        type: 'canvas', height: 312, ariaLabel: '调节肾小球的滤过和肾小管的重吸收，观察原尿和尿液成分以及尿量的变化',
        draw: function (g, w, h, s, t) {
          var m = calc(s);
          bg(g, w, h);
          txt(g, '肾单位里的“筛子”和“回收站”', 14, 18, 14, C.ink, 'left', '800');
          tag(g, '滤过 + 重吸收', w - 12, 18, '#dbeafe', '#1d4ed8', 11, 'right');
          var ox = Math.max(0, (w - 300) / 2);
          g.save(); g.translate(ox, 0);
          var capX = 116, capY = 112, capR = 36;
          ln(g, 22, 82, 88, 82, '#fca5a5', 10); ln(g, 22, 164, 88, 164, '#fca5a5', 10);
          ln(g, 88, 82, capX - 14, capY - 10, '#fca5a5', 8); ln(g, capX - 14, capY + 10, 88, 164, '#fca5a5', 8);
          txt(g, '入球小动脉', 22, 66, 10, C.red, 'left', '700');
          txt(g, '出球小动脉', 22, 182, 10, C.red, 'left', '700');
          circ(g, capX, capY, capR, '#fef9c3', '#fbbf24', 2);
          for (var i = 0; i < 5; i++) { var a = i * 1.25; circ(g, capX + Math.cos(a) * 12, capY + Math.sin(a) * 10, 6, '#fecaca', '#ef4444', 1.5); }
          circ(g, capX, capY, 7, '#fecaca', '#ef4444', 1.5);
          txt(g, '肾小球', capX, 68, 11, C.red, 'center', '800');
          txt(g, '肾小囊', capX + 50, 88, 10, '#b45309', 'left', '700');
          var tub = [[capX, 148], [capX, 200], [200, 200], [200, 140], [252, 140]];
          poly(g, tub, '#bae6fd', 18); poly(g, tub, '#eff6ff', 11);
          ln(g, 252, 84, 252, 238, '#bae6fd', 16); ln(g, 252, 84, 252, 238, '#eff6ff', 9);
          txt(g, '收集管', 252, 72, 10, C.blue, 'center', '700');
          txt(g, '肾小管', 158, 216, 10, C.blue, 'center', '700');
          tag(g, '原尿', 150, 166, '#fef3c7', '#b45309', 10, 'center');
          var bloodPath = [[22, 82], [88, 82], [capX, capY], [88, 164], [22, 164]];
          for (var b = 0; b < 5; b++) { var pb = (t * 0.25 + b / 5) % 1; var ptb = pp(bloodPath, pb); circ(g, ptb.x, ptb.y, 2.8, '#dc2626'); }
          for (var pr = 0; pr < 2; pr++) { var pp2 = (t * 0.2 + pr / 2 + 0.2) % 1; var ptp = pp(bloodPath, pp2); circ(g, ptp.x, ptp.y, 3.2, '#f97316'); }
          var filtPath = [[capX, 148], [capX, 200], [200, 200], [200, 140], [252, 140], [252, 238]];
          var nf = Math.max(2, Math.round(2 + 8 * m.filter / 100));
          for (var f = 0; f < nf; f++) {
            var p3 = (t * 0.18 + f / nf) % 1; var type = f % 3;
            if (m.reabsorb >= 100 && type === 1 && p3 > 0.45) continue;
            if (m.reabsorb >= 100 && type === 0 && p3 > 0.62) continue;
            var pt3 = pp(filtPath, p3);
            circ(g, pt3.x, pt3.y, 2.6, type === 0 ? '#60a5fa' : (type === 1 ? '#f59e0b' : '#94a3b8'));
          }
          if (m.damaged) { for (var l = 0; l < 2; l++) { var p4 = (t * 0.16 + l * 0.3 + 0.25) % 1; var pt4 = pp(filtPath, p4); circ(g, pt4.x, pt4.y, 3.2, l === 0 ? '#dc2626' : '#f97316'); } }
          g.save(); g.strokeStyle = '#f59e0b'; g.lineWidth = 1.8; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(198, 178); g.quadraticCurveTo(170, 150, 142, 140); g.stroke(); g.restore();
          arr(g, 146, 141, 136, 138, '#f59e0b', 2);
          txt(g, '重吸收', 172, 140, 10, '#b45309', 'center', '700');
          var drops = Math.max(1, Math.min(4, Math.round(m.urineL / 30)));
          for (var d = 0; d < drops; d++) { var dp = (t * 0.8 + d / drops) % 1; circ(g, 252, 242 + dp * 26, 3.5, hexA('#2563eb', 0.85 - dp * 0.5)); }
          tag(g, '尿液', 252, 282, '#dbeafe', '#1d4ed8', 10, 'center');
          g.restore();
          txt(g, '正常成年人每天形成原尿约 150 L，排出尿液约 1.5 L', w / 2, 300, 10.5, C.muted, 'center', '600');
        }
      },
      controls: [
        { type: 'range', id: 'filter', label: '肾小球滤过功能', min: 0, max: 100, step: 5, value: 100, unit: '%' },
        { type: 'range', id: 'reabsorb', label: '肾小管重吸收功能', min: 0, max: 100, step: 5, value: 100, unit: '%' },
        { type: 'buttons', id: 'membrane', label: '滤过膜', value: 'normal', options: [{ label: '正常', value: 'normal' }, { label: '受损', value: 'damaged' }] }
      ],
      actions: [
        { id: 'normal', label: '恢复正常', primary: true, run: function (api) { api.setMany({ filter: 100, reabsorb: 100, membrane: 'normal' }); api.refresh(); } },
        { id: 'leak', label: '模拟滤过膜受损', run: function (api) { api.setMany({ filter: 100, reabsorb: 100, membrane: 'damaged' }); api.refresh(); } },
        { id: 'reab', label: '模拟重吸收不足', run: function (api) { api.setMany({ filter: 100, reabsorb: 60, membrane: 'normal' }); api.refresh(); } }
      ],
      readouts: [
        { label: '每天原尿量', value: function (s, m) { return m.primaryL.toFixed(1); }, unit: 'L' },
        { label: '每天尿量', value: function (s, m) { return m.urineL.toFixed(1); }, unit: 'L' },
        { label: '原尿中的成分', value: function (s, m) { return s.filter > 0 ? m.primaryComp.join('、') : '—'; } },
        { label: '尿液中的成分', value: function (s, m) { return m.urineComp.join('、'); } },
        { label: '提示', value: function (s, m) { return m.status; } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      note: '血液流经肾小球时，除血细胞和大分子蛋白质外，血浆中的一部分水、无机盐、葡萄糖和尿素等滤过到肾小囊，形成原尿；原尿流经肾小管时，全部葡萄糖、大部分水和部分无机盐被重吸收，剩下的形成尿液。正常尿液不含葡萄糖、蛋白质和血细胞。'
    });
  };

  /* ============================================================
     b7b-u4-ch5-l2 综合实践项目 设计并制作人体结构模型
     ============================================================ */
  DEMOS['b7b-u4-ch5-l2'] = function (container, ctx) {
    var esc = XC_KIT.util.esc;
    var MAT = {
      bottle: { name: '塑料瓶', emoji: '🍾' }, balloon: { name: '气球', emoji: '🎈' }, membrane: { name: '橡皮膜', emoji: '🟫' }, glass: { name: '玻璃杯', emoji: '🥛' }, wood: { name: '木块', emoji: '🪵' },
      tube: { name: '软管', emoji: '🧵' }, valve: { name: '单向阀', emoji: '🚪' }, funnel: { name: '漏斗和滤纸', emoji: '⏳' }, straw: { name: '吸管', emoji: '🥤' }, cup: { name: '小杯', emoji: '🥛' },
      clay: { name: '黏土', emoji: '🟤' }, yarn: { name: '毛线', emoji: '🧶' }, paper: { name: '薄纸', emoji: '📄' }
    };
    var MODELS = {
      breath: { name: '呼吸模型', icon: '🫁', intro: '用塑料瓶、气球和橡皮膜模拟胸廓、肺和膈肌，演示吸气与呼气。', demoText: '膈肌运动改变胸廓容积',
        slots: [{ id: 'chest', name: '胸廓', hint: '能随膈肌移动改变容积', correct: 'bottle' }, { id: 'lung', name: '肺', hint: '能鼓起、变瘪', correct: 'balloon' }, { id: 'diaphragm', name: '膈肌', hint: '能上下拉动', correct: 'membrane' }],
        materials: ['bottle', 'balloon', 'membrane', 'glass', 'wood'] },
      heart: { name: '心脏泵血模型', icon: '❤️', intro: '用塑料瓶、软管和单向阀模拟心脏的腔、血管和瓣膜，演示血液单向流动。', demoText: '瓣膜让液体只能单向流动',
        slots: [{ id: 'chamber', name: '心脏的腔', hint: '能挤压、回弹', correct: 'bottle' }, { id: 'vessel', name: '血管', hint: '能输送液体', correct: 'tube' }, { id: 'valve', name: '瓣膜', hint: '只让液体朝一个方向流', correct: 'valve' }],
        materials: ['bottle', 'tube', 'valve', 'balloon', 'membrane'] },
      kidney: { name: '肾单位模型', icon: '💧', intro: '用漏斗、滤纸、吸管和小杯模拟肾小球滤过、肾小管重吸收和尿液收集。', demoText: '滤过和重吸收形成尿液',
        slots: [{ id: 'filter', name: '肾小球和肾小囊', hint: '把小颗粒滤过去、挡住大颗粒', correct: 'funnel' }, { id: 'tubule', name: '肾小管', hint: '让滤液慢慢流过', correct: 'straw' }, { id: 'collect', name: '收集管和尿液', hint: '接住流出来的液体', correct: 'cup' }],
        materials: ['funnel', 'straw', 'cup', 'balloon', 'wood'] },
      villi: { name: '小肠绒毛模型', icon: '🧬', intro: '用黏土、毛线和薄纸模拟小肠绒毛、毛细血管和绒毛壁，表现增大吸收面积。', demoText: '绒毛增大吸收面积',
        slots: [{ id: 'villi', name: '小肠绒毛', hint: '突起，增大表面积', correct: 'clay' }, { id: 'capillary', name: '毛细血管', hint: '细细的线，运输营养', correct: 'yarn' }, { id: 'wall', name: '绒毛壁', hint: '很薄，只有一层细胞', correct: 'paper' }],
        materials: ['clay', 'yarn', 'paper', 'glass', 'wood'] }
    };
    var CSS = '<style>' +
      '.b7w{font-family:"Segoe UI","Microsoft YaHei","PingFang SC",sans-serif;font-size:12px;color:#334155;line-height:1.5}' +
      '.b7w *{box-sizing:border-box}' +
      '.b7w-head{display:flex;gap:6px;align-items:center;margin-bottom:2px}' +
      '.b7w-title{font-weight:800;font-size:13px;color:#0f172a}' +
      '.b7w-intro{font-size:11px;color:#64748b;margin-bottom:7px}' +
      '.b7w-slots{display:flex;gap:6px;flex-wrap:wrap}' +
      '.b7w-slot{flex:1 1 120px;min-width:100px;text-align:left;border:1px solid #e2e8f0;background:#fff;border-radius:10px;padding:6px 8px;cursor:pointer;color:#0f172a;font-family:inherit}' +
      '.b7w-slot:hover{border-color:#93c5fd}' +
      '.b7w-slot.ok{border-color:#86efac;background:#f0fdf4}' +
      '.b7w-slot.bad{border-color:#fca5a5;background:#fef2f2}' +
      '.b7w-slot-name{font-weight:800;font-size:11.5px}' +
      '.b7w-slot-hint{font-size:10px;color:#94a3b8;margin:2px 0}' +
      '.b7w-slot-mat{font-size:11px;font-weight:700;color:#2563eb}' +
      '.b7w-slot.ok .b7w-slot-mat{color:#15803d}' +
      '.b7w-slot.bad .b7w-slot-mat{color:#b91c1c}' +
      '.b7w-tray{display:flex;gap:5px;flex-wrap:wrap;margin-top:7px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:6px 8px;align-items:center}' +
      '.b7w-traylabel{font-size:10.5px;font-weight:800;color:#475569;margin-right:2px}' +
      '.b7w-mat{border:1px solid #e2e8f0;background:#f8fafc;border-radius:8px;padding:3px 8px;font-size:11px;cursor:pointer;color:#0f172a;font-family:inherit}' +
      '.b7w-mat.on{background:#2563eb;border-color:#2563eb;color:#fff;font-weight:700}' +
      '.b7w-demo{margin-top:7px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:5px 8px;text-align:center}' +
      '.b7w-demo svg{width:100%;max-width:340px;height:auto;display:block;margin:0 auto}' +
      '.b7w-eval{margin-top:7px;display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;font-size:10.5px}' +
      '.b7w-eval div{background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px 6px}' +
      '.b7w-ok{color:#15803d;font-weight:700}.b7w-no{color:#b45309}.b7w-neutral{color:#64748b}' +
      '</style>';
    function demoSvg(id) {
      if (id === 'breath') return '<svg viewBox="0 0 280 130" aria-hidden="true"><rect x="92" y="20" width="96" height="82" rx="10" fill="#f8fbff" stroke="#94a3b8" stroke-width="2"/><rect x="128" y="9" width="24" height="12" rx="3" fill="#cbd5e1"/><line x1="110" y1="102" x2="170" y2="102" stroke="#f97316" stroke-width="4"><animate attributeName="y1" values="102;112;102" dur="2.4s" repeatCount="indefinite"/><animate attributeName="y2" values="102;112;102" dur="2.4s" repeatCount="indefinite"/></line><circle cx="124" cy="62" r="14" fill="#fecdd3" stroke="#fb7185" stroke-width="2"><animate attributeName="r" values="12;22;12" dur="2.4s" repeatCount="indefinite"/></circle><circle cx="156" cy="62" r="14" fill="#fecdd3" stroke="#fb7185" stroke-width="2"><animate attributeName="r" values="12;22;12" dur="2.4s" repeatCount="indefinite"/></circle><text x="140" y="126" text-anchor="middle" font-size="10" fill="#64748b">拉动橡皮膜：气球鼓起（吸气）↔ 松开回弹（呼气）</text></svg>';
      if (id === 'heart') return '<svg viewBox="0 0 280 130" aria-hidden="true"><rect x="20" y="46" width="240" height="36" rx="18" fill="#fee2e2" stroke="#f87171" stroke-width="2"/><circle cx="60" cy="64" r="7" fill="#dc2626"><animate attributeName="cx" values="40;240;40" dur="2.6s" repeatCount="indefinite"/></circle><rect x="132" y="44" width="8" height="40" rx="3" fill="#f59e0b"/><text x="140" y="28" text-anchor="middle" font-size="11" fill="#b91c1c">单向阀 = 瓣膜</text><text x="140" y="112" text-anchor="middle" font-size="10" fill="#64748b">挤压瓶身，液体只能朝一个方向流动</text></svg>';
      if (id === 'kidney') return '<svg viewBox="0 0 280 130" aria-hidden="true"><path d="M70 20 L110 20 L95 62 L85 62 Z" fill="#e0f2fe" stroke="#60a5fa" stroke-width="2"/><path d="M90 64 L90 100 L190 100 L190 64" fill="none" stroke="#60a5fa" stroke-width="8" stroke-linecap="round"/><circle cx="90" cy="100" r="5" fill="#2563eb"><animate attributeName="cy" values="64;106;64" dur="2s" repeatCount="indefinite"/></circle><circle cx="150" cy="100" r="5" fill="#2563eb"><animate attributeName="cx" values="96;184;96" dur="2s" repeatCount="indefinite"/></circle><rect x="206" y="36" width="24" height="76" rx="8" fill="#bae6fd" stroke="#60a5fa" stroke-width="2"/><text x="140" y="126" text-anchor="middle" font-size="10" fill="#64748b">漏斗和滤纸：滤过；吸管：重吸收；小杯：接尿液</text></svg>';
      return '<svg viewBox="0 0 280 130" aria-hidden="true"><path d="M30 100 C50 100 50 30 70 30 C90 30 90 100 110 100 C130 100 130 30 150 30 C170 30 170 100 190 100" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/><line x1="40" y1="112" x2="240" y2="112" stroke="#dc2626" stroke-width="4"/><circle cx="70" cy="40" r="5" fill="#2563eb"><animate attributeName="cy" values="34;108;34" dur="2.2s" repeatCount="indefinite"/></circle><circle cx="150" cy="40" r="5" fill="#2563eb"><animate attributeName="cy" values="34;108;34" dur="2.2s" repeatCount="indefinite"/></circle><text x="140" y="126" text-anchor="middle" font-size="10" fill="#64748b">绒毛突起增大面积，营养进入毛细血管</text></svg>';
    }
    function calc(s) {
      var model = MODELS[s.model] || MODELS.breath;
      var placed = (s._model === s.model) ? (s.placed || {}) : {};
      var correct = 0;
      model.slots.forEach(function (sl) { if (placed[sl.id] === sl.correct) correct++; });
      var sel = (s._model === s.model) && s.selectedMat && MAT[s.selectedMat] ? MAT[s.selectedMat].name : '还没选';
      return { model: model, placed: placed, correct: correct, total: model.slots.length, selectedName: sel, demoOn: !!s.demo && correct === model.slots.length };
    }
    function render(api) {
      if (api.state._model !== api.state.model) { api.state._model = api.state.model; api.state.placed = {}; api.state.selectedMat = ''; api.state.demo = 0; }
      var m = calc(api.state), s = api.state, model = m.model, h = '';
      h += CSS + '<div class="b7w">';
      h += '<div class="b7w-head"><span style="font-size:18px">' + model.icon + '</span><span class="b7w-title">' + esc(model.name) + '</span></div>';
      h += '<div class="b7w-intro">' + esc(model.intro) + '</div>';
      h += '<div class="b7w-slots">';
      model.slots.forEach(function (sl) {
        var matId = m.placed[sl.id]; var mat = matId ? MAT[matId] : null; var ok = matId === sl.correct;
        var cls = 'b7w-slot' + (mat ? (ok ? ' ok' : ' bad') : '');
        h += '<button type="button" class="' + cls + '" data-slot="' + sl.id + '"><div class="b7w-slot-name">' + esc(sl.name) + '</div><div class="b7w-slot-hint">' + esc(sl.hint) + '</div><div class="b7w-slot-mat">' + (mat ? (mat.emoji + ' ' + esc(mat.name) + (ok ? ' ✔' : ' ✘')) : '点这里放入材料') + '</div></button>';
      });
      h += '</div>';
      h += '<div class="b7w-tray"><span class="b7w-traylabel">材料：</span>';
      model.materials.forEach(function (id) { var mt = MAT[id]; h += '<button type="button" class="b7w-mat ' + (s.selectedMat === id ? 'on' : '') + '" data-mat="' + id + '">' + mt.emoji + ' ' + esc(mt.name) + '</button>'; });
      h += '</div>';
      h += '<div class="b7w-demo">';
      if (m.demoOn) h += demoSvg(s.model);
      else if (m.correct === m.total) h += '<div style="font-size:11px;color:#15803d;padding:10px 0">结构都放对啦，点“演示功能”看看它怎么动。</div>';
      else h += '<div style="font-size:11px;color:#94a3b8;padding:10px 0">先把 3 个结构都放对，再点“演示功能”看看它怎么动。</div>';
      h += '</div>';
      var allOk = m.correct === m.total;
      h += '<div class="b7w-eval">';
      h += '<div class="' + (allOk ? 'b7w-ok' : 'b7w-no') + '">科学性：' + (allOk ? '结构完整、位置正确' : '还有 ' + (m.total - m.correct) + ' 个结构没放对') + '</div>';
      h += '<div class="' + (m.demoOn ? 'b7w-ok' : 'b7w-no') + '">功能演示：' + (m.demoOn ? '已演示，' + esc(model.demoText) : '还没演示') + '</div>';
      h += '<div class="' + (allOk ? 'b7w-ok' : 'b7w-no') + '">材料与工艺：' + (allOk ? '材料能表现结构特点' : '先选对材料') + '</div>';
      h += '<div class="b7w-neutral">合作与表达：能说清每个材料代表什么、哪里做了简化</div>';
      h += '</div></div>';
      api.setStageHtml(h);
    }
    return XC_KIT.ui(container, {
      ctx: ctx, mode: 'demo',
      stage: { type: 'html', ariaLabel: '选择人体结构模型，挑材料放到正确位置，演示功能并对照评价要点改进', html: '', update: render },
      setup: function (api) {
        function onClick(e) {
          var mat = e.target.closest ? e.target.closest('[data-mat]') : null;
          if (mat) { api.state.selectedMat = mat.getAttribute('data-mat'); api.state.demo = 0; api.refresh(); return; }
          var slot = e.target.closest ? e.target.closest('[data-slot]') : null;
          if (slot) {
            var sid = slot.getAttribute('data-slot');
            api.state.placed = api.state.placed || {};
            if (api.state.placed[sid]) { delete api.state.placed[sid]; api.state.demo = 0; api.refresh(); return; }
            if (!api.state.selectedMat) { api.toast('先挑一种材料，再点结构放进去'); return; }
            api.state.placed[sid] = api.state.selectedMat; api.state.demo = 0; api.refresh(); return;
          }
        }
        api.stage.addEventListener('click', onClick);
        return function () { api.stage.removeEventListener('click', onClick); };
      },
      controls: [
        { type: 'buttons', id: 'model', label: '选择要做的模型', value: 'breath', options: [{ label: '呼吸模型', value: 'breath' }, { label: '心脏泵血模型', value: 'heart' }, { label: '肾单位模型', value: 'kidney' }, { label: '小肠绒毛模型', value: 'villi' }] }
      ],
      actions: [
        { id: 'reset', label: '重新组装', run: function (api) { api.state.placed = {}; api.state.selectedMat = ''; api.state.demo = 0; api.refresh(); } },
        { id: 'demo', label: '演示功能', primary: true, run: function (api) { var c = calc(api.state); if (c.correct < c.total) { api.toast('还有结构没放对，再检查一下材料和位置'); return; } api.state.demo = 1; api.refresh(); } }
      ],
      readouts: [
        { label: '当前模型', value: function (s, m) { return m.model.name; } },
        { label: '结构放对', value: function (s, m) { return m.correct + ' / ' + m.total; } },
        { label: '已选材料', value: function (s, m) { return m.selectedName; } },
        { label: '演示状态', value: function (s, m) { return m.demoOn ? '演示中' : (m.correct === m.total ? '可以演示' : '待组装'); } }
      ],
      compute: calc,
      onState: syncRangeOutputs,
      initial: { selectedMat: '', placed: {}, demo: 0, _model: '' },
      note: '模型是真实结构的简化：要能说清每个材料代表什么、哪里做了简化；科学准确、能演示功能比好看更重要。制作时注意剪刀和热熔胶的安全，尽量用废旧材料。'
    });
  };
})();
