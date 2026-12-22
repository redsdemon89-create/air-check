(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).toLowerCase().replace(/[\s·().,\-]/g, '');

  const LABEL = { ok: '가능', cond: '조건부', no: '불가', check: '확인 필요' };
  const ZONES = {
    cabin: { label: '기내 가방', en: 'CABIN BAG', icon: '🎒', desc: '비행기 안에 들고 타는 가방' },
    checked: { label: '위탁 수하물', en: 'CHECKED BAG', icon: '🧳', desc: '카운터에서 부치는 캐리어' },
    no: { label: '두고 가세요', en: 'NOT ALLOWED', icon: '⛔', desc: '기내·위탁 모두 반입 불가' },
    check: { label: '확인이 필요해요', en: 'CHECK WITH AIRLINE', icon: '❓', desc: '자료에 규정이 없거나 조건 확인 필요' },
  };
  const BY_ID = Object.fromEntries(ITEMS.map((it) => [it.id, it]));

  // ---------- 상태 ----------
  const KEY = 'aircheck:v1';
  const state = Object.assign({ mode: 'intl', tab: 'search', cat: 'all', bag: [] }, load());
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
  function save() { localStorage.setItem(KEY, JSON.stringify({ mode: state.mode, bag: state.bag })); }

  let openId = null;
  let query = '';

  // ---------- 규정 판단 ----------
  function cabinOf(item) {
    if (item.custom) return { s: 'check', n: '' };
    if (state.mode === 'dom' && item.liq) return { s: 'ok', n: '국내선은 액체류 용량 제한 없음 (자료 기준)' };
    return item.cabin;
  }
  function checkedOf(item) { return item.custom ? { s: 'check', n: '' } : item.checked; }

  function recOf(item) {
    const c = cabinOf(item).s, k = checkedOf(item).s;
    if (c === 'check' && k === 'check') return 'check';
    if (c === 'no' && k === 'no') return 'no';
    if (k === 'no' || k === 'check') return c === 'check' ? 'check' : 'cabin';
    if (c === 'no' || c === 'check') return 'checked';
    if (item.rec) return item.rec;
    if (c === 'cond' && k === 'ok') return 'checked';
    if (c === 'ok' && k === 'cond') return 'cabin';
    if (c === 'ok' && k === 'ok') return item.cat === 'elec' ? 'cabin' : 'checked';
    return 'checked';
  }
  // 기내·위탁 둘 다 가능해서 사용자가 위치를 바꿀 수 있는가
  function movable(item) {
    const ok = (s) => s === 'ok' || s === 'cond';
    return ok(cabinOf(item).s) && ok(checkedOf(item).s);
  }
  function zoneOf(entry) {
    const item = itemOf(entry);
    const rec = recOf(item);
    if (entry.zone && movable(item) && (entry.zone === 'cabin' || entry.zone === 'checked')) return entry.zone;
    return rec;
  }
  function itemOf(entry) { return entry.custom ? { id: entry.id, name: entry.name, custom: true, cat: 'custom' } : BY_ID[entry.id]; }
  const inBag = (id) => state.bag.some((e) => e.id === id);

  function recSentence(item) {
    const rec = recOf(item);
    const c = cabinOf(item), k = checkedOf(item);
    switch (rec) {
      case 'cabin':
        if (k.s === 'no') return ['cabin', '반드시 <b>기내 가방</b>에 넣으세요', '위탁 수하물에는 넣을 수 없는 물품이에요.'];
        return ['cabin', '<b>기내 가방</b>을 추천해요', c.s === 'cond' ? '기내 조건을 확인하세요.' : (k.n || '위탁도 가능하지만 기내 휴대가 더 안전해요.')];
      case 'checked':
        if (c.s === 'no') return ['checked', '반드시 <b>위탁 수하물</b>에 넣으세요', '기내에는 가지고 탈 수 없어요.'];
        return ['checked', '<b>위탁 수하물</b>을 추천해요', item.tip || (c.s === 'ok' ? '기내·위탁 어디든 넣을 수 있어요.' : '')];
      case 'no': return ['no', '<b>가져갈 수 없어요</b>', '기내·위탁 모두 반입 불가 물품이에요.'];
      default: return ['check', '<b>항공사에 확인</b>이 필요해요', '제공된 자료에 구체적인 규정이 없어요.'];
    }
  }

  // ---------- 렌더링: 검색 ----------
  function pill(where, st) { return `<span class="pill ${st.s}"><i>${where}</i>${LABEL[st.s]}</span>`; }

  function itemRow(item) {
    const c = cabinOf(item), k = checkedOf(item);
    const open = openId === item.id;
    const added = inBag(item.id);
    const cat = CATEGORIES.find((x) => x.id === item.cat);
    let detail = '';
    if (open) {
      const [tone, title, sub] = recSentence(item);
      detail = `
        <div class="pass">
          <div class="pass-col">
            <div class="pass-head"><span>🎒</span> 기내 휴대 <em>CABIN</em></div>
            <div class="badge ${c.s}">${LABEL[c.s]}</div>
            ${c.n ? `<p>${esc(c.n)}</p>` : ''}
          </div>
          <div class="pass-sep" aria-hidden="true"></div>
          <div class="pass-col">
            <div class="pass-head"><span>🧳</span> 위탁 수하물 <em>CHECKED</em></div>
            <div class="badge ${k.s}">${LABEL[k.s]}</div>
            ${k.n ? `<p>${esc(k.n)}</p>` : ''}
          </div>
        </div>
        <div class="rec rec-${tone}">
          <div><div class="rec-title">${title}</div>${sub ? `<div class="rec-sub">${esc(sub)}</div>` : ''}</div>
          <button class="btn ${added ? 'btn-ghost' : 'btn-primary'}" data-act="toggle" data-id="${item.id}">${added ? '✓ 담김 · 빼기' : '+ 내 짐에 담기'}</button>
        </div>`;
    }
    return `
      <article class="item ${open ? 'open' : ''}">
        <div class="item-row">
          <button class="item-main" data-act="open" data-id="${item.id}" aria-expanded="${open}">
            <span class="item-name">${esc(item.name)}${query && cat ? `<small>${cat.icon} ${cat.name}</small>` : ''}</span>
            <span class="pills">${pill('기내', c)}${pill('위탁', k)}</span>
          </button>
          <button class="add ${added ? 'added' : ''}" data-act="toggle" data-id="${item.id}" aria-label="${added ? '내 짐에서 빼기' : '내 짐에 담기'}">${added ? '✓' : '+'}</button>
        </div>
        ${detail}
      </article>`;
  }

  function searchItems(q) {
    const n = norm(q);
    const scored = [];
    for (const it of ITEMS) {
      const name = norm(it.name), kw = norm(it.kw || '');
      let score = -1;
      if (name === n) score = 0;
      else if (name.startsWith(n)) score = 1;
      else if (name.includes(n)) score = 2;
      else if (kw.includes(n)) score = 3;
      if (score >= 0) scored.push([score, it]);
    }
    return scored.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }

  function renderSearch() {
    $('#q-clear').hidden = !query;
    const quick = $('#quick'), cats = $('#cats'), list = $('#list');
    if (query) {
      quick.hidden = true; cats.hidden = true;
      const res = searchItems(query);
      if (res.length === 1) openId = res[0].id;
      list.innerHTML = res.length
        ? `<div class="list-head">검색 결과 ${res.length}개</div>` + res.map(itemRow).join('')
        : `<div class="empty">
            <div class="empty-icon">🔍</div>
            <p><b>“${esc(query)}”</b>에 대한 규정이 자료에 없어요.</p>
            <p class="muted">직접 추가하면 ‘확인 필요’ 목록에 담아 둘게요.</p>
            <button class="btn btn-primary" data-act="custom">+ “${esc(query)}” 직접 추가</button>
          </div>`;
      return;
    }
    quick.hidden = false; cats.hidden = false;
    quick.innerHTML = `<span class="quick-label">자주 찾는 물품</span>` + QUICK_PICKS
      .map((name) => ITEMS.find((i) => i.name === name)).filter(Boolean)
      .map((it) => `<button class="chip-sm" data-act="quick" data-id="${it.id}">${esc(it.name)}</button>`).join('');
    cats.innerHTML = [{ id: 'all', name: '전체', icon: '✈️' }, ...CATEGORIES]
      .map((c) => `<button class="cat ${state.cat === c.id ? 'on' : ''}" data-act="cat" data-id="${c.id}" role="tab" aria-selected="${state.cat === c.id}"><span>${c.icon}</span>${c.name}</button>`).join('');
    const groups = state.cat === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.id === state.cat);
    list.innerHTML = groups.map((g) => `
      <div class="list-head">${g.icon} ${g.name}</div>
      ${ITEMS.filter((i) => i.cat === g.id).map(itemRow).join('')}`).join('');
  }

  // ---------- 렌더링: 내 짐 ----------
  function renderBag() {
    const entries = state.bag.map((e) => ({ e, item: itemOf(e), zone: zoneOf(e) })).filter((x) => x.item);
    const packable = entries.filter((x) => x.zone !== 'no');
    const done = packable.filter((x) => x.e.done).length;
    const pct = packable.length ? Math.round((done / packable.length) * 100) : 0;
    const cnt = (z) => entries.filter((x) => x.zone === z).length;

    $('#ticket').innerHTML = `
      <div class="ticket-main">
        <div class="ticket-top">
          <span class="ticket-label">BOARDING PASS · ${state.mode === 'intl' ? '국제선' : '국내선'}</span>
          <span class="ticket-status ${pct === 100 && packable.length ? 'ready' : ''}">${pct === 100 && packable.length ? 'READY ✓' : 'PACKING'}</span>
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

    const order = ['cabin', 'checked', 'no', 'check'];
    $('#bag').innerHTML = order.map((z) => {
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
      if (state.mode === 'intl' && list.some((x) => x.item.liq)) notes.push('🧴 액체류는 <b>100ml 이하 용기</b>에 담아 <b>1L 투명 지퍼백 1개</b>(20.5×20.5cm 또는 15×25cm)에 넣으세요.');
      if (list.some((x) => /배터리/.test(x.item.name))) notes.push('🔋 리튬 배터리는 위탁 절대 불가! 100Wh 초과 시 항공사 승인이 필요해요.');
      if (list.some((x) => x.item.cat === 'fire')) notes.push('🔥 라이터·성냥은 1인당 1개만 몸에 지니고 탈 수 있어요.');
    }
    if (z === 'checked') {
      if (list.some((x) => x.item.cat === 'elec')) notes.push('⚡ 위탁하는 전자기기는 <b>전원을 완전히 끄고</b> 파손되지 않게 포장하세요.');
      if (list.some((x) => x.item.liq || x.item.cat === 'liquid')) notes.push('🧴 액체류는 새지 않도록 지퍼백·랩으로 한 번 더 감싸 주세요.');
    }
    if (z === 'no') notes.push('이 물품들은 공항 보안검색에서 압수될 수 있어요. 집에 두고 가세요.');
    if (z === 'check') notes.push('이용하는 항공사 홈페이지 또는 고객센터에서 반입 가능 여부를 확인하세요.');
    return notes.length ? `<div class="notice">${notes.map((n) => `<p>${n}</p>`).join('')}</div>` : '';
  }

  function bagRow({ e, item }, z) {
    const st = z === 'cabin' ? cabinOf(item) : z === 'checked' ? checkedOf(item) : null;
    let note = st && st.s === 'cond' ? st.n : '';
    if (z === 'no') note = cabinOf(item).n || checkedOf(item).n;
    if (z === 'check' && !item.custom) note = [cabinOf(item).s === 'check' ? '' : '기내: ' + LABEL[cabinOf(item).s], checkedOf(item).s === 'check' ? '' : '위탁: ' + LABEL[checkedOf(item).s]].filter(Boolean).join(' · ');
    if (item.custom) note = '직접 추가한 물품 · 자료에 규정 없음';
    const canMove = !item.custom && movable(item) && (z === 'cabin' || z === 'checked');
    const done = z !== 'no' && e.done;
    return `
      <li class="bag-item ${done ? 'done' : ''}">
        ${z === 'no' ? '<span class="x-mark">✕</span>' : `<button class="check ${done ? 'on' : ''}" data-act="done" data-id="${e.id}" aria-label="챙김 표시">${done ? '✓' : ''}</button>`}
        <div class="bag-text">
          <span class="bag-name">${esc(item.name)}</span>
          ${note ? `<span class="bag-note">${esc(note)}</span>` : ''}
        </div>
        ${canMove ? `<button class="move" data-act="move" data-id="${e.id}" title="${z === 'cabin' ? '위탁 수하물로 옮기기' : '기내 가방으로 옮기기'}">${z === 'cabin' ? '위탁으로 ⇄' : '기내로 ⇄'}</button>` : ''}
        <button class="icon-btn del" data-act="remove" data-id="${e.id}" aria-label="삭제">✕</button>
      </li>`;
  }

  // ---------- 렌더링: 규정 ----------
  function renderRules() {
    $('#rules').innerHTML = RULES.map((r, i) => `
      <details class="rule" ${i < 2 ? 'open' : ''}>
        <summary><span>${r.icon}</span>${r.title}</summary>
        <ul>${r.items.map((t) => `<li>${t}</li>`).join('')}</ul>
      </details>`).join('') + `
      <details class="rule" open>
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

  let toastTimer;
  function toast(html) {
    const t = $('#toast');
    t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function toggleItem(id) {
    const i = state.bag.findIndex((e) => e.id === id);
    const item = BY_ID[id];
    if (i >= 0) { state.bag.splice(i, 1); toast(`<b>${esc(item.name)}</b> 빼기 완료`); }
    else {
      state.bag.push({ id, done: false });
      const z = recOf(item);
      toast(`${ZONES[z].icon} <b>${esc(item.name)}</b> → ${ZONES[z].label}`);
    }
    save(); render();
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const { act, id } = el.dataset;
    const entry = state.bag.find((e) => e.id === id);
    switch (act) {
      case 'open': openId = openId === id ? null : id; renderSearch(); break;
      case 'toggle': openId = id; toggleItem(id); break;
      case 'quick': openId = id; query = BY_ID[id].name; $('#q').value = query; renderSearch(); break;
      case 'cat': state.cat = id; openId = null; renderSearch(); break;
      case 'custom': {
        const name = query.trim();
        if (!name) break;
        const cid = 'c' + Date.now();
        state.bag.push({ id: cid, name, custom: true, done: false });
        save(); toast(`❓ <b>${esc(name)}</b> → 확인 필요 목록`);
        query = ''; $('#q').value = ''; render();
        break;
      }
      case 'done': if (entry) { entry.done = !entry.done; save(); renderBag(); } break;
      case 'move': if (entry) { entry.zone = zoneOf(entry) === 'cabin' ? 'checked' : 'cabin'; save(); renderBag(); } break;
      case 'remove': state.bag = state.bag.filter((e) => e.id !== id); save(); render(); break;
      case 'reset': if (confirm('담은 짐을 모두 비울까요?')) { state.bag = []; save(); render(); } break;
      case 'go': state.tab = id; render(); window.scrollTo(0, 0); break;
    }
  });

  $$('.tab').forEach((t) => t.addEventListener('click', () => { state.tab = t.dataset.tab; render(); window.scrollTo(0, 0); }));
  $$('.mode-btn').forEach((b) => b.addEventListener('click', () => {
    state.mode = b.dataset.mode; save(); render();
    toast(state.mode === 'dom' ? '🇰🇷 국내선: 액체류 용량 제한 없음' : '🌏 국제선: 액체류 100ml / 1L 지퍼백 규정 적용');
  }));
  $('#q').addEventListener('input', (e) => { query = e.target.value.trim(); openId = null; renderSearch(); });
  $('#q-clear').addEventListener('click', () => { query = ''; $('#q').value = ''; openId = null; renderSearch(); $('#q').focus(); });

  render();
})();
