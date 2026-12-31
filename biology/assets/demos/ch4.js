/* 小从同学的生物 · 第2章 生态安全 知识点动画（人类活动对生态环境的影响、维护生态安全） */
(function () {
  "use strict";
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var H = window.DEMO_HELPERS;
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  var AT = 0;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function setPressed(btn, on) {
    if (!btn) return;
    btn.classList.toggle("btn-primary", !!on);
    btn.classList.toggle("btn-soft", !on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function rr(g, x, y, w, h, r) {
    var rad = Math.min(r == null ? 8 : r, Math.abs(w) / 2, Math.abs(h) / 2);
    g.beginPath();
    g.moveTo(x + rad, y);
    g.arcTo(x + w, y, x + w, y + h, rad);
    g.arcTo(x + w, y + h, x, y + h, rad);
    g.arcTo(x, y + h, x, y, rad);
    g.arcTo(x, y, x + w, y, rad);
    g.closePath();
  }
  function fillRR(g, x, y, w, h, r, fill) {
    rr(g, x, y, w, h, r);
    g.fillStyle = fill;
    g.fill();
  }
  function strokeRR(g, x, y, w, h, r, stroke, lw) {
    rr(g, x, y, w, h, r);
    g.strokeStyle = stroke;
    g.lineWidth = lw || 1.5;
    g.stroke();
  }
  function txt(g, s, x, y, size, fill, weight, align) {
    g.font = (weight || "600") + " " + (size || 12) + "px " + FONT;
    g.fillStyle = fill || "#334155";
    g.textAlign = align || "left";
    g.textBaseline = "alphabetic";
    g.fillText(s, x, y);
  }
  function hexRgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function mixColor(a, b, k) {
    var t = clamp(k, 0, 1);
    var A = hexRgb(a), B = hexRgb(b);
    return "rgb(" + Math.round(A[0] + (B[0] - A[0]) * t) + "," + Math.round(A[1] + (B[1] - A[1]) * t) + "," + Math.round(A[2] + (B[2] - A[2]) * t) + ")";
  }
  function drawSun(g, cx, cy, r, power, time) {
    g.save();
    g.globalAlpha = 0.25 + 0.7 * power;
    var grd = g.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.4);
    grd.addColorStop(0, "rgba(253, 224, 71, 0.75)");
    grd.addColorStop(1, "rgba(253, 224, 71, 0)");
    g.fillStyle = grd;
    g.beginPath(); g.arc(cx, cy, r * 2.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#f59e0b";
    g.lineWidth = 2;
    g.lineCap = "round";
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 + time * 0.35;
      var r1 = r + 6, r2 = r + 12 + 3 * Math.sin(time * 2 + i);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      g.stroke();
    }
    g.fillStyle = "#fbbf24";
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fde68a";
    g.beginPath(); g.arc(cx - r * 0.25, cy - r * 0.25, r * 0.5, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function tag(g, text, x, y, bg, fg, size) {
    var fs = size || 12;
    g.font = "700 " + fs + "px " + FONT;
    var tw = g.measureText(text).width;
    var padX = 9, h = fs + 12;
    fillRR(g, x, y, tw + padX * 2, h, h / 2, bg || "rgba(255,255,255,0.92)");
    txt(g, text, x + padX, y + h - 7, fs, fg || "#334155", "700", "left");
    return tw + padX * 2;
  }
  function tagRight(g, text, right, y, bg, fg, size) {
    var fs = size || 12;
    g.font = "700 " + fs + "px " + FONT;
    var tw = g.measureText(text).width;
    var wd = tw + 18;
    tag(g, text, right - wd, y, bg, fg, size);
    return wd;
  }

  /* ---------- 公共小图元 ---------- */
  function drawCloud(g, x, y, s) {
    g.save();
    g.fillStyle = "rgba(255,255,255,0.9)";
    g.beginPath();
    g.arc(x, y, 12 * s, 0, Math.PI * 2);
    g.arc(x + 14 * s, y - 5 * s, 15 * s, 0, Math.PI * 2);
    g.arc(x + 30 * s, y, 11 * s, 0, Math.PI * 2);
    g.fill();
    g.fillRect(x - 9 * s, y, 46 * s, 10 * s);
    g.restore();
  }
  function drawBird(g, x, y, s, color, phase) {
    var flap = Math.sin(AT * 7 + phase) * s * 0.5;
    g.save();
    g.strokeStyle = color || "#334155";
    g.lineWidth = Math.max(1.4, s * 0.32);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - s, y - flap);
    g.quadraticCurveTo(x - s * 0.4, y - s * 0.5 - flap, x, y);
    g.quadraticCurveTo(x + s * 0.4, y - s * 0.5 - flap, x + s, y - flap);
    g.stroke();
    g.restore();
  }
  function drawTree(g, x, baseY, hgt, phase) {
    var sway = Math.sin(AT * 1.2 + phase) * 0.04;
    g.save();
    g.translate(x, baseY);
    g.rotate(sway);
    fillRR(g, -4, -hgt * 0.45, 8, hgt * 0.45, 3, "#7c4a1e");
    g.fillStyle = "#16a34a";
    g.beginPath(); g.arc(0, -hgt * 0.62, hgt * 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#22c55e";
    g.beginPath(); g.arc(-hgt * 0.2, -hgt * 0.5, hgt * 0.24, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(hgt * 0.2, -hgt * 0.52, hgt * 0.24, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#4ade80";
    g.beginPath(); g.arc(0, -hgt * 0.8, hgt * 0.22, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function drawFish(g, x, y, s, color, dir, phase) {
    g.save();
    g.translate(x, y + Math.sin(AT * 3 + phase) * 2);
    g.scale(dir * s, s);
    g.fillStyle = color;
    g.beginPath(); g.moveTo(-10, 0); g.lineTo(-19, -7); g.lineTo(-19, 7); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-2, -6); g.lineTo(3, -12); g.lineTo(6, -5); g.closePath(); g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.arc(6, -1.5, 2, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(6.5, -1.5, 1, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function drawEgret(g, x, baseY, s) {
    g.save();
    g.translate(x, baseY);
    g.scale(s, s);
    g.strokeStyle = "#475569";
    g.lineWidth = 1.8;
    g.lineCap = "round";
    g.beginPath(); g.moveTo(-3, -14); g.lineTo(-4, 0); g.stroke();
    g.beginPath(); g.moveTo(4, -14); g.lineTo(5, 0); g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.ellipse(0, -24, 15, 9, -0.18, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-12, -26); g.lineTo(-24, -20); g.lineTo(-12, -18); g.closePath(); g.fill();
    var bob = Math.sin(AT * 1.7) * 2;
    g.strokeStyle = "#ffffff";
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(9, -29); g.quadraticCurveTo(17 + bob, -42, 14 + bob, -56); g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.arc(14 + bob, -58, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f59e0b";
    g.beginPath(); g.moveTo(19 + bob, -59); g.lineTo(29 + bob, -56); g.lineTo(19 + bob, -54); g.closePath(); g.fill();
    g.fillStyle = "#0f172a";
    g.beginPath(); g.arc(16 + bob, -60, 1.2, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function drawCar(g, x, y, s, color) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    fillRR(g, -16, -10, 32, 12, 4, color);
    fillRR(g, -8, -16, 16, 9, 3, color);
    fillRR(g, -6, -14.5, 12, 6, 2, "#bae6fd");
    g.fillStyle = "#1e293b";
    g.beginPath(); g.arc(-9, 2.5, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(9, 2.5, 4, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  /* ============================================================
     1. humanImpact：分析人类活动对生态环境的影响
     ============================================================ */
  DEMOS.humanImpact = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='humanImpact-canvas' class='demo-canvas' aria-label='调节人口、森林砍伐、污染排放和治理投入，观察森林、空气、水质和生物多样性变化'></canvas>" +
        "<div class='demo-controls'>" +
          H.range("humanImpact-pop", "人口压力", 0, 100, 1, 55, "%") +
          H.range("humanImpact-deforest", "森林砍伐", 0, 100, 1, 45, "%") +
          H.range("humanImpact-pollution", "污染排放", 0, 100, 1, 55, "%") +
          H.range("humanImpact-govern", "治理投入", 0, 100, 1, 20, "%") +
          "<div class='btn-row' style='flex:0 0 auto;align-self:flex-end'>" +
            "<button type='button' class='btn btn-primary btn-sm' id='humanImpact-play'>播放 10 年变迁</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='humanImpact-reset'>恢复初始</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' id='humanImpact-readout'></div>" +
        "<div class='demo-note' id='humanImpact-note'></div>" +
      "</div>";

    var canvas = H.$("#humanImpact-canvas", container);
    var readout = H.$("#humanImpact-readout", container);
    var noteEl = H.$("#humanImpact-note", container);
    var playBtn = H.$("#humanImpact-play", container);
    var resetBtn = H.$("#humanImpact-reset", container);
    var inp = {
      pop: H.$("#humanImpact-pop", container),
      deforest: H.$("#humanImpact-deforest", container),
      pollution: H.$("#humanImpact-pollution", container),
      govern: H.$("#humanImpact-govern", container)
    };
    var outs = {
      pop: H.$("#humanImpact-pop-out", container),
      deforest: H.$("#humanImpact-deforest-out", container),
      pollution: H.$("#humanImpact-pollution-out", container),
      govern: H.$("#humanImpact-govern-out", container)
    };
    var DEFAULT = { pop: 55, deforest: 45, pollution: 55, govern: 20 };
    var TL = [
      { t: 0, pop: 55, deforest: 45, pollution: 55, govern: 20 },
      { t: 0.35, pop: 75, deforest: 80, pollution: 85, govern: 15 },
      { t: 0.55, pop: 82, deforest: 88, pollution: 90, govern: 20 },
      { t: 1, pop: 72, deforest: 25, pollution: 22, govern: 85 }
    ];
    var vals = { pop: DEFAULT.pop, deforest: DEFAULT.deforest, pollution: DEFAULT.pollution, govern: DEFAULT.govern };
    var timeline = { on: false, t: 0, active: false };
    var t = 0, last = 0, raf = 0, alive = true, lastUi = -1;

    function metrics(v) {
      var forest = clamp(95 - 0.75 * v.deforest - 0.15 * v.pop + 0.30 * v.govern, 5, 95);
      var air = clamp(100 - 1.0 * v.pollution * (0.55 + 0.45 * v.pop / 100) + 0.50 * v.govern, 5, 100);
      var water = clamp(100 - 1.05 * v.pollution * (0.5 + 0.5 * v.pop / 100) + 0.50 * v.govern, 5, 100);
      var bio = clamp(0.4 * forest + 0.22 * air + 0.22 * water + 0.16 * (100 - 0.6 * v.pop), 5, 100);
      return { forest: forest, air: air, water: water, bio: bio };
    }
    var m0 = metrics(DEFAULT);
    var disp = { forest: m0.forest, air: m0.air, water: m0.water, bio: m0.bio, pop: DEFAULT.pop, deforest: DEFAULT.deforest, pollution: DEFAULT.pollution, govern: DEFAULT.govern };

    function airGrade(v) { return v >= 80 ? "优" : v >= 60 ? "良" : v >= 40 ? "轻度污染" : "重度污染"; }
    function waterGrade(v) { return v >= 80 ? "清澈" : v >= 60 ? "一般" : v >= 40 ? "浑浊" : "黑臭"; }
    function bioGrade(v) { return v >= 80 ? "丰富" : v >= 60 ? "中等" : v >= 40 ? "较少" : "贫乏"; }
    function valColor(v) { return v >= 80 ? "#15803d" : v >= 55 ? "#b45309" : "#b91c1c"; }
    function noteText() {
      var m = metrics(vals);
      if (m.forest >= 78 && m.air >= 80 && m.water >= 80) return "森林茂密、空气清新、河水清澈，鸟和鱼都回来了。这说明：减少砍伐和污染、加大治理投入，人与自然可以和谐相处。";
      if (vals.deforest >= 65 && vals.pollution >= 65) return "大量砍伐森林、排放污染：森林变稀、河水变浑，鸟和鱼都少了。只顾眼前发展，生态会付出代价。";
      if (vals.pollution >= 70) return "污染排放太多、治理跟不上：空气变差、河水变浑、生物多样性下降。提高治理投入，才能慢慢改善。";
      if (vals.deforest >= 65) return "森林被大量砍伐：水土流失、生物失去家园，森林覆盖率下降。减少砍伐、植树造林，森林才能慢慢恢复。";
      if (vals.pop >= 75) return "人口增长会加大资源消耗和环境压力。推广清洁能源、提高资源利用率，可以减轻这种压力。";
      if (vals.deforest <= 20 && vals.pollution <= 25 && vals.govern >= 45) return "砍伐少、污染少、治理投入多：森林在恢复，空气和水更干净，生物多样性也在回升。";
      return "人类活动既可能破坏生态，也能通过植树造林、治理污染来修复生态。拖动滑块，看看森林、空气、水质和生物多样性怎样变化。";
    }

    function writeOutputs() {
      outs.pop.textContent = Math.round(vals.pop) + "%";
      outs.deforest.textContent = Math.round(vals.deforest) + "%";
      outs.pollution.textContent = Math.round(vals.pollution) + "%";
      outs.govern.textContent = Math.round(vals.govern) + "%";
    }
    function setDisabled(off) {
      inp.pop.disabled = off;
      inp.deforest.disabled = off;
      inp.pollution.disabled = off;
      inp.govern.disabled = off;
    }
    function applyVals(v) {
      vals = { pop: v.pop, deforest: v.deforest, pollution: v.pollution, govern: v.govern };
      inp.pop.value = Math.round(vals.pop);
      inp.deforest.value = Math.round(vals.deforest);
      inp.pollution.value = Math.round(vals.pollution);
      inp.govern.value = Math.round(vals.govern);
      writeOutputs();
    }
    function timelineVals(k) {
      var a = TL[0], b = TL[TL.length - 1];
      for (var i = 0; i < TL.length - 1; i++) {
        if (k >= TL[i].t && k <= TL[i + 1].t) { a = TL[i]; b = TL[i + 1]; break; }
      }
      var u = b.t === a.t ? 0 : clamp((k - a.t) / (b.t - a.t), 0, 1);
      return { pop: a.pop + (b.pop - a.pop) * u, deforest: a.deforest + (b.deforest - a.deforest) * u, pollution: a.pollution + (b.pollution - a.pollution) * u, govern: a.govern + (b.govern - a.govern) * u };
    }
    function syncReadout() {
      var f = Math.round(disp.forest), a = Math.round(disp.air), wq = Math.round(disp.water), b = Math.round(disp.bio);
      readout.innerHTML =
        "<div class='readout-item'><div class='readout-label'>森林覆盖率</div><div class='readout-value' style='color:" + valColor(f) + "'>" + f + "<small>%</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>空气质量</div><div class='readout-value' style='color:" + valColor(a) + "'>" + a + "<small> " + airGrade(a) + "</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>水质</div><div class='readout-value' style='color:" + valColor(wq) + "'>" + wq + "<small> " + waterGrade(wq) + "</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>生物多样性</div><div class='readout-value' style='color:" + valColor(b) + "'>" + b + "<small> " + bioGrade(b) + "</small></div></div>";
    }
    function syncNote() { noteEl.textContent = noteText(); }

    /* ---------- 画面 ---------- */
    function drawImpact(g, w, h) {
      var d = disp;
      var airK = clamp(d.air / 100, 0, 1);
      var forestK = clamp(d.forest / 100, 0, 1);
      var waterK = clamp(d.water / 100, 0, 1);
      var popK = clamp(d.pop / 100, 0, 1);
      var sky = g.createLinearGradient(0, 0, 0, 204);
      sky.addColorStop(0, mixColor("#8f9aa3", "#7dd3fc", airK));
      sky.addColorStop(0.7, mixColor("#b3aa93", "#e0f2fe", airK));
      sky.addColorStop(1, mixColor("#c7b89a", "#f0f9ff", airK));
      g.fillStyle = sky;
      g.fillRect(0, 0, w, 204);
      if (airK < 0.85) {
        g.fillStyle = "rgba(170,150,110," + (0.34 * (1 - airK)).toFixed(2) + ")";
        g.fillRect(0, 0, w, 204);
      }
      drawSun(g, w - 40, 46, 14, 0.3 + 0.6 * airK, t);
      g.save();
      g.globalAlpha = 0.25 + 0.65 * airK;
      drawCloud(g, w * 0.36 + Math.sin(t * 0.2) * 6, 56, 0.7);
      drawCloud(g, w * 0.68 + Math.sin(t * 0.16 + 1) * 5, 82, 0.45);
      g.restore();
      /* 远山 */
      g.fillStyle = mixColor("#a59a7c", "#86efac", clamp(0.2 + 0.8 * forestK, 0, 1));
      g.beginPath();
      g.moveTo(0, 198);
      g.quadraticCurveTo(w * 0.28, 156, w * 0.55, 188);
      g.quadraticCurveTo(w * 0.8, 204, w, 176);
      g.lineTo(w, 360); g.lineTo(0, 360); g.closePath(); g.fill();
      /* 地面 */
      var gg = g.createLinearGradient(0, 196, 0, 360);
      gg.addColorStop(0, mixColor("#a3946f", "#65a30d", forestK));
      gg.addColorStop(1, mixColor("#7c6f52", "#3f6212", forestK));
      g.fillStyle = gg;
      g.fillRect(0, 204, w, 156);
      g.beginPath();
      g.moveTo(0, 212);
      g.quadraticCurveTo(w * 0.5, 198, w, 212);
      g.lineTo(w, 204); g.lineTo(0, 204); g.closePath();
      g.fillStyle = gg; g.fill();

      /* 城市楼房（人口） */
      var bN = clamp(Math.round(1.5 + popK * 3.5), 1, 4);
      var slots = [
        { x: w * 0.02, w: w * 0.075, h: 44, c: "#94a3b8" },
        { x: w * 0.10, w: w * 0.072, h: 60, c: "#64748b" },
        { x: w * 0.177, w: w * 0.074, h: 50, c: "#cbd5e1" },
        { x: w * 0.255, w: w * 0.068, h: 66, c: "#94a3b8" }
      ];
      for (var i = 0; i < bN; i++) {
        var b = slots[i];
        fillRR(g, b.x, 206 - b.h, b.w, b.h, 3, b.c);
        for (var r = 0; r < Math.floor(b.h / 14); r++) {
          for (var c = 0; c < 2; c++) {
            var lit = ((i * 5 + r * 3 + c * 7) % 4) < 2;
            fillRR(g, b.x + b.w * 0.18 + c * b.w * 0.44, 206 - b.h + 8 + r * 13, b.w * 0.24, 6, 1.2, lit ? "#fde68a" : "rgba(255,255,255,0.32)");
          }
        }
      }
      /* 工厂 */
      var fx = w * 0.355, fw = Math.min(52, w * 0.17);
      var ch1 = fx + 9, ch2 = fx + fw - 16;
      fillRR(g, fx, 206 - 24, fw, 24, 3, "#64748b");
      fillRR(g, fx - 2, 206 - 28, fw + 4, 6, 2, "#475569");
      g.fillStyle = "#475569";
      g.fillRect(ch1, 206 - 24 - 24, 8, 26);
      g.fillRect(ch2, 206 - 24 - 30, 8, 32);
      g.fillStyle = "#94a3b8";
      g.fillRect(ch1 - 1, 206 - 24 - 26, 10, 4);
      g.fillRect(ch2 - 1, 206 - 24 - 32, 10, 4);
      fillRR(g, fx + 6, 206 - 18, 8, 8, 1.5, "#fde68a");
      fillRR(g, fx + 20, 206 - 18, 8, 8, 1.5, "#fde68a");
      fillRR(g, fx + 34, 206 - 18, 8, 8, 1.5, "rgba(255,255,255,0.35)");
      /* 马路与汽车 */
      g.fillStyle = "#475569";
      g.fillRect(0, 210, w * 0.53, 16);
      g.fillStyle = "rgba(255,255,255,0.55)";
      for (var dsh = 0; dsh < 6; dsh++) g.fillRect(6 + dsh * 26, 217, 12, 2);
      var carN = clamp(1 + Math.round(popK * 3), 1, 4);
      for (var car = 0; car < carN; car++) {
        var cxx = ((t * (22 + car * 7) + car * 52) % (w * 0.53 + 50)) - 25;
        drawCar(g, cxx, 216 + (car % 2) * 4, 0.62, car % 2 ? "#3b82f6" : "#ef4444");
      }
      /* 河流 */
      var rivTop = 284;
      var waterCol = mixColor("#8a7a52", "#38bdf8", waterK);
      g.fillStyle = waterCol;
      g.beginPath();
      g.moveTo(0, rivTop + 4);
      for (var rx = 0; rx <= w + 8; rx += 8) g.lineTo(rx, rivTop + Math.sin(rx * 0.045 + t * 1.4) * 4 + Math.sin(rx * 0.09 - t * 1.1) * 2);
      g.lineTo(w, 330); g.lineTo(0, 330); g.closePath(); g.fill();
      g.save();
      g.globalAlpha = 0.32;
      g.strokeStyle = "#ffffff";
      g.lineWidth = 1.6;
      g.lineCap = "round";
      for (var wv = 0; wv < 5; wv++) {
        var wy = rivTop + 14 + wv * 7;
        var wxx = ((t * 18 + wv * 53) % (w + 60)) - 30;
        g.beginPath();
        g.moveTo(wxx, wy);
        g.quadraticCurveTo(wxx + 12, wy - 2, wxx + 24, wy);
        g.stroke();
      }
      g.restore();
      var fishN = clamp(Math.round((d.bio / 26) * (0.2 + 0.8 * waterK)), 0, 4);
      var fishCols = ["#fbbf24", "#f97316", "#fde047", "#fb7185"];
      for (var f = 0; f < fishN; f++) {
        var fxx = ((t * (14 + f * 4) + f * 70) % (w + 40)) - 20;
        var fyy = 297 + (f % 3) * 9 + Math.sin(t * 2 + f) * 2;
        drawFish(g, fxx, fyy, 0.68, fishCols[f % fishCols.length], 1, f);
      }
      /* 森林 */
      var fSlots = [];
      for (var bk = 0; bk < 6; bk++) fSlots.push({ x: w * (0.56 + bk * 0.072), base: 220 + (bk % 2) * 4, h: 34 + (bk % 3) * 4 });
      for (var fr = 0; fr < 7; fr++) fSlots.push({ x: w * (0.545 + fr * 0.066), base: 242 + (fr % 2) * 5, h: 40 + (fr % 3) * 5 });
      var treeN = clamp(Math.round(forestK * 13), 1, 13);
      for (var tr = 0; tr < treeN; tr++) {
        var ts = fSlots[tr];
        drawTree(g, ts.x, ts.base, ts.h, tr * 1.2);
      }
      var stumpN = clamp(Math.round(clamp(d.deforest / 100, 0, 1) * 4), 0, 5);
      for (var st = 0; st < stumpN; st++) {
        var idx = 12 - st;
        if (idx < treeN) continue;
        var ss = fSlots[idx];
        fillRR(g, ss.x - 3.5, ss.base - 10, 7, 10, 2, "#8b5a2b");
        g.fillStyle = "#c49a6c";
        g.beginPath(); g.ellipse(ss.x, ss.base - 10, 3.5, 1.8, 0, 0, Math.PI * 2); g.fill();
      }
      /* 烟尘 */
      var smokeP = clamp(d.pollution / 100 * (1 - 0.5 * d.govern / 100), 0, 1);
      var smokeN = Math.round(smokeP * 11);
      for (var sm = 0; sm < smokeN; sm++) {
        var chimneyX = sm % 2 === 0 ? ch1 + 4 : ch2 + 4;
        var chimneyTop = sm % 2 === 0 ? 158 : 152;
        var ph = (t * 0.3 + sm * 0.17) % 1;
        var sx = chimneyX + Math.sin(ph * 5 + sm) * 7 + ph * 22;
        var sy = chimneyTop - ph * 62;
        var sr = 3.5 + ph * 11;
        g.save();
        g.globalAlpha = (0.55 - 0.38 * ph) * (0.45 + 0.55 * smokeP);
        g.fillStyle = mixColor("#94a3b8", "#6b6455", 1 - airK);
        g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      /* 鸟 */
      var birdN = d.bio >= 32 ? clamp(Math.round((d.bio - 20) / 20), 1, 4) : 0;
      for (var bd = 0; bd < birdN; bd++) {
        var bxg = ((t * (18 + bd * 4) + bd * 90) % (w + 40)) - 20;
        var byg = 62 + bd * 15 + Math.sin(t * 2 + bd) * 4;
        drawBird(g, bxg, byg, 5.2 - bd * 0.3, "#334155", t + bd);
      }
      /* 标签 */
      tag(g, "空气 " + Math.round(d.air) + " " + airGrade(d.air), 12, 10, "rgba(255,255,255,0.93)", "#334155", 12);
      tagRight(g, "森林 " + Math.round(d.forest) + "%", w - 12, 10, "rgba(255,255,255,0.93)", "#334155", 12);
      tag(g, "水质 " + Math.round(d.water) + " " + waterGrade(d.water), 12, 332, "rgba(255,255,255,0.93)", "#334155", 12);
      if (timeline.active) tagRight(g, "第 " + Math.round(timeline.t * 10) + " 年", w - 12, 332, "#0f172a", "#ffffff", 12);
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      drawImpact(g, w, h);
    }
    var canvasObj = H.fitCanvas(canvas, draw, 360);

    function onSlider() {
      if (timeline.on) {
        timeline.on = false;
        timeline.active = false;
        playBtn.textContent = "播放 10 年变迁";
        setDisabled(false);
      }
      timeline.on = false;
      timeline.active = false;
      vals = { pop: Number(inp.pop.value), deforest: Number(inp.deforest.value), pollution: Number(inp.pollution.value), govern: Number(inp.govern.value) };
      writeOutputs();
      syncReadout();
      syncNote();
      canvasObj.redraw();
    }
    inp.pop.addEventListener("input", onSlider);
    inp.deforest.addEventListener("input", onSlider);
    inp.pollution.addEventListener("input", onSlider);
    inp.govern.addEventListener("input", onSlider);

    playBtn.addEventListener("click", function () {
      if (timeline.on) {
        timeline.on = false;
        timeline.active = false;
        playBtn.textContent = "播放 10 年变迁";
        setDisabled(false);
        syncReadout();
        syncNote();
        canvasObj.redraw();
        return;
      }
      timeline.on = true;
      timeline.active = true;
      timeline.t = 0;
      setDisabled(true);
      playBtn.textContent = "停止播放";
      applyVals(timelineVals(0));
      syncReadout();
      syncNote();
      canvasObj.redraw();
    });
    resetBtn.addEventListener("click", function () {
      timeline.on = false;
      timeline.active = false;
      timeline.t = 0;
      playBtn.textContent = "播放 10 年变迁";
      setDisabled(false);
      applyVals(DEFAULT);
      syncReadout();
      syncNote();
      canvasObj.redraw();
    });

    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      t += dt;
      AT = t;
      if (timeline.on) {
        timeline.t = Math.min(1, timeline.t + dt / 12);
        applyVals(timelineVals(timeline.t));
        if (timeline.t >= 1) {
          timeline.on = false;
          timeline.active = true;
          setDisabled(false);
          playBtn.textContent = "播放 10 年变迁";
          syncReadout();
          syncNote();
        }
      }
      var m = metrics(vals);
      var k = Math.min(1, dt * 4);
      disp.forest += (m.forest - disp.forest) * k;
      disp.air += (m.air - disp.air) * k;
      disp.water += (m.water - disp.water) * k;
      disp.bio += (m.bio - disp.bio) * k;
      disp.pop += (vals.pop - disp.pop) * k;
      disp.deforest += (vals.deforest - disp.deforest) * k;
      disp.pollution += (vals.pollution - disp.pollution) * k;
      disp.govern += (vals.govern - disp.govern) * k;
      if (t - lastUi > 0.12) {
        lastUi = t;
        syncReadout();
        syncNote();
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    applyVals(DEFAULT);
    syncReadout();
    syncNote();
    last = performance.now();
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     2. ecoSecurity：维护生态安全
     ============================================================ */
  DEMOS.ecoSecurity = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='ecoSecurity-canvas' class='demo-canvas' aria-label='选择植树造林、保护湿地、垃圾分类、清洁能源、减少污染等绿色行动，观察生态安全指数回升'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex-basis:100%'>" +
            "<div class='control-head'><span>点一下加入绿色行动，再点取消</span><output id='ecoSecurity-count-out'>0 / 5 项</output></div>" +
            "<div class='btn-row' id='ecoSecurity-btns'>" +
              "<button type='button' class='btn btn-soft btn-sm' data-eco-action='tree' aria-pressed='false' style='flex:1 1 28%;min-width:70px'>植树造林</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-eco-action='wetland' aria-pressed='false' style='flex:1 1 28%;min-width:70px'>保护湿地</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-eco-action='sort' aria-pressed='false' style='flex:1 1 28%;min-width:70px'>垃圾分类</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-eco-action='clean' aria-pressed='false' style='flex:1 1 28%;min-width:70px'>清洁能源</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-eco-action='reduce' aria-pressed='false' style='flex:1 1 28%;min-width:70px'>减少污染</button>" +
            "</div>" +
          "</div>" +
          "<button type='button' class='btn btn-soft btn-sm' id='ecoSecurity-reset'>回到起点</button>" +
        "</div>" +
        "<div class='readout' id='ecoSecurity-readout'></div>" +
        "<div class='demo-note' id='ecoSecurity-note'></div>" +
      "</div>";

    var canvas = H.$("#ecoSecurity-canvas", container);
    var readout = H.$("#ecoSecurity-readout", container);
    var noteEl = H.$("#ecoSecurity-note", container);
    var countOut = H.$("#ecoSecurity-count-out", container);
    var resetBtn = H.$("#ecoSecurity-reset", container);
    var actionBtns = H.$$("[data-eco-action]", container);

    var ACTIONS = [
      { id: "tree", name: "植树造林" },
      { id: "wetland", name: "保护湿地" },
      { id: "sort", name: "垃圾分类" },
      { id: "clean", name: "清洁能源" },
      { id: "reduce", name: "减少污染" }
    ];
    var on = { tree: false, wetland: false, sort: false, clean: false, reduce: false };
    var prog = { tree: 0, wetland: 0, sort: 0, clean: 0, reduce: 0 };
    var index = 25;
    var t = 0, last = 0, raf = 0, alive = true, lastUi = -1;

    function countOn() {
      var c = 0;
      for (var i = 0; i < ACTIONS.length; i++) if (on[ACTIONS[i].id]) c++;
      return c;
    }
    function missingActions() {
      var arr = [];
      for (var i = 0; i < ACTIONS.length; i++) if (!on[ACTIONS[i].id]) arr.push(ACTIONS[i].name);
      return arr;
    }
    function gradeInfo(v) {
      if (v >= 90) return { text: "生态安全", color: "#15803d" };
      if (v >= 70) return { text: "比较安全", color: "#15803d" };
      if (v >= 45) return { text: "正在改善", color: "#b45309" };
      return { text: "生态脆弱", color: "#b91c1c" };
    }
    function noteText() {
      var count = countOn();
      if (count === 0) return "眼下的环境：山坡光秃、水面发浑、工厂冒着黑烟，地上还有垃圾。点上面的绿色行动，把生态一点一点修回来。";
      if (count === 5) return "五项行动全部到位：山更绿、水更清、空气更干净，鸟和鱼都回来了。生态安全是国家安全的重要组成部分，维护生态安全需要每个人从身边的小事做起。";
      var done = [];
      if (on.tree) done.push("植树造林让山坡重新变绿");
      if (on.wetland) done.push("湿地恢复后水鸟和鱼回来了");
      if (on.sort) done.push("垃圾分类让地面干净了");
      if (on.clean) done.push("清洁能源减少了烟雾");
      if (on.reduce) done.push("减少污染让水面慢慢变清");
      var missing = missingActions();
      var tail = "还可以试试：" + missing.slice(0, 2).join("、") + (missing.length > 2 ? " 等" : "") + "。";
      return "你已经做到 " + count + " 项：" + done.join("；") + "。" + tail + "每多一项行动，生态安全指数都会回升。";
    }
    function syncReadout() {
      var c = countOn();
      var gi = gradeInfo(Math.round(index));
      var missing = missingActions();
      readout.innerHTML =
        "<div class='readout-item'><div class='readout-label'>生态安全指数</div><div class='readout-value' style='color:" + gi.color + "'>" + Math.round(index) + "<small> / 100</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>生态状态</div><div class='readout-value' style='font-size:15px;color:" + gi.color + "'>" + gi.text + "</div></div>" +
        "<div class='readout-item'><div class='readout-label'>绿色行动</div><div class='readout-value'>" + c + "<small> / 5 项</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>还可以试试</div><div class='readout-value' style='font-size:15px'>" + (missing.length ? missing[0] + (missing.length > 1 ? " 等" : "") : "全部做到了") + "</div></div>";
    }
    function syncUI() {
      for (var i = 0; i < actionBtns.length; i++) {
        var id = actionBtns[i].getAttribute("data-eco-action");
        setPressed(actionBtns[i], on[id]);
      }
      countOut.textContent = countOn() + " / 5 项";
      syncReadout();
      noteEl.textContent = noteText();
    }

    function drawTurbine(g, x, baseY, hgt, alpha) {
      g.save();
      g.globalAlpha = alpha;
      g.strokeStyle = "#e2e8f0";
      g.lineWidth = 3.2;
      g.lineCap = "round";
      g.beginPath(); g.moveTo(x, baseY); g.lineTo(x, baseY - hgt); g.stroke();
      g.fillStyle = "#f8fafc";
      g.beginPath(); g.arc(x, baseY - hgt, 4, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#f8fafc";
      g.lineWidth = 2.8;
      for (var b = 0; b < 3; b++) {
        var a = t * 2.2 + b * Math.PI * 2 / 3;
        g.beginPath();
        g.moveTo(x, baseY - hgt);
        g.lineTo(x + Math.cos(a) * 15, baseY - hgt + Math.sin(a) * 15);
        g.stroke();
      }
      g.restore();
    }

    function drawSecurity(g, w, h) {
      var cleanK = clamp((index - 25) / 75, 0, 1);
      var greenK = clamp(0.22 + 0.5 * prog.tree + 0.22 * prog.wetland + 0.16 * prog.clean, 0, 1);
      var waterK = clamp(0.18 + 0.42 * prog.wetland + 0.36 * prog.reduce + 0.12 * prog.sort, 0, 1);
      /* 天空 */
      var sky = g.createLinearGradient(0, 0, 0, 200);
      sky.addColorStop(0, mixColor("#8f9aa3", "#7dd3fc", cleanK));
      sky.addColorStop(0.7, mixColor("#b3aa93", "#e0f2fe", cleanK));
      sky.addColorStop(1, mixColor("#c7b89a", "#f0f9ff", cleanK));
      g.fillStyle = sky;
      g.fillRect(0, 0, w, 200);
      if (cleanK < 0.9) {
        g.fillStyle = "rgba(170,150,110," + (0.3 * (1 - cleanK)).toFixed(2) + ")";
        g.fillRect(0, 0, w, 200);
      }
      drawSun(g, w - 36, 42, 13, 0.35 + 0.65 * cleanK, t);
      g.save();
      g.globalAlpha = 0.25 + 0.65 * cleanK;
      drawCloud(g, w * 0.35 + Math.sin(t * 0.2) * 6, 54, 0.65);
      g.restore();
      /* 远山 */
      g.fillStyle = mixColor("#a59a7c", "#86efac", greenK);
      g.beginPath();
      g.moveTo(0, 190);
      g.quadraticCurveTo(w * 0.28, 142, w * 0.56, 182);
      g.quadraticCurveTo(w * 0.8, 200, w, 162);
      g.lineTo(w, 360); g.lineTo(0, 360); g.closePath(); g.fill();
      /* 地面 */
      var gg = g.createLinearGradient(0, 188, 0, 360);
      gg.addColorStop(0, mixColor("#a3946f", "#86c93c", greenK));
      gg.addColorStop(1, mixColor("#7c6f52", "#3f6212", greenK));
      g.fillStyle = gg;
      g.fillRect(0, 196, w, 164);
      /* 风力发电机 */
      if (prog.clean > 0.02) {
        drawTurbine(g, w * 0.20, 186, 58, prog.clean);
        drawTurbine(g, w * 0.37, 194, 68, prog.clean);
      }
      /* 工厂 */
      var fx = w * 0.56, fw = Math.min(46, w * 0.15);
      var fTop = 196 - 24;
      fillRR(g, fx, fTop, fw, 24, 3, "#64748b");
      fillRR(g, fx - 2, fTop - 4, fw + 4, 6, 2, "#475569");
      var chX = fx + 8;
      g.fillStyle = "#475569";
      g.fillRect(chX, fTop - 28, 8, 30);
      g.fillStyle = "#94a3b8";
      g.fillRect(chX - 1, fTop - 30, 10, 4);
      fillRR(g, fx + fw - 18, fTop + 7, 8, 8, 1.5, "#fde68a");
      fillRR(g, fx + fw - 30, fTop + 7, 8, 8, 1.5, "#fde68a");
      /* 树木 */
      var treeSlots = [
        { x: 0.79, base: 226, h: 36 },
        { x: 0.885, base: 230, h: 40 },
        { x: 0.72, base: 236, h: 38 },
        { x: 0.95, base: 240, h: 42 },
        { x: 0.83, base: 246, h: 44 },
        { x: 0.76, base: 250, h: 42 }
      ];
      var treeN = 1 + Math.round(5 * prog.tree);
      for (var i = 0; i < treeN; i++) {
        var ts = treeSlots[i % treeSlots.length];
        drawTree(g, w * ts.x, ts.base, ts.h, i * 1.1);
      }
      /* 太阳能板 */
      if (prog.clean > 0.02) {
        for (var sp = 0; sp < 2; sp++) {
          var sx = w * (0.47 + sp * 0.095), sy = 250 + sp * 10;
          g.save();
          g.globalAlpha = prog.clean;
          g.strokeStyle = "#64748b";
          g.lineWidth = 2;
          g.beginPath(); g.moveTo(sx + 9, sy + 13); g.lineTo(sx + 9, sy + 23); g.stroke();
          g.fillStyle = "#1d4ed8";
          g.beginPath();
          g.moveTo(sx, sy); g.lineTo(sx + 20, sy); g.lineTo(sx + 17, sy + 12); g.lineTo(sx - 3, sy + 12);
          g.closePath(); g.fill();
          g.strokeStyle = "rgba(255,255,255,0.6)";
          g.lineWidth = 1;
          g.beginPath(); g.moveTo(sx + 7, sy); g.lineTo(sx + 4, sy + 12); g.stroke();
          g.beginPath(); g.moveTo(sx + 14, sy); g.lineTo(sx + 11, sy + 12); g.stroke();
          g.restore();
        }
      }
      /* 湿地 */
      var px = w * 0.26, py = 304;
      var rx = w * (0.12 + 0.10 * prog.wetland);
      var ry = 17 + 8 * prog.wetland;
      g.fillStyle = "rgba(94,80,48,0.35)";
      g.beginPath(); g.ellipse(px, py + 2, rx + 5, ry + 4, 0, 0, Math.PI * 2); g.fill();
      var pondCol = mixColor("#8a7a52", "#38bdf8", waterK);
      g.fillStyle = pondCol;
      g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.save();
      g.globalAlpha = 0.35;
      g.strokeStyle = "#ffffff";
      g.lineWidth = 1.4;
      for (var rp = 0; rp < 3; rp++) {
        var ryy = py + 4 + rp * 7;
        var rxx = px + Math.sin(t * 1.2 + rp) * rx * 0.25 - rx * 0.35;
        g.beginPath();
        g.moveTo(rxx, ryy);
        g.quadraticCurveTo(rxx + rx * 0.2, ryy - 2, rxx + rx * 0.4, ryy);
        g.stroke();
      }
      g.restore();
      /* 荷叶与鱼 */
      if (prog.wetland > 0.3) {
        g.save();
        g.globalAlpha = clamp((prog.wetland - 0.3) / 0.4, 0, 1);
        g.fillStyle = "#22c55e";
        g.beginPath(); g.ellipse(px - rx * 0.32, py + ry * 0.22, 9, 3.4, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(px + rx * 0.38, py - ry * 0.18, 7, 2.8, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      if (prog.wetland > 0.5) {
        g.save();
        g.globalAlpha = clamp((prog.wetland - 0.5) / 0.4, 0, 1);
        var fa = Math.sin(t * 0.9) * rx * 0.3;
        drawFish(g, px + fa, py + 2, 0.52, "#fbbf24", Math.cos(t * 0.9) >= 0 ? 1 : -1, 0);
        drawFish(g, px - fa * 0.6 + rx * 0.15, py + 12, 0.44, "#f87171", Math.cos(t * 0.9 + 2) >= 0 ? 1 : -1, 1.5);
        g.restore();
      }
      /* 芦苇 */
      if (prog.wetland > 0.08) {
        var reedN = Math.round(prog.wetland * 6);
        for (var rd = 0; rd < reedN; rd++) {
          var rxx2 = px - rx * 0.78 + (reedN === 1 ? rx * 0.78 : rd * (rx * 1.56) / (reedN - 1));
          var rbase = py - ry * 0.42 + (rd % 2) * 4;
          var rh = 24 + (rd % 3) * 7;
          var rsway = Math.sin(t * 1.6 + rd) * 5;
          g.strokeStyle = rd % 2 ? "#4d7c0f" : "#65a30d";
          g.lineWidth = 2;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(rxx2, rbase);
          g.quadraticCurveTo(rxx2 + rsway * 0.5, rbase - rh * 0.6, rxx2 + rsway, rbase - rh);
          g.stroke();
          if (rd % 2 === 0) fillRR(g, rxx2 + rsway - 2.5, rbase - rh - 9, 5, 11, 2.5, "#92400e");
        }
      }
      /* 水鸟 */
      if (prog.wetland > 0.65) {
        g.save();
        g.globalAlpha = clamp((prog.wetland - 0.65) / 0.3, 0, 1);
        drawEgret(g, px + rx * 0.62, py - ry * 0.55, 0.5);
        g.restore();
      }
      /* 垃圾 */
      var litter = [
        { x: 0.44, y: 296, c: "#e2e8f0", bottle: false },
        { x: 0.53, y: 312, c: "#93c5fd", bottle: true },
        { x: 0.61, y: 292, c: "#fef3c7", bottle: false },
        { x: 0.69, y: 316, c: "#e2e8f0", bottle: true },
        { x: 0.47, y: 326, c: "#fca5a5", bottle: false },
        { x: 0.59, y: 338, c: "#e2e8f0", bottle: false },
        { x: 0.66, y: 302, c: "#93c5fd", bottle: true }
      ];
      var litterN = Math.round((1 - prog.sort) * 7);
      for (var li = 0; li < litterN; li++) {
        var lt = litter[li];
        var lx = w * lt.x, ly = lt.y;
        if (lt.bottle) {
          fillRR(g, lx - 2.5, ly - 5, 5, 10, 2, lt.c);
          g.fillStyle = "#64748b";
          g.fillRect(lx - 1.5, ly - 7, 3, 2);
        } else {
          g.save();
          g.translate(lx, ly);
          g.rotate(0.4);
          fillRR(g, -5, -3.5, 10, 7, 1, lt.c);
          g.restore();
        }
      }
      /* 分类垃圾桶 */
      if (prog.sort > 0.03) {
        var binCols = ["#16a34a", "#2563eb", "#64748b"];
        for (var bn = 0; bn < 3; bn++) {
          var bx0 = w * 0.50 + bn * w * 0.047;
          g.save();
          g.globalAlpha = prog.sort;
          fillRR(g, bx0, 321, 12, 17, 3, binCols[bn]);
          fillRR(g, bx0 - 1.5, 318.5, 15, 4, 2, mixColor(binCols[bn], "#000000", 0.25));
          g.fillStyle = "rgba(255,255,255,0.8)";
          g.fillRect(bx0 + 3.5, 326, 5, 2);
          g.restore();
        }
      }
      /* 烟尘 */
      var smokeP = clamp(1 - 0.72 * prog.reduce - 0.28 * prog.clean, 0, 1);
      var smokeN = Math.round(smokeP * 9);
      for (var sm = 0; sm < smokeN; sm++) {
        var ph = (t * 0.32 + sm * 0.19) % 1;
        var sx2 = chX + 4 + Math.sin(ph * 5 + sm) * 6 + ph * 20;
        var sy2 = fTop - 30 - ph * 58;
        var sr = 3.2 + ph * 10;
        g.save();
        g.globalAlpha = (0.52 - 0.36 * ph) * (0.5 + 0.5 * smokeP);
        g.fillStyle = mixColor("#94a3b8", "#6b6455", 1 - cleanK);
        g.beginPath(); g.arc(sx2, sy2, sr, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      /* 鸟 */
      var birdN = Math.min(4, Math.max(0, Math.round((index - 28) / 18)));
      for (var bd = 0; bd < birdN; bd++) {
        var bxg = ((t * (18 + bd * 4) + bd * 80) % (w + 40)) - 20;
        var byg = 56 + bd * 14 + Math.sin(t * 2 + bd) * 4;
        drawBird(g, bxg, byg, 5 - bd * 0.25, "#334155", t + bd);
      }
      /* 标签 */
      var gi = gradeInfo(Math.round(index));
      tag(g, "生态安全指数 " + Math.round(index), 12, 10, gi.color, "#ffffff", 12);
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      drawSecurity(g, w, h);
    }
    var canvasObj = H.fitCanvas(canvas, draw, 360);

    function toggleAction(id) {
      on[id] = !on[id];
      syncUI();
      canvasObj.redraw();
    }
    for (var i = 0; i < actionBtns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () { toggleAction(btn.getAttribute("data-eco-action")); });
      })(actionBtns[i]);
    }
    resetBtn.addEventListener("click", function () {
      for (var k in on) on[k] = false;
      syncUI();
      canvasObj.redraw();
    });

    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      t += dt;
      AT = t;
      var k = Math.min(1, dt * 3);
      for (var key in on) prog[key] += ((on[key] ? 1 : 0) - prog[key]) * k;
      var target = 25 + 15 * countOn();
      index += (target - index) * Math.min(1, dt * 2.4);
      if (t - lastUi > 0.12) {
        lastUi = t;
        syncReadout();
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    syncUI();
    last = performance.now();
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };
})();
