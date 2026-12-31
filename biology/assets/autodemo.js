/* 小从同学学习网站 · 通用“知识动画”兜底：当某一节尚未接入专属动画时，
   自动把本节的 h 标题 / 要点 / 生活例子串成可点击、可自动播放的知识路径，
   保证每一节都有可动手、可观看的演示。专属动画优先使用。 */
(function () {
  'use strict';
  function stripHtml(s) { return String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
  function clip(s, n) { s = stripHtml(s); return s.length <= n ? s : s.slice(0, n - 1) + '…'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function sentences(s) {
    var text = stripHtml(s);
    var out = [], buf = '';
    for (var i = 0; i < text.length; i++) {
      buf += text[i];
      if ('。！？!?'.indexOf(text[i]) >= 0) { if (buf.trim()) out.push(buf.trim()); buf = ''; }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }
  function sectionsFromBlocks(lesson) {
    var sections = [], cur = null;
    function ensure() {
      if (!cur) { cur = { title: lesson.title || '本节知识', items: [] }; sections.push(cur); }
      return cur;
    }
    (lesson.blocks || []).forEach(function (b) {
      if (!b) return;
      if (b.type === 'h') { cur = { title: stripHtml(b.text || ''), items: [] }; sections.push(cur); return; }
      var sec = ensure();
      if (b.type === 'p') {
        sentences(b.html || b.text || '').slice(0, 2).forEach(function (s) { sec.items.push(s); });
      } else if (b.type === 'list') {
        (b.items || []).forEach(function (it) { sec.items.push(clip(it, 96)); });
      } else if (b.type === 'steps') {
        (b.items || []).forEach(function (it) { sec.items.push(clip((it.label ? it.label + '：' : '') + (it.text || ''), 100)); });
      } else if (b.type === 'tip') {
        sec.items.push(clip((b.title ? b.title + '：' : '') + (b.html || b.text || ''), 100));
      } else if (b.type === 'formula') {
        sec.items.push(clip((b.expr || '') + (b.note ? '　' + b.note : ''), 100));
      } else if (b.type === 'compare') {
        var l = (b.left && b.left.title) || '左'; var r = (b.right && b.right.title) || '右';
        sec.items.push(clip(l + '：' + ((b.left && b.left.items) || []).join('；'), 96));
        sec.items.push(clip(r + '：' + ((b.right && b.right.items) || []).join('；'), 96));
      } else if (b.type === 'table') {
        (b.rows || []).slice(0, 3).forEach(function (row) { sec.items.push(clip((row || []).join(' / '), 96)); });
      }
    });
    return sections.filter(function (s) { return s.items.length > 0; });
  }
  function buildSteps(lesson) {
    var sections = sectionsFromBlocks(lesson);
    if (sections.length < 2) {
      var ex = lesson.examples && lesson.examples[0];
      if (ex && ex.steps && ex.steps.length >= 3) {
        sections = sections.concat(ex.steps.map(function (st) { return { title: '例子 · ' + (st.label || '一步'), items: [clip(st.text || '', 110)] }; }));
      } else if (sections.length === 0) {
        (lesson.keyPoints || []).forEach(function (k, i) { sections.push({ title: '要点 ' + (i + 1), items: [clip(k, 110)] }); });
      }
    }
    if (sections.length > 6) {
      var rest = [];
      sections.slice(5).forEach(function (s) { rest = rest.concat(s.items); });
      sections = sections.slice(0, 5).concat([{ title: '再记一记', items: rest.slice(0, 5) }]);
    }
    sections.forEach(function (s) {
      s.items = s.items.slice(0, 5).map(function (it) { return clip(it, 120); });
    });
    return sections;
  }
  window.XC_AUTODEMO = function (lesson, stage, ctx) {
    if (!window.XC_KIT) { stage.innerHTML = "<p class='note'>这一节的动画需要更新的浏览器才能观看。</p>"; return null; }
    var sections = buildSteps(lesson || {});
    if (!sections.length) sections = [{ title: (lesson && lesson.title) || '本节知识', items: ['先读讲解，再结合生活例子理解。'] }];
    var total = sections.length;
    var rail = sections.map(function (s, i) {
      return "<button type='button' class='auto-stop' data-auto-step='" + i + "'><span class='auto-stop-num'>" + (i + 1) + "</span><span>" + esc(s.title) + "</span></button>";
    }).join('');
    var html = "<div class='auto-demo' data-auto-demo='1'><div class='auto-rail'>" + rail + "</div><div class='auto-panel'><div class='auto-kicker'>本节知识动画 · 自动播放</div><h3 class='auto-title' data-auto-title></h3><ul class='auto-items' data-auto-items></ul><div class='auto-progress'><span data-auto-bar></span></div><p class='auto-note'>点左边的站点可以跳着看；想细看时，点“播放 / 暂停”停下来。</p></div></div>";
    function render(api) {
      var i = Math.min(total - 1, Math.max(0, Number(api.state.step) || 0));
      var sec = sections[i];
      var titleEl = api.element('[data-auto-title]'); if (titleEl) titleEl.textContent = sec.title;
      var itemsEl = api.element('[data-auto-items]');
      if (itemsEl) itemsEl.innerHTML = sec.items.map(function (it) { return "<li>" + esc(it) + "</li>"; }).join('');
      api.elements('[data-auto-step]').forEach(function (b) { b.classList.toggle('active', Number(b.getAttribute('data-auto-step')) === i); });
      var bar = api.element('[data-auto-bar]'); if (bar) bar.style.width = Math.round(((i + 1) / total) * 100) + '%';
    }
    return XC_KIT.ui(stage, {
      ctx: ctx, mode: 'demo',
      initial: { step: 0, playing: true, speed: 'normal' },
      stage: { type: 'html', html: html, ariaLabel: ((lesson && lesson.title) || '本节') + '知识动画', update: function (api) { render(api); } },
      controls: [
        { type: 'buttons', id: 'speed', label: '播放速度', value: 'normal', options: [ { label: '慢', value: 'slow' }, { label: '正常', value: 'normal' }, { label: '快', value: 'fast' } ] }
      ],
      actions: [
        { label: '← 上一站', run: function (api) { api.state.step = (Number(api.state.step) - 1 + total) % total; api.refresh(); } },
        { label: '播放 / 暂停', primary: true, run: function (api) { api.state.playing = !api.state.playing; api.refresh(); } },
        { label: '下一站 →', run: function (api) { api.state.step = (Number(api.state.step) + 1) % total; api.refresh(); } }
      ],
      readouts: [
        { label: '当前站点', value: function (s) { var i = Math.min(total - 1, Math.max(0, Number(s.step) || 0)); return sections[i].title; } },
        { label: '进度', value: function (s) { var i = Math.min(total - 1, Math.max(0, Number(s.step) || 0)); return (i + 1) + ' / ' + total; } }
      ],
      labels: { controls: '播放控制', readouts: '看一看' },
      note: '动画把这一节的重点按顺序串起来；每站停留约 4 秒。',
      setup: function (api) {
        api.stage.addEventListener('click', function (e) {
          var btn = e.target.closest ? e.target.closest('[data-auto-step]') : null;
          if (!btn) return;
          api.state.step = Number(btn.getAttribute('data-auto-step')) || 0;
          api.refresh();
        });
      },
      animate: function (api, t) {
        if (api.__autoLast === undefined) api.__autoLast = t;
        if (!api.state.playing) { api.__autoLast = t; return; }
        var interval = api.state.speed === 'slow' ? 5.5 : api.state.speed === 'fast' ? 2.4 : 3.8;
        if (t - api.__autoLast >= interval) {
          api.__autoLast = t;
          api.state.step = (Number(api.state.step) + 1) % total;
          api.refresh();
        }
      }
    });
  };
})();
