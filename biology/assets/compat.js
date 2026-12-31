/* 小从同学的物理闯关 · 浏览器兼容补丁（ES5，供较旧浏览器使用） */
(function () {
  'use strict';
  if (!Array.from) {
    Array.from = function (arrayLike, mapFn, thisArg) {
      if (arrayLike == null) throw new TypeError('Array.from requires an array-like object');
      var out = [];
      if (typeof arrayLike.length === 'number') {
        for (var i = 0; i < arrayLike.length; i++) out.push(mapFn ? mapFn.call(thisArg, arrayLike[i], i) : arrayLike[i]);
      } else if (typeof arrayLike.forEach === 'function') {
        arrayLike.forEach(function (v) { out.push(mapFn ? mapFn.call(thisArg, v, out.length) : v); });
      }
      return out;
    };
  }
  if (!Array.prototype.includes) {
    Array.prototype.includes = function (search, fromIndex) {
      var len = this.length;
      var i = fromIndex || 0;
      if (i < 0) i = Math.max(len + i, 0);
      for (; i < len; i++) {
        if (this[i] === search || (search !== search && this[i] !== this[i])) return true;
      }
      return false;
    };
  }
  if (!Array.prototype.find) {
    Array.prototype.find = function (fn, thisArg) {
      for (var i = 0; i < this.length; i++) {
        if (fn.call(thisArg, this[i], i, this)) return this[i];
      }
      return undefined;
    };
  }
  if (!Array.prototype.findIndex) {
    Array.prototype.findIndex = function (fn, thisArg) {
      for (var i = 0; i < this.length; i++) {
        if (fn.call(thisArg, this[i], i, this)) return i;
      }
      return -1;
    };
  }
  if (!String.prototype.padStart) {
    String.prototype.padStart = function (targetLength, padString) {
      var s = String(this);
      padString = padString === undefined ? ' ' : String(padString);
      if (s.length >= targetLength || padString === '') return s;
      var pad = '';
      while (pad.length < targetLength - s.length) pad += padString;
      return pad.slice(0, targetLength - s.length) + s;
    };
  }
  if (!String.prototype.includes) {
    String.prototype.includes = function (search, start) {
      return String(this).indexOf(String(search), start || 0) !== -1;
    };
  }
  if (!Object.assign) {
    Object.assign = function (target) {
      if (target == null) throw new TypeError('Cannot convert undefined or null to object');
      var to = Object(target);
      for (var i = 1; i < arguments.length; i++) {
        var src = arguments[i];
        if (src == null) continue;
        for (var key in src) {
          if (Object.prototype.hasOwnProperty.call(src, key)) to[key] = src[key];
        }
      }
      return to;
    };
  }
  if (!Element.prototype.matches) {
    Element.prototype.matches = Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector;
  }
  if (!Element.prototype.closest) {
    Element.prototype.closest = function (selector) {
      var el = this;
      while (el && el.nodeType === 1) {
        if (el.matches(selector)) return el;
        el = el.parentElement || el.parentNode;
      }
      return null;
    };
  }
  if (!window.requestAnimationFrame) {
    window.requestAnimationFrame = function (callback) {
      return window.setTimeout(function () { callback(new Date().getTime()); }, 16);
    };
    window.cancelAnimationFrame = function (id) { window.clearTimeout(id); };
  }
  if (!window.performance) window.performance = {};
  if (!window.performance.now) {
    window.performance.now = function () { return new Date().getTime(); };
  }
  if (!window.Set) {
    window.Set = function (iterable) {
      this._items = [];
      if (iterable) {
        for (var i = 0; i < iterable.length; i++) this.add(iterable[i]);
      }
    };
    Set.prototype.add = function (value) { if (!this.has(value)) this._items.push(value); return this; };
    Set.prototype.has = function (value) { return this._items.indexOf(value) !== -1; };
    Set.prototype.delete = function (value) {
      var i = this._items.indexOf(value);
      if (i !== -1) { this._items.splice(i, 1); return true; }
      return false;
    };
    Set.prototype.clear = function () { this._items = []; };
    Set.prototype.forEach = function (fn, thisArg) {
      for (var i = 0; i < this._items.length; i++) fn.call(thisArg, this._items[i], this._items[i], this);
    };
  }
  var supported = true;
  try {
    supported = !!(window.Set && window.CSS && window.CSS.supports && window.CSS.supports('display', 'grid'));
  } catch (e) { supported = false; }
  window.__XIAOCONG_UNSUPPORTED__ = !supported;
  if (!supported) {
    var showNotice = function () {
      if (document.getElementById('compat-warning')) return;
      var box = document.createElement('div');
      box.id = 'compat-warning';
      box.style.cssText = 'position:fixed;z-index:99999;top:0;left:0;right:0;bottom:0;background:#f3f6fb;color:#0f172a;font-family:Arial,"Microsoft YaHei",sans-serif;padding:30px 18px;text-align:center;line-height:1.8;overflow:auto;';
      box.innerHTML = '<div style="max-width:660px;margin:10vh auto;background:#ffffff;border:1px solid #dbe4ef;border-radius:16px;padding:28px 24px;box-shadow:0 10px 30px rgba(15,23,42,.08);">' +
        '<div style="font-size:22px;font-weight:bold;margin-bottom:10px;color:#0f172a;">请用较新的浏览器打开</div>' +
        '<p style="font-size:15px;color:#475569;margin:6px 0;">当前浏览器版本较旧，无法运行这个学习工具。</p>' +
        '<p style="font-size:15px;color:#475569;margin:6px 0;">请使用 <b>Microsoft Edge</b>、<b>Chrome</b> 或 <b>Firefox</b>；如果使用 360、QQ 等浏览器，请切换到“极速模式”。</p>' +
        '<p style="font-size:13px;color:#64748b;margin-top:14px;">内容完全离线，不需要联网。</p>' +
        '</div>';
      if (document.body) document.body.appendChild(box);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showNotice);
    else showNotice();
  }
})();
