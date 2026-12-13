/*!
 * 월간코딩 로또 번호 예측기 (https://codingmonthly.blogspot.com)
 * lotto_predictor.py의 웹 버전. 계산은 모두 방문자 브라우저에서 이뤄집니다.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.MCLotto = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DATA_URLS = [
    "https://raw.githubusercontent.com/ailab001/blog-assets/refs/heads/main/data/lotto.json",
    "https://raw.githubusercontent.com/visionary153/lotto-api/main/results/all.json",
  ];
  var PICKS_KEY = "mc-lotto-picks-v1";
  var MAX_SAVED = 500;

  // ---------- 데이터 ----------

  /** 두 데이터 형식(압축형 / 원본형)을 [{round, date, numbers, bonus}]로 통일 */
  function normalize(json) {
    if (json && Array.isArray(json.draws)) {
      return json.draws.map(function (d) {
        return { round: d[0], date: d[1], numbers: d.slice(2, 8), bonus: d[8] };
      });
    }
    return json.map(function (d) {
      return { round: d.round, date: d.date, numbers: d.numbers.slice(), bonus: d.bonus };
    });
  }

  function load() {
    var i = 0;
    function next() {
      if (i >= DATA_URLS.length) return Promise.reject(new Error("당첨번호 데이터를 불러오지 못했습니다."));
      var url = DATA_URLS[i++];
      return fetch(url, { cache: "no-cache" })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return r.json();
        })
        .then(function (j) {
          var h = normalize(j);
          if (!h.length) throw new Error("empty");
          return h;
        })
        .catch(next);
    }
    return next();
  }

  // ---------- 통계 (Python Counter.most_common과 같은 순서) ----------

  /** 출현 횟수 내림차순, 같으면 처음 등장한 순서 (Python의 안정 정렬과 동일) */
  function frequency(history) {
    var count = {}, order = [];
    history.forEach(function (d) {
      d.numbers.forEach(function (n) {
        if (!(n in count)) { count[n] = 0; order.push(n); }
        count[n]++;
      });
    });
    var rows = order.map(function (n, idx) { return { num: n, count: count[n], idx: idx }; });
    rows.sort(function (a, b) { return b.count - a.count || a.idx - b.idx; });
    return rows.map(function (r) { return [r.num, r.count]; });
  }

  function stats(history) {
    var all = [];
    history.forEach(function (d) { all = all.concat(d.numbers); });
    var odd = all.filter(function (n) { return n % 2 === 1; }).length;
    var freq = frequency(history);
    return {
      draws: history.length,
      top10: freq.slice(0, 10),
      bottom10: freq.slice(-10),
      odd: odd,
      even: all.length - odd,
      total: all.length,
    };
  }

  // ---------- 번호 생성 ----------

  function sample(pool, k, rnd) {
    var a = pool.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a.slice(0, k);
  }
  function sorted(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }

  function makeMethods(history, rnd) {
    var freq = frequency(history);
    function random() { return sorted(sample(range(1, 45), 6, rnd)); }
    return {
      frequency: {
        name: "빈도수 기반",
        desc: "역대 가장 많이 나온 번호 상위 15개 중에서 6개를 고릅니다.",
        pick: function () { return sorted(sample(freq.slice(0, 15).map(function (r) { return r[0]; }), 6, rnd)); },
      },
      cold: {
        name: "콜드 넘버",
        desc: "역대 가장 적게 나온 번호 하위 20개 중에서 6개를 고릅니다.",
        pick: function () { return sorted(sample(freq.slice(-20).map(function (r) { return r[0]; }), 6, rnd)); },
      },
      balanced: {
        name: "홀짝 균형",
        desc: "홀수 3개, 짝수 3개를 고르게 섞습니다.",
        pick: function () {
          var odd = range(1, 45).filter(function (n) { return n % 2; });
          var even = range(1, 45).filter(function (n) { return !(n % 2); });
          return sorted(sample(odd, 3, rnd).concat(sample(even, 3, rnd)));
        },
      },
      recent: {
        name: "최근 트렌드",
        desc: "최근 10회차에 자주 나온 번호 상위 12개 중에서 6개를 고릅니다.",
        pick: function () {
          var top = frequency(history.slice(-10)).slice(0, 12).map(function (r) { return r[0]; });
          return top.length < 6 ? random() : sorted(sample(top, 6, rnd));
        },
      },
      random: { name: "랜덤", desc: "1~45 중에서 완전히 무작위로 6개를 고릅니다.", pick: random },
    };
  }

  var ORDER = ["frequency", "cold", "balanced", "recent", "random"];

  // 번호 집합을 비트마스크 두 개(1~30, 31~45)로 표현해 겹침을 빠르게 센다.
  function mask(nums) {
    var lo = 0, hi = 0;
    nums.forEach(function (n) { if (n <= 30) lo |= 1 << (n - 1); else hi |= 1 << (n - 31); });
    return [lo, hi];
  }
  function popcount(x) { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; }

  function winIndex(history) {
    var idx = {};
    history.forEach(function (d) { idx[sorted(d.numbers).join(",")] = d.round; });
    return function (nums) { return idx[nums.join(",")] || null; };
  }

  function maxOverlap(nums, others, otherMasks) {
    var m = mask(nums), best = { count: 0, with: null };
    for (var i = 0; i < otherMasks.length; i++) {
      var c = popcount(m[0] & otherMasks[i][0]) + popcount(m[1] & otherMasks[i][1]);
      if (c > best.count) { best = { count: c, with: others[i] }; if (c === 6) break; }
    }
    return best;
  }

  /**
   * lotto_predictor.py generate_predictions와 같은 규칙:
   * 과거 당첨번호와 같은 조합은 버리고, 이전·이번 생성 세트와 겹침이 maxOverlap 이하가 될 때까지 다시 뽑는다.
   */
  function generate(history, opts) {
    opts = opts || {};
    var rnd = opts.random || Math.random;
    var methods = makeMethods(history, rnd);
    var n = opts.sets || 5, limit = opts.maxOverlap == null ? 2 : opts.maxOverlap, tries = opts.maxTries || 2000;
    var previous = opts.previous || [];
    var winningRound = winIndex(history);
    var compare = previous.slice(), compareMasks = compare.map(mask);
    var out = [];
    for (var i = 0; i < n; i++) {
      var key = opts.method && opts.method !== "mixed" ? opts.method : ORDER[i % ORDER.length];
      var m = methods[key];
      var best = null;
      for (var t = 0; t < tries; t++) {
        var c = m.pick();
        if (winningRound(c)) continue;
        var ov = maxOverlap(c, compare, compareMasks);
        if (!best || ov.count < best.overlap.count) best = { numbers: c, overlap: ov };
        if (ov.count <= limit) break;
      }
      if (!best) { var c2 = m.pick(); best = { numbers: c2, overlap: maxOverlap(c2, compare, compareMasks) }; }
      out.push({
        method: key,
        methodName: m.name,
        numbers: best.numbers,
        overlap: best.overlap.count,
        overlapWith: best.overlap.with,
        winningRound: winningRound(best.numbers),
        limit: limit,
      });
      compare.push(best.numbers);
      compareMasks.push(mask(best.numbers));
    }
    return out;
  }

  // ---------- 브라우저 저장 (lotto_predictor.py의 generated_numbers.json 역할) ----------

  function loadPicks() {
    try { return JSON.parse(localStorage.getItem(PICKS_KEY) || "[]"); } catch (e) { return []; }
  }
  function savePicks(results) {
    var all = loadPicks().concat(results.map(function (r) { return r.numbers; })).slice(-MAX_SAVED);
    try { localStorage.setItem(PICKS_KEY, JSON.stringify(all)); } catch (e) { /* 저장 불가 환경 */ }
    return all.length;
  }
  function clearPicks() { try { localStorage.removeItem(PICKS_KEY); } catch (e) {} }

  // ---------- 화면 ----------

  function ballClass(n) {
    return n <= 10 ? "y" : n <= 20 ? "b" : n <= 30 ? "r" : n <= 40 ? "g" : "e";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function balls(nums, bonus) {
    var wrap = el("div", "balls");
    nums.forEach(function (n) { wrap.appendChild(el("span", "ball " + ballClass(n), n)); });
    if (bonus != null) {
      wrap.appendChild(el("span", "plus", "+"));
      wrap.appendChild(el("span", "ball " + ballClass(bonus), bonus));
    }
    return wrap;
  }
  function dot(date) { return String(date).replace(/-/g, "."); }

  // ---------- 광고 ----------

  var AD_CLIENT = "ca-pub-9587104108678673";

  /**
   * <div class="ad-slot" data-ad-slot="1234567890"> 안에 AdSense 디스플레이 광고를 넣는다.
   * 광고 단위 번호가 비어 있으면 아무것도 하지 않는다(자리는 :empty로 숨겨짐).
   * 광고가 채워지지 않으면(승인 전 등) 자리를 숨긴다.
   */
  function mountAds(root) {
    if (!document.getElementById("mc-ad-style")) {
      var st = document.createElement("style");
      st.id = "mc-ad-style";
      st.textContent = '.ad-slot:has(ins[data-ad-status="unfilled"]){display:none}' +
        ".ad-slot{text-align:center;min-height:0}";
      document.head.appendChild(st);
    }
    var slots = root.querySelectorAll(".ad-slot[data-ad-slot]");
    for (var i = 0; i < slots.length; i++) {
      var box = slots[i];
      var id = (box.getAttribute("data-ad-slot") || "").trim();
      if (!/^\d+$/.test(id) || box.querySelector("ins.adsbygoogle")) continue;
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.setAttribute("data-ad-client", AD_CLIENT);
      ins.setAttribute("data-ad-slot", id);
      ins.setAttribute("data-ad-format", "auto");
      ins.setAttribute("data-full-width-responsive", "true");
      box.appendChild(ins);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* 광고 차단 등 */ }
    }
  }

  function mount(root) {
    mountAds(root);
    var $ = function (s) { return root.querySelector(s); };
    var history = null;
    var status = $("[data-status]");

    function renderLatest() {
      var last = history[history.length - 1];
      $("[data-latest-title]").textContent = last.round + "회 당첨번호 (" + dot(last.date) + ")";
      var box = $("[data-latest]");
      box.innerHTML = "";
      box.appendChild(balls(last.numbers, last.bonus));
      $("[data-range]").textContent = "1회 ~ " + last.round + "회 (" + history.length + "회차) 당첨번호 기준";
    }

    function renderStats() {
      var s = stats(history);
      function bars(list, sel) {
        var max = s.top10[0][1], box = $(sel);
        box.innerHTML = "";
        list.forEach(function (r) {
          var row = el("div", "bar-row");
          row.appendChild(el("span", "ball sm " + ballClass(r[0]), r[0]));
          var track = el("span", "bar-track"), fill = el("span", "bar-fill");
          fill.style.width = Math.round((r[1] / max) * 100) + "%";
          track.appendChild(fill);
          row.appendChild(track);
          row.appendChild(el("span", "bar-num", r[1] + "회"));
          box.appendChild(row);
        });
      }
      bars(s.top10, "[data-top]");
      bars(s.bottom10, "[data-bottom]");
      var oddPct = ((s.odd / s.total) * 100).toFixed(1), evenPct = ((s.even / s.total) * 100).toFixed(1);
      $("[data-oddeven]").innerHTML = "";
      var oe = $("[data-oddeven]");
      var bar = el("div", "oe-bar");
      var o = el("span", "oe-odd", "홀 " + oddPct + "%"); o.style.width = oddPct + "%";
      var e = el("span", "oe-even", "짝 " + evenPct + "%"); e.style.width = evenPct + "%";
      bar.appendChild(o); bar.appendChild(e); oe.appendChild(bar);
      oe.appendChild(el("p", "note", "홀수 " + s.odd.toLocaleString() + "회 · 짝수 " + s.even.toLocaleString() + "회"));
    }

    function renderSaved() {
      var n = loadPicks().length;
      $("[data-saved]").textContent = n ? "이 브라우저에서 만든 조합 " + n + "개와 겹침을 검사합니다." : "아직 만든 조합이 없습니다.";
    }

    function run() {
      var method = $("[data-method]").value, sets = +$("[data-sets]").value;
      var results = generate(history, { method: method, sets: sets, previous: loadPicks() });
      savePicks(results);
      var box = $("[data-results]");
      box.innerHTML = "";
      results.forEach(function (r, i) {
        var card = el("div", "set");
        var head = el("div", "set-head");
        head.appendChild(el("span", "set-no", String(i + 1).padStart(2, "0")));
        head.appendChild(el("span", "set-method", r.methodName));
        var copy = el("button", "copy", "복사");
        copy.type = "button";
        copy.addEventListener("click", function () {
          var text = r.numbers.join(", ");
          (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
            function () { copy.textContent = "복사됨"; setTimeout(function () { copy.textContent = "복사"; }, 1500); },
            function () { window.prompt("번호를 복사하세요", text); }
          );
        });
        head.appendChild(copy);
        card.appendChild(head);
        card.appendChild(balls(r.numbers));
        var checks = el("div", "checks");
        checks.appendChild(el("span", r.winningRound ? "warn" : "ok",
          r.winningRound ? "⚠ " + r.winningRound + "회 당첨번호와 같음" : "✓ 역대 당첨번호와 겹치지 않음"));
        checks.appendChild(el("span", r.overlap > r.limit ? "warn" : "ok",
          r.overlap > r.limit ? "⚠ 이전 조합과 " + r.overlap + "개 겹침" : "✓ 이전 조합과 최대 " + r.overlap + "개 겹침"));
        card.appendChild(checks);
        box.appendChild(card);
      });
      renderSaved();
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    $("[data-run]").addEventListener("click", run);
    $("[data-clear]").addEventListener("click", function () {
      if (!loadPicks().length) return;
      clearPicks();
      renderSaved();
    });

    status.textContent = "당첨번호 데이터를 불러오는 중…";
    load().then(function (h) {
      history = h;
      status.textContent = "";
      root.classList.add("ready");
      $("[data-run]").disabled = false;
      renderLatest();
      renderStats();
      renderSaved();
    }, function (err) {
      status.textContent = err.message + " 잠시 후 새로고침해 주세요.";
    });
  }

  if (typeof document !== "undefined") {
    var start = function () {
      var nodes = document.querySelectorAll("[data-mc-lotto]");
      for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }

  return { normalize: normalize, frequency: frequency, stats: stats, generate: generate, makeMethods: makeMethods };
});
