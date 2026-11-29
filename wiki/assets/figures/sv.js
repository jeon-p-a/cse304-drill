/* 16-8 실제 하드웨어: x86-64 와 RISC-V Sv39 (16강 p.46~48).
 * p.46 x86-64 PMD entry, Page Size(bit 7) = 0: 다음 단계 page table 의 물리 주소(bit 12~50)를 담는다
 *      bit 0 P, 1 R/W, 2 U/S, 3 PWT, 4 PCD, 5 A, 6 Ignored, 7 PS, 8~11 Ignored, 12~50 PT 주소, 51 Reserved, 52~62 Ignored, 63 NX
 * p.47 x86-64 PMD entry, Page Size = 1: 2 MB page 의 물리 주소(bit 21~50)를 바로 담는다
 *      bit 6 Dirty, 8 Global, 9~11 Ignored, 12 PAT, 13~20 Reserved(0), 21~50 주소, 51 Reserved, 52~58 Ignored, 59~62 MPK, 63 NX
 * p.48 RISC-V Sv39 PTE (RISC-V 명세 그림 4.18, 표 4.4): Reserved 10 | PPN[2] 26 | PPN[1] 9 | PPN[0] 9 | RSW 2 | D A G U X W R V
 *      X · W · R 이 모두 0 이면 다음 단계를 가리키는 branch, 아니면 leaf. 같은 모양의 칸이 page table 과 huge page 를 함께 나타낸다
 * 예(이 위키): branch PTE 0x21FD5C01 → PPN 0x87F57 → 다음 표 0x87F57000. leaf PTE 0x200000C7 → R · W, PPN 0x80000 → 0x80000000 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "flag 비트"], ["pa", "물리 주소 · PPN"], ["cell", "무시 · 예약"], ["exc", "판정에 쓰는 비트"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function notes(arr, x, y, gap) { return L.lines(x, y, arr, "fg-t fg-t-sm", "start", gap || 22); }
  // 칸 묶음: [이름, 높은 비트, 낮은 비트, 폭, class] 를 왼쪽부터. 이름은 칸 안, 비트 번호는 아래
  function fields(x, y, list, o2) {
    o2 = o2 || {};
    var o = "";
    list.forEach(function (f) {
      var hl = (o2.hl || []).indexOf(f[0]) >= 0;
      o += L.rect(x, y, f[3], 34, hl ? f[4] + " fg-hlfill" : f[4], 0);
      o += L.text(x + f[3] / 2, y + 22, o2.vals && o2.vals[f[0]] !== undefined ? o2.vals[f[0]] : f[0], "fg-t fg-t-sm" + (f[3] < 30 ? " fg-t-mono" : "") + (hl ? " fg-t-b" : ""), "middle");
      o += L.text(x + f[3] / 2, y + 50, f[1] === f[2] ? String(f[1]) : f[1] + "~" + f[2], "fg-t fg-t-sm fg-t-mono fg-t-dim", "middle");
      x += f[3];
    });
    return o;
  }
  var H0 = "fg-hw", PA = "fg-pa", IG = "fg-cell", EX = "fg-exc";
  var X86_A0 = [["NX", 63, 63, 40, H0], ["Ignored", 62, 52, 90, IG], ["Res", 51, 51, 36, IG], ["PT 물리 주소", 50, 12, 262, PA]];
  var X86_B0 = [["Ignored", 11, 8, 100, IG], ["PS=0", 7, 7, 44, EX], ["Ign", 6, 6, 32, IG], ["A", 5, 5, 34, H0], ["PCD", 4, 4, 40, H0], ["PWT", 3, 3, 40, H0], ["U/S", 2, 2, 44, H0], ["R/W", 1, 1, 44, H0], ["P", 0, 0, 50, H0]];
  var X86_A1 = [["NX", 63, 63, 36, H0], ["MPK", 62, 59, 56, H0], ["Ignored", 58, 52, 64, IG], ["Res", 51, 51, 30, IG], ["2 MB page 물리 주소", 50, 21, 170, PA], ["Reserved(0)", 20, 13, 72, IG]];
  var X86_B1 = [["PAT", 12, 12, 40, H0], ["Ign", 11, 9, 56, IG], ["G", 8, 8, 30, H0], ["PS=1", 7, 7, 44, EX], ["D", 6, 6, 30, H0], ["A", 5, 5, 30, H0], ["PCD", 4, 4, 38, H0], ["PWT", 3, 3, 38, H0], ["U/S", 2, 2, 40, H0], ["R/W", 1, 1, 40, H0], ["P", 0, 0, 42, H0]];
  var SV = [["Reserved", 63, 54, 60, IG], ["PPN[2]", 53, 28, 110, PA], ["PPN[1]", 27, 19, 60, PA], ["PPN[0]", 18, 10, 60, PA], ["RSW", 9, 8, 36, IG]].concat(["D", "A", "G", "U", "X", "W", "R", "V"].map(function (n, i) { return [n, 7 - i, 7 - i, 12.75, n === "X" || n === "W" || n === "R" ? EX : H0]; }));

  function x86(ps) {
    var o = L.text(16, 30, ps ? "x86-64 PMD 칸, Page Size = 1 (p.47)" : "x86-64 PMD 칸, Page Size = 0 (p.46)", "fg-t fg-t-b", "start");
    o += L.text(16, 62, "bit 63 ~ " + (ps ? 13 : 12), "fg-t fg-t-sm fg-t-b", "start") + fields(16, 72, ps ? X86_A1 : X86_A0);
    o += L.text(16, 160, "bit " + (ps ? 12 : 11) + " ~ 0", "fg-t fg-t-sm fg-t-b", "start") + fields(16, 170, ps ? X86_B1 : X86_B0, { hl: [ps ? "PS=1" : "PS=0"] });
    o += notes(ps ? ["• Page Size(bit 7) = 1: 이 칸이 2 MB page 를 바로 가리킨다 (leaf)", "• 주소는 bit 21 부터다. 아래 21비트(2 MB)는 offset 이라", "   page 가 2 MB 경계에 맞춰져 있어야 한다. 그래서 bit 13~20 은 0", "• 마지막 단계에만 있는 Dirty · Global 비트가 이 칸에 생긴다"] : ["• Page Size(bit 7) = 0: 이 칸은 다음 단계 page table 을 가리킨다", "• bit 12 부터가 그 page table 의 물리 주소다 (그림은 bit 50 까지)", "• P(있음) · R/W(쓰기) · U/S(사용자) · A(접근) · NX(실행 금지)", "• PMD 는 Linux 가 2번째 아래 단계를 부르는 이름이다 (4단계 중)"], 16, 270);
    return o;
  }
  function sv39(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, o2.title || "RISC-V Sv39 PTE (p.48)", "fg-t fg-t-b", "start");
    o += fields(16, 52, SV, { hl: o2.hl, vals: o2.vals });
    if (o2.notes) o += notes(o2.notes, 16, 150);
    return o;
  }
  var RWX = [["0", "0", "0", "다음 단계 page table 을 가리킨다", "branch"], ["0", "0", "1", "Read-only page", "leaf"], ["0", "1", "0", "(나중을 위해 예약)", "leaf"], ["0", "1", "1", "Read-write page", "leaf"], ["1", "0", "0", "Execute-only page", "leaf"], ["1", "0", "1", "Read-execute page", "leaf"], ["1", "1", "0", "(나중을 위해 예약)", "leaf"], ["1", "1", "1", "Read-write-execute page", "leaf"]];
  function rwx(hlRow) {
    var o = L.text(16, 30, "X · W · R 로 branch 와 leaf 를 가른다 (p.48)", "fg-t fg-t-b", "start");
    var y0 = 70, rh = 30;
    ["X", "W", "R"].forEach(function (h, i) { o += L.text(100 + i * 36, y0 - 8, h, "fg-t fg-t-sm fg-t-b", "middle"); });
    o += L.text(200, y0 - 8, "뜻", "fg-t fg-t-sm fg-t-b", "start");
    RWX.forEach(function (r, j) {
      var cls = j === 0 ? "fg-exc" : "fg-pa", y = y0 + j * rh;
      o += L.rect(82, y, 360, rh, j === hlRow ? cls + " fg-hlfill" : cls, 0);
      for (var i = 0; i < 3; i++) o += L.text(100 + i * 36, y + 20, r[i], "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.text(200, y + 20, r[3], "fg-t fg-t-sm", "start");
    });
    o += L.text(70, y0 + 20, "branch", "fg-t fg-t-sm fg-t-b fg-t-exc", "end") + L.text(70, y0 + rh * 4.5 + 5, "leaf", "fg-t fg-t-sm fg-t-b", "end");
    o += notes(["• V = 1 이고 X · W · R 이 모두 0 이면 branch: PPN 이 다음 표를 가리킨다", "• 하나라도 1 이면 leaf: PPN 이 데이터 page 를 가리킨다", "• 표의 열 순서는 X · W · R 이다. PTE 의 비트 순서(bit 3 · 2 · 1)와 같다"], 16, 340);
    return o;
  }
  // Sv39 의 VA 와 leaf 가 나오는 단계
  function levels() {
    var o = L.text(16, 30, "Sv39 의 VA 와 page 크기", "fg-t fg-t-b", "start");
    var bar = function (y, parts, title) {
      var s = L.text(16, y - 8, title, "fg-t fg-t-sm fg-t-b", "start"), x = 16;
      parts.forEach(function (p) { var w = p[1] * 10.9; s += L.rect(x, y, w, 30, p[2], 0) + L.text(x + w / 2, y + 20, p[0], "fg-t fg-t-sm", "middle"); x += w; });
      return s;
    };
    o += bar(66, [["VPN[2] (9)", 9, "fg-hw"], ["VPN[1] (9)", 9, "fg-pa"], ["VPN[0] (9)", 9, "fg-reg"], ["offset (12)", 12, "fg-va"]], "level 0 에서 leaf 가 나오면: 4 KB page");
    o += bar(136, [["VPN[2] (9)", 9, "fg-hw"], ["VPN[1] (9)", 9, "fg-pa"], ["offset (21)", 21, "fg-va"]], "level 1 에서 leaf: 2 MB megapage");
    o += bar(206, [["VPN[2] (9)", 9, "fg-hw"], ["offset (30)", 30, "fg-va"]], "level 2(맨 위)에서 leaf: 1 GB gigapage");
    o += notes(["• 39비트 VA = 9 | 9 | 9 | 12. PTE 8 B 라 page 하나에 512칸 (16-5 의 식)", "• 3단계를 위에서부터 걷다가 leaf 를 만나면 거기서 멈춘다", "• 일찍 멈출수록 남는 비트가 offset 이 되어 page 가 크다", "• 그래서 '같은 PTE 가 page table 과 huge page 를 함께 나타낸다' (p.48)", "• xv6-riscv 도 Sv39 다. 과제 3 의 superpage 가 2 MB megapage 다"], 16, 286, 24);
    return o;
  }
  function decodeBranch() {
    var o = sv39({ title: "PTE 0x21FD5C01 을 읽는다 (이 위키의 예)", hl: ["X", "W", "R", "V"], vals: { "PPN[2]": "2", "PPN[1]": "63", "PPN[0]": "343", D: "0", A: "0", G: "0", U: "0", X: "0", W: "0", R: "0", V: "1" } });
    o += notes(["0x21FD5C01 = … 0101 1100 0000 0001", "• 아래 10비트 00 0000 0001 → V = 1, X · W · R = 0 0 0 → branch", "• PPN = PTE >> 10 = 0x87F57", "• 다음 표의 물리 주소 = PPN << 12 = 0x87F57000"], 16, 150, 26);
    return o;
  }

  F["sv-main"] = {
    title: "실제 CPU 의 page table 칸",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "x86 PS=0",
        caption: "① x86-64 의 PMD 칸(4단계 중 아래에서 둘째)이다. Page Size(bit 7)가 0 이면 이 칸은 다음 단계 page table 의 물리 주소(그림에서 bit 12~50)를 담는다. 위 끝은 CPU 의 물리 주소 폭에 따른다 (p.46).",
        svg: L.svg(W, H, x86(false) + calc("PS = 0 → 다음 page table")) },
      { id: "2", label: "②", short: "x86 PS=1",
        caption: "② 같은 PMD 칸에서 Page Size 가 1 이면 2 MB page 의 물리 주소(그림에서 bit 21~50)를 바로 담는다. 아래 21비트는 offset 이라 bit 13~20 은 0 이다 (p.47).",
        svg: L.svg(W, H, x86(true) + calc("PS = 1 → 2 MB page")) },
      { id: "3", label: "③", short: "Sv39 PTE",
        caption: "③ RISC-V Sv39 의 PTE 는 64비트다. 위에서부터 Reserved 10, PPN[2] 26, PPN[1] 9, PPN[0] 9, RSW 2, 그리고 D · A · G · U · X · W · R · V 가 1비트씩이다 (p.48, RISC-V 명세 그림 4.18).",
        svg: L.svg(W, H, sv39({ hl: ["X", "W", "R"], notes: ["• V: valid. 0 이면 이 칸은 쓰지 않는다", "• R · W · X: 읽기 · 쓰기 · 실행 권한", "• U: user mode 에서 접근 가능, G: 모든 주소 공간에 공통", "• A: 접근함(accessed), D: 바뀜(dirty). 15-3 의 reference · dirty bit 다", "• RSW: OS 가 자유롭게 쓰는 2비트", "• PPN 44비트 = 물리 page 번호. 주소는 PPN << 12"] }) + calc("PPN 44비트 + flag 10비트")) },
      { id: "4", label: "④", short: "branch · leaf",
        caption: "④ X · W · R 이 모두 0 이면 다음 단계 page table 을 가리키는 branch 다. 하나라도 1 이면 leaf 이고, 조합이 page 의 권한이다 (p.48, RISC-V 명세 표 4.4).",
        svg: L.svg(W, H, rwx(0) + calc("X W R = 000 → branch, 아니면 leaf")) },
      { id: "5", label: "⑤", short: "page 크기",
        caption: "⑤ Sv39 의 VA 는 9 | 9 | 9 | 12 다. 위 단계에서 leaf 를 만나면 남은 비트가 모두 offset 이 되어, level 1 에서는 2 MB, level 2 에서는 1 GB page 가 된다. 그래서 같은 칸이 page table 과 huge page 를 함께 나타낸다.",
        svg: L.svg(W, H, levels() + calc("leaf 의 단계 → 4 KB · 2 MB · 1 GB")) },
      { id: "6", label: "⑥", short: "읽어 보기",
        caption: "⑥ PTE 0x21FD5C01 을 읽어 본다(이 위키의 예). 아래 10비트는 V = 1, X · W · R = 0 이라 branch 다. PPN = 0x87F57 이므로 다음 표는 0x87F57000 에 있다.",
        svg: L.svg(W, H, decodeBranch() + calc("branch → 다음 표 0x87F57000")) }
    ]
  };

  F["sv-core"] = {
    title: "Sv39 PTE: branch 와 leaf",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "Sv39 PTE 의 아래 비트 X · W · R 이 모두 0 이면 branch(다음 표), 아니면 leaf(데이터 page)다. x86-64 는 PMD 칸의 Page Size 비트로 같은 일을 한다.", svg: L.svg(W, H, sv39({ title: "RISC-V Sv39 PTE (p.48)", hl: ["X", "W", "R"], notes: ["• X · W · R = 000 → branch: PPN 이 다음 단계 page table", "• 그 밖 → leaf: PPN 이 데이터 page (권한 = X · W · R)", "• leaf 가 level 1 이면 2 MB, level 2 면 1 GB page", "• x86-64: PMD 칸의 Page Size(bit 7) = 1 이면 2 MB page"] }) + calc("XWR = 000 → branch")) }]
  };

  // ── 예측하며 따라 하기
  function sheet(title, lines) { return L.text(16, 30, title, "fg-t fg-t-b", "start") + L.lines(16, 76, lines, "fg-t fg-t-mono", "start", 30); }
  var X = [
    { q: sheet("Sv39 의 VA", ["VA 39비트, page 4 KB", "", "offset 비트 = ?"]), c1: "offset = ? 비트",
      a: sheet("Sv39 의 VA", ["VA 39비트, page 4 KB", "", "offset 비트 = log₂ 4096 = 12"]), c2: "offset 12비트",
      qc: "Sv39 의 VA 는 39비트, page 는 4 KB 다. offset 은 몇 비트일까?", ac: "log₂ 4096 = 12 비트다. 남는 VPN 은 27비트다." },
    { q: sheet("page 하나의 PTE 수", ["page 4 KB, PTE 8 B", "", "page 하나의 PTE = ? 개"]), c1: "PTE = ? 개",
      a: sheet("page 하나의 PTE 수", ["page 4 KB, PTE 8 B", "", "4096 ÷ 8 = 2⁹ 개 → index 9비트"]), c2: "2⁹ 개, index 9비트",
      qc: "Sv39 의 PTE 는 8 B 다. page 하나에 PTE 가 몇 개 들어갈까?", ac: "4096 ÷ 8 = 2⁹ 개다. 그래서 단계마다 index 가 9비트다." },
    { q: sheet("Sv39 의 단계 수", ["VPN 27비트", "단계마다 index 9비트", "", "단계 수 = ?"]), c1: "단계 = ?",
      a: sheet("Sv39 의 단계 수", ["VPN 27비트", "단계마다 index 9비트", "", "27 ÷ 9 → 9 | 9 | 9 | 12"]), c2: "9 | 9 | 9 | 12",
      qc: "VPN 27비트를 9비트씩 나누면 몇 단계일까?", ac: "27 ÷ 9 = 3단계다. Sv39 의 '39' 는 VA 비트 수, 단계는 3이다." },
    { q: sv39({ title: "PTE 0x21FD5C01", vals: { D: "0", A: "0", G: "0", U: "0", X: "0", W: "0", R: "0", V: "1" }, notes: ["• 이 PTE 는 branch 일까, leaf 일까?"] }), c1: "branch 또는 leaf?",
      a: sv39({ title: "PTE 0x21FD5C01", hl: ["X", "W", "R", "V"], vals: { D: "0", A: "0", G: "0", U: "0", X: "0", W: "0", R: "0", V: "1" }, notes: ["• V = 1 이고 X · W · R = 0 0 0 → branch", "• PPN 이 다음 단계 page table 을 가리킨다"] }), c2: "X W R = 000 → branch",
      qc: "PTE 0x21FD5C01 의 아래 비트는 V = 1, X · W · R = 0 0 0 이다. 이 칸은 무엇일까?", ac: "X · W · R 이 모두 0 이라 branch 다. PPN 이 다음 단계 page table 을 가리킨다 (p.48 의 첫 줄)." },
    { q: sheet("PTE 0x21FD5C01 의 PPN", ["PTE 의 아래 10비트는 flag 다", "", "PPN = PTE >> 10 = ?"]), c1: "PPN = ?",
      a: sheet("PTE 0x21FD5C01 의 PPN", ["PTE 의 아래 10비트는 flag 다", "", "PPN = 0x21FD5C01 >> 10 = 0x87F57"]), c2: "PPN = 0x87F57",
      qc: "PTE 0x21FD5C01 에서 PPN(bit 10~53)은 얼마일까? 16진수로 적는다.", ac: "아래 10비트를 버린다. 0x21FD5C01 >> 10 = 0x87F57 이다." },
    { q: sheet("다음 표의 물리 주소", ["PPN = 0x87F57", "page 4 KB", "", "주소 = PPN << 12 = ?"]), c1: "주소 = ?",
      a: sheet("다음 표의 물리 주소", ["PPN = 0x87F57", "page 4 KB", "", "주소 = 0x87F57 × 0x1000"]), c2: "PPN 뒤에 0 세 자리",
      qc: "그 branch 가 가리키는 다음 page table 의 물리 주소는 얼마일까? 16진수로 적는다.", ac: "PPN << 12 = 0x87F57000 이다. 16진수로는 PPN 뒤에 0 을 세 자리 붙인다." },
    { q: sheet("leaf 의 권한", ["PTE 의 아래 8비트 = 0x0B", "= 0000 1011", "bit 순서: D A G U X W R V", "", "권한 = ?"]), c1: "권한 = ?",
      a: rwx(5), c2: "Read-execute page",
      qc: "어떤 PTE 의 아래 8비트가 0x0B(0000 1011)다. 이 page 의 권한은 무엇일까?", ac: "V = 1, R = 1, W = 0, X = 1 이다. X · W · R = 1 0 1 이라 Read-execute page 다 (p.48 의 표)." },
    { q: sheet("level 1 에서 만난 leaf", ["Sv39: VPN[2] | VPN[1] | VPN[0] | offset", "level 1(가운데)에서 leaf 를 만났다", "", "page 크기 = ?"]), c1: "page 크기 = ?",
      a: levels(), c2: "2 MB megapage",
      qc: "Sv39 에서 level 1(가운데 단계)의 PTE 가 leaf 다. 이 PTE 가 나타내는 page 의 크기는?", ac: "VPN[0] 9비트와 offset 12비트가 합쳐 offset 21비트가 된다. 2²¹ = 2 MB 다." },
    { q: sheet("x86-64 PMD 칸", ["Page Size (bit 7) = 1", "", "이 칸은 무엇을 가리키나?"]), c1: "가리키는 것 = ?",
      a: x86(true), c2: "2 MB page 를 바로 가리킨다",
      qc: "x86-64 PMD 칸의 Page Size(bit 7)가 1 이다. 이 칸은 무엇을 가리킬까?", ac: "2 MB page 를 바로 가리킨다. 0 이면 다음 단계 page table 을 가리킨다 (p.46~47)." }
  ];
  var x = { title: "실제 PTE 를 읽는다", legend: LEGEND, scenes: [] };
  X.forEach(function (t, i) {
    x.scenes.push({ id: "q" + (i + 1), caption: t.qc, svg: L.svg(W, H, t.q + calc(t.c1)) });
    x.scenes.push({ id: "a" + (i + 1), caption: t.ac, svg: L.svg(W, H, t.a + calc(t.c2)) });
  });
  F["sv-x"] = x;

  P["sv-x"] = {
    fig: "sv-x",
    placeholder: "예: 77 또는 0x1A",
    formatHint: "값은 10진수로 적는다. 16진수(0x…)로 적어도 같은 값이면 맞다. 고르는 문제는 버튼을 누른다.",
    steps: [
      { id: "1", answer: 12, meta: { page: 4096 }, text: "Sv39, page 4 KB 다. offset 은 몇 비트인가?",
        ok: "맞다. log₂ 4096 = 12 다.", no: "아니다. 정답은 12 다. 4 KB = 2¹² 이다." },
      { id: "2", answer: 4096 / 8, meta: { page: 4096, pte: 8 }, text: "PTE 가 8 B 면 page 하나에 PTE 는 몇 개인가?",
        ok: "맞다. 4096 ÷ 8 = 512 다.", no: "아니다. 정답은 512 다. 4096 ÷ 8 이다.",
        hints: [[1024, "PTE 를 4 B 로 계산했다. Sv39 의 PTE 는 8 B(64비트)다."]] },
      { id: "3", answer: (39 - 12) / 9, meta: { va: 39, off: 12, idx: 9 }, text: "VPN 27비트를 9비트씩 나누면 몇 단계인가?",
        ok: "맞다. 3단계다.", no: "아니다. 정답은 3 이다. 27 ÷ 9 = 3 이다." },
      { id: "4", answer: "branch", choices: ["branch", "leaf"], text: "PTE 0x21FD5C01 (V = 1, X · W · R = 0 0 0) 은?",
        ok: "맞다. X · W · R 이 모두 0 이면 다음 표를 가리킨다.", no: "아니다. 정답은 branch 다 (p.48 의 첫 줄)." },
      { id: "5", answer: 0x87F57, meta: { pte: 0x21FD5C01 }, text: "PTE 0x21FD5C01 의 PPN 은? (16진수로)",
        ok: "맞다. 0x87F57 이다.", no: "아니다. 정답은 0x87F57 이다. 아래 10비트(flag)를 버린다.",
        hints: [[Math.floor(0x21FD5C01 / 4096), "12비트를 밀었다. PTE 에서는 flag 10비트만 버린다."]] },
      { id: "6", answer: 0x87F57 * 4096, meta: { ppn: 0x87F57 }, text: "그 branch 가 가리키는 다음 page table 의 물리 주소는? (16진수로)",
        ok: "맞다. 0x87F57000 이다.", no: "아니다. 정답은 0x87F57000 이다. PPN << 12 다.",
        hints: [[0x87F57 * 1024, "10비트를 밀었다. 주소는 PPN 에 page 크기(2¹²)를 곱한다."]] },
      { id: "7", answer: "Read-execute page", choices: ["Read-execute page", "Read-write page", "다음 단계 page table"], text: "PTE 의 아래 8비트가 0x0B(0000 1011)다. 권한은?",
        ok: "맞다. V = 1, R = 1, W = 0, X = 1 이다.", no: "아니다. 정답은 Read-execute page 다. bit 1(R) = 1, bit 2(W) = 0, bit 3(X) = 1 이다." },
      { id: "8", answer: "2 MB", choices: ["4 KB", "2 MB", "1 GB"], text: "Sv39 에서 level 1(가운데)의 PTE 가 leaf 다. page 크기는?",
        ok: "맞다. offset 이 21비트가 되어 2 MB 다.", no: "아니다. 정답은 2 MB 다. VPN[0] 9 + offset 12 = 21비트다." },
      { id: "9", answer: "2 MB page", choices: ["2 MB page", "다음 단계 page table", "4 KB page"], text: "x86-64 PMD 칸의 Page Size(bit 7)가 1 이면 이 칸이 가리키는 것은?",
        ok: "맞다. leaf 로서 2 MB page 를 바로 가리킨다 (p.47).", no: "아니다. 정답은 2 MB page 다. Page Size = 0 일 때 다음 page table 을 가리킨다." }
    ],
    summary: "x86-64 는 PMD 칸의 Page Size 비트로, RISC-V Sv39 는 X · W · R 비트로 '다음 표(branch)' 와 'page(leaf)' 를 가른다. Sv39 는 9 | 9 | 9 | 12 의 3단계이고, 위 단계의 leaf 는 2 MB · 1 GB page 다."
  };
})(typeof window !== "undefined" ? window : globalThis);
