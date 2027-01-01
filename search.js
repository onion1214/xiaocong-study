/* 小从同学学习网站 · 全站知识点快捷搜索
   搜索索引 search-index.js 首次打开搜索时加载；页面空闲后会预取，不影响首屏。
   支持：导航/首页/悬浮按钮、Ctrl(⌘)+K、/ 打开；点结果直达课时并高亮关键词。 */
(function () {
  'use strict';
  if (window.XC_SEARCH && window.XC_SEARCH.__loaded) return;

  var script = document.currentScript;
  if (!script) {
    var allScripts = document.getElementsByTagName('script');
    for (var si = allScripts.length - 1; si >= 0; si--) {
      if (allScripts[si].src && allScripts[si].src.indexOf('search.js') >= 0) { script = allScripts[si]; break; }
    }
  }
  var scriptSrc = script && script.src ? script.src : '';
  var cleanSrc = scriptSrc.split('?')[0].split('#')[0];
  var slash = cleanSrc.lastIndexOf('/');
  var INDEX_URL = slash >= 0 ? cleanSrc.slice(0, slash + 1) + 'search-index.js' : 'search-index.js';

  var RECENT_KEY = 'xiaocong_search_recent_v1';
  var SUGGESTIONS = ['浮力', '光合作用', '欧姆定律', '反射弧', '牛顿第一定律', '生态系统', '电功率', '消化和吸收'];
  var LIMIT = 30;
  var indexData = window.XIAOCONG_SEARCH_INDEX || null;
  var indexPromise = null;
  var prepared = false;
  var state = { open: false, query: '', filter: 'all', results: [], total: 0, active: -1, loading: false, error: '' };
  var ui = {};
  var lastFocus = null;
  var inputTimer = 0;
  var openToken = 0;
  var currentHighlightQuery = '';

  function normalize(s) {
    s = String(s == null ? '' : s).toLowerCase();
    var out = '';
    var lastSpace = false;
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      var isSpace = code === 32 || code === 9 || code === 10 || code === 13 || code === 0x3000;
      if (isSpace) {
        if (!lastSpace && out.length) out += ' ';
        lastSpace = true;
      } else {
        out += s.charAt(i);
        lastSpace = false;
      }
    }
    return out.trim();
  }
  function termsOf(q) {
    var parts = normalize(q).split(' ');
    var seen = {};
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      if (parts[i] && !seen[parts[i]]) { seen[parts[i]] = true; out.push(parts[i]); }
    }
    return out;
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;')
      .split('"').join('&quot;').split("'").join('&#39;');
  }
  function escReg(s) {
    var special = '^$.*+?()[]{}|';
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (special.indexOf(ch) >= 0) out += String.fromCharCode(92);
      out += ch;
    }
    return out;
  }
  function sortedTerms(terms) {
    return terms.slice().sort(function (a, b) { return b.length - a.length; });
  }
  function highlightHtml(text, terms) {
    text = String(text == null ? '' : text);
    if (!terms.length) return esc(text);
    var re = new RegExp('(' + sortedTerms(terms).map(escReg).join('|') + ')', 'gi');
    var out = '';
    var last = 0;
    var m;
    var guard = 0;
    while ((m = re.exec(text)) && guard++ < 400) {
      out += esc(text.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>';
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    out += esc(text.slice(last));
    return out;
  }
  function containsAny(s, terms) {
    var low = String(s == null ? '' : s).toLowerCase();
    for (var i = 0; i < terms.length; i++) {
      if (low.indexOf(terms[i]) >= 0) return true;
    }
    return false;
  }

  function loadIndex() {
    if (indexData) return Promise.resolve(indexData);
    if (indexPromise) return indexPromise;
    indexPromise = new Promise(function (resolve, reject) {
      if (window.XIAOCONG_SEARCH_INDEX) { indexData = window.XIAOCONG_SEARCH_INDEX; resolve(indexData); return; }
      var s = document.createElement('script');
      s.src = INDEX_URL;
      s.async = true;
      s.onload = function () {
        if (window.XIAOCONG_SEARCH_INDEX) {
          indexData = window.XIAOCONG_SEARCH_INDEX;
          resolve(indexData);
        } else {
          indexPromise = null;
          reject(new Error('搜索索引为空'));
        }
      };
      s.onerror = function () { indexPromise = null; reject(new Error('搜索索引加载失败')); };
      document.head.appendChild(s);
    });
    return indexPromise;
  }
  function prepareIndex() {
    if (prepared || !indexData) return;
    var entries = indexData.entries || [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      e._title = normalize(e.title);
      e._tags = normalize(e.t === 'experiment' ? (e.tag || '') : (e.tags || []).join(' '));
      e._kps = normalize((e.keyPoints || []).join(' '));
      e._headings = normalize((e.headings || []).join(' '));
      e._chapter = normalize((e.chapterLabel || '') + ' ' + (e.chapterTitle || ''));
      e._text = normalize(e.text || '');
    }
    prepared = true;
  }
  function scoreEntry(e, terms, phrase) {
    var total = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      if (e._title === t) total += 120;
      else if (e._title.indexOf(t) >= 0) total += 70;
      else if (e._tags.indexOf(t) >= 0) total += 36;
      else if (e._kps.indexOf(t) >= 0) total += 24;
      else if (e._headings.indexOf(t) >= 0) total += 20;
      else if (e._chapter.indexOf(t) >= 0) total += 14;
      else if (e._text.indexOf(t) >= 0) total += 8;
      else return -1;
    }
    if (phrase) {
      if (e._title === phrase) total += 200;
      else if (e._title.indexOf(phrase) >= 0) total += 80;
      else if (e._tags.indexOf(phrase) >= 0) total += 20;
      else if (e._kps.indexOf(phrase) >= 0) total += 16;
      else if (e._text.indexOf(phrase) >= 0) total += 10;
    }
    return total;
  }
  function runSearch(q, filter) {
    prepareIndex();
    var terms = termsOf(q);
    var phrase = normalize(q);
    if (!terms.length || !indexData) return { total: 0, results: [] };
    var arr = [];
    var entries = indexData.entries || [];
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (filter !== 'all' && e.subject !== filter) continue;
      var s = scoreEntry(e, terms, phrase);
      if (s >= 0) arr.push({ e: e, s: s });
    }
    arr.sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      if (a.e.t !== b.e.t) return a.e.t === 'lesson' ? -1 : 1;
      return (a.e.order || 0) - (b.e.order || 0);
    });
    return { total: arr.length, results: arr.map(function (x) { return x.e; }) };
  }
  function bodySnippet(body, terms) {
    body = body || '';
    var low = body.toLowerCase();
    var idx = -1;
    for (var j = 0; j < terms.length; j++) {
      var p = low.indexOf(terms[j]);
      if (p >= 0 && (idx < 0 || p < idx)) idx = p;
    }
    if (idx < 0) return '';
    var start = Math.max(0, idx - 42);
    var end = Math.min(body.length, idx + 86);
    return (start > 0 ? '…' : '') + body.slice(start, end) + (end < body.length ? '…' : '');
  }
  function makeSnippet(e, terms) {
    var text = '';
    var prefix = '';
    var tagsText = e.t === 'experiment' ? (e.tag || '') : (e.tags || []).join('、');
    var chapterText = (e.chapterLabel ? e.chapterLabel + ' ' : '') + (e.chapterTitle || '');
    if (e.t === 'experiment') {
      if (containsAny(e.desc || '', terms)) text = e.desc || '';
      else if (containsAny(e.title || '', terms)) { text = e.title || ''; prefix = '相关实验：'; }
      else if (containsAny(tagsText, terms)) { text = tagsText; prefix = '实验类型：'; }
      else if (containsAny(chapterText, terms)) { text = chapterText; prefix = '相关章节：'; }
      else text = bodySnippet(e.text || '', terms) || (e.desc || e.text || '');
    } else {
      var kps = e.keyPoints || [];
      for (var i = 0; i < kps.length; i++) {
        if (containsAny(kps[i], terms)) { text = kps[i]; prefix = '相关要点：'; break; }
      }
      if (!text) {
        text = bodySnippet(e.text || '', terms);
        if (!text) {
          if (containsAny(tagsText, terms)) { text = tagsText; prefix = '相关标签：'; }
          else if (containsAny(e.title || '', terms)) { text = e.title || ''; prefix = '相关标题：'; }
          else if (containsAny(chapterText, terms)) { text = chapterText; prefix = '相关章节：'; }
          else text = (e.text || '').slice(0, 110) + ((e.text || '').length > 110 ? '…' : '');
        }
      }
    }
    if (!text) text = e.text || '';
    return { prefix: prefix, text: text };
  }

  function getCurrentSubject() {
    var meta = window.APP_DATA && window.APP_DATA.meta;
    if (!meta) return null;
    if (meta.subjectName === '物理') return 'physics';
    if (meta.subjectName === '生物') return 'biology';
    return null;
  }
  function buildHash(e, q) {
    var base = '#/chapter/' + e.chapterId;
    if (e.t === 'experiment') return base + '/experiment';
    return base + '/lesson/' + e.lessonId + '?q=' + encodeURIComponent(q);
  }
  function hrefFor(e, q) {
    var cur = getCurrentSubject();
    var hash = buildHash(e, q);
    if (cur && e.subject === cur) return hash;
    var file = location.protocol === 'file:';
    var isPhy = e.subject === 'physics';
    if (cur) {
      return '../' + (isPhy ? (file ? '物理闯关/index.html' : 'physics/') : (file ? '生物闯关/index.html' : 'biology/')) + hash;
    }
    return './' + (isPhy ? (file ? '物理闯关/index.html' : 'physics/') : (file ? '生物闯关/index.html' : 'biology/')) + hash;
  }
  function readRecent() {
    try {
      var raw = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, 6);
    } catch (e) { return []; }
  }
  function rememberQuery(q) {
    q = String(q == null ? '' : q).trim().slice(0, 60);
    if (!q) return;
    try {
      var list = readRecent().filter(function (x) { return x !== q; });
      list.unshift(q);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6)));
    } catch (e) {}
  }
  function isTypingTarget(el) {
    if (!el || !el.tagName) return false;
    var tag = String(el.tagName).toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
  }

  function loadingHtml() {
    return '<div class="xc-search-loading"><span class="xc-spinner"></span><span>正在加载搜索内容…</span></div>';
  }
  function ensureUI() {
    if (ui.overlay) return;
    var overlay = document.createElement('div');
    overlay.className = 'xc-search-overlay';
    overlay.style.display = 'none';
    overlay.innerHTML =
      '<div class="xc-search-dialog" role="dialog" aria-modal="true" aria-labelledby="xc-search-title">' +
        '<div class="xc-search-head">' +
          '<div class="xc-search-title" id="xc-search-title">🔍 搜索知识点</div>' +
          '<button type="button" class="xc-search-close" data-xc-close aria-label="关闭搜索">×</button>' +
        '</div>' +
        '<div class="xc-search-box">' +
          '<span class="xc-search-icon" aria-hidden="true">🔍</span>' +
          '<input class="xc-search-input" type="search" placeholder="输入关键词，如：浮力、光合作用、欧姆定律…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="搜索知识点">' +
          '<button type="button" class="xc-search-input-clear" data-xc-clear-input aria-label="清空关键词" hidden>×</button>' +
        '</div>' +
        '<div class="xc-search-filters" role="group" aria-label="按学科筛选">' +
          '<button type="button" class="xc-filter active" data-xc-filter="all">全部</button>' +
          '<button type="button" class="xc-filter" data-xc-filter="physics">物理</button>' +
          '<button type="button" class="xc-filter" data-xc-filter="biology">生物</button>' +
          '<span class="xc-search-count" aria-live="polite"></span>' +
        '</div>' +
        '<div class="xc-search-body" data-xc-body></div>' +
        '<div class="xc-search-foot"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span><span><kbd>Ctrl/⌘ K</kbd> 打开搜索</span></div>' +
      '</div>';
    document.body.appendChild(overlay);
    ui.overlay = overlay;
    ui.dialog = overlay.querySelector('.xc-search-dialog');
    ui.input = overlay.querySelector('.xc-search-input');
    ui.clearInput = overlay.querySelector('[data-xc-clear-input]');
    ui.body = overlay.querySelector('[data-xc-body]');
    ui.count = overlay.querySelector('.xc-search-count');
    ui.close = overlay.querySelector('[data-xc-close]');
    ui.filters = overlay.querySelectorAll('[data-xc-filter]');

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSearch();
    });
    ui.close.addEventListener('click', function () { closeSearch(); });
    ui.clearInput.addEventListener('click', function () {
      if (inputTimer) { clearTimeout(inputTimer); inputTimer = 0; }
      ui.input.value = '';
      state.query = '';
      state.active = -1;
      ui.clearInput.hidden = true;
      render();
      try { ui.input.focus(); } catch (e) {}
    });
    ui.input.addEventListener('input', function () {
      state.query = ui.input.value;
      ui.clearInput.hidden = !ui.input.value;
      clearTimeout(inputTimer);
      inputTimer = setTimeout(function () { inputTimer = 0; state.active = -1; render(); }, 60);
    });
    ui.input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        var flushed = flushPendingQuery();
        if (flushed) state.active = -1;
        if (!state.results.length) return;
        e.preventDefault();
        var next = state.active + (e.key === 'ArrowDown' ? 1 : -1);
        if (next < 0) next = state.results.length - 1;
        if (next >= state.results.length) next = 0;
        setActive(next);
      } else if (e.key === 'Enter') {
        flushPendingQuery();
        if (state.results.length) {
          e.preventDefault();
          var idx = state.active >= 0 ? state.active : 0;
          var a = ui.body.querySelector('[data-xc-result="' + idx + '"]');
          if (a) a.click();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeSearch();
      }
    });
    for (var i = 0; i < ui.filters.length; i++) {
      ui.filters[i].addEventListener('click', function () {
        state.filter = this.getAttribute('data-xc-filter') || 'all';
        state.active = -1;
        render();
        try { ui.input.focus(); } catch (e) {}
      });
    }
    ui.body.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var result = target.closest('.xc-result');
      if (result) {
        rememberQuery(state.query);
        closeSearch();
        return;
      }
      var chip = target.closest('[data-xc-chip]');
      if (chip) {
        if (inputTimer) { clearTimeout(inputTimer); inputTimer = 0; }
        var q = chip.getAttribute('data-xc-chip') || '';
        ui.input.value = q;
        state.query = q;
        state.active = -1;
        ui.clearInput.hidden = !q;
        render();
        try { ui.input.focus(); } catch (err) {}
        return;
      }
      var retry = target.closest('[data-xc-retry]');
      if (retry) { retryLoad(); return; }
      var showAll = target.closest('[data-xc-show-all]');
      if (showAll) {
        state.filter = 'all';
        state.active = -1;
        render();
        try { ui.input.focus(); } catch (err) {}
      }
    });
  }

  function updateFilters() {
    if (!ui.filters) return;
    for (var i = 0; i < ui.filters.length; i++) {
      var f = ui.filters[i].getAttribute('data-xc-filter');
      var on = f === state.filter;
      ui.filters[i].classList.toggle('active', on);
      ui.filters[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function chipEl(text) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'xc-chip';
    b.setAttribute('data-xc-chip', text);
    b.textContent = text;
    return b;
  }
  function addChipSection(parent, title, items) {
    if (!items.length) return;
    var sec = document.createElement('div');
    sec.className = 'xc-search-section';
    var h = document.createElement('div');
    h.className = 'xc-search-section-title';
    h.textContent = title;
    sec.appendChild(h);
    var wrap = document.createElement('div');
    wrap.className = 'xc-search-chips';
    for (var i = 0; i < items.length; i++) wrap.appendChild(chipEl(items[i]));
    sec.appendChild(wrap);
    parent.appendChild(sec);
  }
  function renderWelcome() {
    ui.body.innerHTML = '';
    var intro = document.createElement('p');
    intro.className = 'xc-search-intro';
    var lessonCount = 0;
    var expCount = 0;
    if (indexData && indexData.entries) {
      for (var i = 0; i < indexData.entries.length; i++) {
        if (indexData.entries[i].t === 'experiment') expCount++; else lessonCount++;
      }
    }
    intro.textContent = '可以搜索物理、生物的知识点、生活例子、易错提醒和互动实验。已收录 ' + lessonCount + ' 节知识点、' + expCount + ' 个互动实验。';
    ui.body.appendChild(intro);
    addChipSection(ui.body, '最近搜索', readRecent());
    addChipSection(ui.body, '试试这些', SUGGESTIONS);
  }
  function renderError() {
    ui.body.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'xc-search-error';
    var p = document.createElement('p');
    p.textContent = state.error || '搜索索引加载失败，请检查网络后重试。';
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-xc-retry', '');
    b.textContent = '重新加载';
    box.appendChild(p);
    box.appendChild(b);
    ui.body.appendChild(box);
  }
  function renderEmpty(q) {
    ui.body.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'xc-search-empty';
    var t = document.createElement('p');
    t.className = 'xc-search-empty-title';
    t.textContent = '没有找到相关结果';
    var p = document.createElement('p');
    p.textContent = '试试更短或更常用的关键词，比如“浮力”“光合作用”“欧姆定律”。';
    box.appendChild(t);
    box.appendChild(p);
    if (state.filter !== 'all') {
      var all = runSearch(q, 'all');
      if (all.total > 0) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-xc-show-all', '');
        b.textContent = '在全部学科中查看 ' + all.total + ' 条结果';
        b.style.padding = '5px 12px';
        b.style.border = '1px solid #bfdbfe';
        b.style.borderRadius = '999px';
        b.style.background = '#eff6ff';
        b.style.color = '#1d4ed8';
        b.style.font = 'inherit';
        b.style.fontSize = '12px';
        b.style.fontWeight = '700';
        b.style.cursor = 'pointer';
        box.appendChild(b);
      }
    }
    ui.body.appendChild(box);
    addChipSection(ui.body, '试试这些', SUGGESTIONS);
  }
  function resultEl(e, q, idx, terms) {
    var a = document.createElement('a');
    a.className = 'xc-result';
    a.href = hrefFor(e, q);
    a.setAttribute('data-xc-result', String(idx));
    a.setAttribute('role', 'option');
    a.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    var icon = document.createElement('span');
    icon.className = 'xc-result-icon';
    icon.textContent = e.icon || (e.t === 'experiment' ? '🧪' : '📘');
    a.appendChild(icon);
    var main = document.createElement('span');
    main.className = 'xc-result-main';
    var top = document.createElement('span');
    top.className = 'xc-result-top';
    var title = document.createElement('strong');
    title.className = 'xc-result-title';
    title.innerHTML = highlightHtml(e.title || '', terms);
    top.appendChild(title);
    var kind = document.createElement('span');
    kind.className = 'xc-result-kind' + (e.t === 'experiment' ? ' exp' : '');
    kind.textContent = e.t === 'experiment' ? '实验' : '知识点';
    top.appendChild(kind);
    main.appendChild(top);
    var meta = document.createElement('span');
    meta.className = 'xc-result-meta';
    meta.innerHTML = [e.subjectName, e.volumeLabel || e.volumeShort, e.chapterLabel, e.chapterTitle].filter(Boolean).map(function (part) { return highlightHtml(part, terms); }).join(' · ');
    main.appendChild(meta);
    var sn = makeSnippet(e, terms);
    var snippet = document.createElement('span');
    snippet.className = 'xc-result-snippet';
    snippet.innerHTML = highlightHtml((sn.prefix || '') + sn.text, terms);
    main.appendChild(snippet);
    a.appendChild(main);
    var arrow = document.createElement('span');
    arrow.className = 'xc-result-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    a.appendChild(arrow);
    return a;
  }
  function renderResults(q, results, total, terms) {
    ui.body.innerHTML = '';
    var summary = document.createElement('p');
    summary.className = 'xc-search-summary';
    summary.textContent = '共找到 ' + total + ' 条相关结果' + (total > LIMIT ? '，先显示前 ' + LIMIT + ' 条' : '') + '。';
    ui.body.appendChild(summary);
    var wrap = document.createElement('div');
    wrap.className = 'xc-search-results';
    wrap.setAttribute('role', 'listbox');
    wrap.setAttribute('aria-label', '搜索结果');
    var show = results.slice(0, LIMIT);
    for (var i = 0; i < show.length; i++) wrap.appendChild(resultEl(show[i], q, i, terms));
    ui.body.appendChild(wrap);
    if (total > LIMIT) {
      var more = document.createElement('p');
      more.className = 'xc-search-more';
      more.textContent = '还有 ' + (total - LIMIT) + ' 条未显示，输入更具体的关键词能更快找到想要的内容。';
      ui.body.appendChild(more);
    }
    setActive(0, true);
  }
  function flushPendingQuery() {
    if (!inputTimer) return false;
    clearTimeout(inputTimer);
    inputTimer = 0;
    state.query = ui.input.value;
    state.active = -1;
    render();
    return true;
  }
  function setActive(idx, noScroll) {
    if (!state.results.length) { state.active = -1; return; }
    if (idx < 0) idx = state.results.length - 1;
    if (idx >= state.results.length) idx = 0;
    state.active = idx;
    var nodes = ui.body.querySelectorAll('.xc-result');
    for (var i = 0; i < nodes.length; i++) {
      var on = i === idx;
      nodes[i].classList.toggle('active', on);
      nodes[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (!noScroll && nodes[idx] && nodes[idx].scrollIntoView) {
      try { nodes[idx].scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
  }
  function render() {
    if (!ui.overlay) return;
    ui.clearInput.hidden = !ui.input.value;
    updateFilters();
    if (state.loading) { ui.count.textContent = '正在加载…'; ui.body.innerHTML = loadingHtml(); return; }
    if (state.error) { ui.count.textContent = ''; renderError(); return; }
    prepareIndex();
    var q = state.query.trim();
    if (!q) { ui.count.textContent = ''; renderWelcome(); return; }
    var res = runSearch(q, state.filter);
    state.results = res.results.slice(0, LIMIT);
    state.total = res.total;
    state.active = res.total ? 0 : -1;
    ui.count.textContent = res.total ? ('找到 ' + res.total + ' 条') : '没有找到';
    if (!res.total) { renderEmpty(q); return; }
    renderResults(q, state.results, res.total, termsOf(q));
  }
  function retryLoad() {
    state.loading = true;
    state.error = '';
    render();
    var token = ++openToken;
    loadIndex().then(function () {
      if (token !== openToken || !state.open) return;
      prepareIndex();
      state.loading = false;
      render();
    }).catch(function () {
      if (token !== openToken || !state.open) return;
      state.loading = false;
      state.error = '搜索索引加载失败，请检查网络后重试。';
      render();
    });
  }
  function openSearch(initialQuery) {
    ensureUI();
    if (inputTimer) { clearTimeout(inputTimer); inputTimer = 0; }
    if (state.open) {
      if (typeof initialQuery === 'string' && initialQuery) {
        ui.input.value = initialQuery;
        state.query = initialQuery;
        ui.clearInput.hidden = false;
        state.active = -1;
        render();
      }
      try { ui.input.focus(); } catch (e) {}
      return;
    }
    lastFocus = document.activeElement;
    state.open = true;
    state.query = typeof initialQuery === 'string' ? initialQuery : '';
    state.filter = 'all';
    state.results = [];
    state.total = 0;
    state.active = -1;
    state.error = '';
    state.loading = !indexData;
    ui.input.value = state.query;
    ui.clearInput.hidden = !state.query;
    ui.count.textContent = '';
    ui.overlay.style.display = 'flex';
    document.body.classList.add('xc-search-lock');
    updateFilters();
    var token = ++openToken;
    if (state.loading) {
      ui.body.innerHTML = loadingHtml();
      loadIndex().then(function () {
        if (token !== openToken || !state.open) return;
        prepareIndex();
        state.loading = false;
        state.error = '';
        render();
      }).catch(function () {
        if (token !== openToken || !state.open) return;
        state.loading = false;
        state.error = '搜索索引加载失败，请检查网络后重试。';
        render();
      });
    } else {
      prepareIndex();
      render();
    }
    setTimeout(function () { try { ui.input.focus(); ui.input.select(); } catch (e) {} }, 40);
  }
  function closeSearch() {
    if (!state.open) return;
    if (inputTimer) { clearTimeout(inputTimer); inputTimer = 0; }
    state.open = false;
    openToken++;
    if (ui.overlay) ui.overlay.style.display = 'none';
    document.body.classList.remove('xc-search-lock');
    if (lastFocus && lastFocus.focus && document.documentElement.contains(lastFocus)) {
      try { lastFocus.focus(); } catch (e) {}
    }
    lastFocus = null;
  }

  function stripQFromHash() {
    var h = location.hash || '';
    var qi = h.indexOf('?');
    if (qi < 0) return;
    var base = h.slice(0, qi);
    try { history.replaceState(null, '', location.pathname + location.search + base); } catch (e) {}
  }
  function clearSearchHighlights() {
    var banners = document.querySelectorAll('.xc-search-banner');
    for (var i = 0; i < banners.length; i++) if (banners[i].parentNode) banners[i].parentNode.removeChild(banners[i]);
    var marks = document.querySelectorAll('mark.xc-search-hit');
    for (var j = 0; j < marks.length; j++) {
      var m = marks[j];
      if (m.parentNode) m.parentNode.replaceChild(document.createTextNode(m.textContent || ''), m);
    }
  }
  function skipElement(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = String(el.tagName || '').toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || tag === 'OPTION' || tag === 'BUTTON' || tag === 'CANVAS' || tag === 'SVG' || tag === 'MARK' || tag === 'CODE') return true;
    if (el.classList && (el.classList.contains('demo-stage') || el.classList.contains('lesson-hero-side') || el.classList.contains('xc-search-banner') || el.classList.contains('lesson-actions') || el.classList.contains('example-actions'))) return true;
    return false;
  }
  function collectTextNodes(node, out) {
    if (!node) return;
    if (node.nodeType === 3) { out.push(node); return; }
    if (node.nodeType !== 1 || skipElement(node)) return;
    var children = node.childNodes;
    for (var i = 0; i < children.length; i++) collectTextNodes(children[i], out);
  }
  function markTextNode(node, re, marks, limit) {
    var text = node.nodeValue;
    if (!text) return;
    re.lastIndex = 0;
    if (!re.test(text)) return;
    re.lastIndex = 0;
    var frag = document.createDocumentFragment();
    var last = 0;
    var m;
    while ((m = re.exec(text)) && marks.length < limit) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var mark = document.createElement('mark');
      mark.className = 'xc-search-hit';
      mark.textContent = m[0];
      frag.appendChild(mark);
      marks.push(mark);
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (last === 0) return;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    if (node.parentNode) node.parentNode.replaceChild(frag, node);
  }
  function highlightLesson(query) {
    clearSearchHighlights();
    var terms = termsOf(query);
    currentHighlightQuery = String(query == null ? '' : query).trim();
    if (!terms.length) return;
    var re = new RegExp('(' + sortedTerms(terms).map(escReg).join('|') + ')', 'gi');
    var roots = [];
    var selectors = ['.lesson-hero', '.content-card', '.demo-head', '.demo-hint', '.examples-card', '.lesson-extra-grid', '.lesson-summary'];
    for (var i = 0; i < selectors.length; i++) {
      var els = document.querySelectorAll(selectors[i]);
      for (var j = 0; j < els.length; j++) roots.push(els[j]);
    }
    var nodes = [];
    for (var k = 0; k < roots.length; k++) collectTextNodes(roots[k], nodes);
    var marks = [];
    var limit = 200;
    for (var n = 0; n < nodes.length && marks.length < limit; n++) markTextNode(nodes[n], re, marks, limit);
    var count = marks.length;
    var banner = document.createElement('div');
    banner.className = 'xc-search-banner';
    var textEl = document.createElement('div');
    textEl.className = 'xc-search-banner-text';
    textEl.appendChild(document.createTextNode('🔍 搜索“' + currentHighlightQuery + '”：'));
    if (count > 0) {
      textEl.appendChild(document.createTextNode('找到 '));
      var strong = document.createElement('strong');
      strong.textContent = count + ' 处';
      textEl.appendChild(strong);
      textEl.appendChild(document.createTextNode('相关文字，已高亮。'));
    } else {
      textEl.appendChild(document.createTextNode('本页正文没有可高亮的匹配文字，可以继续阅读或重新搜索。'));
    }
    banner.appendChild(textEl);
    var actions = document.createElement('div');
    actions.className = 'xc-search-banner-actions';
    var searchAgain = document.createElement('button');
    searchAgain.type = 'button';
    searchAgain.setAttribute('data-xc-banner-search', '');
    searchAgain.textContent = '改搜关键词';
    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.setAttribute('data-xc-banner-clear', '');
    clearBtn.textContent = '清除高亮';
    actions.appendChild(searchAgain);
    actions.appendChild(clearBtn);
    banner.appendChild(actions);
    var layout = document.querySelector('.lesson-layout');
    if (layout && layout.parentNode) layout.parentNode.insertBefore(banner, layout);
    else {
      var content = document.querySelector('.lesson-content');
      if (content && content.parentNode) content.parentNode.insertBefore(banner, content);
      else {
        var main = document.querySelector('.app-main');
        if (main) main.insertBefore(banner, main.firstChild);
      }
    }
    var target = document.querySelector('.lesson-content mark.xc-search-hit') || marks[0] || null;
    if (target) {
      setTimeout(function () {
        try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { try { target.scrollIntoView(); } catch (err) {} }
      }, 100);
    }
  }

  function addFab() {
    if (document.querySelector('.xc-search-fab')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'xc-search-fab';
    b.setAttribute('data-xc-search-open', '');
    b.setAttribute('aria-label', '搜索知识点');
    b.setAttribute('title', '搜索知识点');
    b.textContent = '🔍';
    document.body.appendChild(b);
  }
  function isEditableFocus() {
    var el = document.activeElement;
    if (!el) return false;
    var tag = String(el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
  }
  function trapFocus(e) {
    if (!ui.dialog) return;
    var focusable = ui.dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var list = [];
    for (var i = 0; i < focusable.length; i++) {
      if (focusable[i].offsetParent !== null || focusable[i] === document.activeElement) list.push(focusable[i]);
    }
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    var active = document.activeElement;
    if (e.shiftKey) {
      if (active === first || !ui.dialog.contains(active)) { e.preventDefault(); last.focus(); }
    } else if (active === last || !ui.dialog.contains(active)) {
      e.preventDefault(); first.focus();
    }
  }
  function bindGlobal() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var openBtn = t.closest('[data-xc-search-open]');
      if (openBtn) { e.preventDefault(); openSearch(); return; }
      var clearBtn = t.closest('[data-xc-banner-clear]');
      if (clearBtn) { e.preventDefault(); clearSearchHighlights(); stripQFromHash(); return; }
      var searchAgain = t.closest('[data-xc-banner-search]');
      if (searchAgain) { e.preventDefault(); openSearch(currentHighlightQuery || ''); return; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.open) { e.preventDefault(); e.stopPropagation(); closeSearch(); return; }
      var mod = e.ctrlKey || e.metaKey;
      if (mod && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (state.open) closeSearch(); else openSearch();
        return;
      }
      if (e.key === '/' && !state.open && !isEditableFocus()) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (state.open && e.key === 'Tab') trapFocus(e);
    }, true);
    window.addEventListener('hashchange', function () { if (state.open) closeSearch(); });
  }
  function warmIndex() {
    if (indexData) return;
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')) return;
    loadIndex().catch(function () {});
  }

  window.XC_SEARCH = {
    __loaded: true,
    open: openSearch,
    close: closeSearch,
    highlightLesson: highlightLesson,
    clearHighlights: clearSearchHighlights
  };
  if (document.body) addFab(); else document.addEventListener('DOMContentLoaded', addFab);
  bindGlobal();
  if (document.readyState === 'complete') setTimeout(warmIndex, 1600);
  else window.addEventListener('load', function () { setTimeout(warmIndex, 1600); });
})();
