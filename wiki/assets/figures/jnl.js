/* 22-4 · p.19–21: journal 의 배치와 WAL 원리. 주소·칸 너비는 실제 ext3 배치를 뜻하지 않는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "영속 저장소"], ["os", "변경 기록"], ["hl", "이번에 볼 곳"]];
  function title(t) { return L.text(22, 30, t, "fg-t fg-t-b"); }
  function box(x, y, w, h, a, cls) {
    return L.rect(x, y, w, h, cls || "fg-disk", 5) + L.lines(x + w / 2, y + 25, a, "fg-t", "middle", 23);
  }
  function down(y1, y2) { return L.poly([[230, y1], [230, y2]], "fg-line", "ink"); }
  function rows() {
    var o = title("ext2 에서 ext3 로 (p.21)");
    o += L.text(24, 76, "ext2", "fg-t fg-t-b");
    o += box(24, 90, 82, 54, ["Super"]);
    o += box(116, 90, 152, 54, ["Group 0"]);
    o += box(278, 90, 158, 54, ["Group 1 … N"]);
    o += L.text(24, 204, "ext3", "fg-t fg-t-b");
    o += box(24, 218, 82, 54, ["Super"]);
    o += box(116, 218, 110, 54, ["Journal"], "fg-os");
    o += box(236, 218, 200, 54, ["Group 0 … N"]);
    o += L.lines(24, 330, ["추가 구조는 journal 이다.", "group 구조는 대부분 유지한다.", "칸의 위치·폭은 개념도다."], "fg-t", "start", 30);
    return L.svg(W, H, o, "ext2 와 ext3 의 배치 비교");
  }
  function location() {
    var o = title("기록을 둘 수 있는 위치");
    o += L.text(24, 75, "같은 partition", "fg-t fg-t-b");
    o += box(24, 90, 150, 75, ["journal"], "fg-os");
    o += box(194, 90, 242, 75, ["groups", "home locations"]);
    o += L.text(24, 225, "다른 장치 또는 partition", "fg-t fg-t-b");
    o += box(24, 244, 192, 100, ["장치 A", "파일 시스템"]);
    o += box(244, 244, 192, 100, ["장치 B", "journal"], "fg-os");
    o += L.lines(24, 405, ["둘 다 영속 저장 공간을 쓴다.", "RAM 에만 두면 crash 뒤 사라진다."], "fg-t", "start", 30);
    return L.svg(W, H, o, "내부 journal 과 외부 journal");
  }
  function principle(crash) {
    var o = title(crash ? "crash 뒤 기록에서 다시 시작" : "덮어쓰기 전에 먼저 기록");
    o += box(50, 70, 360, 76, ["journal", "변경할 곳과 내용을 안전하게 저장"], "fg-os");
    o += down(154, 203);
    o += box(50, 214, 360, 76, ["home locations", crash ? "일부만 바뀐 상태에서 crash" : "기록이 안전해진 뒤 덮어쓴다"], crash ? "fg-hw" : "fg-disk");
    if (crash) {
      o += down(298, 346);
      o += box(50, 358, 360, 76, ["기록을 찾아 갱신을 다시 반영", "복구 자격은 commit 으로 판정"], "fg-hlfill");
    } else {
      o += L.lines(30, 364, ["ahead 의 기준: home location 쓰기", "쓰기를 요청한 것만으로는 부족하다.", "영속 완료를 보장해야 한다."], "fg-t", "start", 30);
    }
    return L.svg(W, H, o, "WAL 의 기록과 최종 위치");
  }
  F["jnl-main"] = { title: "journal 은 어디에, 언제 쓰나", legend: legend, steps: true, scenes: [
    { id: "1", label: "①", short: "구조 추가", caption: "ext3 는 ext2 의 group 구조에 journal 을 추가한다.", svg: rows() },
    { id: "2", label: "②", short: "저장 위치", caption: "journal 은 같은 partition 안이나 다른 partition·장치에 둘 수 있다.", svg: location() },
    { id: "3", label: "③", short: "먼저 기록", caption: "복구 기록이 안전해진 뒤 원래 위치를 덮어쓴다.", svg: principle(false) },
    { id: "4", label: "④", short: "복구 대상", caption: "crash 뒤 journal 에서 복구할 변경을 찾고 최종 위치에 다시 반영한다.", svg: principle(true) }
  ] };
  F["jnl-core"] = { title: "기록 → 원래 위치", legend: legend, scenes: [{ id: "0", caption: "WAL 은 기록의 영속 완료를 원래 위치의 덮어쓰기보다 앞세운다.", svg: principle(false) }] };
  var tasks = [
    { prompt: "ext3 의 빈칸에 들어갈 구조는?", lines: ["ext2: Super → Groups", "ext3: Super → ? → Groups"], answer: "journal", choices: ["journal", "directory", "inode table"], why: "ext3 도식에는 ext2 에 없던 journal 이 추가된다.", meta: { base: "ext2", target: "ext3" } },
    { prompt: "이 배치는 허용되는가?", lines: ["장치 A: 파일 시스템 partition", "장치 B: 영속적인 변경 기록", "두 장치 모두 복구 때 접근 가능"], answer: "예", choices: ["예", "아니오"], why: "OSTEP 은 다른 장치에 두는 journal 도 허용한다.", meta: { location: "external", durable: true } },
    { prompt: "지금 원래 위치를 덮어써도 될까?", lines: ["기록 쓰기를 요청했다.", "기록은 RAM 에만 있다.", "영속 저장은 아직 끝나지 않았다."], answer: "대기", choices: ["허용", "대기"], why: "복구 기록의 영속 완료 전에는 home location 덮어쓰기를 기다린다.", meta: { recordDurable: false } },
    { prompt: "우선 어디서 복구 대상을 찾을까?", lines: ["복구 기록은 안전하게 남았다.", "원래 위치 일부 갱신 뒤 crash.", "기록된 변경의 복구가 필요하다."], answer: "log", choices: ["log", "전체 disk"], why: "완료된 변경 기록이 고칠 곳과 내용을 알려 준다.", meta: { recordDurable: true, homePartial: true } }
  ];
  var scenes = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("배치와 선후 관계 · " + (i + 1));
      o += box(24, 68, 412, 125, t.lines, "fg-reg");
      o += L.text(24, 245, t.prompt, "fg-t fg-t-b");
      o += box(24, 282, 412, 70, [after ? t.answer : "판정 = ?"], after ? "fg-hlfill" : "fg-free");
      if (after) o += L.lines(24, 404, i === 0 ? ["ext2 의 group 배치에", "복구용 기록 공간이 더해진다."] : i === 1 ? ["외부 저장소도 사용할 수 있다.", "영속성과 접근 가능성이 필요하다."] : i === 2 ? ["기록이 crash 뒤 남아야 한다.", "아직 home location 을 쓰지 않는다."] : ["변경 기록이 고칠 대상을 알려 준다.", "전체 검사를 줄이는 것이 목적이다."], "fg-t", "start", 28);
      scenes.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.why : "상자에 주어진 전제로 배치 또는 다음 행동을 판정한다.", svg: L.svg(W, H, o, t.prompt) });
    });
  });
  F["jnl-x"] = { title: "배치와 WAL 판정", legend: legend, scenes: scenes };
  P["jnl-x"] = { fig: "jnl-x", steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.prompt, answer: t.answer, choices: t.choices, meta: t.meta, ok: t.why, no: t.why }; }), summary: "journal 의 위치와 영속 완료 여부를 구별하고, 안전한 기록을 home location 갱신보다 앞세운다." };
})(typeof window !== "undefined" ? window : globalThis);
