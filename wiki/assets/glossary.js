window.GLOSSARY = {
 "address translation": {
  "term": "address translation",
  "ko": "주소 변환",
  "short": "가상 주소를 물리 주소로 바꾸는 일",
  "def": "Address translation is a process of mapping virtual addresses to physical addresses",
  "src": "13강 p.26"
 },
 "MMU": {
  "term": "memory management unit",
  "abbr": "MMU",
  "ko": "메모리 관리 장치",
  "short": "CPU 안에서, 실행 중에 가상 주소를 물리 주소로 바꾸는 하드웨어",
  "def": "Hardware device inside CPU, Memory Management Unit (MMU), maps virtual to physical address at run time",
  "src": "13강 p.38"
 },
 "dynamic relocation": {
  "term": "dynamic relocation",
  "abbr": "base and bounds",
  "ko": "동적 재배치",
  "short": "base 와 bounds 레지스터 두 개로 실행 중에 주소를 바꾸는 방식. base and bounds 라고도 부른다",
  "def": "Dynamic Relocation (Base and Bounds): Two hardware (CPU) registers",
  "src": "13강 p.40"
 },
 "static relocation": {
  "term": "static relocation",
  "abbr": "load time",
  "ko": "정적 재배치",
  "short": "프로그램을 메모리에 올릴 때(load time) 주소를 고쳐 쓰는 방식. 프로세스 사이를 보호하지 못한다",
  "src": "OSTEP 15장 (한국어판 18장) 여담"
 },
 "base register": {
  "term": "base register",
  "ko": "베이스 레지스터",
  "short": "프로그램이 올라간 물리 메모리 구간의 시작 주소를 담는다",
  "def": "specify the start address of the physical memory in which a program is loaded",
  "src": "13강 p.40"
 },
 "bounds register": {
  "term": "bounds register",
  "abbr": "limit register",
  "ko": "바운드(한계) 레지스터",
  "short": "프로그램에 속한 물리 메모리 구간의 길이를 담는다. 가상 주소는 이 값보다 작아야 한다",
  "def": "specify the length of the physical memory that belongs to the program",
  "src": "13강 p.40"
 },
 "address space": {
  "term": "address space",
  "ko": "주소 공간",
  "short": "프로세스가 보는 메모리. 0번지에서 시작하고 code · heap · stack 등이 들어 있다 (실제로는 data 구역도 있다)",
  "src": "13강 p.19~24, 중간 3강"
 },
 "physical memory": {
  "term": "physical memory",
  "abbr": "main memory",
  "ko": "물리 메모리",
  "short": "실제 메모리(DRAM). 모든 프로세스가 나눠 쓴다",
  "src": "13강 p.12"
 },
 "virtual address": {
  "term": "virtual address",
  "abbr": "VA",
  "ko": "가상 주소",
  "short": "프로세스가 내는 주소. MMU 를 지나야 물리 주소가 된다",
  "src": "13강 p.38"
 },
 "physical address": {
  "term": "physical address",
  "abbr": "PA",
  "ko": "물리 주소",
  "short": "물리 메모리의 실제 칸 번호",
  "src": "13강 p.38"
 },
 "exception": {
  "term": "exception",
  "ko": "예외",
  "short": "하드웨어가 스스로 처리할 수 없는 상황에서 OS 의 처리 코드로 넘어가는 것. 중간 4강의 trap 과 같은 길로 간다",
  "src": "13강 p.48, 중간 4강"
 },
 "free list": {
  "term": "free list",
  "ko": "빈 공간 리스트",
  "short": "물리 메모리에서 쓰지 않는 구간의 목록",
  "def": "A list of the range of the physical memory which are not in use",
  "src": "13강 p.51"
 },
 "PCB": {
  "term": "process control block",
  "abbr": "PCB",
  "ko": "프로세스 제어 블록",
  "short": "OS 가 프로세스마다 상태를 저장해 두는 자료 구조. context switch 때 base 와 bounds 도 여기에 저장한다",
  "src": "중간 3강, 13강 p.54"
 },
 "context switch": {
  "term": "context switch",
  "ko": "문맥 교환",
  "short": "CPU 를 한 프로세스에서 다른 프로세스로 넘기는 일. 레지스터 값을 저장하고 복원한다",
  "src": "중간 4강"
 },
 "transparency": {
  "term": "transparency",
  "ko": "투명성",
  "short": "프로그램은 메모리가 가상화된 사실을 몰라도 된다. 프로그램을 고치지 않고 그대로 돌린다",
  "def": "The program shouldn't be aware of the fact that memory is virtualized",
  "src": "13강 p.27"
 },
 "protection": {
  "term": "protection",
  "ko": "보호",
  "short": "OS 가 프로세스끼리, 그리고 OS 자신을 서로의 잘못된 접근에서 지킨다",
  "def": "The OS should make sure to protect processes from one another",
  "src": "13강 p.27"
 },
 "flexibility": {
  "term": "flexibility",
  "abbr": "ease of programming",
  "ko": "유연성",
  "short": "어디에 올라가든 같은 방식으로 프로그램을 짤 수 있게 한다",
  "def": "Make the system easier to program",
  "src": "13강 p.27"
 },
 "efficiency": {
  "term": "efficiency",
  "ko": "효율성",
  "short": "시간 효율(많이 느려지지 않음)과 공간 효율(물리 메모리와 가상화용 메모리를 아낌)",
  "def": "Time efficiency: not making programs run much more slowly / Space efficiency: not wasting available physical memory and not using too much memory for virtualization",
  "src": "13강 p.27"
 },
 "virtual address space": {
  "term": "virtual address space",
  "ko": "가상 주소 공간",
  "short": "프로세스마다 따로 있는 0번지부터의 주소 범위. 가상 주소 N = 2^n 개로 이루어진다",
  "def": "Each process has its own private virtual address space",
  "src": "13강 p.16, p.20"
 },
 "memory hierarchy": {
  "term": "memory hierarchy",
  "ko": "메모리 계층",
  "short": "작고 빠른 메모리를 위에, 크고 느린 메모리를 아래에 쌓은 구조. 위 층은 아래 층의 cache 다",
  "src": "13강 p.7"
 },
 "cache": {
  "term": "cache",
  "abbr": "caching",
  "ko": "캐시",
  "short": "더 크고 느린 아래 층의 일부를 담아 두는, 작고 빠른 저장소",
  "src": "13강 p.7, p.10"
 },
 "principle of locality": {
  "term": "principle of locality",
  "abbr": "locality",
  "ko": "지역성의 원리",
  "short": "프로그램은 최근에 쓴 것과 같거나 가까운 주소의 데이터 · 명령어를 쓰는 경향이 있다",
  "def": "Principle of Locality: Programs tend to use data and instructions with addresses near or equal to those they have used recently",
  "src": "13강 p.8"
 },
 "temporal locality": {
  "term": "temporal locality",
  "ko": "시간 지역성",
  "short": "최근에 참조한 것을 가까운 미래에 다시 참조한다",
  "def": "Recently referenced items are likely to be referenced again in the near future",
  "src": "13강 p.8"
 },
 "spatial locality": {
  "term": "spatial locality",
  "ko": "공간 지역성",
  "short": "주소가 가까운 것들을 시간상 가까이 참조한다",
  "def": "Items with nearby addresses tend to be referenced close together in time",
  "src": "13강 p.8"
 },
 "SRAM": {
  "term": "static random-access memory",
  "abbr": "SRAM",
  "ko": "정적 RAM",
  "short": "트랜지스터 4~6개로 1비트를 저장한다. 빠르고 비싸며 refresh 가 필요 없다. cache 에 쓴다",
  "def": "Each cell stores a bit with a four or six-transistor circuit",
  "src": "13강 p.4, p.6"
 },
 "DRAM": {
  "term": "dynamic random-access memory",
  "abbr": "DRAM",
  "ko": "동적 RAM",
  "short": "커패시터 하나에 1비트를 저장한다. 10~100 ms 마다 refresh 해야 한다. main memory 에 쓴다",
  "def": "Each cell stores bit with a capacitor; one transistor is used for access",
  "src": "13강 p.4, p.6"
 },
 "nonvolatile memory": {
  "term": "nonvolatile memory",
  "ko": "비휘발성 메모리",
  "short": "전원이 꺼져도 값을 유지하는 메모리. ROM, NAND Flash, Optane 등. SRAM 과 DRAM 은 volatile 이다",
  "def": "Nonvolatile memories retain value even if powered off",
  "src": "13강 p.5"
 },
 "segment": {
  "term": "segment",
  "ko": "세그멘트",
  "short": "주소 공간에서 길이가 정해진, 이어진 한 부분. code · heap · stack 처럼 논리적으로 다른 부분이다",
  "def": "Segment is just a contiguous portion of the address space of a particular length",
  "src": "14강 p.5"
 },
 "segmentation": {
  "term": "segmentation",
  "ko": "세그멘테이션",
  "short": "주소 공간을 segment 로 나누고, segment 마다 base 와 bounds 를 따로 두어 물리 메모리의 다른 곳에 올리는 방식",
  "src": "14강 p.5~6"
 },
 "internal fragmentation": {
  "term": "internal fragmentation",
  "ko": "내부 단편화",
  "short": "할당한 단위 안이 다 쓰이지 않아 낭비되는 공간",
  "def": "The space inside the allocated unit is not all used (i.e., is fragmented) and thus wasted",
  "src": "14강 p.3"
 },
 "external fragmentation": {
  "term": "external fragmentation",
  "ko": "외부 단편화",
  "short": "빈 공간이 작은 조각으로 흩어져, 다 합치면 충분해도 새 segment 를 할당하지 못하는 상태",
  "def": "Little holes of free space in physical memory that make difficulty to allocate new segments",
  "src": "14강 p.16"
 },
 "offset": {
  "term": "offset",
  "abbr": "VPO, virtual page offset",
  "ko": "오프셋",
  "short": "segment 나 page 안에서의 위치. 가상 주소에서 segment 번호나 VPN 을 고르는 위 비트를 뺀 아래 비트다. paging 에서는 VPO 라고도 한다",
  "src": "14강 p.7~11, 15강 p.13"
 },
 "segment table": {
  "term": "segment table",
  "ko": "세그멘트 표",
  "short": "프로세스마다 segment 별 base 와 size 를 적은 표. 자라는 방향 비트와 보호 비트를 더하기도 한다",
  "src": "14강 p.9, p.12~13"
 },
 "segmentation fault": {
  "term": "segmentation fault",
  "ko": "세그멘트 폴트",
  "short": "segment 의 범위를 벗어난 접근. 양의 방향 segment 는 offset ≥ size, 음의 방향(stack)은 |offset − 최대 크기| > size 일 때다. 하드웨어가 잡아 OS 에 넘긴다",
  "src": "14강 p.9"
 },
 "protection bit": {
  "term": "protection bit",
  "ko": "보호 비트",
  "short": "segment 나 page(PTE)마다 둔 권한 비트. 읽기(read) · 쓰기(write) · 실행(execute) 가운데 무엇을 허용하는지 적는다",
  "def": "A few more bits per segment to indicate permissions of read, write and execute",
  "src": "14강 p.13"
 },
 "protection fault": {
  "term": "protection fault",
  "ko": "보호 위반",
  "short": "크기 검사는 통과했지만, 그 segment 의 권한이 이 접근(예: code 에 쓰기)을 허용하지 않을 때 나는 fault",
  "src": "14강 p.15"
 },
 "compaction": {
  "term": "compaction",
  "ko": "압축",
  "short": "쓰고 있는 segment 를 한쪽으로 옮겨, 흩어진 빈칸을 한 덩어리로 모으는 일. 프로세스 멈춤 · 데이터 복사 · register 수정의 비용이 든다. 16강의 THP 에서는 가상으로 이어졌지만 물리로 흩어진 page 를 옮겨 물리 frame 을 잇는 일이다(linear mapping)",
  "def": "Rearranging the exiting [existing] segments in physical memory",
  "src": "14강 p.16~17, 16강 p.42~43"
 },
 "splitting": {
  "term": "splitting",
  "ko": "분할",
  "short": "요청보다 큰 빈칸을 둘로 나눠, 앞 조각은 호출자에게 주고 뒤 조각은 free list 에 남기는 일",
  "def": "Finding a free chunk of memory that can satisfy the request and splitting it into two",
  "src": "14강 p.22~23"
 },
 "coalescing": {
  "term": "coalescing",
  "ko": "병합",
  "short": "돌려받은 빈칸을 주소가 붙어 있는 빈칸과 한 칸으로 합치는 일",
  "def": "Coalescing: merge returning a free chunk with existing chunks into a large single free chunk if addresses of them are nearby",
  "src": "14강 p.25"
 },
 "header": {
  "term": "header",
  "ko": "헤더",
  "short": "할당한 칸 바로 앞에 두는 작은 블록. size 와 검사용 magic number 를 담아 free 가 크기를 알게 한다",
  "def": "Most allocators store extra information in a header block",
  "src": "14강 p.26~28"
 },
 "best fit": {
  "term": "best fit",
  "ko": "최적 적합",
  "short": "요청 이상인 빈칸 가운데 가장 작은 칸을 고른다. 리스트 전체를 살펴봐야 한다",
  "def": "Finding free chunks that are big or bigger than the request; Returning the one of smallest in the chunks in the group of candidates",
  "src": "14강 p.37"
 },
 "worst fit": {
  "term": "worst fit",
  "ko": "최악 적합",
  "short": "가장 큰 빈칸을 골라 요청만큼 주고 나머지를 리스트에 남긴다. 리스트 전체를 살펴봐야 한다",
  "def": "Finding the largest free chunks and allocating the amount of the request; Keeping the remaining chunk on the free list",
  "src": "14강 p.37"
 },
 "first fit": {
  "term": "first fit",
  "ko": "최초 적합",
  "short": "리스트 앞에서부터 처음 맞는 칸을 고른다. 전체를 살펴볼 필요가 없다",
  "def": "Finding the first chunk that is big enough for the request; Returning the requested amount and remaining the rest of the chunk",
  "src": "14강 p.38"
 },
 "next fit": {
  "term": "next fit",
  "ko": "다음 적합",
  "short": "first fit 과 같지만, 리스트 맨 앞이 아니라 지난번에 찾던 자리부터 찾는다. 탐색이 리스트 전체에 고르게 퍼진다",
  "def": "Searching at where one was looking at instead of the beginning of the list",
  "src": "14강 p.38"
 },
 "paging": {
  "term": "paging",
  "ko": "페이징",
  "short": "주소 공간을 고정 크기의 page 로, 물리 메모리를 같은 크기의 page frame 으로 잘라 page table 로 잇는 방식",
  "def": "Paging splits up address space into a fixed-sized unit called a page or a virtual page",
  "src": "15강 p.10"
 },
 "page": {
  "term": "page",
  "abbr": "virtual page",
  "ko": "페이지",
  "short": "주소 공간을 자른 고정 크기의 단위. virtual page 라고도 한다",
  "src": "15강 p.10"
 },
 "page frame": {
  "term": "page frame",
  "ko": "페이지 프레임",
  "short": "물리 메모리를 page 와 같은 크기로 자른 칸",
  "def": "Physical memory is also split into some number of pages called a page frame",
  "src": "15강 p.10"
 },
 "page table": {
  "term": "page table",
  "ko": "페이지 테이블",
  "short": "프로세스마다 하나씩, VPN 을 PFN 으로 바꿔 주는 자료 구조. 가장 단순한 꼴은 VPN 으로 찾는 배열(linear page table)이다",
  "def": "A data structure that maps a virtual address to a physical address",
  "src": "15강 p.10, p.15"
 },
 "VPN": {
  "term": "virtual page number",
  "abbr": "VPN",
  "ko": "가상 페이지 번호",
  "short": "가상 주소의 위쪽 비트. 몇 번째 page 인지 가리킨다. VA ÷ page 크기의 몫이다",
  "src": "15강 p.13"
 },
 "PFN": {
  "term": "page frame number",
  "abbr": "PFN, PPN, physical page number",
  "ko": "물리 프레임 번호",
  "short": "몇 번째 page frame 인지 가리키는 번호. page table 에서 VPN 으로 찾는다",
  "src": "15강 p.14~15"
 },
 "PTE": {
  "term": "page table entry",
  "abbr": "PTE",
  "ko": "페이지 테이블 항목",
  "short": "page table 의 한 줄. PFN 과 여러 상태 비트를 담는다",
  "src": "15강 p.15"
 },
 "valid bit": {
  "term": "valid bit",
  "short": "PTE 의 변환이 유효한지 나타낸다. 쓰지 않는 page 는 invalid 로 두어 frame 을 주지 않고, 접근하면 OS 로 trap 이 걸린다",
  "def": "Valid bit: Indicating whether the particular translation is valid",
  "src": "15강 p.21~22"
 },
 "present bit": {
  "term": "present bit",
  "short": "page 가 물리 메모리에 있는지, 디스크로 나갔는지(swapped out) 나타낸다",
  "def": "Present bit: Indicating whether this page is in physical memory or on disk (swapped out)",
  "src": "15강 p.21"
 },
 "dirty bit": {
  "term": "dirty bit",
  "abbr": "modified bit",
  "short": "page 가 메모리에 올라온 뒤 바뀌었는지 나타낸다. modified bit 라고도 한다. dirty 인 page 를 내보내려면 disk 에 먼저 써야 한다 (17-8)",
  "def": "Dirty bit: Indicating whether the page has been modified since it was brought into memory",
  "src": "15강 p.21, 17강 p.50~51"
 },
 "reference bit": {
  "term": "reference bit",
  "abbr": "accessed bit, use bit",
  "short": "page 가 접근된 적이 있는지 나타낸다. 하드웨어가 1 로 켜고, 지우는 것은 OS 의 일이다. OSTEP 은 use bit 라 부르고, Clock 알고리즘이 쓴다 (17-7)",
  "def": "Reference bit (Accessed bit): Indicating that a page has been accessed",
  "src": "15강 p.21, 17강 p.46"
 },
 "PTBR": {
  "term": "page-table base register",
  "abbr": "PTBR",
  "ko": "페이지 테이블 베이스 레지스터",
  "short": "지금 프로세스의 page table 이 물리 메모리 어디서 시작하는지 담는 레지스터. PTE 주소 = PTBR + VPN × PTE 크기",
  "src": "OSTEP 18장 (한국어판 21장)"
 },
 "copy-on-write": {
  "term": "copy-on-write",
  "abbr": "COW",
  "ko": "쓰기 시 복사",
  "short": "fork 한 두 프로세스가 page 를 함께 쓰다가, 한쪽이 쓰려 할 때 그 page 만 복사해 쓰는 사람에게 준다",
  "def": "A copy of that page (Copy) is created, and the new page is updated (Write)",
  "src": "15강 p.24"
 },
 "TLB": {
  "term": "translation lookaside buffer",
  "abbr": "TLB",
  "ko": "변환 색인 버퍼",
  "short": "MMU 안에서 자주 쓰는 가상 → 물리 주소 변환(PTE)을 담아 두는 작은 하드웨어 캐시",
  "def": "A hardware cache of popular virtual-to-physical address translation",
  "src": "15강 p.32"
 },
 "TLB hit": {
  "term": "TLB hit",
  "ko": "TLB 히트",
  "short": "찾는 VPN 의 변환이 TLB 에 있다. PTE 를 메모리에서 읽지 않아 메모리 접근이 하나 준다",
  "def": "A TLB hit eliminates a memory access",
  "src": "15강 p.34"
 },
 "TLB miss": {
  "term": "TLB miss",
  "ko": "TLB 미스",
  "short": "찾는 VPN 의 변환이 TLB 에 없다. PTE 를 메모리에서 읽어 TLB 에 넣으므로 메모리 접근이 하나 더 든다",
  "def": "A TLB miss incurs an additional memory access (the PTE)",
  "src": "15강 p.35"
 },
 "fully associative": {
  "term": "fully associative",
  "ko": "완전 연관",
  "short": "변환이 TLB 의 어느 칸에나 들어갈 수 있는 방식. 그래서 하드웨어가 모든 칸을 병렬로 비교한다",
  "def": "TLB is managed by full associative method",
  "src": "15강 p.38"
 },
 "hardware-managed TLB": {
  "term": "hardware-managed TLB",
  "ko": "하드웨어 관리 TLB",
  "short": "TLB miss 를 하드웨어가 처리한다. PTBR 로 page table 을 찾아 걷고, TLB 를 고친 뒤 명령을 다시 실행한다. 예 x86",
  "def": "The hardware would handle the TLB miss entirely",
  "src": "15강 p.40"
 },
 "software-managed TLB": {
  "term": "software-managed TLB",
  "ko": "소프트웨어 관리 TLB",
  "short": "TLB miss 때 하드웨어는 예외만 일으키고, OS 의 trap handler 가 page table 에서 찾아 특권 명령으로 TLB 를 고친다. 예 MIPS",
  "def": "The hardware doesn't do much; the OS handles TLB miss",
  "src": "15강 p.42"
 },
 "trap handler": {
  "term": "trap handler",
  "ko": "트랩 핸들러",
  "short": "trap 이나 예외가 나면 kernel mode 에서 실행되는 OS 의 처리 code",
  "def": "",
  "src": "15강 p.42"
 },
 "flush": {
  "term": "TLB flush",
  "ko": "TLB 비우기",
  "short": "context switch 때 TLB 의 모든 valid bit 를 0 으로 해서 TLB 를 비우는 일. 안전하지만 miss 가 늘어난다",
  "def": "Simply sets all valid bits to 0, essentially clearing the contents of the TLB",
  "src": "15강 p.48"
 },
 "ASID": {
  "term": "address space identifier",
  "abbr": "ASID",
  "ko": "주소 공간 식별자",
  "short": "TLB 칸에 붙이는 프로세스 구별 번호. VPN 과 ASID 가 함께 맞아야 hit 라서, context switch 때 TLB 를 비우지 않아도 된다",
  "def": "Provide an address space identifier (ASID) field in the TLB",
  "src": "15강 p.49"
 },
 "linear page table": {
  "term": "linear page table",
  "ko": "선형 페이지 테이블",
  "short": "VPN 을 index 로 쓰는 PTE 의 배열. 주소 공간 전체에 한 칸씩 두므로 쓰지 않는 page 의 칸도 자리를 차지한다",
  "def": "Simplest form: a linear page table, an array",
  "src": "15강 p.15, 16강 p.3"
 },
 "hybrid approach": {
  "term": "hybrid approach",
  "ko": "혼합 방식",
  "short": "segmentation 과 paging 을 합친 방식. segment 마다 page table 을 두고, base 는 그 page table 의 물리 주소, bound 는 page table 의 끝을 가리킨다",
  "def": "Combine segmentation and paging",
  "src": "16강 p.12~16"
 },
 "multi-level page table": {
  "term": "multi-level page table",
  "ko": "다단계 페이지 테이블",
  "short": "page table 을 page 크기의 조각으로 자르고, PTE 가 모두 invalid 인 조각은 두지 않는 나무 모양의 page table. 조각의 유무는 page directory 가 기록한다",
  "def": "Turns the linear page table into something like a tree",
  "src": "16강 p.18~20"
 },
 "page directory": {
  "term": "page directory",
  "ko": "페이지 디렉터리",
  "short": "page table 의 page 마다 PDE 를 하나씩 둔 표. 그 조각이 있는지(valid)와 어느 frame 에 있는지(PFN)를 적는다",
  "def": "To track whether a page of the page table is valid, use a new structure, called a page directory",
  "src": "16강 p.18~19"
 },
 "PDE": {
  "term": "page directory entry",
  "abbr": "PDE",
  "ko": "페이지 디렉터리 항목",
  "short": "page directory 의 칸 하나. valid bit 와 page table 조각의 PFN 을 담는다",
  "src": "16강 p.19, p.22"
 },
 "PDBR": {
  "term": "page directory base register",
  "abbr": "PDBR",
  "ko": "페이지 디렉터리 기준 레지스터",
  "short": "page directory 의 물리 주소를 담는 레지스터. linear page table 의 PTBR 자리에 온다",
  "src": "16강 p.19"
 },
 "time-space trade-off": {
  "term": "time-space trade-off",
  "ko": "시간-공간 맞교환",
  "short": "multi-level page table 은 page table 의 공간을 줄이는 대신, TLB miss 때 단계마다 메모리를 한 번씩 더 읽어 시간을 쓴다",
  "def": "Time-space trade-off: on a TLB miss, it requires two loads (plus data)",
  "src": "16강 p.20"
 },
 "inverted page table": {
  "term": "inverted page table",
  "ko": "역 페이지 테이블",
  "short": "시스템에 page table 을 하나만 두고, 물리 frame 마다 칸을 하나 둔다. 칸에는 그 frame 을 쓰는 (PID, VPN) 을 적고, 칸의 index 가 PFN 이다. 찾을 때는 hash 를 쓴다",
  "def": "The inverted page table keeps a single page table that has a page table entry for each physical page of the system",
  "src": "16강 p.32~36"
 },
 "hash collision": {
  "term": "hash collision",
  "ko": "해시 충돌",
  "short": "서로 다른 (PID, VPN) 이 같은 hash 값을 받는 일. chain 을 따라 여러 칸을 읽어야 해서 최악의 접근 시간이 길어진다",
  "def": "Owing to hash collision, it has a longer worst-case access time",
  "src": "16강 p.34~35"
 },
 "huge page": {
  "term": "huge page",
  "ko": "큰 페이지",
  "short": "4 KB 보다 큰 page. 보통 2 MB 와 1 GB 다. TLB 칸 하나가 넓은 주소를 덮고 page table 이 작아진다. 대신 internal fragmentation 이 생길 수 있다",
  "def": "Idea: Support multiple page size",
  "src": "16강 p.38~39"
 },
 "THP": {
  "term": "transparent huge page",
  "abbr": "THP",
  "ko": "투명한 큰 페이지",
  "short": "커널이 page 크기를 자동으로 관리하는 Linux 기능(2011). compaction · promotion · demotion 을 알아서 한다. 프로그램은 바꿀 것이 없다",
  "def": "Linux kernel feature that automatically manages huge pages",
  "src": "16강 p.39~45"
 },
 "promotion": {
  "term": "promotion",
  "ko": "승격",
  "short": "가상으로도 물리로도 이어진 작은 page 들을 huge page 하나로 합치는 일. 합치면 상위 단계의 칸 하나가 huge page 를 바로 가리킨다",
  "def": "Idea: Promote the contiguous pages",
  "src": "16강 p.41"
 },
 "demotion": {
  "term": "demotion",
  "ko": "강등",
  "short": "huge page 를 작은 page 들로 되돌리는 일. huge page 안에 쓰지 않는 page 가 생겨도 그 page 만 돌려줄 수 없기 때문에 한다 (슬라이드에 정의 문장은 없다)",
  "src": "16강 p.44"
 },
 "Sv39": {
  "term": "Sv39",
  "ko": "RISC-V 39비트 가상 주소 방식",
  "short": "RISC-V 의 3단계 page table. VA 39비트 = 9 | 9 | 9 | 12, PTE 8 B. PTE 의 X · W · R 이 모두 0 이면 다음 표(branch), 아니면 page(leaf)다. xv6-riscv 가 쓴다",
  "src": "16강 p.48"
 },
 "swap space": {
  "term": "swap space",
  "ko": "스왑 공간",
  "short": "page 를 메모리와 주고받으려고 disk 에 떼어 둔 공간. OS 는 page 크기 블록 단위로 기억한다",
  "def": "Reserve some space on the disk for moving pages back and forth",
  "src": "17강 p.14"
 },
 "page hit": {
  "term": "page hit",
  "ko": "페이지 히트",
  "short": "접근한 page 가 물리 메모리에 있는 경우. DRAM 을 disk 의 cache 로 본 hit 다",
  "def": "Page hit: reference to VM word that is in physical memory (DRAM cache hit)",
  "src": "17강 p.17"
 },
 "page fault": {
  "term": "page fault",
  "ko": "페이지 폴트",
  "short": "접근한 page 가 물리 메모리에 없는 경우(DRAM cache miss). exception 이 나고 OS 의 page-fault handler 가 disk 에서 가져온 뒤 그 명령을 다시 실행한다",
  "def": "Page fault: reference to VM word that is not in physical memory (DRAM cache miss)",
  "src": "17강 p.18~19"
 },
 "page-fault handler": {
  "term": "page-fault handler",
  "ko": "페이지 폴트 핸들러",
  "short": "page fault 때 도는 OS 코드. frame 을 구하고(없으면 victim 을 내보내고), disk 에서 page 를 읽고, PTE 를 고친 뒤 명령을 재실행한다",
  "src": "17강 p.20, OSTEP 21.5"
 },
 "page-replacement policy": {
  "term": "page-replacement policy",
  "abbr": "replacement policy, page replacement policy",
  "ko": "페이지 교체 정책",
  "short": "메모리가 찼을 때 내보낼 page(victim)를 고르는 방법. OPT · FIFO · Random · LRU · Clock 등이 있다",
  "def": "The process of picking a page to kick out, or replace is known as a page-replacement policy",
  "src": "17강 p.24"
 },
 "EAT": {
  "term": "effective access time",
  "abbr": "EAT",
  "ko": "유효 접근 시간",
  "short": "page fault 를 고려한 평균 메모리 접근 시간. (1 − p) × 메모리 접근 시간 + p × page fault 처리 시간",
  "def": "Effective Access Time (EAT): EAT = (1 – p) x memory access + p x (page-fault time)",
  "src": "17강 p.25"
 },
 "working set": {
  "term": "working set",
  "ko": "워킹 셋",
  "short": "어느 시점에 프로그램이 활발하게 쓰는 가상 page 의 집합. temporal locality 가 좋을수록 작다",
  "def": "At any point in time, programs tend to access a set of active virtual pages called the working set",
  "src": "17강 p.27"
 },
 "thrashing": {
  "term": "thrashing",
  "ko": "스래싱 (한국어판은 쓰래싱)",
  "short": "working set 의 합이 물리 메모리보다 커서 page 를 끊임없이 swap in · out 하느라 성능이 무너지는 상태",
  "def": "Thrashing: Performance meltdown where pages are swapped (copied) in and out continuously",
  "src": "17강 p.27, p.54"
 },
 "swap daemon": {
  "term": "swap daemon",
  "ko": "스왑 데몬 (page daemon 이라고도 한다)",
  "short": "free page 가 low watermark 보다 적어지면 깨어나, high watermark 만큼 비워질 때까지 page 를 내보내는 background thread",
  "def": "There are fewer than Low Watermark (LW) pages available, a background thread that is responsible for freeing memory runs",
  "src": "17강 p.28"
 },
 "low watermark": {
  "term": "low watermark",
  "abbr": "LW",
  "ko": "최솟값 (하한선)",
  "short": "free page 가 이보다 적어지면 swap daemon 이 돌기 시작한다",
  "src": "17강 p.28"
 },
 "high watermark": {
  "term": "high watermark",
  "abbr": "HW",
  "ko": "최댓값 (상한선)",
  "short": "swap daemon 은 free page 가 이만큼 될 때까지 page 를 내보낸 뒤 잠든다",
  "def": "The thread evicts pages until there are High Watermark (HW) pages available",
  "src": "17강 p.28"
 },
 "compulsory miss": {
  "term": "compulsory miss",
  "abbr": "cold-start miss",
  "ko": "강제 미스 (cold-start miss, 최초 시작 미스)",
  "short": "page 를 처음 참조해서 생기는 miss. 어떤 교체 정책도 피하지 못한다",
  "src": "17강 p.27, OSTEP 22.2"
 },
 "optimal replacement policy": {
  "term": "optimal replacement policy",
  "abbr": "OPT",
  "ko": "최적 교체 정책 (OPT, Belady 의 MIN)",
  "short": "앞으로 가장 늦게 쓰일 page 를 내보낸다. miss 가 가장 적지만 미래를 알아야 해서 비교 기준으로만 쓴다",
  "def": "Replaces the page that will be accessed furthest in the future",
  "src": "17강 p.31"
 },
 "FIFO": {
  "term": "first-in, first-out",
  "abbr": "FIFO",
  "ko": "선입선출",
  "short": "가장 먼저 들어온 page 를 내보낸다. 구현은 쉽지만 page 가 얼마나 중요한지 모른다. Belady's anomaly 가 생길 수 있다",
  "def": "When a replacement occurs, the page on the tail of the queue (the “First-in” pages) is evicted",
  "src": "17강 p.33"
 },
 "Belady's anomaly": {
  "term": "Belady's anomaly",
  "ko": "벨라디의 이상 현상",
  "short": "FIFO 에서 frame 수를 늘렸는데 page fault 가 오히려 느는 현상. LRU · OPT 는 stack property 가 있어 생기지 않는다",
  "def": "FIFO often shows a lower hit ratio with more page frames. It is called a Belady’s anomaly",
  "src": "17강 p.35"
 },
 "random policy": {
  "term": "random",
  "abbr": "RAND",
  "ko": "무작위 선택",
  "short": "메모리가 모자랄 때 내보낼 page 를 무작위로 고른다. 결과가 운에 달렸다",
  "def": "Picks a random page to replace under memory pressure",
  "src": "17강 p.36"
 },
 "recency": {
  "term": "recency",
  "ko": "최근성",
  "short": "최근에 쓰인 page 일수록 곧 다시 쓰인다는 과거 정보. LRU 가 쓴다",
  "def": "The more recently a page has been accessed, the more likely it will be accessed again",
  "src": "17강 p.38"
 },
 "frequency": {
  "term": "frequency",
  "ko": "빈도",
  "short": "여러 번 쓰인 page 는 가치가 있으니 내보내지 않는다는 과거 정보. LFU 가 쓴다",
  "def": "If a page has been accessed many times, it should not be replaced as it clearly has some value",
  "src": "17강 p.38"
 },
 "LRU": {
  "term": "least-recently used",
  "abbr": "LRU",
  "ko": "최소 최근 사용",
  "short": "가장 오래전에 쓰인 page 를 내보낸다. 정확히 구현하려면 참조마다 기록을 고쳐야 해서 비싸다",
  "def": "Replaces the Least-Recently-Used page",
  "src": "17강 p.38~39"
 },
 "LFU": {
  "term": "least-frequently used",
  "abbr": "LFU",
  "ko": "최소 빈도 사용",
  "short": "쓰인 횟수가 가장 적은 page 를 내보낸다. frequency 정보를 쓴다",
  "src": "17강 p.38"
 },
 "stack property": {
  "term": "stack property",
  "ko": "스택 특성",
  "short": "N frame 일 때 메모리에 있는 page 가 N + 1 frame 일 때도 늘 메모리에 있다는 성질. LRU · OPT 가 가지며, 그래서 Belady's anomaly 가 생기지 않는다",
  "src": "OSTEP 22.3 여담 (한국어판 25.3)"
 },
 "clock algorithm": {
  "term": "clock algorithm",
  "abbr": "Clock",
  "ko": "시계 알고리즘",
  "short": "page 를 원형 목록에 두고 hand 를 돌린다. use bit 가 1 이면 0 으로 지우고 넘어가고, 0 이면 그 page 를 내보낸다. LRU 를 싸게 흉내 낸다",
  "def": "When a page replacement is required, the clock algorithm examines a reference bit of each page",
  "src": "17강 p.46"
 },
 "demand paging": {
  "term": "demand paging",
  "ko": "요구 페이징",
  "short": "page 를 실제로 접근할 때 메모리로 가져온다",
  "def": "Demand paging: Brings the page into memory when it is accessed",
  "src": "17강 p.52"
 },
 "prefetching": {
  "term": "prefetching",
  "ko": "선반입",
  "short": "곧 쓰일 page 를 미리 메모리로 가져온다. 맞을 확률이 높을 때만 한다",
  "def": "If a page is about to be used, bring it in ahead of time",
  "src": "17강 p.52"
 },
 "clustering": {
  "term": "clustering",
  "abbr": "grouping",
  "ko": "클러스터링 (grouping, 쓰기 모으기)",
  "short": "disk 에 쓸 page 들을 메모리에 모았다가 한 번에 쓴다. 작은 쓰기 여러 번보다 큰 쓰기 한 번이 빠르다",
  "def": "Collect a number of pending writes together in memory and write them to disk in one write",
  "src": "17강 p.53"
 },
 "memory bus": {
  "term": "memory bus",
  "ko": "메모리 버스",
  "short": "CPU 와 메인 메모리를 잇는 가장 빠른 버스. 빠른 만큼 짧고 비싸서 장치를 많이 꽂을 수 없다",
  "def": "CPU is attached to the main memory via some kind of memory bus",
  "src": "18강 p.3"
 },
 "I/O bus": {
  "term": "I/O bus",
  "ko": "입출력 버스",
  "short": "장치를 시스템에 잇는 버스. 빠른 general I/O bus(PCIe) 와 느린 peripheral I/O bus(SATA · USB) 로 계층을 이룬다",
  "def": "Some devices are connected to the system via a general I/O bus",
  "src": "18강 p.3"
 },
 "canonical device": {
  "term": "canonical device",
  "ko": "표준 장치 모형",
  "short": "OSTEP 이 쓰는 장치 모형. OS 에 보이는 interface(레지스터 3개)와 감춰진 internals(펌웨어 · 메모리 · 칩)로 나뉜다",
  "def": "Canonical Devices has two important components",
  "src": "18강 p.7"
 },
 "status register": {
  "term": "status register",
  "ko": "상태 레지스터",
  "short": "장치의 현재 상태(BUSY 등)를 읽는 레지스터",
  "def": "See the current status of the device",
  "src": "18강 p.6"
 },
 "command register": {
  "term": "command register",
  "ko": "명령 레지스터",
  "short": "장치에 할 일을 알리는 레지스터. 여기에 쓰면 장치가 일을 시작한다",
  "def": "Tell the device to perform a certain task",
  "src": "18강 p.6"
 },
 "data register": {
  "term": "data register",
  "ko": "데이터 레지스터",
  "short": "장치로 데이터를 넘기거나 장치에서 데이터를 받는 레지스터",
  "def": "Pass data to the device or get data from the device",
  "src": "18강 p.6"
 },
 "firmware": {
  "term": "firmware",
  "ko": "펌웨어",
  "short": "장치 안의 micro-controller 가 실행하는 소프트웨어. 장치의 internals 에 속해 OS 에는 보이지 않는다",
  "def": "Micro-controller (CPU) running firmware",
  "src": "18강 p.7"
 },
 "polling": {
  "term": "polling",
  "ko": "폴링 (되풀이 확인)",
  "short": "CPU 가 상태 레지스터를 되풀이해 읽으며 장치를 기다린다. 간단하지만 기다리는 동안 CPU 시간을 버린다",
  "def": "Operating system waits until the device is ready by repeatedly reading the status register",
  "src": "18강 p.10"
 },
 "interrupt": {
  "term": "interrupt",
  "ko": "인터럽트",
  "short": "장치가 일을 마치면 CPU 에 알린다. 그동안 OS 는 요청한 프로세스를 재우고 다른 task 를 돌린다",
  "def": "When the device is finished, wake the process waiting for I/O by interrupt",
  "src": "18강 p.11"
 },
 "livelock": {
  "term": "livelock",
  "ko": "라이브락",
  "short": "interrupt 가 너무 많이 와서 OS 가 interrupt 처리만 하고 정작 사용자 프로세스는 진행하지 못하는 상태",
  "def": "",
  "src": "OSTEP 36.4 (한국어판 39.4)"
 },
 "interrupt coalescing": {
  "term": "interrupt coalescing",
  "ko": "인터럽트 병합",
  "short": "장치가 interrupt 를 바로 걸지 않고 잠깐 기다려 여러 완료를 한 번의 interrupt 로 묶는다. 처리 비용은 줄고 지연은 늘어난다",
  "def": "",
  "src": "OSTEP 36.4 (한국어판 39.4)"
 },
 "programmed I/O": {
  "term": "programmed I/O",
  "abbr": "PIO",
  "ko": "프로그램 입출력",
  "short": "CPU 가 데이터를 직접 장치로(또는 장치에서) 옮기는 방식. 큰 데이터를 옮기면 CPU 가 그 시간 동안 다른 일을 못 한다",
  "def": "When CPU is involved with the data movement, we refer to it as programmed I/O (PIO)",
  "src": "18강 p.13"
 },
 "direct memory access": {
  "term": "direct memory access",
  "abbr": "DMA",
  "ko": "직접 메모리 접근",
  "short": "메모리와 장치 사이의 복사를 DMA controller 가 맡는다. CPU 는 주소와 크기만 알려 주고, 끝나면 interrupt 를 받는다",
  "def": "Offload some of the work to a special-purpose processor, called a direct-memory-access (DMA) controller",
  "src": "18강 p.14"
 },
 "device driver": {
  "term": "device driver",
  "ko": "장치 드라이버",
  "short": "특정 장치를 다루는 OS 코드. 장치의 세부를 감추고 나머지 OS 에 공통 interface 를 보인다",
  "def": "",
  "src": "18강 p.15, OSTEP 36.7 (한국어판 39.7)"
 },
 "port-mapped I/O": {
  "term": "port-mapped I/O",
  "ko": "포트 사상 입출력",
  "short": "장치 레지스터가 메모리와 따로 있는 port 공간에 있다. x86 의 in · out 같은 전용 privileged 명령어로 닿는다",
  "def": "Uses a special class of CPU instructions designed specifically for performing I/O",
  "src": "18강 p.17"
 },
 "memory-mapped I/O": {
  "term": "memory-mapped I/O",
  "ko": "메모리 사상 입출력",
  "short": "메모리 주소의 한 구간을 장치 레지스터에 배정한다. 보통의 load · store 로 닿고, HW 가 그 접근을 RAM 대신 장치로 보낸다",
  "def": "The hardware makes device registers available as if they were memory locations",
  "src": "18강 p.18"
 },
 "hard disk drive": {
  "term": "hard disk drive",
  "abbr": "HDD",
  "ko": "하드 디스크 드라이브",
  "short": "자기 원판(platter)을 돌리고 arm 끝의 head 로 읽고 쓰는 저장 장치. 기계가 움직여야 해서 느리다",
  "def": "",
  "src": "18강 p.21"
 },
 "platter": {
  "term": "platter",
  "ko": "원판",
  "short": "데이터를 자기적으로 담는 원판. 양면(surface 2개)을 쓰고, spindle 에 꽂혀 함께 돈다",
  "def": "Disks consist of platters, each with two surfaces",
  "src": "18강 p.22"
 },
 "spindle": {
  "term": "spindle",
  "ko": "스핀들 (회전축)",
  "short": "platter 들을 꽂아 일정한 속도(RPM)로 돌리는 축",
  "def": "",
  "src": "18강 p.21~24"
 },
 "read/write head": {
  "term": "read/write head",
  "ko": "읽기/쓰기 헤드",
  "short": "arm 끝에 달려 surface 위를 떠서 지나며 bit 를 읽고 쓴다. 모든 head 는 함께 움직인다",
  "def": "The read/write head is attached to the end of the arm and flies over the disk surface on a thin cushion of air",
  "src": "18강 p.24"
 },
 "track": {
  "term": "track",
  "ko": "트랙",
  "short": "surface 위의 동심원 하나. sector 들로 나뉜다",
  "def": "Each surface consists of concentric rings called tracks",
  "src": "18강 p.22"
 },
 "sector": {
  "term": "sector",
  "ko": "섹터",
  "short": "track 을 나눈 조각. disk 가 한 번에 읽고 쓰는 단위이고, sector 사이에는 gap 이 있다",
  "def": "Each track consists of sectors separated by gaps",
  "src": "18강 p.22"
 },
 "cylinder": {
  "term": "cylinder",
  "ko": "실린더",
  "short": "모든 surface 에서 같은 반지름에 있는 track 들의 모음. head 를 움직이지 않고 읽을 수 있는 범위다",
  "def": "Aligned tracks form a cylinder",
  "src": "18강 p.23"
 },
 "seek time": {
  "term": "seek time",
  "ko": "탐색 시간",
  "short": "arm 을 움직여 head 를 목표 sector 가 있는 cylinder 위에 놓는 시간. 보통 3 ~ 9 ms",
  "def": "Time to position heads over cylinder containing target sector",
  "src": "18강 p.27"
 },
 "rotational latency": {
  "term": "rotational latency",
  "ko": "회전 지연",
  "short": "목표 sector 의 첫 bit 가 head 아래로 올 때까지 기다리는 시간. 평균은 반 바퀴다",
  "def": "Time waiting for first bit of target sector to pass under r/w head",
  "src": "18강 p.27"
 },
 "transfer time": {
  "term": "transfer time",
  "ko": "전송 시간",
  "short": "목표 sector 의 bit 를 읽는 시간. 한 바퀴 시간 ÷ track 당 sector 수다",
  "def": "Time to read the bits in the target sector",
  "src": "18강 p.27"
 },
 "RPM": {
  "term": "rotations per minute",
  "abbr": "RPM",
  "ko": "분당 회전 수",
  "short": "platter 가 1분에 도는 바퀴 수. 한 바퀴 시간은 60 ÷ RPM 초다",
  "def": "",
  "src": "18강 p.27~28"
 },
 "logical block": {
  "term": "logical block",
  "ko": "논리 블록",
  "short": "disk 가 OS 에 보이는 번호 붙은 블록(0, 1, 2, …). disk controller 가 이를 (surface, track, sector) 로 바꾼다",
  "def": "The set of available sectors is modeled as a sequence of b-sized logical blocks (0, 1, 2, ...)",
  "src": "18강 p.29"
 },
 "disk controller": {
  "term": "disk controller",
  "ko": "디스크 컨트롤러",
  "short": "disk 안의 하드웨어 · 펌웨어. logical block 번호를 실제 sector 위치로 바꾸고, bad sector 를 다른 sector 로 옮긴다",
  "def": "Maintained by hardware/firmware device called disk controller",
  "src": "18강 p.29"
 },
 "bad sector": {
  "term": "bad sector",
  "ko": "불량 섹터",
  "short": "쓸 수 없게 된 sector. 그 logical block 은 성한 sector 로 다시 대응시킨다(remap). 이웃이 아니게 되어 느려질 수 있다",
  "def": "Remap few logical blocks on bad sectors to healthy sectors",
  "src": "18강 p.30"
 },
 "disk scheduling": {
  "term": "disk scheduling",
  "ko": "디스크 스케줄링",
  "short": "I/O queue 에 쌓인 요청 중 다음에 처리할 것을 고른다. 목표는 arm 의 이동(seek)을 줄이는 것이다",
  "def": "OS chooses pending requests to service next, in terms of maximizing I/O performance",
  "src": "18강 p.33"
 },
 "FCFS": {
  "term": "First-Come and First-Served",
  "abbr": "FCFS",
  "ko": "선착순",
  "short": "요청을 온 순서대로 처리한다. 가장 간단하지만 arm 이 멀리 오가기 쉽다",
  "def": "First-Come and First-Served (FCFS) is the simplest algorithm",
  "src": "18강 p.35"
 },
 "SSTF": {
  "term": "Shortest Seek Time First",
  "abbr": "SSTF",
  "ko": "최소 탐색 시간 우선",
  "short": "지금 head 위치에서 가장 가까운 요청부터 처리한다. SJF 와 비슷해서 먼 요청이 starvation 할 수 있다",
  "def": "Shortest Seek Time First (SSTF) selects the request with the minimum seek time from the current head position",
  "src": "18강 p.36"
 },
 "starvation": {
  "term": "starvation",
  "ko": "기아",
  "short": "어떤 요청이 다른 요청에 계속 밀려 끝없이 처리되지 못하는 상태",
  "def": "SSTF scheduling is a form of SJF scheduling; may cause starvation of some requests",
  "src": "18강 p.36"
 },
 "SCAN": {
  "term": "SCAN",
  "abbr": "elevator algorithm",
  "ko": "스캔 (엘리베이터 알고리즘)",
  "short": "arm 이 한쪽 끝에서 반대쪽 끝까지 가며 처리하고, 끝에서 방향을 바꿔 돌아오며 처리한다",
  "def": "The disk arm starts at one end of the disk and moves toward the other end, servicing requests until it gets to the other end of the disk",
  "src": "18강 p.37"
 },
 "LOOK": {
  "term": "LOOK",
  "ko": "룩",
  "short": "SCAN 과 같지만 disk 끝까지 가지 않고 그 방향의 마지막 요청에서 방향을 바꾼다",
  "def": "",
  "src": "OSTEP 37.5 (한국어판 40.5)"
 },
 "C-SCAN": {
  "term": "Circular SCAN",
  "abbr": "C-SCAN",
  "ko": "순환 스캔",
  "short": "한 방향으로만 처리한다. 끝에 닿으면 처리 없이 처음으로 돌아가 다시 같은 방향으로 간다. 대기 시간이 고르다",
  "def": "When it reaches the other end, however, it immediately returns to the beginning of the disk, without servicing any requests on the return trip",
  "src": "18강 p.39"
 },
 "RAID": {
  "term": "Redundant Array of Inexpensive Disks",
  "abbr": "RAID",
  "ko": "레이드",
  "short": "disk 여러 개를 함께 써서 더 빠르고, 크고, 믿을 만한 disk 하나처럼 보이게 한다",
  "def": "Use multiple disks in concert to build a faster, bigger, and more reliable disk system",
  "src": "18강 p.42"
 },
 "striping": {
  "term": "striping",
  "ko": "스트라이핑 (나눠 담기)",
  "short": "연속된 block 을 여러 disk 에 번갈아 나눠 담는다. 여러 disk 를 동시에 써서 빠르다. RAID 0 의 방식이다",
  "def": "RAID 0 splits (\"stripes\") data evenly across two or more disks",
  "src": "18강 p.44"
 },
 "mirroring": {
  "term": "mirroring",
  "ko": "미러링 (복제)",
  "short": "같은 data 를 여러 disk 에 똑같이 담는다. 하나가 남아 있으면 data 를 잃지 않는다. RAID 1 의 방식이다",
  "def": "RAID 1 consists of an exact copy (or mirror) of a set of data on two or more disks",
  "src": "18강 p.46"
 },
 "parity block": {
  "term": "parity block",
  "ko": "패리티 블록",
  "short": "같은 stripe 의 data block 들을 XOR 한 block. data block 하나가 사라지면 나머지와 XOR 해 되살린다",
  "def": "XOR (101, 010, 011) = 100",
  "src": "18강 p.48~49"
 },
 "small-write problem": {
  "term": "small-write problem",
  "ko": "작은 쓰기 문제",
  "short": "RAID 4 에서 작은 쓰기마다 parity disk 를 읽고 써야 해서, 쓰기가 parity disk 하나에 몰려 병목이 된다",
  "def": "",
  "src": "OSTEP 38.6 (한국어판 41.6)"
 },
 "distributed parity": {
  "term": "distributed parity",
  "ko": "분산 패리티",
  "short": "parity block 을 stripe 마다 다른 disk 에 돌려 놓는다. parity disk 병목이 없어 무작위 쓰기가 빠르다. RAID 5 의 방식이다",
  "def": "block-level striping with distributed parity – unlike in RAID 4, parity information is distributed among the drives",
  "src": "18강 p.50"
 },
 "stripe": {
  "term": "stripe",
  "ko": "스트라이프",
  "short": "각 disk 에서 같은 위치(offset)에 있는 block 들의 한 줄. parity 는 stripe 단위로 계산한다",
  "def": "",
  "src": "OSTEP 38.4 (한국어판 41.4)"
 },
 "storage virtualization": {
  "term": "storage virtualization",
  "ko": "저장장치의 가상화",
  "short": "여러 저장 매체를 file 과 directory 라는 같은 논리적 모습으로 보이게 하는 것. CPU · 메모리의 가상화와 같은 생각이다",
  "def": "OS provides a virtualized logical view of information stored on various storage media (e.g., tapes, CD-ROM, HDDs, and SSDs)",
  "src": "19강 p.3"
 },
 "file": {
  "term": "file",
  "ko": "파일",
  "short": "읽고 쓸 수 있는 바이트의 선형 배열. 내용은 만든 사람이 정하고, 저수준 이름은 inode 번호다",
  "def": "File: A linear array of bytes, each of which you can read or write",
  "src": "19강 p.3"
 },
 "directory": {
  "term": "directory",
  "ko": "디렉터리",
  "short": "(사람이 읽는 이름, inode",
  "def": "Directory: A special file that is a collection of files and other directories",
  "src": "19강 p.3"
 },
 "inode number": {
  "term": "inode number",
  "ko": "아이노드 번호",
  "short": "file 과 directory 의 저수준 이름. pid 처럼 번호로 file 을 가리킨다. 한 file system 안에서만 유일하다",
  "def": "It is often referred to as its inode number (similar to pid)",
  "src": "19강 p.3"
 },
 "abstraction": {
  "term": "abstraction",
  "ko": "추상화",
  "short": "p.5 에서 물리 disk 여러 개를 logical block 번호 하나의 배열(0 ~ N)로 보이게 하는 층",
  "def": "",
  "src": "19강 p.5"
 },
 "virtualization": {
  "term": "virtualization",
  "ko": "가상화",
  "short": "p.5 에서 logical block 들을 이름 붙은 file 과 directory 로 보이게 하는 층",
  "def": "",
  "src": "19강 p.5"
 },
 "root directory": {
  "term": "root directory",
  "ko": "루트 디렉터리",
  "short": "계층의 맨 위 directory. 이름은 글자 하나 '/' 다. 절대 경로는 여기서 시작한다",
  "def": "Everything starts in the directory called root whose name is the single character '/'",
  "src": "19강 p.5"
 },
 "absolute pathname": {
  "term": "absolute pathname",
  "ko": "절대 경로",
  "short": "'/' 로 시작하는 경로. root directory 에서 출발해 해석한다. 예: /home/dgist/file1",
  "def": "Absolute pathname: /home/dgist/file1",
  "src": "19강 p.6"
 },
 "relative pathname": {
  "term": "relative pathname",
  "ko": "상대 경로",
  "short": "'/' 로 시작하지 않는 경로. 프로세스의 working directory 에서 출발해 해석한다. 예: dgist/file1",
  "def": "Relative pathname: dgist/file1",
  "src": "19강 p.6"
 },
 "working directory": {
  "term": "working directory",
  "abbr": "current working directory",
  "ko": "작업 디렉터리",
  "short": "프로세스마다 하나씩 있는 기준 directory. 상대 경로는 모두 여기서 해석한다. current working directory 라고도 한다",
  "def": "This is a directory from which all relative pathnames are interpreted",
  "src": "19강 p.6"
 },
 "home directory": {
  "term": "home directory",
  "ko": "홈 디렉터리",
  "short": "로그인했을 때 working directory 가 되는 사용자의 directory. cd ~ 로 돌아간다",
  "def": "When we log in, the working directory is set to our home directory",
  "src": "19강 p.6"
 },
 "owner": {
  "term": "owner",
  "ko": "소유자",
  "short": "file 을 소유한 사용자. 그 file 의 권한을 정할 수 있다. 권한 9칸 중 user 칸이 소유자의 권한이다",
  "def": "Each file is owned by a particular user",
  "src": "19강 p.11"
 },
 "permission bits": {
  "term": "permission bits",
  "abbr": "mode",
  "ko": "권한 비트",
  "short": "user · group · others 마다 read · write · execute 를 허용하는지 적은 9칸. 묶음마다 r = 4, w = 2, x = 1 을 더해 8진수 세 자리(예: 751)로 쓴다",
  "def": "Determine how different users can access a file",
  "src": "19강 p.12~13"
 },
 "superuser": {
  "term": "superuser",
  "ko": "슈퍼유저 (관리자)",
  "short": "권한 비트와 상관없이 어떤 file 이든 다룰 수 있는 관리자. Unix 의 root 계정이다",
  "def": "Superuser (or administrator) is able to manipulate any file regardless of the read, write or execute",
  "src": "19강 p.12"
 },
 "file descriptor": {
  "term": "file descriptor",
  "abbr": "fd",
  "ko": "파일 디스크립터",
  "short": "open 이 돌려주는 작은 정수. 프로세스의 fd 표에서 쓰이지 않는 가장 작은 번호다. 0 · 1 · 2 는 표준 입력 · 출력 · 오류다",
  "def": "A File descriptor is an integer, and is used to access files",
  "src": "19강 p.15, p.21"
 },
 "current offset": {
  "term": "current offset",
  "abbr": "file offset",
  "ko": "현재 오프셋",
  "short": "열린 file 마다 kernel 이 기억하는 위치. 다음 read · write 가 여기서 시작한다. N 바이트를 읽거나 쓰면 N 이 더해지고, lseek 로 직접 바꾼다. 14강의 주소 offset 과는 다른 뜻이다",
  "def": "Determine where the next read or write will begin reading from or writing to within the file",
  "src": "19강 p.22"
 },
 "lseek": {
  "term": "lseek",
  "ko": "오프셋 옮기기 system call",
  "short": "열린 file 의 current offset 을 정한다. SEEK_SET 은 k, SEEK_CUR 는 현재 + k, SEEK_END 는 file 크기 + k 로 둔다. kernel 메모리의 변수만 바꾸고 disk seek 는 하지 않는다",
  "def": "Position the file offset to a particular location within the file",
  "src": "19강 p.23"
 },
 "strace": {
  "term": "strace",
  "ko": "system call 추적 도구",
  "short": "프로그램이 부르는 system call 과 그 인자 · 반환값을 차례로 찍어 주는 도구. system-call trace 의 줄임말이다",
  "def": "We can use strace to trace the system calls made by a program",
  "src": "19강 p.19~20"
 },
 "rename": {
  "term": "rename",
  "ko": "이름 바꾸기 system call",
  "short": "rename(old, new). directory 항목의 이름만 바꾸고 inode 와 data 는 그대로 둔다. crash 에 대해 atomic 하다: 옛 이름이나 새 이름 중 하나만 남는다",
  "def": "It is implemented as an atomic call",
  "src": "19강 p.24"
 },
 "fsync": {
  "term": "fsync",
  "ko": "즉시 기록 system call",
  "short": "fsync(fd). 메모리에 모아 둔 그 file 의 dirty data 를 disk 로 내리고, 다 쓴 뒤에 돌아온다. 새로 만든 file 이면 directory 도 fsync 해야 이름까지 남는다",
  "src": "19강 p.24, OSTEP 42.6"
 },
 "metadata": {
  "term": "metadata",
  "ko": "메타데이터",
  "short": "file 의 내용이 아니라 file 에 관한 정보. 크기 · inode 번호 · 권한 · link 수 · 소유자 · 시각 등이다. stat · fstat 으로 읽는다",
  "def": "Metadata is information about each file",
  "src": "19강 p.25"
 },
 "inode": {
  "term": "inode",
  "ko": "아이노드",
  "short": "file 하나의 metadata(크기 · 권한 · 소유자 · 시각 · data block 위치)를 담은 disk 위의 구조체. inode 번호는 이 구조체를 찾는 번호이고, 둘은 다르다. file 이름은 inode 에 없다",
  "def": "File system keeps this type of information in an inode structure in the disk",
  "src": "19강 p.26"
 },
 "unlink": {
  "term": "unlink",
  "ko": "이름 떼기 system call",
  "short": "directory 에서 이름 항목 하나를 뗀다. rm 이 부른다. 그 inode 를 가리키는 이름이 더 없고 열고 있는 프로세스도 없을 때 inode 와 data 가 지워진다",
  "def": "rm call unlink() to remove a file",
  "src": "19강 p.27, p.35~36"
 },
 "dirent": {
  "term": "struct dirent",
  "ko": "directory 항목 구조체",
  "short": "readdir 가 돌려주는 directory 항목 하나. d_name(이름) · d_ino(inode 번호) · d_off · d_reclen · d_type 이 있다. 크기나 권한은 없어서 stat 으로 따로 얻는다",
  "def": "The information available within struct dirent",
  "src": "19강 p.29"
 },
 "hard link": {
  "term": "hard link",
  "ko": "하드 링크",
  "short": "link(old, new) · ln 으로 만든, 같은 inode 번호를 가리키는 또 하나의 이름. file 을 복사하지 않고 Links 가 1 늘어난다. 원래 이름과 차이가 없다. 다른 partition 의 file 과 directory 에는 만들 수 없다",
  "def": "Create another way to refer to the same file",
  "src": "19강 p.32~34, p.37"
 },
 "reference count": {
  "term": "reference count",
  "abbr": "link count",
  "ko": "참조 횟수 (연결 횟수)",
  "short": "한 inode 에 이어진 이름의 수. stat 의 Links(st_nlink)다. unlink 하면 1 줄고, 0 이 되면 file system 이 inode 와 data block 을 해제한다",
  "def": "Track how many different file names have been linked to this inode",
  "src": "19강 p.35~36"
 },
 "symbolic link": {
  "term": "symbolic link",
  "abbr": "soft link",
  "ko": "심볼릭 링크",
  "short": "ln -s 로 만든, 대상의 경로를 data 로 담은 별개의 file. 세 번째 종류의 file 이고 크기는 경로의 바이트 수다. 대상의 Links 를 늘리지 않으며 다른 partition 도 가리킬 수 있다",
  "def": "Symbolic links are a third type the file system knows about",
  "src": "19강 p.37~39"
 },
 "dangling reference": {
  "term": "dangling reference",
  "ko": "허상 참조",
  "short": "symbolic link 가 담은 경로의 file 이 지워져 아무것도 가리키지 않는 상태. 열면 No such file or directory 오류가 난다",
  "def": "When remove a original file, symbolic link points nothing",
  "src": "19강 p.40"
 },
 "data region": {
  "term": "data region",
  "ko": "데이터 영역",
  "short": "file 의 내용이 놓이는 block 영역. directory 내용과 간접 index block 도 이 영역에서 할당할 수 있다",
  "def": "Reserve data region to store “user data”",
  "src": "20강 p.4, OSTEP 40.2~40.3 (한국어판 43.2~43.3)"
 },
 "inode table": {
  "term": "inode table",
  "ko": "아이노드 테이블",
  "short": "disk 위의 고정 크기 inode 배열. vsfs 는 inode 번호로 이 배열 안의 주소를 계산한다",
  "def": "This holds an array of on-disk inodes",
  "src": "20강 p.5, p.9"
 },
 "bitmap": {
  "term": "bitmap",
  "ko": "비트맵",
  "short": "객체마다 bit 하나를 대응시킨 배열. 이 강의는 0을 free, 1을 in-use 로 쓴다",
  "def": "Use a bitmap, each bit indicates free (‘0’) or in-use (‘1’)",
  "src": "20강 p.6"
 },
 "inode bitmap": {
  "term": "inode bitmap",
  "ko": "아이노드 비트맵",
  "short": "inode 하나당 bit 하나로 사용 여부를 나타내는 배열. inode table 의 block 하나당 bit 하나가 아니다. 이 강의에서 0 은 free, 1 은 allocated 다",
  "src": "20강 p.6~7, OSTEP 40.2 (한국어판 43.2), 21강 p.8(FFS 는 그룹마다 둔다)"
 },
 "data bitmap": {
  "term": "data bitmap",
  "ko": "데이터 비트맵",
  "short": "data region 의 block 하나당 bit 하나로 사용 여부를 나타내는 배열",
  "src": "20강 p.6~7, OSTEP 40.2 (한국어판 43.2), 21강 p.8(FFS 는 그룹마다 둔다)"
 },
 "superblock": {
  "term": "superblock",
  "ko": "슈퍼블록",
  "short": "파일 시스템 전체의 inode 수, inode table 시작 위치 같은 배치 정보를 저장한다. mount 때 먼저 읽는다. FFS 는 손상에 대비해 그룹마다 복사본을 둔다(21강 p.8)",
  "def": "Superblock contains the information for particular file system",
  "src": "20강 p.8, 21강 p.8"
 },
 "direct pointer": {
  "term": "direct pointer",
  "ko": "직접 포인터",
  "short": "inode 에서 file 의 data block 을 직접 가리키는 disk block pointer",
  "src": "20강 p.12, OSTEP 40.3 (한국어판 43.3)"
 },
 "indirect pointer": {
  "term": "indirect pointer",
  "ko": "간접 포인터",
  "short": "data block pointer 들이 들어 있는 index block 을 가리키는 pointer",
  "def": "Indirect pointer points to a block that contains more pointers",
  "src": "20강 p.14"
 },
 "double indirect pointer": {
  "term": "double indirect pointer",
  "ko": "이중 간접 포인터",
  "short": "간접 block 들을 가리키는 pointer 들의 block 을 가리킨다. data 에 도달하려면 index block 두 층을 거친다",
  "def": "Double indirect pointer points to a block of indirect-block pointers",
  "src": "20강 p.15"
 },
 "triple indirect pointer": {
  "term": "triple indirect pointer",
  "ko": "삼중 간접 포인터",
  "short": "data 에 도달하기까지 index block 세 층을 거치는 pointer. 큰 file 의 표현 범위를 늘린다",
  "src": "20강 p.13, OSTEP 40.3 (한국어판 43.3)"
 },
 "multi-level index": {
  "term": "multi-level index",
  "ko": "멀티 레벨 인덱스",
  "short": "inode 의 direct pointer 와 여러 깊이의 indirect pointer 를 결합한 file block 색인. 작은 file 의 빠른 접근과 큰 file 의 표현을 함께 지원한다",
  "src": "20강 p.13~17, OSTEP 40.3 (한국어판 43.3)"
 },
 "journaling": {
  "term": "journaling",
  "ko": "저널링",
  "short": "원래 위치를 덮어쓰기 전에 변경 기록을 영속적인 log 에 남겨 crash 뒤 복구에 쓰는 기법",
  "src": "22강 p.19~21, OSTEP 42.3 (한국어판 45.3)"
 },
 "write-ahead logging": {
  "term": "write-ahead logging",
  "abbr": "WAL",
  "ko": "미리 쓰기 로깅",
  "short": "자료구조를 원래 위치에서 덮어쓰기 전에 복구에 필요한 기록을 log 에 안전하게 남기는 원칙",
  "def": "Before overwriting the structures in place, first write down a little note describing what you are about to do",
  "src": "22강 p.20, OSTEP 42.3 (한국어판 45.3)"
 },
 "journal": {
  "term": "journal",
  "abbr": "log",
  "ko": "저널",
  "short": "변경 기록을 저장하는 영속 영역. 같은 파일 시스템 partition 내부나 다른 partition 또는 장치에 둘 수 있다",
  "src": "22강 p.20~21, OSTEP 42.3 (한국어판 45.3)"
 },
 "data journaling": {
  "term": "data journaling",
  "ko": "데이터 저널링",
  "short": "metadata 와 사용자 data 를 모두 journal 에 먼저 기록하고 commit 뒤 원래 위치에 반영하는 방식",
  "src": "22강 p.22~29, OSTEP 42.3 (한국어판 45.3)"
 },
 "transaction identifier": {
  "term": "transaction identifier",
  "abbr": "TID",
  "ko": "트랜잭션 식별자",
  "short": "transaction 을 구별하는 식별자. 예제의 TxB 와 TxE 에 같은 값이 들어간다",
  "def": "It contains some kind of transaction identifier (TID)",
  "src": "22강 p.23"
 },
 "transaction begin block": {
  "term": "transaction begin block",
  "abbr": "TxB",
  "ko": "트랜잭션 시작 블록",
  "short": "transaction 의 시작을 표시하고 TID 를 담는 journal 블록. 보충(OSTEP 42.3 / 한국어판 45.3): 갱신할 블록들의 최종 위치 정보도 담는다",
  "src": "22강 p.23, OSTEP 42.3 (한국어판 45.3)"
 },
 "transaction end block": {
  "term": "transaction end block",
  "abbr": "TxE",
  "ko": "트랜잭션 종료 블록",
  "short": "transaction 의 끝과 TID 를 표시하는 블록. 앞선 journal 쓰기의 영속 완료 뒤 이를 안전하게 기록하면 commit 된다",
  "def": "Marker of the end of this transaction",
  "src": "22강 p.23,28~29, OSTEP 42.3 (한국어판 45.3)"
 },
 "physical logging": {
  "term": "physical logging",
  "ko": "물리 로깅",
  "short": "최종 위치에 쓸 블록의 내용 자체를 journal 에 기록하는 방식. 명령만 기록하는 logical logging 과 구별한다",
  "def": "The middle three blocks just contain the exact content of the blocks themselves",
  "src": "22강 p.23, OSTEP 42.3 (한국어판 45.3)"
 },
 "checkpointing": {
  "term": "checkpointing",
  "abbr": "checkpoint",
  "ko": "체크포인팅",
  "short": "journal 에 안전하게 commit 된 변경을 파일 시스템의 원래 위치에 반영하는 과정",
  "src": "22강 p.24~25,29, OSTEP 42.3 (한국어판 45.3)"
 },
 "journal commit": {
  "term": "journal commit",
  "ko": "저널 커밋",
  "short": "TxB 와 갱신 블록들의 영속 완료 뒤 TxE 를 영속적으로 기록하여 transaction 의 완료를 확정하는 단계",
  "src": "22강 p.28~29, OSTEP 42.3 (한국어판 45.3)"
 },
 "redo logging": {
  "term": "redo logging",
  "ko": "재실행 로깅",
  "short": "crash 뒤 journal 의 commit 된 새 블록 내용들을 원래 위치에 다시 써서 복구하는 방식",
  "src": "22강 p.30, OSTEP 42.3 (한국어판 45.3)"
 },
 "replay": {
  "term": "replay",
  "ko": "재생",
  "short": "복구 때 journal 에 commit 된 transaction 의 갱신 내용을 home location 에 다시 반영하는 동작",
  "def": "Transactions are replayed",
  "src": "22강 p.30, OSTEP 42.3 (한국어판 45.3)"
 },
 "crash consistency": {
  "term": "crash consistency",
  "ko": "크래시 일관성",
  "short": "전력 손실이나 시스템 crash 로 여러 block 쓰기의 일부만 남아도, 재시작 뒤 file system 자료 구조를 일관된 상태로 유지·복원하는 문제. metadata 일치와 사용자 내용 보존은 구분한다",
  "src": "22강 p.3~12, OSTEP 42.1절 (한국어판 45.1절)"
 },
 "atomicity": {
  "term": "atomicity",
  "ko": "원자성",
  "short": "여러 변경의 중간 상태가 최종 결과로 남지 않고, 연산 전체가 반영되거나 반영되지 않은 것처럼 보이는 성질. 여기서는 일관된 file system 상태 사이의 전환에 요구한다",
  "def": "What we’d like to do ideally is move the file system from one consistent state to another atomically",
  "src": "22강 p.12, OSTEP 42.1절 (한국어판 45.1절)"
 },
 "space leak": {
  "term": "space leak",
  "ko": "공간 누수",
  "short": "할당 bitmap 에서는 사용 중이지만 어떤 inode 도 참조하지 않아 재사용할 수 없는 block 이 남은 상태. append 예제의 Case 1c 와 2c 에 해당한다",
  "src": "22강 p.9·11, OSTEP 42.1절 (한국어판 45.1절)"
 },
 "file system checker": {
  "term": "file system checker",
  "abbr": "fsck",
  "ko": "파일 시스템 검사기",
  "short": "file system metadata 의 불일치를 찾아 수정하는 Unix 도구. 이 강의에서는 mount 전 활동이 멈춘 상태에서 실행한다. 잃은 사용자 내용을 모두 복원하는 도구는 아니다",
  "def": "fsck is a Unix tool for finding inconsistencies and repairing them",
  "src": "22강 p.14~18, OSTEP 42.2절 (한국어판 45.2절)"
 },
 "circular log": {
  "term": "circular log",
  "ko": "환형 로그",
  "short": "끝에 도달하면 앞 공간을 다시 쓰는 유한 log. transaction 의 checkpoint 가 완료된 뒤 log 공간을 해제하여 재사용한다",
  "src": "22강 p.31~34, OSTEP 42.3절 (한국어판 45.3절)"
 },
 "journal superblock": {
  "term": "journal superblock",
  "ko": "저널 슈퍼블록",
  "short": "journal 의 oldest · newest transaction 경계를 기록해 복구에 필요한 log 범위와 재사용 가능한 공간을 구분하는 구조. file system 전체의 superblock 과 구별한다",
  "def": "Mark the oldest and newest transactions in the log",
  "src": "22강 p.33~34, OSTEP 42.3절 (한국어판 45.3절)"
 },
 "metadata journaling": {
  "term": "metadata journaling",
  "ko": "메타데이터 저널링",
  "short": "metadata 만 journal 에 기록하고 file data 는 최종 위치에 쓰는 방식. ordered 와 writeback 은 관련 data 쓰기에 부과하는 순서 조건이 다르다",
  "src": "22강 p.35, OSTEP 42.3절 (한국어판 45.3절)"
 },
 "ordered mode": {
  "term": "ordered mode",
  "abbr": "ordered journaling, ordered",
  "ko": "정렬된 저널링 모드",
  "short": "metadata 만 journal 에 기록한다. 관련 data 의 최종 위치 쓰기와 journal metadata 쓰기가 모두 완료된 뒤 commit 한다. 슬라이드는 data 를 먼저 완료하는 순서로 설명한다",
  "src": "22강 p.35, OSTEP 42.3절 (한국어판 45.3절 · 메타데이터 저널링)"
 },
 "writeback mode": {
  "term": "writeback mode",
  "abbr": "writeback, Unordered",
  "ko": "쓰기 순서를 강제하지 않는 저널링 모드",
  "short": "metadata 만 journal 에 기록하되 file data 의 최종 위치 쓰기와 metadata commit 사이에 선후 조건을 두지 않는 모드. 복구 후 metadata 가 일관되어도 새 data 대신 옛 block 내용이 보일 수 있다",
  "src": "22강 p.35, OSTEP 42.3절 (한국어판 45.3절 · Unordered 모드)"
 },
 "journal mode": {
  "term": "journal mode",
  "abbr": "data journaling",
  "ko": "데이터와 메타데이터 저널링 모드",
  "short": "file data 와 metadata 를 모두 journal 에 먼저 기록한다. commit 뒤 최종 위치로 checkpoint 하므로 두 종류의 내용 블록을 각각 두 번 쓴다",
  "src": "22강 p.35, OSTEP 42.3절 (한국어판 45.3절)"
 },
 "positioning cost": {
  "term": "positioning cost",
  "ko": "위치 잡기 비용",
  "short": "HDD 에서 읽거나 쓸 위치에 head 를 맞추는 비용. seek 와 rotational latency 를 포함한다. 전송 시간과 구분한다",
  "src": "21강 p.3, OSTEP 41.1 (한국어판 44.1)"
 },
 "file fragmentation": {
  "term": "file fragmentation",
  "abbr": "non-contiguous",
  "ko": "파일 단편화",
  "short": "한 file 의 data block 이 여러 물리 구간으로 흩어진 상태. 논리적 순차 읽기에도 구간 사이를 건너뛰게 된다. 빈 공간 총량이 충분해도 생길 수 있다",
  "src": "21강 p.4, OSTEP 41.1 (한국어판 44.1)"
 },
 "FFS": {
  "term": "Fast File System",
  "abbr": "FFS",
  "ko": "고속 파일 시스템",
  "short": "UC Berkeley 에서 설계한 file system. 기존 API 를 유지하면서 disk 특성을 반영한 자료 구조와 배치 정책으로 성능을 개선한다",
  "src": "21강 p.5, OSTEP 41.2 (한국어판 44.2)"
 },
 "cylinder group": {
  "term": "cylinder group",
  "ko": "실린더 그룹",
  "short": "이웃한 여러 cylinder 를 묶은 FFS 의 배치 단위. 각 그룹에 superblock 사본, inode bitmap, data bitmap, inode 와 data 영역을 둔다. 관련 항목을 가까이 배치하는 데 쓴다",
  "def": "FFS aggregates N consecutive cylinders into a cylinder group",
  "src": "21강 p.6~8, OSTEP 41.3 (한국어판 44.3)"
 },
 "block group": {
  "term": "block group",
  "ko": "블록 그룹",
  "short": "disk 의 block 들을 나눈 배치 단위. 현대 파일 시스템에서 cylinder group 에 대응하는 이름이며 물리 cylinder 의 모양을 전제로 하지 않는다",
  "src": "21강 p.6~8, OSTEP 41.3 (한국어판 44.3)"
 },
 "name-based locality": {
  "term": "name-based locality",
  "ko": "이름 기반 지역성",
  "short": "같은 directory 등 이름 공간에서 가까운 file 을 이어서 접근하는 경향. FFS 는 같은 directory 의 file 을 같은 group 에 두어 이 경향을 활용한다",
  "src": "21강 p.9~12, OSTEP 41.4 (한국어판 44.4)"
 },
 "directory entry": {
  "term": "directory entry",
  "ko": "디렉터리 항목",
  "short": "directory data에 들어 있는 이름과 inode 번호의 대응. inode 자체나 file data와 다르다",
  "src": "20강 p.18, OSTEP 40.4 (한국어판 43.4)"
 },
 "record length": {
  "term": "record length",
  "abbr": "reclen",
  "ko": "레코드 길이",
  "short": "보충(OSTEP 40.4): 항목이 차지하도록 예약한 공간의 길이. OSTEP 40.4의 간략 표에서는 이름 공간과 남은 공간의 합이며, 고정 metadata 필드 크기는 표에 주어지지 않는다",
  "src": "OSTEP 40.4 (한국어판 43.4)"
 },
 "string length": {
  "term": "string length",
  "abbr": "strlen",
  "ko": "문자열 길이",
  "short": "보충(OSTEP 40.4): OSTEP directory 간략 표의 strlen은 NUL을 포함한 이름 바이트 수다. NUL을 제외하는 C strlen()의 반환값과 구분한다",
  "src": "OSTEP 40.4 (한국어판 43.4), 20강 p.18의 NUL 포함 길이와 대응"
 },
 "access path": {
  "term": "access path",
  "abbr": "access methods",
  "ko": "실행 흐름",
  "short": "open · read · write 같은 요청을 처리하려고 inode · directory data · bitmap · file data를 찾아가는 과정",
  "src": "20강 p.19~23, OSTEP 40.6 (한국어판 43.6)"
 },
 "allocating write": {
  "term": "allocating write",
  "ko": "블록을 할당하는 쓰기",
  "short": "새 data block을 할당하는 write. 단순 무캐시 모델에서 inode 읽기·쓰기, data bitmap 읽기·쓰기, data 쓰기로 5 I/O가 든다",
  "src": "20강 p.22~23, OSTEP 40.6 (한국어판 43.6)"
 },
 "unified page cache": {
  "term": "unified page cache",
  "ko": "일원화된 페이지 캐시",
  "short": "file system의 cache와 virtual memory의 page 관리를 통합하여 필요에 따라 메모리를 동적으로 나눠 쓰는 방식",
  "src": "20강 p.24, OSTEP 40.7 (한국어판 43.7)"
 },
 "write buffering": {
  "term": "write buffering",
  "ko": "쓰기 버퍼링",
  "short": "쓰기 결과를 메모리에 모아 두었다가 storage에 반영하는 방식. 중복 쓰기 병합과 I/O scheduling으로 비용을 줄이지만, 반영 전 crash에는 갱신을 잃을 수 있다",
  "src": "20강 p.25, OSTEP 40.7 (한국어판 43.7)"
 },
 "durability": {
  "term": "durability",
  "ko": "영속성",
  "short": "완료한 갱신이 전원 상실 뒤에도 남는 성질. write나 close의 성공만으로 보장되지 않으며 fsync 같은 동기화가 필요하다",
  "src": "20강 p.25, OSTEP 40.7 (한국어판 43.7)"
 },
 "path distance": {
  "term": "path distance",
  "ko": "경로 간 거리",
  "short": "연속한 두 file 접근의 이름 공간 관계를 잰다. 같은 file 은 0, 같은 directory 의 다른 file 은 1, 형제 directory 의 file 은 2다. 공통 조상까지 올라가는 깊이로 읽으며 disk seek 거리나 I/O 수가 아니다",
  "src": "21강 p.13~14, OSTEP 41.5 (한국어판 44.5)"
 },
 "large-file exception": {
  "term": "large-file exception",
  "ko": "대용량 파일 예외",
  "short": "큰 file 이 한 group 을 독점하지 않도록 chunk 를 다른 group 에 분산한다. 첫 12 direct data block 은 inode group 에 두고 이후 indirect data chunk 는 다른 group 에 놓는다",
  "src": "21강 p.15~17, OSTEP 41.6 (한국어판 44.6)"
 },
 "chunk": {
  "term": "chunk",
  "ko": "청크",
  "short": "큰 file 을 나누어 배치하고 전송하는 덩어리. 충분한 data 를 한 번에 전송하면 chunk 사이 positioning 비용의 비중을 줄일 수 있다",
  "src": "21강 p.15~17, OSTEP 41.6 (한국어판 44.6)"
 },
 "amortization": {
  "term": "amortization",
  "ko": "분할 상환",
  "short": "한 번의 고정 overhead 뒤에 더 많은 작업을 하여 단위 작업량당 비용을 낮춘다. 큰 chunk 의 전송으로 positioning 비용을 나누어 부담하는 것이 예다",
  "def": "Amortization: reducing overhead by doing more work",
  "src": "21강 p.15, OSTEP 41.6 (한국어판 44.6)"
 },
 "extent": {
  "term": "extent",
  "ko": "익스텐트",
  "short": "file logical 시작 block, device 시작 block, 길이로 연속 매핑을 나타내는 record. 긴 연속 구간은 적은 record 로 표현하고 단편화되면 record 수가 늘어난다",
  "def": "Represent contiguous chunks of blocks with an extent",
  "src": "21강 p.20~21"
 },
 "extent tree": {
  "term": "extent tree",
  "ko": "익스텐트 트리",
  "short": "file logical block 위치로 extent 를 찾는 tree. inode 의 root 에서 index 를 따라 leaf 로 내려가 연속 매핑 record 를 찾는다. 슬라이드는 B-tree 처럼 동작한다고 설명한다",
  "def": "Extent tree works like B-tree (and also directory entries)",
  "src": "21강 p.21"
 },
 "FTL": {
  "term": "flash translation layer",
  "abbr": "FTL",
  "ko": "플래시 변환 계층",
  "short": "SSD 내부에서 주소 매핑을 관리하는 층. physical block mapping 을 바꾸므로 file system 이 보는 이웃 block 이 실제 flash 에서도 이웃이라는 보장은 없다",
  "def": "FTL changes the physical block mapping",
  "src": "21강 p.18"
 },
 "preallocation": {
  "term": "preallocation",
  "ko": "사전 할당",
  "short": "file 에 필요한 block 을 미리 확보한다. fallocate() 가 예이며 가능한 한 긴 연속 구간을 확보해 extent 효율을 높인다. data 기록 완료와는 다르다",
  "def": "Preallocate the blocks for a file up-front",
  "src": "21강 p.22"
 },
 "delayed allocation": {
  "term": "delayed allocation",
  "abbr": "delayed block allocation",
  "ko": "지연 할당",
  "short": "구체적인 block 할당을 write() 때가 아니라 page flush 때까지 미룬다. 여러 요청을 합쳐 fragmentation 과 CPU 비용을 줄이고 짧게 살다 사라진 file 의 불필요한 할당을 피한다",
  "def": "Block allocations are postponed to page flush time rather than during the write()",
  "src": "21강 p.23"
 },
 "multiprogramming": {
  "term": "multiprogramming",
  "ko": "멀티프로그래밍",
  "short": "여러 프로세스를 물리 메모리에 함께 올리는 방식. 짧게 번갈아 실행하는 time sharing 과 구분하며, 함께 올리는 것만으로 프로세스 사이의 메모리 보호가 보장되지는 않는다",
  "def": "Load multiple processes in physical memory",
  "src": "13강 p.14"
 },
 "time sharing": {
  "term": "time sharing",
  "ko": "시분할",
  "short": "메모리에 있는 프로세스를 하나씩 잠깐 실행하고 다른 프로세스로 바꾸며 CPU 를 나눠 쓰는 방식. multiprogramming 이 여러 프로세스의 메모리 공존을 가리키는 데 비해 실행을 시간으로 나누는 데 초점을 둔다",
  "src": "13강 p.14"
 },
 "compile time": {
  "term": "compile time",
  "ko": "컴파일 시점",
  "short": "컴파일러가 만든 주소를 그대로 물리 주소로 쓰는 시점의 방식. load time 의 재배치나 execution time 의 매 접근 변환과 달리 가상 주소와 물리 주소가 같아, 같은 주소를 쓰는 프로그램 둘을 함께 올리지 못한다",
  "def": "Addresses generated by a compiler are directly mapped to physical addresses (virtual address = physical address)",
  "src": "13강 p.31~32"
 },
 "execution time": {
  "term": "execution time",
  "ko": "실행 시점",
  "short": "실행 파일의 주소를 고쳐 쓰지 않고, 실행 중 메모리에 접근할 때마다 MMU 가 가상 주소를 물리 주소로 바꾸는 시점. 메모리에 올릴 때 한 번 고치는 load time 과 구분한다",
  "def": "Address translation is performed while executable runs in CPU",
  "src": "13강 p.35~38"
 },
 "ROM": {
  "term": "read-only memory",
  "abbr": "ROM",
  "ko": "읽기 전용 메모리",
  "short": "생산할 때 내용을 기록하는 비휘발성 메모리. 사용자가 한 번 기록하는 PROM 과 구분하며, 펌웨어를 담는 데 쓰인다",
  "def": "Read-only memory (ROM): programmed during production",
  "src": "13강 p.5~7"
 },
 "PROM": {
  "term": "programmable read-only memory",
  "abbr": "PROM",
  "ko": "프로그램 가능 읽기 전용 메모리",
  "short": "내용을 한 번 기록할 수 있는 비휘발성 메모리. 내용을 지워 다시 기록할 수 있는 EPROM · EEPROM 과 구분한다",
  "def": "Programmable ROM (PROM): can be programmed once",
  "src": "13강 p.5~7"
 },
 "EPROM": {
  "term": "erasable programmable read-only memory",
  "abbr": "EPROM",
  "ko": "소거 가능 프로그램 가능 읽기 전용 메모리",
  "short": "자외선이나 X선으로 내용을 한꺼번에 지울 수 있는 비휘발성 메모리. 전기로 지우는 EEPROM 과 구분한다",
  "def": "Erasable PROM (EPROM): can be bulk erased (UV, X-Ray)",
  "src": "13강 p.5~7"
 },
 "EEPROM": {
  "term": "electrically erasable programmable read-only memory",
  "abbr": "EEPROM",
  "ko": "전기적 소거 가능 프로그램 가능 읽기 전용 메모리",
  "short": "전기로 내용을 지울 수 있는 비휘발성 메모리. 자외선이나 X선으로 지우는 EPROM 과 구분한다",
  "def": "Electrically erasable PROM (EEPROM): electronic erase capability",
  "src": "13강 p.5~7"
 },
 "NAND Flash": {
  "term": "NAND Flash",
  "ko": "낸드 플래시",
  "short": "부분 지우기가 가능한 EEPROM 계열 비휘발성 메모리. 전원이 꺼져도 값을 유지하며 SSD 같은 저장장치에 쓰인다",
  "def": "NAND Flash: EEPROMs with partial (sector) erase capability",
  "src": "13강 p.5~7"
 },
 "Optane": {
  "term": "Optane",
  "ko": "옵테인",
  "short": "슬라이드에서 상변화 메모리로 소개하는 비휘발성 메모리. DRAM 과 달리 refresh 가 필요 없으며, 메모리 계층의 far main memory 에 쓰는 예로 나온다",
  "def": "Optane: Phase-change memory",
  "src": "13강 p.5~7"
 },
 "refresh": {
  "term": "refresh",
  "ko": "재충전",
  "short": "DRAM 의 값을 유지하려고 주기적으로 다시 써 주는 일. DRAM 은 10~100 ms 마다 필요하지만 SRAM 은 전원이 유지되는 동안 refresh 가 필요 없다",
  "def": "Value must be refreshed every 10-100 ms",
  "src": "13강 p.4·6"
 },
 "memory efficiency": {
  "term": "memory efficiency",
  "ko": "메모리 효율",
  "short": "여러 애플리케이션이 물리 메모리를 나눠 쓰며 동시에 실행되게 하는 메모리 가상화의 이점. 프로세스들을 서로 격리하는 protection 과 구분한다",
  "def": "Enable many applications to run simultaneously, sharing physical memory",
  "src": "13강 p.18"
 },
 "instruction fetch": {
  "term": "instruction fetch",
  "abbr": "fetch",
  "ko": "명령어 인출",
  "short": "실행할 명령어를 메모리에서 가져오는 일. 데이터의 load · store 와 별개이며, 명령어를 가져오는 주소도 가상 주소이므로 주소 변환 횟수에 포함한다",
  "src": "13강 p.46~48"
 },
 "direction bit": {
  "term": "direction bit",
  "abbr": "Grows Positive?",
  "ko": "성장 방향 비트",
  "short": "segment 가 자라는 방향을 나타내는 비트. 슬라이드의 Grows Positive? 는 1 이 양의 방향(code · heap), 0 이 음의 방향(stack)이며, 하드웨어가 stack 의 음수 offset 을 계산하는 데 쓴다",
  "def": "1: positive direction, 0: negative direction",
  "src": "14강 p.12"
 },
 "free list node": {
  "term": "free list node",
  "abbr": "node",
  "ko": "빈 공간 리스트 노드",
  "short": "빈칸 안에 직접 두는 free list 의 항목으로, 빈칸의 size 와 다음 빈칸의 가상 주소인 next 를 담는다. 할당한 칸의 크기와 magic number 를 담는 header 와 구분한다",
  "src": "14강 p.26~31"
 },
 "PTEA": {
  "term": "page table entry address",
  "abbr": "PTEA, PTEAddr",
  "ko": "페이지 테이블 항목 주소",
  "short": "메모리에 있는 PTE 의 주소. PTE 자체나 그 안의 PFN 과 다르며, 선형 page table 에서는 PTBR + VPN × PTE 크기로 계산한다",
  "def": "PTEA = PTE address",
  "src": "15강 p.33, OSTEP 18장 (한국어판 21장)"
 },
 "page table walk": {
  "term": "page table walk",
  "abbr": "walk",
  "ko": "페이지 테이블 탐색",
  "short": "TLB miss 때 page table 에서 맞는 PTE 를 찾아 변환을 꺼내는 과정. 하드웨어 관리 TLB 에서는 하드웨어가 이를 수행해 TLB 를 갱신하고 명령을 다시 실행한다",
  "src": "15강 p.40"
 },
 "indirection": {
  "term": "indirection",
  "ko": "간접 참조",
  "short": "대상을 바로 찾지 않고 중간 구조를 한 번 거쳐 찾는 방식. 다단계 page table 은 page directory 를 거치므로, 선형 page table 과 달리 page table 조각을 물리 메모리의 아무 frame 에나 둘 수 있다",
  "src": "16강 p.20"
 },
 "hash": {
  "term": "hash",
  "ko": "해시",
  "short": "역 페이지 테이블에서 (PID, VPN) 으로 처음 살펴볼 칸을 계산하는 방법. hash 값이 곧 최종 PFN 은 아니며, 다른 항목이면 chain 을 따라 일치하는 항목을 찾는다",
  "def": "A virtual address is hashed to a specific PTE in the table",
  "src": "16강 p.32~35, OSTEP 20.4 (한국어판 23.4)"
 },
 "tail latency": {
  "term": "tail latency",
  "ko": "꼬리 지연",
  "short": "드물지만 아주 길게 나타나는 지연. THP 에서는 커널의 자동 promotion · demotion 때문에 사용자가 예측하기 어려운 latency spike 를 겪을 수 있다",
  "def": "User suffers from the unpredictable latency spikes",
  "src": "16강 p.45"
 },
 "branch PTE": {
  "term": "branch page table entry",
  "abbr": "branch",
  "ko": "분기 페이지 테이블 항목",
  "short": "실제 page 대신 다음 단계 page table 을 가리키는 PTE. 유효한 Sv39 PTE 에서 R · W · X 가 모두 0 이면 branch 이며, page 를 가리켜 탐색을 끝내는 leaf 와 구분한다",
  "src": "16강 p.48"
 },
 "leaf PTE": {
  "term": "leaf page table entry",
  "abbr": "leaf",
  "ko": "말단 페이지 테이블 항목",
  "short": "다음 page table 대신 실제 page 를 가리켜 탐색을 끝내는 PTE. Sv39 의 유효하고 예약되지 않은 R · W · X 조합이 권한을 나타내며, 위 단계에서 만난 leaf 는 2 MB · 1 GB page 를 나타낸다",
  "src": "16강 p.48"
 },
 "page size": {
  "term": "page size",
  "ko": "페이지 크기",
  "short": "page 하나의 바이트 수. 고정된 주소 공간에서 page 를 키우면 page table 은 작아지지만 internal fragmentation 은 커질 수 있으며, 4 KB · 2 MB · 1 GB 같은 크기를 함께 지원할 수 있다",
  "src": "16강 p.8~9·38~39"
 },
 "explicit huge page": {
  "term": "explicit huge page",
  "ko": "명시적 큰 페이지",
  "short": "사용자가 huge page 사용을 정하는 방식. OS 가 미리 예약한 huge page 를 프로세스가 mmap 으로 받아 쓰며, 커널이 page 크기를 자동으로 관리하는 THP 와 구분한다",
  "src": "16강 p.39, 17강 p.10(복습)"
 },
 "mechanism": {
  "term": "mechanism",
  "ko": "메커니즘",
  "short": "swapping 에서 page 를 disk 로 내보내고 다시 가져오는 장치와 처리 절차. 어느 page 를 언제 내보낼지 선택하는 policy 와 구분한다",
  "src": "OSTEP 21장 (한국어판 24장)"
 },
 "policy": {
  "term": "policy",
  "ko": "정책",
  "short": "swapping 에서 어느 page 를 언제 내보낼지 정하는 선택 규칙. page 이동을 실제로 수행하는 mechanism 과 구분하며, OPT · FIFO · LRU · Clock 등이 교체 선택의 예다",
  "src": "OSTEP 22장 (한국어판 25장)"
 },
 "memory oversubscription": {
  "term": "memory oversubscription",
  "abbr": "oversubscribed",
  "ko": "메모리 초과 할당",
  "short": "실행하는 프로세스들이 요구하는 메모리가 사용 가능한 물리 메모리를 넘는 상태. page fault 가 반복되어 성능이 떨어지는 thrashing 과 구분하며, 일부 프로세스 실행을 줄여 남은 working set 을 메모리에 맞출 수 있다",
  "def": "Memory is oversubscribed and the memory demands of the set of running processes exceeds the available physical memory",
  "src": "17강 p.54"
 },
 "no-locality workload": {
  "term": "no-locality workload",
  "abbr": "no-locality",
  "ko": "지역성 없는 워크로드",
  "short": "참조할 page 를 집합 안에서 무작위로 고르는 workload. 과거 참조가 미래를 알려 주지 않아 LRU · FIFO · RAND 의 hit rate 가 비슷하며, 일부 page 에 참조가 몰리는 80-20 과 구분한다",
  "def": "Each reference is to a random page within the set of accessed pages",
  "src": "17강 p.40"
 },
 "80-20 workload": {
  "term": "80-20 workload",
  "abbr": "80-20",
  "ko": "80 대 20 워크로드",
  "short": "참조의 80% 가 page 의 20% 에 몰리는 locality 가 있는 workload. no-locality 와 달리 LRU 가 자주 쓰는 page 를 보존하여 FIFO · RAND 보다 높은 hit rate 를 보인다",
  "def": "Exhibits locality: 80% of the reference are made to 20% of the page",
  "src": "17강 p.41"
 },
 "looping sequential workload": {
  "term": "looping sequential workload",
  "abbr": "looping sequential, looping-sequential workload, looping",
  "ko": "순차 반복 워크로드",
  "short": "일정한 page 들을 순서대로 참조한 뒤 처음부터 반복하는 workload. 슬라이드의 50 page 예에서 cache 가 50 보다 작으면 LRU · FIFO 는 바로 다음에 쓸 page 를 내보내 hit rate 가 0% 가 된다",
  "def": "Refer to 50 pages in sequence",
  "src": "17강 p.42"
 },
 "LRU counter": {
  "term": "least-recently-used counter implementation",
  "abbr": "counter",
  "ko": "LRU 카운터 구현",
  "short": "page 를 참조할 때마다 clock 값을 그 page 의 counter 에 복사하는 LRU 구현. 가장 작은 counter 의 page 를 교체하므로 교체 때 표 검색이 필요하며, 참조 때 pointer 를 고치는 stack 방식과 비용 위치가 다르다",
  "def": "Every time page is referenced, copy the clock into the counter",
  "src": "17강 p.44"
 },
 "LRU stack": {
  "term": "least-recently-used stack implementation",
  "abbr": "stack",
  "ko": "LRU 스택 구현",
  "short": "page 번호를 linked list 형태의 stack 에 두고 참조된 page 를 맨 위로 옮기는 LRU 구현. 교체 때 검색은 필요 없지만 참조마다 여러 pointer 를 고치며, 주소 공간의 stack segment 나 stack property 와 구분한다",
  "def": "Keep a stack of page numbers in a linked-list form:",
  "src": "17강 p.45"
 },
 "dirty page": {
  "term": "dirty page",
  "abbr": "dirty, dirty block",
  "ko": "수정된 페이지",
  "short": "메모리에서 수정되어 disk 사본과 달라진 page 또는 아직 storage 에 갱신을 반영하지 않은 cache block. clean 과 달리 내보내기 전에 다시 써야 하며, 수정 여부는 dirty bit 가, 메모리 상주 여부는 present bit 가 나타낸다",
  "def": "If a page has been modified and is thus dirty, it must be written back to disk to evict it",
  "src": "17강 p.50~51, 20강 p.24~25, OSTEP 40.7 (한국어판 43.7)"
 },
 "blocked": {
  "term": "blocked",
  "ko": "대기 상태",
  "short": "page fault 의 disk I/O 가 끝나기를 기다려 실행할 수 없는 프로세스 상태. ready · running 과 구분하며, 그동안 OS 는 다른 프로세스를 실행한다",
  "src": "OSTEP 21.5 (한국어판 24.5)"
 },
 "I/O": {
  "term": "input/output",
  "abbr": "I/O",
  "ko": "입출력",
  "short": "메모리와 장치 사이에서 데이터를 주고받는 일. PIO 는 CPU 가 데이터 이동을 맡고, DMA 는 그 복사를 controller 에 맡긴다",
  "src": "18강 p.8·13~14"
 },
 "bus": {
  "term": "bus",
  "ko": "버스",
  "short": "CPU · 메모리 · 장치를 연결하는 통로. CPU 와 메모리를 잇는 memory bus, 장치를 잇는 I/O bus 로 계층을 이루며, 빠른 bus 일수록 짧고 비싸다",
  "src": "18강 p.3~5"
 },
 "hardware interface": {
  "term": "hardware interface",
  "ko": "하드웨어 인터페이스",
  "short": "OS 가 장치를 제어하려고 읽고 쓰는 외부 접점. 표준 장치 모형에서는 Status · Command · Data 레지스터로 이루어지며, OS 에 감춰진 internals 와 구분한다",
  "def": "Hardware interface allows the system software to control its operation",
  "src": "18강 p.6~7"
 },
 "internals": {
  "term": "internal structure",
  "abbr": "internals",
  "ko": "장치 내부 구조",
  "short": "firmware 를 실행하는 micro-controller, DRAM · SRAM, 장치 전용 칩 등 장치마다 다른 내부 구현. OS 가 사용하는 hardware interface 와 달리 OS 에는 감춰진다",
  "def": "Internal structure which is implementation specific",
  "src": "18강 p.7"
 },
 "surface": {
  "term": "surface",
  "ko": "디스크 표면",
  "short": "platter 의 한 면으로, 동심원인 track 들로 이루어진다. platter 하나에는 surface 가 두 개 있으며, track 은 다시 sector 로 나뉜다",
  "def": "Each surface consists of concentric rings called tracks",
  "src": "18강 p.22"
 },
 "I/O queue": {
  "term": "I/O queue",
  "ko": "입출력 큐",
  "short": "disk 가 바빠서 바로 처리하지 못한 I/O 요청들이 기다리는 대기열. OS 의 disk scheduling 은 이 queue 에서 다음에 처리할 요청을 고른다",
  "src": "18강 p.33"
 },
 "throughput": {
  "term": "throughput",
  "ko": "처리량",
  "short": "단위 시간에 처리하는 I/O 양. RAID 의 여러 disk 가 함께 일해 처리량이 커져도, block 하나짜리 요청의 latency 가 같은 배수로 줄어드는 것은 아니다",
  "src": "18강 p.31·45~47, OSTEP 38.4 (한국어판 41.4)"
 },
 "whence": {
  "term": "whence",
  "ko": "파일 위치 이동 기준",
  "short": "lseek 에서 offset 을 적용할 기준을 고르는 인자. SEEK_SET 은 file 시작, SEEK_CUR 은 현재 offset, SEEK_END 는 file 크기를 기준으로 새 위치를 계산한다",
  "def": "whence : Determine how the seek is performed",
  "src": "19강 p.23"
 },
 "opendir": {
  "term": "opendir",
  "ko": "디렉터리 열기",
  "short": "directory 항목을 읽기 위해 directory 를 여는 함수. 이후 readdir 로 항목을 하나씩 읽고 closedir 로 닫는다",
  "src": "19강 p.29"
 },
 "readdir": {
  "term": "readdir",
  "ko": "디렉터리 항목 읽기",
  "short": "열린 directory 에서 struct dirent 항목을 하나씩 돌려주는 함수. 끝에 도달하면 NULL 이며, . 과 .. 도 항목에 포함된다",
  "src": "19강 p.29"
 },
 "closedir": {
  "term": "closedir",
  "ko": "디렉터리 닫기",
  "short": "opendir 로 열어 항목을 읽은 directory 를 닫는 함수. opendir → readdir 반복 → closedir 순서의 마지막 단계다",
  "src": "19강 p.29"
 },
 "regular file": {
  "term": "regular file",
  "ko": "일반 파일",
  "short": "읽고 쓸 수 있는 바이트의 선형 배열을 담는 일반 file. Unix 가 file 개념으로 함께 다루는 장치 · 통신 채널이나 경로를 담는 symbolic link 와 구분한다",
  "src": "19강 p.3·7·38"
 },
 "mkdir": {
  "term": "mkdir",
  "ko": "디렉터리 생성",
  "short": "새 directory 를 만드는 함수. 새 directory 에는 자기 자신을 가리키는 . 과 부모를 가리키는 .. 항목이 생긴다",
  "src": "19강 p.28"
 },
 "rmdir": {
  "term": "rmdir",
  "ko": "디렉터리 삭제",
  "short": "비어 있는 directory 를 지우는 함수. . 과 .. 만 남은 경우는 비어 있다고 보지만, 일반 항목이 있으면 지울 수 없다",
  "src": "19강 p.30"
 },
 "data structures": {
  "term": "data structures",
  "ko": "자료 구조",
  "short": "file system 의 data 와 metadata 를 disk 에 어떤 형태로 저장하는가를 보는 구현 관점. system call 이 그 구조를 어떤 순서로 읽고 쓰는지 보는 access methods 와 구분한다",
  "def": "What types of on-disk structures are utilized by the file system to organize its data and metadata?",
  "src": "20강 p.2"
 },
 "pointer capacity": {
  "term": "pointer capacity",
  "ko": "포인터 표현 용량",
  "short": "inode 의 pointer 구조로 가리킬 수 있는 file data 의 바이트 수. index block 공간을 data 용량에 더하지 않으며, 실제 disk 용량이나 file-size 필드의 제한은 별도로 본다",
  "src": "20강 p.13~16, OSTEP 40.3 (한국어판 43.3)"
 },
 "clean block": {
  "term": "clean block",
  "abbr": "clean, clean page",
  "ko": "수정되지 않은 블록",
  "short": "메모리의 내용과 storage 의 내용이 같은 cache block 또는 page. 아직 storage 에 반영하지 않은 갱신이 있는 dirty 와 구분하며, 수정되지 않은 page 는 다시 쓰지 않고 내보낼 수 있다",
  "src": "20강 p.24~25, 17강 p.50, OSTEP 40.7 (한국어판 43.7)"
 },
 "file logical block": {
  "term": "file logical block",
  "ko": "파일 논리 블록",
  "short": "file 내부에서의 block 위치. 장치가 OS 에 보이는 logical block 번호와 층위가 다르며, extent 는 file logical 시작 번호 · device 시작 번호 · 길이로 두 위치를 대응시킨다",
  "src": "21강 p.20~21"
 },
 "home location": {
  "term": "home location",
  "ko": "원래 위치",
  "short": "file system 에서 갱신 블록이 최종적으로 놓일 disk 위치. journal 의 기록 사본과는 다른 위치이며, commit 뒤 checkpoint 로 새 내용을 반영한다",
  "src": "22강 p.24·29, OSTEP 42.3 (한국어판 45.3)"
 },
 "journal write": {
  "term": "journal write",
  "ko": "저널 쓰기",
  "short": "수정된 journaling 절차에서 TxB 와 갱신할 data · metadata 를 journal 에 쓰고 영속 완료를 기다리는 단계. TxE 를 기록하는 journal commit, 원래 위치에 반영하는 checkpoint 와 구분한다",
  "def": "Write the transaction to the log and wait for these writes to complete",
  "src": "22강 p.28~29, OSTEP 42.3 (한국어판 45.3)"
 },
 "log-structured file system": {
  "term": "log-structured file system",
  "abbr": "LFS",
  "ko": "로그 기반 파일 시스템",
  "short": "저장 공간 전체를 하나의 큰 log 로 보고, file 과 directory 의 새 내용을 늘 log 끝에 이어 쓰는 file system. 제자리 덮어쓰기를 하지 않는다",
  "def": "Log-structured file systems (LFS) treat a storage space as a huge log, appending all files and directories sequentially",
  "src": "23강 p.2, OSTEP 43 (한국어판 46장)"
 },
 "LFS segment": {
  "term": "segment (LFS)",
  "abbr": "segment",
  "ko": "세그멘트",
  "short": "LFS 가 write buffer 에 모은 갱신을 한 번에 disk 로 내보낸 큰 덩어리. 쓰기와 청소의 단위다. 14강의 주소 공간 segment 와 다른 말이다",
  "def": "Data evicted from a write buffer form a segment",
  "src": "23강 p.6, OSTEP 43.2 (한국어판 46.2)"
 },
 "write buffer": {
  "term": "write buffer",
  "ko": "쓰기 버퍼",
  "short": "LFS 가 갱신을 disk 에 바로 쓰지 않고 메모리에 모아 두는 곳. 충분히 모이면 segment 하나로 한 번에 쓴다",
  "def": "Keeps track of updates in a write buffer",
  "src": "23강 p.6, OSTEP 43.2 (한국어판 46.2)"
 },
 "effective write rate": {
  "term": "effective rate of writing",
  "abbr": "R_effective",
  "ko": "실효 쓰기 속도",
  "short": "positioning 시간까지 넣어 계산한 실제 쓰기 속도. 쓴 양 D 를 걸린 시간 T_write = T_position + D / R_peak 로 나눈다",
  "def": "Effective rate of writing can be denoted as follows",
  "src": "23강 p.7~8, OSTEP 43.3 (한국어판 46.3)"
 },
 "peak transfer rate": {
  "term": "peak transfer rate",
  "abbr": "R_peak",
  "ko": "최대 전송 속도",
  "short": "head 가 자리를 잡은 뒤 disk 가 연속으로 쓸 수 있는 최대 속도. 예: 100 MB/s",
  "def": "disk transfer rate (e.g., 100 MB/s)",
  "src": "23강 p.7, OSTEP 43.3 (한국어판 46.3)"
 },
 "inode map": {
  "term": "inode map",
  "abbr": "imap",
  "ko": "아이노드 맵",
  "short": "inode 번호를 넣으면 그 inode 의 가장 최근 disk 주소를 알려 주는 표. LFS 에서는 inode 가 고정 위치에 없어서 필요하다",
  "def": "The imap points to the location of inodes in the disk",
  "src": "23강 p.10~11, OSTEP 43.5 (한국어판 46.5)"
 },
 "checkpoint region": {
  "term": "checkpoint region",
  "abbr": "CR",
  "ko": "체크포인트 영역",
  "short": "disk 의 고정 위치에 있는 영역. inode map 조각들의 최신 주소와 log 의 head · tail segment 를 가리킨다. 주기적으로(예: 30초마다) 갱신한다. 22강의 checkpointing 과 다른 말이다",
  "def": "Checkpoint region contains pointers to the latest of the inode map",
  "src": "23강 p.12, p.21, OSTEP 43.6 (한국어판 46.6)"
 },
 "LFS garbage": {
  "term": "garbage (LFS)",
  "abbr": "garbage, dead version",
  "ko": "가비지",
  "short": "LFS 가 새 version 을 새 위치에 쓰고 난 뒤 disk 에 남은 옛 data block 과 inode. 최신 상태(최신 imap · inode)에서는 더 이상 쓰지 않는다. 22강의 garbage data(쓰레기 내용)와 다른 말이다",
  "def": "LFS leaves the older versions of file structures all over the disk, call as garbage",
  "src": "23강 p.15~16, OSTEP 43.9 (한국어판 46.9)"
 },
 "garbage collection": {
  "term": "garbage collection",
  "abbr": "GC, cleaning, cleaner",
  "ko": "가비지 컬렉션",
  "short": "최신 live version 만 남기고 옛 dead version 을 주기적으로 치우는 일. segment 단위로 한다. live block 을 새 segment 로 옮기고 옛 segment 를 비운다",
  "def": "Keep only the latest live version and periodically clean old dead versions",
  "src": "23강 p.17, OSTEP 43.9 (한국어판 46.9)"
 },
 "versioning file system": {
  "term": "versioning file system",
  "ko": "버전 관리 파일 시스템",
  "short": "옛 version 을 지우지 않고 남겨 두어 사용자가 나중에 되살릴 수 있게 하는 file system. LFS 는 이 길 대신 garbage collection 을 고른다",
  "def": "keep the older versions around",
  "src": "23강 p.17, OSTEP 43.9 (한국어판 46.9)"
 },
 "segment summary block": {
  "term": "segment summary block",
  "abbr": "SS",
  "ko": "세그멘트 요약 블럭",
  "short": "segment 머리에 있는 block. segment 안 data block 마다 어느 inode 의 몇 번째 block 인지(inode 번호, offset)를 적는다. liveness 판정에 쓴다",
  "def": "Inode number and offset for each data block are recorded",
  "src": "23강 p.18, OSTEP 43.10 (한국어판 46.10)"
 },
 "block liveness": {
  "term": "block liveness",
  "abbr": "live, dead",
  "ko": "블럭의 유효성",
  "short": "block 이 아직 쓰이는지(live) 아닌지(dead)를 가리는 판정. 최신 inode 가 그 block 의 주소를 가리키면 live, 아니면 dead",
  "def": "The block is live if the latest inode indicates the block",
  "src": "23강 p.19, OSTEP 43.10 (한국어판 46.10)"
 },
 "hot segment": {
  "term": "hot segment",
  "abbr": "hot",
  "ko": "핫 세그멘트",
  "short": "block 이 자주 덮어쓰이는 segment. 기다리면 더 많은 block 이 dead 가 되므로 나중에 청소한다. 비교적 안정한 cold segment 는 먼저 청소한다",
  "def": "Hot segment: frequently over-written",
  "src": "23강 p.20, OSTEP 43.11 (한국어판 46.11)"
 },
 "cold segment": {
  "term": "cold segment",
  "abbr": "cold",
  "ko": "콜드 세그멘트",
  "short": "내용이 비교적 안정한 segment. dead block 이 조금 있고 나머지는 잘 안 바뀐다. hot segment 보다 먼저 청소한다",
  "def": "Cold segment: relatively stable",
  "src": "23강 p.20, OSTEP 43.11 (한국어판 46.11)"
 },
 "roll forward": {
  "term": "roll forward",
  "ko": "롤 포워드",
  "short": "crash 뒤 마지막 checkpoint region 이 가리키는 log 끝에서 출발해 그 뒤에 쓰인 segment 를 차례로 읽어, 쓸 만한 갱신을 되살리는 복구 방법",
  "def": "LFS tries to rebuild segments through a roll forward",
  "src": "23강 p.23, OSTEP 43.12 (한국어판 46.12)"
 }
};
window.GLOSSARY_META = {"address translation":{"lec":"13","uses":[["13-virtual-memory/13-2-why-virtualize.html","13-2 왜 메모리를 가상화해야 하나"],["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"]],"rel":[]},"MMU":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"],["13-virtual-memory/13-5-base-and-bounds.html","13-5 레지스터 두 개로 주소를 바꾼다"]],"rel":["physical address"]},"dynamic relocation":{"lec":"13","uses":[["13-virtual-memory/13-5-base-and-bounds.html","13-5 레지스터 두 개로 주소를 바꾼다"]],"rel":[]},"static relocation":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"],["13-virtual-memory/overview.html","13-0 13강 개요"]],"rel":[]},"base register":{"lec":"13","uses":[["13-virtual-memory/13-5-base-and-bounds.html","13-5 레지스터 두 개로 주소를 바꾼다"]],"rel":["physical memory"]},"bounds register":{"lec":"13","uses":[["13-virtual-memory/13-5-base-and-bounds.html","13-5 레지스터 두 개로 주소를 바꾼다"]],"rel":["physical memory"]},"address space":{"lec":"13","uses":[["13-virtual-memory/13-3-address-space.html","13-3 프로세스가 보는 메모리"]],"rel":["LRU stack"]},"physical memory":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"],["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"],["13-virtual-memory/13-2-why-virtualize.html","13-2 왜 메모리를 가상화해야 하나"]],"rel":["DRAM"]},"virtual address":{"lec":"13","uses":[["13-virtual-memory/13-3-address-space.html","13-3 프로세스가 보는 메모리"]],"rel":["MMU"]},"physical address":{"lec":"13","uses":[["13-virtual-memory/13-5-base-and-bounds.html","13-5 레지스터 두 개로 주소를 바꾼다"],["14-segmentation/14-2-segment-translation.html","14-2 segment 주소 변환"],["15-paging/15-2-vpn-offset.html","15-2 VA 를 VPN 과 offset 으로 나눈다"]],"rel":[]},"exception":{"lec":"13","uses":[["13-virtual-memory/13-5-base-and-bounds.html","13-5 레지스터 두 개로 주소를 바꾼다"]],"rel":[]},"free list":{"lec":"13","uses":[["13-virtual-memory/13-6-os-issues.html","13-6 OS 가 할 일과 남는 문제"],["14-segmentation/14-6-free-space.html","14-6 빈 공간 관리"]],"rel":["physical memory"]},"PCB":{"lec":"13","uses":[["13-virtual-memory/13-6-os-issues.html","13-6 OS 가 할 일과 남는 문제"]],"rel":["context switch"]},"context switch":{"lec":"13","uses":[["13-virtual-memory/13-6-os-issues.html","13-6 OS 가 할 일과 남는 문제"],["18-io-hdd/18-2-polling-interrupt.html","18-2 polling 과 interrupt"]],"rel":[]},"transparency":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"]],"rel":[]},"protection":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"]],"rel":[]},"flexibility":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"]],"rel":[]},"efficiency":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"]],"rel":["physical memory","virtualization"]},"virtual address space":{"lec":"13","uses":[["13-virtual-memory/13-2-why-virtualize.html","13-2 왜 메모리를 가상화해야 하나"]],"rel":["address space","virtual address"]},"memory hierarchy":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["cache"]},"cache":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"],["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"]],"rel":[]},"principle of locality":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":[]},"temporal locality":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"],["15-paging/15-6-tlb.html","15-6 TLB"]],"rel":[]},"spatial locality":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"],["15-paging/15-6-tlb.html","15-6 TLB"]],"rel":[]},"SRAM":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["cache","refresh"]},"DRAM":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["physical memory","refresh"]},"nonvolatile memory":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["SRAM","DRAM","ROM","NAND Flash","Optane"]},"segment":{"lec":"14","uses":[["14-segmentation/14-1-why-segments.html","14-1 base and bounds 의 낭비를 segment 로 줄인다"]],"rel":["address space","LRU stack","LFS segment"]},"segmentation":{"lec":"14","uses":[["14-segmentation/14-2-segment-translation.html","14-2 segment 주소 변환"],["14-segmentation/14-1-why-segments.html","14-1 base and bounds 의 낭비를 segment 로 줄인다"],["17-swapping/17-1-swap-space.html","17-1 swap space 와 present bit"]],"rel":["segment","LFS segment"]},"internal fragmentation":{"lec":"14","uses":[["15-paging/15-5-paging-problems.html","15-5 paging 의 문제 세 가지"],["21-ffs/21-1-old-fs.html","21-1 old Unix file system 의 문제"]],"rel":[]},"external fragmentation":{"lec":"14","uses":[["14-segmentation/14-5-fragmentation.html","14-5 빈 틈이 생긴다"]],"rel":["physical memory","segment","LFS segment"]},"offset":{"lec":"14","uses":[["14-segmentation/14-2-segment-translation.html","14-2 segment 주소 변환"],["15-paging/15-2-vpn-offset.html","15-2 VA 를 VPN 과 offset 으로 나눈다"]],"rel":["segment","paging","page","VPN","LFS segment"]},"segment table":{"lec":"14","uses":[["16-adv-page-table/16-2-hybrid.html","16-2 hybrid"],["14-segmentation/14-2-segment-translation.html","14-2 segment 주소 변환"],["14-segmentation/14-4-sharing-protection.html","14-4 나눠 쓰고 지킨다"]],"rel":["segment","LFS segment"]},"segmentation fault":{"lec":"14","uses":[["14-segmentation/14-2-segment-translation.html","14-2 segment 주소 변환"],["17-swapping/17-1-swap-space.html","17-1 swap space 와 present bit"],["14-segmentation/14-4-sharing-protection.html","14-4 나눠 쓰고 지킨다"]],"rel":["segment","offset","LRU stack","LFS segment"]},"protection bit":{"lec":"14","uses":[["14-segmentation/14-4-sharing-protection.html","14-4 나눠 쓰고 지킨다"],["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"]],"rel":["segment","page","PTE","LFS segment"]},"protection fault":{"lec":"14","uses":[["map.html","전체 지도"],["14-segmentation/14-4-sharing-protection.html","14-4 나눠 쓰고 지킨다"],["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"],["15-paging/15-4-sharing-cow.html","15-4 page 공유와 copy-on-write"]],"rel":["segment","LFS segment"]},"compaction":{"lec":"14","uses":[["14-segmentation/14-5-fragmentation.html","14-5 빈 틈이 생긴다"],["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"]],"rel":["physical memory","segment","page","THP","LFS segment"]},"splitting":{"lec":"14","uses":[["14-segmentation/14-6-free-space.html","14-6 빈 공간 관리"],["14-segmentation/14-7-fit-strategies.html","14-7 어느 빈칸을 줄까"],["14-segmentation/overview.html","14-0 14강 개요"]],"rel":["free list","chunk"]},"coalescing":{"lec":"14","uses":[["14-segmentation/14-6-free-space.html","14-6 빈 공간 관리"],["14-segmentation/14-5-fragmentation.html","14-5 빈 틈이 생긴다"],["14-segmentation/overview.html","14-0 14강 개요"]],"rel":["chunk"]},"header":{"lec":"14","uses":[["14-segmentation/14-6-free-space.html","14-6 빈 공간 관리"],["23-lfs/23-8-crash-recovery.html","23-8 crash recovery 와 roll forward"],["14-segmentation/overview.html","14-0 14강 개요"]],"rel":[]},"best fit":{"lec":"14","uses":[["14-segmentation/14-7-fit-strategies.html","14-7 어느 빈칸을 줄까"]],"rel":[]},"worst fit":{"lec":"14","uses":[["14-segmentation/14-7-fit-strategies.html","14-7 어느 빈칸을 줄까"]],"rel":["free list","chunk"]},"first fit":{"lec":"14","uses":[["14-segmentation/14-7-fit-strategies.html","14-7 어느 빈칸을 줄까"]],"rel":["chunk"]},"next fit":{"lec":"14","uses":[["14-segmentation/14-7-fit-strategies.html","14-7 어느 빈칸을 줄까"]],"rel":["first fit"]},"paging":{"lec":"15","uses":[["15-paging/overview.html","15-0 15강 개요"],["15-paging/15-1-why-paging.html","15-1 segmentation 의 문제와 paging 의 발상"],["15-paging/15-5-paging-problems.html","15-5 paging 의 문제 세 가지"]],"rel":["address space","page","page frame","page table"]},"page":{"lec":"15","uses":[["15-paging/15-1-why-paging.html","15-1 segmentation 의 문제와 paging 의 발상"]],"rel":[]},"page frame":{"lec":"15","uses":[["15-paging/15-1-why-paging.html","15-1 segmentation 의 문제와 paging 의 발상"]],"rel":["physical memory","page"]},"page table":{"lec":"15","uses":[["15-paging/15-1-why-paging.html","15-1 segmentation 의 문제와 paging 의 발상"]],"rel":["virtual address","physical address","page","VPN","PFN","linear page table"]},"VPN":{"lec":"15","uses":[["15-paging/15-2-vpn-offset.html","15-2 VA 를 VPN 과 offset 으로 나눈다"]],"rel":["page"]},"PFN":{"lec":"15","uses":[["15-paging/15-2-vpn-offset.html","15-2 VA 를 VPN 과 offset 으로 나눈다"]],"rel":["page","page frame","page table","VPN"]},"PTE":{"lec":"15","uses":[["15-paging/15-2-vpn-offset.html","15-2 VA 를 VPN 과 offset 으로 나눈다"],["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"]],"rel":["page","page table","PFN"]},"valid bit":{"lec":"15","uses":[["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"]],"rel":["page","PTE"]},"present bit":{"lec":"15","uses":[["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"],["17-swapping/17-1-swap-space.html","17-1 swap space 와 present bit"]],"rel":["physical memory","page"]},"dirty bit":{"lec":"15","uses":[["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"],["17-swapping/17-8-dirty-prefetch.html","17-8 dirty page 와 가져오는 시점"]],"rel":["page","dirty page"]},"reference bit":{"lec":"15","uses":[["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"],["17-swapping/17-7-clock.html","17-7 LRU 를 싸게 흉내 낸다"]],"rel":["page","clock algorithm"]},"PTBR":{"lec":"15","uses":[["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"]],"rel":["page","page table","VPN","PTE"]},"copy-on-write":{"lec":"15","uses":[["15-paging/15-4-sharing-cow.html","15-4 page 공유와 copy-on-write"]],"rel":["page"]},"TLB":{"lec":"15","uses":[["15-paging/15-6-tlb.html","15-6 TLB"],["map.html","전체 지도"]],"rel":["address translation","MMU","physical address","cache","PTE"]},"TLB hit":{"lec":"15","uses":[["15-paging/15-6-tlb.html","15-6 TLB"]],"rel":["VPN","PTE","TLB"]},"TLB miss":{"lec":"15","uses":[["15-paging/15-6-tlb.html","15-6 TLB"],["map.html","전체 지도"]],"rel":["VPN","PTE","TLB"]},"fully associative":{"lec":"15","uses":[["15-paging/15-6-tlb.html","15-6 TLB"]],"rel":["TLB"]},"hardware-managed TLB":{"lec":"15","uses":[["15-paging/15-7-tlb-miss.html","15-7 TLB miss 는 누가 처리하나"]],"rel":["page","page table","PTBR","TLB","TLB miss"]},"software-managed TLB":{"lec":"15","uses":[["15-paging/15-7-tlb-miss.html","15-7 TLB miss 는 누가 처리하나"]],"rel":["page","page table","TLB","TLB miss","trap handler"]},"trap handler":{"lec":"15","uses":[["15-paging/15-7-tlb-miss.html","15-7 TLB miss 는 누가 처리하나"]],"rel":["permission bits"]},"flush":{"lec":"15","uses":[["15-paging/15-8-context-switch-asid.html","15-8 context switch 와 TLB"]],"rel":["context switch","valid bit","TLB"]},"ASID":{"lec":"15","uses":[["15-paging/15-8-context-switch-asid.html","15-8 context switch 와 TLB"]],"rel":["address space","context switch","VPN","TLB"]},"linear page table":{"lec":"15","uses":[["16-adv-page-table/16-1-linear-too-big.html","16-1 linear page table 은 왜 너무 큰가"]],"rel":["page","page table","VPN","PTE"]},"hybrid approach":{"lec":"16","uses":[["16-adv-page-table/16-2-hybrid.html","16-2 hybrid"]],"rel":["segment","segmentation","paging","page","page table","LFS segment"]},"multi-level page table":{"lec":"16","uses":[["16-adv-page-table/16-3-multi-level.html","16-3 page table 을 나무로 바꾼다"],["map.html","전체 지도"]],"rel":["page","page table","PTE","linear page table","page directory","directory"]},"page directory":{"lec":"16","uses":[["16-adv-page-table/16-3-multi-level.html","16-3 page table 을 나무로 바꾼다"]],"rel":["page","page table","PFN","PDE","track","directory"]},"PDE":{"lec":"16","uses":[["16-adv-page-table/16-3-multi-level.html","16-3 page table 을 나무로 바꾼다"]],"rel":["page","page table","PFN","valid bit","page directory","directory"]},"PDBR":{"lec":"16","uses":[["16-adv-page-table/16-3-multi-level.html","16-3 page table 을 나무로 바꾼다"]],"rel":["page","page table","PTBR","linear page table","page directory","directory"]},"time-space trade-off":{"lec":"16","uses":[["16-adv-page-table/16-3-multi-level.html","16-3 page table 을 나무로 바꾼다"]],"rel":["page","page table","TLB","TLB miss","multi-level page table"]},"inverted page table":{"lec":"16","uses":[["16-adv-page-table/16-6-inverted.html","16-6 표 하나로 끝낸다"]],"rel":["page","page table","VPN","PFN","PTE","hash"]},"hash collision":{"lec":"16","uses":[["16-adv-page-table/16-6-inverted.html","16-6 표 하나로 끝낸다"]],"rel":["VPN","hash"]},"huge page":{"lec":"16","uses":[["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"]],"rel":["internal fragmentation","page","page table","TLB","page size"]},"THP":{"lec":"16","uses":[["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"]],"rel":["compaction","page","promotion","demotion"]},"promotion":{"lec":"16","uses":[["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"]],"rel":["page","huge page"]},"demotion":{"lec":"16","uses":[["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"]],"rel":["page","huge page"]},"Sv39":{"lec":"16","uses":[["16-adv-page-table/16-8-real-hardware.html","16-8 실제 하드웨어"]],"rel":["page","page table","PTE","branch PTE","leaf PTE"]},"swap space":{"lec":"17","uses":[["17-swapping/17-1-swap-space.html","17-1 swap space 와 present bit"]],"rel":["page"]},"page hit":{"lec":"17","uses":[["17-swapping/17-1-swap-space.html","17-1 swap space 와 present bit"]],"rel":["physical memory","cache","DRAM","page"]},"page fault":{"lec":"17","uses":[["17-swapping/17-2-page-fault.html","17-2 page fault 한 번의 흐름"],["map.html","전체 지도"]],"rel":["physical memory","exception","cache","DRAM","page","page-fault handler"]},"page-fault handler":{"lec":"17","uses":[["17-swapping/17-2-page-fault.html","17-2 page fault 한 번의 흐름"]],"rel":["page","PTE","page fault"]},"page-replacement policy":{"lec":"17","uses":[["17-swapping/17-5-opt-fifo-random.html","17-5 누구를 내보내나 1"]],"rel":["page","optimal replacement policy","FIFO","random policy","LRU","clock algorithm"]},"EAT":{"lec":"17","uses":[["17-swapping/17-3-eat.html","17-3 page fault 는 얼마나 비싼가"]],"rel":["page","page fault"]},"working set":{"lec":"17","uses":[["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["principle of locality","temporal locality","page"]},"thrashing":{"lec":"17","uses":[["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["page","working set"]},"swap daemon":{"lec":"17","uses":[["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["page","low watermark","high watermark"]},"low watermark":{"lec":"17","uses":[["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["page","swap daemon"]},"high watermark":{"lec":"17","uses":[["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["page","swap daemon"]},"compulsory miss":{"lec":"17","uses":[["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["page"]},"optimal replacement policy":{"lec":"17","uses":[["17-swapping/17-5-opt-fifo-random.html","17-5 누구를 내보내나 1"]],"rel":["page"]},"FIFO":{"lec":"17","uses":[["17-swapping/17-5-opt-fifo-random.html","17-5 누구를 내보내나 1"]],"rel":["page","Belady's anomaly"]},"Belady's anomaly":{"lec":"17","uses":[["17-swapping/17-5-opt-fifo-random.html","17-5 누구를 내보내나 1"]],"rel":["page","page fault","optimal replacement policy","FIFO","LRU","stack property"]},"random policy":{"lec":"17","uses":[["17-swapping/17-5-opt-fifo-random.html","17-5 누구를 내보내나 1"]],"rel":["page"]},"recency":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"]],"rel":["page","LRU"]},"frequency":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"]],"rel":["page","LFU"]},"LRU":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"]],"rel":["page"]},"LFU":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"]],"rel":["page","frequency"]},"stack property":{"lec":"17","uses":[["17-swapping/17-5-opt-fifo-random.html","17-5 누구를 내보내나 1"],["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"]],"rel":["page","optimal replacement policy","Belady's anomaly","LRU"]},"clock algorithm":{"lec":"17","uses":[["17-swapping/17-7-clock.html","17-7 LRU 를 싸게 흉내 낸다"]],"rel":["page","reference bit","LRU"]},"demand paging":{"lec":"17","uses":[["17-swapping/17-8-dirty-prefetch.html","17-8 dirty page 와 가져오는 시점"]],"rel":["paging","page"]},"prefetching":{"lec":"17","uses":[["17-swapping/17-8-dirty-prefetch.html","17-8 dirty page 와 가져오는 시점"]],"rel":["page"]},"clustering":{"lec":"17","uses":[["17-swapping/17-8-dirty-prefetch.html","17-8 dirty page 와 가져오는 시점"]],"rel":["page"]},"memory bus":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":["physical memory","bus"]},"I/O bus":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":["I/O","bus"]},"canonical device":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":["internals"]},"status register":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":[]},"command register":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":[]},"data register":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":[]},"firmware":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":["internals"]},"polling":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"],["18-io-hdd/18-2-polling-interrupt.html","18-2 polling 과 interrupt"]],"rel":["status register"]},"interrupt":{"lec":"18","uses":[["18-io-hdd/18-2-polling-interrupt.html","18-2 polling 과 interrupt"]],"rel":["I/O"]},"livelock":{"lec":"18","uses":[["18-io-hdd/18-2-polling-interrupt.html","18-2 polling 과 interrupt"]],"rel":["interrupt"]},"interrupt coalescing":{"lec":"18","uses":[["18-io-hdd/18-2-polling-interrupt.html","18-2 polling 과 interrupt"]],"rel":["interrupt"]},"programmed I/O":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"],["18-io-hdd/18-3-pio-dma.html","18-3 PIO 와 DMA"]],"rel":["I/O"]},"direct memory access":{"lec":"18","uses":[["18-io-hdd/18-3-pio-dma.html","18-3 PIO 와 DMA"]],"rel":["interrupt"]},"device driver":{"lec":"18","uses":[["18-io-hdd/18-3-pio-dma.html","18-3 PIO 와 DMA"]],"rel":[]},"port-mapped I/O":{"lec":"18","uses":[["18-io-hdd/18-4-port-mmio.html","18-4 port-mapped 와 memory-mapped I/O"]],"rel":["I/O"]},"memory-mapped I/O":{"lec":"18","uses":[["18-io-hdd/18-4-port-mmio.html","18-4 port-mapped 와 memory-mapped I/O"]],"rel":[]},"hard disk drive":{"lec":"18","uses":[["18-io-hdd/overview.html","18-0 18강 개요"],["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"],["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["platter"]},"platter":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["spindle","surface"]},"spindle":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["platter","RPM"]},"read/write head":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["surface"]},"track":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["sector","surface"]},"sector":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["track"]},"cylinder":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"],["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"]],"rel":["track","surface"]},"seek time":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["sector","cylinder"]},"rotational latency":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"],["23-lfs/23-2-segment.html","23-2 write buffering 과 segment"]],"rel":["sector"]},"transfer time":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["track","sector"]},"RPM":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"],["23-lfs/23-2-segment.html","23-2 write buffering 과 segment"],["18-io-hdd/overview.html","18-0 18강 개요"]],"rel":["platter"]},"logical block":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"],["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"]],"rel":["track","sector","disk controller","surface"]},"disk controller":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["firmware","sector","logical block","bad sector"]},"bad sector":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"]],"rel":["sector","logical block"]},"disk scheduling":{"lec":"18","uses":[["18-io-hdd/18-6-disk-scheduling.html","18-6 디스크 스케줄링"]],"rel":["I/O","I/O queue"]},"FCFS":{"lec":"18","uses":[["18-io-hdd/18-6-disk-scheduling.html","18-6 디스크 스케줄링"]],"rel":[]},"SSTF":{"lec":"18","uses":[["18-io-hdd/18-6-disk-scheduling.html","18-6 디스크 스케줄링"]],"rel":["seek time","starvation"]},"starvation":{"lec":"18","uses":[["18-io-hdd/18-6-disk-scheduling.html","18-6 디스크 스케줄링"]],"rel":["SSTF"]},"SCAN":{"lec":"18","uses":[["18-io-hdd/18-6-disk-scheduling.html","18-6 디스크 스케줄링"]],"rel":[]},"LOOK":{"lec":"18","uses":[["18-io-hdd/18-6-disk-scheduling.html","18-6 디스크 스케줄링"]],"rel":["SCAN"]},"C-SCAN":{"lec":"18","uses":[["18-io-hdd/18-6-disk-scheduling.html","18-6 디스크 스케줄링"]],"rel":[]},"RAID":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"]],"rel":[]},"striping":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"]],"rel":["RAID"]},"mirroring":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"]],"rel":["RAID"]},"parity block":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"]],"rel":["stripe"]},"small-write problem":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"]],"rel":["RAID"]},"distributed parity":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"]],"rel":["RAID","striping","parity block","stripe"]},"stripe":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"]],"rel":["offset"]},"storage virtualization":{"lec":"19","uses":[["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"]],"rel":["file","directory","ROM"]},"file":{"lec":"19","uses":[["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"]],"rel":["inode"]},"directory":{"lec":"19","uses":[["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"],["20-fs-implementation/20-4-directory-free.html","20-4 directory 구조"]],"rel":["file","inode"]},"inode number":{"lec":"19","uses":[["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"],["20-fs-implementation/20-2-inode-address.html","20-2 inode 와 주소 계산"],["20-fs-implementation/20-4-directory-free.html","20-4 directory 구조"]],"rel":["file","directory","inode"]},"abstraction":{"lec":"19","uses":[["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"]],"rel":["logical block"]},"virtualization":{"lec":"19","uses":[["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"]],"rel":["logical block","file","directory"]},"root directory":{"lec":"19","uses":[["19-file-dir/19-1-storage-virt.html","19-1 저장장치의 가상화"]],"rel":["directory"]},"absolute pathname":{"lec":"19","uses":[["19-file-dir/19-2-path-tree.html","19-2 경로와 Unix 의 directory tree"]],"rel":["directory","root directory"]},"relative pathname":{"lec":"19","uses":[["19-file-dir/19-2-path-tree.html","19-2 경로와 Unix 의 directory tree"]],"rel":["directory","working directory"]},"working directory":{"lec":"19","uses":[["19-file-dir/19-2-path-tree.html","19-2 경로와 Unix 의 directory tree"]],"rel":["directory"]},"home directory":{"lec":"19","uses":[["19-file-dir/19-2-path-tree.html","19-2 경로와 Unix 의 directory tree"]],"rel":["directory","working directory","journal"]},"owner":{"lec":"19","uses":[["19-file-dir/19-3-permissions.html","19-3 소유자와 권한 비트"]],"rel":["file"]},"permission bits":{"lec":"19","uses":[["19-file-dir/19-3-permissions.html","19-3 소유자와 권한 비트"]],"rel":["file"]},"superuser":{"lec":"19","uses":[["19-file-dir/19-3-permissions.html","19-3 소유자와 권한 비트"]],"rel":["file"]},"file descriptor":{"lec":"19","uses":[["19-file-dir/19-4-fd.html","19-4 file descriptor 와 open · close"]],"rel":["file"]},"current offset":{"lec":"19","uses":[["19-file-dir/19-5-offset.html","19-5 read · write 와 offset, lseek"]],"rel":["offset","file","lseek"]},"lseek":{"lec":"19","uses":[["19-file-dir/19-5-offset.html","19-5 read · write 와 offset, lseek"]],"rel":["offset","file","current offset"]},"strace":{"lec":"19","uses":[["19-file-dir/19-5-offset.html","19-5 read · write 와 offset, lseek"]],"rel":[]},"rename":{"lec":"19","uses":[["19-file-dir/19-6-rename-stat.html","19-6 rename 의 atomic update 와 stat"]],"rel":["directory","inode"]},"fsync":{"lec":"19","uses":[["19-file-dir/19-6-rename-stat.html","19-6 rename 의 atomic update 와 stat"],["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"]],"rel":["file","directory","dirty page"]},"metadata":{"lec":"19","uses":[["19-file-dir/19-6-rename-stat.html","19-6 rename 의 atomic update 와 stat"]],"rel":["file","inode"]},"inode":{"lec":"19","uses":[["19-file-dir/19-6-rename-stat.html","19-6 rename 의 atomic update 와 stat"],["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"],["23-lfs/23-5-read-dir.html","23-5 파일 읽기와 directory"]],"rel":["file","metadata"]},"unlink":{"lec":"19","uses":[["19-file-dir/19-7-dir-api.html","19-7 directory API"]],"rel":["file","directory","inode"]},"dirent":{"lec":"19","uses":[["19-file-dir/19-7-dir-api.html","19-7 directory API"]],"rel":["directory","inode","record length","readdir"]},"hard link":{"lec":"19","uses":[["19-file-dir/19-8-links.html","19-8 hard link 와 symbolic link"]],"rel":["file","directory","inode"]},"reference count":{"lec":"19","uses":[["19-file-dir/19-8-links.html","19-8 hard link 와 symbolic link"]],"rel":["track","file","inode","unlink"]},"symbolic link":{"lec":"19","uses":[["19-file-dir/19-8-links.html","19-8 hard link 와 symbolic link"]],"rel":["file"]},"dangling reference":{"lec":"19","uses":[["19-file-dir/19-8-links.html","19-8 hard link 와 symbolic link"]],"rel":["file","directory","symbolic link"]},"data region":{"lec":"20","uses":[["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"]],"rel":["file","directory"]},"inode table":{"lec":"20","uses":[["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"]],"rel":["inode"]},"bitmap":{"lec":"20","uses":[["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"]],"rel":[]},"inode bitmap":{"lec":"20","uses":[["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"],["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"]],"rel":["inode","inode table"]},"data bitmap":{"lec":"20","uses":[["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"],["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"]],"rel":["data region"]},"superblock":{"lec":"20","uses":[["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"],["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"]],"rel":["file","inode","inode table","FFS"]},"direct pointer":{"lec":"20","uses":[["20-fs-implementation/20-3-multilevel-index.html","20-3 multi-level index"],["23-lfs/23-5-read-dir.html","23-5 파일 읽기와 directory"]],"rel":["file","inode"]},"indirect pointer":{"lec":"20","uses":[["20-fs-implementation/20-3-multilevel-index.html","20-3 multi-level index"],["23-lfs/23-5-read-dir.html","23-5 파일 읽기와 directory"]],"rel":[]},"double indirect pointer":{"lec":"20","uses":[["20-fs-implementation/20-3-multilevel-index.html","20-3 multi-level index"]],"rel":["indirect pointer"]},"triple indirect pointer":{"lec":"20","uses":[["20-fs-implementation/20-3-multilevel-index.html","20-3 multi-level index"]],"rel":["file"]},"multi-level index":{"lec":"20","uses":[["20-fs-implementation/20-3-multilevel-index.html","20-3 multi-level index"]],"rel":["file","inode","direct pointer","indirect pointer"]},"journaling":{"lec":"22","uses":[["22-crash-consistency/22-4-journaling.html","22-4 journaling 과 WAL"]],"rel":["journal"]},"write-ahead logging":{"lec":"22","uses":[["22-crash-consistency/22-4-journaling.html","22-4 journaling 과 WAL"]],"rel":["journal"]},"journal":{"lec":"22","uses":[["22-crash-consistency/22-4-journaling.html","22-4 journaling 과 WAL"]],"rel":[]},"data journaling":{"lec":"22","uses":[["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"]],"rel":["metadata","journal"]},"transaction identifier":{"lec":"22","uses":[["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"]],"rel":["transaction begin block","transaction end block"]},"transaction begin block":{"lec":"22","uses":[["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"],["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"],["22-crash-consistency/22-6-recovery.html","22-6 journal commit 과 recovery"]],"rel":["journal","transaction identifier"]},"transaction end block":{"lec":"22","uses":[["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"],["22-crash-consistency/22-6-recovery.html","22-6 journal commit 과 recovery"],["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"]],"rel":["journal","transaction identifier"]},"physical logging":{"lec":"22","uses":[["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"]],"rel":["journal"]},"checkpointing":{"lec":"22","uses":[["23-lfs/23-8-crash-recovery.html","23-8 crash recovery 와 roll forward"]],"rel":["journal"]},"journal commit":{"lec":"22","uses":[["22-crash-consistency/22-6-recovery.html","22-6 journal commit 과 recovery"],["22-crash-consistency/overview.html","22-0 22강 개요"],["22-crash-consistency/22-7-circular-log.html","22-7 log 를 유한하게"]],"rel":["transaction begin block","transaction end block"]},"redo logging":{"lec":"22","uses":[["22-crash-consistency/22-6-recovery.html","22-6 journal commit 과 recovery"]],"rel":["journal"]},"replay":{"lec":"22","uses":[["22-crash-consistency/22-6-recovery.html","22-6 journal commit 과 recovery"],["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"],["22-crash-consistency/overview.html","22-0 22강 개요"]],"rel":["journal","home location"]},"crash consistency":{"lec":"22","uses":[["22-crash-consistency/overview.html","22-0 22강 개요"],["22-crash-consistency/22-1-crash-problem.html","22-1 crash consistency 문제"]],"rel":["file","metadata"]},"atomicity":{"lec":"22","uses":[["19-file-dir/19-6-rename-stat.html","19-6 rename 의 atomic update 와 stat"],["19-file-dir/overview.html","19-0 19강 개요"],["22-crash-consistency/22-2-crash-cases.html","22-2 crash 시나리오 여섯 가지"]],"rel":["file"]},"space leak":{"lec":"22","uses":[["22-crash-consistency/22-2-crash-cases.html","22-2 crash 시나리오 여섯 가지"]],"rel":["inode","bitmap"]},"file system checker":{"lec":"22","uses":[["22-crash-consistency/22-3-fsck.html","22-3 fsck"]],"rel":["file","metadata"]},"circular log":{"lec":"22","uses":[["22-crash-consistency/22-7-circular-log.html","22-7 log 를 유한하게"]],"rel":["journal","checkpointing"]},"journal superblock":{"lec":"22","uses":[["22-crash-consistency/22-7-circular-log.html","22-7 log 를 유한하게"],["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"],["22-crash-consistency/overview.html","22-0 22강 개요"]],"rel":["file","superblock","journal"]},"metadata journaling":{"lec":"22","uses":[["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"]],"rel":["file","metadata","journal","ordered mode","writeback mode"]},"ordered mode":{"lec":"22","uses":[["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"],["22-crash-consistency/overview.html","22-0 22강 개요"]],"rel":["metadata","journal"]},"writeback mode":{"lec":"22","uses":[["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"],["22-crash-consistency/overview.html","22-0 22강 개요"],["21-ffs/21-7-prealloc-delayed.html","21-7 preallocation 과 delayed allocation"]],"rel":["file","metadata","journal"]},"journal mode":{"lec":"22","uses":[["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"],["22-crash-consistency/22-6-recovery.html","22-6 journal commit 과 recovery"],["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"]],"rel":["file","metadata","journal","checkpointing"]},"positioning cost":{"lec":"21","uses":[["21-ffs/21-1-old-fs.html","21-1 old Unix file system 의 문제"],["23-lfs/23-3-buffer-size.html","23-3 얼마나 모아서 쓸까"]],"rel":["hard disk drive","rotational latency"]},"file fragmentation":{"lec":"21","uses":[["21-ffs/21-1-old-fs.html","21-1 old Unix file system 의 문제"]],"rel":["file"]},"FFS":{"lec":"21","uses":[["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"]],"rel":["file"]},"cylinder group":{"lec":"21","uses":[["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"]],"rel":["cylinder","inode","bitmap","inode bitmap","data bitmap","superblock"]},"block group":{"lec":"21","uses":[["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"]],"rel":["cylinder","cylinder group"]},"name-based locality":{"lec":"21","uses":[["21-ffs/21-3-placement.html","21-3 배치 정책"]],"rel":["file","directory","FFS"]},"directory entry":{"lec":"20","uses":[["20-fs-implementation/20-4-directory-free.html","20-4 directory 구조"]],"rel":["file","directory","inode"]},"record length":{"lec":"20","uses":[["20-fs-implementation/20-4-directory-free.html","20-4 directory 구조"]],"rel":["metadata"]},"string length":{"lec":"20","uses":[["20-fs-implementation/20-4-directory-free.html","20-4 directory 구조"]],"rel":["directory"]},"access path":{"lec":"20","uses":[["20-fs-implementation/20-5-read-path.html","20-5 읽기 경로"]],"rel":["file","directory","inode","bitmap"]},"allocating write":{"lec":"20","uses":[["20-fs-implementation/20-6-write-path.html","20-6 쓰기 경로"]],"rel":["inode","bitmap","data bitmap","I/O"]},"unified page cache":{"lec":"20","uses":[["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"]],"rel":["cache","page","file"]},"write buffering":{"lec":"20","uses":[["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"]],"rel":["I/O"]},"durability":{"lec":"20","uses":[["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"]],"rel":["fsync"]},"path distance":{"lec":"21","uses":[["21-ffs/21-4-locality.html","21-4 file locality 측정"]],"rel":["file","directory","I/O"]},"large-file exception":{"lec":"21","uses":[["21-ffs/21-5-large-file.html","21-5 large-file exception"]],"rel":["file","inode","chunk"]},"chunk":{"lec":"21","uses":[["21-ffs/21-5-large-file.html","21-5 large-file exception"]],"rel":["file"]},"amortization":{"lec":"21","uses":[["21-ffs/21-5-large-file.html","21-5 large-file exception"]],"rel":["chunk"]},"extent":{"lec":"21","uses":[["21-ffs/21-6-ssd-extent.html","21-6 SSD 와 ext4 extent"]],"rel":["file"]},"extent tree":{"lec":"21","uses":[["21-ffs/21-6-ssd-extent.html","21-6 SSD 와 ext4 extent"]],"rel":["logical block","file","directory","inode","extent","leaf PTE"]},"FTL":{"lec":"21","uses":[["21-ffs/21-6-ssd-extent.html","21-6 SSD 와 ext4 extent"]],"rel":["file"]},"preallocation":{"lec":"21","uses":[["21-ffs/21-7-prealloc-delayed.html","21-7 preallocation 과 delayed allocation"]],"rel":["file","extent"]},"delayed allocation":{"lec":"21","uses":[["21-ffs/21-7-prealloc-delayed.html","21-7 preallocation 과 delayed allocation"]],"rel":["page","flush","file"]},"multiprogramming":{"lec":"13","uses":[["13-virtual-memory/13-2-why-virtualize.html","13-2 왜 메모리를 가상화해야 하나"],["13-virtual-memory/overview.html","13-0 13강 개요"],["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["physical memory","time sharing"]},"time sharing":{"lec":"13","uses":[["13-virtual-memory/13-2-why-virtualize.html","13-2 왜 메모리를 가상화해야 하나"]],"rel":["multiprogramming"]},"compile time":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"],["13-virtual-memory/overview.html","13-0 13강 개요"]],"rel":["static relocation","virtual address","physical address","execution time"]},"execution time":{"lec":"13","uses":[["13-virtual-memory/13-4-when-translate.html","13-4 주소는 언제, 누가 바꾸나"],["13-virtual-memory/overview.html","13-0 13강 개요"]],"rel":["address translation","MMU","static relocation"]},"ROM":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["PROM"]},"PROM":{"lec":"13","uses":[],"rel":["ROM","EPROM","EEPROM"]},"EPROM":{"lec":"13","uses":[],"rel":["PROM","EEPROM"]},"EEPROM":{"lec":"13","uses":[],"rel":["PROM","EPROM"]},"NAND Flash":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["sector","EEPROM"]},"Optane":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["physical memory","DRAM","refresh"]},"refresh":{"lec":"13","uses":[["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"],["13-virtual-memory/overview.html","13-0 13강 개요"]],"rel":["SRAM","DRAM"]},"memory efficiency":{"lec":"13","uses":[["13-virtual-memory/13-2-why-virtualize.html","13-2 왜 메모리를 가상화해야 하나"],["13-virtual-memory/overview.html","13-0 13강 개요"]],"rel":["physical memory","protection"]},"instruction fetch":{"lec":"13","uses":[["13-virtual-memory/13-5-base-and-bounds.html","13-5 레지스터 두 개로 주소를 바꾼다"],["14-segmentation/14-4-sharing-protection.html","14-4 나눠 쓰고 지킨다"],["15-paging/15-5-paging-problems.html","15-5 paging 의 문제 세 가지"]],"rel":[]},"direction bit":{"lec":"14","uses":[["14-segmentation/14-3-stack-segment.html","14-3 거꾸로 자라는 stack 을 변환한다"]],"rel":["segment","offset","LRU stack","LFS segment"]},"free list node":{"lec":"14","uses":[["14-segmentation/14-6-free-space.html","14-6 빈 공간 관리"],["21-ffs/21-6-ssd-extent.html","21-6 SSD 와 ext4 extent"],["14-segmentation/overview.html","14-0 14강 개요"]],"rel":["free list","header"]},"PTEA":{"lec":"15","uses":[["15-paging/15-3-page-table.html","15-3 page table 은 어디에 두고, 무엇을 담나"],["15-paging/15-7-tlb-miss.html","15-7 TLB miss 는 누가 처리하나"],["15-paging/15-6-tlb.html","15-6 TLB"]],"rel":["page","page table","VPN","PFN","PTE","PTBR"]},"page table walk":{"lec":"15","uses":[["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"],["16-adv-page-table/16-8-real-hardware.html","16-8 실제 하드웨어"],["15-paging/15-7-tlb-miss.html","15-7 TLB miss 는 누가 처리하나"]],"rel":["page","page table","PTE","TLB","TLB miss"]},"indirection":{"lec":"16","uses":[["16-adv-page-table/16-3-multi-level.html","16-3 page table 을 나무로 바꾼다"]],"rel":["page","page table","page directory","directory"]},"hash":{"lec":"16","uses":[["16-adv-page-table/16-6-inverted.html","16-6 표 하나로 끝낸다"],["16-adv-page-table/overview.html","16-0 16강 개요"],["17-swapping/17-1-swap-space.html","17-1 swap space 와 present bit"]],"rel":["virtual address","VPN","PFN","PTE"]},"tail latency":{"lec":"16","uses":[["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"],["16-adv-page-table/overview.html","16-0 16강 개요"]],"rel":["THP","promotion","demotion"]},"branch PTE":{"lec":"16","uses":[["16-adv-page-table/16-8-real-hardware.html","16-8 실제 하드웨어"],["16-adv-page-table/overview.html","16-0 16강 개요"],["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"]],"rel":["page","page table","PTE","Sv39","leaf PTE"]},"leaf PTE":{"lec":"16","uses":[["16-adv-page-table/16-8-real-hardware.html","16-8 실제 하드웨어"],["21-ffs/21-6-ssd-extent.html","21-6 SSD 와 ext4 extent"],["16-adv-page-table/overview.html","16-0 16강 개요"]],"rel":["page","page table","PTE","Sv39"]},"page size":{"lec":"16","uses":[["16-adv-page-table/16-8-real-hardware.html","16-8 실제 하드웨어"],["15-paging/15-5-paging-problems.html","15-5 paging 의 문제 세 가지"],["15-paging/15-6-tlb.html","15-6 TLB"]],"rel":["internal fragmentation","page","page table"]},"explicit huge page":{"lec":"16","uses":[["16-adv-page-table/16-7-huge-page-thp.html","16-7 huge page 와 THP"],["17-swapping/17-1-swap-space.html","17-1 swap space 와 present bit"]],"rel":["page","huge page","THP"]},"mechanism":{"lec":"17","uses":[["17-swapping/overview.html","17-0 17강 개요"],["17-swapping/17-8-dirty-prefetch.html","17-8 dirty page 와 가져오는 시점"]],"rel":["page","policy"]},"policy":{"lec":"17","uses":[["17-swapping/17-5-opt-fifo-random.html","17-5 누구를 내보내나 1"],["17-swapping/overview.html","17-0 17강 개요"],["17-swapping/17-3-eat.html","17-3 page fault 는 얼마나 비싼가"]],"rel":["page","optimal replacement policy","FIFO","LRU","clock algorithm","mechanism"]},"memory oversubscription":{"lec":"17","uses":[["17-swapping/17-4-when-replace.html","17-4 교체는 언제 일어나나"]],"rel":["physical memory","page","page fault","working set","thrashing"]},"no-locality workload":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"],["17-swapping/overview.html","17-0 17강 개요"]],"rel":["page","FIFO","random policy","LRU","80-20 workload"]},"80-20 workload":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"],["17-swapping/17-7-clock.html","17-7 LRU 를 싸게 흉내 낸다"],["17-swapping/overview.html","17-0 17강 개요"]],"rel":["principle of locality","page","FIFO","random policy","LRU","no-locality workload"]},"looping sequential workload":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"],["17-swapping/overview.html","17-0 17강 개요"]],"rel":["cache","page","FIFO","LRU"]},"LRU counter":{"lec":"17","uses":[["17-swapping/17-6-lru-workload.html","17-6 누구를 내보내나 2"],["17-swapping/overview.html","17-0 17강 개요"],["13-virtual-memory/13-1-memory-hierarchy.html","13-1 메모리는 왜 계층으로 나뉘나"]],"rel":["page","LRU","clock algorithm","LRU stack"]},"LRU stack":{"lec":"17","uses":[["14-segmentation/14-3-stack-segment.html","14-3 거꾸로 자라는 stack 을 변환한다"],["13-virtual-memory/13-3-address-space.html","13-3 프로세스가 보는 메모리"],["14-segmentation/14-1-why-segments.html","14-1 base and bounds 의 낭비를 segment 로 줄인다"]],"rel":["segment","page","LRU","stack property","LFS segment"]},"dirty page":{"lec":"17","uses":[["17-swapping/17-8-dirty-prefetch.html","17-8 dirty page 와 가져오는 시점"],["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"],["22-crash-consistency/22-1-crash-problem.html","22-1 crash consistency 문제"]],"rel":["cache","page","present bit","dirty bit","clean block"]},"blocked":{"lec":"17","uses":[["17-swapping/17-2-page-fault.html","17-2 page fault 한 번의 흐름"],["17-swapping/overview.html","17-0 17강 개요"]],"rel":["page","page fault","I/O"]},"I/O":{"lec":"18","uses":[["18-io-hdd/18-4-port-mmio.html","18-4 port-mapped 와 memory-mapped I/O"],["20-fs-implementation/20-5-read-path.html","20-5 읽기 경로"],["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"]],"rel":["programmed I/O","direct memory access"]},"bus":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"],["18-io-hdd/overview.html","18-0 18강 개요"]],"rel":["memory bus","I/O bus","I/O"]},"hardware interface":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"]],"rel":["internals"]},"internals":{"lec":"18","uses":[["18-io-hdd/18-1-io-structure.html","18-1 I/O 구조와 canonical device"],["18-io-hdd/overview.html","18-0 18강 개요"]],"rel":["SRAM","DRAM","firmware","hardware interface"]},"surface":{"lec":"18","uses":[["18-io-hdd/18-5-hdd.html","18-5 HDD 의 구조와 접근 시간"],["21-ffs/21-2-cylinder-group.html","21-2 cylinder group"],["18-io-hdd/overview.html","18-0 18강 개요"]],"rel":["platter","track","sector"]},"I/O queue":{"lec":"18","uses":[],"rel":["disk scheduling","I/O"]},"throughput":{"lec":"18","uses":[["18-io-hdd/18-7-raid.html","18-7 RAID"],["21-ffs/21-7-prealloc-delayed.html","21-7 preallocation 과 delayed allocation"],["18-io-hdd/overview.html","18-0 18강 개요"]],"rel":["RAID","I/O"]},"whence":{"lec":"19","uses":[],"rel":["offset","file","lseek"]},"opendir":{"lec":"19","uses":[["19-file-dir/19-7-dir-api.html","19-7 directory API"],["19-file-dir/overview.html","19-0 19강 개요"]],"rel":["directory","readdir","closedir"]},"readdir":{"lec":"19","uses":[["19-file-dir/19-7-dir-api.html","19-7 directory API"],["19-file-dir/overview.html","19-0 19강 개요"]],"rel":["directory","dirent"]},"closedir":{"lec":"19","uses":[["19-file-dir/19-7-dir-api.html","19-7 directory API"],["19-file-dir/overview.html","19-0 19강 개요"]],"rel":["directory","opendir","readdir"]},"regular file":{"lec":"19","uses":[["22-crash-consistency/22-3-fsck.html","22-3 fsck"],["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"],["20-fs-implementation/20-2-inode-address.html","20-2 inode 와 주소 계산"]],"rel":["file","symbolic link"]},"mkdir":{"lec":"19","uses":[["19-file-dir/19-7-dir-api.html","19-7 directory API"],["19-file-dir/overview.html","19-0 19강 개요"]],"rel":["directory"]},"rmdir":{"lec":"19","uses":[["19-file-dir/19-7-dir-api.html","19-7 directory API"],["19-file-dir/overview.html","19-0 19강 개요"]],"rel":["directory"]},"data structures":{"lec":"20","uses":[["20-fs-implementation/overview.html","20-0 20강 개요"],["20-fs-implementation/20-1-layout.html","20-1 파일 시스템의 전체 배치"]],"rel":["file","metadata","access path"]},"pointer capacity":{"lec":"20","uses":[],"rel":["file","inode"]},"clean block":{"lec":"20","uses":[["17-swapping/17-8-dirty-prefetch.html","17-8 dirty page 와 가져오는 시점"],["20-fs-implementation/20-7-cache-buffer.html","20-7 caching 과 buffering"],["17-swapping/overview.html","17-0 17강 개요"]],"rel":["cache","page","dirty page"]},"file logical block":{"lec":"21","uses":[["21-ffs/21-6-ssd-extent.html","21-6 SSD 와 ext4 extent"],["21-ffs/overview.html","21-0 21강 개요"]],"rel":["logical block","file","extent"]},"home location":{"lec":"22","uses":[["22-crash-consistency/22-4-journaling.html","22-4 journaling 과 WAL"],["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"],["22-crash-consistency/overview.html","22-0 22강 개요"]],"rel":["file","journal","checkpointing"]},"journal write":{"lec":"22","uses":[["22-crash-consistency/22-8-journal-modes.html","22-8 ext3/4 journaling mode"],["22-crash-consistency/22-6-recovery.html","22-6 journal commit 과 recovery"],["22-crash-consistency/22-5-data-journal.html","22-5 data journaling"]],"rel":["metadata","journaling","journal","transaction begin block","transaction end block","checkpointing"]},"log-structured file system":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-1-sequential.html","23-1 LFS 와 순차 쓰기"]],"rel":["file","directory","journal"]},"LFS segment":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-2-segment.html","23-2 write buffering 과 segment"],["23-lfs/23-6-garbage.html","23-6 garbage 와 garbage collection"]],"rel":["segment","log-structured file system","write buffer"]},"write buffer":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-2-segment.html","23-2 write buffering 과 segment"],["23-lfs/23-8-crash-recovery.html","23-8 crash recovery 와 roll forward"]],"rel":["segment","track","log-structured file system","LFS segment"]},"effective write rate":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-3-buffer-size.html","23-3 얼마나 모아서 쓸까"]],"rel":["peak transfer rate"]},"peak transfer rate":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-3-buffer-size.html","23-3 얼마나 모아서 쓸까"]],"rel":[]},"inode map":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-4-imap-cr.html","23-4 inode map 과 checkpoint region"],["23-lfs/23-5-read-dir.html","23-5 파일 읽기와 directory"]],"rel":["inode","log-structured file system"]},"checkpoint region":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-4-imap-cr.html","23-4 inode map 과 checkpoint region"],["23-lfs/23-5-read-dir.html","23-5 파일 읽기와 directory"]],"rel":["segment","inode","journal","checkpointing","LFS segment","inode map"]},"LFS garbage":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-6-garbage.html","23-6 garbage 와 garbage collection"]],"rel":["file","inode","log-structured file system","inode map"]},"garbage collection":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-6-garbage.html","23-6 garbage 와 garbage collection"]],"rel":["segment","clean block","LFS segment","LFS garbage","block liveness"]},"versioning file system":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-6-garbage.html","23-6 garbage 와 garbage collection"]],"rel":["file","log-structured file system","LFS garbage","garbage collection"]},"segment summary block":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-7-liveness.html","23-7 block liveness 와 cleaning 정책"]],"rel":["segment","offset","inode number","inode","LFS segment"]},"block liveness":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-7-liveness.html","23-7 block liveness 와 cleaning 정책"]],"rel":["inode"]},"hot segment":{"lec":"23","uses":[["23-lfs/23-7-liveness.html","23-7 block liveness 와 cleaning 정책"]],"rel":["segment","LFS segment","block liveness","cold segment"]},"cold segment":{"lec":"23","uses":[["23-lfs/23-7-liveness.html","23-7 block liveness 와 cleaning 정책"]],"rel":["segment","LFS segment","block liveness","hot segment"]},"roll forward":{"lec":"23","uses":[["23-lfs/overview.html","23-0 23강 개요"],["23-lfs/23-8-crash-recovery.html","23-8 crash recovery 와 roll forward"]],"rel":["segment","journal","checkpointing","log-structured file system","LFS segment","checkpoint region"]}};
