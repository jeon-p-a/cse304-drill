/* 22-4: ext2/ext3 배치는 개념도. WAL 의 요청과 영속 완료를 구별한다.
 * 기록의 내부 형식과 commit 조건은 다음 소주제에서 다룬다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 600;
  var legend = [["disk", "block 의 최종 저장 위치·기본 구조"], ["os", "영속 공간에 남기는 journal 기록"], ["reg", "대기 상태·설명"], ["free", "예측에서 아직 채우지 않은 답"], ["hl", "이번 변화·확인할 값"]];
  function title(t) { return L.text(22, 30, t, "fg-t fg-t-b"); }
  function box(x, y, w, h, a, cls) {
    return L.rect(x, y, w, h, cls || "fg-disk", 5) + L.lines(x + w / 2, y + 25, a, "fg-t", "middle", 23);
  }
  function explain(change,read,result) {
    return L.rect(20,358,420,224,"fg-reg",5)+L.text(34,384,"이번 변화 · "+change,"fg-t fg-t-b")+
      L.text(34,418,"읽는 법","fg-t fg-t-b")+L.lines(34,444,read,"fg-t","start",26)+
      L.text(34,560,"결과 · "+result,"fg-t fg-t-b");
  }
  function rows(added) {
    var o = L.text(24,70,"ext2 · journal 을 더하기 전", "fg-t fg-t-b")+
      box(24,86,84,66,["① Super"])+box(122,86,138,66,["② Group 0"])+box(274,86,162,66,["③ Group 1 ~ N"]);
    if (added) {
      o += L.text(24,210,"ext3 · journal 을 추가", "fg-t fg-t-b")+
        box(24,226,84,66,["Super"])+box(122,226,106,66,["Journal"],"fg-os")+
        box(242,226,194,66,["Group 0 ~ N"])+L.rect(119,223,112,72,"fg-hl",5);
    } else {
      o += L.rect(20,202,420,116,"fg-reg",5)+L.lines(34,230,["Super = superblock (크기 등 기본 정보)","Group = inode · data 등을 나눈 block group", "N = 마지막 group 의 번호 · 칸 폭은 실제 크기 아님"],"fg-t","start",30);
    }
    return o;
  }
  function location() {
    var o = L.text(24,70,"① 같은 partition (장치 안에서 나눈 영역)","fg-t fg-t-b")+
      box(24,86,150,72,["journal"],"fg-os")+box(194,86,242,72,["groups", "최종 저장 위치"])+
      L.text(24,222,"② 다른 partition · 장치", "fg-t fg-t-b")+
      box(24,238,192,90,["장치 A", "file system"])+box(244,238,192,90,["장치 B", "journal"],"fg-os")+
      L.rect(21,83,156,78,"fg-hl",5)+L.rect(241,235,198,96,"fg-hl",5);
    return o;
  }
  function principle(k) {
    var o = box(24,64,412,76,["① journal · 복구할 위치와 새 내용",k === 4 ? "쓰기 요청됨 · 아직 RAM 에만 있음" : "필요한 기록이 안전하게 영속 완료됨"],"fg-os");
    if (k === 4 || k === 5) o += L.rect(21,61,418,82,"fg-hl",5);
    o += L.poly([[230,148],[230,163]],"fg-line","ink")+L.text(248,160,k === 4 ? "대기" : "영속 완료 뒤 진행","fg-t fg-t-sm");
    o += box(24,174,412,76,["② home locations · block 의 최종 위치",k <= 5 ? "inode · bitmap · data 는 아직 옛 값" : "예: inode 만 새 값 · bitmap / data 는 옛 값"],k <= 5 ? "fg-reg" : "fg-disk");
    if (k === 6) o += L.rect(21,171,418,82,"fg-hl",5);
    if (k === 7) {
      o += L.poly([[230,254],[230,267]],"fg-line","ink")+L.text(248,266,"crash 뒤 기록을 읽음","fg-t fg-t-sm");
      o += box(24,278,412,64,["③ 완료된 기록 → 최종 위치에 다시 반영", "미완료 기록은 적용하지 않음"],"fg-os")+L.rect(21,275,418,70,"fg-hl",5);
    } else {
      o += L.lines(34,294,["예: inode 2 · block 5 를 붙이는 변경", "I = inode · B = data bitmap · Db = 새 data"],"fg-t","start",26);
    }
    return o;
  }
  var stages = [
    {short:"ext2 배치",change:"기존 구조부터 읽음",read:["① Super = 기본 정보를 담는 superblock", "②③ Group = inode · data 를 나누어 둔 단위", "예: inode 2 와 block 5 도 최종 위치를 가짐"],result:"이 도식의 ext2 에는 journal 이 없음",
      cap:"journal 을 더하기 전 ext2 의 superblock 과 block group 구조를 먼저 살펴보는 장면이다. ① Super 에서 ② Group 0 과 ③ 나머지 group 으로 읽고 칸의 폭을 실제 크기로 해석하지 않는다."},
    {short:"journal 추가",change:"ext3 에 기록 공간을 추가",read:["보라색 Journal = 변경 기록을 둘 영속 공간", "Super 는 superblock · Group 은 block group", "기존 inode · data 의 최종 위치는 유지됨"],result:"journal 사본과 최종 위치는 서로 별개",
      cap:"ext3 는 ext2 의 기본 group 구조에 복구 기록을 둘 journal 을 추가하며 최종 위치는 계속 남는다. 노란 테두리의 Journal 칸과 두 도식에 공통으로 남은 Super · Group 칸을 비교한다."},
    {short:"저장 위치",change:"허용되는 두 배치를 비교",read:["① 내부와 ② 외부 journal 은 대안 배치", "어느 쪽이든 전원이 꺼진 뒤 기록이 남아야 함", "RAM 에만 둔 기록은 crash 뒤 읽을 수 없음"],result:"같은 partition 또는 다른 partition · 장치",
      cap:"journal 을 같은 partition 에 두는 배치와 다른 partition · 장치에 두는 배치를 비교하며 둘 다 영속 저장 공간이 필요하다. 두 노란 journal 칸을 각각 읽고 내부 배치만 가능하다고 좁혀 읽지 않는다."},
    {short:"기록 요청",change:"journal 쓰기 요청 · 아직 대기",read:["journal = 복구 기록을 저장하는 공간", "home location = block 의 원래 최종 위치", "요청 접수만으로는 crash 뒤 기록이 남지 않음"],result:"home 은 옛 값 유지 · 아직 덮어쓰지 않음",
      cap:"복구 기록 쓰기를 요청했지만 아직 RAM 에만 있어 최종 위치 갱신은 기다리는 상태다. 노란 journal 칸의 미완료 표시와 옛 값 그대로인 home 칸을 비교해 요청을 영속 완료와 구별한다."},
    {short:"영속 완료",change:"필요한 기록이 안전하게 남음",read:["영속 완료 = 전원이 꺼져도 내용이 남는 완료", "transaction = 여러 block 의 변경 묶음", "commit = 그 묶음의 journal 기록 완료 표시"],result:"최종 위치를 덮어쓸 조건을 갖춤",
      cap:"필요한 복구 기록이 영속 저장소에 안전하게 남아 최종 위치를 갱신할 조건을 갖춘 장면이다. 노란 journal 의 완료 문구를 읽고 home 은 아직 옛 값이라는 점에서 앞 장면과 달라진 한 곳을 찾는다."},
    {short:"최종 위치",change:"안전한 기록 뒤 inode 를 갱신",read:["WAL = write-ahead logging (먼저 기록)", "ahead 의 기준은 최종 위치 덮어쓰기", "data journaling 예: journal 에 Db 사본도 있음"],result:"일부만 써도 남은 기록을 복구에 사용 가능",
      cap:"안전한 기록 뒤 최종 위치 쓰기를 시작해 이 예에서는 inode 만 새 값이고 bitmap 과 data 는 아직 옛 값이다. 노란 home 칸과 계속 남은 journal 을 읽되 inode 부터 쓰는 고정 순서로 외우지 않는다."},
    {short:"crash 복구",change:"남은 완료 기록으로 다시 반영",read:["화살표 ① → ② → ③ 은 기록·갱신·복구 순서", "data journaling 예: I · B · Db 를 다시 반영", "metadata 만 기록하는 모드에는 Db 사본 없음"],result:"기록에서 고칠 위치와 내용을 찾음",
      cap:"최종 위치 일부 갱신 뒤 crash 가 나면 남은 완료 기록을 찾아 다시 반영하며 미완료 기록은 쓰지 않는다. ③ 복구 칸의 화살표를 따라 고칠 곳을 전체 disk 대신 journal 기록에서 찾는 흐름을 읽는다."}
  ];
  F["jnl-main"] = { title:"배치와 WAL 의 선후 관계",legend:legend,steps:true,
    scenes:stages.map(function(a,i) {
      var body = i < 2 ? rows(i === 1) : i === 2 ? location() : principle(i+1);
      return {id:String(i+1),label:"①②③④⑤⑥⑦"[i],short:a.short,caption:a.cap,
        svg:L.svg(W,H,title("①②③④⑤⑥⑦"[i]+" "+a.short)+body+explain(a.change,a.read,a.result),a.cap)};
    })};
  var coreCap = "WAL 은 복구 기록의 영속 완료를 최종 위치 쓰기보다 앞세우며 중간 crash 뒤에는 완료된 기록으로 돌아간다. ① journal 과 ② home 의 서로 다른 역할을 읽은 뒤 ③ 재반영으로 이어지는 화살표를 확인한다.";
  F["jnl-core"] = { title:"먼저 기록하고 최종 위치에 반영한다",legend:legend,scenes:[{id:"0",caption:coreCap,
    svg:L.svg(W,H,title("WAL · write-ahead logging")+principle(7)+explain("기록 → 최종 위치 → 필요시 복구",[
      "① journal = 변경 위치와 새 내용을 둔 기록", "② home = 최종 위치 · ③ 복구 = 기록 재반영", "v1 은 변경 전 · v2 는 변경 후라는 설명용 이름"],"기록 쓰기 요청과 영속 완료를 구별"),coreCap)}]};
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
      if (!after) o += L.text(24, 386, "읽는 법 · 상자의 전제에서 다음 행동을 판단한다.", "fg-t");
      if (after) o += L.lines(24, 404, i === 0 ? ["ext2 의 group 배치에", "복구용 기록 공간이 더해진다."] : i === 1 ? ["외부 저장소도 사용할 수 있다.", "영속성과 접근 가능성이 필요하다."] : i === 2 ? ["기록이 crash 뒤 남아야 한다.", "아직 home location 을 쓰지 않는다."] : ["변경 기록이 고칠 대상을 알려 준다.", "전체 검사를 줄이는 것이 목적이다."], "fg-t", "start", 28);
      scenes.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.why + " 노란 답 칸과 주어진 조건을 대조해 기록의 저장 위치와 영속 완료 여부 가운데 어느 조건으로 이번 판단을 내렸는지 확인한다." : "이번 물음은 상자에 주어진 저장 배치 또는 쓰기 상태만으로 다음 행동을 판단하도록 구성했다. 구조를 가리키는 이름과 기록의 완료 여부를 구별해 읽고 물음표의 결과를 먼저 예측한다.", svg: L.svg(W, H, o, t.prompt) });
    });
  });
  F["jnl-x"] = { title: "배치와 WAL 판정", legend: [["reg", "주어진 조건"], ["free", "판정 전의 빈 답 칸"], ["hl", "판정 뒤의 답"]], scenes: scenes };
  P["jnl-x"] = { fig: "jnl-x", steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.prompt, answer: t.answer, choices: t.choices, meta: t.meta, ok: t.why, no: t.why }; }), summary: "journal 의 위치와 영속 완료 여부를 구별하고, 안전한 기록을 home location 갱신보다 앞세운다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"jnl-x": 460};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
