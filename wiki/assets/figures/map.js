/* 전체 지도의 관통 그림 세 장. 본문 폭을 쓰는 넓은 그림이다(figure 지시어의 wide=1).
 * mem  메모리 접근 한 번이 거치는 길. 갈래의 순서는 OSTEP 그림 21.2 를 따른다(17-2 에 옮겨 두었다)
 *      TLB hit → 권한 검사. miss → page table walk → valid → 권한 → present. present 0 이면 page fault
 *      page fault 뒤 재실행은 TLB miss 를 한 번 더 겪고 hit 한다(OSTEP 21.3)
 * file file 읽기 한 번이 거치는 길. 프로그램 · OS · 장치 세 줄로 나눈다
 *      offset → logical block → disk block 은 20-3 · 20-5, page cache 는 20-7 로 연결한다
 * lfs  23강 CR → imap → 최신 inode → data 와 GC · crash recovery 를 연결한다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {});
  var W = 800;
  var B = "fg-t fg-t-b", S = "fg-t fg-t-sm", SB = "fg-t fg-t-sm fg-t-b", SM = "fg-t fg-t-sm fg-t-mono", SD = "fg-t fg-t-sm fg-t-dim";

  // 상자 하나와 그 안의 글자 줄. rows: [[글자, 클래스], …], 세로 가운데 정렬
  function box(x, y, w, h, cls, rows, anchor) {
    var o = L.rect(x, y, w, h, cls, 6), gap = 18, top = y + h / 2 - ((rows.length - 1) * gap) / 2 + 5;
    rows.forEach(function (r, i) {
      o += L.text(anchor === "start" ? x + 12 : x + w / 2, top + i * gap, r[0], r[1] || S, anchor || "middle");
    });
    return o;
  }
  function arrow(pts) { return L.poly(pts, "fg-line", "ink"); }
  function label(x, y, s, anchor) { return L.text(x, y, s, SB, anchor || "start"); }
  function legend(x, items) {
    var o = "";
    items.forEach(function (it) { o += L.rect(x, 17, 14, 14, it[0], 2) + L.text(x + 20, 29, it[1], S, "start"); x += it[2]; });
    return o;
  }

  // ── 관통 그림 1: 메모리 접근
  var MEM_H = 690;
  function mem() {
    var o = L.text(16, 28, "메모리 접근 한 번이 거치는 길", B, "start");
    o += legend(410, [["fg-hw", "하드웨어(MMU)", 120], ["fg-os", "OS 코드", 90], ["fg-exc", "exception", 90], ["fg-disk", "disk I/O", 0]]);
    o += box(300, 46, 200, 32, "fg-reg", [["CPU 가 VA 를 낸다", B]]);
    o += arrow([[400, 78], [400, 100]]);
    o += box(290, 102, 220, 34, "fg-hw", [["① TLB 조회 (15-6)", B]]);
    o += arrow([[290, 119], [148, 119], [148, 174]]) + label(219, 111, "hit", "middle");
    o += arrow([[510, 119], [557, 119], [557, 174]]) + label(565, 111, "miss");

    // 왼쪽: TLB hit
    o += box(16, 176, 264, 36, "fg-hw", [["② 권한 검사 (protection bit)", B]]);
    o += arrow([[82, 212], [82, 256]]) + label(90, 238, "통과");
    o += arrow([[218, 212], [218, 256]]) + label(226, 238, "위반");
    o += box(16, 258, 132, 54, "fg-hw", [["③ PFN + offset", SB], ["메모리 접근 (15-6)", S]]);
    o += box(156, 258, 124, 54, "fg-exc", [["protection fault", SB], ["보통 종료", S]]);

    // 오른쪽: TLB miss
    o += box(330, 176, 454, 72, "fg-hw", [
      ["④ page table walk: PTE 를 메모리에서 읽는다 (15-7)", B],
      ["다단계 page table 이면 단계마다 한 번씩 읽는다 (16-4)", S],
      ["SW-managed TLB 면 trap 이 나고 OS 의 handler 가 한다 (15-7)", S]]);
    o += arrow([[557, 248], [557, 270]]);
    o += box(417, 272, 280, 34, "fg-hw", [["⑤ PTE 검사 (15-7 · 17-2)", B]]);
    o += L.poly([[557, 306], [557, 322]], "fg-line") + L.poly([[383, 322], [731, 322]], "fg-line");
    var CX = [383, 499, 615, 731], BR = [
      ["fg-exc", [["valid = 0", SB], ["segmentation", S], ["fault", S], ["보통 종료", SD]]],
      ["fg-exc", [["권한 위반", SB], ["protection", S], ["fault", S], ["보통 종료", SD]]],
      ["fg-hw", [["present = 1", SB], ["TLB 갱신", S], ["같은 명령 재실행", S], ["→ ① 에서 hit", SD]]],
      ["fg-exc", [["present = 0", SB], ["page fault", S], ["(exception)", S], ["→ ⑥", SD]]]
    ];
    CX.forEach(function (cx, i) { o += arrow([[cx, 322], [cx, 346]]) + box(cx - 53, 348, 106, 84, BR[i][0], BR[i][1]); });

    // ⑥ page fault 처리 (OS)
    o += arrow([[731, 432], [731, 452]]);
    o += box(330, 454, 454, 30, "fg-os", [["⑥ page fault handler (OS, 17-2)", B]]);
    o += arrow([[557, 484], [557, 496]]);
    o += box(330, 498, 454, 30, "fg-os", [["빈 frame 을 찾는다. 없으면 교체 정책으로 victim 을 고른다 (17-4 ~ 17-7)", S]]);
    o += arrow([[557, 528], [557, 540]]);
    o += box(330, 542, 454, 30, "fg-os", [["victim 이 dirty 면 disk 에 먼저 써 둔다 (17-8)", S]]);
    o += arrow([[557, 572], [557, 584]]);
    o += box(330, 586, 454, 48, "fg-disk", [
      ["disk 에서 page 를 읽는다: 명령 → DMA → 완료 interrupt (18-2 · 18-3)", S],
      ["그동안 이 프로세스는 blocked, CPU 는 다른 프로세스를 돌린다 (17-2)", S]]);
    o += arrow([[557, 634], [557, 646]]);
    o += box(330, 648, 454, 30, "fg-os", [["PTE 를 고친다 (present = 1, PFN) → 같은 명령 재실행 → ① 부터 다시", S]]);

    // 왼쪽 아래: 비용과 오해
    o += L.rect(16, 348, 294, 128, "fg-reg", 6);
    o += L.text(28, 372, "메모리 접근 횟수 (데이터 포함)", SB, "start");
    o += L.lines(28, 398, ["TLB hit: 1번", "TLB miss: n + 1번 (n 단계 page table, 16-4)", "  1단계(linear)면 2번 (PTE + 데이터)", "page fault: + disk 읽기 (수 ms, 17-3)"], S, "start", 20);
    o += L.rect(16, 496, 294, 116, "fg-tag", 6);
    o += L.text(28, 520, "TLB miss ≠ page fault", SB, "start");
    o += L.lines(28, 544, ["miss 는 TLB 에 그 변환이 없다는 뜻이다.", "PTE 가 present = 1 이면 disk 를 읽지 않는다.", "page fault 는 page 가 메모리에 없을 때만,", "④ 를 지난 뒤 ⑤ 에서 난다."], S, "start", 20);
    return o;
  }

  // ── 관통 그림 2: file 읽기
  var FILE_W = 940, FILE_H = 688, T = "fg-t", TD = "fg-t fg-t-dim";
  function row(i) { return 80 + 60 * i; }
  function mid(i) { return row(i) + 23; }
  function rows(lines) { return lines.map(function (s) { return [s, T]; }); }
  function P(i, s, t) { return box(16, row(i), 200, 46, "fg-cell", [[s, t || "fg-t fg-t-mono"]]); }
  function O(i, lines) { return box(246, row(i), 380, 46, "fg-os", rows(lines)); }
  function D(i, lines) { return box(656, row(i), 268, 46, "fg-disk", rows(lines)); }
  function down(cx, i) { return arrow([[cx, row(i) + 46], [cx, row(i + 1) - 2]]); }
  function file() {
    var o = L.text(16, 28, "file 읽기 한 번이 거치는 길", B, "start");
    [[8, 216, "프로그램 (user mode)"], [236, 400, "OS (kernel)"], [646, 286, "장치 (disk · DMA)"]].forEach(function (l) {
      o += L.rect(l[0], 42, l[1], FILE_H - 50, "fg-lane", 8) + L.text(l[0] + l[1] / 2, 64, l[2], B, "middle");
    });
    // open
    o += P(0, "open(\"/foo/bar.txt\")") + arrow([[216, mid(0)], [244, mid(0)]]);
    o += O(0, ["경로를 따라 inode 를 찾는다", "directory → inode (19-2 · 20-5)"]) + down(436, 0);
    o += O(1, ["inode 의 권한 검사 (19-3)", "실패하면 -1"]) + down(436, 1);
    o += O(2, ["가장 작은 빈 fd · offset = 0 (19-4)"]) + arrow([[246, mid(2)], [218, mid(2)]]);
    o += P(2, "fd 를 받는다", T) + down(116, 2);
    // read
    o += P(3, "read(fd, buf, n)") + arrow([[216, mid(3)], [244, mid(3)]]);
    o += O(3, ["offset → logical block (20-3)", "direct · indirect → disk block (20-3 · 20-5)"]) + down(436, 3);
    o += O(4, ["page cache 확인 (20-7)", "miss 일 때만 disk 에 요청"]) + down(436, 4);
    o += O(5, ["요청 큐 · 처리 순서 (18-6)"]) + arrow([[626, mid(5)], [654, mid(5)]]);
    o += L.lines(116, row(5) + 14, ["이 프로세스는 blocked", "CPU 는 다른 프로세스를", "돌린다 (18-2)"], TD, "middle", 20);
    o += L.lines(790, row(4) + 16, ["cache hit: 아래 disk 단계 생략", "바로 offset 갱신 (20-7)"], TD, "middle", 20);
    o += D(5, ["seek + rotation + transfer", "HDD 읽기 (18-5)"]) + down(790, 5);
    o += D(6, ["DMA: data → 메모리", "CPU 대신 복사 (18-3)"]) + down(790, 6);
    o += D(7, ["완료 interrupt (18-2)"]) + arrow([[656, mid(7)], [628, mid(7)]]);
    o += O(7, ["interrupt handler 가 프로세스를 깨운다", "완료 처리 (18-2)"]) + down(436, 7);
    o += O(8, ["offset += 실제로 읽은 바이트 수", "메모리의 open file table 갱신 (19-5 · 20-5)"]) + arrow([[246, mid(8)], [218, mid(8)]]);
    o += P(8, "반환값 = 읽은 바이트 수", T);
    o += L.lines(116, row(9) + 14, ["file 끝이면 n 보다 적고,", "끝에서 읽으면 0 (19-5)"], TD, "middle", 20);
    return o;
  }

  // 23강: 기존 file 읽기에서 inode 위치를 얻는 부분이 바뀐다.
  function lfs() {
    var o = L.text(16, 30, "23강 LFS · 움직이는 inode 를 찾는 길", B, "start");
    o += L.text(16, 58, "처음에는 CR 에서 출발한다. imap 을 cache 한 뒤에는 최신 inode 주소를 메모리에서 찾는다.", T);
    var cells = [
      [16, "fg-os", "CR", "최신 imap 조각 주소"],
      [252, "fg-pa", "imap", "inode 번호 → inode 주소"],
      [488, "fg-va", "inode", "blk[] → data 주소"],
      [724, "fg-disk", "data", "file · directory 내용"]
    ];
    cells.forEach(function (c, i) {
      o += box(c[0], 88, 200, 76, c[1], [[c[2], B], [c[3], T]]);
      if (i < 3) o += arrow([[c[0] + 200, 126], [c[0] + 234, 126]]);
    });
    o += L.text(16, 198, "쓰기는 메모리에 모아 segment 로 이어 쓴다. 옛 version 과 crash 는 별도 규칙으로 처리한다.", T);
    o += box(16, 224, 438, 100, "fg-os", [
      ["crash recovery (23-8)", B],
      ["양끝 timestamp 가 맞는 최신 CR 선택", T],
      ["checkpoint tail 에서 다음 segment 를 따라 복구", T]
    ]);
    o += box(486, 224, 438, 100, "fg-disk", [
      ["garbage collection (23-6 · 23-7)", B],
      ["SS 의 소유 정보 → 최신 inode 의 주소와 비교", T],
      ["live 를 남기고 옛 dead version 을 청소", T]
    ]);
    o += L.text(16, 360, "21강 큰 chunk 와 23강 큰 segment 는 한 번의 positioning 비용을 많은 전송량에 나누어 부담한다.", T);
    return o;
  }

  F["map"] = {
    title: "전체 지도의 관통 그림",
    legend: [["hw", "하드웨어(MMU)"], ["os", "OS 코드 · CR"], ["exc", "exception"], ["disk", "disk I/O · data"], ["pa", "imap"], ["va", "inode"]],
    scenes: [
      { id: "mem", caption: "메모리 접근 한 번은 TLB(속도)를 먼저 본다. miss 일 때만 page table(크기)을 걷고, present 가 0 일 때만 swapping(용량)으로 간다. ⑤ 의 네 갈래는 왼쪽부터 검사한다 (OSTEP 그림 21.2).", svg: L.svg(W, MEM_H, mem(), "메모리 접근 한 번이 거치는 길") },
      { id: "file", caption: "open 의 inode 탐색은 20-5, read 의 direct · indirect 경로는 20-3 · 20-5, page cache 는 20-7 로 이어진다. HDD · DMA · 완료 interrupt 를 쓰는 cache miss 의 data 읽기 흐름이며, uncached index 읽기와 atime 쓰기는 별도다.", svg: L.svg(FILE_W, FILE_H, file(), "file 읽기 한 번이 거치는 길") },
      { id: "lfs", caption: "LFS 는 CR → imap → 최신 inode → data 로 찾는다. segment 크기로 쓰기 비용을 줄이고, GC 로 옛 version 을 치우며, crash 뒤에는 유효한 CR 이후의 log 를 복구한다.", svg: L.svg(FILE_W, 390, lfs(), "LFS 의 읽기 경로와 남은 문제") }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
