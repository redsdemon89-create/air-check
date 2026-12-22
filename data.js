// AIR CHECK — 물품별 수하물 규정 데이터
// 상태: ok = 가능, cond = 조건부 가능, no = 불가, check = 확인 필요(자료에 구체적 규정 없음)
// liq: true → 국제선 액체류 규정(100ml 이하 용기, 1L 지퍼백) 적용 물품. 국내선에서는 기내 용량 제한 없음.
// rec: 기본 추천 위치를 직접 지정할 때 사용 ('cabin' | 'checked')

const CATEGORIES = [
  { id: 'beauty', name: '화장품·미용', icon: '💄' },
  { id: 'liquid', name: '액체·젤·스프레이', icon: '🧴' },
  { id: 'elec', name: '전자기기·배터리', icon: '🔋' },
  { id: 'fire', name: '라이터·인화성', icon: '🔥' },
  { id: 'sharp', name: '날카로운 물품·공구', icon: '✂️' },
  { id: 'life', name: '식품·의약품·생활', icon: '💊' },
];

const LIQ = '100ml 이하 용기, 1L 지퍼백';
const LIQ_TIP = '100ml 이하 소용량은 1L 투명 지퍼백에 넣으면 기내 반입도 가능해요.';
const NO_RULE = '자료에 구체적인 규정이 없어요. 항공사에 확인하세요.';

const ok = (n = '') => ({ s: 'ok', n });
const cond = (n = '') => ({ s: 'cond', n });
const no = (n = '') => ({ s: 'no', n });
const chk = (n = NO_RULE) => ({ s: 'check', n });

function liquid(cat, name, kw = '', extra = {}) {
  return { cat, name, kw, cabin: cond(LIQ), checked: ok(), liq: true, tip: LIQ_TIP, ...extra };
}

const ITEMS = [
  // 1. 화장품·미용용품
  liquid('beauty', '스킨', '스킨케어 화장수'),
  liquid('beauty', '토너', '화장수'),
  liquid('beauty', '로션', '크림 바디로션'),
  liquid('beauty', '에센스', ''),
  liquid('beauty', '세럼', '앰플'),
  liquid('beauty', '선크림', '썬크림 자외선차단제'),
  liquid('beauty', '향수', '퍼퓸'),
  liquid('beauty', '미스트', ''),
  { cat: 'beauty', name: '파운데이션', kw: '화장품', cabin: cond('액체형은 ' + LIQ), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'beauty', name: '쿠션', kw: '쿠션팩트 화장품', cabin: cond('액체형은 ' + LIQ), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'beauty', name: '컨실러', kw: '화장품', cabin: cond('액체형은 ' + LIQ), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'beauty', name: '립스틱', kw: '립 화장품', cabin: chk(), checked: chk() },
  liquid('beauty', '립틴트', '틴트 립'),
  liquid('beauty', '마스카라', ''),
  liquid('beauty', '립글로스', '립'),
  { cat: 'beauty', name: '데오드란트 (고체)', kw: '데오도란트 스틱', cabin: ok(), checked: ok() },
  { cat: 'beauty', name: '데오드란트 (스프레이)', kw: '데오도란트', cabin: cond('100ml 이하'), checked: ok(), tip: '100ml 이하 소용량은 기내 반입도 가능해요.' },
  { cat: 'beauty', name: '렌즈 세척액', kw: '렌즈 식염수 보존액', cabin: cond('100ml 이하'), checked: ok(), liq: true, tip: '100ml 이하 소용량은 기내 반입도 가능해요.' },
  liquid('beauty', '네일 리무버', '아세톤 매니큐어'),
  liquid('beauty', '클렌징오일', '클렌저'),
  liquid('beauty', '클렌징워터', '클렌저'),
  { cat: 'beauty', name: '유선 고데기', kw: '고데기 매직기', cabin: ok(), checked: ok() },
  { cat: 'beauty', name: '무선 고데기', kw: '고데기 충전식', cabin: no(), checked: no() },
  { cat: 'beauty', name: '헤어드라이어', kw: '드라이기', cabin: ok(), checked: ok() },
  { cat: 'beauty', name: '면도폼·쉐이빙폼', kw: '면도 쉐이빙', cabin: cond('100ml 이하'), checked: ok(), tip: '100ml 이하 소용량은 기내 반입도 가능해요.' },
  { cat: 'beauty', name: '파우더', kw: '가루 분말 베이비파우더', cabin: ok('미국행은 350ml 초과 시 추가 검사'), checked: ok() },
  { cat: 'beauty', name: '면세점 구매 술·화장품', kw: '면세품 주류 위스키 와인', cabin: chk(), checked: chk() },
  { cat: 'beauty', name: '모기기피제', kw: '모기 기피제 벌레', cabin: chk(), checked: chk() },
  { cat: 'beauty', name: '물티슈', kw: '티슈', cabin: ok(), checked: ok() },

  // 2. 액체류·젤류·스프레이
  liquid('liquid', '샴푸', '세면도구'),
  liquid('liquid', '린스', '컨디셔너 세면도구'),
  liquid('liquid', '트리트먼트', '헤어팩'),
  liquid('liquid', '바디워시', '샤워젤 세면도구'),
  liquid('liquid', '핸드워시', '물비누'),
  liquid('liquid', '치약', '세면도구 양치'),
  liquid('liquid', '가글액', '구강청결제 리스테린'),
  liquid('liquid', '음료수', '음료 탄산 커피'),
  liquid('liquid', '생수', '물 물병'),
  liquid('liquid', '주스', '음료'),
  { cat: 'liquid', name: '우유', kw: '음료', cabin: cond('일반 액체류 기준 적용 (' + LIQ + ')'), checked: ok(), liq: true, tip: LIQ_TIP + ' 만 6세 이하 유아 동반 시 사용할 분량은 기내 반입 가능.' },
  liquid('liquid', '꿀', '음식'),
  liquid('liquid', '잼', '음식'),
  liquid('liquid', '땅콩버터', '음식 스프레드'),
  liquid('liquid', '김치', '음식 반찬'),
  liquid('liquid', '고추장', '음식 장류'),
  liquid('liquid', '된장', '음식 장류'),
  liquid('liquid', '간장', '음식 장류'),
  liquid('liquid', '케첩', '케찹 소스'),
  liquid('liquid', '소스류', '소스 양념 드레싱'),
  { cat: 'liquid', name: '젤리(푸딩)', kw: '젤리 푸딩 간식', cabin: cond('항공사별로 다름'), checked: ok(), rec: 'checked', tip: '항공사마다 달라서 위탁 수하물을 추천해요.' },
  { cat: 'liquid', name: '헤어스프레이', kw: '스프레이 왁스', cabin: cond('100ml 이하'), checked: cond('비인화성 제품, 총 2kg/2L 이내, 개별 용기 500g/500ml 이하'), rec: 'checked', tip: '100ml 이하 소용량은 기내 반입도 가능해요.' },
  { cat: 'liquid', name: '탈취제', kw: '스프레이 페브리즈', cabin: cond('분무형은 100ml 이하'), checked: cond('비인화성 스프레이 기준 적용'), rec: 'checked' },
  { cat: 'liquid', name: '방향제', kw: '스프레이 디퓨저', cabin: cond('분무형은 100ml 이하'), checked: cond('비인화성 스프레이 기준 적용'), rec: 'checked' },
  { cat: 'liquid', name: '살충제 스프레이', kw: '모기약 에프킬라 스프레이', cabin: cond('인화성 제품은 불가능'), checked: cond('인화성 제품은 불가능'), rec: 'checked', tip: '제품 라벨의 "인화성" 표시를 꼭 확인하세요.' },
  { cat: 'liquid', name: '선스프레이', kw: '썬스프레이 자외선 스프레이', cabin: cond('100ml 이하'), checked: cond('비인화성 제품 기준 적용'), rec: 'checked' },
  liquid('liquid', '손소독제', '손세정제 소독 알코올젤'),
  liquid('liquid', '액체 접착제', '본드 풀'),

  // 3. 전자기기·배터리
  { cat: 'elec', name: '보조배터리', kw: '배터리 파워뱅크 리튬', cabin: cond('160Wh 이하 (100Wh 초과 시 항공사 승인 필요), 자료상 최대 2개'), checked: no('화재 위험 — 위탁 절대 불가') },
  { cat: 'elec', name: '여분 리튬 배터리', kw: '배터리 카메라배터리 리튬', cabin: cond('160Wh 이하 (100Wh 초과 시 항공사 승인 필요)'), checked: no('화재 위험 — 위탁 절대 불가') },
  { cat: 'elec', name: '노트북', kw: '랩탑 컴퓨터 맥북', cabin: ok(), checked: cond('전원을 끄고 위탁, 기내 휴대 권장') },
  { cat: 'elec', name: '태블릿', kw: '아이패드 패드', cabin: ok(), checked: cond('전원을 끄고 위탁 (파손 위험 — 기내 권장)') },
  { cat: 'elec', name: '휴대전화', kw: '핸드폰 스마트폰 폰', cabin: ok(), checked: cond('전원을 끄고 위탁 (파손 위험 — 기내 권장)') },
  { cat: 'elec', name: '디지털카메라', kw: '카메라', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'elec', name: '블루투스 이어폰', kw: '에어팟 이어폰 버즈', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'elec', name: '헤드폰', kw: '헤드셋', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'elec', name: '전자담배', kw: '담배 아이코스', cabin: ok(), checked: no() },
  { cat: 'elec', name: '스마트워치', kw: '애플워치 시계 갤럭시워치', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'elec', name: '휴대용 선풍기', kw: '손풍기 미니선풍기', cabin: ok(), checked: cond('배터리에 따라 다름 — 배터리를 뺄 수 있으면 배터리는 기내, 본체는 위탁'), rec: 'cabin' },
  { cat: 'elec', name: '전동칫솔', kw: '칫솔', cabin: ok(), checked: ok() },
  { cat: 'elec', name: '전자책 리더기', kw: '이북 킨들 크레마', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'elec', name: '휴대용 게임기', kw: '닌텐도 스위치 게임', cabin: ok(), checked: cond('항공사별 확인 — 리튬 배터리 내장, 기내 선호') },
  { cat: 'elec', name: '가스식 고데기', kw: '고데기 가스', cabin: no(), checked: no() },
  { cat: 'elec', name: '건전지 (AA·AAA)', kw: '배터리 알칼라인 건전지', cabin: ok('알칼라인 배터리 기준'), checked: ok('알칼라인 배터리 기준') },
  { cat: 'elec', name: '드론', kw: '', cabin: ok(), checked: cond('배터리는 기내, 기체는 위탁 가능') },
  { cat: 'elec', name: '전동면도기', kw: '면도기 쉐이버', cabin: ok(), checked: cond('배터리 일체형: 전원을 끄고 위탁 가능 / 분리형·여분 배터리: 기내 휴대 필수') },
  { cat: 'elec', name: '습식 배터리', kw: '배터리 납축전지', cabin: no('항공기 탑재 불가'), checked: no('항공기 탑재 불가') },

  // 4. 라이터·인화성 물품·위험물
  { cat: 'fire', name: '일반 라이터', kw: '라이타 담배', cabin: cond('소형 안전 라이터 1인당 1개 (항공사별 다름)'), checked: no() },
  { cat: 'fire', name: '라이터 오일', kw: '라이타', cabin: no(), checked: no() },
  { cat: 'fire', name: '토치 라이터', kw: '라이타 토치', cabin: chk(), checked: chk() },
  { cat: 'fire', name: '주방용 가스토치', kw: '토치 캠핑', cabin: no(), checked: no() },
  { cat: 'fire', name: '부탄가스', kw: '가스 캠핑', cabin: no(), checked: no() },
  { cat: 'fire', name: '성냥 (소형 안전성냥)', kw: '성냥', cabin: cond('소형 안전성냥 1인당 1개 (항공사별 다름)'), checked: no() },
  { cat: 'fire', name: '딱성냥·대형 곽성냥', kw: '성냥 마찰성냥', cabin: no(), checked: no() },
  { cat: 'fire', name: '페인트 스프레이', kw: '스프레이 락카', cabin: no(), checked: no() },
  { cat: 'fire', name: '캠핑용 연료', kw: '캠핑 연료 가스', cabin: no(), checked: no() },

  // 5. 날카로운 물품·공구류
  { cat: 'sharp', name: '가위', kw: '', cabin: cond('날 길이 6cm 이하'), checked: ok() },
  { cat: 'sharp', name: '커터칼', kw: '칼 카터칼', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '문구용 칼', kw: '칼', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '맥가이버칼', kw: '칼 스위스 나이프', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '면도날 (분리형)', kw: '면도날 면도기', cabin: no('분리형 면도날 기준'), checked: ok() },
  { cat: 'sharp', name: '일회용 면도기', kw: '면도기', cabin: ok(), checked: ok() },
  { cat: 'sharp', name: '손톱깎이', kw: '손톱 깍이', cabin: ok(), checked: ok() },
  { cat: 'sharp', name: '눈썹칼', kw: '칼 미용', cabin: cond('칼날 길이 6cm 미만, 플라스틱 보호캡 필요'), checked: ok() },
  { cat: 'sharp', name: '족집게·핀셋', kw: '족집게 핀셋', cabin: ok(), checked: ok() },
  { cat: 'sharp', name: '바늘', kw: '바느질 주사침', cabin: ok('의료용 주사침 등 의료용품 기준'), checked: ok() },
  { cat: 'sharp', name: '드라이버', kw: '공구', cabin: no('공구류 기준'), checked: ok() },
  { cat: 'sharp', name: '렌치', kw: '공구 스패너', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '펜치', kw: '공구', cabin: no('공구류 기준'), checked: ok() },
  { cat: 'sharp', name: '망치', kw: '공구', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '공구 세트', kw: '공구', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '다용도 공구', kw: '공구 멀티툴', cabin: no(), checked: ok() },
  { cat: 'sharp', name: '낚싯바늘', kw: '낚시', cabin: chk(), checked: chk() },

  // 6. 식품·의약품·생활용품
  { cat: 'life', name: '과자', kw: '간식 음식', cabin: ok('고체 형태'), checked: ok() },
  { cat: 'life', name: '초콜릿', kw: '간식 음식', cabin: ok('고체 형태'), checked: ok() },
  { cat: 'life', name: '사탕', kw: '간식 음식', cabin: ok('고체 형태'), checked: ok() },
  { cat: 'life', name: '컵라면', kw: '라면 음식', cabin: chk(), checked: ok() },
  { cat: 'life', name: '즉석밥', kw: '햇반 음식', cabin: ok('고체 형태'), checked: ok() },
  { cat: 'life', name: '견과류', kw: '견과 간식 음식', cabin: ok('고체 형태'), checked: ok() },
  { cat: 'life', name: '육류', kw: '고기 육포 소시지 음식', cabin: cond('항공기 반입은 가능, 도착 공항 입국 금지'), checked: cond('항공사별 다름'), rec: 'checked', tip: '많은 국가에서 육류 입국을 금지해요. 도착 국가 검역 규정을 확인하세요.' },
  { cat: 'life', name: '한약·홍삼 (환·가루)', kw: '홍삼 한약 건강보조식품 영양제', cabin: ok('고체 형태는 용량 제한 없음'), checked: ok() },
  { cat: 'life', name: '한약·홍삼 (액상)', kw: '홍삼 한약 건강보조식품 파우치', cabin: cond('액체류 규정 적용 (' + LIQ + ')'), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'life', name: '처방약', kw: '약 의약품', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '일반약', kw: '약 의약품 영양제 진통제', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '액체형 의약품', kw: '약 시럽 물약', cabin: cond('100ml 이하, 초과 시 처방전 또는 의사 소견서 등 필요'), checked: ok(), tip: '여행 중 필요한 양은 처방전을 챙겨 기내에 가져갈 수 있어요.' },
  { cat: 'life', name: '연고', kw: '약 크림', cabin: cond('젤류 기준 적용, 100ml 이하'), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'life', name: '파스', kw: '약 패치', cabin: ok(), checked: ok() },
  { cat: 'life', name: '소독약', kw: '약 과산화수소 빨간약', cabin: cond('액체류 기준 적용, 100ml 이하'), checked: ok(), liq: true, tip: LIQ_TIP },
  { cat: 'life', name: '주사기', kw: '인슐린 의료', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '수은 체온계', kw: '체온계', cabin: no(), checked: cond('보호 케이스에 담아 1개만 위탁') },
  { cat: 'life', name: '전자체온계', kw: '체온계', cabin: ok(), checked: ok() },
  { cat: 'life', name: '기저귀', kw: '귀저기 아기 유아', cabin: ok(), checked: ok() },
  { cat: 'life', name: '목발·지팡이', kw: '목발 지팡이 보행', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '보청기', kw: '의료', cabin: ok(), checked: ok(), rec: 'cabin' },
  { cat: 'life', name: '아이스팩', kw: '보냉 얼음팩', cabin: chk(), checked: chk() },
  { cat: 'life', name: '이유식·모유 (보냉팩)', kw: '아기 유아 분유 보냉백 아이스팩', cabin: cond('완전히 얼어 있으면 기내 가능, 유아 동반 시 100ml 초과 가능'), checked: ok(), rec: 'cabin', tip: '만 6세 이하 유아 동반 시 비행 중 사용할 분량은 기내 반입 가능해요.' },
  { cat: 'life', name: '유리 제품', kw: '유리 그릇 병', cabin: ok(), checked: ok() },
];

ITEMS.forEach((it, i) => { it.id = 'i' + i; });

const QUICK_PICKS = ['보조배터리', '휴대전화', '노트북', '선크림', '샴푸', '치약', '일반 라이터', '전자담배', '처방약', '헤어드라이어'];

// 공통 기준 및 공항별 특별 규정
const RULES = [
  {
    title: '표기 기준', icon: '🏷️',
    items: [
      '<b class="t-ok">가능</b> 별도 조건 없이 가능하다고 자료에 기재됨',
      '<b class="t-cond">조건부</b> 용량, 포장, 승인 등 조건을 충족하면 가능',
      '<b class="t-no">불가</b> 반입 불가',
      '<b class="t-check">확인 필요</b> 제공된 자료에 해당 물품의 구체적인 규정이 없음',
    ],
  },
  {
    title: '액체·젤류 공통 기준', icon: '🧴',
    items: [
      '국제선 기내 휴대: 개별 용기 <b>100ml 이하</b>, 1인당 <b>1L 투명 지퍼백 1개</b>',
      '지퍼백 규격: 20.5cm × 20.5cm 또는 15cm × 25cm, 1개에 한해 반입 가능',
      '국내선: 자료에 따르면 액체류 용량 제한 없음',
      '액체·젤 형태 음식물은 100ml 초과 시 위탁수하물로 처리',
      '인화성 스프레이와 인화성 살충제는 일반 스프레이와 구분해야 함',
      '파우더는 미국행의 경우 350ml 초과 시 추가 검사',
    ],
  },
  {
    title: '배터리 기준', icon: '🔋',
    items: [
      '리튬 이온 배터리(보조배터리·여분 배터리)는 화재 위험 때문에 <b>위탁수하물 절대 불가</b>',
      '100Wh 이하: 기내 휴대 가능 / 100Wh 초과~160Wh 이하: 항공사 승인 필요',
      '160Wh 초과: 기내 및 위탁수하물 모두 불가',
      '보조배터리는 자료상 최대 2개',
      '습식 배터리는 항공기 탑재 불가',
      '드론: 배터리는 기내, 기체는 위탁 가능',
    ],
  },
  {
    title: '전동면도기 배터리', icon: '🪒',
    items: [
      '배터리 일체형: 위탁수하물 가능. 전원이 꺼져 있는지 확인',
      '배터리 분리형 및 여분 배터리: 기내 휴대 필수',
      '분리형 면도날: 기내 휴대 불가, 위탁수하물 가능',
    ],
  },
  {
    title: '라이터·인화성 물품', icon: '🔥',
    items: [
      '소형 안전 라이터·안전성냥은 1인당 1개 기내 휴대 (항공사별 다름), 위탁 불가',
      '딱성냥(마찰성냥)과 대형 곽성냥은 기내 및 위탁수하물 모두 불가',
      '인화성 가스·액체 및 가스 용기는 기내 및 위탁수하물 모두 불가',
    ],
  },
  {
    title: '날카로운 물품', icon: '✂️',
    items: [
      '칼날이 있는 물품은 칼날 길이와 보호캡 유무에 따라 기내 반입 여부가 달라짐',
      '맥가이버칼과 문구용 칼은 기내 휴대 불가, 위탁수하물 가능',
      '공구류(드라이버·렌치·펜치·망치 등)는 기내 불가, 위탁 가능',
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
