/* 18-7 RAID (18강 p.41~51).
 * p.42 RAID = Redundant Array of Inexpensive Disks. 여러 disk 를 묶어 더 빠르고 크고 믿을 만하게. host 에는 큰 disk 하나. ("Don't memorize" 가 제목 위에 있다)
 * p.43 logical block 배열 → RAID 가 어느 disk 인지 계산해 물리 I/O 를 낸다. 평가: reliability · capacity · performance
 * p.44~45 RAID 0: Disk0 A1 A3 A5 A7 / Disk1 A2 A4 A6 A8. 성능 n 배, 공간 1.0, 실패 1 − (1 − r)^n (r 0.05, n 2 → 0.0975). Don't use
 * p.46~47 RAID 1: 완전한 복사본. 실패 r^n (0.0025). 읽기 n 배, 쓰기 1, 공간 1/n. Use if possible
 * p.48 RAID 4: parity 전용 disk. (n − 1) 배, 공간 1 − 1/n, 실패 1 − {(1 − r)^n + n r (1 − r)^(n − 1)}. n 4 → 1.4% (중간식 0.9025 + 0.1×0.95 는 n = 2 의 값)
 * p.49 XOR(101, 010, 011) = 100, Disk1 복구 XOR(101, 011, 100) = 010. ("party" 는 parity 의 오타)
 * p.50 RAID 5: Disk0 A1 B1 C1 Dp / Disk1 A2 B2 Cp D1 / Disk2 A3 Bp C2 D2 / Disk3 Ap B3 C3 D3. A1 과 B2 를 동시에 쓴다
 * p.51 RAID 6: Disk0 A1 B1 C1 Dp Eq / Disk1 A2 B2 Cp Dq E1 / Disk2 A3 Bp Cq D1 E2 / Disk3 Ap Bq C2 D2 E3 / Disk4 Aq B3 C3 D3 Ep
 * OSTEP 38.4 Disk = A % n, Offset = A / n. 38.6 Pnew = (Cold ⊕ Cnew) ⊕ Pold, small-write problem (R/2). 38.8 비교표 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  function t(x, y, s, cls, a) { return L.text(x, y, s, cls || "fg-t fg-t-sm", a || "start"); }
  var LEGEND = [["va", "data block"], ["pa", "parity (p)"], ["hw", "둘째 parity (q)"], ["exc", "고장 난 block"], ["hl", "지금 볼 것"]];

  // 실패 확률 (r: disk 하나의 실패 확률, n: disk 수)
  function C2(n) { return (n * (n - 1)) / 2; }
  var f0 = function (n, r) { return 1 - Math.pow(1 - r, n); };
  var f1 = function (n, r) { return Math.pow(r, n); };
  var f4 = function (n, r) { return 1 - (Math.pow(1 - r, n) + n * r * Math.pow(1 - r, n - 1)); };
  var f6 = function (n, r) { return f4(n, r) - C2(n) * r * r * Math.pow(1 - r, n - 2); };
  function fx(v, d) { return v.toFixed(d); }
  function xor() { var a = arguments, v = 0; for (var i = 0; i < a.length; i++) v ^= parseInt(a[i], 2); return ("000" + v.toString(2)).slice(-3); }

  // disk 열들. cols[i] = 칸 글자 배열. 글자 끝이 p 면 parity, q 면 둘째 parity, ✕ 면 고장
  function cellCls(s, hl) {
    var c = /^✕/.test(s) ? "fg-exc" : /p$/.test(s) ? "fg-pa" : /q$/.test(s) ? "fg-hw" : "fg-va";
    return c + (hl && hl.indexOf(s) >= 0 ? " fg-hlfill" : "");
  }
  function disks(cols, y0, o) {
    o = o || {};
    var w = o.w || 64, gap = o.gap || 14, h = o.h || 28, n = cols.length, x0 = o.x0 !== undefined ? o.x0 : (W - (n * w + (n - 1) * gap)) / 2, s = "";
    cols.forEach(function (col, i) {
      var x = x0 + i * (w + gap), hh = col.length * h + 8;
      s += L.rect(x - 4, y0 - 4, w + 8, hh, (o.dead === i ? "fg-exc" : "fg-reg"), 6);
      col.forEach(function (c, j) { s += L.rect(x, y0 + j * h, w, h - 4, cellCls(c, o.hl), 3) + t(x + w / 2, y0 + j * h + (h - 4) / 2 + 5, c, "fg-t fg-t-sm fg-t-b" + (o.mono ? " fg-t-mono" : ""), "middle"); });
      if (!o.noLabel) s += t(x + w / 2, y0 + hh + 12, o.labels ? o.labels[i] : "Disk " + i, "fg-t fg-t-sm fg-t-dim", "middle");
    });
    return s;
  }
  var R0 = [["A1", "A3", "A5", "A7"], ["A2", "A4", "A6", "A8"]];
  var R1 = [["A1", "A2", "A3", "A4"], ["A1", "A2", "A3", "A4"]];
  var R4 = [["A1", "B1", "C1", "D1"], ["A2", "B2", "C2", "D2"], ["A3", "B3", "C3", "D3"], ["Ap", "Bp", "Cp", "Dp"]];
  var R5 = [["A1", "B1", "C1", "Dp"], ["A2", "B2", "Cp", "D1"], ["A3", "Bp", "C2", "D2"], ["Ap", "B3", "C3", "D3"]];
  var R6 = [["A1", "B1", "C1", "Dp", "Eq"], ["A2", "B2", "Cp", "Dq", "E1"], ["A3", "Bp", "Cq", "D1", "E2"], ["Ap", "Bq", "C2", "D2", "E3"], ["Aq", "B3", "C3", "D3", "Ep"]];

  // ① 추상화 (p.42~43)
  function abs() {
    var o = title("RAID: disk 여러 개를 disk 하나처럼 (p.42~43)");
    o += L.rect(180, 44, 100, 30, "fg-os", 4) + t(230, 64, "OS", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[230, 74], [230, 96]], "fg-line", "ink") + t(240, 90, "I/O request", "fg-t fg-t-sm");
    o += t(30, 94, "logical block", "fg-t fg-t-sm fg-t-b");
    for (var i = 0; i < 8; i++) o += L.rect(30 + i * 36, 100, 34, 26, "fg-va", 2) + t(47 + i * 36, 118, String(i), "fg-t fg-t-sm fg-t-b", "middle");
    o += t(336, 118, "…", "fg-t fg-t-sm", "middle") + L.rect(358, 100, 34, 26, "fg-va", 2) + t(375, 118, "n", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[230, 128], [230, 150]], "fg-line", "ink") + t(240, 144, "disk request(s)", "fg-t fg-t-sm");
    o += L.rect(80, 154, 300, 30, "fg-hw", 4) + t(230, 174, "RAID: 어느 disk 인지 계산해 물리 I/O 를 낸다", "fg-t fg-t-sm fg-t-b", "middle");
    for (var d = 0; d < 4; d++) { o += L.poly([[230, 184], [70 + d * 107, 204]], "fg-line fg-line-faint") + L.rect(30 + d * 107, 206, 80, 44, "fg-disk", 6) + t(70 + d * 107, 233, "Disk " + d, "fg-t fg-t-sm fg-t-b", "middle"); }
    o += lines(286, [
      "• RAID = Redundant Array of Inexpensive Disks",
      "• disk 를 함께 써서 더 빠르고, 더 크고, 더 믿을 만하게 (p.42)",
      "• host 에는 큰 disk 하나로 보인다. 쓰는 쪽은 바꿀 것이 없다",
      "• 평가 기준: 신뢰성(몇 개 고장까지 견디나) · 용량 · 성능 (p.43)",
      "• p.42 위의 \"Don't memorize\" 는 약어 풀이를 가리키는 것으로",
      "  보인다(확인되지 않음). 구조 · 계산은 범위에 둔다"
    ]);
    return o;
  }
  function r0() {
    var o = title("RAID 0: 나눠 담기, striping (p.44~45)") + t(20, 60, "logical block A1, A2, A3, … 을 disk 에 번갈아 담는다", "fg-t fg-t-sm");
    o += disks(R0, 80);
    o += L.rect(16, 228, 428, 52, "fg-reg", 4) + t(28, 249, "block A 의 자리 (OSTEP 38.4, 번호는 0 부터)", "fg-t fg-t-sm fg-t-b") + t(28, 270, "Disk = A % n, Offset = A / n   예: n = 4, A = 14 → Disk 2, Offset 3", "fg-t fg-t-sm");
    o += lines(310, [
      "• 성능: n 배 (disk n 개를 함께 쓴다)",
      "• 공간 효율: 1.0 (전부 data 다)",
      "• 실패 확률: 1 − (1 − r)^n. 하나만 고장 나도 전부 잃는다",
      "  r = 0.05, n = 2 → 1 − 0.95² = " + fx(f0(2, 0.05), 4) + " (disk 하나보다 높다)",
      "• 슬라이드의 평: Don't use (p.45)"
    ]);
    return o;
  }
  function r1() {
    var o = title("RAID 1: 똑같이 복사, mirroring (p.46~47)") + t(20, 60, "모든 disk 에 같은 data 를 담는다", "fg-t fg-t-sm");
    o += disks(R1, 80);
    o += lines(250, [
      "• 크기는 가장 작은 disk 만큼이다 (p.46)",
      "• 실패 확률: r^n. 모든 disk 가 고장 나야 잃는다",
      "  r = 0.05, n = 2 → 0.05² = " + fx(f1(2, 0.05), 4) + " (0.25%)",
      "• 읽기: n 배 (아무 disk 에서나 읽는다)",
      "• 쓰기: 1 배 (모든 disk 에 써야 한다)",
      "• 공간 효율: 1/n",
      "• 슬라이드의 평: Use if possible (p.47)"
    ]);
    return o;
  }
  function r4() {
    var o = title("RAID 4: parity 전용 disk (p.48)") + t(20, 60, "block 단위로 나눠 담고, 한 disk 에는 parity 만 담는다", "fg-t fg-t-sm");
    o += disks(R4, 80);
    o += lines(250, [
      "• 성능: (n − 1) 배 (읽기 · 쓰기 모두, p.48)",
      "• 공간 효율: 1 − 1/n (n 개 중 하나가 parity)",
      "• 실패 확률: 1 − {(1 − r)^n + n r (1 − r)^(n − 1)}",
      "  = 1 − (아무도 고장 안 남 + 딱 하나 고장) → 하나까지 견딘다",
      "  r = 0.05, n = 4 → 1 − (0.8145 + 0.1715) = " + fx(f4(4, 0.05), 4) + " = 1.4%",
      "• 슬라이드 중간식 (0.9025 + 0.1 × 0.95) 은 n = 2 의 값이다.",
      "  최종 1.4% 는 n = 4 로 맞다"
    ]);
    return o;
  }
  // ⑤ parity XOR (p.49)
  var D = ["101", "010", "011"], PAR = xor(D[0], D[1], D[2]);
  function bits(y, vals, dead) {
    var o = "", x0 = 52, w = 80, gap = 16;
    vals.forEach(function (v, i) {
      var x = x0 + i * (w + gap), cls = i === dead ? "fg-exc" : i === 3 ? "fg-pa" : "fg-va";
      o += L.rect(x, y, w, 32, cls, 4) + t(x + w / 2, y + 21, v, "fg-t fg-t-mono fg-t-b", "middle") + t(x + w / 2, y + 48, "Disk " + i, "fg-t fg-t-sm fg-t-dim", "middle");
    });
    return o;
  }
  function parity() {
    var o = title("parity block 은 XOR 로 만든다 (p.49)");
    o += t(20, 64, "만들기: XOR(101, 010, 011) = " + PAR, "fg-t fg-t-sm fg-t-b") + bits(76, D.concat([PAR]));
    o += L.rect(16, 150, 428, 92, "fg-reg", 4);
    o += L.lines(28, 172, ["자리마다 1 의 개수를 센다", "1번째 자리: 1 0 0 → 1 개(홀수) → 1", "2번째 자리: 0 1 1 → 2 개(짝수) → 0", "3번째 자리: 1 0 1 → 2 개(짝수) → 0"], "fg-t fg-t-sm fg-t-mono", "start", 20);
    o += t(20, 270, "복구: Disk 1 이 고장 → XOR(101, 011, " + PAR + ") = " + xor(D[0], D[2], PAR), "fg-t fg-t-sm fg-t-b") + bits(282, ["101", "✕", "011", PAR], 1);
    o += lines(370, [
      "• parity 를 더하면 자리마다 1 의 개수가 짝수가 된다",
      "• 그래서 하나가 사라져도 나머지를 XOR 하면 되살아난다",
      "• 둘이 사라지면 되살릴 수 없다 → RAID 4 · 5 는 하나까지 견딘다",
      "• 슬라이드의 \"party block\" 은 parity block 의 오타다"
    ]);
    return o;
  }
  // ⑥ parity 갱신 (OSTEP 38.6)
  var COLD = "011", CNEW = "110", PNEW = xor(COLD, CNEW, PAR);
  function update() {
    var o = title("쓸 때마다 parity 도 고친다 (OSTEP 38.6)");
    o += t(20, 60, "Disk 2 의 block 을 011 → 110 으로 바꾼다", "fg-t fg-t-sm fg-t-b");
    o += bits(72, ["101", "010", CNEW, "?"]);
    o += L.rect(16, 146, 428, 116, "fg-reg", 4);
    o += t(28, 168, "subtractive parity: 바뀐 block 과 parity 만 읽는다", "fg-t fg-t-sm fg-t-b");
    o += L.lines(28, 194, ["P_new = (C_old ⊕ C_new) ⊕ P_old", "      = (011 ⊕ 110) ⊕ " + PAR + " = " + xor(COLD, CNEW) + " ⊕ " + PAR + " = " + PNEW, "확인: 101 ⊕ 010 ⊕ 110 = " + xor("101", "010", CNEW)], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += lines(292, [
      "• 작은 쓰기 하나 = 읽기 2번(옛 data, 옛 parity) + 쓰기 2번",
      "• additive parity: 나머지 data block 을 모두 읽어 XOR 한다.",
      "  disk 가 많으면 subtractive 가 싸다",
      "• RAID 4 는 모든 쓰기가 parity disk 하나를 거친다 → 병목",
      "  (small-write problem). random 쓰기는 배열 전체가 R/2 다",
      "• 그래서 RAID 5 는 parity 를 여러 disk 에 돌려 놓는다"
    ]);
    return o;
  }
  function r5() {
    var o = title("RAID 5: parity 를 돌려 놓는다 (p.50)") + t(20, 60, "parity 칸이 stripe 마다 다른 disk 에 있다", "fg-t fg-t-sm");
    o += disks(R5, 80, { hl: ["A1", "Ap", "B2", "Bp"] });
    o += lines(250, [
      "• A1 쓰기 → Disk 0(A1) 과 Disk 3(Ap) 을 고친다",
      "• B2 쓰기 → Disk 1(B2) 과 Disk 2(Bp) 를 고친다",
      "• 겹치는 disk 가 없으므로 둘을 동시에 쓴다 (p.50)",
      "• RAID 4 였다면 둘 다 parity disk 를 써야 해서 차례를 기다린다",
      "• random 쓰기에 강하다: parity disk 가 병목이 아니다",
      "• 용량 n − 1 개분, 고장 하나까지 견딘다 (RAID 4 와 같다)"
    ]);
    return o;
  }
  function r6() {
    var o = title("RAID 6: parity 를 두 개 둔다 (p.51)") + t(20, 60, "stripe 마다 parity p 와 q 가 있고, 둘 다 돌려 놓는다", "fg-t fg-t-sm");
    o += disks(R6, 80, { w: 60, gap: 12 });
    o += lines(280, [
      "• disk 두 개가 고장 나도 견딘다. 용량은 n − 2 개분",
      "  (q 는 XOR 과 다른 방식으로 계산한다)",
      "• 실패 확률이 RAID 5 보다 낮다. n = 5, r = 0.05 이면",
      "  RAID 5 " + fx(f4(5, 0.05), 4) + ", RAID 6 " + fx(f6(5, 0.05), 4),
      "• 대신 쓰기마다 parity 둘을 계산해 쓰므로 쓰기가 느리다",
      "• 기업용 시스템에서 가장 널리 쓴다고 알려져 있다 (p.51)"
    ]);
    return o;
  }
  // ⑨ 비교
  var TB = [
    ["RAID 0", "n", "0", "n=2: " + fx(f0(2, 0.05), 4), "Don't use"],
    ["RAID 1", "1 개분", "n − 1", "n=2: " + fx(f1(2, 0.05), 4), "Use if possible"],
    ["RAID 4", "n − 1", "1", "n=4: " + fx(f4(4, 0.05), 4), "parity 병목"],
    ["RAID 5", "n − 1", "1", "n=5: " + fx(f4(5, 0.05), 4), "쓰기 분산"],
    ["RAID 6", "n − 2", "2", "n=5: " + fx(f6(5, 0.05), 4), "쓰기 느림"]
  ];
  function compare() {
    var o = title("RAID 비교 (disk n 개, r = 0.05)"), X = [16, 84, 172, 246, 346], Wd = [64, 84, 70, 96, 98];
    ["", "용량", "견디는 고장", "실패 확률", "평"].forEach(function (h, j) { o += t(X[j] + Wd[j] / 2, 62, h, "fg-t fg-t-sm fg-t-b fg-t-dim", "middle"); });
    TB.forEach(function (r, i) {
      var y = 72 + i * 36;
      r.forEach(function (c, j) { o += L.rect(X[j], y, Wd[j], 30, j ? "fg-reg" : "fg-os", 3) + t(X[j] + Wd[j] / 2, y + 20, c, "fg-t fg-t-sm" + (j ? "" : " fg-t-b"), "middle"); });
    });
    o += lines(278, [
      "• 성능(슬라이드): RAID 0 은 n 배, RAID 1 은 읽기 n 배 · 쓰기 1 배,",
      "  RAID 4 는 (n − 1) 배",
      "• RAID 4 의 (n − 1) 배는 순차 I/O 에 맞는 값이다. random 쓰기는",
      "  parity disk 때문에 R/2 다 (OSTEP 38.8)",
      "• RAID 1 의 용량을 OSTEP 은 N/2 로 적는다. 두 개씩 짝지은",
      "  mirror 를 여러 쌍 둔 경우다. 슬라이드는 n 개 모두 같은 복사본이다"
    ]);
    return o;
  }
  function mini(x0, y0, name, cols, note) {
    var o = L.rect(x0, y0, 208, 200, "fg-reg", 4) + t(x0 + 10, y0 + 22, name, "fg-t fg-t-sm fg-t-b") + t(x0 + 10, y0 + 186, note, "fg-t fg-t-sm");
    var n = cols.length, w = n === 2 ? 60 : 40, gap = n === 2 ? 20 : 8, xs = x0 + (208 - (n * w + (n - 1) * gap)) / 2;
    return o + disks(cols, y0 + 40, { x0: xs, w: w, gap: gap, h: 30, noLabel: true });
  }
  function core() {
    var o = title("RAID 0 · 1 · 4 · 5 의 배치");
    o += mini(16, 44, "RAID 0 (striping)", R0, "용량 n, 고장 0개") + mini(236, 44, "RAID 1 (mirroring)", R1, "용량 1개분, 고장 n − 1개");
    o += mini(16, 256, "RAID 4 (parity disk)", R4, "용량 n − 1, 고장 1개") + mini(236, 256, "RAID 5 (돌린 parity)", R5, "용량 n − 1, 고장 1개");
    return o;
  }

  F["raid-main"] = {
    title: "disk 여러 개를 어떻게 묶나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "RAID", caption: "① RAID 는 disk 여러 개를 큰 disk 하나처럼 보이게 한다. 신뢰성 · 용량 · 성능으로 평가한다 (p.42~43).", svg: L.svg(W, H, abs() + calc("logical block → 어느 disk?")) },
      { id: "2", label: "②", short: "RAID 0", caption: "② RAID 0: block 을 disk 에 번갈아 담는다. throughput 은 n 배지만 하나만 고장 나도 전부 잃는다 (p.44~45).", svg: L.svg(W, H, r0() + calc("RAID 0: 1 − (1 − r)^n")) },
      { id: "3", label: "③", short: "RAID 1", caption: "③ RAID 1: 모든 disk 에 같은 data 를 담는다. 모두 고장 나야 잃지만 공간은 1/n 만 쓴다 (p.46~47).", svg: L.svg(W, H, r1() + calc("RAID 1: r^n")) },
      { id: "4", label: "④", short: "RAID 4", caption: "④ RAID 4: data 는 나눠 담고 parity 는 한 disk 에 모은다. 고장 하나까지 견딘다. n = 4 이면 실패 확률 1.4% (p.48).", svg: L.svg(W, H, r4() + calc("RAID 4: 하나까지 견딘다")) },
      { id: "5", label: "⑤", short: "XOR", caption: "⑤ parity 는 data block 들의 XOR 이다. 하나가 사라지면 나머지를 XOR 해 되살린다 (p.49).", svg: L.svg(W, H, parity() + calc("XOR(101, 010, 011) = 100")) },
      { id: "6", label: "⑥", short: "갱신", caption: "⑥ 쓸 때마다 parity 도 고친다: P_new = (C_old ⊕ C_new) ⊕ P_old. RAID 4 에서는 모든 쓰기가 parity disk 를 거쳐 병목이 된다 (OSTEP 38.6).", svg: L.svg(W, H, update() + calc("P_new = (C_old ⊕ C_new) ⊕ P_old")) },
      { id: "7", label: "⑦", short: "RAID 5", caption: "⑦ RAID 5: parity 를 여러 disk 에 돌려 놓는다. A1 과 B2 는 서로 다른 disk 를 고치므로 동시에 쓴다 (p.50).", svg: L.svg(W, H, r5() + calc("A1 과 B2 를 동시에")) },
      { id: "8", label: "⑧", short: "RAID 6", caption: "⑧ RAID 6: parity 를 두 개 두어 disk 두 개의 고장까지 견딘다. 대신 쓰기가 느리다 (p.51).", svg: L.svg(W, H, r6() + calc("RAID 6: 둘까지 견딘다")) },
      { id: "9", label: "⑨", short: "비교", caption: "⑨ 용량 · 견디는 고장 · 실패 확률을 한눈에 본다. RAID 4 의 (n − 1) 배 성능은 순차 I/O 의 값이다.", svg: L.svg(W, H, compare() + calc("용량과 신뢰성을 바꾼다")) }
    ]
  };
  F["raid-core"] = {
    title: "block 을 어떻게 놓나",
    legend: LEGEND.slice(0, 2),
    scenes: [{ id: "0", caption: "RAID 0 은 번갈아 담고, RAID 1 은 복사하고, RAID 4 는 parity 를 한 disk 에, RAID 5 는 parity 를 여러 disk 에 돌려 놓는다 (p.44~50).", svg: L.svg(W, H, core() + calc("나누기 · 복사 · parity")) }]
  };

  // ── 예측
  var Q1 = ["110", "011", "100"], Q1P = xor(Q1[0], Q1[1], Q1[2]);
  var Q2 = ["100", "✕", "110", "111"], Q2A = xor(Q2[0], Q2[2], Q2[3]);
  var RR = 0.1, SZ = 2;
  function given(ttl, arr) { return title(ttl) + L.lines(20, 74, arr, "fg-t", "start", 28); }
  var X = [
    { id: "1", q: title("parity 만들기") + bits(80, Q1.concat(["?"])) + lines(180, ["Disk 0 ~ 2 의 data 로 Disk 3 의 parity 를 만든다", "자리마다 1 의 개수가 홀수면 1, 짝수면 0"]) + calc("parity = ?"), qc: "data 110, 011, 100 의 parity 는 무엇일까?",
      a: title("parity 만들기") + bits(80, Q1.concat([Q1P])) + lines(180, ["1번째 자리: 1 0 1 → 짝수 → 0", "2번째 자리: 1 1 0 → 짝수 → 0", "3번째 자리: 0 1 0 → 홀수 → 1"], "fg-t fg-t-sm fg-t-mono") + calc("parity = " + Q1P), ac: "XOR(110, 011, 100) = " + Q1P + " 이다." },
    { id: "2", q: title("고장 난 block 되살리기") + bits(80, Q2, 1) + lines(180, ["다른 stripe 다. Disk 3 이 parity 다", "Disk 1 이 고장 났다. 그 block 은 무엇이었나?"]) + calc("Disk 1 = ?"), qc: "Disk 1 이 고장 났다. 남은 100, 110, parity 111 로 무엇을 되살릴까?",
      a: title("고장 난 block 되살리기") + bits(80, ["100", Q2A, "110", "111"]) + lines(180, ["XOR(100, 110, 111) = " + Q2A, "확인: 100 ⊕ " + Q2A + " ⊕ 110 = " + xor("100", Q2A, "110") + " = parity"], "fg-t fg-t-sm fg-t-mono") + calc("Disk 1 = " + Q2A), ac: "남은 셋을 XOR 하면 " + Q2A + " 이다." },
    { id: "3", q: given("RAID 0 의 실패 확률", ["disk 3 개, 각각 실패 확률 r = 0.1", "", "RAID 0 전체가 실패할 확률은?"]) + calc("실패 확률 = ?"), qc: "disk 3 개로 RAID 0 을 만들면 실패 확률은 얼마일까?",
      a: given("RAID 0 의 실패 확률", ["하나라도 고장 나면 실패한다", "1 − (1 − 0.1)³ = 1 − 0.729", "= " + fx(f0(3, RR), 3)]) + calc(fx(f0(3, RR), 3)), ac: "1 − 0.9³ = 0.271 이다. disk 하나(0.1)보다 훨씬 높다." },
    { id: "4", q: given("RAID 1 의 실패 확률", ["disk 2 개 mirror, r = 0.1", "", "RAID 1 전체가 실패할 확률은?"]) + calc("실패 확률 = ?"), qc: "disk 2 개로 RAID 1 을 만들면 실패 확률은 얼마일까?",
      a: given("RAID 1 의 실패 확률", ["둘 다 고장 나야 실패한다", "0.1² = " + fx(f1(2, RR), 2)]) + calc(fx(f1(2, RR), 2)), ac: "0.1² = 0.01 이다." },
    { id: "5", q: given("RAID 4 의 실패 확률", ["disk 3 개 (data 2 + parity 1), r = 0.1", "", "RAID 4 전체가 실패할 확률은?"]) + calc("실패 확률 = ?"), qc: "disk 3 개로 RAID 4 를 만들면 실패 확률은 얼마일까?",
      a: given("RAID 4 의 실패 확률", ["고장이 0 개 또는 1 개면 견딘다", "0 개: 0.9³ = 0.729", "1 개: 3 × 0.1 × 0.9² = 0.243", "1 − (0.729 + 0.243) = " + fx(f4(3, RR), 3)]) + calc(fx(f4(3, RR), 3)), ac: "1 − (0.729 + 0.243) = 0.028 이다." },
    { id: "6", q: given("RAID 5 의 용량", ["2 TB disk 4 개로 RAID 5 를 만든다", "", "data 를 담을 수 있는 용량은 몇 TB 인가?"]) + calc("용량 (TB) = ?"), qc: "2 TB disk 4 개로 만든 RAID 5 의 쓸 수 있는 용량은 몇 TB 일까?",
      a: given("RAID 5 의 용량", ["parity 가 disk 1 개분을 차지한다", "(4 − 1) × 2 TB = " + (4 - 1) * SZ + " TB"]) + calc((4 - 1) * SZ + " TB"), ac: "(4 − 1) × 2 = 6 TB 다. parity 가 돌아가며 놓여도 합치면 disk 하나분이다." }
  ];
  var x = { title: "parity 와 실패 확률", legend: LEGEND.slice(0, 4), scenes: [] };
  X.forEach(function (s) { x.scenes.push({ id: "q" + s.id, caption: s.qc, svg: L.svg(W, H, s.q) }); x.scenes.push({ id: "a" + s.id, caption: s.ac, svg: L.svg(W, H, s.a) }); });
  F["raid-x"] = x;
  P["raid-x"] = {
    fig: "raid-x",
    placeholder: "값",
    formatHint: "bit 는 세 자리(예: 010), 확률은 소수(예: 0.05), 용량은 TB 숫자만 적는다.",
    steps: [
      { id: "1", answer: Q1P, text: "data 110, 011, 100 의 parity 는?", ok: "맞다. " + Q1P + " 이다.", no: "아니다. 정답은 " + Q1P + " 이다. 자리마다 1 의 개수가 홀수면 1 이다." },
      { id: "2", answer: Q2A, text: "100, ✕, 110, parity 111 에서 Disk 1 의 block 은?", ok: "맞다. XOR(100, 110, 111) = " + Q2A + " 이다.", no: "아니다. 정답은 " + Q2A + " 이다. 남은 셋(parity 포함)을 XOR 한다." },
      { id: "3", answer: f0(3, RR), tol: 0.001, text: "disk 3 개 RAID 0, r = 0.1 의 실패 확률은?", ok: "맞다. 1 − 0.9³ = 0.271 이다.", no: "아니다. 정답은 0.271 이다. 1 − (모두 멀쩡할 확률) 이다.", hints: [[0.001, "셋 다 고장 날 확률이다. RAID 0 은 하나만 고장 나도 실패한다."], [0.3, "확률을 그냥 더하면 안 된다. 1 − 0.9³ 을 쓴다."]] },
      { id: "4", answer: f1(2, RR), tol: 0.001, text: "disk 2 개 RAID 1, r = 0.1 의 실패 확률은?", ok: "맞다. 0.1² = 0.01 이다.", no: "아니다. 정답은 0.01 이다. 둘 다 고장 나야 실패한다.", hints: [[0.19, "RAID 0 의 식이다. RAID 1 은 모두 고장 나야 실패한다."]] },
      { id: "5", answer: f4(3, RR), tol: 0.001, text: "disk 3 개 RAID 4, r = 0.1 의 실패 확률은?", ok: "맞다. 1 − (0.729 + 0.243) = 0.028 이다.", no: "아니다. 정답은 0.028 이다. 고장이 0 개인 경우와 1 개인 경우를 빼야 한다.", hints: [[0.271, "고장이 하나도 없을 때만 뺐다. 하나 고장도 견딘다."]] },
      { id: "6", answer: (4 - 1) * SZ, text: "2 TB disk 4 개로 만든 RAID 5 의 용량(TB)은?", ok: "맞다. (4 − 1) × 2 = 6 TB 다.", no: "아니다. 정답은 6 TB 다. parity 가 disk 하나분을 쓴다.", hints: [[8, "parity 몫을 빼야 한다."], [4, "RAID 1(2 개씩 mirror) 처럼 셈했다. RAID 5 는 disk 하나분만 parity 다."]] }
    ],
    summary: "parity = data 의 XOR, 복구 = 남은 것(parity 포함)의 XOR. 실패 확률은 RAID 0 이 1 − (1 − r)^n, RAID 1 이 r^n, RAID 4 · 5 가 1 − {(1 − r)^n + n r (1 − r)^(n − 1)}. RAID 4 · 5 의 용량은 n − 1 개분이다."
  };
})(typeof window !== "undefined" ? window : globalThis);
