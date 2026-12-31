/* 小从同学的生物 · 第1章 生态系统 知识点动画（生物与环境、生态系统、生物圈、生态瓶） */
(function () {
  "use strict";
  var DEMOS = window.PHYSICS_DEMOS = window.PHYSICS_DEMOS || {};
  var H = window.DEMO_HELPERS;
  var FONT = '"Segoe UI", "Microsoft YaHei", "PingFang SC", sans-serif';
  var AT = 0; // 公共图元使用的动画时间（由各 demo 的循环更新）

  /* ---------------- 公共小工具 ---------------- */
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
      var r1 = r + 6, r2 = r + 13 + 3 * Math.sin(time * 2 + i);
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
  function drawDrops(g, w, top, bottom, amount, color, time, slant) {
    if (amount <= 0.02) return;
    g.save();
    g.globalAlpha = clamp(amount, 0, 1) * 0.7;
    g.strokeStyle = color || "#7dd3fc";
    g.lineWidth = 1.7;
    g.lineCap = "round";
    var span = Math.max(20, bottom - top);
    for (var i = 0; i < 18; i++) {
      var x = ((i * 53 + 17) % 97) / 97 * w + Math.sin(time * 0.7 + i) * 6;
      var y = top + ((time * (120 + (i % 4) * 28) + i * 37) % span);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - (slant || 2), y + 8);
      g.stroke();
    }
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

  /* ============================================================
     1. environment：生物与环境的相互作用
     ============================================================ */
  DEMOS.environment = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='environment-canvas' class='demo-canvas' aria-label='调节光照和水分，观察仙人掌、苔藓和鼠妇的状态'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex-basis:100%'>" +
            "<div class='control-head'><span>观察对象</span><output id='environment-scene-out'>仙人掌</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='environment-scene-cactus' data-env-scene='cactus' aria-pressed='true'>仙人掌</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='environment-scene-moss' data-env-scene='moss' aria-pressed='false'>苔藓</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='environment-scene-woodlouse' data-env-scene='woodlouse' aria-pressed='false'>鼠妇</button>" +
            "</div>" +
          "</div>" +
          H.range("environment-light", "光照强度", 0, 100, 1, 85, "%") +
          H.range("environment-water", "水分（湿度）", 0, 100, 1, 20, "%") +
          "<button type='button' class='btn btn-soft btn-sm' id='environment-reset'>恢复适宜环境</button>" +
        "</div>" +
        "<div class='readout'>" +
          "<div class='readout-item'><div class='readout-label'>适宜程度</div><div class='readout-value' id='environment-score'>100<small>%</small></div></div>" +
          "<div class='readout-item'><div class='readout-label'>生物状态</div><div class='readout-value' id='environment-state' style='font-size:15px'>状态很好</div></div>" +
        "</div>" +
        "<div class='demo-note' id='environment-note'></div>" +
      "</div>";

    var canvas = H.$("#environment-canvas", container);
    var lightInput = H.$("#environment-light", container);
    var waterInput = H.$("#environment-water", container);
    var lightOut = H.$("#environment-light-out", container);
    var waterOut = H.$("#environment-water-out", container);
    var sceneOut = H.$("#environment-scene-out", container);
    var scoreEl = H.$("#environment-score", container);
    var stateEl = H.$("#environment-state", container);
    var noteEl = H.$("#environment-note", container);
    var resetBtn = H.$("#environment-reset", container);
    var tabBtns = H.$$("[data-env-scene]", container);

    var SCENES = {
      cactus: { name: "仙人掌", place: "沙漠", light: 85, water: 20 },
      moss: { name: "苔藓", place: "阴湿墙角", light: 25, water: 85 },
      woodlouse: { name: "鼠妇", place: "选择区", light: 25, water: 85 }
    };
    var scene = "cactus";
    var vals = {
      cactus: { light: SCENES.cactus.light, water: SCENES.cactus.water },
      moss: { light: SCENES.moss.light, water: SCENES.moss.water },
      woodlouse: { light: SCENES.woodlouse.light, water: SCENES.woodlouse.water }
    };
    var light = vals.cactus.light;
    var water = vals.cactus.water;
    var t = 0, raf = 0, last = 0, alive = true;
    var bugs = [];

    function darkCount() {
      return Math.round(12 * clamp(0.5 + 0.5 * light / 100, 0.5, 0.95));
    }
    function evaluate() {
      var ls, ws;
      if (scene === "cactus") {
        ls = clamp((light - 20) / 55, 0, 1);
        ws = clamp(1 - Math.max(0, water - 25) / 45, 0, 1);
      } else if (scene === "moss") {
        ls = light < 8 ? 0.15 : clamp(1 - Math.max(0, light - 30) / 45, 0, 1);
        ws = clamp((water - 30) / 45, 0, 1);
      } else {
        ls = clamp(1 - light / 75, 0, 1);
        ws = clamp((water - 35) / 45, 0, 1);
      }
      return { ls: ls, ws: ws, score: Math.round(100 * (0.5 * ls + 0.5 * ws)) };
    }
    function stateText(score) {
      if (score >= 80) return "状态很好";
      if (score >= 60) return "还算适应";
      if (score >= 40) return "有点吃力";
      return "不太适应";
    }
    function stateColor(score) {
      if (score >= 80) return "#15803d";
      if (score >= 60) return "#b45309";
      if (score >= 40) return "#c2410c";
      return "#b91c1c";
    }
    function noteFor(e) {
      var dark = darkCount();
      if (scene === "cactus") {
        if (e.ws < 0.5) return "水太多啦！仙人掌的根怕涝，水多容易烂根。它适合干旱、阳光充足的环境。";
        if (e.ls < 0.5) return "光照不足，仙人掌的茎会变得细弱。它的叶退化成刺，能减少水分散失，肥厚的茎能储存水分。";
        return "仙人掌的叶退化成刺，能减少水分散失；肥厚的茎储存水分。它很适应干旱、光照强的沙漠环境。";
      }
      if (scene === "moss") {
        if (e.ls < 0.5) {
          if (light > 50) return "阳光太强了，苔藓容易失水干枯。它喜欢阴暗潮湿，常长在树干背阴面、墙角。";
          return "光线太暗，苔藓无法好好进行光合作用，会慢慢发黄。给它一点散射光更合适。";
        }
        if (e.ws < 0.5) return "太干燥了，苔藓的叶片会卷缩、发黄。它靠孢子繁殖，喜欢阴湿的环境。";
        return "苔藓喜欢阴暗潮湿，常长在树干背阴面、墙角。它的叶只有一层细胞，对空气污染也很敏感。";
      }
      if (e.ws < 0.5) return "环境太干燥，鼠妇会躁动不安、到处乱爬。它们喜欢潮湿，记得让垫料保持湿润。";
      if (light <= 5) return "灯关了，两侧一样暗，12 只鼠妇散在盒子里。它们喜欢阴暗、潮湿的环境。";
      if (light >= 65) return "灯光太亮，12 只里有 " + dark + " 只躲进了遮光的暗侧。鼠妇喜欢阴暗、潮湿，强光会让它们不安。";
      return "遮光的暗侧有 " + dark + " 只，见光侧只有 " + (12 - dark) + " 只。鼠妇喜欢阴暗、潮湿的环境。";
    }
    function syncUI() {
      var e = evaluate();
      scoreEl.innerHTML = e.score + "<small>%</small>";
      scoreEl.style.color = stateColor(e.score);
      stateEl.textContent = stateText(e.score);
      stateEl.style.color = stateColor(e.score);
      noteEl.textContent = noteFor(e);
      lightOut.textContent = light + "%";
      waterOut.textContent = water + "%";
      sceneOut.textContent = SCENES[scene].name;
    }

    function resetBugs() {
      bugs = [];
      var dark = darkCount();
      for (var i = 0; i < 12; i++) {
        var side = i < dark ? 1 : 0;
        var u = side === 1 ? 0.6 + Math.random() * 0.3 : 0.07 + Math.random() * 0.3;
        var v = Math.random() * 0.7;
        bugs.push({ u: u, v: v, tu: side === 1 ? 0.6 + Math.random() * 0.3 : 0.07 + Math.random() * 0.3, tv: Math.random() * 0.7, side: side, phase: Math.random() * 6.28, speed: 0.55 + Math.random() * 0.5 });
      }
    }
    function updateBugs(dt) {
      if (scene !== "woodlouse") return;
      var dark = darkCount();
      for (var i = 0; i < bugs.length; i++) {
        var b = bugs[i];
        var want = i < dark ? 1 : 0;
        if (b.side !== want) {
          b.side = want;
          b.tu = want === 1 ? 0.6 + Math.random() * 0.3 : 0.07 + Math.random() * 0.3;
          b.tv = Math.random() * 0.7;
        }
        var du = b.tu - b.u, dv = b.tv - b.v;
        if (Math.abs(du) + Math.abs(dv) < 0.025) {
          b.tu = want === 1 ? 0.6 + Math.random() * 0.3 : 0.07 + Math.random() * 0.3;
          b.tv = Math.random() * 0.7;
          du = b.tu - b.u;
          dv = b.tv - b.v;
        }
        var k = Math.min(1, b.speed * 1.7 * dt);
        b.u += du * k;
        b.v += dv * k;
      }
    }

    /* ---------- 仙人掌场景 ---------- */
    function drawCactusPlant(g, cx, baseY, health) {
      var hgt = 74 + 62 * health;
      var stemW = 24 + 8 * health;
      var body = mixColor("#b9a65f", "#16a34a", clamp(health * 1.25, 0, 1));
      var sway = Math.sin(t * 1.3) * 0.018;
      g.save();
      g.translate(cx, baseY);
      g.rotate(sway);
      g.fillStyle = "rgba(0,0,0,0.14)";
      g.beginPath(); g.ellipse(0, 2, stemW * 1.5, 6, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = body;
      g.lineWidth = 11;
      g.lineCap = "round";
      g.lineJoin = "round";
      var armY = -hgt * 0.52;
      var armLen = 18 + 8 * health;
      g.beginPath();
      g.moveTo(-stemW * 0.3, armY);
      g.lineTo(-stemW * 0.3 - armLen, armY);
      g.lineTo(-stemW * 0.3 - armLen, armY - 24 * (0.5 + 0.5 * health));
      g.stroke();
      var armY2 = -hgt * 0.4;
      g.beginPath();
      g.moveTo(stemW * 0.3, armY2);
      g.lineTo(stemW * 0.3 + armLen * 0.9, armY2);
      g.lineTo(stemW * 0.3 + armLen * 0.9, armY2 - 19 * (0.5 + 0.5 * health));
      g.stroke();
      fillRR(g, -stemW / 2, -hgt, stemW, hgt, stemW / 2, body);
      g.strokeStyle = "rgba(0,0,0,0.13)";
      g.lineWidth = 1.4;
      for (var i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(i * stemW * 0.24, -hgt + 10);
        g.quadraticCurveTo(i * stemW * 0.3, -hgt * 0.5, i * stemW * 0.22, -8);
        g.stroke();
      }
      g.strokeStyle = "rgba(255,255,255,0.85)";
      g.lineWidth = 1.2;
      g.lineCap = "round";
      for (var sy = -hgt + 12; sy < -8; sy += 11) {
        g.beginPath(); g.moveTo(-stemW / 2, sy); g.lineTo(-stemW / 2 - 4, sy - 3); g.stroke();
        g.beginPath(); g.moveTo(stemW / 2, sy + 4); g.lineTo(stemW / 2 + 4, sy + 1); g.stroke();
      }
      if (health > 0.78) {
        var fy = -hgt - 4;
        g.fillStyle = "#f472b6";
        for (var p = 0; p < 5; p++) {
          var a = p * Math.PI * 2 / 5 - Math.PI / 2;
          g.beginPath(); g.ellipse(Math.cos(a) * 5, fy + Math.sin(a) * 5, 4, 3, a, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = "#fde047";
        g.beginPath(); g.arc(0, fy, 3, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    function drawCactus(g, w, h) {
      var e = evaluate();
      var lf = clamp(light / 100, 0, 1);
      var groundY = 250;
      var sky = g.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, mixColor("#1e293b", "#bae6fd", lf));
      sky.addColorStop(0.62, mixColor("#334155", "#fef3c7", lf));
      sky.addColorStop(1, mixColor("#475569", "#fde68a", lf));
      g.fillStyle = sky;
      g.fillRect(0, 0, w, groundY);
      if (lf < 0.45) {
        g.fillStyle = "rgba(255,255,255," + (0.55 * (1 - lf / 0.45)).toFixed(2) + ")";
        for (var s = 0; s < 14; s++) {
          var sx = ((s * 67 + 13) % 100) / 100 * w;
          var sy = 30 + ((s * 41) % 100) / 100 * 85;
          g.beginPath(); g.arc(sx, sy, s % 3 === 0 ? 1.6 : 1.1, 0, Math.PI * 2); g.fill();
        }
      }
      drawSun(g, w - 44, 52, 19, lf, t);
      drawDrops(g, w, 30, groundY - 8, clamp((water - 45) / 45, 0, 1), "#60a5fa", t, 3);
      g.fillStyle = mixColor("#4b5563", "#f7d98b", lf);
      g.beginPath();
      g.moveTo(0, groundY + 10);
      g.quadraticCurveTo(w * 0.25, groundY - 20, w * 0.52, groundY + 4);
      g.quadraticCurveTo(w * 0.78, groundY + 18, w, groundY - 8);
      g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      g.fillStyle = mixColor("#374151", "#e6bb68", lf);
      g.fillRect(0, groundY + 26, w, h - groundY - 26);
      g.beginPath();
      g.moveTo(0, groundY + 32);
      g.quadraticCurveTo(w * 0.3, groundY + 14, w * 0.55, groundY + 30);
      g.quadraticCurveTo(w * 0.8, groundY + 40, w, groundY + 22);
      g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      var baseY = groundY + 30;
      if (water > 40) {
        var wet = clamp((water - 40) / 55, 0, 1);
        g.fillStyle = "rgba(96,165,250," + (0.42 * wet).toFixed(2) + ")";
        g.beginPath(); g.ellipse(w * 0.5, baseY + 2, 54 + 26 * wet, 9 + 4 * wet, 0, 0, Math.PI * 2); g.fill();
      } else if (water < 12) {
        g.strokeStyle = "rgba(92,64,32,0.55)";
        g.lineWidth = 1.4;
        var cracks = [[w * 0.2, baseY + 8, w * 0.26, baseY + 22], [w * 0.22, baseY + 14, w * 0.14, baseY + 20], [w * 0.76, baseY + 10, w * 0.84, baseY + 24], [w * 0.8, baseY + 14, w * 0.88, baseY + 12]];
        for (var c = 0; c < cracks.length; c++) {
          g.beginPath(); g.moveTo(cracks[c][0], cracks[c][1]); g.lineTo(cracks[c][2], cracks[c][3]); g.stroke();
        }
      }
      drawCactusPlant(g, w * 0.5, baseY, e.score / 100);
      g.fillStyle = "rgba(0,0,0,0.1)";
      for (var d = 0; d < 5; d++) {
        g.beginPath(); g.arc(w * (0.12 + d * 0.19), baseY + 22 + (d % 2) * 8, 2 + (d % 3), 0, Math.PI * 2); g.fill();
      }
      tag(g, "仙人掌 · 沙漠", 12, 10, "rgba(255,255,255,0.92)", "#334155", 12.5);
    }

    /* ---------- 苔藓场景 ---------- */
    function drawMoss(g, w, h) {
      var e = evaluate();
      var lf = clamp(light / 100, 0, 1);
      var health = clamp(e.score / 100 * 1.15, 0, 1);
      var groundY = 254;
      var sky = g.createLinearGradient(0, 0, 0, groundY);
      sky.addColorStop(0, mixColor("#334155", "#bae6fd", clamp(lf * 1.6, 0, 1)));
      sky.addColorStop(0.7, mixColor("#475569", "#e0f2fe", clamp(lf * 1.6, 0, 1)));
      sky.addColorStop(1, mixColor("#475569", "#dcfce7", clamp(lf * 1.6, 0, 1)));
      g.fillStyle = sky;
      g.fillRect(0, 0, w, groundY);
      if (lf < 0.45) {
        g.fillStyle = "rgba(255,255,255," + (0.55 * (1 - lf / 0.45)).toFixed(2) + ")";
        for (var s = 0; s < 12; s++) {
          var sx = w - ((s * 67 + 13) % 100) / 100 * w;
          var sy = 30 + ((s * 41) % 100) / 100 * 80;
          g.beginPath(); g.arc(sx, sy, s % 3 === 0 ? 1.6 : 1.1, 0, Math.PI * 2); g.fill();
        }
      }
      /* 树干 */
      var trunkX = w - 64;
      var trunkCol = mixColor("#3f3f46", "#a16207", lf);
      fillRR(g, trunkX, 30, 48, groundY - 6, 12, trunkCol);
      g.strokeStyle = "rgba(0,0,0,0.16)";
      g.lineWidth = 1.5;
      for (var k = 0; k < 5; k++) {
        g.beginPath();
        g.moveTo(trunkX + 9 + k * 7, 48 + k * 9);
        g.quadraticCurveTo(trunkX + 13 + k * 7, 120, trunkX + 9 + k * 7, groundY - 18);
        g.stroke();
      }
      drawSun(g, 46, 62, 17, lf, t);
      if (lf > 0.55) {
        g.save();
        g.globalAlpha = (lf - 0.55) * 0.55;
        g.fillStyle = "#fde68a";
        g.beginPath();
        g.moveTo(52, 66); g.lineTo(104, 66); g.lineTo(w * 0.66, 250); g.lineTo(w * 0.3, 250);
        g.closePath(); g.fill();
        g.restore();
      }
      drawDrops(g, w, 34, groundY - 10, clamp((water - 45) / 45, 0, 1), "#7dd3fc", t, 2);
      /* 地面 */
      var grd = g.createLinearGradient(0, groundY - 16, 0, h);
      grd.addColorStop(0, mixColor("#374151", "#4d7c0f", lf));
      grd.addColorStop(1, mixColor("#1f2937", "#365314", lf));
      g.fillStyle = grd;
      g.beginPath();
      g.moveTo(0, groundY + 4);
      g.quadraticCurveTo(w * 0.3, groundY - 8, w * 0.6, groundY + 6);
      g.quadraticCurveTo(w * 0.85, groundY + 14, w, groundY + 2);
      g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      if (water < 25) {
        g.strokeStyle = "rgba(146,100,40,0.45)";
        g.lineWidth = 1.3;
        for (var c = 0; c < 4; c++) {
          var cx0 = w * (0.1 + c * 0.24);
          g.beginPath();
          g.moveTo(cx0, groundY + 18);
          g.lineTo(cx0 + 10, groundY + 28);
          g.lineTo(cx0 + 3, groundY + 38);
          g.stroke();
        }
      }
      /* 石头 */
      var cx = w * 0.42, rockY = 262;
      g.fillStyle = mixColor("#374151", "#94a3b8", lf);
      g.beginPath(); g.ellipse(cx, rockY, 64, 25, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = mixColor("#1f2937", "#cbd5e1", lf);
      g.beginPath(); g.ellipse(cx - 8, rockY - 6, 44, 14, -0.08, 0, Math.PI * 2); g.fill();
      /* 苔藓 cushion */
      var good = "#4ade80", dark = "#16a34a", badA = "#cabf6b", badB = "#9a8a42";
      var cA = mixColor(badA, good, health), cB = mixColor(badB, dark, health);
      for (var i = 0; i < 8; i++) {
        var mx = cx - 48 + i * 13.7 + Math.sin(t * 1.6 + i) * 1.2;
        var lift = Math.sin((i / 7) * Math.PI) * 12;
        var my = rockY - 19 - lift;
        g.fillStyle = i % 2 === 0 ? cA : cB;
        g.beginPath(); g.ellipse(mx, my, 14, 11 + lift * 0.22, 0, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = "rgba(255,255,255,0.16)";
      for (var d = 0; d < 6; d++) {
        g.beginPath();
        g.arc(cx - 32 + d * 13, rockY - 27 - Math.sin((d / 5) * Math.PI) * 9, 2.4, 0, Math.PI * 2);
        g.fill();
      }
      /* 孢子体 */
      for (var p = 0; p < 5; p++) {
        var px = cx - 30 + p * 15;
        var ph = 22 + 12 * health + (p % 2) * 5;
        var sway = Math.sin(t * 1.8 + p * 1.1) * 4;
        var baseX = px, basePY = rockY - 34;
        g.strokeStyle = mixColor("#8a7a3d", "#65a30d", health);
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(baseX, basePY);
        g.quadraticCurveTo(baseX + sway * 0.4, basePY - ph * 0.6, baseX + sway, basePY - ph);
        g.stroke();
        g.fillStyle = mixColor("#a16207", "#ca8a04", health);
        g.beginPath(); g.ellipse(baseX + sway, basePY - ph - 3, 3.4, 5.6, sway * 0.03, 0, Math.PI * 2); g.fill();
      }
      if (water > 55) {
        var dew = clamp((water - 55) / 40, 0, 1);
        g.fillStyle = "rgba(125,211,252," + (0.85 * dew).toFixed(2) + ")";
        for (var q = 0; q < 5; q++) {
          g.beginPath();
          g.arc(cx - 28 + q * 14, rockY - 36 - (q % 2) * 6, 2.6, 0, Math.PI * 2);
          g.fill();
        }
      }
      /* 草叶 */
      g.strokeStyle = mixColor("#3f3f46", "#3f6212", lf);
      g.lineWidth = 2;
      g.lineCap = "round";
      for (var b = 0; b < 6; b++) {
        var bx = w * (0.08 + b * 0.16) + (b % 2) * 12;
        if (bx > cx - 50 && bx < cx + 56) continue;
        var bh = 16 + (b % 3) * 6;
        g.beginPath();
        g.moveTo(bx, h - 12);
        g.quadraticCurveTo(bx + 5 + Math.sin(t * 1.4 + b) * 3, h - 12 - bh * 0.6, bx + 2 + Math.sin(t * 1.4 + b) * 5, h - 12 - bh);
        g.stroke();
      }
      tag(g, "苔藓 · 阴湿墙角", 12, 10, "rgba(255,255,255,0.92)", "#334155", 12.5);
    }

    /* ---------- 鼠妇场景 ---------- */
    function drawBug(g, x, y, phase) {
      g.save();
      g.translate(x, y);
      var legOff = Math.sin(t * 9 + phase) * 1.8;
      g.strokeStyle = "#5b4636";
      g.lineWidth = 1.1;
      g.lineCap = "round";
      for (var k = 0; k < 3; k++) {
        var lx = -4 + k * 4;
        g.beginPath(); g.moveTo(lx, 2); g.lineTo(lx - 2.5, 7 + (k % 2 === 0 ? legOff : -legOff)); g.stroke();
        g.beginPath(); g.moveTo(lx, 2); g.lineTo(lx + 2.5, 7 - (k % 2 === 0 ? legOff : -legOff)); g.stroke();
      }
      g.beginPath(); g.moveTo(6, -1); g.lineTo(11, -5 + Math.sin(t * 6 + phase) * 1.5); g.stroke();
      g.beginPath(); g.moveTo(6, 0); g.lineTo(11, 3 + Math.sin(t * 6 + phase) * 1.5); g.stroke();
      g.fillStyle = "#b08968";
      g.beginPath(); g.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#d6b48f";
      g.beginPath(); g.ellipse(-1.5, -1.2, 5.5, 2.4, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(91,70,54,0.65)";
      g.lineWidth = 0.9;
      for (var s = 0; s < 3; s++) {
        g.beginPath(); g.moveTo(-4 + s * 3.4, -4); g.lineTo(-4 + s * 3.4, 4); g.stroke();
      }
      g.restore();
    }
    function drawWoodlouse(g, w, h) {
      var lf = clamp(light / 100, 0, 1);
      g.fillStyle = mixColor("#334155", "#eef2f7", clamp(lf * 1.5, 0, 1));
      g.fillRect(0, 0, w, h);
      g.fillStyle = mixColor("#1e293b", "#dbe3ec", clamp(lf * 1.5, 0, 1));
      g.fillRect(0, 276, w, h - 276);
      var box = { x: 14, y: 68, w: w - 28, h: 196 };
      var midX = box.x + box.w / 2;
      drawSun(g, box.x + 34, 42, 11, lf, t);
      g.save();
      rr(g, box.x, box.y, box.w, box.h, 12);
      g.clip();
      g.fillStyle = mixColor("#334155", "#fde68a", lf);
      g.fillRect(box.x, box.y, box.w / 2, box.h);
      g.fillStyle = mixColor("#0f172a", "#1e293b", lf * 0.3);
      g.fillRect(midX, box.y, box.w / 2, box.h);
      var glow = g.createRadialGradient(box.x + 30, box.y + 6, 4, box.x + 30, box.y + 6, Math.max(120, box.w * 0.55));
      glow.addColorStop(0, "rgba(253, 224, 71, " + (0.4 * lf).toFixed(2) + ")");
      glow.addColorStop(1, "rgba(253, 224, 71, 0)");
      g.fillStyle = glow;
      g.fillRect(box.x, box.y, box.w / 2, box.h);
      g.fillStyle = mixColor("#3f2d1f", "#7c5a3a", 0.15 + lf * 0.65);
      g.fillRect(box.x, box.y + box.h - 20, box.w, 20);
      g.fillStyle = "rgba(0,0,0,0.18)";
      for (var sp = 0; sp < 10; sp++) {
        g.beginPath();
        g.arc(box.x + 8 + sp * (box.w - 16) / 9, box.y + box.h - 12 + (sp % 2) * 4, 1.7, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      strokeRR(g, box.x, box.y, box.w, box.h, 12, "#64748b", 2);
      g.strokeStyle = "rgba(255,255,255,0.25)";
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(midX, box.y + 8); g.lineTo(midX, box.y + box.h - 28); g.stroke();
      var leftText = lf > 0.4 ? "#475569" : "#e2e8f0";
      txt(g, "明亮侧", box.x + 12, box.y + 25, 12.5, leftText, "700");
      txt(g, "阴暗侧", midX + 12, box.y + 25, 12.5, "#e2e8f0", "700");
      var dark = darkCount();
      txt(g, (12 - dark) + " 只", box.x + 12, box.y + 56, 21, leftText, "800");
      txt(g, dark + " 只", midX + 12, box.y + 56, 21, "#fef3c7", "800");
      for (var i = 0; i < bugs.length; i++) {
        var b = bugs[i];
        var bx = box.x + b.u * box.w;
        var by = box.y + 80 + b.v * (box.h - 112);
        drawBug(g, bx, by, b.phase);
      }
      tagRight(g, "鼠妇 · 12 只", w - 12, 10, "rgba(255,255,255,0.92)", "#334155", 12.5);
      txt(g, "点上方滑块，看鼠妇往哪边躲", w / 2, 303, 11.5, lf > 0.3 ? "#475569" : "#e2e8f0", "600", "center");
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      if (scene === "cactus") drawCactus(g, w, h);
      else if (scene === "moss") drawMoss(g, w, h);
      else drawWoodlouse(g, w, h);
    }
    var canvasObj = H.fitCanvas(canvas, draw, 320);

    function setScene(key) {
      scene = key;
      light = vals[key].light;
      water = vals[key].water;
      lightInput.value = light;
      waterInput.value = water;
      for (var i = 0; i < tabBtns.length; i++) setPressed(tabBtns[i], tabBtns[i].getAttribute("data-env-scene") === key);
      if (key === "woodlouse") resetBugs();
      syncUI();
      canvasObj.redraw();
    }
    function onLight() {
      light = Number(lightInput.value);
      vals[scene].light = light;
      syncUI();
    }
    function onWater() {
      water = Number(waterInput.value);
      vals[scene].water = water;
      syncUI();
    }
    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      t += dt;
      updateBugs(dt);
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    lightInput.addEventListener("input", onLight);
    waterInput.addEventListener("input", onWater);
    for (var i = 0; i < tabBtns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () { setScene(btn.getAttribute("data-env-scene")); });
      })(tabBtns[i]);
    }
    resetBtn.addEventListener("click", function () {
      vals[scene].light = SCENES[scene].light;
      vals[scene].water = SCENES[scene].water;
      setScene(scene);
    });

    resetBugs();
    syncUI();
    last = performance.now();
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     2. ecosystem：生态系统的结构和功能
     ============================================================ */
  DEMOS.ecosystem = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='ecosystem-canvas' class='demo-canvas' aria-label='食物网、能量流动和物质循环动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex-basis:100%'>" +
            "<div class='control-head'><span>观察内容</span><output id='ecosystem-tab-out'>食物网</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' data-eco-tab='web' aria-pressed='true'>食物网</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-eco-tab='energy' aria-pressed='false'>能量流动</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-eco-tab='matter' aria-pressed='false'>物质循环</button>" +
            "</div>" +
          "</div>" +
          "<div id='ecosystem-extra' style='display:contents'></div>" +
        "</div>" +
        "<div class='readout' id='ecosystem-readout'></div>" +
        "<div class='demo-note' id='ecosystem-note'></div>" +
      "</div>";

    var canvas = H.$("#ecosystem-canvas", container);
    var extra = H.$("#ecosystem-extra", container);
    var readout = H.$("#ecosystem-readout", container);
    var noteEl = H.$("#ecosystem-note", container);
    var tabOut = H.$("#ecosystem-tab-out", container);
    var tabBtns = H.$$("[data-eco-tab]", container);

    var SPECIES = {
      G: { name: "草", color: "#16a34a" },
      R: { name: "兔", color: "#f59e0b" },
      M: { name: "鼠", color: "#a16207" },
      S: { name: "蛇", color: "#7c3aed" },
      E: { name: "鹰", color: "#0284c7" }
    };
    var KEYS = ["G", "R", "M", "S", "E"];
    var sp = { G: 57, R: 38, M: 37, S: 13, E: 23 };
    var present = { G: true, R: true, M: true, S: true, E: true };
    var tab = "web";
    var eff = 15;
    var decomp = true;
    var t = 0, last = 0, raf = 0, alive = true, lastReadout = -1;

    function quadAt(x0, y0, cx, cy, x1, y1, k) {
      var m = 1 - k;
      return { x: m * m * x0 + 2 * m * k * cx + k * k * x1, y: m * m * y0 + 2 * m * k * cy + k * k * y1 };
    }
    function arrowHead(g, x, y, dx, dy, color, size) {
      var a = Math.atan2(dy, dx);
      var s = size || 7;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-s, s * 0.55);
      g.lineTo(-s, -s * 0.55);
      g.closePath();
      g.fill();
      g.restore();
    }
    function quadArrow(g, x0, y0, cx, cy, x1, y1, color, lw, dashed) {
      g.save();
      g.strokeStyle = color;
      g.lineWidth = lw || 2;
      g.lineCap = "round";
      if (dashed) g.setLineDash([5, 5]);
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo(cx, cy, x1, y1);
      g.stroke();
      g.restore();
      var dx = x1 - cx, dy = y1 - cy;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      arrowHead(g, x1, y1, dx / len, dy / len, color, 7);
    }
    function energyNums() {
      var rabbit = 1000 * eff / 100;
      var eagle = rabbit * eff / 100;
      return { rabbit: rabbit, eagle: eagle };
    }
    function fmtE(v) { return String(Math.round(v * 10) / 10); }

    /* ---------- 食物网 ---------- */
    function webLayout(w, h) {
      return {
        pos: {
          G: { x: w * 0.47, y: h * 0.765 },
          R: { x: w * 0.19, y: h * 0.375 },
          M: { x: w * 0.46, y: h * 0.50 },
          S: { x: w * 0.84, y: h * 0.45 },
          E: { x: w * 0.80, y: h * 0.19 }
        },
        links: [
          { from: "G", to: "R", cx: w * 0.28, cy: h * 0.58 },
          { from: "G", to: "M", cx: w * 0.34, cy: h * 0.64 },
          { from: "R", to: "E", cx: w * 0.48, cy: h * 0.16 },
          { from: "M", to: "E", cx: w * 0.64, cy: h * 0.28 },
          { from: "M", to: "S", cx: w * 0.66, cy: h * 0.40 },
          { from: "S", to: "E", cx: w * 0.96, cy: h * 0.31 }
        ]
      };
    }
    function stepFoodWeb(dt) {
      var G = sp.G, R = sp.R, M = sp.M, S = sp.S, E = sp.E;
      var target = {
        G: present.G ? clamp(100 - 0.6 * R - 0.55 * M, 8, 100) : 0,
        R: present.R ? clamp(0.85 * G - 0.45 * E, 0, 100) : 0,
        M: present.M ? clamp(0.9 * G - 0.45 * E - 0.3 * S, 0, 100) : 0,
        S: present.S ? clamp(0.55 * M - 0.35 * E, 0, 100) : 0,
        E: present.E ? clamp(0.25 * R + 0.25 * M + 0.3 * S, 0, 100) : 0
      };
      var k = Math.min(1, 1.0 * dt);
      for (var i = 0; i < KEYS.length; i++) {
        var key = KEYS[i];
        sp[key] = clamp(sp[key] + (target[key] - sp[key]) * k, 0, 100);
      }
    }
    function missingNames() {
      var arr = [];
      for (var i = 0; i < KEYS.length; i++) if (!present[KEYS[i]]) arr.push(SPECIES[KEYS[i]].name);
      return arr;
    }
    function drawSpeciesNode(g, key, p) {
      var meta = SPECIES[key];
      var on = present[key];
      var r = 22;
      g.save();
      if (on) {
        g.fillStyle = "rgba(15,23,42,0.12)";
        g.beginPath(); g.arc(p.x, p.y + 2, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath(); g.arc(p.x, p.y, r + 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = meta.color;
        g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255,255,255,0.2)";
        g.beginPath(); g.arc(p.x - 6, p.y - 8, r * 0.55, 0, Math.PI * 2); g.fill();
        txt(g, meta.name, p.x, p.y + 6.5, 18, "#ffffff", "800", "center");
      } else {
        g.fillStyle = "rgba(148,163,184,0.16)";
        g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
        g.save();
        g.setLineDash([4, 4]);
        g.strokeStyle = "#94a3b8";
        g.lineWidth = 1.6;
        g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.stroke();
        g.restore();
        txt(g, meta.name, p.x, p.y + 6, 17, "#94a3b8", "800", "center");
      }
      var barW = 42, barX = p.x - barW / 2, barY = p.y + 30;
      fillRR(g, barX, barY, barW, 6, 3, "rgba(148,163,184,0.28)");
      var val = on ? clamp(sp[key], 0, 100) : 0;
      if (val > 0.5) fillRR(g, barX, barY, Math.max(3, barW * val / 100), 6, 3, meta.color);
      txt(g, on ? String(Math.round(sp[key])) : "0", p.x, barY + 22, 11.5, on ? "#475569" : "#94a3b8", "700", "center");
      g.restore();
    }
    function drawWeb(g, w, h) {
      g.fillStyle = "#f8fbff";
      g.fillRect(0, 0, w, h);
      var L = webLayout(w, h);
      for (var i = 0; i < L.links.length; i++) {
        var lk = L.links[i];
        var a = L.pos[lk.from], b = L.pos[lk.to];
        var active = present[lk.from] && present[lk.to];
        var col = active ? mixColor("#cbd5e1", SPECIES[lk.from].color, 0.6) : "#e2e8f0";
        var dxe = b.x - lk.cx, dye = b.y - lk.cy;
        var lene = Math.sqrt(dxe * dxe + dye * dye) || 1;
        var ex = b.x - dxe / lene * 25, ey = b.y - dye / lene * 25;
        quadArrow(g, a.x, a.y, lk.cx, lk.cy, ex, ey, col, active ? 2.3 : 1.6, !active);
        if (active && sp[lk.from] > 8) {
          for (var k = 0; k < 3; k++) {
            var tt = (t * 0.4 + k / 3 + i * 0.13) % 1;
            var q = quadAt(a.x, a.y, lk.cx, lk.cy, b.x, b.y, tt);
            g.save();
            g.globalAlpha = 0.95 * (1 - 0.45 * tt);
            g.fillStyle = "rgba(251,191,36,0.3)";
            g.beginPath(); g.arc(q.x, q.y, 7.5, 0, Math.PI * 2); g.fill();
            g.fillStyle = "#f59e0b";
            g.beginPath(); g.arc(q.x, q.y, 3.3, 0, Math.PI * 2); g.fill();
            g.restore();
          }
        }
      }
      for (var j = 0; j < KEYS.length; j++) drawSpeciesNode(g, KEYS[j], L.pos[KEYS[j]]);
      tag(g, "食物网", 12, 10, "#ffffff", "#334155", 12.5);
      txt(g, "箭头指向取食者 · 黄点是流动的能量", w / 2, h - 8, 11, "#64748b", "600", "center");
    }
    function webNote() {
      var missing = missingNames();
      if (!missing.length) return "草→兔→鹰、草→鼠→鹰、草→鼠→蛇→鹰……多条食物链交错成食物网。点上面的生物，暂时把它移走看看。";
      if (missing.length >= 2) return "同时移走 " + missing.join("、") + " 后，食物网的联系被切断，剩下生物的数量也会跟着起伏——食物网越复杂，越不容易被冲垮。";
      if (!present.G) return "草被移走后，兔和鼠失去食物，蛇和鹰也跟着减少。生产者是食物网的基础。";
      if (!present.E) return "鹰被移走后，兔、鼠、蛇先变多，草被吃得更多。说明食物网中一种生物的数量变化会影响其他生物。";
      if (!present.R) return "兔被移走后，草的压力变小；鹰少了兔这条食物来源，数量跟着下降。";
      if (!present.M) return "鼠被移走后，蛇失去主要食物，鹰也少了一条食物来源；草的数量回升。";
      return "蛇被移走后，鼠少了一个天敌，数量回升；鹰也随之调整。";
    }

    /* ---------- 能量流动 ---------- */
    function drawEnergy(g, w, h) {
      g.fillStyle = "#f8fbff";
      g.fillRect(0, 0, w, h);
      var E = energyNums();
      var rows = [
        { name: "草 · 生产者", val: 1000, color: "#16a34a", y: 78 },
        { name: "兔 · 初级消费者", val: E.rabbit, color: "#f59e0b", y: 160 },
        { name: "鹰 · 次级消费者", val: E.eagle, color: "#0284c7", y: 242 }
      ];
      var x0 = 20, maxW = w - 40, barH = 18;
      tag(g, "能量流动", 12, 10, "#ffffff", "#334155", 12.5);
      txt(g, "单位：千焦", w - 14, 26, 11, "#64748b", "600", "end");
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        txt(g, r.name, x0, r.y, 12.5, "#334155", "700");
        txt(g, fmtE(r.val) + " 千焦", w - x0, r.y, 12.5, "#0f172a", "800", "end");
        fillRR(g, x0, r.y + 7, maxW, barH, 9, "#e8eef7");
        var bw = Math.max(6, maxW * clamp(r.val / 1000, 0, 1));
        var grd = g.createLinearGradient(x0, 0, x0 + bw, 0);
        grd.addColorStop(0, r.color);
        grd.addColorStop(1, mixColor(r.color, "#ffffff", 0.28));
        fillRR(g, x0, r.y + 7, bw, barH, 9, grd);
        g.save();
        g.globalAlpha = 0.28;
        g.fillStyle = "#ffffff";
        fillRR(g, x0 + 5, r.y + 10, Math.max(2, bw - 10), 4, 2, "#ffffff");
        g.restore();
      }
      /* 能量向下传递的箭头与粒子 */
      for (var j = 0; j < 2; j++) {
        var upper = rows[j], lower = rows[j + 1];
        var yStart = upper.y + 7 + barH + 3;
        var yEnd = lower.y - 9;
        var targetW = Math.max(8, maxW * clamp(lower.val / 1000, 0, 1));
        var centerX = x0 + targetW / 2;
        g.save();
        g.strokeStyle = "rgba(245,158,11,0.75)";
        g.lineWidth = 2;
        g.setLineDash([4, 5]);
        g.beginPath();
        g.moveTo(centerX, yStart);
        g.lineTo(centerX, yEnd - 5);
        g.stroke();
        g.restore();
        arrowHead(g, centerX, yEnd, 0, 1, "#f59e0b", 7);
        var spread = Math.min(20, 8 + targetW * 0.18);
        for (var k = 0; k < 7; k++) {
          var ph = (t * 0.62 + k / 7 + j * 0.21) % 1;
          var yy = yStart + ph * (yEnd - yStart - 5);
          var xx = centerX + Math.sin(k * 2.2 + t * 1.6 + j) * spread;
          var rr2 = 3.5 - ph * 1.2;
          g.save();
          g.globalAlpha = 0.95 - 0.35 * ph;
          g.fillStyle = "rgba(251,191,36,0.32)";
          g.beginPath(); g.arc(xx, yy, rr2 + 4, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#f59e0b";
          g.beginPath(); g.arc(xx, yy, rr2, 0, Math.PI * 2); g.fill();
          g.restore();
        }
        var lost = 100 - eff;
        txt(g, "本级约 " + fmtE(lost) + "% 以热能散失", w - x0, yStart + (yEnd - yStart) / 2 + 4, 10.5, "#94a3b8", "600", "end");
      }
      txt(g, "能量单向流动、逐级递减", w / 2, h - 26, 13, "#0f172a", "800", "center");
      txt(g, "每一级一般只有 10%~20% 的能量传给下一级", w / 2, h - 9, 11.5, "#64748b", "600", "center");
    }
    function energyNote() {
      var E = energyNums();
      return "能量沿食物链单向流动、逐级递减。传递效率为 " + eff + "% 时：草固定的 1000 千焦能量，兔获得 " + fmtE(E.rabbit) + " 千焦，鹰只获得 " + fmtE(E.eagle) + " 千焦；其余大部分在呼吸作用中以热能散失。";
    }

    /* ---------- 物质循环 ---------- */
    function drawMatter(g, w, h) {
      g.fillStyle = "#f8fbff";
      g.fillRect(0, 0, w, h);
      var cx = w / 2;
      var boxes = {
        air: { x: cx - 68, y: 52, w: 136, h: 42, l1: "大气中的二氧化碳", l1y: 78, fill: "#e0f2fe", stroke: "#7dd3fc", ink: "#075985" },
        grass: { x: cx + 42, y: 150, w: 82, h: 44, l1: "生产者", l1y: 168, l2: "草", l2y: 184, fill: "#dcfce7", stroke: "#4ade80", ink: "#166534" },
        rabbit: { x: cx - 46, y: 252, w: 92, h: 40, l1: "消费者", l1y: 269, l2: "兔", l2y: 284, fill: "#ffedd5", stroke: "#fdba74", ink: "#9a3412" },
        dec: { x: cx - 124, y: 150, w: 82, h: 44, l1: "分解者", l1y: 168, l2: "细菌·真菌", l2y: 184, fill: "#ede9fe", stroke: "#a78bfa", ink: "#5b21b6" }
      };
      tag(g, "物质循环", 12, 10, "#ffffff", "#334155", 12.5);
      /* 主循环箭头：光合、摄食、遗体粪便、分解 */
      var main = [
        { x0: cx + 36, y0: 96, qx: cx + 92, qy: 114, x1: cx + 64, y1: 152, color: "#16a34a", on: true },
        { x0: cx + 74, y0: 194, qx: cx + 92, qy: 224, x1: cx + 40, y1: 252, color: "#ea580c", on: true },
        { x0: cx - 40, y0: 252, qx: cx - 92, qy: 224, x1: cx - 74, y1: 194, color: "#7c3aed", on: decomp },
        { x0: cx - 74, y0: 152, qx: cx - 92, qy: 114, x1: cx - 36, y1: 96, color: "#7c3aed", on: decomp }
      ];
      for (var i = 0; i < main.length; i++) {
        var m = main[i];
        quadArrow(g, m.x0, m.y0, m.qx, m.qy, m.x1, m.y1, m.on ? m.color : "#cbd5e1", 2.6, !m.on);
        if (m.on) {
          for (var k = 0; k < 3; k++) {
            var tt = (t * 0.28 + k / 3 + i * 0.21) % 1;
            var q = quadAt(m.x0, m.y0, m.qx, m.qy, m.x1, m.y1, tt);
            g.save();
            g.globalAlpha = 0.9;
            g.fillStyle = "rgba(251,191,36,0.3)";
            g.beginPath(); g.arc(q.x, q.y, 6.5, 0, Math.PI * 2); g.fill();
            g.fillStyle = "#f59e0b";
            g.beginPath(); g.arc(q.x, q.y, 3, 0, Math.PI * 2); g.fill();
            g.restore();
          }
        }
      }
      /* 呼吸作用：消费者 → 大气 */
      quadArrow(g, cx - 18, 250, cx - 42, 174, cx - 18, 98, "#64748b", 1.8, true);
      for (var r = 0; r < 2; r++) {
        var rt = (t * 0.3 + r / 2) % 1;
        var rq = quadAt(cx - 18, 250, cx - 42, 174, cx - 18, 98, rt);
        g.save();
        g.globalAlpha = 0.7;
        g.fillStyle = "#f59e0b";
        g.beginPath(); g.arc(rq.x, rq.y, 2.6, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      /* 节点 */
      function nodeAt(box, disabled) {
        fillRR(g, box.x, box.y, box.w, box.h, 12, disabled ? "#f1f5f9" : box.fill);
        strokeRR(g, box.x, box.y, box.w, box.h, 12, disabled ? "#cbd5e1" : box.stroke, 1.6);
        var mx = box.x + box.w / 2;
        if (box.l2) {
          txt(g, box.l1, mx, box.l1y, 13, disabled ? "#94a3b8" : box.ink, "800", "center");
          txt(g, box.l2, mx, box.l2y, box.l2 === "细菌·真菌" ? 10.5 : 11.5, disabled ? "#94a3b8" : box.ink, "700", "center");
        } else {
          txt(g, box.l1, mx, box.l1y, 13, disabled ? "#94a3b8" : box.ink, "800", "center");
        }
      }
      nodeAt(boxes.air, false);
      nodeAt(boxes.grass, false);
      nodeAt(boxes.rabbit, false);
      nodeAt(boxes.dec, !decomp);
      if (!decomp) txt(g, "缺席", cx - 83, 145, 11.5, "#ef4444", "800", "center");
      txt(g, "光合作用", cx + 14, 130, 11.5, "#15803d", "700");
      txt(g, "摄食", cx + 92, 232, 11.5, "#c2410c", "700");
      txt(g, "遗体粪便", cx - 84, 240, 11, "#6d28d9", "700", "end");
      txt(g, "分解作用", cx - 86, 104, 11, "#6d28d9", "700", "end");
      txt(g, "呼吸作用", cx - 6, 136, 11, "#64748b", "700", "end");
      txt(g, decomp ? "碳在无机环境与生物之间循环，物质可反复利用" : "分解者缺席：遗体中的碳回不到大气，循环被卡住", w / 2, h - 14, 11, decomp ? "#475569" : "#b91c1c", "600", "center");
    }
    function matterNote() {
      if (decomp) return "碳在无机环境（大气中的二氧化碳）和生物之间循环：光合作用把碳变成有机物，摄食让碳沿食物链传递，分解作用把碳送回大气；生产者和消费者的呼吸作用也会释放二氧化碳。物质可以被反复利用。";
      return "没有分解者，动植物遗体、粪便中的碳难以回到大气，光合作用能利用的二氧化碳会越来越少，物质循环就被卡住了。";
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      if (tab === "web") drawWeb(g, w, h);
      else if (tab === "energy") drawEnergy(g, w, h);
      else drawMatter(g, w, h);
    }
    var canvasObj = H.fitCanvas(canvas, draw, 340);

    function syncReadout() {
      var html = "";
      if (tab === "web") {
        for (var i = 0; i < KEYS.length; i++) {
          var key = KEYS[i];
          html += "<div class='readout-item'><div class='readout-label'>" + SPECIES[key].name + "的数量（相对值）</div><div class='readout-value' id='ecosystem-pop-" + key + "'>" + Math.round(sp[key]) + "</div></div>";
        }
        var missing = missingNames();
        html += "<div class='readout-item'><div class='readout-label'>食物网状态</div><div class='readout-value' style='font-size:15px'>" + (missing.length ? "缺 " + missing.length + " 种" : "完整") + "</div></div>";
      } else if (tab === "energy") {
        var E = energyNums();
        html += "<div class='readout-item'><div class='readout-label'>草固定的能量</div><div class='readout-value'>1000<small> 千焦</small></div></div>";
        html += "<div class='readout-item'><div class='readout-label'>兔获得的能量</div><div class='readout-value'>" + fmtE(E.rabbit) + "<small> 千焦</small></div></div>";
        html += "<div class='readout-item'><div class='readout-label'>鹰获得的能量</div><div class='readout-value'>" + fmtE(E.eagle) + "<small> 千焦</small></div></div>";
        html += "<div class='readout-item'><div class='readout-label'>能量传递效率</div><div class='readout-value'>" + eff + "<small>%</small></div></div>";
      } else {
        html += "<div class='readout-item'><div class='readout-label'>光合作用</div><div class='readout-value' style='font-size:15px'>进行中</div></div>";
        html += "<div class='readout-item'><div class='readout-label'>分解作用</div><div class='readout-value' style='font-size:15px'>" + (decomp ? "进行中" : "停止") + "</div></div>";
        html += "<div class='readout-item'><div class='readout-label'>分解者</div><div class='readout-value' style='font-size:15px'>" + (decomp ? "在场" : "缺席") + "</div></div>";
        html += "<div class='readout-item'><div class='readout-label'>碳循环状态</div><div class='readout-value' style='font-size:15px'>" + (decomp ? "畅通" : "被卡住") + "</div></div>";
      }
      readout.innerHTML = html;
    }
    function syncNote() {
      if (tab === "web") noteEl.textContent = webNote();
      else if (tab === "energy") noteEl.textContent = energyNote();
      else noteEl.textContent = matterNote();
    }
    function syncWebButtons() {
      var out = H.$("#ecosystem-web-out", extra);
      var missing = missingNames();
      if (out) out.textContent = missing.length ? "少了 " + missing.join("、") : "5 种都在";
      var btns = H.$$("[data-eco-sp]", extra);
      for (var i = 0; i < btns.length; i++) setPressed(btns[i], present[btns[i].getAttribute("data-eco-sp")]);
      var reset = H.$("#ecosystem-web-reset", extra);
      if (reset) reset.disabled = missing.length === 0;
    }
    function syncMatterButtons() {
      var out = H.$("#ecosystem-decomp-out", extra);
      if (out) out.textContent = decomp ? "在场" : "缺席";
      var on = H.$("#ecosystem-decomp-on", extra);
      var off = H.$("#ecosystem-decomp-off", extra);
      setPressed(on, decomp);
      setPressed(off, !decomp);
    }
    function renderExtra() {
      if (tab === "web") {
        var html = "<div class='control' style='flex-basis:100%'>" +
          "<div class='control-head'><span>点一下生物：暂时移走 / 放回</span><output id='ecosystem-web-out'>5 种都在</output></div>" +
          "<div class='btn-row'>";
        for (var i = 0; i < KEYS.length; i++) {
          var key = KEYS[i];
          html += "<button type='button' class='btn " + (present[key] ? "btn-primary" : "btn-soft") + " btn-sm' data-eco-sp='" + key + "' aria-pressed='" + (present[key] ? "true" : "false") + "'>" + SPECIES[key].name + "</button>";
        }
        html += "<button type='button' class='btn btn-soft btn-sm' id='ecosystem-web-reset'>全部放回</button>";
        html += "</div></div>";
        extra.innerHTML = html;
        var btns = H.$$("[data-eco-sp]", extra);
        for (var b = 0; b < btns.length; b++) {
          (function (btn) {
            btn.addEventListener("click", function () {
              var k = btn.getAttribute("data-eco-sp");
              present[k] = !present[k];
              syncWebButtons();
              syncReadout();
              syncNote();
            });
          })(btns[b]);
        }
        H.$("#ecosystem-web-reset", extra).addEventListener("click", function () {
          present = { G: true, R: true, M: true, S: true, E: true };
          syncWebButtons();
          syncReadout();
          syncNote();
        });
        syncWebButtons();
      } else if (tab === "energy") {
        extra.innerHTML = H.range("ecosystem-eff", "能量传递效率", 5, 30, 1, eff, "%");
        H.$("#ecosystem-eff", extra).addEventListener("input", function (ev) {
          eff = Number(ev.target.value);
          var effOut = H.$("#ecosystem-eff-out", extra);
          if (effOut) effOut.textContent = eff + "%";
          syncReadout();
          syncNote();
          canvasObj.redraw();
        });
      } else {
        extra.innerHTML = "<div class='control' style='flex-basis:100%'>" +
          "<div class='control-head'><span>分解者（细菌、真菌）</span><output id='ecosystem-decomp-out'>" + (decomp ? "在场" : "缺席") + "</output></div>" +
          "<div class='btn-row'>" +
            "<button type='button' class='btn " + (decomp ? "btn-primary" : "btn-soft") + " btn-sm' id='ecosystem-decomp-on' aria-pressed='" + (decomp ? "true" : "false") + "'>有分解者</button>" +
            "<button type='button' class='btn " + (!decomp ? "btn-primary" : "btn-soft") + " btn-sm' id='ecosystem-decomp-off' aria-pressed='" + (!decomp ? "true" : "false") + "'>没有分解者</button>" +
          "</div></div>";
        H.$("#ecosystem-decomp-on", extra).addEventListener("click", function () { decomp = true; syncMatterButtons(); syncReadout(); syncNote(); canvasObj.redraw(); });
        H.$("#ecosystem-decomp-off", extra).addEventListener("click", function () { decomp = false; syncMatterButtons(); syncReadout(); syncNote(); canvasObj.redraw(); });
      }
    }
    function syncTabs() {
      for (var i = 0; i < tabBtns.length; i++) setPressed(tabBtns[i], tabBtns[i].getAttribute("data-eco-tab") === tab);
      tabOut.textContent = tab === "web" ? "食物网" : tab === "energy" ? "能量流动" : "物质循环";
    }
    function setTab(next) {
      tab = next;
      syncTabs();
      renderExtra();
      syncReadout();
      syncNote();
      canvasObj.redraw();
    }
    for (var ti = 0; ti < tabBtns.length; ti++) {
      (function (btn) {
        btn.addEventListener("click", function () { setTab(btn.getAttribute("data-eco-tab")); });
      })(tabBtns[ti]);
    }

    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      t += dt;
      if (tab === "web") {
        stepFoodWeb(dt);
        if (t - lastReadout > 0.2) {
          lastReadout = t;
          syncReadout();
        }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    syncTabs();
    renderExtra();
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

  /* ---------- 绘制小动物 / 云朵等公共图元 ---------- */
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
  function drawAntelope(g, x, baseY, s, phase) {
    g.save();
    g.translate(x, baseY);
    g.scale(s, s);
    g.strokeStyle = "#92400e";
    g.lineWidth = 2;
    g.lineCap = "round";
    var k = Math.sin(AT * 8 + phase) * 3;
    for (var i = 0; i < 4; i++) {
      var lx = -10 + i * 7;
      g.beginPath(); g.moveTo(lx, -12); g.lineTo(lx + (i < 2 ? k : -k), 0); g.stroke();
    }
    g.fillStyle = "#d97706";
    g.beginPath(); g.ellipse(0, -18, 14, 8, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#d97706";
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(10, -21); g.lineTo(17, -33); g.stroke();
    g.fillStyle = "#d97706";
    g.beginPath(); g.ellipse(19, -35, 5.5, 3.6, 0.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#78350f";
    g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(18, -38); g.quadraticCurveTo(17, -46, 21, -47); g.stroke();
    g.beginPath(); g.moveTo(21, -38); g.quadraticCurveTo(22, -46, 26, -45); g.stroke();
    g.beginPath(); g.moveTo(-14, -20); g.lineTo(-19, -14); g.stroke();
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
    g.strokeStyle = "rgba(0,0,0,0.18)";
    g.lineWidth = 1;
    g.beginPath(); g.arc(3, 0, 4, -1, 1); g.stroke();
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
    g.strokeStyle = "rgba(148,163,184,0.6)";
    g.lineWidth = 1.2;
    g.beginPath(); g.arc(-2, -24, 9, 0.3, 1.6); g.stroke();
    g.restore();
  }
  function drawTractor(g, x, baseY, s) {
    g.save();
    g.translate(x, baseY);
    g.scale(s, s);
    g.fillStyle = "#334155";
    g.beginPath(); g.arc(-10, 0, 9, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(15, 2, 12, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#94a3b8";
    g.beginPath(); g.arc(-10, 0, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(15, 2, 5, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#dc2626";
    fillRR(g, -18, -20, 28, 16, 4, "#dc2626");
    g.fillStyle = "#b91c1c";
    fillRR(g, -8, -34, 18, 18, 4, "#b91c1c");
    g.fillStyle = "#bae6fd";
    fillRR(g, -5, -31, 12, 9, 2, "#bae6fd");
    g.fillStyle = "#475569";
    g.fillRect(7, -44, 4, 12);
    for (var i = 0; i < 3; i++) {
      var sm = (AT * 0.7 + i * 0.33) % 1;
      g.fillStyle = "rgba(148,163,184," + (0.55 * (1 - sm)).toFixed(2) + ")";
      g.beginPath(); g.arc(9 + sm * 12, -46 - sm * 16, 3 + sm * 4, 0, Math.PI * 2); g.fill();
    }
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
     3. biosphere：生物圈
     ============================================================ */
  DEMOS.biosphere = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='biosphere-canvas' class='demo-canvas' aria-label='地球生物圈范围与六种生态系统动画'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex-basis:100%'>" +
            "<div class='control-head'><span>切换生态系统</span><output id='biosphere-scene-out'>森林</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' data-bio-scene='forest' aria-pressed='true' style='flex:1 1 27%;min-width:60px'>森林</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-bio-scene='grassland' aria-pressed='false' style='flex:1 1 27%;min-width:60px'>草原</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-bio-scene='ocean' aria-pressed='false' style='flex:1 1 27%;min-width:60px'>海洋</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-bio-scene='wetland' aria-pressed='false' style='flex:1 1 27%;min-width:60px'>湿地</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-bio-scene='farmland' aria-pressed='false' style='flex:1 1 27%;min-width:60px'>农田</button>" +
              "<button type='button' class='btn btn-soft btn-sm' data-bio-scene='city' aria-pressed='false' style='flex:1 1 27%;min-width:60px'>城市</button>" +
            "</div>" +
          "</div>" +
          "<div class='control' style='flex:0 0 auto'>" +
            "<div class='control-head'><span>地球圈层标注</span><output id='biosphere-layers-out'>显示</output></div>" +
            "<div class='btn-row'><button type='button' class='btn btn-primary btn-sm' id='biosphere-layers' aria-pressed='true'>圈层标注：开</button></div>" +
          "</div>" +
        "</div>" +
        "<div class='readout' id='biosphere-readout'></div>" +
        "<div class='demo-note' id='biosphere-note'></div>" +
      "</div>";

    var canvas = H.$("#biosphere-canvas", container);
    var readout = H.$("#biosphere-readout", container);
    var noteEl = H.$("#biosphere-note", container);
    var sceneOut = H.$("#biosphere-scene-out", container);
    var layersBtn = H.$("#biosphere-layers", container);
    var layersOut = H.$("#biosphere-layers-out", container);
    var tabBtns = H.$$("[data-bio-scene]", container);

    var BIOS = {
      forest: { name: "森林生态系统", short: "森林", producer: "乔木、灌木、草本", consumer: "松鼠、鸟、昆虫", note: "森林生态系统分布在湿润或较湿润的地区，动植物种类繁多，有“绿色水库”“地球之肺”之称，能涵养水源、保持水土。" },
      grassland: { name: "草原生态系统", short: "草原", producer: "草本植物", consumer: "羚羊、兔、昆虫", note: "草原生态系统分布在干旱地区，年降水量少，以草本植物为主，是重要的畜牧业基地。" },
      ocean: { name: "海洋生态系统", short: "海洋", producer: "浮游植物、海藻", consumer: "鱼、虾、鲸", note: "海洋生态系统面积广大，约占地球表面积的 71%。浮游植物大量进行光合作用，是重要的氧气来源。" },
      wetland: { name: "湿地生态系统", short: "湿地", producer: "芦苇、水草", consumer: "水鸟、鱼、虾", note: "湿地生态系统水陆交界，有“地球之肾”之称，能净化水质、蓄洪抗旱，还是许多水鸟的栖息地。" },
      farmland: { name: "农田生态系统", short: "农田", producer: "水稻、小麦等作物", consumer: "昆虫、麻雀", note: "农田生态系统是人工生态系统，以农作物为主，需要人浇水、施肥、除草，动植物种类相对较少。" },
      city: { name: "城市生态系统", short: "城市", producer: "绿化树木、草坪", consumer: "人、宠物、鸟", note: "城市生态系统以人为主体，人口密集，物质和能量需要从外部输入，产生的废物也要靠外部处理。" }
    };
    var scene = "forest";
    var showLayers = true;
    var sceneFade = 0;
    var t = 0, last = 0, raf = 0, alive = true;

    function drawBiosphereTop(g, w) {
      var topH = 152;
      var bg = g.createLinearGradient(0, 0, 0, topH);
      bg.addColorStop(0, "#dbeafe");
      bg.addColorStop(1, "#f0f9ff");
      g.fillStyle = bg;
      g.fillRect(0, 0, w, topH);
      var r = clamp(w * 0.125, 30, 42);
      var blockW = 290;
      var shift = Math.max(0, (w - blockW) / 2);
      var ecx = r + 26 + shift;
      var ecy = 80;
      var glow = g.createRadialGradient(ecx, ecy, r * 0.8, ecx, ecy, r + 26);
      glow.addColorStop(0, "rgba(125,211,252,0.35)");
      glow.addColorStop(1, "rgba(125,211,252,0)");
      g.fillStyle = glow;
      g.beginPath(); g.arc(ecx, ecy, r + 26, 0, Math.PI * 2); g.fill();
      g.save();
      g.beginPath(); g.arc(ecx, ecy, r, 0, Math.PI * 2); g.clip();
      var sea = g.createLinearGradient(0, ecy - r, 0, ecy + r);
      sea.addColorStop(0, "#38bdf8");
      sea.addColorStop(1, "#2563eb");
      g.fillStyle = sea;
      g.fillRect(ecx - r, ecy - r, r * 2, r * 2);
      var span = r * 3;
      for (var k = 0; k < 3; k++) {
        var cx0 = ecx - r * 1.5 + ((t * 9 + k * r * 1.0) % span);
        var cy0 = ecy + (k === 0 ? -r * 0.38 : k === 1 ? r * 0.22 : -r * 0.02);
        g.fillStyle = k === 1 ? "#4ade80" : "#22c55e";
        g.beginPath(); g.ellipse(cx0, cy0, r * 0.56, r * 0.36, 0.2 * k, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(cx0 + r * 0.3, cy0 + r * 0.16, r * 0.3, r * 0.24, 0, 0, Math.PI * 2); g.fill();
      }
      for (var c = 0; c < 2; c++) {
        var cxx = ecx - r * 1.4 + ((t * 13 + c * r * 1.5) % (r * 3.2));
        g.fillStyle = "rgba(255,255,255,0.6)";
        g.beginPath(); g.ellipse(cxx, ecy - r * 0.55 + c * r * 0.8, r * 0.42, r * 0.13, 0, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      g.strokeStyle = "rgba(37,99,235,0.35)";
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(ecx, ecy, r, 0, Math.PI * 2); g.stroke();
      g.save();
      g.lineWidth = 7;
      g.lineCap = "round";
      g.strokeStyle = "rgba(125,211,252,0.55)";
      g.beginPath(); g.arc(ecx, ecy, r + 9, 0, Math.PI * 2); g.stroke();
      if (showLayers) {
        g.strokeStyle = "#fbbf24";
        g.beginPath(); g.arc(ecx, ecy, r + 9, H.rad(-145), H.rad(-35)); g.stroke();
        g.strokeStyle = "#38bdf8";
        g.beginPath(); g.arc(ecx, ecy, r + 9, H.rad(-25), H.rad(75)); g.stroke();
        g.strokeStyle = "#c08457";
        g.beginPath(); g.arc(ecx, ecy, r + 9, H.rad(85), H.rad(175)); g.stroke();
      }
      g.restore();
      var lx = ecx + r + 34;
      if (showLayers) {
        var rows = [
          { color: "#f59e0b", text: "大气圈的底部", y: ecy - 27 },
          { color: "#0ea5e9", text: "水圈的大部", y: ecy + 1 },
          { color: "#a16207", text: "岩石圈的表面", y: ecy + 29 }
        ];
        for (var i = 0; i < rows.length; i++) {
          var row = rows[i];
          g.fillStyle = row.color;
          g.beginPath(); g.arc(lx, row.y - 4.5, 4, 0, Math.PI * 2); g.fill();
          txt(g, row.text, lx + 10, row.y, 12.5, "#334155", "700");
        }
        txt(g, "最大的生态系统", ecx, 142, 11.5, "#64748b", "600", "center");
      } else {
        txt(g, "生物圈", lx, ecy - 12, 22, "#0f172a", "800");
        txt(g, "最大的生态系统", lx, ecy + 10, 12.5, "#334155", "700");
        txt(g, "厚约 20 千米", lx, ecy + 29, 11.5, "#64748b", "600");
      }
      tag(g, showLayers ? "生物圈的范围" : "地球与生物圈", 12, 10, "rgba(255,255,255,0.92)", "#334155", 12);
    }

    function drawForestScene(g, w, h) {
      var top = 154;
      var sky = g.createLinearGradient(0, top, 0, h);
      sky.addColorStop(0, "#bfe3ff"); sky.addColorStop(0.55, "#e0f2fe"); sky.addColorStop(1, "#dcfce7");
      g.fillStyle = sky;
      g.fillRect(0, top, w, h - top);
      g.fillStyle = "rgba(253,224,71,0.25)";
      g.beginPath(); g.arc(w - 42, top + 34, 24, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(w - 42, top + 34, 14, 0, Math.PI * 2); g.fill();
      drawCloud(g, w * 0.36 + Math.sin(t * 0.25) * 6, top + 30, 0.85);
      g.fillStyle = "#a7f3d0";
      g.beginPath(); g.moveTo(0, top + 120); g.quadraticCurveTo(w * 0.25, top + 82, w * 0.5, top + 112); g.quadraticCurveTo(w * 0.78, top + 138, w, top + 104); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      g.fillStyle = "#6ee7b7";
      g.beginPath(); g.moveTo(0, top + 150); g.quadraticCurveTo(w * 0.3, top + 120, w * 0.58, top + 150); g.quadraticCurveTo(w * 0.82, top + 170, w, top + 146); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      var trees = [[0.12, 0.86, 62], [0.3, 0.9, 52], [0.48, 0.84, 70], [0.67, 0.92, 56], [0.85, 0.86, 64]];
      for (var i = 0; i < trees.length; i++) drawTree(g, w * trees[i][0], top + trees[i][1] * (h - top), trees[i][2], i * 1.3);
      g.fillStyle = "#22c55e";
      g.fillRect(0, h - 22, w, 22);
      g.fillStyle = "#16a34a";
      for (var b = 0; b < 8; b++) {
        var bx = w * (0.05 + b * 0.13);
        g.beginPath(); g.arc(bx, h - 20, 9, Math.PI, Math.PI * 2); g.fill();
      }
      for (var l = 0; l < 5; l++) {
        var lx = (l * 61 + 20) % w;
        var ly = top + 60 + ((t * 26 + l * 37) % 120);
        g.save();
        g.globalAlpha = 0.7;
        g.fillStyle = "#86efac";
        g.beginPath(); g.ellipse(lx + Math.sin(t + l) * 10, ly, 3.4, 2, 0.6, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      drawBird(g, ((t * 24 + 50) % (w + 50)) - 25, top + 54 + Math.sin(t * 2) * 5, 6, "#334155", t);
      drawBird(g, ((t * 18 + 180) % (w + 50)) - 25, top + 74 + Math.sin(t * 2 + 1) * 4, 4.5, "#475569", t + 1);
      tag(g, "森林生态系统", 12, top + 8, "rgba(255,255,255,0.92)", "#166534", 12.5);
    }

    function drawGrasslandScene(g, w, h) {
      var top = 154;
      var sky = g.createLinearGradient(0, top, 0, h);
      sky.addColorStop(0, "#bae6fd"); sky.addColorStop(0.6, "#fef9c3"); sky.addColorStop(1, "#fde68a");
      g.fillStyle = sky;
      g.fillRect(0, top, w, h - top);
      g.fillStyle = "rgba(253,224,71,0.25)";
      g.beginPath(); g.arc(w - 40, top + 32, 23, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(w - 40, top + 32, 14, 0, Math.PI * 2); g.fill();
      drawCloud(g, w * 0.3 + Math.sin(t * 0.2) * 8, top + 34, 0.8);
      drawCloud(g, w * 0.72 + Math.sin(t * 0.16 + 2) * 6, top + 62, 0.55);
      g.fillStyle = "#d9f99d";
      g.beginPath(); g.moveTo(0, top + 118); g.quadraticCurveTo(w * 0.3, top + 80, w * 0.6, top + 112); g.quadraticCurveTo(w * 0.85, top + 128, w, top + 100); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      g.fillStyle = "#a3e635";
      g.beginPath(); g.moveTo(0, top + 158); g.quadraticCurveTo(w * 0.35, top + 130, w * 0.66, top + 160); g.quadraticCurveTo(w * 0.86, top + 174, w, top + 152); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      g.fillStyle = "#84cc16";
      g.fillRect(0, h - 30, w, 30);
      for (var i = 0; i < 26; i++) {
        var gx = ((i * 47 + 11) % 97) / 97 * w;
        var gy = top + 120 + ((i * 29) % 60) / 60 * 90;
        var sway = Math.sin(t * 1.8 + i * 0.8) * 3;
        g.strokeStyle = i % 3 === 0 ? "#65a30d" : "#4d7c0f";
        g.lineWidth = 1.8;
        g.lineCap = "round";
        g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + sway * 0.5, gy - 7, gx + sway, gy - 13); g.stroke();
        g.beginPath(); g.moveTo(gx + 3, gy); g.quadraticCurveTo(gx + 3 + sway * 0.5, gy - 6, gx + 5 + sway, gy - 10); g.stroke();
      }
      drawAntelope(g, ((t * 22 + 40) % (w + 100)) - 50, h - 30, 1.0, 0);
      drawAntelope(g, ((t * 16 + 150) % (w + 100)) - 50, h - 18, 0.8, 1.6);
      drawBird(g, ((t * 20 + 90) % (w + 40)) - 20, top + 52 + Math.sin(t * 2) * 4, 5.5, "#475569", t);
      tag(g, "草原生态系统", 12, top + 8, "rgba(255,255,255,0.92)", "#3f6212", 12.5);
    }

    function drawOceanScene(g, w, h) {
      var top = 154;
      var sky = g.createLinearGradient(0, top, 0, top + 40);
      sky.addColorStop(0, "#bae6fd"); sky.addColorStop(1, "#7dd3fc");
      g.fillStyle = sky;
      g.fillRect(0, top, w, 40);
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(w - 42, top + 18, 11, 0, Math.PI * 2); g.fill();
      var sea = g.createLinearGradient(0, top, 0, h);
      sea.addColorStop(0, "#38bdf8"); sea.addColorStop(0.5, "#0284c7"); sea.addColorStop(1, "#075985");
      g.fillStyle = sea;
      g.fillRect(0, top + 26, w, h - top - 26);
      g.fillStyle = "#7dd3fc";
      g.beginPath(); g.moveTo(0, top + 36);
      for (var x = 0; x <= w + 8; x += 8) g.lineTo(x, top + 30 + Math.sin(x * 0.05 + t * 1.6) * 4 + Math.sin(x * 0.09 - t * 1.1) * 2);
      g.lineTo(w, top + 48); g.lineTo(0, top + 48); g.closePath(); g.fill();
      g.save();
      g.globalAlpha = 0.16;
      g.fillStyle = "#e0f2fe";
      for (var r = 0; r < 3; r++) {
        g.beginPath();
        g.moveTo(w * (0.2 + r * 0.25), top + 38);
        g.lineTo(w * (0.32 + r * 0.25), top + 38);
        g.lineTo(w * (0.5 + r * 0.25), h);
        g.lineTo(w * (0.24 + r * 0.25), h);
        g.closePath(); g.fill();
      }
      g.restore();
      for (var s = 0; s < 6; s++) {
        var sx = w * (0.08 + s * 0.16) + (s % 2) * 8;
        var sway = Math.sin(t * 1.5 + s * 0.9) * 9;
        g.strokeStyle = s % 2 ? "#16a34a" : "#22c55e";
        g.lineWidth = 4.5;
        g.lineCap = "round";
        g.beginPath(); g.moveTo(sx, h - 6); g.quadraticCurveTo(sx + sway * 0.4, h - 40, sx + sway, h - 76 - (s % 3) * 8); g.stroke();
        g.fillStyle = "#4ade80";
        g.beginPath(); g.ellipse(sx + sway * 0.6, h - 52, 5, 11, 0.4, 0, Math.PI * 2); g.fill();
      }
      var fish = [
        { off: 0, y: 0.42, s: 1.0, color: "#fbbf24", speed: 26, dir: 1 },
        { off: 90, y: 0.62, s: 0.85, color: "#fb7185", speed: 34, dir: 1 },
        { off: 190, y: 0.5, s: 0.75, color: "#f97316", speed: 20, dir: -1 },
        { off: 140, y: 0.78, s: 0.9, color: "#fde047", speed: 28, dir: 1 }
      ];
      var total = w + 80;
      for (var f = 0; f < fish.length; f++) {
        var fi = fish[f];
        var fx = fi.dir > 0 ? ((t * fi.speed + fi.off) % total) - 40 : w + 40 - ((t * fi.speed + fi.off) % total);
        var fy = top + (h - top) * fi.y + Math.sin(t * 2.2 + f) * 6;
        drawFish(g, fx, fy, fi.s, fi.color, fi.dir, f);
      }
      for (var b = 0; b < 10; b++) {
        var bx = ((b * 53 + 17) % 100) / 100 * w + Math.sin(t * 1.4 + b) * 5;
        var by = h - 10 - ((t * (16 + (b % 3) * 8) + b * 23) % 150);
        g.strokeStyle = "rgba(255,255,255,0.65)";
        g.lineWidth = 1.2;
        g.beginPath(); g.arc(bx, by, 2 + (b % 3), 0, Math.PI * 2); g.stroke();
      }
      tag(g, "海洋生态系统", 12, top + 8, "rgba(255,255,255,0.92)", "#075985", 12.5);
    }

    function drawWetlandScene(g, w, h) {
      var top = 154;
      var sky = g.createLinearGradient(0, top, 0, h - 60);
      sky.addColorStop(0, "#bae6fd"); sky.addColorStop(0.7, "#e0f2fe"); sky.addColorStop(1, "#ecfdf5");
      g.fillStyle = sky;
      g.fillRect(0, top, w, h - top);
      g.fillStyle = "rgba(253,224,71,0.22)";
      g.beginPath(); g.arc(w - 42, top + 30, 23, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(w - 42, top + 30, 14, 0, Math.PI * 2); g.fill();
      drawCloud(g, w * 0.3 + Math.sin(t * 0.2) * 7, top + 34, 0.8);
      g.fillStyle = "#a7f3d0";
      g.beginPath(); g.moveTo(0, h - 80); g.quadraticCurveTo(w * 0.25, h - 128, w * 0.55, h - 94); g.quadraticCurveTo(w * 0.8, h - 72, w, h - 104); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      var waterY = h - 84;
      var wg = g.createLinearGradient(0, waterY, 0, h);
      wg.addColorStop(0, "#7dd3fc"); wg.addColorStop(1, "#0284c7");
      g.fillStyle = wg;
      g.fillRect(0, waterY, w, h - waterY);
      g.fillStyle = "rgba(255,255,255,0.28)";
      for (var r = 0; r < 4; r++) {
        var ry = waterY + 14 + r * 20;
        var rx = w * (0.12 + r * 0.23) + Math.sin(t * 0.9 + r) * 16;
        g.beginPath(); g.ellipse(rx, ry, 26 - r * 3, 3.2, 0, 0, Math.PI * 2); g.fill();
      }
      for (var p = 0; p < 3; p++) {
        var px = w * (0.26 + p * 0.2) + (p % 2) * 10;
        var py = h - 40 + (p % 2) * 14;
        g.fillStyle = "#22c55e";
        g.beginPath(); g.ellipse(px, py, 16, 6.5, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#86efac";
        g.beginPath(); g.ellipse(px - 3, py - 1.5, 8, 2.4, 0, 0, Math.PI * 2); g.fill();
        if (p === 1) {
          g.fillStyle = "#f9a8d4";
          g.beginPath(); g.arc(px + 4, py - 4, 4, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#fde047";
          g.beginPath(); g.arc(px + 4, py - 4, 1.8, 0, Math.PI * 2); g.fill();
        }
      }
      for (var i = 0; i < 9; i++) {
        var side = i < 5 ? 0.05 + i * 0.045 : 0.82 + (i - 5) * 0.04;
        var rx0 = w * side;
        var rh = 62 + (i % 3) * 16;
        var sway = Math.sin(t * 1.6 + i) * 6;
        var baseY = waterY + 10;
        g.strokeStyle = i % 2 ? "#4d7c0f" : "#65a30d";
        g.lineWidth = 2.4;
        g.lineCap = "round";
        g.beginPath(); g.moveTo(rx0, baseY); g.quadraticCurveTo(rx0 + sway * 0.5, baseY - rh * 0.6, rx0 + sway, baseY - rh); g.stroke();
        if (i % 2 === 0) fillRR(g, rx0 + sway - 3, baseY - rh - 12, 6, 15, 3, "#92400e");
      }
      drawEgret(g, w * 0.64, waterY + 8, 1.0);
      var dx = w * 0.4 + Math.sin(t * 0.9) * w * 0.16;
      var dy = top + 70 + Math.sin(t * 2.3) * 10;
      g.save();
      g.translate(dx, dy);
      g.strokeStyle = "#0ea5e9";
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(-8, 0); g.lineTo(10, 0); g.stroke();
      g.fillStyle = "rgba(125,211,252,0.65)";
      g.beginPath(); g.ellipse(-1, -5, 8, 3, -0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(3, -5, 8, 3, -0.3, 0, Math.PI * 2); g.fill();
      g.restore();
      tag(g, "湿地生态系统", 12, top + 8, "rgba(255,255,255,0.92)", "#0e7490", 12.5);
    }

    function drawFarmlandScene(g, w, h) {
      var top = 154;
      var sky = g.createLinearGradient(0, top, 0, h - 100);
      sky.addColorStop(0, "#bae6fd"); sky.addColorStop(0.7, "#e0f2fe"); sky.addColorStop(1, "#fef9c3");
      g.fillStyle = sky;
      g.fillRect(0, top, w, h - top);
      g.fillStyle = "rgba(253,224,71,0.25)";
      g.beginPath(); g.arc(w - 40, top + 30, 23, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(w - 40, top + 30, 14, 0, Math.PI * 2); g.fill();
      drawCloud(g, w * 0.28 + Math.sin(t * 0.18) * 8, top + 32, 0.8);
      drawCloud(g, w * 0.68 + Math.sin(t * 0.14 + 1) * 6, top + 60, 0.5);
      g.fillStyle = "#bbf7d0";
      g.beginPath(); g.moveTo(0, top + 96); g.quadraticCurveTo(w * 0.28, top + 66, w * 0.56, top + 96); g.quadraticCurveTo(w * 0.82, top + 116, w, top + 88); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill();
      var hy = top + 106;
      g.fillStyle = "#a3e635";
      g.fillRect(0, hy, w, h - hy);
      for (var i = 0; i < 6; i++) {
        var y0 = hy + 8 + i * 17;
        g.fillStyle = i % 2 === 0 ? "rgba(77,124,15,0.24)" : "rgba(132,204,22,0.3)";
        g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(w * 0.5, y0 - 8, w, y0); g.lineTo(w, y0 + 9); g.quadraticCurveTo(w * 0.5, y0 + 1, 0, y0 + 9); g.closePath(); g.fill();
        for (var c = 0; c < 8; c++) {
          var cx = ((c * 43 + i * 17 + 12) % 100) / 100 * w;
          var sway = Math.sin(t * 1.7 + c + i) * 2.2;
          g.strokeStyle = "#166534";
          g.lineWidth = 1.5;
          g.lineCap = "round";
          g.beginPath(); g.moveTo(cx, y0 + 5); g.lineTo(cx + sway, y0 - 3); g.stroke();
          g.beginPath(); g.moveTo(cx + 3, y0 + 5); g.lineTo(cx + 3 + sway, y0 - 1); g.stroke();
        }
      }
      var bx = w * 0.74, by = hy + 16;
      g.fillStyle = "#dc2626";
      g.fillRect(bx, by - 30, 42, 30);
      g.fillStyle = "#7f1d1d";
      g.beginPath(); g.moveTo(bx - 5, by - 30); g.lineTo(bx + 21, by - 48); g.lineTo(bx + 47, by - 30); g.closePath(); g.fill();
      g.fillStyle = "#fef3c7";
      g.fillRect(bx + 14, by - 22, 13, 22);
      g.strokeStyle = "#92400e";
      g.lineWidth = 1.4;
      g.strokeRect(bx + 14, by - 22, 13, 22);
      var tx = w * (0.1 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.35)));
      drawTractor(g, tx, h - 42, 1.0);
      drawBird(g, ((t * 22 + 70) % (w + 40)) - 20, top + 58 + Math.sin(t * 2) * 4, 5.2, "#475569", t);
      tag(g, "农田生态系统", 12, top + 8, "rgba(255,255,255,0.92)", "#3f6212", 12.5);
    }

    function drawCityScene(g, w, h) {
      var top = 154;
      var sky = g.createLinearGradient(0, top, 0, h - 100);
      sky.addColorStop(0, "#bfdbfe"); sky.addColorStop(1, "#e0f2fe");
      g.fillStyle = sky;
      g.fillRect(0, top, w, h - top);
      g.fillStyle = "rgba(253,224,71,0.25)";
      g.beginPath(); g.arc(w - 42, top + 32, 23, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fde047";
      g.beginPath(); g.arc(w - 42, top + 32, 14, 0, Math.PI * 2); g.fill();
      drawCloud(g, w * 0.32 + Math.sin(t * 0.18) * 8, top + 34, 0.8);
      var baseY = h - 42;
      var bldg = [
        { x: 0.04, w: 0.16, h: 74, c: "#94a3b8" },
        { x: 0.22, w: 0.14, h: 104, c: "#64748b" },
        { x: 0.38, w: 0.16, h: 84, c: "#cbd5e1" },
        { x: 0.56, w: 0.14, h: 116, c: "#475569" },
        { x: 0.72, w: 0.15, h: 78, c: "#94a3b8" },
        { x: 0.88, w: 0.12, h: 96, c: "#64748b" }
      ];
      for (var i = 0; i < bldg.length; i++) {
        var b = bldg[i];
        var bx = w * b.x, bw = Math.max(28, w * b.w), bh = b.h;
        fillRR(g, bx, baseY - bh, bw, bh + 6, 4, b.c);
        for (var r = 0; r < Math.floor(bh / 18); r++) {
          for (var c = 0; c < 2; c++) {
            var wx = bx + 7 + c * (bw * 0.42);
            var wy = baseY - bh + 10 + r * 17;
            var lit = ((i * 7 + r * 3 + c * 5) % 5) < 2;
            fillRR(g, wx, wy, Math.max(6, bw * 0.24), 8, 1.5, lit ? "#fde68a" : "rgba(255,255,255,0.35)");
          }
        }
      }
      drawTree(g, w * 0.12, baseY + 10, 34, 2.1);
      drawTree(g, w * 0.83, baseY + 12, 38, 3.4);
      g.fillStyle = "#334155";
      g.fillRect(0, baseY + 6, w, h - baseY - 6);
      g.fillStyle = "rgba(255,255,255,0.6)";
      for (var d = 0; d < 7; d++) g.fillRect(10 + d * 44, baseY + 20, 20, 3);
      drawCar(g, ((t * 26 + 20) % (w + 60)) - 30, baseY + 12, 1, "#ef4444");
      drawCar(g, w + 30 - ((t * 20 + 80) % (w + 60)), baseY + 28, 0.9, "#3b82f6");
      drawBird(g, ((t * 18 + 100) % (w + 40)) - 20, top + 50 + Math.sin(t * 2) * 4, 5, "#475569", t);
      tag(g, "城市生态系统", 12, top + 8, "rgba(255,255,255,0.92)", "#334155", 12.5);
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      drawBiosphereTop(g, w);
      if (scene === "forest") drawForestScene(g, w, h);
      else if (scene === "grassland") drawGrasslandScene(g, w, h);
      else if (scene === "ocean") drawOceanScene(g, w, h);
      else if (scene === "wetland") drawWetlandScene(g, w, h);
      else if (scene === "farmland") drawFarmlandScene(g, w, h);
      else drawCityScene(g, w, h);
      if (sceneFade > 0.01) {
        g.fillStyle = "rgba(240,249,255," + (0.85 * sceneFade).toFixed(2) + ")";
        g.fillRect(0, 152, w, h - 152);
      }
    }
    var canvasObj = H.fitCanvas(canvas, draw, 360);

    function sceneReadout() {
      return "<div class='readout-item'><div class='readout-label'>当前生态系统</div><div class='readout-value'>" + BIOS[scene].name + "</div></div>" +
        "<div class='readout-item'><div class='readout-label'>主要生产者</div><div class='readout-value' style='font-size:14px'>" + BIOS[scene].producer + "</div></div>" +
        "<div class='readout-item'><div class='readout-label'>常见动物</div><div class='readout-value' style='font-size:14px'>" + BIOS[scene].consumer + "</div></div>" +
        "<div class='readout-item'><div class='readout-label'>最大的生态系统</div><div class='readout-value'>生物圈<small> 厚约 20 千米</small></div></div>";
    }
    function syncUI() {
      sceneOut.textContent = BIOS[scene].short;
      readout.innerHTML = sceneReadout();
      noteEl.textContent = BIOS[scene].note + " 生物圈是最大的生态系统，范围包括大气圈的底部、水圈的大部和岩石圈的表面。";
      for (var i = 0; i < tabBtns.length; i++) setPressed(tabBtns[i], tabBtns[i].getAttribute("data-bio-scene") === scene);
      setPressed(layersBtn, showLayers);
      layersBtn.textContent = "圈层标注：" + (showLayers ? "开" : "关");
      layersOut.textContent = showLayers ? "显示" : "隐藏";
    }
    function setScene(key) {
      scene = key;
      sceneFade = 1;
      syncUI();
      canvasObj.redraw();
    }
    for (var i = 0; i < tabBtns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () { setScene(btn.getAttribute("data-bio-scene")); });
      })(tabBtns[i]);
    }
    layersBtn.addEventListener("click", function () {
      showLayers = !showLayers;
      syncUI();
      canvasObj.redraw();
    });

    function loop(now) {
      if (!alive) return;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      t += dt;
      AT = t;
      if (sceneFade > 0) sceneFade = Math.max(0, sceneFade - dt * 3.2);
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    AT = 0;
    syncUI();
    last = performance.now();
    raf = requestAnimationFrame(loop);

    return function cleanup() {
      alive = false;
      cancelAnimationFrame(raf);
      canvasObj.destroy();
    };
  };

  /* ============================================================
     4. ecobottle：设计并制作生态瓶
     ============================================================ */
  DEMOS.ecobottle = function (container, ctx) {
    container.innerHTML =
      "<div class='demo-wrap'>" +
        "<canvas id='ecobottle-canvas' class='demo-canvas' aria-label='生态瓶动画：调节瓶子、水草、小鱼、分解者、密封和光照，观察氧气和二氧化碳变化'></canvas>" +
        "<div class='demo-controls'>" +
          "<div class='control' style='flex:1 1 128px;min-width:116px'>" +
            "<div class='control-head'><span>瓶子大小</span><output id='ecobottle-size-out'>大瓶</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='ecobottle-size-big' aria-pressed='true'>大瓶</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='ecobottle-size-small' aria-pressed='false'>小瓶</button>" +
            "</div>" +
          "</div>" +
          "<div class='control' style='flex:1 1 128px;min-width:116px'>" +
            "<div class='control-head'><span>瓶口</span><output id='ecobottle-seal-out'>密封</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='ecobottle-seal-on' aria-pressed='true'>密封</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='ecobottle-seal-off' aria-pressed='false'>敞口</button>" +
            "</div>" +
          "</div>" +
          "<div class='control' style='flex:1 1 128px;min-width:116px'>" +
            "<div class='control-head'><span>瓶底</span><output id='ecobottle-sand-out'>铺沙</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='ecobottle-sand-on' aria-pressed='true'>铺沙</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='ecobottle-sand-off' aria-pressed='false'>不铺沙</button>" +
            "</div>" +
          "</div>" +
          "<div class='control' style='flex:1 1 128px;min-width:116px'>" +
            "<div class='control-head'><span>分解者</span><output id='ecobottle-decomp-out'>加入</output></div>" +
            "<div class='btn-row'>" +
              "<button type='button' class='btn btn-primary btn-sm' id='ecobottle-decomp-on' aria-pressed='true'>加入</button>" +
              "<button type='button' class='btn btn-soft btn-sm' id='ecobottle-decomp-off' aria-pressed='false'>不加</button>" +
            "</div>" +
          "</div>" +
          H.range("ecobottle-plants", "水草（生产者）", 0, 6, 1, 3, " 株") +
          H.range("ecobottle-animals", "小鱼 / 小虾（消费者）", 0, 4, 1, 1, " 条") +
          H.range("ecobottle-water", "水量", 35, 95, 1, 70, "%") +
          H.range("ecobottle-light", "光照", 0, 100, 1, 80, "%") +
          "<div class='btn-row' style='flex:0 0 auto;align-self:flex-end'>" +
            "<button type='button' class='btn btn-primary btn-sm' id='ecobottle-run'>开始观察</button>" +
            "<button type='button' class='btn btn-soft btn-sm' id='ecobottle-reset'>重置观察</button>" +
          "</div>" +
        "</div>" +
        "<div class='readout' id='ecobottle-readout'></div>" +
        "<div class='demo-note' id='ecobottle-note'></div>" +
      "</div>";

    var canvas = H.$("#ecobottle-canvas", container);
    var readout = H.$("#ecobottle-readout", container);
    var noteEl = H.$("#ecobottle-note", container);
    var runBtn = H.$("#ecobottle-run", container);
    var resetBtn = H.$("#ecobottle-reset", container);
    var plantsInput = H.$("#ecobottle-plants", container);
    var animalsInput = H.$("#ecobottle-animals", container);
    var waterInput = H.$("#ecobottle-water", container);
    var lightInput = H.$("#ecobottle-light", container);
    var plantsOut = H.$("#ecobottle-plants-out", container);
    var animalsOut = H.$("#ecobottle-animals-out", container);
    var waterOut = H.$("#ecobottle-water-out", container);
    var lightOut = H.$("#ecobottle-light-out", container);
    var sizeOut = H.$("#ecobottle-size-out", container);
    var sealOut = H.$("#ecobottle-seal-out", container);
    var sandOut = H.$("#ecobottle-sand-out", container);
    var decompOut = H.$("#ecobottle-decomp-out", container);
    var btnBig = H.$("#ecobottle-size-big", container);
    var btnSmall = H.$("#ecobottle-size-small", container);
    var btnSealOn = H.$("#ecobottle-seal-on", container);
    var btnSealOff = H.$("#ecobottle-seal-off", container);
    var btnSandOn = H.$("#ecobottle-sand-on", container);
    var btnSandOff = H.$("#ecobottle-sand-off", container);
    var btnDecompOn = H.$("#ecobottle-decomp-on", container);
    var btnDecompOff = H.$("#ecobottle-decomp-off", container);

    var cfg = { big: true, sealed: true, sand: true, decomp: true, plants: 3, animals: 1, water: 70, light: 80 };
    var gas = { o2: 75, co2: 25 };
    var waste = 0;
    var observing = false;
    var t = 0, last = 0, raf = 0, alive = true, lastUi = -1;

    function ecoInfo() {
      var cap = (cfg.big ? 8 : 4.5) * (0.55 + 0.45 * cfg.water / 100);
      var load = cfg.plants * 0.55 + cfg.animals * 1.6;
      var crowd = load > cap ? clamp(1 - 0.35 * (load - cap), 0.35, 1) : 1;
      return { cap: cap, load: load, crowd: crowd };
    }
    function statusInfo() {
      var eco = ecoInfo();
      if (cfg.animals > 0 && gas.o2 < 34) return { text: "失衡 · 缺氧", bg: "#b91c1c" };
      if (waste > 72) return { text: "失衡 · 水浑", bg: "#b91c1c" };
      if (cfg.plants === 0) return { text: "缺少生产者", bg: "#b45309" };
      if (cfg.light === 0) return { text: "无光 · 无法光合", bg: "#b45309" };
      if (cfg.light < 30) return { text: "光照偏弱", bg: "#b45309" };
      if (!cfg.decomp && cfg.animals > 0) return { text: "缺分解者", bg: "#b45309" };
      if (!cfg.sealed) return { text: "敞口 · 非封闭", bg: "#b45309" };
      if (cfg.animals === 0) return { text: "稳定 · 只有生产者", bg: "#15803d" };
      if (eco.load > eco.cap * 1.15) return { text: "太挤了", bg: "#b45309" };
      return { text: "稳定", bg: "#15803d" };
    }
    function fishInfo() {
      var eco = ecoInfo();
      if (cfg.animals === 0) return { text: "没放", color: "#64748b" };
      if (gas.o2 < 22) return { text: "严重缺氧", color: "#b91c1c" };
      if (gas.o2 < 38) return { text: "浮头喘气", color: "#b45309" };
      if (waste > 72) return { text: "水质不适", color: "#b45309" };
      if (eco.load > eco.cap * 1.15) return { text: "空间有点挤", color: "#b45309" };
      return { text: "游动正常", color: "#15803d" };
    }
    function plantInfo() {
      if (cfg.plants === 0) return { text: "没放", color: "#64748b" };
      if (cfg.light === 0) return { text: "无光，停止光合", color: "#b45309" };
      if (cfg.light < 30) return { text: "光照不足，发黄", color: "#b45309" };
      return { text: "正在光合作用", color: "#15803d" };
    }
    function waterInfo() {
      if (waste < 25) return { text: "清澈", color: "#0369a1" };
      if (waste < 55) return { text: "有点浑", color: "#b45309" };
      if (waste < 72) return { text: "浑浊", color: "#b45309" };
      return { text: "发浑", color: "#b91c1c" };
    }
    function noteText() {
      var eco = ecoInfo();
      if (cfg.animals > 0 && gas.o2 < 34) return "氧气快用完了，小鱼 / 小虾浮到水面喘气。减少小鱼、增加水草或调亮光照，氧气就会慢慢回升。";
      if (waste > 72) return "瓶底积满残渣，水质变浑。加入分解者、铺一层沙，残渣才会被及时分解。";
      if (cfg.plants === 0) {
        return cfg.sealed ? "没有水草，就没有生产者制造氧气，密封瓶里的氧气只减不增，小鱼很快会缺氧。" : "没有水草，就没有生产者；敞口瓶虽然能靠空气交换得到一些氧气，但这不是一个自给自足的封闭生态系统。";
      }
      if (cfg.light === 0) return "没有光照，水草无法进行光合作用。把光照调亮，水草才能制造氧气、吸收二氧化碳。";
      if (cfg.light < 30) return "光照偏弱，水草的光合作用不够强。把光照调亮一些，氧气才会慢慢增加。";
      if (!cfg.decomp && cfg.animals > 0) return "缺少分解者，残渣和粪便越积越多，水质会慢慢变浑。试着加入分解者。";
      if (!cfg.sealed) return "瓶口敞着，气体与外界交换，这不是一个封闭的生态系统。密封起来，才能观察物质在瓶内循环。";
      if (cfg.animals === 0) return "瓶里只有生产者。加入 1~2 条小鱼或小虾，生态瓶里就同时有生产者、消费者和分解者了。";
      if (eco.load > eco.cap * 1.15) return "瓶子里太挤了：空间和氧气都不够。换大瓶，或者少放几条小鱼、少放几株水草。";
      if (!observing) return "点“开始观察”，看瓶里的氧气和二氧化碳随时间怎样变化。稳定的搭配：2~3 株水草、1 条小鱼、有分解者、铺沙、密封、光照充足。";
      return "水草在光照下进行光合作用，制造氧气、吸收二氧化碳；小鱼呼吸产生二氧化碳；分解者分解残渣。三者达到平衡，生态瓶就能稳定一段时间。";
    }

    function stepSim(dt) {
      var eco = ecoInfo();
      var waterF = 0.45 + 0.55 * cfg.water / 100;
      var photo = cfg.plants * (cfg.light / 100) * waterF * (cfg.sand ? 1 : 0.88) * eco.crowd * 4.8 * clamp(gas.co2 / 8, 0, 1);
      var resp = (cfg.animals * 3.2 + cfg.plants * 0.5 + (cfg.decomp ? 0.6 : 0) + 0.35) * clamp(gas.o2 / 12, 0, 1);
      var dO = (photo - resp) * dt;
      var no2, nco2;
      if (cfg.sealed) {
        var total = gas.o2 + gas.co2;
        no2 = clamp(gas.o2 + dO, 0, 100);
        nco2 = clamp(total - no2, 0, 100);
        no2 = clamp(total - nco2, 0, 100);
      } else {
        no2 = clamp(gas.o2 + dO + 0.9 * (100 - gas.o2) * dt, 0, 100);
        nco2 = clamp(gas.co2 - dO + 0.9 * (5 - gas.co2) * dt, 0, 100);
      }
      gas.o2 = no2;
      gas.co2 = nco2;
      var source = cfg.animals * 6 + cfg.plants * 0.2 + 0.2;
      var decay = cfg.decomp ? (cfg.sand ? 7.5 : 5.5) : 0.02;
      waste = clamp(waste + (source - decay * waste) * dt, 0, 100);
    }

    /* ---------- 生态瓶画面 ---------- */
    function jarLayout(w) {
      var bw = cfg.big ? Math.min(156, w * 0.56) : Math.min(112, w * 0.4);
      var cx = w / 2;
      var topY = 56, shoulderY = 80, botY = 300;
      var neckW = bw * 0.46;
      var l = cx - bw / 2, r = cx + bw / 2;
      var innerTop = shoulderY + 18, innerBot = botY - 7;
      var waterTop = innerBot - (innerBot - innerTop) * (0.35 + 0.65 * cfg.water / 100);
      var sandTop = cfg.sand ? innerBot - 15 : innerBot;
      return { bw: bw, cx: cx, topY: topY, shoulderY: shoulderY, botY: botY, neckW: neckW, l: l, r: r, innerTop: innerTop, innerBot: innerBot, waterTop: waterTop, sandTop: sandTop };
    }
    function jarPath(g, L) {
      var rad = Math.min(18, L.bw * 0.16);
      var nl = L.cx - L.neckW / 2, nr = L.cx + L.neckW / 2;
      g.beginPath();
      g.moveTo(nl, L.topY);
      g.lineTo(nr, L.topY);
      g.lineTo(nr, L.shoulderY - 10);
      g.quadraticCurveTo(L.r, L.shoulderY - 2, L.r, L.shoulderY + 12);
      g.lineTo(L.r, L.botY - rad);
      g.quadraticCurveTo(L.r, L.botY, L.r - rad, L.botY);
      g.lineTo(L.l + rad, L.botY);
      g.quadraticCurveTo(L.l, L.botY, L.l, L.botY - rad);
      g.lineTo(L.l, L.shoulderY + 12);
      g.quadraticCurveTo(L.l, L.shoulderY - 2, nl, L.shoulderY - 10);
      g.closePath();
    }
    function drawWaterGrass(g, x, baseY, hgt, good, phase) {
      var col = mixColor("#8f9a52", "#16a34a", good);
      var col2 = mixColor("#a3a35a", "#22c55e", good);
      g.save();
      g.translate(x, baseY);
      for (var k = -1; k <= 1; k++) {
        var sway = Math.sin(t * 1.5 + phase + k * 0.7) * (5 + 2 * Math.abs(k));
        g.strokeStyle = k === 0 ? col : col2;
        g.lineWidth = 3.4;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(k * 5, 0);
        g.quadraticCurveTo(k * 8 + sway * 0.4, -hgt * 0.45, k * 10 + sway, -hgt * (0.72 + 0.12 * Math.abs(k)));
        g.stroke();
      }
      g.restore();
    }
    function drawBottle(g, w, h) {
      var lf = clamp(cfg.light / 100, 0, 1);
      var lit = clamp(lf * 1.5, 0, 1);
      var bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, mixColor("#1e293b", "#fff7ed", lit));
      bg.addColorStop(0.68, mixColor("#334155", "#fef3c7", lit));
      bg.addColorStop(1, mixColor("#0f172a", "#e2e8f0", lit));
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(0, 306, w, 34);
      drawSun(g, w - 38, 52, 14, lf, t);
      var L = jarLayout(w);
      /* 桌面阴影 */
      g.fillStyle = "rgba(0,0,0,0.18)";
      g.beginPath(); g.ellipse(L.cx, L.botY + 4, L.bw * 0.44, 6, 0, 0, Math.PI * 2); g.fill();
      /* 瓶内 */
      g.save();
      jarPath(g, L);
      g.clip();
      g.fillStyle = "rgba(255,255,255,0.34)";
      g.fillRect(L.l - 2, L.topY, L.bw + 4, L.botY - L.topY + 4);
      if (cfg.sand) {
        fillRR(g, L.l + 2, L.sandTop, L.bw - 4, L.innerBot - L.sandTop + 4, 4, "#e7cf9b");
        g.fillStyle = "rgba(146,109,59,0.35)";
        for (var s = 0; s < 9; s++) {
          g.beginPath();
          g.arc(L.l + 12 + s * (L.bw - 24) / 8, L.sandTop + 5 + (s % 2) * 5, 1.5, 0, Math.PI * 2);
          g.fill();
        }
      } else {
        fillRR(g, L.l + 4, L.innerBot - 7, L.bw - 8, 10, 3, "rgba(100,116,139,0.35)");
      }
      var waterCol = mixColor("#7dd3fc", "#7a7a4d", clamp(waste / 85, 0, 1));
      g.save();
      g.globalAlpha = 0.84;
      g.fillStyle = waterCol;
      g.fillRect(L.l, L.waterTop, L.bw, L.innerBot - L.waterTop + 2);
      g.restore();
      /* 水面波光 */
      g.strokeStyle = "rgba(255,255,255,0.78)";
      g.lineWidth = 1.6;
      g.beginPath();
      for (var wx = L.l + 4; wx <= L.r - 4; wx += 6) {
        var wy = L.waterTop + Math.sin(wx * 0.09 + t * 2.2) * 2;
        if (wx === L.l + 4) g.moveTo(wx, wy);
        else g.lineTo(wx, wy);
      }
      g.stroke();
      /* 残渣微粒 */
      if (waste > 18) {
        for (var m = 0; m < 12; m++) {
          var mx = L.l + 10 + ((m * 37 + 11) % 100) / 100 * (L.bw - 20);
          var spanY = Math.max(16, L.sandTop - L.waterTop - 14);
          var my = L.waterTop + 10 + ((m * 53 + Math.sin(t * 0.6 + m) * 10 + 300) % spanY);
          g.fillStyle = "rgba(101,84,48," + (0.16 + 0.3 * clamp(waste / 100, 0, 1)).toFixed(2) + ")";
          g.beginPath(); g.arc(mx, my, 1.5 + (m % 3) * 0.6, 0, Math.PI * 2); g.fill();
        }
      }
      /* 分解者 */
      if (cfg.decomp) {
        for (var d = 0; d < 9; d++) {
          var dx = L.l + 13 + d * (L.bw - 26) / 8;
          var dy = L.sandTop + (cfg.sand ? 5 : 1) + (d % 2) * 3;
          g.fillStyle = "#a16207";
          g.beginPath(); g.arc(dx - 1.5, dy, 2.1, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#ca8a04";
          g.beginPath(); g.arc(dx + 2, dy + 1.5, 1.8, 0, Math.PI * 2); g.fill();
        }
      }
      /* 水草 */
      var eco = ecoInfo();
      var plantGood = clamp((cfg.light / 70) * (0.6 + 0.4 * cfg.water / 100) * (0.55 + 0.45 * eco.crowd), 0, 1);
      var n = cfg.plants;
      var span = L.bw - 30;
      var plantBase = L.sandTop + (cfg.sand ? 7 : 3);
      for (var p = 0; p < n; p++) {
        var px = L.l + 15 + (n === 1 ? span / 2 : span * p / (n - 1));
        var hgt = (46 + (p % 2) * 10 + (cfg.big ? 8 : 0)) * (0.8 + 0.3 * plantGood);
        drawWaterGrass(g, px, plantBase, hgt, plantGood, p * 1.3);
      }
      /* 小鱼 / 小虾 */
      var fishCols = ["#fb923c", "#f87171", "#facc15", "#f472b6"];
      var fishTop = L.waterTop + 16;
      var fishBot = Math.max(fishTop + 6, L.sandTop - 16);
      var gasping = cfg.animals > 0 && gas.o2 < 38;
      var fishPos = [];
      for (var f = 0; f < cfg.animals; f++) {
        var ph = f * 1.9;
        var fx = L.cx + Math.sin(t * (0.7 + f * 0.12) + ph) * (L.bw * 0.3);
        var dir = Math.cos(t * (0.7 + f * 0.12) + ph) >= 0 ? 1 : -1;
        var fy;
        if (gasping) fy = L.waterTop + 12 + Math.sin(t * 3 + f) * 2;
        else fy = fishTop + (fishBot - fishTop) * ((f + 0.5) / cfg.animals) + Math.sin(t * 2 + f) * 4;
        drawFish(g, fx, fy, cfg.big ? 0.82 : 0.68, fishCols[f % fishCols.length], dir, f);
        fishPos.push({ x: fx, y: fy, dir: dir });
        if (cfg.animals > 0) {
          for (var cb = 0; cb < 2; cb++) {
            var cph = (t * 0.4 + cb * 0.5 + f * 0.31) % 1;
            var cbx = fx + (dir > 0 ? 14 : -14) + Math.sin(cb * 3 + f) * 4;
            var cby = fy - 6 - cph * 26;
            if (cby < L.waterTop + 7) continue;
            g.save();
            g.globalAlpha = 0.62 * (1 - cph);
            g.fillStyle = "#475569";
            g.beginPath(); g.arc(cbx, cby, 2.1 + cph, 0, Math.PI * 2); g.fill();
            g.restore();
          }
        }
      }
      /* 氧气气泡 */
      if (cfg.plants > 0 && cfg.light > 0) {
        var bubbleN = Math.min(14, cfg.plants * 2 + (cfg.light > 50 ? 3 : 0));
        var riseH = Math.max(24, L.sandTop - L.waterTop - 28);
        for (var b = 0; b < bubbleN; b++) {
          var bph = (t * 0.3 + b * 0.37) % 1;
          var by = L.sandTop - 10 - bph * riseH;
          if (by < L.waterTop + 4) continue;
          var bx = L.cx + Math.sin(b * 2.4 + 0.7) * (L.bw * 0.33) + Math.sin(t * 1.3 + b) * 4;
          g.save();
          g.globalAlpha = 0.9 * (1 - bph * 0.35);
          g.strokeStyle = "rgba(255,255,255,0.95)";
          g.lineWidth = 1.2;
          g.fillStyle = "rgba(224,242,254,0.55)";
          g.beginPath(); g.arc(bx, by, 2 + (b % 3) * 0.8, 0, Math.PI * 2); g.fill(); g.stroke();
          g.restore();
        }
      }
      g.restore();
      /* 瓶身轮廓与高光 */
      jarPath(g, L);
      g.strokeStyle = "#94a3b8";
      g.lineWidth = 2.4;
      g.stroke();
      g.save();
      g.strokeStyle = "rgba(255,255,255,0.6)";
      g.lineWidth = 3;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(L.l + 9, L.shoulderY + 26);
      g.quadraticCurveTo(L.l + 5, (L.shoulderY + L.botY) / 2, L.l + 10, L.botY - 24);
      g.stroke();
      g.restore();
      /* 瓶口：密封盖 或 敞口箭头 */
      if (cfg.sealed) {
        fillRR(g, L.cx - L.neckW / 2 - 4, L.topY - 14, L.neckW + 8, 17, 6, "#b45309");
        fillRR(g, L.cx - L.neckW / 2, L.topY - 12, L.neckW, 5, 2.5, "#d97706");
      } else {
        fillRR(g, L.cx - L.neckW / 2 - 2, L.topY - 4, L.neckW + 4, 7, 3, "rgba(148,163,184,0.6)");
        g.save();
        g.strokeStyle = "rgba(71,85,105,0.75)";
        g.fillStyle = "rgba(71,85,105,0.75)";
        g.lineWidth = 1.6;
        g.lineCap = "round";
        for (var a = 0; a < 2; a++) {
          var ax = L.cx + (a === 0 ? -16 : 14);
          var ay = L.topY - 26 - ((t * 9 + a * 7) % 9);
          g.beginPath(); g.moveTo(ax, ay + 8); g.quadraticCurveTo(ax + 4, ay + 4, ax, ay); g.stroke();
          g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax - 3.4, ay + 4.2); g.lineTo(ax + 3.4, ay + 4.2); g.closePath(); g.fill();
        }
        g.restore();
      }
      /* 图例 */
      fillRR(g, 12, 316, 198, 19, 9.5, "rgba(255,255,255,0.86)");
      g.strokeStyle = "rgba(255,255,255,0.95)";
      g.lineWidth = 1.3;
      g.beginPath(); g.arc(25, 325.5, 3.6, 0, Math.PI * 2); g.stroke();
      txt(g, "氧气", 33, 329.5, 11, "#475569", "600");
      g.fillStyle = "#64748b";
      g.beginPath(); g.arc(77, 325.5, 3.2, 0, Math.PI * 2); g.fill();
      txt(g, "二氧化碳", 85, 329.5, 11, "#475569", "600");
      g.fillStyle = "#a16207";
      g.beginPath(); g.arc(141, 325.5, 2.3, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(147, 327.5, 2.3, 0, Math.PI * 2); g.fill();
      txt(g, "分解者", 153, 329.5, 11, "#475569", "600");
      /* 顶部标签 */
      var st = statusInfo();
      var tw = tag(g, "生态瓶", 12, 10, "rgba(255,255,255,0.92)", "#334155", 12.5);
      tag(g, st.text, 12 + tw + 6, 10, st.bg, "#ffffff", 12.5);
    }

    function syncOutputs() {
      setPressed(btnBig, cfg.big);
      setPressed(btnSmall, !cfg.big);
      setPressed(btnSealOn, cfg.sealed);
      setPressed(btnSealOff, !cfg.sealed);
      setPressed(btnSandOn, cfg.sand);
      setPressed(btnSandOff, !cfg.sand);
      setPressed(btnDecompOn, cfg.decomp);
      setPressed(btnDecompOff, !cfg.decomp);
      sizeOut.textContent = cfg.big ? "大瓶" : "小瓶";
      sealOut.textContent = cfg.sealed ? "密封" : "敞口";
      sandOut.textContent = cfg.sand ? "铺沙" : "不铺沙";
      decompOut.textContent = cfg.decomp ? "加入" : "不加";
      plantsOut.textContent = cfg.plants + " 株";
      animalsOut.textContent = cfg.animals + " 条";
      waterOut.textContent = cfg.water + "%";
      lightOut.textContent = cfg.light + "%";
      plantsInput.value = cfg.plants;
      animalsInput.value = cfg.animals;
      waterInput.value = cfg.water;
      lightInput.value = cfg.light;
    }
    function syncReadout() {
      var st = statusInfo();
      var fi = fishInfo();
      var pi = plantInfo();
      var wi = waterInfo();
      var o2 = Math.round(gas.o2), co2 = Math.round(gas.co2), wv = Math.round(waste);
      var o2col = o2 < 34 ? "#b91c1c" : o2 < 50 ? "#b45309" : "#15803d";
      readout.innerHTML =
        "<div class='readout-item'><div class='readout-label'>氧气含量</div><div class='readout-value' style='color:" + o2col + "'>" + o2 + "<small>%</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>二氧化碳</div><div class='readout-value'>" + co2 + "<small>%</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>水质</div><div class='readout-value' style='font-size:15px;color:" + wi.color + "'>" + wi.text + "<small> 残渣 " + wv + "%</small></div></div>" +
        "<div class='readout-item'><div class='readout-label'>小鱼 / 小虾</div><div class='readout-value' style='font-size:15px;color:" + fi.color + "'>" + fi.text + "</div></div>" +
        "<div class='readout-item'><div class='readout-label'>水草</div><div class='readout-value' style='font-size:15px;color:" + pi.color + "'>" + pi.text + "</div></div>" +
        "<div class='readout-item'><div class='readout-label'>生态瓶状态</div><div class='readout-value' style='font-size:15px;color:" + st.bg + "'>" + st.text + "</div></div>";
    }
    function syncNote() {
      noteEl.textContent = noteText();
    }
    function applyConfig() {
      syncOutputs();
      syncReadout();
      syncNote();
      canvasObj.redraw();
    }

    function draw(g, w, h) {
      g.clearRect(0, 0, w, h);
      drawBottle(g, w, h);
    }
    var canvasObj = H.fitCanvas(canvas, draw, 340);

    function bindToggle(btn, fn) {
      btn.addEventListener("click", function () {
        fn();
        applyConfig();
      });
    }
    bindToggle(btnBig, function () { cfg.big = true; });
    bindToggle(btnSmall, function () { cfg.big = false; });
    bindToggle(btnSealOn, function () { cfg.sealed = true; });
    bindToggle(btnSealOff, function () { cfg.sealed = false; });
    bindToggle(btnSandOn, function () { cfg.sand = true; });
    bindToggle(btnSandOff, function () { cfg.sand = false; });
    bindToggle(btnDecompOn, function () { cfg.decomp = true; });
    bindToggle(btnDecompOff, function () { cfg.decomp = false; });
    plantsInput.addEventListener("input", function () { cfg.plants = Number(plantsInput.value); applyConfig(); });
    animalsInput.addEventListener("input", function () { cfg.animals = Number(animalsInput.value); applyConfig(); });
    waterInput.addEventListener("input", function () { cfg.water = Number(waterInput.value); applyConfig(); });
    lightInput.addEventListener("input", function () { cfg.light = Number(lightInput.value); applyConfig(); });
    runBtn.addEventListener("click", function () {
      observing = !observing;
      runBtn.textContent = observing ? "暂停观察" : "开始观察";
      lastUi = -1;
      syncReadout();
      syncNote();
      canvasObj.redraw();
    });
    resetBtn.addEventListener("click", function () {
      gas.o2 = 75;
      gas.co2 = 25;
      waste = 0;
      observing = false;
      runBtn.textContent = "开始观察";
      lastUi = -1;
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
      if (observing) {
        stepSim(dt);
        if (t - lastUi > 0.18) {
          lastUi = t;
          syncReadout();
          syncNote();
        }
      }
      canvasObj.redraw();
      raf = requestAnimationFrame(loop);
    }

    syncOutputs();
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

  /* === MORE DEMOS === */
  /* === MORE DEMOS === */
  /* === MORE DEMOS === */
  /* === MORE DEMOS === */
})();
