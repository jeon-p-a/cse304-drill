/* 21-5 · p.15~17. 단위는 슬라이드 계산대로 MB=1024KB, block=4KB.
 * positioning 비용은 chunk 당 한 번. indirect metadata 의 전송 비용은 모델에서 제외한다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "data chunk"], ["os", "inode · indirect block"], ["va", "file 전체"], ["exc", "다른 group 으로 밀림"], ["free", "관련 file 을 위한 여유"]];
  function title(s) { return L.text(24, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function block(x, y, w, a, cls) {
    return L.rect(x, y, w, 28 + 25 * a.length, cls, 4) + L.lines(x + 12, y + 26, a, "fg-t", "start", 25);
  }
  function spread() {
    var o = title("큰 file 을 chunk 로 분산 (p.15)");
    ["G2", "G4", "G6", "G8", "G0"].forEach(function (s, i) {
      var x = 20 + (i % 3) * 148, y = 74 + Math.floor(i / 3) * 148;
      o += L.rect(x, y, 124, 122, "fg-reg", 4);
      o += L.text(x + 12, y + 25, s, "fg-t fg-t-b");
      o += L.rect(x + 12, y + 38, 100, 32, "fg-disk", 3);
      o += L.text(x + 62, y + 60, (2 * i) + " · " + (2 * i + 1), "fg-t fg-t-mono", "middle");
      o += L.rect(x + 12, y + 82, 100, 26, "fg-free", 3);
    });
    return o + lines(408, ["chunk 내부는 모으고 group 은 나눈다.", "각 group 에 작은 관련 file 의 여유를 둔다.", "숫자는 설명용 file block 번호다."]);
  }
  function model(target, after) {
    var o = title("목표 대역폭 " + target + "%");
    o += block(24, 64, 412, ["B = 40 MB/s", "S = 10 ms", "1 MB = 1024 KB", "chunk 당 positioning 한 번"], "fg-reg");
    o += block(24, 222, 412, ["목표 비율 = t / (S + t)", "t: chunk 전송 시간", "C = B × t"], "fg-disk");
    if (after) o += lines(378, target === 50 ? ["t = 10 ms", "C = 409.6 KB", "총 20 ms 중 전송 10 ms"] : ["t = 90 ms", "C = 3686.4 KB = 3.6 MB", "총 100 ms 중 전송 90 ms"]);
    else o += lines(394, ["필요한 전송 시간 또는 chunk 크기 = ?"]);
    return o;
  }
  function inode() {
    var o = title("inode 구조로 chunk 를 정한다 (p.17)");
    o += block(24, 64, 412, ["G1: inode + direct data", "file block 0~11 → 48 KB"], "fg-os");
    o += L.poly([[230, 145], [230, 176]], "fg-line", "disk");
    o += block(24, 184, 412, ["G2: indirect block + 그 data", "pointer 1024개 → file block 12~1035", "data 1024 × 4 KB = 4 MB"], "fg-disk");
    o += L.poly([[230, 290], [230, 320]], "fg-line", "disk");
    o += block(24, 328, 412, ["G3: 다음 indirect chunk", "file block 1036~2059 → data 4 MB"], "fg-disk");
    return o + lines(458, ["indirect metadata 자체의 4 KB 는 별도다.", "group 은 여유가 있는 곳을 선택한다."]);
  }
  var full = title("예외가 없으면 G2 를 독점한다");
  full += block(24, 72, 412, ["G2", "큰 file 의 data: 0 1 2 3 4 5 6 7 8 9", "빈 data block 없음"], "fg-disk");
  full += L.poly([[230, 181], [230, 224]], "fg-line", "ink");
  full += block(24, 232, 412, ["같은 directory 의 작은 file", "다른 group 으로 밀려난다"], "fg-exc");
  full += lines(376, ["큰 file 의 순차 성능만 고려하면", "다른 관련 file 의 locality 를 해친다."]);
  F["chk-main"] = { title: "큰 file 의 예외와 amortization", legend: legend, steps: true, scenes: [
    { id: "1", label: "①", short: "독점 문제", caption: "예외 없이 한 group 을 채우면 관련된 작은 file 이 다른 group 으로 밀려난다.", svg: L.svg(W, H, full) },
    { id: "2", label: "②", short: "chunk 분산", caption: "큰 file 의 chunk 를 여러 group 에 나누어 작은 file 이 함께 놓일 여유를 남긴다.", svg: L.svg(W, H, spread()) },
    { id: "3", label: "③", short: "50%", caption: "positioning 10 ms 와 전송 10 ms 를 합치면 peak bandwidth 의 50%를 얻는다.", svg: L.svg(W, H, model(50, true)) },
    { id: "4", label: "④", short: "90%", caption: "90%를 얻으려면 전송 시간이 positioning 의 아홉 배여야 한다.", svg: L.svg(W, H, model(90, true)) },
    { id: "5", label: "⑤", short: "indirect 단위", caption: "첫 12 direct block 은 inode group 에, 이후 data 는 indirect block 이 가리키는 4 MB 단위로 다른 group 에 놓는다.", svg: L.svg(W, H, inode()) }
  ] };
  var core = title("큰 chunk 로 이동 비용을 나눈다");
  core += block(24, 70, 412, ["큰 file"], "fg-va");
  core += L.poly([[230, 128], [230, 164]], "fg-line");
  core += L.poly([[230, 164], [82, 164], [82, 182]], "fg-line", "disk");
  core += L.poly([[230, 164], [230, 182]], "fg-line", "disk");
  core += L.poly([[230, 164], [378, 164], [378, 182]], "fg-line", "disk");
  [["G1", "direct data"], ["G2", "큰 chunk"], ["G3", "다음 chunk"]].forEach(function (a, i) {
    core += block(20 + i * 148, 186, 124, a, "fg-disk");
  });
  core += lines(344, ["분산 → 관련 file 을 위한 공간", "큰 chunk → positioning 비용 amortization", "둘을 함께 만족시키는 크기를 고른다."]);
  F["chk-core"] = { title: "large-file exception", legend: legend, scenes: [{ id: "0", caption: "큰 file 은 여러 group 에 나누고, chunk 를 크게 하여 이동 비용을 전송량에 나누어 부담한다.", svg: L.svg(W, H, core) }] };
  var answers = [10, 409.6, 90, 3686.4, 1024, 4];
  var questions = ["50% 목표: 전송 시간 t(ms)는?", "50% 목표: chunk 크기 C(KB)는?", "90% 목표: 전송 시간 t(ms)는?", "90% 목표: chunk 크기 C(KB)는?", "4 KB indirect block 의 pointer 개수는?", "그 pointer 들이 가리키는 data 크기(MB)는?"];
  var result = [["t = S = 10 ms"], ["B = 40 × 1024 = 40960 KB/s", "C = 40960 × 0.010 = 409.6 KB"], ["t = 9 × S = 90 ms"], ["B = 40 × 1024 = 40960 KB/s", "C = 40960 × 0.090 = 3686.4 KB"], ["4096 B ÷ 4 B = 1024개"], ["1024 × 4 KB = 4096 KB", "4096 KB ÷ 1024 = 4 MB"]];
  var x = { title: "목표 성능과 indirect chunk", legend: legend, scenes: [] };
  answers.forEach(function (v, i) {
    var base = i < 4 ? model(i < 2 ? 50 : 90, false) : title("indirect chunk 의 크기") + block(24, 70, 412, ["indirect block 크기 = 4 KB", "disk pointer 크기 = 4 B", "data block 크기 = 4 KB", "1 KB = 2^10 B", "1 MB = 2^10 KB"], "fg-reg") + lines(280, ["indirect block → pointer 배열 → data", "metadata 자체는 data 크기에서 제외한다."]);
    x.scenes.push({ id: "q" + (i + 1), caption: "주어진 비용과 단위로 필요한 값을 계산한다. 아직 결과는 표시하지 않았다.", svg: L.svg(W, H, base) });
    x.scenes.push({ id: "a" + (i + 1), caption: result[i].join("; "), svg: L.svg(W, H, base + lines(458, result[i])) });
  });
  F["chk-x"] = x;
  P["chk-x"] = { fig: "chk-x", placeholder: "숫자", formatHint: "질문에 지정한 단위의 숫자만 적는다.", meta: { bandwidthMB: 40, positioningMs: 10, kbPerMB: 1024, blockKB: 4, pointerB: 4 },
    steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v, text: questions[i], tol: 0.000001,
      ok: "맞다. " + result[i].join("; "), no: i < 4 ? "목표 비율은 t/(S+t)다. ms 를 s 로 바꿔 C=B×t 를 계산한다." : "pointer 개수는 indirect block 바이트 수를 pointer 바이트 수로 나눈다. 각 pointer 는 data block 하나를 가리킨다.",
      earlyOk: i === 4 ? { q1: "KB 환산 상수 1024이며 pointer 개수를 제시한 것이 아니다", a1: "KB 환산 상수", q2: "KB 환산 상수", a2: "KB 환산 상수", q3: "KB 환산 상수", a3: "KB 환산 상수", q4: "KB 환산 상수", a4: "KB 환산 상수" } : undefined }; }),
    summary: "C=B×S×f/(1−f). FFS 는 inode 의 indirect 구조를 이용해 data 4 MB 단위의 큰 chunk 를 만들었다." };
})(typeof window !== "undefined" ? window : globalThis);
