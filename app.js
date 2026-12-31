(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().replace(/[\s·().,\-]/g, '');

  const LABEL = { ok: '가능', cond: '조건부', no: '불가', check: '확인 필요' };
  const CAUTION = '주의하세요';
  const ZONES = {
    cabin: { label: '기내 가방', en: 'CABIN BAG', icon: '🎒', desc: '비행기 안에 들고 타는 가방' },
    checked: { label: '위탁 수하물', en: 'CHECKED BAG', icon: '🧳', desc: '카운터에서 부치는 캐리어' },
    no: { label: '두고 가세요', en: 'NOT ALLOWED', icon: '⛔', desc: '기내·위탁 모두 반입 불가' },
    check: { label: '확인이 필요해요', en: 'CHECK WITH AIRLINE', icon: '❓', desc: '자료에 규정이 없거나 조건 확인 필요' },
  };

  // ---------- 상태 ----------
  const KEY = 'aircheck:v2';
  const state = Object.assign({ mode: 'intl', tab: 'search', cat: 'all', bag: [] }, load());
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ mode: state.mode, bag: state.bag })); } catch {} }
  state.bag = (state.bag || []).filter((e) => e.custom || UNITS[e.id]);

  let openId = null;
  let openMember = null;
  let query = '';

  // ---------- 규정 판단 ----------
  // 국내선 스프레이류(스프레이·향수·방향제·탈취제·미스트)는 별도 기준
  const sprayDom = (u) => state.mode === 'dom' && u.domSpray;
  const dom = (u) => state.mode === 'dom' && u.liq && !u.domSpray;
  function cabinOf(u) {
    if (u.custom) return { s: 'check', n: '' };
    if (sprayDom(u)) return { s: 'cond', n: SPRAY_DOM };
    return dom(u) ? { s: 'ok', n: u.domNote || '' } : u.cabin;
  }
  function checkedOf(u) {
    if (u.custom) return { s: 'check', n: '' };
    if (sprayDom(u)) return { s: 'ok', n: '' };
    return dom(u) ? { s: 'ok', n: '' } : u.checked;
  }
  const isCond = (u) => cabinOf(u).s === 'cond' || checkedOf(u).s === 'cond';

  function recOf(u) {
    const c = cabinOf(u).s, k = checkedOf(u).s;
    if (c === 'check' && k === 'check') return 'check';
    if (c === 'no' && k === 'no') return 'no';
    if (k === 'no' || k === 'check') return c === 'check' ? 'check' : 'cabin';
    if (c === 'no' || c === 'check') return 'checked';
    if (u.rec) return u.rec;
    if (c === 'cond' && k === 'ok') return 'checked';
    if (c === 'ok' && k === 'cond') return 'cabin';
    if (c === 'ok' && k === 'ok') return u.cat === 'elec' ? 'cabin' : 'checked';
    return 'checked';
  }
  const movable = (u) => ['ok', 'cond'].includes(cabinOf(u).s) && ['ok', 'cond'].includes(checkedOf(u).s);
  function unitOf(e) {
    if (e.custom) return { id: e.k, name: e.name, full: e.name, custom: true, cat: 'custom' };
    const u = UNITS[e.id];
    return u && e.label && u.memberRules && u.memberRules[e.label] ? { ...u, ...u.memberRules[e.label] } : u;
  }
  function zoneOf(e) {
    const u = unitOf(e);
    if (e.zone && movable(u) && (e.zone === 'cabin' || e.zone === 'checked')) return e.zone;
    return recOf(u);
  }
  const keyOf = (id, label) => id + '|' + (label || '');
  const inBag = (id, label) => state.bag.some((e) => e.k === keyOf(id, label));
  const anyInBag = (id) => state.bag.some((e) => e.id === id);

  // 보조배터리를 제외한 배터리 기기: 기내 최대 5개
  const LIMIT_MSG = `보조배터리 제외 100Wh 이하 물건 ${DEVICE_CABIN_MAX}개만 가능`;
  const cabinLimitCount = (exceptKeys = []) => state.bag.filter((e) => {
    if (e.custom || exceptKeys.includes(e.k)) return false;
    const u = unitOf(e);
    return u && u.cabinLimit && zoneOf(e) === 'cabin';
  }).length;

  function recSentence(u) {
    if (sprayDom(u)) return [recOf(u), `<b>${ZONES[recOf(u)].label}</b>을 추천해요`, '인화성 스프레이는 반입할 수 없어요.'];
    if (dom(u)) return [recOf(u), `<b>${ZONES[recOf(u)].label}</b>을 추천해요`, '국내선은 기내·위탁 모두 가능해요. (용기당 500ml 이하, 1인 합계 2L 이내)'];
    const rec = recOf(u);
    const c = cabinOf(u), k = checkedOf(u);
    switch (rec) {
      case 'cabin':
        if (k.s === 'no') return ['cabin', '반드시 <b>기내 가방</b>에 넣으세요', '위탁 수하물에는 넣을 수 없어요.'];
        return ['cabin', '<b>기내 가방</b>을 추천해요', u.tip || (k.s === 'cond' ? '위탁도 가능하지만 기내 휴대가 더 안전해요.' : '기내·위탁 어디든 넣을 수 있어요.')];
      case 'checked':
        if (c.s === 'no') return ['checked', '반드시 <b>위탁 수하물</b>에 넣으세요', '기내에는 가지고 탈 수 없어요.'];
        return ['checked', '<b>위탁 수하물</b>을 추천해요', u.tip && c.s === 'cond' ? u.tip : (u.tip || '기내·위탁 어디든 넣을 수 있어요.')];
      case 'no': return ['no', '<b>가져갈 수 없어요</b>', '기내·위탁 모두 반입 불가 물품이에요.'];
      default: return ['check', '<b>항공사에 확인</b>이 필요해요', '제공된 자료에 구체적인 규정이 없어요.'];
    }
  }

  // ---------- 렌더링: 검색 ----------
  const pill = (where, st) => `<span class="pill ${st.s}"><i>${where}</i>${LABEL[st.s]}</span>`;

  // 주의 문구: 물품별 문구가 있으면 그것, 전자기기·라이터·성냥·가위·눈썹칼은 없음
  const noCaution = (u) => u.cat === 'elec' || u.noCaution || (u.group && u.group.noCaution);
  const cautionOf = (u) => u.caution || (u.group && u.group.caution) || (noCaution(u) ? '' : CAUTION);
  const SMALL_TEXTS = [LIQ, BATTERY_WH, DEVICE_WH, SPRAY_DOM];
  function passCol(icon, title, en, st, u) {
    const c = st.s === 'cond';
    const small = c && st.n && SMALL_TEXTS.some((t) => st.n.includes(t));
    const caution = c ? cautionOf(u) : '';
    return `
      <div class="pass-col ${c ? 'is-cond' : ''}">
        <div class="pass-head"><span>${icon}</span> ${title} <em>${en}</em></div>
        <div class="badge ${st.s}">${LABEL[st.s]}</div>
        ${st.n ? `<p class="cond-text ${small ? 'liq-rule' : ''}">${esc(st.n)}</p>` : ''}
        ${caution ? `<p class="caution">⚠️ ${esc(caution)}</p>` : ''}
      </div>`;
  }

  // 선택(아직 담지 않음) 상태: "id|label" 모음
  const sel = new Set();
  let limitWarn = null;
  const pickedOf = (id) => [...sel].filter((x) => x.startsWith(id + '|')).map((x) => x.slice(id.length + 1));

  function addButtons(u, c, k) {
    const picked = pickedOf(u.id);
    const labels = picked.length ? picked : [u._label || ''];
    const data = `data-id="${u.id}" data-labels="${esc(JSON.stringify(labels))}"`;
    const what = picked.length ? `선택한 ${picked.length}개 ` : '';
    if (u.cat === 'elec') {
      const where = !picked.length && inBag(u.id, u._label) ? zoneOf(state.bag.find((e) => e.k === keyOf(u.id, u._label))) : '';
      return `
        ${where ? `<p class="in-bag-note">✓ ${ZONES[where].label}에 담겨 있어요</p>` : ''}
        <div class="add-two">
          <button class="btn btn-cabin" data-act="add" data-zone="cabin" ${data} ${c.s === 'no' ? 'disabled' : ''}>${c.s === 'no' ? '기내 불가' : `🎒 ${what}기내에 담기`}</button>
          <button class="btn btn-checked" data-act="add" data-zone="checked" ${data} ${k.s === 'no' ? 'disabled' : ''}>${k.s === 'no' ? '위탁 불가' : `🧳 ${what}위탁에 담기`}</button>
        </div>`;
    }
    if (!picked.length && inBag(u.id, u._label)) {
      return `<button class="btn btn-ghost" data-act="toggle" data-id="${u.id}" data-label="${esc(u._label || '')}">✓ 담김 · 빼기</button>`;
    }
    return `<button class="btn btn-primary" data-act="add" data-zone="" ${data}>+ ${what}내 짐에 담기</button>`;
  }

  function unitBlock(u, withTitle) {
    const c = cabinOf(u), k = checkedOf(u);
    const [tone, title, sub] = recSentence(u);
    const both = u.group && c.s === 'ok' && k.s === 'ok';
    const pass = both
      ? `<div class="pass pass-both">
          <div class="pass-col">
            <div class="pass-head"><span>🎒🧳</span> 기내 · 위탁 수하물 <em>CABIN · CHECKED</em></div>
            <div class="badge ok">둘 다 가능</div>
            <p>기내 가방과 위탁 수하물 모두 넣을 수 있어요.</p>
          </div>
        </div>`
      : `<div class="pass">
          ${passCol('🎒', '기내 휴대', 'CABIN', c, u)}
          <div class="pass-sep" aria-hidden="true"></div>
          ${passCol('🧳', '위탁 수하물', 'CHECKED', k, u)}
        </div>`;
    return `
      <div class="unit ${isCond(u) ? 'unit-cond' : ''}">
        ${withTitle ? `<div class="unit-title">${u.icon ? u.icon + ' ' : ''}${esc(u.name)}${u.warn ? ` <span class="warn-tag">⚠ ${esc(u.warn)}</span>` : ''}</div>` : ''}
        ${u.group && u.members ? `<div class="members-label">기기 선택 <small>눌러서 고른 뒤 아래 담기 버튼을 누르세요</small></div>
          <div class="members">${u.members.map((m) => memberBtn(u.id, m)).join('')}</div>` : ''}
        ${pass}
        <div class="rec rec-${tone}">
          <div><div class="rec-title">${title}</div>${sub ? `<div class="rec-sub">${esc(sub)}</div>` : ''}</div>
          ${addButtons(u, c, k)}
          ${limitWarn === u.id ? `<p class="limit-warn">${LIMIT_MSG}</p>` : ''}
        </div>
      </div>`;
  }

  const memberBtn = (id, m) => {
    const on = sel.has(keyOf(id, m)), have = inBag(id, m);
    return `<button class="member ${on ? 'on' : ''}" data-act="member" data-id="${id}" data-label="${esc(m)}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(m)}${have ? ' <i class="in-bag">담김</i>' : ''}</button>`;
  };

  // 묶음 안 개별 물품: 물품별 규정(memberRules)이 있으면 반영
  const memberUnit = (g, m) => ({ ...g, ...((g.memberRules && g.memberRules[m]) || {}), name: m, _label: m });

  function memberChips(g) {
    if ((g.members.length <= 1 && !g.img) || g.variants || g.big) return '';
    const hint = '눌러서 고른 뒤 아래 담기 버튼을 누르세요';
    if (g.img) {
      return `<div class="members-label">구성용품 <small>${hint}</small></div>
        <div class="illusts">${g.members.map((m) => {
          const on = sel.has(keyOf(g.id, m)), have = inBag(g.id, m);
          return `<button class="illust ${on ? 'on' : ''}" data-act="member" data-id="${g.id}" data-label="${esc(m)}" aria-pressed="${on}">
            <span class="illust-img">${ILLUST[m] || ''}</span><span>${esc(m)}${have ? ' <i class="in-bag">담김</i>' : ''}</span>${on ? '<b class="illust-check">✓</b>' : ''}</button>`;
        }).join('')}</div>`;
    }
    return `<div class="members-label">구성용품 <small>${hint}</small></div>
      <div class="members">${g.members.map((m) => memberBtn(g.id, m)).join('')}</div>`;
  }

  function groupRow(g, hit) {
    const open = openId === g.id;
    const cat = CATEGORIES.find((x) => x.id === g.cat);
    const preview = !g.big && (g.members.length > 1 || g.members[0] !== g.name)
      ? g.members.slice(0, 4).join(' · ') + (g.members.length > 4 ? ` 외 ${g.members.length - 4}` : '') : '';
    const pills = g.variants
      ? `<span class="pill multi">항목별 기준 다름 · ${g.variants.length}종</span>`
      : pill('기내', cabinOf(g)) + pill('위탁', checkedOf(g));
    const added = g.variants ? g.variants.some((v) => anyInBag(v.id)) : anyInBag(g.id);
    const cond = !g.variants && isCond(g);
    const member = open && openMember ? memberUnit(g, openMember) : null;

    let detail = '';
    if (open) {
      detail = `<div class="detail">
        ${g.info ? `<div class="info">${esc(g.info)}</div>` : ''}
        ${memberChips(g)}
        ${g.variants ? g.variants.map((v) => unitBlock(v, true)).join('') : member ? unitBlock(member, true) : unitBlock(g, false)}
      </div>`;
    }
    return `
      <article class="item ${open ? 'open' : ''} ${g.big ? 'big' : ''} ${cond ? 'has-cond' : ''}">
        <div class="item-row">
          <button class="item-main" data-act="open" data-id="${g.id}" aria-expanded="${open}">
            ${g.big ? `<span class="big-icon">${g.icon}</span>` : ''}
            <span class="item-name">
              <span>${esc(g.name)}</span>
              ${hit ? `<small class="hit">“${esc(hit)}” 포함</small>` : preview ? `<small>${esc(preview)}</small>` : ''}
              ${query && cat ? `<small>${cat.icon} ${cat.name}</small>` : ''}
            </span>
            <span class="pills">${pills}</span>
          </button>
          <button class="add ${added ? 'added' : ''}" data-act="open" data-id="${g.id}" aria-label="${open ? '접기' : '자세히 보기'}">${added ? '✓' : open ? '⌃' : '›'}</button>
        </div>
        ${g.big && !g.variants ? `<div class="big-members"><div class="big-hint">기기를 눌러 고른 뒤 담기 버튼을 누르세요</div>${g.members.map((m) => memberBtn(g.id, m)).join('')}</div>` : ''}
        ${g.big && g.variants && !open ? `<div class="big-members big-variants">${g.variants.map((v) => `<button class="big-variant" data-act="open" data-id="${g.id}"><b>${v.icon || ''} ${esc(v.name)}</b><small>${v.members.length}종 · 눌러서 선택</small></button>`).join('')}</div>` : ''}
        ${detail}
      </article>`;
  }

  function searchGroups(q) {
    const n = norm(q);
    const out = [];
    for (const g of GROUPS) {
      const name = norm(g.name);
      let score = -1, hit = '';
      if (name === n) score = 0;
      else if (name.startsWith(n)) score = 1;
      else if (name.includes(n)) score = 2;
      if (score < 0) {
        const m = g.members.find((x) => norm(x).includes(n));
        if (m) { score = norm(m) === n ? 0.5 : 2.5; hit = m; }
      }
      if (score < 0 && g.variants) {
        const v = g.variants.find((x) => norm(x.name).includes(n));
        if (v) { score = 2.5; hit = v.name; }
      }
      if (score < 0 && norm(g.kw || '').includes(n)) score = 3;
      if (score >= 0) out.push({ score, g, hit });
    }
    return out.sort((a, b) => a.score - b.score);
  }

  function renderSearch() {
    $('#q-clear').hidden = !query;
    const quick = $('#quick'), cats = $('#cats'), list = $('#list');
    if (query) {
      quick.hidden = true; cats.hidden = true;
      const res = searchGroups(query);
      if (res.length === 1 && openId === null) openId = res[0].g.id;
      list.innerHTML = res.length
        ? `<div class="list-head">검색 결과 ${res.length}개</div>` + res.map((r) => groupRow(r.g, r.hit)).join('')
        : `<div class="empty">
            <div class="empty-icon">🔍</div>
            <p><b>“${esc(query)}”</b>에 대한 규정이 자료에 없어요.</p>
            <p class="muted">직접 추가하면 ‘확인 필요’ 목록에 담아 둘게요.</p>
            <button class="btn btn-primary" data-act="custom">+ “${esc(query)}” 직접 추가</button>
          </div>`;
      return;
    }
    quick.hidden = false; cats.hidden = false;
    quick.innerHTML = `<span class="quick-label">자주 찾는 항목</span>` + QUICK_PICKS
      .map((name) => GROUPS.find((g) => g.name === name)).filter(Boolean)
      .map((g) => `<button class="chip-sm" data-act="quick" data-id="${g.id}">${esc(g.name)}</button>`).join('');
    cats.innerHTML = [{ id: 'all', name: '전체', icon: '✈️' }, ...CATEGORIES]
      .map((c) => `<button class="cat ${state.cat === c.id ? 'on' : ''}" data-act="cat" data-id="${c.id}" role="tab" aria-selected="${state.cat === c.id}"><span>${c.icon}</span>${c.name}</button>`).join('');
    const sections = state.cat === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.id === state.cat);
    list.innerHTML = sections.map((c) => `
      <div class="list-head">${c.icon} ${c.name}</div>
      ${GROUPS.filter((g) => g.cat === c.id).map((g) => groupRow(g)).join('')}`).join('');
  }

  // ---------- 렌더링: 내 짐 ----------
  function renderBag() {
    const entries = state.bag.map((e) => ({ e, u: unitOf(e), zone: zoneOf(e) })).filter((x) => x.u);
    const packable = entries.filter((x) => x.zone !== 'no');
    const done = packable.filter((x) => x.e.done).length;
    const pct = packable.length ? Math.round((done / packable.length) * 100) : 0;
    const cnt = (z) => entries.filter((x) => x.zone === z).length;
    const ready = pct === 100 && packable.length;

    $('#ticket').innerHTML = `
      <div class="ticket-main">
        <div class="ticket-top">
          <span class="ticket-label">BOARDING PASS · ${state.mode === 'intl' ? '국제선' : '국내선'}</span>
          <span class="ticket-status ${ready ? 'ready' : ''}">${ready ? 'READY ✓' : 'PACKING'}</span>
        </div>
        <div class="route">
          <div><b>HOME</b><small>짐 싸기</small></div>
          <div class="route-line"><span class="route-plane" style="left:${pct}%">✈</span></div>
          <div><b>GATE</b><small>탑승 준비</small></div>
        </div>
        <div class="ticket-progress"><b>${pct}%</b> 준비 완료 · ${done}/${packable.length}개 챙김</div>
      </div>
      <div class="ticket-stub">
        <div><small>기내</small><b>${cnt('cabin')}</b></div>
        <div><small>위탁</small><b>${cnt('checked')}</b></div>
        <div><small>금지</small><b>${cnt('no')}</b></div>
      </div>`;

    if (!entries.length) {
      $('#bag').innerHTML = `
        <div class="empty">
          <div class="empty-icon">🧳</div>
          <p><b>아직 담은 물품이 없어요</b></p>
          <p class="muted">물품 검색에서 <b>+</b>를 눌러 짐을 담으면<br/>기내 가방과 위탁 수하물로 자동 분류돼요.</p>
          <button class="btn btn-primary" data-act="go" data-id="search">물품 담으러 가기</button>
        </div>`;
      return;
    }

    $('#bag').innerHTML = ['cabin', 'checked', 'no', 'check'].map((z) => {
      const list = entries.filter((x) => x.zone === z);
      if (!list.length) return '';
      const Z = ZONES[z];
      return `
        <section class="zone zone-${z}">
          <header class="zone-head">
            <span class="zone-icon">${Z.icon}</span>
            <div><h2>${Z.label} <em>${Z.en}</em></h2><p>${Z.desc}</p></div>
            <span class="zone-count">${list.length}</span>
          </header>
          ${zoneNotice(z, list)}
          <ul class="zone-list">${list.map((x) => bagRow(x, z)).join('')}</ul>
        </section>`;
    }).join('') + `<button class="btn btn-text danger" data-act="reset">전체 비우기</button>`;
  }

  function zoneNotice(z, list) {
    const notes = [];
    if (z === 'cabin') {
      if (state.mode === 'intl' && list.some((x) => x.u.liq)) notes.push(`🧴 액체·젤류는 <b>100ml 이하 용기</b>에 담아 <b>${ZIP}</b>에 넣으세요. <b>용량 표기가 없는 용기는 기내 반입 불가</b>예요.`);
      if (state.mode === 'dom' && list.some((x) => x.u.liq)) notes.push('🧴 국내선 액체류: 개별 용기당 <b>500ml 이하</b>, 1인 합계 <b>2L 이내</b>');
      if (list.some((x) => x.u.cat === 'elec')) notes.push(`🔋 보조배터리·분리한 배터리는 <b>위탁 절대 불가</b>! 보조배터리를 제외한 100Wh 이하 배터리 기기는 기내에 <b>최대 ${DEVICE_CABIN_MAX}개</b>까지 (현재 ${cabinLimitCount()}개)`);
      if (list.some((x) => x.u.cat === 'fire')) notes.push('🔥 라이터·성냥은 1인당 1개만 몸에 지니고 탈 수 있어요. 중국은 라이터 반입 불가.');
    }
    if (z === 'checked') {
      if (list.some((x) => x.u.cat === 'elec')) notes.push('⚡ 위탁하는 전자기기는 <b>전원을 완전히 끄고</b>, 분리형 배터리는 빼서 기내로 옮기세요.');
      if (list.some((x) => x.u.liq)) notes.push('🧴 액체류는 새지 않도록 지퍼백·랩으로 한 번 더 감싸 주세요.');
    }
    if (z === 'no') notes.push('이 물품들은 공항 보안검색에서 압수될 수 있어요. 집에 두고 가세요.');
    if (z === 'check') notes.push('이용하는 항공사 홈페이지 또는 고객센터에서 반입 가능 여부를 확인하세요.');
    return notes.length ? `<div class="notice">${notes.map((n) => `<p>${n}</p>`).join('')}</div>` : '';
  }

  function bagRow({ e, u }, z) {
    const st = z === 'cabin' ? cabinOf(u) : z === 'checked' ? checkedOf(u) : null;
    let note = st && st.s === 'cond' ? st.n : '';
    if (z === 'no') note = cabinOf(u).n || checkedOf(u).n;
    if (z === 'check' && !u.custom) note = [cabinOf(u).s === 'check' ? '' : '기내: ' + LABEL[cabinOf(u).s], checkedOf(u).s === 'check' ? '' : '위탁: ' + LABEL[checkedOf(u).s]].filter(Boolean).join(' · ');
    if (u.custom) note = '직접 추가한 물품 · 자료에 규정 없음';
    const name = e.label ? `${e.label} <small>${esc(u.full)}</small>` : esc(u.full);
    const canMove = (!u.custom && movable(u) && (z === 'cabin' || z === 'checked')) || (u.lockCabin && z === 'cabin');
    const done = z !== 'no' && e.done;
    return `
      <li class="bag-item ${done ? 'done' : ''}">
        ${z === 'no' ? '<span class="x-mark">✕</span>' : `<button class="tick ${done ? 'on' : ''}" data-act="done" data-k="${esc(e.k)}" aria-label="챙김 표시">${done ? '✓' : ''}</button>`}
        <div class="bag-text">
          <span class="bag-name">${e.label ? esc(e.label) + ` <small>${esc(u.full)}</small>` : name}</span>
          ${note && !(st && st.s === 'cond') ? `<span class="bag-note ${st && st.s === 'cond' ? 'is-cond' : ''}">${esc(note)}</span>` : ''}
        </div>
        ${canMove ? `<button class="move" data-act="move" data-k="${esc(e.k)}">${z === 'cabin' ? '위탁으로 ⇄' : '기내로 ⇄'}</button>` : ''}
        <button class="icon-btn del" data-act="remove" data-k="${esc(e.k)}" aria-label="삭제">✕</button>
      </li>`;
  }

  // ---------- 렌더링: 규정 ----------
  function renderRules() {
    $('#rules').innerHTML = RULES.map((r, i) => `
      <details class="rule" ${i < 2 ? 'open' : ''}>
        <summary><span>${r.icon}</span>${r.title}</summary>
        <ul>${r.items.map((t) => `<li>${t}</li>`).join('')}</ul>
      </details>`).join('') + `
      <details class="rule">
        <summary><span>🌍</span>공항별 특별 규정 (액체류 완화)</summary>
        <p class="rule-desc">아래 공항은 최신 CT 검색장비 도입 등으로 액체류 기준이 완화되어 있어요. 단, 적용 범위(터미널·검색대)를 꼭 확인하세요.</p>
        <div class="airports">
          ${AIRPORTS.map(([name, country, rule, scope], i) => `
            <div class="airport">
              <div class="airport-no">${String(i + 1).padStart(2, '0')}</div>
              <div class="airport-body">
                <div class="airport-name">${name} <small>${country}</small></div>
                <div class="airport-rule">${rule}</div>
                <div class="airport-scope">적용: ${scope}</div>
              </div>
            </div>`).join('')}
        </div>
      </details>`;
  }

  // ---------- 공통 ----------
  function render() {
    $$('.view').forEach((v) => (v.hidden = v.id !== 'view-' + state.tab));
    $$('.tab').forEach((t) => t.classList.toggle('on', t.dataset.tab === state.tab));
    $$('.mode-btn').forEach((b) => { const on = b.dataset.mode === state.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    const n = state.bag.length;
    $('#bag-count').hidden = !n; $('#bag-count').textContent = n;
    if (state.tab === 'search') renderSearch();
    if (state.tab === 'bag') renderBag();
    if (state.tab === 'rules') renderRules();
  }

  function showBlocked(e, title, sub) {
    const u = unitOf(e);
    let m = $('#modal');
    if (!m) { m = document.createElement('div'); m.id = 'modal'; m.className = 'modal'; document.body.appendChild(m); }
    m.innerHTML = `
      <div class="modal-back" data-act="modal-close"></div>
      <div class="modal-box" role="alertdialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-icon">🔋</div>
        <div class="modal-name">${esc(e.label || u.full)}</div>
        <p id="modal-title" class="modal-no">${title}</p>
        <p class="modal-sub">${sub}</p>
        <button class="btn btn-primary" data-act="modal-close">확인</button>
      </div>`;
    m.hidden = false;
    m.querySelector('.btn').focus();
  }

  let toastTimer;
  function toast(html) {
    const t = $('#toast');
    t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function addItems(id, labels, zone) {
    if (zone === 'cabin') {
      const keys = labels.map((l) => keyOf(id, l));
      const limited = labels.filter((l) => { const u = unitOf({ id, label: l }); return u && u.cabinLimit; }).length;
      if (limited && cabinLimitCount(keys) + limited > DEVICE_CABIN_MAX) { limitWarn = id; renderSearch(); return; }
    }
    limitWarn = null;
    labels.forEach((l) => {
      const k = keyOf(id, l);
      const e = state.bag.find((x) => x.k === k);
      if (e) { if (zone) e.zone = zone; }
      else state.bag.push({ k, id, label: l, done: false, ...(zone ? { zone } : {}) });
      sel.delete(k);
    });
    const first = state.bag.find((x) => x.k === keyOf(id, labels[0]));
    const z = zoneOf(first);
    const name = labels.length > 1 ? `${labels[0]} 외 ${labels.length - 1}개` : (labels[0] || UNITS[id].full);
    toast(`${ZONES[z].icon} <b>${esc(name)}</b> → ${ZONES[z].label}`);
    save(); render();
  }

  function toggle(id, label) {
    const u = UNITS[id];
    const k = keyOf(id, label);
    const name = label || u.full;
    // 묶음 전체(+) 버튼: 이미 담긴 게 있으면 해당 묶음 모두 빼기
    const existing = label ? state.bag.filter((e) => e.k === k) : state.bag.filter((e) => e.id === id);
    if (existing.length) {
      state.bag = state.bag.filter((e) => !existing.includes(e));
      toast(`<b>${esc(name)}</b> 빼기 완료`);
    } else {
      state.bag.push({ k, id, label: label || '', done: false });
      const z = recOf(u);
      toast(`${ZONES[z].icon} <b>${esc(name)}</b> → ${ZONES[z].label}`);
    }
    save(); render();
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const { act, id, k, label } = el.dataset;
    const entry = state.bag.find((e) => e.k === k);
    switch (act) {
      case 'open': openId = openId === id ? null : id; openMember = null; limitWarn = null; renderSearch(); break;
      case 'toggle': toggle(id, label || ''); break;
      case 'member': {
        // 누르면 선택만 하고, 담기 버튼을 눌러야 내 짐에 담김
        const key = keyOf(id, label);
        if (sel.has(key)) sel.delete(key); else sel.add(key);
        const u = UNITS[id];
        if (u && !u.group) {
          openId = id;
          if (u.big || (u.memberRules && u.memberRules[label])) openMember = sel.has(key) ? label : null;
        }
        limitWarn = null;
        renderSearch();
        break;
      }
      case 'add': addItems(id, JSON.parse(el.dataset.labels), el.dataset.zone || ''); break;
      case 'quick': openId = id; query = GROUPS.find((g) => g.id === id).name; $('#q').value = query; renderSearch(); break;
      case 'cat': state.cat = id; openId = null; renderSearch(); break;
      case 'custom': {
        const name = query.trim();
        if (!name) break;
        state.bag.push({ k: 'c' + Date.now(), name, custom: true, done: false });
        save(); toast(`❓ <b>${esc(name)}</b> → 확인 필요 목록`);
        query = ''; $('#q').value = ''; render();
        break;
      }
      case 'done': if (entry) { entry.done = !entry.done; save(); renderBag(); } break;
      case 'move': {
        if (!entry) break;
        const u = unitOf(entry);
        if (u.lockCabin) { showBlocked(entry, '위탁 수하물로 변경 불가', '분리한 배터리는 화재 위험 때문에 위탁 수하물에 넣을 수 없어요.<br/>반드시 <b>기내 가방</b>에 넣으세요.'); break; }
        const to = zoneOf(entry) === 'cabin' ? 'checked' : 'cabin';
        if (to === 'cabin' && u.cabinLimit && cabinLimitCount([entry.k]) + 1 > DEVICE_CABIN_MAX) {
          showBlocked(entry, '기내 가방으로 변경 불가', LIMIT_MSG + '해요.<br/>위탁 수하물에 넣거나 다른 기기를 빼 주세요.');
          break;
        }
        entry.zone = to; save(); renderBag(); break;
      }
      case 'remove': state.bag = state.bag.filter((e) => e.k !== k); save(); render(); break;
      case 'reset': if (confirm('담은 짐을 모두 비울까요?')) { state.bag = []; save(); render(); } break;
      case 'modal-close': $('#modal').hidden = true; break;
      case 'go': state.tab = id; render(); window.scrollTo(0, 0); break;
    }
  });

  $$('.tab').forEach((t) => t.addEventListener('click', () => { state.tab = t.dataset.tab; render(); window.scrollTo(0, 0); }));
  $$('.mode-btn').forEach((b) => b.addEventListener('click', () => {
    state.mode = b.dataset.mode; save(); render();
  }));
  $('#q').addEventListener('input', (e) => { query = e.target.value.trim(); openId = null; renderSearch(); });
  $('#q-clear').addEventListener('click', () => { query = ''; $('#q').value = ''; openId = null; renderSearch(); $('#q').focus(); });

  // 시작 화면: 국제선/국내선을 고르면 앱이 열림
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-start]');
    if (!b) return;
    state.mode = b.dataset.start; save();
    $('#start').hidden = true; document.body.classList.remove('starting');
    render();
  });

  render();
})();
