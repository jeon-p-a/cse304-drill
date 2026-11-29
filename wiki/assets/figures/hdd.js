/* 18-5 HDD 의 구조와 접근 시간 (18강 p.20~30).
 * p.21 부품: spindle, arm, platters, actuator, electronics(processor 와 memory), SCSI connector
 * p.22 platter 마다 surface 2개, surface 는 동심원 track, track 은 gap 으로 나뉜 sector
 * p.23 같은 자리의 track 들 = cylinder. head 들은 함께(in unison) 움직인다
 * p.24 surface 는 일정한 속도로 돈다. arm 이 반지름 방향으로 움직여 head 를 track 위에 놓는다
 * p.25 platter 는 반시계 방향으로 돈다. head 가 track 위에 있고, sector 가 지나갈 때 controller 가 읽거나 쓴다
 * p.26 After BLUE read → Seek for RED → Rotational latency → After RED read
 * p.27 Taccess = Tavg seek + Tavg rotation + Tavg transfer. seek 3~9 ms. rotation = 1/2 × 1/RPM × 60 s.
 *      transfer = 1/RPM × 1/(sectors/track) × 60 s. ("Typical Tavg rotation = 7200 RPMs" 는 표현이 어색하다)
 * p.28 7,200 RPM, seek 9 ms, 400 sectors/track → 슬라이드: 4 ms, 0.02 ms, 9 + 4 + 0.02 (= 13.02). 정확히는 4.17, 0.0208, 13.19
 *      SRAM 4 ns/doubleword, DRAM 60 ns. disk 는 SRAM 의 40,000배, DRAM 의 2,500배 (512 B 블록 · disk 약 10 ms 로 맞춘 값으로 본다)
 * p.29~30 logical block 0..n → disk controller 가 (surface, track, sector) 로 바꾼다. 이웃한 block → 이웃한 sector. bad sector 는 다른 sector 로 remap
 * OSTEP 37.4 (한국어판 40.4) Cheetah 15K.5: 15,000 RPM, seek 4 ms, 4 KB transfer 30 µs → 약 6 ms */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  function t(x, y, s, cls, a) { return L.text(x, y, s, cls || "fg-t fg-t-sm", a || "start"); }
  var LEGEND = [["disk", "platter · sector"], ["va", "BLUE sector"], ["exc", "RED sector · bad sector"], ["os", "head · arm"], ["hw", "장치 부품"], ["hl", "지금 볼 것"]];

  // ── 원판 윗면을 그리는 도우미. 각도는 화면에서 반시계 방향으로 잰다(0° = 오른쪽)
  function f(p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }
  function pt(cx, cy, r, deg) { var a = (deg * Math.PI) / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
  function ring(cx, cy, r, cls) { return '<path d="M' + (cx - r) + "," + cy + " A" + r + "," + r + " 0 1 0 " + (cx + r) + "," + cy + " A" + r + "," + r + " 0 1 0 " + (cx - r) + "," + cy + '" class="' + cls + '"/>'; }
  function wedge(cx, cy, r0, r1, a0, a1, cls) {
    var lg = a1 - a0 > 180 ? 1 : 0;
    return '<path d="M' + f(pt(cx, cy, r1, a0)) + " A" + r1 + "," + r1 + " 0 " + lg + " 0 " + f(pt(cx, cy, r1, a1)) + " L" + f(pt(cx, cy, r0, a1)) + " A" + r0 + "," + r0 + " 0 " + lg + " 1 " + f(pt(cx, cy, r0, a0)) + ' Z" class="' + cls + '"/>';
  }
  function arcArrow(cx, cy, r, a0, a1, cls, ah) { return '<path d="M' + f(pt(cx, cy, r, a0)) + " A" + r + "," + r + " 0 0 0 " + f(pt(cx, cy, r, a1)) + '" class="' + cls + '" marker-end="url(#ah-' + ah + ')"/>'; }

  // ① 부품 (p.21, p.24)
  function parts() {
    var o = title("HDD 의 부품 (p.21, p.24)"), cx = 170, cy = 200;
    o += L.circle(cx, cy, 130, "fg-disk") + L.circle(cx, cy, 12, "fg-hw");
    o += t(cx, cy + 32, "spindle", "fg-t fg-t-sm fg-t-b", "middle") + t(cx, cy + 48, "(회전축)", "fg-t fg-t-sm", "middle");
    o += t(cx - 20, cy + 92, "platter (원판)", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[392, 330], [221, 146]], "fg-line fg-line-os") + L.rect(212, 136, 14, 14, "fg-os", 2);
    o += t(232, 130, "head", "fg-t fg-t-sm fg-t-b") + t(330, 236, "arm", "fg-t fg-t-sm fg-t-b");
    o += L.circle(392, 330, 16, "fg-hw") + t(392, 366, "actuator", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.rect(20, 384, 270, 44, "fg-hw", 4) + t(155, 402, "electronics", "fg-t fg-t-sm fg-t-b", "middle") + t(155, 420, "processor 와 memory 가 들어 있다", "fg-t fg-t-sm", "middle");
    o += L.rect(304, 384, 136, 44, "fg-reg", 4) + t(372, 411, "SCSI connector", "fg-t fg-t-sm fg-t-b", "middle");
    o += lines(456, ["• platter 가 일정한 속도(RPM)로 돈다", "• arm 이 안팎으로 움직여 head 를 원하는 track 위에 놓는다"]);
    return o;
  }

  // ② surface · track · sector · gap (p.22)
  function geo() {
    var o = title("surface · track · sector (p.22)"), cx = 190, cy = 200, r0 = 100, r1 = 122;
    o += L.circle(cx, cy, 158, "fg-reg");
    [44, 72, 150].forEach(function (r) { o += ring(cx, cy, r, "fg-line fg-line-faint"); });
    for (var k = 0; k < 12; k++) o += wedge(cx, cy, r0, r1, k * 30 + 3, k * 30 + 27, k === 0 ? "fg-disk fg-hlfill" : "fg-disk");
    o += L.circle(cx, cy, 10, "fg-hw") + t(cx, cy + 28, "spindle", "fg-t fg-t-sm", "middle");
    var a = pt(cx, cy, 111, 15), b = pt(cx, cy, r1, 30), c = pt(cx, cy, r1, 45), d = pt(cx, cy, 155, 64);
    o += L.poly([a, [370, 150]], "fg-line fg-line-faint") + t(374, 154, "sector", "fg-t fg-t-sm fg-t-b");
    o += L.poly([b, [370, 104]], "fg-line fg-line-faint") + t(374, 108, "gap", "fg-t fg-t-sm fg-t-b");
    o += L.poly([c, [370, 70]], "fg-line fg-line-faint") + t(374, 74, "track k", "fg-t fg-t-sm fg-t-b");
    o += L.poly([[cx + 112, cy + 112], [370, 340]], "fg-line fg-line-faint") + t(374, 344, "surface", "fg-t fg-t-sm fg-t-b");
    o += lines(392, [
      "• platter 하나에 surface 가 두 개 있다 (윗면 · 아랫면)",
      "• surface 는 동심원 모양의 track 으로 나뉜다",
      "• track 은 sector 로 나뉘고, sector 사이에는 gap 이 있다",
      "• 칠한 칸 하나가 sector 다. 읽고 쓰는 가장 작은 단위다"
    ]);
    return o;
  }

  // ③ cylinder (p.23)
  function cyl() {
    var o = title("여러 platter 와 cylinder (p.23)"), PY = [110, 200, 290];
    o += L.rect(250, 92, 12, 230, "fg-hl", 2) + L.rect(98, 92, 12, 230, "fg-hl", 2);
    o += L.rect(176, 76, 8, 262, "fg-hw", 1) + t(180, 356, "spindle", "fg-t fg-t-sm", "middle");
    PY.forEach(function (y, i) {
      o += L.rect(90, y, 180, 18, "fg-disk", 3) + t(140, y + 13, "platter " + i, "fg-t fg-t-sm fg-t-b", "middle");
      o += t(20, y - 4, "surface " + 2 * i, "fg-t fg-t-sm") + t(20, y + 32, "surface " + (2 * i + 1), "fg-t fg-t-sm");
      [y - 10, y + 28].forEach(function (ay) { o += L.poly([[400, ay], [262, ay]], "fg-line fg-line-os") + L.rect(250, ay - 4, 12, 8, "fg-os", 1); });
    });
    o += L.rect(400, 86, 18, 252, "fg-hw", 3) + t(409, 356, "arm", "fg-t fg-t-sm fg-t-b", "middle");
    o += t(256, 70, "cylinder k", "fg-t fg-t-sm fg-t-b", "middle") + L.poly([[256, 74], [256, 90]], "fg-line fg-line-faint");
    o += lines(392, [
      "• platter 여러 장이 spindle 하나에 꽂혀 함께 돈다",
      "• 모든 surface 에서 같은 자리의 track k 를 모으면 cylinder k 다",
      "• head 들은 한 몸으로 움직인다 (move in unison)",
      "  → seek 한 번이면 cylinder 하나가 통째로 head 아래에 온다"
    ]);
    return o;
  }

  // ④~⑦ 읽기 과정 (p.25~26)
  var CX = 190, CY = 196, RB = 62, RR = 124;
  var PH = [["transfer", "fg-va", 30, 86], ["seek", "fg-hw", 86, 210], ["rotational latency", "fg-disk", 210, 374], ["transfer", "fg-exc", 374, 430]];
  function timeline(upto) {
    var o = t(436, 386, "시간 →", "fg-t fg-t-sm fg-t-dim", "end");
    PH.forEach(function (p, i) {
      o += L.rect(p[2], 394, p[3] - p[2] - 2, 26, i < upto ? p[1] + (i === upto - 1 ? " fg-hlfill" : "") : "fg-free", 2);
      o += t((p[2] + p[3] - 2) / 2, 411, p[0], "fg-t fg-t-sm" + (i < upto ? " fg-t-b" : " fg-t-dim"), "middle");
    });
    return o;
  }
  function surface(blueA, redA, headR) {
    var o = L.circle(CX, CY, 158, "fg-reg");
    o += ring(CX, CY, RB, "fg-line fg-line-faint") + ring(CX, CY, RR, "fg-line fg-line-faint");
    o += L.circle(CX, CY, 10, "fg-hw");
    if (blueA !== null) o += wedge(CX, CY, RB - 10, RB + 10, blueA, blueA + 26, "fg-va");
    o += wedge(CX, CY, RR - 10, RR + 10, redA, redA + 26, "fg-exc");
    o += L.poly([[CX + headR + 6, CY], [410, CY]], "fg-line fg-line-os") + L.rect(CX + headR - 6, CY - 6, 12, 12, "fg-os", 2);
    o += L.rect(410, CY - 16, 34, 32, "fg-hw", 4) + t(380, CY - 8, "arm", "fg-t fg-t-sm fg-t-b", "middle");
    o += arcArrow(CX, CY, 146, 200, 236, "fg-line fg-line-disk", "disk") + t(20, 372, "↺ 반시계 방향으로 돈다", "fg-t fg-t-sm fg-t-dim");
    return o;
  }
  function seekArrow() { return L.poly([[CX + RB + 8, CY + 22], [CX + RR - 8, CY + 22]], "fg-line fg-line-os", "os") + t(CX + (RB + RR) / 2, CY + 40, "seek", "fg-t fg-t-sm fg-t-b fg-t-os", "middle"); }
  function rotArrow() { return arcArrow(CX, CY, RR + 20, 286, 340, "fg-line fg-line-exc", "exc") + t(300, 366, "rotational latency", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle"); }
  var AC = [
    null,
    { b: 4, r: 196, h: RB, x: "", t1: "1. BLUE sector 를 막 읽었다 (data transfer)", t2: "다음 요청은 바깥 track 의 RED sector 다" },
    { b: 64, r: 256, h: RR, x: "seek", t1: "2. arm 이 RED 가 있는 track 으로 움직인다 (seek)", t2: "그동안에도 platter 는 계속 돈다" },
    { b: 142, r: 334, h: RR, x: "rot", t1: "3. RED 의 첫 bit 가 head 아래로 올 때까지 기다린다", t2: "(rotational latency)" },
    { b: 172, r: 364, h: RR, x: "", t1: "4. RED sector 가 head 아래를 지나며 읽힌다", t2: "(data transfer). 1~4 를 합친 것이 접근 시간이다" }
  ];
  function access(k) {
    var s = AC[k], o = title("sector 하나를 읽는 과정 (p.25~26)") + surface(s.b, s.r, s.h);
    if (s.x === "seek") o += seekArrow();
    if (s.x === "rot") o += rotArrow();
    o += timeline(k);
    o += t(20, 452, s.t1, "fg-t fg-t-sm fg-t-b") + t(20, 474, s.t2, "fg-t fg-t-sm");
    return o;
  }
  function accessAll() {
    var o = title("접근 시간 = seek + rotation + transfer") + surface(null, 300, RR) + seekArrow() + rotArrow();
    o += t(CX + 30, CY + 87, "transfer", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    o += timeline(4).replace(/ fg-hlfill/g, "");
    o += t(20, 452, "• arm 을 track 으로 옮기고(seek), sector 를 기다리고(rotation)", "fg-t fg-t-sm") + t(20, 474, "  지나가는 동안 읽는다(transfer) (p.26~27)", "fg-t fg-t-sm");
    return o;
  }

  // ⑧ 식 (p.27)
  function formula() {
    var o = title("접근 시간의 세 부분 (p.27)");
    o += L.rect(16, 46, 428, 40, "fg-reg", 4) + t(230, 72, "T_access = T_seek + T_rotation + T_transfer", "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    var B = [
      ["seek time", "head 를 목표 sector 의 cylinder 위로 옮기는 시간", "평균 3~9 ms 가 보통이다"],
      ["rotational latency", "목표 sector 의 첫 bit 가 head 아래로 올 때까지", "평균 = 반 바퀴 = 1/2 × 60/RPM 초"],
      ["transfer time", "목표 sector 의 bit 를 읽는 시간", "= 한 바퀴 시간 ÷ track 당 sector 수"]
    ];
    B.forEach(function (b, i) {
      var y = 100 + i * 84;
      o += L.rect(16, y, 428, 74, ["fg-hw", "fg-disk", "fg-exc"][i], 4) + t(28, y + 22, b[0], "fg-t fg-t-sm fg-t-b") + t(28, y + 44, b[1], "fg-t fg-t-sm") + t(28, y + 64, b[2], "fg-t fg-t-sm fg-t-b");
    });
    o += lines(376, [
      "• 한 바퀴 시간 = 60 / RPM 초. 평균 회전 대기는 그 절반이다",
      "• 평균 seek 는 보통 제조사가 준다. 계산하지 않는다",
      "• p.27 의 \"Typical Tavg rotation = 7200 RPMs\" 는 단위가 안 맞는다.",
      "  7,200 RPM 은 회전 속도이고, 이때 평균 회전 대기가 약 4.17 ms 다"
    ]);
    return o;
  }

  // ⑨ p.28 계산
  var RPM = 7200, SEEK = 9, SPT = 400;
  var REV = 60000 / RPM, ROT = REV / 2, XFER = REV / SPT, TOT = SEEK + ROT + XFER;
  function p28() {
    var o = title("p.28 의 계산: 7,200 RPM · seek 9 ms · 400 sectors/track");
    o += L.lines(20, 64, [
      "한 바퀴      = 60 / 7,200 s = 8.33 ms",
      "T_rotation  = 1/2 × 8.33   = 4.17 ms  (슬라이드 4)",
      "T_transfer  = 8.33 / 400   = 0.0208 ms (슬라이드 0.02)",
      "T_access    = 9 + 4.17 + 0.02 ≈ 13.19 ms"
    ], "fg-t fg-t-sm fg-t-mono", "start", 24);
    var x0 = 20, wd = 420, y = 176, sx = wd / TOT, ws = SEEK * sx, wr = ROT * sx;
    o += L.rect(x0, y, ws - 2, 30, "fg-hw", 2) + t(x0 + ws / 2, y + 20, "seek 9", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.rect(x0 + ws, y, wr - 4, 30, "fg-disk", 2) + t(x0 + ws + wr / 2 - 2, y + 20, "rotation 4.17", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.rect(x0 + wd - 2, y, 2, 30, "fg-exc", 0) + t(x0 + wd, y + 48, "transfer 0.02 (거의 0)", "fg-t fg-t-sm fg-t-b fg-t-exc", "end");
    o += lines(270, [
      "• 슬라이드는 4 와 0.02 로 반올림해 9 + 4 + 0.02 = 13.02 ms 다.",
      "  정확히 계산하면 13.19 ms 다. 시험에서는 반올림 방식을 따른다",
      "• 접근 시간은 seek 와 rotational latency 가 거의 전부다 (p.28)",
      "• sector 의 첫 bit 가 비싸고, 나머지 bit 는 거의 공짜다 (p.28)",
      "  → 한 번 자리를 잡았으면 이어진 sector 를 많이 읽는 것이 이득이다"
    ]);
    return o;
  }

  // ⑩ SRAM · DRAM 과 비교 (p.28)
  function ratio() {
    var o = title("disk 는 메모리보다 얼마나 느린가 (p.28)");
    o += lines(64, ["슬라이드: SRAM 은 doubleword 에 4 ns, DRAM 은 60 ns.", "disk 는 SRAM 의 약 40,000배, DRAM 의 약 2,500배 느리다."], "fg-t fg-t-sm fg-t-b");
    o += L.rect(16, 104, 428, 150, "fg-reg", 4) + t(28, 126, "위키의 해석: 512 B 블록 하나를 읽는 시간으로 비교한 값이다", "fg-t fg-t-sm fg-t-b");
    o += L.lines(28, 154, [
      "512 B = 8 B × 64 개",
      "SRAM : 64 × 4 ns  = 256 ns",
      "DRAM : 64 × 60 ns = 3,840 ns",
      "disk : 약 10 ms   = 10,000,000 ns",
      "→ 10,000,000 / 256 ≈ 39,000 · 10,000,000 / 3,840 ≈ 2,600"
    ], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += lines(290, [
      "• 이렇게 보면 40,000 · 2,500 이 대략 맞는다",
      "• 13.02 ms ÷ 4 ns 처럼 계산하면 300만 배가 넘어 맞지 않는다.",
      "  비율의 근거는 슬라이드에 없으므로, 외울 것은 \"수천~수만 배\" 다",
      "• 그래서 OS 는 disk 접근 횟수를 줄이고(cache), 한 번에",
      "  이어진 데이터를 많이 읽으려 한다"
    ]);
    return o;
  }

  // ⑪ logical block (p.29~30)
  function lblock() {
    var o = title("logical block 과 sector 의 대응 (p.29~30)");
    o += L.rect(180, 44, 100, 30, "fg-os", 4) + t(230, 64, "OS", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[230, 74], [230, 98]], "fg-line", "ink") + t(240, 90, "I/O request (block 번호)", "fg-t fg-t-sm");
    o += t(30, 94, "logical block (4 KB 씩)", "fg-t fg-t-sm fg-t-b");
    for (var i = 0; i < 8; i++) o += L.rect(30 + i * 36, 104, 34, 26, "fg-va", 2) + t(47 + i * 36, 122, String(i), "fg-t fg-t-sm fg-t-b", "middle");
    o += t(336, 122, "…", "fg-t fg-t-sm", "middle") + L.rect(358, 104, 34, 26, "fg-va", 2) + t(375, 122, "n", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[230, 132], [230, 158]], "fg-line", "ink") + t(240, 150, "disk request", "fg-t fg-t-sm");
    o += L.rect(110, 162, 240, 46, "fg-hw", 4) + t(230, 181, "disk controller (HW · firmware)", "fg-t fg-t-sm fg-t-b", "middle") + t(230, 199, "block → (surface, track, sector)", "fg-t fg-t-sm", "middle");
    o += L.poly([[230, 208], [230, 236]], "fg-line", "ink") + t(30, 232, "한 track 의 sector", "fg-t fg-t-sm fg-t-b");
    var S = ["0", "1", "2", "✕", "4", "5", "6", "7", "3"];
    S.forEach(function (s, j) {
      var cls = s === "✕" ? "fg-exc" : j === 8 ? "fg-disk fg-hlfill" : "fg-disk";
      o += L.rect(30 + j * 44, 240, 40, 28, cls, 2) + t(50 + j * 44, 259, s, "fg-t fg-t-sm fg-t-b", "middle");
    });
    o += L.poly([[182, 268], [182, 284], [402, 284], [402, 272]], "fg-line fg-line-exc", "exc") + t(292, 302, "bad sector 에 갈 block 3 을 성한 sector 로 옮긴다", "fg-t fg-t-sm fg-t-exc", "middle");
    o += lines(338, [
      "• OS 는 sector 구조를 모른다. block 번호 0, 1, 2, … 만 쓴다 (p.29)",
      "• disk controller 가 block 을 (surface, track, sector) 로 바꾼다",
      "• 이웃한 block 은 이웃한 sector 에 둔다 → 순차 읽기가 빠르다",
      "• bad sector 의 block 은 성한 sector 로 옮긴다(remap).",
      "  그 block 은 이웃과 떨어져 느려질 수 있다 (p.30)"
    ]);
    return o;
  }

  var scenes = [
    { id: "1", label: "①", short: "부품", caption: "① HDD 는 도는 platter, 그 위를 움직이는 arm 과 head, arm 을 움직이는 actuator, 그리고 processor 와 memory 가 든 electronics 로 이루어진다 (p.21, p.24).", svg: L.svg(W, H, parts() + calc("platter 는 돌고, arm 은 안팎으로")) },
    { id: "2", label: "②", short: "track", caption: "② surface 는 동심원 track 으로, track 은 gap 으로 나뉜 sector 로 이루어진다 (p.22).", svg: L.svg(W, H, geo() + calc("surface → track → sector")) },
    { id: "3", label: "③", short: "cylinder", caption: "③ 모든 surface 에서 같은 자리의 track 을 모은 것이 cylinder 다. head 들은 함께 움직인다 (p.23).", svg: L.svg(W, H, cyl() + calc("같은 자리의 track = cylinder")) }
  ];
  var ACAP = [null,
    "④ BLUE sector 를 막 읽었다. 다음은 바깥 track 의 RED sector 다 (p.26).",
    "⑤ arm 이 RED 의 track 으로 움직인다(seek). 그동안에도 platter 는 반시계 방향으로 돈다 (p.25~26).",
    "⑥ RED 의 첫 bit 가 head 아래로 올 때까지 기다린다(rotational latency) (p.26).",
    "⑦ RED sector 가 head 아래를 지나며 읽힌다(transfer). seek + rotational latency + transfer 가 접근 시간이다 (p.26~27)."];
  var ACALC = [null, "BLUE 읽기 끝", "seek", "rotational latency", "transfer"];
  for (var k = 1; k <= 4; k++) scenes.push({ id: String(k + 3), label: "④⑤⑥⑦"[k - 1], short: ["BLUE", "seek", "회전", "RED"][k - 1], caption: ACAP[k], svg: L.svg(W, H, access(k) + calc(ACALC[k])) });
  scenes.push(
    { id: "8", label: "⑧", short: "식", caption: "⑧ 접근 시간 = seek + rotational latency + transfer. 평균 회전 대기는 반 바퀴, transfer 는 한 바퀴 시간을 track 당 sector 수로 나눈 값이다 (p.27).", svg: L.svg(W, H, formula() + calc("반 바퀴 · 한 바퀴 ÷ sector 수")) },
    { id: "9", label: "⑨", short: "p.28", caption: "⑨ 7,200 RPM · seek 9 ms · 400 sectors/track: 회전 대기 4.17 ms, transfer 0.02 ms, 합 약 13.2 ms. seek 와 회전 대기가 거의 전부다 (p.28).", svg: L.svg(W, H, p28() + calc("9 + 4.17 + 0.02 ≈ 13.19 ms")) },
    { id: "10", label: "⑩", short: "비교", caption: "⑩ disk 는 SRAM 보다 약 40,000배, DRAM 보다 약 2,500배 느리다. 512 B 블록 하나를 읽는 시간으로 비교한 값으로 보인다 (p.28, 위키의 해석).", svg: L.svg(W, H, ratio() + calc("disk 는 메모리보다 수천~수만 배 느리다")) },
    { id: "11", label: "⑪", short: "block", caption: "⑪ OS 는 logical block 번호만 쓰고, disk controller 가 그 번호를 (surface, track, sector) 로 바꾼다. bad sector 의 block 은 다른 sector 로 옮긴다 (p.29~30).", svg: L.svg(W, H, lblock() + calc("block 번호 → (surface, track, sector)")) }
  );
  F["hdd-main"] = { title: "HDD 는 어떻게 읽나?", legend: LEGEND, steps: true, scenes: scenes };
  F["hdd-core"] = {
    title: "접근 시간의 세 부분",
    legend: [["hw", "seek"], ["disk", "rotational latency"], ["exc", "transfer (RED sector)"], ["os", "head · arm"]],
    scenes: [{ id: "0", caption: "sector 하나를 읽으려면 arm 을 track 으로 옮기고(seek), sector 가 올 때까지 기다리고(rotational latency), 지나가는 동안 읽는다(transfer) (p.26~27).", svg: L.svg(W, H, accessAll() + calc("seek + rotation + transfer")) }]
  };

  // ── 예측: 접근 시간 계산
  var CH_RPM = 15000, CH_SEEK = 4, CH_X = 0.03, CH_ROT = 60000 / CH_RPM / 2;
  function panel(ttl, arr, ask) { return title(ttl) + L.lines(20, 74, arr, "fg-t", "start", 28) + calc(ask); }
  var GIVEN = ["회전 속도 7,200 RPM", "평균 seek 9 ms", "track 당 sector 400 개"];
  var X = [
    { id: "1", q: panel("한 바퀴 시간", GIVEN.concat(["", "한 바퀴 도는 데 몇 ms 걸리나?", "(소수 둘째 자리까지)"]), "한 바퀴 (ms) = ?"), qc: "7,200 RPM 이면 한 바퀴는 몇 ms 일까?",
      a: panel("한 바퀴 시간", ["1분에 7,200 바퀴", "→ 한 바퀴 = 60 / 7,200 s", "= 0.00833 s = 8.33 ms"], "8.33 ms"), ac: "60 / 7,200 s = 8.33 ms 다." },
    { id: "2", q: panel("평균 rotational latency", ["한 바퀴 = 8.33 ms", "", "평균 회전 대기는 몇 ms 인가?"], "평균 회전 대기 (ms) = ?"), qc: "평균 rotational latency 는 몇 ms 일까?",
      a: panel("평균 rotational latency", ["평균은 반 바퀴를 기다린다", "8.33 / 2 = 4.17 ms", "", "슬라이드는 4 ms 로 반올림했다"], "4.17 ms"), ac: "반 바퀴이므로 8.33 / 2 = 4.17 ms 다. 슬라이드는 4 ms 로 적었다." },
    { id: "3", q: panel("transfer time", ["한 바퀴 = 8.33 ms", "track 당 sector 400 개", "", "sector 하나를 읽는 데 몇 ms 걸리나?"], "transfer (ms) = ?"), qc: "sector 하나의 transfer time 은 몇 ms 일까?",
      a: panel("transfer time", ["한 바퀴에 sector 400 개가 지나간다", "8.33 / 400 = 0.0208 ms", "", "슬라이드는 0.02 ms 로 적었다"], "0.0208 ms"), ac: "8.33 / 400 = 0.0208 ms 다. 거의 0 이다." },
    { id: "4", q: panel("접근 시간", ["평균 seek 9 ms", "평균 회전 대기 4.17 ms", "transfer 0.0208 ms", "", "sector 하나의 접근 시간은 몇 ms 인가?"], "T_access (ms) = ?"), qc: "sector 하나를 읽는 접근 시간은 몇 ms 일까?",
      a: panel("접근 시간", ["9 + 4.17 + 0.0208 ≈ 13.19 ms", "", "슬라이드처럼 4 와 0.02 를 쓰면", "9 + 4 + 0.02 = 13.02 ms"], "13.19 ms"), ac: "9 + 4.17 + 0.02 ≈ 13.19 ms 다. 슬라이드의 반올림을 따르면 13.02 ms 다." },
    { id: "5", q: panel("더 빠른 disk (OSTEP)", ["Cheetah 15K.5", "회전 속도 15,000 RPM", "", "평균 회전 대기는 몇 ms 인가?"], "평균 회전 대기 (ms) = ?"), qc: "15,000 RPM 이면 평균 회전 대기는 몇 ms 일까?",
      a: panel("더 빠른 disk (OSTEP)", ["한 바퀴 = 60 / 15,000 s = 4 ms", "평균은 반 바퀴 = 2 ms"], "2 ms"), ac: "한 바퀴 4 ms 의 절반인 2 ms 다." },
    { id: "6", q: panel("무작위 4 KB 읽기 (OSTEP)", ["Cheetah 15K.5", "평균 seek 4 ms", "평균 회전 대기 2 ms", "4 KB 전송 0.03 ms", "", "4 KB 를 무작위로 한 번 읽으면 몇 ms?"], "T_I/O (ms) = ?"), qc: "무작위 4 KB 읽기 한 번은 몇 ms 일까?",
      a: panel("무작위 4 KB 읽기 (OSTEP)", ["4 + 2 + 0.03 = 6.03 ms ≈ 6 ms", "", "4 KB / 6 ms ≈ 0.66 MB/s", "최대 전송률 125 MB/s 와 비교하면 아주 느리다"], "≈ 6 ms"), ac: "4 + 2 + 0.03 ≈ 6 ms 다. 무작위 읽기는 seek 와 회전 대기 때문에 0.66 MB/s 밖에 안 나온다." }
  ];
  var x = { title: "접근 시간을 계산한다", legend: LEGEND.slice(0, 1), scenes: [] };
  X.forEach(function (s) { x.scenes.push({ id: "q" + s.id, caption: s.qc, svg: L.svg(W, H, s.q) }); x.scenes.push({ id: "a" + s.id, caption: s.ac, svg: L.svg(W, H, s.a) }); });
  F["hdd-x"] = x;
  P["hdd-x"] = {
    fig: "hdd-x",
    placeholder: "숫자 (ms)",
    formatHint: "ms 단위 숫자만 적는다. 소수 둘째 자리 정도면 된다.",
    steps: [
      { id: "1", answer: REV, tol: 0.01, text: "7,200 RPM 의 한 바퀴 시간(ms)은?", ok: "맞다. 60 / 7,200 s = 8.33 ms 다.", no: "아니다. 정답은 8.33 ms 다. 60 초를 7,200 으로 나눈다.", hints: [[4.17, "그것은 반 바퀴다. 한 바퀴를 묻는다."]] },
      { id: "2", answer: ROT, tol: 0.01, text: "평균 rotational latency(ms)는?", ok: "맞다. 반 바퀴 = 4.17 ms 다.", no: "아니다. 정답은 4.17 ms 다. 평균은 반 바퀴를 기다린다.", hints: [[4, "슬라이드의 반올림 값이다. 여기서는 4.17 을 쓴다."], [8.33, "한 바퀴 시간이다. 평균은 반 바퀴다."]] },
      { id: "3", answer: XFER, tol: 0.05, text: "track 당 sector 가 400 개일 때 transfer time(ms)은?", ok: "맞다. 8.33 / 400 ≈ 0.0208 ms 다.", no: "아니다. 정답은 약 0.0208 ms 다. 한 바퀴 시간을 400 으로 나눈다.", hints: [[0.0104, "반 바퀴를 나눴다. transfer 는 한 바퀴 시간 ÷ sector 수다."]] },
      { id: "4", answer: TOT, tol: 0.005, alt: [13.02], text: "평균 seek 9 ms 이면 접근 시간(ms)은?", ok: "맞다. 9 + 4.17 + 0.02 ≈ 13.19 ms 다. 슬라이드의 반올림을 따르면 13.02 ms 다.", no: "아니다. 정답은 약 13.19 ms 다(슬라이드 식은 13.02 ms).", hints: [[9, "seek 만 넣었다. 회전 대기와 transfer 를 더한다."], [17.35, "회전 대기에 한 바퀴를 넣었다. 평균은 반 바퀴다."]] },
      { id: "5", answer: CH_ROT, text: "15,000 RPM 의 평균 회전 대기(ms)는?", ok: "맞다. 한 바퀴 4 ms 의 절반, 2 ms 다.", no: "아니다. 정답은 2 ms 다.", hints: [[4, "한 바퀴 시간이다. 평균은 반 바퀴다."]] },
      { id: "6", answer: CH_SEEK + CH_ROT + CH_X, tol: 0.01, text: "seek 4 ms, 회전 대기 2 ms, 전송 0.03 ms 이면 무작위 4 KB 읽기(ms)는?", ok: "맞다. 약 6 ms 다. 4 KB 를 6 ms 에 읽으니 0.66 MB/s 밖에 안 된다.", no: "아니다. 정답은 약 6 ms(6.03 ms) 다. 세 값을 더한다." }
    ],
    summary: "한 바퀴 = 60 / RPM, 평균 회전 대기 = 반 바퀴, transfer = 한 바퀴 ÷ track 당 sector 수. 접근 시간은 seek 와 회전 대기가 거의 전부라서, 무작위 읽기는 순차 읽기보다 훨씬 느리다."
  };
})(typeof window !== "undefined" ? window : globalThis);
