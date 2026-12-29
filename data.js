// AIR CHECK — 물품 묶음별 수하물 규정 데이터
// 상태: ok = 가능, cond = 조건부 가능, no = 불가, check = 확인 필요(자료에 구체적 규정 없음)
//
// 묶음(GROUP) 필드
//   name     대표 이름          members  구성용품(검색·표시용)
//   cabin    기내 규정          checked  위탁 규정
//   liq      true → 국제선 액체류 규정 적용 물품. 국내선에서는 기내·위탁 모두 '가능'
//   domNote  국내선에서 '가능'과 함께 보여줄 문구(선택)
//   rec      기본 추천 위치('cabin' | 'checked')   tip   추천 아래 보조 설명
//   warn     이름 옆 경고 태그  info  상세 화면 상단 안내
//   img      true → 구성용품 예시 그림 표시      big   true → 큰 카드로 표시
//   variants 같은 묶음이지만 물품마다 기준이 다를 때 세부 항목 목록

const CATEGORIES = [
  { id: 'beauty', name: '화장품·미용', icon: '💄' },
  { id: 'liquid', name: '액체·젤·스프레이', icon: '🧴' },
  { id: 'elec', name: '전자기기·배터리', icon: '🔋' },
  { id: 'fire', name: '라이터·인화성', icon: '🔥' },
  { id: 'sharp', name: '날카로운 물품·공구', icon: '✂️' },
  { id: 'life', name: '식품·의약품·생활', icon: '💊' },
];

const ZIP = '1L 지퍼백 (20.5cm × 20.5cm / 15cm × 25cm) 1개';
const LIQ = `100ml 이하 용기\n${ZIP}\n용기에 용량 표기가 없을 경우 기내 반입 불가`;
const LIQ_TIP = '100ml 이하 소용량은 1L 투명 지퍼백에 넣으면 기내 반입도 가능해요.';
// 보조배터리 기내 조건
const BATTERY_WH = '100Wh 이하: 1인당 최대 2개까지 객실 반입 가능\n100Wh 초과~160Wh 이하: 항공사 승인 후 1인당 최대 2개까지 객실 반입 가능\n160Wh 초과: 반입 불가\n배터리의 금속 단자가 다른 물체와 접촉하지 않도록 절연테이프로 감싸거나 개별 포장해 주세요.';
// 배터리 내장형·외장형 기기 기내 조건
const DEVICE_WH = '용량 100Wh 이하 기내 반입 가능\n100Wh 초과 시 기내 반입 불가';
// 기내에 담을 수 있는 배터리 기기 수 (보조배터리 제외)
const DEVICE_CABIN_MAX = 5;
// 국내선 스프레이류 조건
const SPRAY_DOM = '인화성이 없는 스프레이류는 항공위험물운송기준에 따라\n총 2kg(2L) 범위 내에서 1개당 500g(500ml) 이하로만 반입 가능';
const DEVICES = ['노트북', '태블릿', '휴대전화', '디지털카메라', '블루투스 이어폰', '헤드폰', '전자담배', '스마트워치', '휴대용 선풍기', '전동칫솔', '휴대용 게임기', '드론', '전동면도기', '충전식 손난로'];
const NO_RULE = '자료에 구체적인 규정이 없어요. 항공사에 확인하세요.';

const ok = (n = '') => ({ s: 'ok', n });
const cond = (n = '') => ({ s: 'cond', n });
const no = (n = '') => ({ s: 'no', n });
const chk = (n = NO_RULE) => ({ s: 'check', n });

// 국제선 액체류 규정이 적용되는 묶음
const liquid = (cat, name, members, extra = {}) =>
  ({ cat, name, members, cabin: cond(LIQ), checked: ok(), liq: true, tip: LIQ_TIP, ...extra });

const GROUPS = [
  // ───────── 1. 화장품·미용 ─────────
  liquid('beauty', '기초', ['스킨', '로션', '토너', '에센스', '세럼', '선크림', '선스프레이', '미스트'], { kw: '스킨케어 화장수 크림 앰플 썬크림 자외선', memberRules: { '미스트': { domSpray: true } } }),
  liquid('beauty', '향수', ['향수'], { kw: '퍼퓸', domSpray: true }),
  liquid('beauty', '피부', ['파운데이션', '쿠션', '컨실러', '프라이머'], { kw: '베이스 메이크업 화장품' }),
  { cat: 'beauty', name: '가루형', members: ['섀도우 (아이섀도우·쉐딩)', '파우더', '쉐딩'], kw: '아이섀도 분말 가루 베이비파우더', cabin: ok('미국행은 350ml 초과 시 추가 검사'), checked: ok() },
  liquid('beauty', '립', ['립틴트', '립스틱', '립글로스'], { kw: '틴트' }),
  liquid('beauty', '아이 메이크업', ['마스카라', '아이라이너'], { kw: '눈화장' }),
  { cat: 'beauty', name: '스틱형', members: ['쉐딩스틱', '립라이너'], kw: '스틱', cabin: ok(), checked: ok() },
  liquid('beauty', '세면용품', ['렌즈 세척액', '아이 리무버', '네일 리무버', '클렌징 오일', '클렌징 워터', '클렌징 폼'], { kw: '렌즈 식염수 클렌저 리무버 아세톤 세안' }),
  liquid('beauty', '스프레이', ['헤어스프레이', '픽서', '드라이 샴푸'], { kw: '헤어 스프레이 메이크업 픽서 고정 드라이샴푸 에어로졸', domSpray: true }),
  {
    cat: 'beauty', name: '헤어', members: ['헤어드라이기', '유선 고데기', '무선 고데기'], kw: '드라이기 드라이어 고데기 매직기',
    variants: [
      { name: '헤어드라이기 · 유선 고데기', cabin: ok(), checked: ok() },
      { name: '무선 고데기 (배터리 일체형)', warn: '되도록 챙기지 않기', cabin: no(), checked: no() },
      { name: '무선 고데기 (배터리 분리형)', warn: '되도록 챙기지 않기', cabin: cond('배터리는 기내에 휴대'), checked: cond('본체는 위탁 가능 (배터리 분리 후)'), rec: 'checked', tip: '배터리는 빼서 기내 가방에, 본체는 위탁 수하물에 넣으세요.' },
    ],
  },
  liquid('beauty', '남성용', ['면도폼', '쉐이빙폼'], { kw: '면도 쉐이빙' }),
  { cat: 'beauty', name: '물티슈', members: ['물티슈'], kw: '티슈', cabin: ok(), checked: ok() },
  liquid('beauty', '네일', ['매니큐어', '젤네일'], { kw: '손톱 네일폴리시' }),
  {
    cat: 'beauty', name: '데오드란트', members: ['데오드란트 (고체)', '데오드란트 (액체)'], kw: '데오도란트 땀',
    variants: [
      { name: '고체', cabin: ok(), checked: ok() },
      { name: '액체 (스프레이·롤온)', cabin: cond(LIQ), checked: ok(), liq: true, tip: LIQ_TIP },
    ],
  },

  // ───────── 2. 액체·젤·스프레이 ─────────
  liquid('liquid', '위생용품', ['샴푸', '린스', '트리트먼트', '바디워시', '핸드워시', '치약', '가글액'], { kw: '세면도구 컨디셔너 샤워젤 물비누 양치 구강청결제' }),
  liquid('liquid', '탈취제', ['탈취제'], { kw: '스프레이 페브리즈', domSpray: true }),
  liquid('liquid', '방향제', ['방향제'], { kw: '스프레이 디퓨저', domSpray: true }),
  liquid('liquid', '액체 접착제', ['액체 접착제'], { kw: '본드 풀' }),
  liquid('liquid', '손소독제', ['손소독제'], { kw: '손세정제 소독 알코올젤', cabin: cond(LIQ + '\n1인당 총 500ml 이하'), domNote: '1인당 총 500ml 이하' }),
  { cat: 'liquid', name: '살충제 스프레이', members: ['살충제 스프레이'], kw: '모기약 에프킬라 스프레이', cabin: no(), checked: no() },

  // ───────── 3. 전자기기·배터리 ─────────
  {
    cat: 'elec', name: '배터리 내장형 기기', big: true, icon: '📱',
    members: DEVICES,
    kw: '랩탑 아이패드 핸드폰 스마트폰 카메라 에어팟 이어폰 헤드셋 아이코스 애플워치 손풍기 칫솔 닌텐도 스위치 면도기 쉐이버',
    info: '🔋 배터리 용량을 확인하세요\n' + DEVICE_WH + '\n전동면도기는 기내·위탁 모두 가능해요.', cabinLimit: true,
    cabin: cond(DEVICE_WH), checked: cond('전원을 끄면 가능하나 기내 휴대 권장'), rec: 'cabin',
    memberRules: { '전동면도기': { cabin: ok('기내 반입 가능'), checked: ok('위탁 반입 가능') } },
  },
  {
    cat: 'elec', name: '배터리 외장형(분리형) 기기', big: true, icon: '🔌',
    members: DEVICES,
    kw: '분리형 외장 배터리 탈착 본체',
    info: '🔋 배터리를 뺄 수 있는 기기예요. 본체와 배터리를 나눠서 담으세요. 배터리는 꼭 빼서 기내 가방에 넣어야 해요.',
    variants: [
      { name: '본체', icon: '💻', members: DEVICES, cabinLimit: true, cabin: ok('기내 반입 가능'), checked: cond('배터리를 분리한 본체만 위탁 가능') },
      { name: '배터리', icon: '🔋', members: DEVICES.map((d) => d + ' 배터리'), lockCabin: true, cabinLimit: true,
        cabin: cond('배터리 반드시 기내 휴대\n' + DEVICE_WH), checked: no('위탁 불가 — 반드시 기내 휴대'),
        tip: '분리한 배터리는 화재 위험 때문에 위탁 수하물에 넣을 수 없어요.' },
    ],
  },
  { cat: 'elec', name: '보조배터리', members: ['보조배터리'], caution: '주의하세요. 항공사별 승인이 필요합니다', kw: '배터리 파워뱅크 리튬', cabin: cond(BATTERY_WH), checked: no('화재 위험 — 위탁 절대 불가') },
  { cat: 'elec', name: '건전지', members: ['AA 건전지', 'AAA 건전지'], kw: '배터리 알칼라인', cabin: ok('알칼라인 배터리 기준'), checked: ok('알칼라인 배터리 기준') },
  { cat: 'elec', name: '습식 배터리', members: ['습식 배터리'], kw: '배터리 납축전지', cabin: no('항공기 탑재 불가'), checked: no('항공기 탑재 불가') },

  // ───────── 4. 라이터·인화성 ─────────
  { cat: 'fire', name: '일반 라이터', noCaution: true, members: ['일반 라이터'], kw: '라이타 담배', cabin: cond('소형 안전 라이터 1인당 1개\n중국: 기내·위탁 모두 불가'), checked: no('중국: 기내·위탁 모두 불가') },
  { cat: 'fire', name: '라이터 오일 (연료)', members: ['라이터 오일'], kw: '라이타 연료', cabin: no(), checked: no() },
  { cat: 'fire', name: '토치 라이터 (버너 라이터)', members: ['토치 라이터', '버너 라이터'], kw: '라이타 토치 버너', cabin: no(), checked: no() },
  { cat: 'fire', name: '토치', members: ['토치'], kw: '가스토치 주방 캠핑', cabin: no(), checked: no() },
  { cat: 'fire', name: '부탄가스', members: ['부탄가스'], kw: '가스 캠핑', cabin: no(), checked: no() },
  { cat: 'fire', name: '성냥 (소형 안전성냥)', noCaution: true, members: ['소형 안전성냥'], kw: '성냥', cabin: cond('소형 안전성냥 1인당 1개'), checked: no() },
  { cat: 'fire', name: '딱성냥·대형 곽성냥', members: ['딱성냥', '대형 곽성냥'], kw: '성냥 마찰성냥', cabin: no(), checked: no() },
  { cat: 'fire', name: '캠핑용 연료', members: ['캠핑용 연료'], kw: '캠핑 연료 가스', cabin: no(), checked: no() },

  // ───────── 5. 날카로운 물품·공구 ─────────
  { cat: 'sharp', name: '가위', noCaution: true, members: ['가위'], cabin: cond('날 길이 6cm 이하'), checked: ok() },
  { cat: 'sharp', name: '칼', img: true, members: ['커터칼', '맥가이버칼', '면도날 (분리형)'], kw: '카터칼 나이프 스위스 면도날', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '공구', img: true, members: ['드라이버', '렌치', '펜치', '망치', '공구 세트'], kw: '스패너 공구', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '바늘', img: true, members: ['낚싯바늘', '주사바늘', '바느질용 바늘', '코바늘', '재봉바늘'], kw: '낚시 주사침 바느질 뜨개질 재봉', cabin: ok(), checked: ok() },
  { cat: 'sharp', name: '다용도 공구', members: ['다용도 공구'], kw: '공구 멀티툴', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '일회용 면도기', members: ['일회용 면도기'], kw: '면도기', cabin: ok(), checked: ok() },
  { cat: 'sharp', name: '손톱깎이', members: ['손톱깎이'], kw: '손톱 깍이', cabin: ok(), checked: ok() },
  { cat: 'sharp', name: '눈썹칼', noCaution: true, members: ['눈썹칼'], kw: '칼 미용', cabin: cond('칼날 길이 6cm 미만, 플라스틱 보호캡 필요'), checked: ok() },
  { cat: 'sharp', name: '족집게·핀셋', members: ['족집게', '핀셋'], cabin: ok(), checked: ok() },

  // ───────── 6. 식품·의약품·생활 ─────────
  { cat: 'life', name: '고체형 음식', members: ['과자', '초콜릿', '사탕', '즉석밥', '견과류', '한약·홍삼 (가루·환)'], kw: '간식 음식 햇반 건강보조식품 영양제', cabin: ok('고체 형태'), checked: ok() },
  liquid('life', '액체형 음식', ['한약·홍삼 (액체)', '음료수', '생수', '주스', '우유', '꿀', '잼', '땅콩버터', '김치', '고추장', '된장', '간장', '케첩', '젤리 (푸딩)'], { kw: '음식 음료 물 커피 반찬 장류 소스 케찹 파우치' }),
  { cat: 'life', name: '면세점 구매 술·화장품', members: ['면세점 구매 술', '면세점 구매 화장품'], kw: '면세품 주류 위스키 와인 술 화장품', cabin: ok('기내 반입 가능'), checked: ok('위탁 반입 가능') },
  { cat: 'life', name: '육류·생선', members: ['육류', '생선'], kw: '고기 육포 소시지 음식 생선 해산물 건어물 오징어 멸치', caution: '주의하세요. 나라별 확인 필요', cabin: cond('밀봉 권장'), checked: cond('항공사별 다름'), rec: 'checked', tip: '많은 국가에서 육류·생선 입국을 금지해요. 도착 국가 검역 규정을 확인하세요.' },
  { cat: 'life', name: '컵라면', members: ['컵라면'], kw: '라면 음식', cabin: cond(LIQ), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'life', name: '고체 의약품', members: ['비타민', '알약 (처방약)', '알약 (일반약)'], kw: '약 의약품 영양제 진통제 처방약 일반약', cabin: ok(), checked: ok(), rec: 'cabin' },
  liquid('life', '액체 의약품', ['연고', '파스', '소독약', '물약·시럽'], { kw: '약 크림 패치 과산화수소 빨간약 시럽', cabin: cond(LIQ + '\n100ml 초과 시 처방전 또는 의사 소견서 필요') }),
  { cat: 'life', name: '주사기', members: ['주사기'], kw: '인슐린 의료', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '수은 체온계', members: ['수은 체온계'], kw: '체온계', cabin: no(), checked: cond('보호 케이스에 담아 1개만 위탁') },
  { cat: 'life', name: '전자체온계', members: ['전자체온계'], kw: '체온계', cabin: ok(), checked: ok() },
  {
    cat: 'life', name: '육아용품', members: ['기저귀', '이유식', '모유', '보냉팩'], kw: '아기 유아 분유 귀저기 보냉백',
    variants: [
      { name: '기저귀', cabin: ok(), checked: ok() },
      { name: '이유식·모유 (보냉팩)', cabin: cond('완전히 얼어 있으면 기내 가능, 유아 동반 시 100ml 초과 가능'), checked: ok(), rec: 'cabin', tip: '만 6세 이하 유아 동반 시 비행 중 사용할 분량은 기내 반입 가능해요.' },
    ],
  },
  { cat: 'life', name: '아이스팩', members: ['아이스팩'], kw: '보냉 얼음팩', cabin: cond(LIQ), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'life', name: '목발·지팡이', members: ['목발', '지팡이'], kw: '보행', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '보청기', members: ['보청기'], kw: '의료', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '유리 제품', members: ['유리 제품'], kw: '유리 그릇 병', cabin: ok(), checked: ok() },
];

// 담을 수 있는 단위(UNITS): 세부 항목이 있으면 세부 항목, 없으면 묶음 자체
const UNITS = {};
GROUPS.forEach((g, gi) => {
  g.id = 'g' + gi;
  if (g.variants) {
    g.variants.forEach((v, vi) => {
      Object.assign(v, { id: `${g.id}v${vi}`, cat: g.cat, group: g, full: `${g.name} · ${v.name}` });
      UNITS[v.id] = v;
    });
  } else {
    g.full = g.name;
    UNITS[g.id] = g;
  }
});

const QUICK_PICKS = ['보조배터리', '배터리 내장형 기기', '기초', '위생용품', '일반 라이터', '고체 의약품', '액체형 음식', '헤어'];

// 칼·공구·바늘 예시 그림 (SVG)
const S = (body) => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ILLUST = {
  '커터칼': S('<rect x="6" y="30" width="34" height="12" rx="3" fill="#ffd24d"/><path d="M40 31h12l6 5-6 5H40z" fill="#dfe6ef"/><path d="M44 31l-3 10M49 31l-3 10"/><circle cx="16" cy="36" r="2" fill="currentColor"/>'),
  '맥가이버칼': S('<rect x="8" y="32" width="30" height="12" rx="6" fill="#e0383e"/><path d="M36 34l20-14 2 3-18 15z" fill="#dfe6ef"/><path d="M20 35v6M17 38h6" stroke="#fff"/>'),
  '면도날 (분리형)': S('<rect x="10" y="20" width="44" height="24" rx="2" fill="#dfe6ef"/><path d="M22 32h20"/><circle cx="20" cy="32" r="3"/><circle cx="44" cy="32" r="3"/><path d="M10 20h44" stroke-width="3.4"/>'),
  '드라이버': S('<rect x="6" y="27" width="22" height="10" rx="4" fill="#2f7bff"/><path d="M28 32h22" stroke-width="3.4"/><path d="M50 30l7 2-7 2z" fill="currentColor"/>'),
  '렌치': S('<path d="M14 50l24-24" stroke-width="7" stroke="#8a97ab"/><path d="M38 26a10 10 0 1 1 12-2l-5-5-6 2-1 5z" fill="#8a97ab" stroke="#55627a"/><path d="M14 50l24-24" stroke-width="1.5" stroke="#55627a"/>'),
  '펜치': S('<path d="M30 30L12 54M34 30l18 24" stroke-width="5" stroke="#e0383e"/><path d="M28 32l2-22 4 0 2 22z" fill="#8a97ab"/><circle cx="32" cy="31" r="3" fill="#fff"/>'),
  '망치': S('<rect x="14" y="10" width="34" height="12" rx="2" fill="#8a97ab"/><path d="M31 22v34" stroke-width="6" stroke="#b07a3e"/>'),
  '공구 세트': S('<rect x="8" y="24" width="48" height="28" rx="4" fill="#e0383e"/><path d="M24 24v-6h16v6"/><path d="M8 36h48"/><rect x="28" y="33" width="8" height="6" rx="1" fill="#ffd24d"/>'),
  '낚싯바늘': S('<path d="M34 8v30a10 10 0 0 1-20 0v-4l5 4"/><circle cx="34" cy="8" r="3"/>'),
  '주사바늘': S('<rect x="10" y="27" width="28" height="10" rx="2" fill="#e8f0ff"/><path d="M38 32h18M4 32h6M14 27v-3M20 27v-3M26 27v-3M32 27v-3"/>'),
  '바느질용 바늘': S('<path d="M10 54L52 12" stroke-width="2.6"/><ellipse cx="49" cy="15" rx="2" ry="4" transform="rotate(45 49 15)" fill="#fff"/><path d="M50 14c6 6 4 20-10 26" stroke="#e0383e" stroke-width="1.6"/>'),
  '코바늘': S('<path d="M12 52L48 16" stroke-width="4" stroke="#7a4dff"/><path d="M48 16c3-3 7-1 6 3l-3 1"/>'),
  '재봉바늘': S('<rect x="28" y="6" width="8" height="18" rx="2" fill="#dfe6ef"/><path d="M32 24v32" stroke-width="2.6"/><ellipse cx="32" cy="48" rx="1.2" ry="3" fill="#fff"/>'),
};

// 공통 기준 및 공항별 특별 규정
const RULES = [
  {
    title: '표기 기준', icon: '🏷️',
    items: [
      '<b class="t-ok">가능</b> 별도 조건 없이 가능하다고 자료에 기재됨',
      '<b class="t-cond">조건부</b> 용량, 포장, 승인 등 조건을 충족하면 가능 — 항공사별 확인 필요',
      '<b class="t-no">불가</b> 반입 불가',
      '<b class="t-check">확인 필요</b> 제공된 자료에 해당 물품의 구체적인 규정이 없음',
    ],
  },
  {
    title: '액체·젤류 공통 기준', icon: '🧴',
    items: [
      `국제선 기내 휴대: 개별 용기 <b>100ml 이하</b>, 1인당 <b>${ZIP}</b>`,
      '용기에 <b>용량 표기가 없을 경우 기내 반입 불가</b>',
      '국내선: 개별 용기당 <b>500ml 이하</b>, 1인 합계 <b>2L 이내</b> 반입 가능',
      '국내선 스프레이류(스프레이·향수·방향제·탈취제·미스트): 인화성이 없는 것만 총 2kg(2L) 범위 내에서 1개당 500g(500ml) 이하',
      '액체·젤 형태 음식물은 100ml 초과 시 위탁수하물로 처리',
      '손소독제는 1인당 총 500ml 이하',
      '파우더는 미국행의 경우 350ml 초과 시 추가 검사',
    ],
  },
  {
    title: '배터리 기준', icon: '🔋',
    items: [
      '리튬 이온 배터리(보조배터리·여분 배터리)는 화재 위험 때문에 <b>위탁수하물 절대 불가</b>',
      '보조배터리: 100Wh 이하 1인당 최대 2개 / 100Wh 초과~160Wh 이하 항공사 승인 후 최대 2개 / 160Wh 초과 반입 불가',
      '보조배터리 금속 단자는 절연테이프로 감싸거나 개별 포장',
      '배터리 내장형·외장형 기기: 용량 100Wh 이하 기내 반입 가능, 100Wh 초과 시 기내 반입 불가',
      '보조배터리를 제외한 100Wh 이하 배터리 기기는 기내에 <b>최대 5개</b>까지',
      '배터리 내장형 기기: 위탁은 전원을 끄면 가능하나 기내 권장',
      '배터리 외장형(분리형) 기기: 배터리는 반드시 기내 휴대, 본체만 위탁 가능',
      '습식 배터리는 항공기 탑재 불가',
    ],
  },
  {
    title: '라이터·인화성 물품', icon: '🔥',
    items: [
      '소형 안전 라이터·안전성냥은 1인당 1개 기내 휴대, 위탁 불가',
      '<b>중국</b>: 라이터는 기내·위탁 모두 불가',
      '토치 라이터(버너 라이터)와 토치는 기내·위탁 모두 불가',
      '딱성냥(마찰성냥)과 대형 곽성냥은 기내 및 위탁수하물 모두 불가',
      '인화성 가스·액체 및 가스 용기는 기내 및 위탁수하물 모두 불가',
    ],
  },
  {
    title: '날카로운 물품', icon: '✂️',
    items: [
      '칼날이 있는 물품은 칼날 길이와 보호캡 유무에 따라 기내 반입 여부가 달라짐',
      '칼(커터칼·맥가이버칼·분리형 면도날)은 기내 휴대 불가, 위탁수하물 가능',
      '공구(드라이버·렌치·펜치·망치 등)는 기내 불가, 위탁 가능',
      '바늘(낚싯바늘·주사바늘·바느질용 바늘 등)은 기내·위탁 모두 가능',
    ],
  },
  {
    title: '식품·의약품', icon: '💊',
    items: [
      '고체 형태의 음식물은 기내 및 위탁수하물 모두 가능',
      '액체·젤 형태의 음식물은 100ml 초과 시 위탁수하물로 처리',
      '한약·홍삼 등 건강보조식품은 고체(알약·가루 포함)면 용량 제한 없이 기내 및 위탁 가능. 액체 형태는 액체류 규정 적용',
      '만 6세 이하 어린아이 동반 시 우유, 물, 주스, 이유식 등은 항공여행 중 사용할 분량에 한해 기내 반입 가능',
    ],
  },
];

const AIRPORTS = [
  ['런던 히드로', '영국', '액체류 용기 최대 2L, 투명 지퍼백 불필요', 'T2, T3, T4, T5'],
  ['런던 개트윅', '영국', '액체류 용기 최대 2L', '금속·이중벽 용기 제외 출발 보안검색'],
  ['프라하 바츨라프 하벨', '체코', '100mL 초과~2L 용기 1개 추가 허용', 'T2'],
  ['프랑크푸르트', '독일', '액체류 용기 최대 2L, 전자기기 가방에서 꺼낼 필요 없음', 'T1 대부분, T3 전체'],
  ['취리히', '스위스', '액체류 용기 최대 2L, 투명 지퍼백 불필요', 'Security Control Building 출발 검색'],
  ['뉘른베르크', '독일', '액체류 용기 최대 2L, 1L 지퍼백 불필요', 'CT 검색 구역'],
  ['빈 국제공항', '오스트리아', '액체류 용기 최대 2L', '모든 터미널 중앙 보안검색대'],
  ['로마 피우미치노', '이탈리아', '액체류 용기 최대 2L', '일반 출발 검색 (미국·이스라엘행 등 일부 예외)'],
  ['밀라노 리나테', '이탈리아', '액체류·에어로졸·젤 용기 최대 2L', '공항 보안검색'],
  ['밀라노 말펜사', '이탈리아', '액체류 용기 최대 2L', 'T1'],
  ['볼로냐', '이탈리아', '액체류 용기 최대 2L', '모든 보안검색대'],
  ['토리노', '이탈리아', '액체류 100mL 초과 허용', 'Fast Track 이용객'],
  ['밀라노 베르가모', '이탈리아', '액체류 용기 최대 2L', 'CT 검색장비 이용 보안검색'],
];
