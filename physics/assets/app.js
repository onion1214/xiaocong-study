/* 小从同学的物理闯关 · 知识点讲解版应用逻辑 */
(function () {
  if (window.__XIAOCONG_UNSUPPORTED__) { return; }
  const DATA = window.APP_DATA;
  const META = DATA.meta || {};
  const EX = window.PHYSICS_EXPERIMENTS || {};
  const DEMOS = window.PHYSICS_DEMOS || {};
  const STORAGE_KEY = META.storageKey || 'xiaocong_physics_v1';
  const DAY = 86400000;
  const CHAPTER_MAP = {};
  const LESSON_MAP = {};
  DATA.chapters.forEach((c) => {
    CHAPTER_MAP[c.id] = c;
    (c.lessons || []).forEach((l, i) => { l.chapterId = c.id; l.index = i; LESSON_MAP[l.id] = l; });
  });
  const VOLUME_LIST = Array.isArray(DATA.volumes) && DATA.volumes.length ? DATA.volumes.slice() : [{ id: 'v1', label: META.grade || '全部', short: META.grade || '全部', desc: '' }];
  const VOLUME_MAP = {};
  VOLUME_LIST.forEach((v) => { VOLUME_MAP[v.id] = v; });
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const appEl = () => document.getElementById('app');
  const modalRoot = () => document.getElementById('modal-root');
  const toastRoot = () => document.getElementById('toast-root');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (v, n = 1) => Number(v).toFixed(n);
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function volumeOfChapter(c) {
    if (c && c.volumeId && VOLUME_MAP[c.volumeId]) return VOLUME_MAP[c.volumeId];
    return VOLUME_LIST[0] || null;
  }
  function chapterNumLabel(c) {
    return (c.unitShort ? c.unitShort + ' · ' : '') + '第' + c.number + '章';
  }
  function chapterKicker(c, opts) {
    opts = opts || {};
    const parts = [];
    const v = volumeOfChapter(c);
    if (opts.volume !== false && v && v.label) parts.push(v.label);
    if (c.unitShort) parts.push(c.unitShort);
    parts.push('第' + c.number + '章');
    return parts.join(' · ');
  }
  function chapterDataLabel(c) {
    const v = volumeOfChapter(c);
    return (v && v.short ? v.short + ' · ' : '') + chapterNumLabel(c) + ' ' + c.title;
  }
  function relatedLessonId(chapterId) {
    const c = CHAPTER_MAP[chapterId];
    if (!c) return null;
    if (c.relatedLesson) return c.relatedLesson;
    if (c.lessons && c.lessons.length) return c.lessons[0].id;
    const map = { ch1: 'ch1-l4', ch2: 'ch2-l2', ch3: 'ch3-l2', ch4: 'ch4-l2', ch5: 'ch5-l3', ch6: 'ch6-l3' };
    return map[chapterId] || null;
  }

  /* ---------------- 日期与状态 ---------------- */
  function dateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }
  function defaultState() {
    const chapters = {};
    DATA.chapters.forEach((c) => { chapters[c.id] = { experimentDone: false, lessons: {} }; });
    return {
      version: 2,
      name: DATA.meta.studentName,
      createdAt: Date.now(),
      activeDates: [],
      chapters,
      lastLessonId: null
    };
  }
  function mergeState(saved) {
    const base = defaultState();
    if (!saved || (saved.version !== 1 && saved.version !== 2)) return base;
    const out = Object.assign({}, base, {
      activeDates: Array.isArray(saved.activeDates) ? saved.activeDates.slice(-120) : [],
      createdAt: saved.createdAt || base.createdAt,
      lastLessonId: saved.lastLessonId || null
    });
    out.chapters = {};
    DATA.chapters.forEach((c) => {
      const sc = saved.chapters && saved.chapters[c.id] ? saved.chapters[c.id] : {};
      const lessons = {};
      if (sc.lessons && typeof sc.lessons === 'object') {
        Object.keys(sc.lessons).forEach((id) => {
          if (sc.lessons[id] && sc.lessons[id].done) lessons[id] = { done: true, doneAt: sc.lessons[id].doneAt || Date.now() };
        });
      }
      out.chapters[c.id] = { experimentDone: !!sc.experimentDone, lessons };
    });
    return out;
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return mergeState(JSON.parse(raw));
    } catch (e) { return defaultState(); }
  }
  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { showToast('浏览器存储不可用，进度可能无法保存'); }
  }
  function recordActivity() {
    const key = dateKey(new Date());
    if (!state.activeDates.includes(key)) {
      state.activeDates.push(key);
      state.activeDates.sort();
      state.activeDates = state.activeDates.slice(-120);
      saveState();
    }
  }
  function computeStreak() {
    const set = new Set(state.activeDates);
    const d = new Date();
    let key = dateKey(d);
    if (!set.has(key)) {
      d.setDate(d.getDate() - 1);
      key = dateKey(d);
      if (!set.has(key)) return 0;
    }
    let count = 0;
    while (set.has(key)) {
      count += 1;
      d.setDate(d.getDate() - 1);
      key = dateKey(d);
    }
    return count;
  }

  /* ---------------- 学习进度 ---------------- */
  function isLessonDone(chapterId, lessonId) {
    const ch = state.chapters[chapterId];
    return !!(ch && ch.lessons && ch.lessons[lessonId] && ch.lessons[lessonId].done);
  }
  function getLesson(chapterId, lessonId) {
    const c = CHAPTER_MAP[chapterId];
    if (!c) return null;
    return (c.lessons || []).find((l) => l.id === lessonId) || null;
  }
  function chapterStats(id) {
    const c = CHAPTER_MAP[id];
    const ch = state.chapters[id] || { experimentDone: false, lessons: {} };
    const lessons = (c && c.lessons) || [];
    const total = lessons.length;
    const done = lessons.filter((l) => ch.lessons && ch.lessons[l.id] && ch.lessons[l.id].done).length;
    const experimentDone = !!ch.experimentDone;
    const progress = total ? Math.round(((done + (experimentDone ? 1 : 0)) / (total + 1)) * 100) : (experimentDone ? 100 : 0);
    return { total, done, experimentDone, progress };
  }
  function totalLessons() {
    return DATA.chapters.reduce((acc, c) => acc + ((c.lessons || []).length), 0);
  }
  function doneLessons() {
    return DATA.chapters.reduce((acc, c) => acc + chapterStats(c.id).done, 0);
  }
  function experimentCount() {
    return DATA.chapters.filter((c) => state.chapters[c.id] && state.chapters[c.id].experimentDone).length;
  }
  function overallProgress() {
    const total = totalLessons() + DATA.chapters.length;
    if (!total) return 0;
    return Math.round(((doneLessons() + experimentCount()) / total) * 100);
  }
  function nextLessonInChapter(c, lesson) {
    const list = c.lessons || [];
    const idx = list.findIndex((l) => l.id === lesson.id);
    return idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
  }
  function nextItem() {
    const last = state.lastLessonId ? LESSON_MAP[state.lastLessonId] : null;
    if (last) {
      if (!isLessonDone(last.chapterId, last.id)) return { type: 'lesson', chapter: CHAPTER_MAP[last.chapterId], lesson: last };
      const c = CHAPTER_MAP[last.chapterId];
      const next = nextLessonInChapter(c, last);
      if (next && !isLessonDone(c.id, next.id)) return { type: 'lesson', chapter: c, lesson: next };
      if (c && !state.chapters[c.id].experimentDone) return { type: 'experiment', chapter: c };
    }
    for (const c of DATA.chapters) {
      const l = (c.lessons || []).find((x) => !isLessonDone(c.id, x.id));
      if (l) return { type: 'lesson', chapter: c, lesson: l };
    }
    for (const c of DATA.chapters) {
      if (!state.chapters[c.id].experimentDone) return { type: 'experiment', chapter: c };
    }
    return null;
  }
  function suggestedChapter() {
    const n = nextItem();
    return n ? n.chapter.id : (DATA.chapters[0] && DATA.chapters[0].id) || 'ch1';
  }
  function markLessonDone(chapterId, lessonId) {
    const ch = state.chapters[chapterId];
    if (!ch || isLessonDone(chapterId, lessonId)) return;
    ch.lessons[lessonId] = { done: true, doneAt: Date.now() };
    recordActivity();
    saveState();
    updateLessonDoneUI(chapterId, lessonId);
    const c = CHAPTER_MAP[chapterId];
    const s = chapterStats(chapterId);
    showToast('已学完本节！');
    if (c && s.total > 0 && s.progress >= 100) setTimeout(() => showToast('🎉 ' + chapterNumLabel(c) + '全部学完啦！'), 700);
  }
  function updateLessonDoneUI(chapterId, lessonId) {
    const btn = document.querySelector("[data-action='complete-lesson']");
    if (btn) { btn.disabled = true; btn.textContent = '✓ 已学完本节'; btn.classList.add('is-done'); }
    const status = document.querySelector('[data-lesson-status]');
    if (status) { status.textContent = '✓ 已学完'; status.classList.add('done'); }
    const side = document.querySelector("[data-sidebar-lesson='" + lessonId + "']");
    if (side) { const check = side.querySelector('.side-check'); if (check) check.textContent = '✓'; }
    const cs = chapterStats(chapterId);
    $$('[data-lesson-chapter-progress]').forEach((el) => { el.style.width = cs.progress + '%'; });
    $$('[data-lesson-chapter-note]').forEach((el) => { el.textContent = cs.done + '/' + cs.total + ' 知识点 · 实验' + (cs.experimentDone ? '已完成' : '待做'); });
  }

  /* ---------------- 徽章 ---------------- */
  const BADGES = [
    { id: 'start', name: '学习启程', icon: '🚀', desc: '学完第 1 个知识点', test: () => doneLessons() >= 1 },
    { id: 'five', name: '渐入佳境', icon: '🌱', desc: '学完 5 个知识点', test: () => doneLessons() >= 5 },
    { id: 'half', name: '半程风景', icon: '⛰️', desc: '学完 ' + Math.ceil(totalLessons() / 2) + ' 个知识点', test: () => doneLessons() >= Math.ceil(totalLessons() / 2) },
    { id: 'allLessons', name: '全册学完', icon: '🌟', desc: '学完全部知识点', test: () => doneLessons() >= totalLessons() && totalLessons() > 0 },
    { id: 'exp1', name: '实验新手', icon: '🧪', desc: '完成 1 个互动实验', test: () => experimentCount() >= 1 },
    { id: 'exp3', name: '实验达人', icon: '🔬', desc: '完成 3 个互动实验', test: () => experimentCount() >= 3 },
    { id: 'expAll', name: '实验大师', icon: '🏆', desc: '完成全部 ' + DATA.chapters.length + ' 个互动实验', test: () => experimentCount() === DATA.chapters.length },
    { id: 'streak3', name: '连续学习', icon: '🔥', desc: '连续学习 3 天', test: () => computeStreak() >= 3 },
    { id: 'chapterDone', name: '一章通关', icon: '🎯', desc: '完整学完任意一章（知识点 + 实验）', test: () => DATA.chapters.some((c) => chapterStats(c.id).progress >= 100) },
    { id: 'allDone', name: (META.subjectName || '学科') + '小达人', icon: '🏅', desc: DATA.chapters.length + ' 章全部学完（知识点 + 实验）', test: () => DATA.chapters.every((c) => chapterStats(c.id).progress >= 100) }
  ];
  function badgeCount() { return BADGES.filter((b) => b.test()).length; }

  /* ---------------- 路由与通用渲染 ---------------- */
  let route = { view: 'home' };
  let volumeFilter = 'all';
  let experimentCleanup = null;
  let demoCleanup = null;
  let pendingConfirm = null;

  function parseRoute() {
    let raw = (location.hash || '#/home').replace(/^#\/?/, '');
    let q = '';
    const qi = raw.indexOf('?');
    if (qi >= 0) {
      const qs = raw.slice(qi + 1);
      raw = raw.slice(0, qi);
      const pairs = qs.split('&');
      for (let i = 0; i < pairs.length; i++) {
        const eq = pairs[i].indexOf('=');
        const key = eq >= 0 ? pairs[i].slice(0, eq) : pairs[i];
        if (key === 'q') {
          const val = eq >= 0 ? pairs[i].slice(eq + 1) : '';
          try { q = decodeURIComponent(val.replace(/\+/g, ' ')); } catch (err) { q = ''; }
          break;
        }
      }
    }
    const parts = raw.split('/').filter(Boolean);
    if (!parts.length || parts[0] === 'home') return { view: 'home' };
    if (parts[0] === 'chapter' && parts[1] && CHAPTER_MAP[parts[1]]) {
      if (parts[2] === 'lesson' && parts[3]) return { view: 'lesson', chapterId: parts[1], lessonId: parts[3], q };
      if (parts[2] === 'experiment') return { view: 'chapter', chapterId: parts[1], tab: 'experiment' };
      return { view: 'chapter', chapterId: parts[1], tab: 'lessons' };
    }
    if (parts[0] === 'data') return { view: 'data' };
    return { view: 'home' };
  }
  function navigate(path) { location.hash = '#/' + path; }
  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return '夜深了';
    if (h < 12) return '早上好';
    if (h < 18) return '下午好';
    return '晚上好';
  }
  function showToast(msg) {
    const root = toastRoot();
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, 2600);
  }
  function cleanupExperiment() {
    if (experimentCleanup) { try { experimentCleanup(); } catch (e) {} experimentCleanup = null; }
  }
  function cleanupDemo() {
    if (demoCleanup) { try { demoCleanup(); } catch (e) {} demoCleanup = null; }
  }
  function renderNav() {
    const view = route.view;
    const activeHome = view === 'home' || view === 'chapter' || view === 'lesson';
    const link = (href, label, active) => "<a class='nav-link " + (active ? 'active' : '') + "' href='" + href + "'>" + label + '</a>';
    return "<header class='site-header'><div class='header-inner'><a class='brand' href='#/home'><span class='brand-mark'>⚡</span><span class='brand-text'>小从同学<small>" + (META.brandSub || ((META.subjectName || '学科') + '闯关 · 知识点讲解')) + "</small></span></a><nav class='nav'>" +
      link('#/home', '🏠 首页', activeHome) +
      "<button type='button' class='nav-link xc-nav-search' data-xc-search-open aria-label='搜索知识点'>🔍 <span class='xc-nav-search-text'>搜索</span></button>" +
      "<button class='nav-link' data-action='open-full-mindmap'>🧠 思维导图</button>" +
      link('#/data', '⚙️ 数据', view === 'data') +
      link('../index.html', '🏫 总站', false) +
      '</nav></div></header>';
  }
  function renderFooter() {
    return "<footer class='site-footer'><span>离线可用 · 进度只保存在这台设备</span><span>知识点讲解 · 动画演示 · 互动实验</span></footer>";
  }
  function render() {
    if (META.pageTitle) document.title = META.pageTitle;
    cleanupExperiment();
    cleanupDemo();
    route = parseRoute();
    let content = '';
    if (route.view === 'home') content = renderHome();
    else if (route.view === 'chapter') content = renderChapter();
    else if (route.view === 'lesson') content = renderLesson();
    else if (route.view === 'data') content = renderData();
    else content = renderHome();
    appEl().innerHTML = renderNav() + "<main class='app-main'>" + content + '</main>' + renderFooter();
    afterRender();
  }
  function afterRender() {
    if (route.view === 'chapter' && route.tab === 'experiment') initExperiment(route.chapterId);
    if (route.view === 'lesson') {
      const lesson = getLesson(route.chapterId, route.lessonId);
      if (lesson) {
        recordActivity();
        if (state.lastLessonId !== lesson.id) { state.lastLessonId = lesson.id; saveState(); }
        initLessonDemo(lesson);
        if (route.q && window.XC_SEARCH && window.XC_SEARCH.highlightLesson) {
          try { window.XC_SEARCH.highlightLesson(route.q); } catch (e) {}
        }
      }
    }
    if (route.view === 'data') {
      const input = document.getElementById('import-file');
      if (input) input.addEventListener('change', handleImportFile);
    }
  }

  /* ---------------- 首页 ---------------- */
  function renderChapterCard(c, suggested) {
    const s = chapterStats(c.id);
    const recommended = c.id === suggested && s.progress < 100;
    let pill = '';
    if (s.progress >= 100) pill = "<span class='pill pill-green'>已学完</span>";
    else if (recommended) pill = "<span class='pill pill-blue'>推荐</span>";
    const expPill = s.experimentDone ? "<span class='pill pill-amber'>实验完成</span>" : '';
    const foot = s.progress >= 100 ? '可以看导图复习' : s.done > 0 ? '继续学习' : '开始学习';
    return "<a class='chapter-card " + (recommended ? 'recommended' : '') + "' href='#/chapter/" + c.id + "' style='--accent:" + c.color + "'>" +
      "<div class='chapter-top'><div class='chapter-icon'>" + c.icon + "</div><div class='chapter-badges'>" + pill + expPill + '</div></div>' +
      "<div class='chapter-num'>" + chapterNumLabel(c) + '</div>' +
      "<div class='chapter-title'>" + c.title + '</div>' +
      "<div class='chapter-sub'>" + c.subtitle + '</div>' +
      "<div class='mastery-row'><span>学习进度</span><strong>" + s.progress + '%</strong></div>' +
      "<div class='progress'><span style='width:" + s.progress + "%'></span></div>" +
      "<div class='chapter-meta'><span class='tag'>" + s.done + '/' + s.total + " 知识点</span><span class='tag'>" + (s.experimentDone ? '实验 ✓' : '实验待做') + '</span></div>' +
      "<div class='chapter-foot'><span class='small muted'>" + foot + "</span><span class='chapter-enter'>进入本章 →</span></div>" +
    '</a>';
  }
  function renderHome() {
    const overall = overallProgress();
    const streak = computeStreak();
    const expDone = experimentCount();
    const done = doneLessons();
    const total = totalLessons();
    const next = nextItem();
    const suggested = suggestedChapter();
    const sc = CHAPTER_MAP[suggested];
    const primary = !next
      ? "<button class='btn btn-primary btn-lg' data-action='open-full-mindmap'>🎉 全部学完，打开分册导图</button>"
      : next.type === 'lesson'
        ? "<a class='btn btn-primary btn-lg' href='#/chapter/" + next.chapter.id + "/lesson/" + next.lesson.id + "'>" + (state.lastLessonId ? '继续学习' : '开始学习') + "：" + chapterNumLabel(next.chapter) + " · " + next.lesson.title + '</a>'
        : "<a class='btn btn-primary btn-lg' href='#/chapter/" + next.chapter.id + "/experiment'>🧪 去做实验：" + next.chapter.experiment.title + '</a>';
    const secondary = !next
      ? "<a class='btn btn-ghost' href='#/chapter/" + (DATA.chapters[0] ? DATA.chapters[0].id : 'ch1') + "'>从第一章复习</a>"
      : next.type === 'lesson'
        ? "<a class='btn btn-ghost' href='#/chapter/" + next.chapter.id + "'>看" + chapterNumLabel(next.chapter) + "目录</a>"
        : "<a class='btn btn-ghost' href='#/chapter/" + next.chapter.id + "'>回本章知识点</a>";
    let suggestion = '';
    if (!next) {
      suggestion = "<div class='suggestion'><div class='suggestion-left'><div class='suggestion-icon'>🎉</div><div><h3>全部知识点和实验都学完啦</h3><p>可以打开分册思维导图，把 " + VOLUME_LIST.length + " 册 " + DATA.chapters.length + " 章串起来；也可以挑一节自己最不熟的再复习。</p></div></div><div class='suggestion-actions'><button class='btn btn-primary btn-sm' data-action='open-full-mindmap'>打开分册导图</button></div></div>";
    } else if (next.type === 'lesson') {
      suggestion = "<div class='suggestion'><div class='suggestion-left'><div class='suggestion-icon'>🧭</div><div><h3>今天从这一节开始</h3><p>" + chapterNumLabel(next.chapter) + " · 第" + (next.lesson.index + 1) + "节《" + next.lesson.title + "》，约 " + (next.lesson.minutes || 7) + " 分钟。先看讲解，再玩动画，最后跟着例子拆解。</p></div></div><div class='suggestion-actions'><a class='btn btn-primary btn-sm' href='#/chapter/" + next.chapter.id + "/lesson/" + next.lesson.id + "'>去看讲解</a><button class='btn btn-soft btn-sm' data-action='open-mindmap' data-chapter='" + next.chapter.id + "'>看本章导图</button></div></div>";
    } else {
      suggestion = "<div class='suggestion'><div class='suggestion-left'><div class='suggestion-icon'>🧪</div><div><h3>这一章的实验还没做</h3><p>" + chapterNumLabel(next.chapter) + "《" + next.chapter.title + "》的互动实验正在等你，动手调一调，比只看更容易懂。</p></div></div><div class='suggestion-actions'><a class='btn btn-primary btn-sm' href='#/chapter/" + next.chapter.id + "/experiment'>去实验台</a><a class='btn btn-soft btn-sm' href='#/chapter/" + next.chapter.id + "'>回本章知识点</a></div></div>";
    }
    const activeMapVolume = volumeFilter !== 'all' ? volumeFilter : '';
    const volumeTabs = "<div class='volume-tabs'><button class='btn btn-sm " + (volumeFilter === 'all' ? 'btn-primary' : 'btn-soft') + "' data-action='filter-volume' data-volume='all'>全部" + VOLUME_LIST.length + "册</button>" +
      VOLUME_LIST.map((v) => "<button class='btn btn-sm " + (volumeFilter === v.id ? 'btn-primary' : 'btn-soft') + "' data-action='filter-volume' data-volume='" + v.id + "'>" + v.short + '</button>').join('') + '</div>';
    const visibleVolumes = VOLUME_LIST.filter((v) => volumeFilter === 'all' || v.id === volumeFilter);
    const volumeBlocks = visibleVolumes.map((v) => {
      const chs = DATA.chapters.filter((c) => c.volumeId === v.id);
      if (!chs.length) return '';
      const lessonCount = chs.reduce((acc, c) => acc + ((c.lessons || []).length), 0);
      return "<section class='volume-block' id='volume-" + v.id + "'><div class='volume-head'><div><div class='eyebrow'>第 " + (VOLUME_LIST.indexOf(v) + 1) + " 册 · " + chs.length + " 章 · " + lessonCount + " 节</div><h2 class='volume-title'>" + v.label + "</h2><p class='volume-desc'>" + v.desc + "</p></div><button class='btn btn-soft btn-sm' data-action='open-full-mindmap' data-volume='" + v.id + "'>🧠 本册导图</button></div><div class='chapter-grid'>" + chs.map((c) => renderChapterCard(c, suggested)).join('') + '</div></section>';
    }).join('');
    const badges = BADGES.map((b) => {
      const ok = b.test();
      return "<div class='badge " + (ok ? '' : 'locked') + "'><div class='badge-icon'>" + b.icon + "</div><div><div class='badge-name'>" + b.name + "</div><div class='badge-desc'>" + b.desc + '</div></div></div>';
    }).join('');
    const howto = "<div class='howto-grid'>" +
      "<div class='howto-card'><span class='howto-num'>1</span><div><h3>看讲解</h3><p>先弄懂“为什么”，再看要点和结论。</p></div></div>" +
      "<div class='howto-card'><span class='howto-num'>2</span><div><h3>玩动画</h3><p>拖动滑块、点击按钮，看现象怎么变。</p></div></div>" +
      "<div class='howto-card'><span class='howto-num'>3</span><div><h3>看例子</h3><p>跟着“下一步”拆解生活例子，再自己说一遍。</p></div></div>" +
    '</div>';
    return "<section class='hero'>" +
      '<div>' +
        "<div class='eyebrow'>" + (META.grade || '') + ' · ' + (META.editionShort || META.edition || '') + ' · 知识点讲解</div>' +
        "<h1>" + greeting() + '，小从同学 👋</h1>' +
        '<p>先别急着赶进度，把每个知识点看懂更重要。每节都有动画演示、生活例子和可以动手的小实验；看不懂的地方，就多拖一拖、多试几次。</p>' +
        "<div class='hero-actions'>" + primary + secondary + '</div>' +
        "<button type='button' class='xc-hero-search' data-xc-search-open aria-label='搜索知识点'><span class='xc-hero-search-icon' aria-hidden='true'>🔍</span><span class='xc-hero-search-text'>搜索知识点：浮力、光合作用、欧姆定律…</span><kbd>Ctrl / ⌘ K</kbd></button>" +
        "<div class='hero-stats'>" +
          "<div class='hero-stat'><strong>" + done + '/' + total + '</strong><span>已学知识点</span></div>' +
          "<div class='hero-stat'><strong>" + expDone + '/' + DATA.chapters.length + '</strong><span>互动实验</span></div>' +
          "<div class='hero-stat'><strong>" + streak + '</strong><span>连续学习天数</span></div>' +
          "<div class='hero-stat'><strong>" + badgeCount() + '/' + BADGES.length + '</strong><span>徽章</span></div>' +
        '</div>' +
      '</div>' +
      "<div class='hero-ring-wrap'><div class='progress-ring' style='--p:" + overall + "'><div class='progress-ring-inner'><strong>" + overall + "%</strong><span>总学习进度</span></div></div><div class='ring-caption'>看讲解、玩动画、做实验，<br>进度会一点点涨起来。</div></div>" +
    '</section>' +
    suggestion + howto +
    "<div class='section-head'><div><h2 class='section-title'>学习地图</h2><p class='section-sub'>" + VOLUME_LIST.length + " 册 · " + DATA.chapters.length + " 章 · " + total + " 个知识点 · " + DATA.chapters.length + " 个互动实验 · 每节都有动画演示</p></div><button class='text-link' data-action='open-full-mindmap' data-volume='" + activeMapVolume + "'>分册思维导图 →</button></div>" +
    volumeTabs + volumeBlocks +
    "<div class='feature-grid'>" +
      "<div class='feature-card feature-amber'><div class='feature-icon'>🧪</div><div class='feature-body'><div class='eyebrow'>互动实验</div><h3>动手做，比只看更明白</h3><p>" + DATA.chapters.length + " 个实验都能调参数、拖滑块、看现象；完成实验会记录进度。</p><div class='feature-meta'>已完成 " + expDone + '/' + DATA.chapters.length + "</div></div><a class='btn btn-amber btn-sm' href='#/chapter/" + suggested + "/experiment'>去实验台</a></div>" +
      "<div class='feature-card feature-blue'><div class='feature-icon'>🧠</div><div class='feature-body'><div class='eyebrow'>思维导图</div><h3>" + (DATA.chapters.length + VOLUME_LIST.length) + " 张导图，把每一册都串起来</h3><p>" + DATA.chapters.length + " 张章节导图 + " + VOLUME_LIST.length + " 张分册导图；点击章节展开知识点，再点知识点展开内容。</p></div><button class='btn btn-soft btn-sm' data-action='open-full-mindmap'>打开分册导图</button></div>" +
    '</div>' +
    "<div class='section-head'><div><h2 class='section-title'>徽章墙</h2><p class='section-sub'>不用和别人比，只和昨天的自己比。</p></div></div>" +
    "<div class='badge-grid'>" + badges + '</div>';
  }

  /* ---------------- 章节页 ---------------- */
  function renderChapter() {
    const c = CHAPTER_MAP[route.chapterId];
    if (!c) return renderNotFound('这一章没有找到');
    const s = chapterStats(c.id);
    const tab = route.tab === 'experiment' ? 'experiment' : 'lessons';
    const lessons = c.lessons || [];
    const firstIncomplete = lessons.find((l) => !isLessonDone(c.id, l.id)) || lessons[0];
    const startHref = firstIncomplete ? '#/chapter/' + c.id + '/lesson/' + firstIncomplete.id : '#/chapter/' + c.id + '/experiment';
    const startLabel = s.done === 0 ? '开始学习' : s.progress >= 100 ? '复习本章' : '继续学习';
    const goals = (c.goals || []).map((g) => '<li>' + g + '</li>').join('');
    const hero = "<div class='chapter-hero' style='--accent:" + c.color + "'>" +
      "<div class='chapter-hero-left'><div class='icon-big'>" + c.icon + "</div><div><div class='eyebrow'>" + chapterKicker(c, { volume: true }) + " · " + lessons.length + " 节</div><h1>" + c.title + "</h1><p>" + c.subtitle + '</p>' +
      (c.bigIdea ? "<p class='chapter-bigidea'>" + c.bigIdea + '</p>' : '') +
      (goals ? "<ul class='goal-list'>" + goals + '</ul>' : '') +
      '</div></div>' +
      "<div class='chapter-hero-right'><div class='mastery-row' style='width:100%;margin-bottom:2px'><span>本章学习进度</span><strong id='chapter-progress'>" + s.progress + "%</strong></div><div class='progress' style='width:100%'><span id='chapter-progress-bar' style='width:" + s.progress + "%'></span></div>" +
      "<div class='chapter-hero-actions'><a class='btn btn-primary btn-sm' href='" + startHref + "'>" + startLabel + "</a><button class='btn btn-soft btn-sm' data-action='open-mindmap' data-chapter='" + c.id + "'>🧠 本章思维导图</button><a class='btn btn-soft btn-sm' href='#/chapter/" + c.id + "/experiment'>🧪 互动实验</a></div></div>" +
    '</div>';
    const tabs = "<div class='tabs'><a class='tab " + (tab === 'lessons' ? 'active' : '') + "' href='#/chapter/" + c.id + "'>📖 知识点讲解 <span class='tab-count'>" + s.done + '/' + s.total + "</span></a><a class='tab " + (tab === 'experiment' ? 'active' : '') + "' href='#/chapter/" + c.id + "/experiment'>🧪 互动实验 <span class='tab-count'>" + (s.experimentDone ? '✓' : '○') + '</span></a></div>';
    const body = tab === 'experiment' ? renderExperimentShell(c, s) : renderLessonList(c, s);
    return "<div class='page-head'><a class='back-link' href='#/home'>← 返回学习地图</a></div>" + hero + tabs + body;
  }
  function renderLessonList(c, s) {
    const lessons = c.lessons || [];
    if (!lessons.length) return "<div class='empty-state'><div class='emoji'>📚</div><h3>这一章的内容正在准备中</h3><p>可以先回学习地图看看其他章节。</p><a class='btn btn-primary' href='#/home'>回学习地图</a></div>";
    const cards = lessons.map((l, i) => {
      const done = isLessonDone(c.id, l.id);
      const tags = (l.tags || []).map((t) => "<span class='tag'>" + t + '</span>').join('');
      return "<a class='lesson-card " + (done ? 'done' : '') + "' href='#/chapter/" + c.id + "/lesson/" + l.id + "' style='--accent:" + c.color + "'>" +
        "<div class='lesson-card-top'><span class='lesson-num'>" + (i + 1) + "</span><span class='lesson-icon'>" + (l.icon || '📘') + "</span><span class='lesson-status-pill " + (done ? 'done' : '') + "'>" + (done ? '✓ 已学完' : '○ 未学') + '</span></div>' +
        '<h3>' + l.title + '</h3>' +
        "<p class='lesson-card-intro'>" + (l.intro || '') + '</p>' +
        "<div class='lesson-card-meta'>" + tags + "<span class='tag tag-blue'>约 " + (l.minutes || 7) + " 分钟</span></div>" +
        "<div class='lesson-card-foot'><span>🎬 动画演示</span><span class='lesson-enter'>去学习 →</span></div>" +
      '</a>';
    }).join('');
    const experimentCard = "<a class='experiment-promo' href='#/chapter/" + c.id + "/experiment' style='--accent:" + c.color + "'><div class='experiment-promo-icon'>🧪</div><div><div class='eyebrow'>动手实验</div><h3>" + c.experiment.title + '</h3><p>' + c.experiment.desc + "</p></div><div class='experiment-promo-action'>" + (s.experimentDone ? '实验已完成 ✓' : '去实验台 →') + '</div></a>';
    return "<div class='lesson-list-wrap'><div class='list-note'>建议按顺序学：每节先看讲解，再玩动画，最后跟着例子拆解。看不懂就回到动画多试几次。</div><div class='lesson-grid'>" + cards + '</div>' + experimentCard + '</div>';
  }
  function experimentActionHTML(c, s) {
    if (s.experimentDone) return "<a class='btn btn-primary' href='#/chapter/" + c.id + "'>继续学本章 →</a>";
    return "<button class='btn btn-amber' data-action='complete-experiment' data-chapter='" + c.id + "'>标记实验完成</button>";
  }
  function renderExperimentShell(c, s) {
    const related = relatedLessonId(c.id);
    return "<section class='experiment-shell'>" +
      "<div class='exp-head'><div><div class='eyebrow'>" + (c.experiment.tag || '互动实验') + "</div><h2>" + c.experiment.title + "</h2><p>" + c.experiment.desc + "</p></div><div class='exp-head-actions'>" + (related ? "<a class='btn btn-soft btn-sm' href='#/chapter/" + c.id + "/lesson/" + related + "'>📖 先看相关知识点</a>" : '') + "<a class='btn btn-soft btn-sm' href='#/chapter/" + c.id + "'>← 回本章知识点</a></div></div>" +
      "<div class='exp-stage' id='experiment-stage'></div>" +
      "<div class='exp-footer'><span class='exp-status " + (s.experimentDone ? 'done' : '') + "' id='exp-status'>" + (s.experimentDone ? '✓ 实验已完成，可以重做' : '○ 实验还没完成，按任务提示动手试试') + "</span><span id='exp-footer-action'>" + experimentActionHTML(c, s) + '</span></div>' +
    '</section>';
  }
  function initExperiment(chapterId) {
    const c = CHAPTER_MAP[chapterId];
    const stage = document.getElementById('experiment-stage');
    if (!stage || !c) return;
    const mod = EX[c.experiment.id];
    if (!mod) { stage.innerHTML = "<p class='note'>实验模块暂时不可用。</p>"; return; }
    const ctx = {
      chapterId,
      completeExperiment: () => markExperimentDone(chapterId),
      isExperimentDone: () => state.chapters[chapterId].experimentDone,
      toast: showToast
    };
    try { experimentCleanup = mod.init(stage, ctx) || null; }
    catch (e) { console.error(e); stage.innerHTML = "<p class='note'>实验加载失败：" + e.message + '</p>'; }
  }
  function markExperimentDone(chapterId) {
    const ch = state.chapters[chapterId];
    if (!ch) return;
    ch.experimentDone = true;
    recordActivity();
    saveState();
    updateExperimentUI(chapterId);
  }
  function updateExperimentUI(chapterId) {
    const c = CHAPTER_MAP[chapterId];
    const s = chapterStats(chapterId);
    const status = document.getElementById('exp-status');
    if (status) {
      status.textContent = s.experimentDone ? '✓ 实验已完成，可以重做' : '○ 实验还没完成，按任务提示动手试试';
      status.classList.toggle('done', s.experimentDone);
    }
    const action = document.getElementById('exp-footer-action');
    if (action && c) action.innerHTML = experimentActionHTML(c, s);
  }

  /* ---------------- 知识点讲解页 ---------------- */
  function renderBlock(block) {
    if (!block) return '';
    const type = block.type || 'p';
    if (type === 'h') return "<h2 class='content-h'>" + (block.text || '') + '</h2>';
    if (type === 'p') return '<p>' + (block.html || block.text || '') + '</p>';
    if (type === 'list') return "<ul class='content-list'>" + (block.items || []).map((x) => '<li>' + x + '</li>').join('') + '</ul>';
    if (type === 'formula') return "<div class='formula-box'><div class='formula-expr'>" + (block.expr || '') + "</div>" + (block.note ? "<div class='formula-note'>" + block.note + '</div>' : '') + '</div>';
    if (type === 'compare') {
      const col = (side) => "<div class='compare-col'><h4>" + ((side && side.title) || '') + "</h4><ul>" + (((side && side.items) || []).map((x) => '<li>' + x + '</li>').join('')) + '</ul></div>';
      return "<div class='compare-grid'>" + col(block.left) + col(block.right) + '</div>';
    }
    if (type === 'tip') return "<div class='tip-box tip-" + (block.tone || 'info') + "'><div class='tip-title'>" + (block.title || '小提示') + "</div><div>" + (block.html || block.text || '') + '</div></div>';
    if (type === 'table') {
      const head = (block.head || []).map((x) => '<th>' + x + '</th>').join('');
      const rows = (block.rows || []).map((r) => '<tr>' + r.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('');
      return "<div class='table-wrap'><table class='content-table'><thead><tr>" + head + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    }
    if (type === 'steps') {
      const items = (block.items || []).map((it) => "<li><span class='step-label'>" + (it.label || '') + "</span><span class='step-text'>" + (it.text || '') + '</span></li>').join('');
      return "<div class='steps-box'>" + (block.title ? '<h3>' + block.title + '</h3>' : '') + "<ol class='step-list'>" + items + '</ol></div>';
    }
    return '<p>' + (block.html || block.text || '') + '</p>';
  }
  function renderExample(ex, i) {
    const steps = (ex.steps || []).map((st, j) => "<div class='ex-step hidden'><span class='ex-step-num'>" + (j + 1) + "</span><div><strong>" + (st.label || '') + "</strong><p>" + (st.text || '') + '</p></div></div>').join('');
    const title = String(ex.title || ('例子 ' + (i + 1))).replace(/^例子[：:]\s*/, '');
    const answer = String(ex.answer || '').replace(/^结论[：:]\s*/, '');
    return "<div class='example-card' data-example>" +
      "<div class='example-head'><span class='example-badge'>例子</span><h3>" + title + '</h3></div>' +
      (ex.scenario ? "<p class='example-scenario'>" + ex.scenario + '</p>' : '') +
      "<div class='example-steps'>" + steps + '</div>' +
      "<div class='ex-answer hidden'><div class='ex-answer-label'>结论</div><div>" + answer + '</div>' + (ex.tip ? "<div class='ex-tip'>💡 " + ex.tip + '</div>' : '') + '</div>' +
      "<div class='example-actions'><button class='btn btn-soft btn-sm' data-action='example-next'>开始拆解</button><span class='ex-progress'>第 0 / " + ((ex.steps || []).length) + ' 步</span></div>' +
    '</div>';
  }
  function renderLessonSidebar(c, current, cs) {
    const items = (c.lessons || []).map((l, i) => {
      const done = isLessonDone(c.id, l.id);
      return "<li><a class='side-lesson " + (l.id === current.id ? 'current' : '') + "' href='#/chapter/" + c.id + "/lesson/" + l.id + "' data-sidebar-lesson='" + l.id + "'><span class='side-num'>" + (i + 1) + "</span><span class='side-title'>" + l.title + "</span><span class='side-check'>" + (done ? '✓' : '') + '</span></a></li>';
    }).join('');
    return "<aside class='lesson-sidebar'><div class='sidebar-card'><div class='eyebrow'>本章目录</div><h3>" + chapterNumLabel(c) + ' ' + c.title + "</h3><ol class='side-lessons'>" + items + "</ol><div class='sidebar-progress'><div class='progress'><span data-lesson-chapter-progress style='width:" + cs.progress + "%'></span></div><span class='note' data-lesson-chapter-note>" + cs.done + '/' + cs.total + ' 知识点</span></div></div>' +
      "<div class='sidebar-card'><div class='eyebrow'>本章工具</div><div class='sidebar-actions'><button class='btn btn-soft btn-sm' data-action='open-mindmap' data-chapter='" + c.id + "'>🧠 本章思维导图</button><a class='btn btn-soft btn-sm' href='#/chapter/" + c.id + "/experiment'>🧪 互动实验</a></div></div></aside>";
  }
  function renderLesson() {
    const c = CHAPTER_MAP[route.chapterId];
    const lesson = getLesson(route.chapterId, route.lessonId);
    if (!c || !lesson) return renderNotFound('这一节没有找到');
    const lessons = c.lessons || [];
    const idx = lessons.indexOf(lesson);
    const prev = idx > 0 ? lessons[idx - 1] : null;
    const next = idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : null;
    const done = isLessonDone(c.id, lesson.id);
    const cs = chapterStats(c.id);
    const tags = (lesson.tags || []).map((t) => "<span class='tag'>" + t + '</span>').join('');
    const hero = "<section class='lesson-hero' style='--accent:" + c.color + "'>" +
      "<div class='lesson-hero-main'><div class='lesson-icon-big'>" + (lesson.icon || '📘') + "</div><div><div class='eyebrow'>" + chapterKicker(c, { volume: true }) + ' ' + c.title + ' · 第 ' + (idx + 1) + " 节</div><h1>" + lesson.title + "</h1><p class='lesson-intro'>" + (lesson.intro || '') + "</p><div class='lesson-meta'>" + tags + "<span class='tag tag-blue'>约 " + (lesson.minutes || 7) + " 分钟</span><button class='btn btn-soft btn-sm' data-action='scroll-demo'>🎬 先看动画</button></div></div></div>" +
      "<div class='lesson-hero-side'><div class='lesson-side-label'>本节状态</div><div class='lesson-status-pill " + (done ? 'done' : '') + "' data-lesson-status>" + (done ? '✓ 已学完' : '○ 还没学完') + "</div><div class='lesson-side-label' style='margin-top:12px'>本章进度</div><div class='progress' style='width:100%'><span data-lesson-chapter-progress style='width:" + cs.progress + "%'></span></div><div class='note' data-lesson-chapter-note style='margin-top:5px'>" + cs.done + '/' + cs.total + ' 知识点 · 实验' + (cs.experimentDone ? '已完成' : '待做') + '</div></div>' +
    '</section>';
    const blocks = (lesson.blocks || []).map(renderBlock).join('');
    const demo = lesson.demo || {};
    const demoAvailable = !!(demo.key && DEMOS[demo.key]);
    const demoTitle = demoAvailable ? String(demo.title || '动画演示').replace(/^动画演示[：:]\s*/, '') : '本节知识动画';
    const demoHintText = demoAvailable ? (demo.hint || '') : '点站点跳着看，也可以让它自动把这一节的重点串起来讲一遍。';
    const examples = (lesson.examples || []).map(renderExample).join('');
    const life = (lesson.life || []).map((x) => '<li>' + x + '</li>').join('');
    const pitfalls = (lesson.pitfalls || []).map((x) => '<li>' + x + '</li>').join('');
    const keyPoints = (lesson.keyPoints || []).map((x) => '<li>' + x + '</li>').join('');
    const content = "<section class='content-card'>" + blocks + '</section>' +
      "<section class='demo-card' id='demo-card'><div class='demo-head'><div><div class='eyebrow'>动画演示</div><h2>" + demoTitle + "</h2></div><span class='demo-badge'>可动手</span></div>" + (demoHintText ? "<p class='demo-hint'>" + demoHintText + '</p>' : '') + "<div class='demo-stage' id='lesson-demo'></div></section>" +
      (examples ? "<section class='examples-card'><div class='examples-head'><div><div class='eyebrow'>例子拆解</div><h2>把知识放进生活里</h2></div><span class='note'>点“下一步”，一步一步看</span></div>" + examples + '</section>' : '') +
      ((life || pitfalls) ? "<div class='lesson-extra-grid'>" + (life ? "<div class='life-card'><h3>🌱 生活里的" + (META.subjectName || '学科') + "</h3><ul>" + life + '</ul></div>' : '') + (pitfalls ? "<div class='pitfall-card'><h3>⚠️ 容易想错的地方</h3><ul>" + pitfalls + '</ul></div>' : '') + '</div>' : '') +
      "<section class='lesson-summary'><div class='eyebrow'>本节小结</div><h2>记住这几句</h2><p>" + (lesson.summary || '') + '</p>' + (keyPoints ? "<ul class='keypoint-list'>" + keyPoints + '</ul>' : '') + '</section>' +
      "<div class='lesson-actions'><button class='btn btn-primary btn-lg " + (done ? 'is-done' : '') + "' data-action='complete-lesson' data-chapter='" + c.id + "' data-lesson='" + lesson.id + "' " + (done ? 'disabled' : '') + '>' + (done ? '✓ 已学完本节' : '我学会了，标记完成') + '</button>' +
      (prev ? "<a class='btn btn-soft' href='#/chapter/" + c.id + "/lesson/" + prev.id + "'>← 上一节</a>" : '') +
      (next ? "<a class='btn btn-soft' href='#/chapter/" + c.id + "/lesson/" + next.id + "'>下一节：" + next.title + ' →</a>' : "<a class='btn btn-soft' href='#/chapter/" + c.id + "/experiment'>去做本章实验 →</a>") +
      "<a class='btn btn-soft' href='#/chapter/" + c.id + "'>回本章目录</a></div>";
    return "<div class='page-head'><a class='back-link' href='#/chapter/" + c.id + "'>← 返回" + chapterNumLabel(c) + "</a><span class='crumb'>第" + (idx + 1) + '节 / 共 ' + lessons.length + " 节</span></div>" + hero + "<div class='lesson-layout'><article class='lesson-content'>" + content + '</article>' + renderLessonSidebar(c, lesson, cs) + '</div>';
  }
  function startAutoDemo(lesson, stage, ctx) {
    if (typeof window.XC_AUTODEMO === 'function') {
      try { demoCleanup = window.XC_AUTODEMO(lesson, stage, ctx) || null; return; } catch (e) { console.error(e); }
    }
    stage.innerHTML = "<p class='note'>这个动画还在准备中，可以先看讲解和例子。</p>";
  }
  function initLessonDemo(lesson) {
    const stage = document.getElementById('lesson-demo');
    if (!stage) return;
    const key = lesson.demo && lesson.demo.key;
    const fn = key && DEMOS[key];
    const ctx = { chapterId: lesson.chapterId, lessonId: lesson.id, toast: showToast, recordActivity };
    if (!fn) { startAutoDemo(lesson, stage, ctx); return; }
    try { demoCleanup = fn(stage, ctx) || null; }
    catch (e) {
      console.error(e);
      startAutoDemo(lesson, stage, ctx);
    }
  }
  function renderNotFound(msg) {
    return "<div class='page-head'><a class='back-link' href='#/home'>← 返回学习地图</a></div><div class='empty-state'><div class='emoji'>🧭</div><h3>" + msg + "</h3><p>可能是链接写错了，回学习地图重新选一节吧。</p><a class='btn btn-primary' href='#/home'>回学习地图</a></div>";
  }

  /* ---------------- 数据页 ---------------- */
  function renderData() {
    const streak = computeStreak();
    const overall = overallProgress();
    const done = doneLessons();
    const total = totalLessons();
    const expDone = experimentCount();
    const rows = DATA.chapters.map((c) => {
      const s = chapterStats(c.id);
      return "<div class='chapter-progress-row'><div class='chapter-progress-name'><span class='chapter-progress-dot' style='background:" + c.color + "'></span>" + chapterDataLabel(c) + "</div><div class='chapter-progress-bar'><div class='progress'><span style='width:" + s.progress + "%;background:" + c.color + "'></span></div></div><div class='chapter-progress-meta'>" + s.done + '/' + s.total + ' 知识点 · ' + (s.experimentDone ? '实验 ✓' : '实验 ○') + '</div></div>';
    }).join('');
    return "<div class='page-head'><a class='back-link' href='#/home'>← 返回首页</a></div>" +
      "<div class='review-head'><div><div class='eyebrow'>学习数据</div><h1>进度与备份</h1><p>所有数据只保存在这台设备的浏览器里，不上传网络。</p></div></div>" +
      "<div class='data-grid'>" +
        "<div class='panel'><h2>当前进度</h2><div class='data-stats'><div class='data-stat'><strong>" + overall + "%</strong><span>总学习进度</span></div><div class='data-stat'><strong>" + done + '/' + total + "</strong><span>已学知识点</span></div><div class='data-stat'><strong>" + expDone + '/' + DATA.chapters.length + "</strong><span>互动实验</span></div><div class='data-stat'><strong>" + streak + " 天</strong><span>连续学习</span></div><div class='data-stat'><strong>" + badgeCount() + '/' + BADGES.length + "</strong><span>徽章</span></div><div class='data-stat'><strong>" + DATA.chapters.filter((c) => chapterStats(c.id).progress >= 100).length + '/' + DATA.chapters.length + "</strong><span>已学完章节</span></div></div><div class='chapter-progress-list'>" + rows + "</div><p class='note'>每章进度 =（已学知识点 + 实验完成）÷（知识点总数 + 1）。不排名、不比较，按自己的节奏来。</p></div>" +
        "<div class='panel'><h2>导出 / 导入</h2><p>换浏览器或重装系统前，先导出备份；导入会覆盖当前进度。</p><div class='panel-actions'><button class='btn btn-primary' data-action='export-data'>导出进度</button><label class='btn btn-soft' for='import-file'>导入进度</label><input class='file-input' id='import-file' type='file' accept='.json,application/json'></div><p class='note' style='margin-top:10px'>导出的文件只包含本工具的学习进度，不含其他个人数据。</p></div>" +
      '</div>' +
      "<div class='data-grid' style='margin-top:16px'>" +
        "<div class='panel'><h2>使用说明</h2><ul class='help-list'><li>每节先看讲解，再玩动画，最后跟着“例子拆解”一步一步看。</li><li>“我学会了”只是自己的学习记录，不会打分，只记录自己学完了没有。</li><li>互动实验可以反复做；完成实验会记录进度。</li><li>思维导图默认只显示章节/知识点，点击逐级展开。</li><li>本工具完全离线，双击 index.html 即可使用。</li></ul></div>" +
        "<div class='panel'><h2>重置</h2><p>会清空所有知识点完成记录、实验记录、连续学习天数和徽章，且无法恢复。</p><div class='panel-actions'><button class='btn btn-danger' data-action='reset-data'>重置全部进度</button></div></div>" +
      '</div>';
  }
  function exportData() {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '小从同学-' + (META.subjectName || '学科') + '学习进度-' + dateKey(new Date()) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('进度已导出');
    } catch (e) { showToast('导出失败，请检查浏览器权限'); }
  }
  function handleImportFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || (parsed.version !== 1 && parsed.version !== 2) || !parsed.chapters) throw new Error('格式不对');
        state = mergeState(parsed);
        saveState();
        render();
        showToast('进度已导入');
      } catch (err) { showToast('导入失败：文件格式不对'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  }
  function resetAll() {
    state = defaultState();
    saveState();
    closeModal();
    if (location.hash === '#/home' || location.hash === '') render(); else navigate('home');
    showToast('已重置全部进度');
  }

  /* ---------------- 弹窗 ---------------- */
  function openModal(html, small, wide) {
    const root = modalRoot();
    root.innerHTML = "<div class='modal-backdrop' data-action='close-modal'><div class='modal " + (small ? 'modal-sm ' : '') + (wide ? 'modal-wide ' : '') + "' role='dialog' aria-modal='true'>" + html + '</div></div>';
    document.body.classList.add('modal-open');
    const close = $('.modal-close', root);
    if (close) setTimeout(() => close.focus(), 30);
  }
  function closeModal() {
    const root = modalRoot();
    if (root) root.innerHTML = '';
    document.body.classList.remove('modal-open');
    pendingConfirm = null;
  }
  function openConfirm(title, message, onConfirm) {
    pendingConfirm = onConfirm;
    openModal("<div class='modal-head'><h2>" + title + "</h2><button class='modal-close' data-action='close-modal' aria-label='关闭'>×</button></div><div class='modal-body'><div class='confirm-body'>" + message + "</div></div><div class='modal-foot'><button class='btn btn-soft' data-action='close-modal'>取消</button><button class='btn btn-danger' data-action='confirm-action'>确认重置</button></div>", true);
  }
  function confirmAction() {
    const fn = pendingConfirm;
    pendingConfirm = null;
    if (fn) { closeModal(); fn(); }
  }

  const MM_PALETTE = ['#2563EB', '#7C3AED', '#EA580C', '#DB2777', '#0891B2', '#059669'];
  let mindmapContext = null;
  const mindmapExpanded = { chapters: new Set(), kps: new Set() };

  function xmlEsc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function buildKpNodes(chapter, colors) {
    return (chapter.mindmap ? chapter.mindmap.branches : []).map((b, i) => {
      const color = colors[i % colors.length];
      const items = b.items.map((it, j) => ({ type: 'item', id: chapter.id + '-kp-' + i + '-item-' + j, title: it, color: color }));
      return { type: 'kp', id: chapter.id + '-kp-' + i, title: b.title, sub: b.items.length + ' 条内容', color: color, children: items };
    });
  }
  function buildChapterMapContext(c) {
    const kps = buildKpNodes(c, MM_PALETTE);
    return {
      mode: 'chapter',
      chapterId: c.id,
      title: c.mindmap.title,
      note: c.mindmap.note || '',
      root: { type: 'root', id: 'root', title: c.mindmap.center, sub: '点击知识点展开内容', color: c.color, children: kps },
      columns: { root: 30, chapter: 300, kp: 300, item: 580 },
      allChapterIds: [],
      allKpIds: kps.map((k) => k.id)
    };
  }
  function buildFullMapContext(volumeId) {
    const vol = VOLUME_MAP[volumeId] || VOLUME_LIST[0] || null;
    const list = DATA.chapters.filter((c) => !vol || c.volumeId === vol.id);
    const chapters = list.map((c) => {
      const kps = buildKpNodes(c, [c.color]);
      return { type: 'chapter', id: c.id, title: '第' + c.number + '章 ' + c.title, sub: (c.unitShort ? c.unitShort + ' · ' : '') + kps.length + ' 个知识点', color: c.color, children: kps };
    });
    return {
      mode: 'full',
      chapterId: null,
      volumeId: vol ? vol.id : null,
      title: (vol ? vol.label : (META.grade || '')) + ' · 思维导图',
      note: DATA.fullMindMap ? DATA.fullMindMap.note : '',
      root: { type: 'root', id: 'root', title: (vol ? vol.label : (META.grade || '')) + (META.subjectName || ''), sub: chapters.length + ' 章 · 点击章节展开', color: '#0F172A', children: chapters },
      columns: { root: 30, chapter: 300, kp: 570, item: 850 },
      allChapterIds: chapters.map((ch) => ch.id),
      allKpIds: chapters.reduce((acc, ch) => acc.concat(ch.children.map((k) => k.id)), [])
    };
  }
  function mindmapNodeSize(node) {
    if (node.type === 'root') return { w: 210, h: 58 };
    if (node.type === 'chapter') return { w: 200, h: 50 };
    if (node.type === 'kp') return { w: 210, h: 44 };
    return { w: 270, h: 28 };
  }
  function mindmapChildren(node) {
    if (node.type === 'root') return node.children || [];
    if (node.type === 'chapter') return mindmapExpanded.chapters.has(node.id) ? (node.children || []) : [];
    if (node.type === 'kp') return mindmapExpanded.kps.has(node.id) ? (node.children || []) : [];
    return [];
  }
  function mindmapGap(type) { return type === 'root' ? 18 : type === 'chapter' ? 16 : 8; }
  function measureMindmapNode(node) {
    const size = mindmapNodeSize(node);
    const kids = mindmapChildren(node);
    if (!kids.length) return size.h;
    const gap = mindmapGap(node.type);
    const total = kids.reduce((s, k) => s + measureMindmapNode(k), 0) + gap * (kids.length - 1);
    return Math.max(size.h, total);
  }
  function placeMindmapNode(node, centerY) {
    const size = mindmapNodeSize(node);
    node._w = size.w; node._h = size.h;
    node._x = mindmapContext.columns[node.type] || 0;
    node._centerY = centerY;
    node._y = centerY - size.h / 2;
    const kids = mindmapChildren(node);
    if (!kids.length) return;
    const gap = mindmapGap(node.type);
    const heights = kids.map(measureMindmapNode);
    const total = heights.reduce((a, b) => a + b, 0) + gap * (kids.length - 1);
    let y = centerY - total / 2;
    kids.forEach((k, idx) => {
      placeMindmapNode(k, y + heights[idx] / 2);
      y += heights[idx] + gap;
    });
  }
  function renderMindmapSVG() {
    const ctx = mindmapContext;
    if (!ctx) return '';
    const root = ctx.root;
    const treeH = measureMindmapNode(root);
    const W = ctx.mode === 'full' ? 1160 : 900;
    const H = Math.max(420, treeH + 100);
    placeMindmapNode(root, H / 2);
    const rootColor = root.color || '#0F172A';
    let s = '';
    s += "<defs>";
    s += "<linearGradient id='xmm-center' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + rootColor + "'/><stop offset='1' stop-color='#0f172a'/></linearGradient>";
    s += "<pattern id='xmm-dots' width='22' height='22' patternUnits='userSpaceOnUse'><circle cx='2' cy='2' r='1' fill='#dbe6f2'/></pattern>";
    s += "<radialGradient id='xmm-glow' cx='50%' cy='50%' r='50%'><stop offset='0' stop-color='" + rootColor + "' stop-opacity='0.10'/><stop offset='1' stop-color='" + rootColor + "' stop-opacity='0'/></radialGradient>";
    s += "<filter id='xmm-shadow' x='-20%' y='-20%' width='140%' height='140%'><feDropShadow dx='0' dy='3' stdDeviation='4' flood-color='#0f172a' flood-opacity='0.16'/></filter>";
    s += "<filter id='xmm-shadow-soft' x='-20%' y='-20%' width='140%' height='140%'><feDropShadow dx='0' dy='2' stdDeviation='2.5' flood-color='#0f172a' flood-opacity='0.08'/></filter>";
    s += "</defs>";
    s += "<rect width='" + W + "' height='" + H + "' rx='20' fill='#fbfdff'/>";
    s += "<rect width='" + W + "' height='" + H + "' rx='20' fill='url(#xmm-dots)' opacity='0.7'/>";
    s += "<circle cx='" + (root._x + root._w / 2) + "' cy='" + root._centerY + "' r='220' fill='url(#xmm-glow)'/>";
    const drawConnectors = (node) => {
      const kids = mindmapChildren(node);
      kids.forEach((child) => {
        const sx = node._x + node._w;
        const sy = node._centerY;
        const ex = child._x;
        const ey = child._centerY;
        const dx = ex - sx;
        const d = 'M ' + sx + ' ' + sy + ' C ' + (sx + dx * 0.45) + ' ' + sy + ', ' + (ex - dx * 0.45) + ' ' + ey + ', ' + ex + ' ' + ey;
        const color = child.color || node.color || '#64748b';
        const outer = child.type === 'item' ? 5 : child.type === 'kp' ? 8 : 10;
        const inner = child.type === 'item' ? 1.6 : child.type === 'kp' ? 2.4 : 3;
        s += "<path d='" + d + "' fill='none' stroke='" + color + "' stroke-opacity='0.12' stroke-width='" + outer + "' stroke-linecap='round'/>";
        s += "<path d='" + d + "' fill='none' stroke='" + color + "' stroke-width='" + inner + "' stroke-linecap='round'/>";
        drawConnectors(child);
      });
    };
    drawConnectors(root);
    const plusMinus = (cx, cy, color, expanded, solid) => {
      const glyph = expanded ? '−' : '+';
      const circleFill = solid ? '#ffffff' : color;
      const glyphFill = solid ? color : '#ffffff';
      return "<circle cx='" + cx + "' cy='" + cy + "' r='10' fill='" + circleFill + "' fill-opacity='0.95'/><text x='" + cx + "' y='" + (cy + 5.2) + "' text-anchor='middle' font-size='16' font-weight='800' fill='" + glyphFill + "'>" + glyph + "</text>";
    };
    const drawNode = (node) => {
      if (node.type === 'root') {
        s += "<rect x='" + node._x + "' y='" + node._y + "' width='" + node._w + "' height='" + node._h + "' rx='20' fill='url(#xmm-center)' filter='url(#xmm-shadow)'/>";
        s += "<text x='" + (node._x + node._w / 2) + "' y='" + (node._centerY - 3) + "' text-anchor='middle' font-size='16.5' font-weight='800' fill='#ffffff'>" + xmlEsc(node.title) + "</text>";
        s += "<text x='" + (node._x + node._w / 2) + "' y='" + (node._centerY + 16) + "' text-anchor='middle' font-size='10.2' fill='#bfdbfe'>" + xmlEsc(node.sub || '') + "</text>";
      } else if (node.type === 'chapter') {
        const expanded = mindmapExpanded.chapters.has(node.id);
        s += "<g data-action='mm-toggle' data-kind='chapter' data-id='" + node.id + "' style='cursor:pointer'>";
        s += "<title>" + (expanded ? '点击收起知识点' : '点击展开知识点') + "</title>";
        s += "<rect x='" + node._x + "' y='" + node._y + "' width='" + node._w + "' height='" + node._h + "' rx='13' fill='" + node.color + "' filter='url(#xmm-shadow)'/>";
        s += "<text x='" + (node._x + 16) + "' y='" + (node._centerY - 3) + "' font-size='13.2' font-weight='800' fill='#ffffff'>" + xmlEsc(node.title) + "</text>";
        s += "<text x='" + (node._x + 16) + "' y='" + (node._centerY + 14) + "' font-size='9.8' fill='#ffffff' fill-opacity='0.78'>" + xmlEsc(node.sub || '') + "</text>";
        s += plusMinus(node._x + node._w - 20, node._centerY, node.color, expanded, true);
        s += "</g>";
      } else if (node.type === 'kp') {
        const expanded = mindmapExpanded.kps.has(node.id);
        s += "<g data-action='mm-toggle' data-kind='kp' data-id='" + node.id + "' style='cursor:pointer'>";
        s += "<title>" + (expanded ? '点击收起内容' : '点击展开内容') + "</title>";
        s += "<rect x='" + node._x + "' y='" + node._y + "' width='" + node._w + "' height='" + node._h + "' rx='12' fill='#ffffff' stroke='" + node.color + "' stroke-opacity='0.55' stroke-width='1.5' filter='url(#xmm-shadow-soft)'/>";
        s += "<rect x='" + node._x + "' y='" + (node._y + 9) + "' width='4' height='" + (node._h - 18) + "' rx='2' fill='" + node.color + "'/>";
        s += "<text x='" + (node._x + 16) + "' y='" + (node._centerY - 2) + "' font-size='12.4' font-weight='800' fill='#1e293b'>" + xmlEsc(node.title) + "</text>";
        s += "<text x='" + (node._x + 16) + "' y='" + (node._centerY + 13) + "' font-size='9.4' fill='#64748b'>" + xmlEsc(node.sub || '') + "</text>";
        s += plusMinus(node._x + node._w - 20, node._centerY, node.color, expanded, false);
        s += "</g>";
      } else {
        s += "<rect x='" + node._x + "' y='" + node._y + "' width='" + node._w + "' height='" + node._h + "' rx='9' fill='#ffffff' stroke='" + node.color + "' stroke-opacity='0.35' stroke-width='1.2' filter='url(#xmm-shadow-soft)'/>";
        s += "<circle cx='" + (node._x + 14) + "' cy='" + node._centerY + "' r='3' fill='" + node.color + "'/>";
        s += "<text x='" + (node._x + 24) + "' y='" + (node._centerY + 4.3) + "' font-size='12' font-weight='600' fill='#334155'>" + xmlEsc(node.title) + "</text>";
      }
      mindmapChildren(node).forEach(drawNode);
    };
    drawNode(root);
    return "<svg class='mm-svg' viewBox='0 0 " + W + " " + H + "' width='" + W + "' height='" + H + "' role='img' aria-label='" + xmlEsc(ctx.title || '思维导图') + "'>" + s + "</svg>";
  }
  function mindmapModalHTML(ctx) {
    const tip = ctx.mode === 'full' ? '点击章节展开知识点；再点击知识点展开内容' : '点击知识点展开内容';
    return "<div class='mm-toolbar'><div class='mm-tip'>" + tip + "</div><div class='mm-toolbar-actions'><button class='btn btn-soft btn-sm' data-action='mm-expand-all'>展开全部</button><button class='btn btn-soft btn-sm' data-action='mm-collapse-all'>全部收起</button></div></div><div class='mm-wrap' id='mm-wrap'>" + renderMindmapSVG() + "</div>" + (ctx.note ? "<p class='note mm-note'>" + xmlEsc(ctx.note) + "</p>" : '') + "<p class='note mm-hint'>左右滑动查看完整导图；横屏观看更清楚。</p>";
  }
  function refreshMindmap() {
    const wrap = document.getElementById('mm-wrap');
    if (!wrap || !mindmapContext) return;
    const left = wrap.scrollLeft;
    wrap.innerHTML = renderMindmapSVG();
    wrap.scrollLeft = left;
  }
  function toggleMindmapNode(kind, id) {
    if (!id) return;
    const set = kind === 'chapter' ? mindmapExpanded.chapters : mindmapExpanded.kps;
    if (set.has(id)) set.delete(id); else set.add(id);
    refreshMindmap();
  }
  function expandAllMindmap() {
    if (!mindmapContext) return;
    mindmapContext.allChapterIds.forEach((id) => mindmapExpanded.chapters.add(id));
    mindmapContext.allKpIds.forEach((id) => mindmapExpanded.kps.add(id));
    refreshMindmap();
  }
  function collapseAllMindmap() {
    mindmapExpanded.chapters.clear();
    mindmapExpanded.kps.clear();
    refreshMindmap();
  }
  function scrollMindMapToCenter() {
    setTimeout(function () {
      const wrap = document.querySelector('.mm-wrap');
      if (wrap) wrap.scrollLeft = Math.max(0, (wrap.scrollWidth - wrap.clientWidth) / 2);
    }, 60);
  }
  function openMindMap(chapterId) {
    const c = CHAPTER_MAP[chapterId];
    if (!c || !c.mindmap) return;
    mindmapExpanded.chapters.clear();
    mindmapExpanded.kps.clear();
    mindmapContext = buildChapterMapContext(c);
    openModal("<div class='modal-head'><div><div class='eyebrow'>思维导图</div><h2>" + c.mindmap.title + "</h2></div><button class='modal-close' data-action='close-modal' aria-label='关闭'>×</button></div><div class='modal-body'>" + mindmapModalHTML(mindmapContext) + "</div><div class='modal-foot'><button class='btn btn-soft' data-action='close-modal'>关闭</button></div>", false, true);
    scrollMindMapToCenter();
  }
  function openFullMindMap(volumeId) {
    let id = volumeId;
    if (!id || !VOLUME_MAP[id]) {
      if ((route.view === 'chapter' || route.view === 'lesson') && CHAPTER_MAP[route.chapterId]) id = CHAPTER_MAP[route.chapterId].volumeId;
      else {
        const sc = CHAPTER_MAP[suggestedChapter()];
        if (sc && sc.volumeId) id = sc.volumeId;
      }
    }
    if (!id || !VOLUME_MAP[id]) id = VOLUME_LIST[0] && VOLUME_LIST[0].id;
    mindmapExpanded.chapters.clear();
    mindmapExpanded.kps.clear();
    mindmapContext = buildFullMapContext(id);
    const mm = mindmapContext;
    const tabs = "<div class='mm-volume-tabs'>" + VOLUME_LIST.map((v) => "<button class='btn btn-sm " + (v.id === id ? 'btn-primary' : 'btn-soft') + "' data-action='mm-volume' data-volume='" + v.id + "'>" + v.label + '</button>').join('') + '</div>';
    openModal("<div class='modal-head'><div><div class='eyebrow'>分册思维导图</div><h2>" + mm.title + "</h2></div><button class='modal-close' data-action='close-modal' aria-label='关闭'>×</button></div><div class='modal-body'>" + tabs + mindmapModalHTML(mindmapContext) + "</div><div class='modal-foot'><button class='btn btn-soft' data-action='close-modal'>关闭</button></div>", false, true);
    scrollMindMapToCenter();
  }

  /* ---------------- 事件 ---------------- */
  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'close-modal') {
      if (el.classList.contains('modal-backdrop') && e.target !== el) return;
      closeModal();
      return;
    }
    if (action === 'confirm-action') { confirmAction(); return; }
    if (action === 'open-mindmap') { openMindMap(el.dataset.chapter); return; }
    if (action === 'open-full-mindmap') { openFullMindMap(el.dataset.volume); return; }
    if (action === 'mm-volume') { openFullMindMap(el.dataset.volume); return; }
    if (action === 'filter-volume') {
      volumeFilter = el.dataset.volume || 'all';
      render();
      const tabsEl = document.querySelector('.volume-tabs');
      if (tabsEl) tabsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (action === 'mm-toggle') { toggleMindmapNode(el.getAttribute('data-kind'), el.getAttribute('data-id')); return; }
    if (action === 'mm-expand-all') { expandAllMindmap(); return; }
    if (action === 'mm-collapse-all') { collapseAllMindmap(); return; }
    if (action === 'complete-lesson') { markLessonDone(el.dataset.chapter, el.dataset.lesson); return; }
    if (action === 'scroll-demo') { const target = document.getElementById('demo-card'); if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (action === 'complete-experiment') { const ch = el.dataset.chapter; markExperimentDone(ch); showToast('实验已完成，继续学本章吧！'); return; }
    if (action === 'example-next') {
      const card = el.closest('.example-card');
      if (!card) return;
      const steps = $$('.ex-step', card);
      const hidden = steps.filter((s) => s.classList.contains('hidden'));
      const prog = $('.ex-progress', card);
      if (hidden.length) {
        hidden[0].classList.remove('hidden');
        const revealed = steps.filter((s) => !s.classList.contains('hidden')).length;
        if (prog) prog.textContent = '第 ' + revealed + ' / ' + steps.length + ' 步';
        if (revealed >= steps.length) {
          const ans = $('.ex-answer', card);
          if (ans) ans.classList.remove('hidden');
          if (prog) prog.textContent = '已看完';
          el.textContent = '重看一遍';
        } else {
          el.textContent = '下一步';
        }
      } else {
        steps.forEach((s) => s.classList.add('hidden'));
        const ans = $('.ex-answer', card);
        if (ans) ans.classList.add('hidden');
        if (prog) prog.textContent = '第 0 / ' + steps.length + ' 步';
        el.textContent = '开始拆解';
      }
      return;
    }
    if (action === 'export-data') { exportData(); return; }
    if (action === 'reset-data') { openConfirm('重置全部进度', '会清空所有知识点完成记录、实验记录、连续学习天数和徽章，且无法恢复。确定要重置吗？', resetAll); return; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  window.addEventListener('hashchange', function () {
    cleanupExperiment();
    cleanupDemo();
    closeModal();
    render();
    window.scrollTo({ top: 0 });
  });
  render();

})();
