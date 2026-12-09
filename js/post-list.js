/* 월간코딩: 라벨별 글 목록
 * 사용: <div data-mc-list="라벨이름" data-mc-max="50"></div>
 * Blogger 라벨 피드(/feeds/posts/default/-/라벨?alt=json)를 읽어 카드 목록을 그린다.
 */
(function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function textOf(html) {
    var d = document.createElement("div");
    d.innerHTML = html || "";
    d.querySelectorAll("style,script").forEach(function (n) { n.remove(); });
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }

  function firstImage(entry) {
    if (entry.media$thumbnail && entry.media$thumbnail.url) {
      return entry.media$thumbnail.url.replace(/\/s72(-c)?\//, "/w480-h270-c/").replace(/=s72(-c)?$/, "=w480-h270-c");
    }
    var m = /<img[^>]+src=["']([^"']+)["']/i.exec((entry.content && entry.content.$t) || "");
    return m ? m[1] : "";
  }

  function postUrl(entry) {
    var links = entry.link || [];
    for (var i = 0; i < links.length; i++) {
      if (links[i].rel === "alternate") return links[i].href;
    }
    return "#";
  }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");
  }

  function render(box, entries) {
    if (!entries.length) {
      box.innerHTML = '<p class="mc-list-empty">아직 올라온 글이 없습니다.</p>';
      return;
    }
    box.innerHTML = entries.map(function (e) {
      var title = (e.title && e.title.$t) || "";
      var summary = textOf((e.content && e.content.$t) || (e.summary && e.summary.$t) || "");
      if (summary.length > 120) summary = summary.slice(0, 120) + "…";
      var img = firstImage(e);
      return (
        '<a class="mc-list-item" href="' + esc(postUrl(e)) + '">' +
          (img ? '<img class="mc-list-thumb" src="' + esc(img) + '" alt="" loading="lazy">' : "") +
          '<span class="mc-list-body">' +
            '<span class="mc-list-date">' + esc(fmtDate(e.published && e.published.$t)) + "</span>" +
            '<span class="mc-list-title">' + esc(title) + "</span>" +
            '<span class="mc-list-summary">' + esc(summary) + "</span>" +
          "</span>" +
        "</a>"
      );
    }).join("");
  }

  function load(box) {
    var label = box.getAttribute("data-mc-list");
    var max = parseInt(box.getAttribute("data-mc-max") || "50", 10);
    var url = "/feeds/posts/default/-/" + encodeURIComponent(label) +
      "?alt=json&max-results=" + max + "&orderby=published";
    box.innerHTML = '<p class="mc-list-empty">글 목록을 불러오는 중…</p>';
    fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (data) {
        render(box, (data.feed && data.feed.entry) || []);
      })
      .catch(function () {
        box.innerHTML =
          '<p class="mc-list-empty">목록을 불러오지 못했습니다. <a href="/search/label/' +
          encodeURIComponent(label) + '">라벨 페이지에서 보기</a></p>';
      });
  }

  function init() {
    document.querySelectorAll("[data-mc-list]").forEach(load);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
