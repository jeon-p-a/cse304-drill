/* 그림 부품 공용 함수.
 * DOM 을 쓰지 않고 SVG 문자열만 만든다. 빌드 때 node 에서 그대로 실행해 검사할 수 있게 하기 위해서다.
 * file:// 에서 ES module 을 못 쓰므로 전역 이름(FIGLIB, FIGS, PREDICT)에 붙인다. */
(function (g) {
  var L = (g.FIGLIB = {});

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  L.esc = esc;

  // 화살촉은 색마다 하나씩 둔다. id 가 겹쳐도 정의가 같으므로 어느 것을 참조해도 결과가 같다.
  var MARKERS = { ink: "#4f4a44", va: "#4a6fa5", pa: "#4b8a63", exc: "#b9534f", os: "#7d68a6", disk: "#8b6a45" };   // wiki.css 의 색과 같다
  L.defs = function () {
    var o = "<defs>";
    Object.keys(MARKERS).forEach(function (k) {
      o += '<marker id="ah-' + k + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
        '<path d="M0,0 L10,5 L0,10 z" fill="' + MARKERS[k] + '"/></marker>';
    });
    return o + "</defs>";
  };

  L.svg = function (w, h, body, label) {
    return '<svg class="fg" viewBox="0 0 ' + w + " " + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc(label || "") + '">' + L.defs() + body + "</svg>";
  };

  L.rect = function (x, y, w, h, cls, rx) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" class="' + (cls || "") + '"/>';
  };

  // anchor: start | middle | end. y 는 글자 기준선이다.
  L.text = function (x, y, s, cls, anchor) {
    // SVG 는 글자 앞의 공백을 지운다. 들여쓰기가 남도록 앞 공백을 줄바꿈 없는 공백(U+00A0)으로 바꾼다.
    s = String(s).replace(/^ +/, function (m) { return m.replace(/ /g, "\u00a0"); });
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "start") + '" class="' + (cls || "fg-t") + '">' + esc(s) + "</text>";
  };

  // 점 배열을 꺾은선으로 잇는다. arrow 에 색 이름(ink, va, pa, exc, os, disk)을 주면 끝에 화살촉을 단다.
  L.poly = function (pts, cls, arrow) {
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + p[0] + "," + p[1]; }).join(" ");
    return '<path d="' + d + '" class="' + (cls || "fg-line") + '"' + (arrow ? ' marker-end="url(#ah-' + arrow + ')"' : "") + "/>";
  };

  L.diamond = function (cx, cy, r, cls) {
    var pts = [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
    return '<path d="M' + pts.map(function (p) { return p.join(","); }).join(" L") + ' z" class="' + (cls || "fg-hw") + '"/>';
  };

  L.circle = function (cx, cy, r, cls) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="' + (cls || "fg-hw") + '"/>';
  };

  // 메모리 지도(세로 막대). 주소는 같은 단위(KB 등)로 준다.
  //   o = { x, y, w, h, start, end, regions: [{from, to, cls, label, lcls}], ticks: [[주소, 글자]], side: "left"|"right", hl: [from, to], cover: 주소 }
  //   cover: 그 주소에 막대 폭의 꼬리표(L.tag)를 얹는다는 뜻이다. 꼬리표에 덮일 칸 이름표는 그리지 않는다(덮인 글자가 삐져나온다).
  //   돌려주는 객체의 y(주소) 로 그 주소의 세로 위치를 얻는다.
  L.memmap = function (o) {
    var st = o.start || 0;
    var y = function (a) { return o.y + ((a - st) * o.h) / (o.end - st); };
    var s = "";
    o.regions.forEach(function (r) {
      s += L.rect(o.x, y(r.from), o.w, y(r.to) - y(r.from), r.cls || "fg-free");
      var ly = (y(r.from) + y(r.to)) / 2 + 5;
      if (r.label && !(o.cover !== undefined && Math.abs(ly - y(o.cover)) < 16)) s += L.text(o.x + o.w / 2, ly, r.label, r.lcls || "fg-t", "middle");
    });
    (o.ticks || []).forEach(function (t) {
      var right = o.side === "right";
      s += L.text(right ? o.x + o.w + 6 : o.x - 6, y(t[0]) + 5, t[1], "fg-t fg-t-dim", right ? "start" : "end");
    });
    if (o.hl) s += L.rect(o.x - 3, y(o.hl[0]) - 3, o.w + 6, y(o.hl[1]) - y(o.hl[0]) + 6, "fg-hl", 4);
    return { svg: s, y: y };
  };

  // 여러 줄 글자. lines 는 문자열 배열, 줄 간격 gap(기본 18).
  L.lines = function (x, y, lines, cls, anchor, gap) {
    return lines.map(function (t, i) { return L.text(x, y + i * (gap || 18), t, cls, anchor); }).join("");
  };

  // 바뀐 값을 알리는 노란 꼬리표. 글자 폭은 한글 14px, 영숫자 8.6px 로 어림한다.
  L.tag = function (x, y, s, cls) {
    var w = 0;
    for (var i = 0; i < s.length; i++) w += /[ㄱ-힝]/.test(s[i]) ? 14 : 8.6;
    w = Math.round(w + 12);
    return L.rect(x - w / 2, y - 15, w, 21, "fg-tag " + (cls || ""), 4) + L.text(x, y, s, "fg-t fg-t-mono fg-t-b", "middle");
  };
})(typeof window !== "undefined" ? window : globalThis);
