/* ==========================================================================
   КОД ДОБАВКИ // APOTHECARY OS — BRAND-NEW ENGINE POWERED BY ORIGINAL DATA
   Uses: SUPPLEMENTS_DATA, QUIZ_QUESTIONS, MENDELEEV_ELEMENTS,
         PHARMA_MINERALS_DATA, ATOMIC_WEIGHTS, parseChemicalFormula
   ========================================================================== */

(function () {
  'use strict';

  const AUTHORS = [
    { init: 'КН', name: 'Кязимов Нурлан' },
    { init: 'АМ', name: 'Амбарцумян Мариета' },
    { init: 'КЭ', name: 'Кулунчакова Эльбике' },
    { init: 'ДМ', name: 'Даудова Мадина' },
    { init: 'ДЕ', name: 'Дербеденева Екатерина' },
    { init: 'МО', name: 'Махмудова Оглангерек' },
    { init: 'ЧА', name: 'Чернова Анна' },
    { init: 'МА', name: 'Магомедова Айшат' }
  ];

  const CAT_LABELS = {
    all: 'Все (18)',
    vitamins: 'Витамины',
    minerals: 'Минералы',
    sport: 'Спорт и энергия',
    sleep: 'Сон и стресс',
    beauty: 'Красота и ЖКТ'
  };

  const DEFAULT_CHRONO = {
    morning: [
      { id: 'vitamin_d3', note: 'С завтраком, содержащим жиры (максимальное усвоение)' },
      { id: 'omega_3', note: 'Вместе с Витамином D3 — жиры усиливают абсорбцию' },
      { id: 'chlorophyll', note: 'Натощак со стаканом тёплой воды за 20 мин до еды' }
    ],
    day: [
      { id: 'vitamin_c', note: 'Во время обеда — усиливает синтез коллагена и усвоение железа' },
      { id: 'b_complex', note: 'В первой половине дня — даёт энергию, не мешает сну' },
      { id: 'creatine', note: 'После обеда или тренировки с углеводами' }
    ],
    evening: [
      { id: 'magnesium', note: 'Во время ужина — расслабляет мышцы и ЦНС' },
      { id: 'gaba', note: 'За 40 минут до сна для снятия ментального напряжения' },
      { id: 'melatonin', note: 'За 30 минут до сна в темноте (курсом)' }
    ]
  };

  let state = {
    view: 'overview',
    theme: localStorage.getItem('kd_atelier_theme') || 'dark',
    cat: 'all',
    search: '',
    quizStep: 0,
    answers: { gender: 'female', age: 28, goals: [], cautions: [] },
    lastProtocol: null,
    labTab: 'formula',
    ptFilter: 'all',
    ptSearch: ''
  };

  const getSupps = () => (typeof SUPPLEMENTS_DATA !== 'undefined' ? SUPPLEMENTS_DATA : []);
  const getQuiz = () => (typeof QUIZ_QUESTIONS !== 'undefined' ? QUIZ_QUESTIONS : []);
  const getElements = () => (typeof MENDELEEV_ELEMENTS !== 'undefined' ? MENDELEEV_ELEMENTS : []);
  const getPharma = () => (typeof PHARMA_MINERALS_DATA !== 'undefined' ? PHARMA_MINERALS_DATA : null);
  const getWeights = () => (typeof ATOMIC_WEIGHTS !== 'undefined' ? ATOMIC_WEIGHTS : {});

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._tm);
    showToast._tm = setTimeout(() => t.classList.remove('show'), 2400);
  }

  // ---- THEME ----
  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    try { localStorage.setItem('kd_atelier_theme', state.theme); } catch (_) {}
    document.querySelectorAll('.theme-opt').forEach(b => {
      b.classList.toggle('active', b.dataset.theme === state.theme);
    });
  }

  // ---- NAVIGATION ----
  function closeMobileRail() {
    $('rail')?.classList.remove('open');
    $('railBackdrop')?.classList.remove('open');
  }

  function openMobileRail() {
    $('rail')?.classList.add('open');
    $('railBackdrop')?.classList.add('open');
  }

  function goView(viewId) {
    state.view = viewId;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + viewId));
    document.querySelectorAll('.rail-link').forEach(b => b.classList.toggle('active', b.dataset.view === viewId));
    closeMobileRail();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (viewId === 'chrono') renderChrono();
    if (viewId === 'lab') renderPeriodicTable();
  }

  // ---- OVERVIEW MOLECULE OF THE DAY ----
  function renderOverviewSpotlight() {
    const list = getSupps();
    if (!list.length) return;
    const dayIdx = new Date().getDate() % list.length;
    const item = list[dayIdx];
    const box = $('spotlightMolecule');
    if (!box) return;
    box.innerHTML = `
      <div>
        <div class="eyebrow">Фокус-молекула дня · #${String(dayIdx + 1).padStart(2, '0')}</div>
        <h3 style="font-family:var(--font-display);font-size:22px;font-weight:700;">${item.name}</h3>
        <div class="atlas-latin">${item.latin_name || ''}</div>
      </div>
      <div class="mol-stage">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div>
        <p style="font-size:13px;color:var(--ink-muted);margin-bottom:12px;">${item.tagline}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:11px;color:var(--copper);">
          <span>${item.category_name}</span>
          <span>Открыть досье →</span>
        </div>
      </div>
    `;
    box.onclick = () => openDossier(item.id);
  }

  // ---- ATLAS (CATALOG) ----
  function renderAtlas() {
    const grid = $('atlasGrid');
    if (!grid) return;
    const list = getSupps();
    const q = state.search.trim().toLowerCase();

    const filtered = list.filter(s => {
      const catOk = state.cat === 'all' || (Array.isArray(s.categories) && s.categories.includes(state.cat));
      if (!catOk) return false;
      if (!q) return true;
      const blob = [
        s.name, s.latin_name, s.tagline, s.category_name, s.concept,
        ...(s.brands || []).map(b => b.brand + ' ' + b.product)
      ].join(' ').toLowerCase();
      return blob.includes(q);
    });

    const countEl = $('atlasCount');
    if (countEl) countEl.textContent = `Показано ${filtered.length} из ${list.length}`;

    if (!filtered.length) {
      grid.innerHTML = `<div class="lab-box" style="grid-column:1/-1;text-align:center;color:var(--ink-muted);">Ничего не найдено по запросу «${state.search}»</div>`;
      return;
    }

    grid.innerHTML = filtered.map(s => `
      <article class="atlas-card" data-id="${s.id}">
        <div class="atlas-thumb">
          <span class="cat-dot-tag">${s.category_name}</span>
          <img src="${s.image}" alt="${s.name}" loading="lazy">
        </div>
        <div>
          <h3>${s.name}</h3>
          <div class="atlas-latin">${s.latin_name || ''}</div>
        </div>
        <p class="atlas-desc">${s.tagline}</p>
        <div class="atlas-foot">
          <span>${(s.brands || []).length} бренда</span>
          <span style="color:var(--copper);">Досье →</span>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('.atlas-card').forEach(card => {
      card.addEventListener('click', () => openDossier(card.dataset.id));
    });
  }

  // ---- SLIDE-OVER CLINICAL DOSSIER ----
  function openDossier(id) {
    const item = getSupps().find(s => s.id === id);
    if (!item) return;
    $('dossierTitle').textContent = item.name;
    $('dossierLatin').textContent = `${item.latin_name || ''} · ${item.category_name}`;

    const benefitsHtml = (item.benefits || []).map(b => `<li>${b}</li>`).join('');
    const brandsHtml = (item.brands || []).map(b => `
      <div class="brand-item">
        <strong>${b.brand} — ${b.product}</strong>
        <small>${b.desc}</small>
      </div>
    `).join('');

    $('dossierBody').innerHTML = `
      <div class="mol-stage" style="height:170px;margin:0;">
        <img src="${item.image}" alt="${item.name}">
      </div>
      <div class="dossier-block">
        <h4>Биохимическая концепция</h4>
        <p style="font-size:13.5px;color:var(--ink-muted);">${item.concept}</p>
      </div>
      <div class="dossier-block">
        <h4>Доказанные эффекты</h4>
        <ul>${benefitsHtml}</ul>
      </div>
      <div class="dossier-block">
        <h4>Биодоступные формы и дозировка</h4>
        <p style="font-size:13px;color:var(--ink);margin-bottom:8px;"><strong>Формы:</strong> ${item.forms}</p>
        <p style="font-size:13px;color:var(--ink-muted);"><strong>Дозировка:</strong> ${item.dosage}</p>
      </div>
      <div class="dossier-block">
        <h4>Оригинальные препараты (${(item.brands || []).length})</h4>
        <div class="brand-card-row">${brandsHtml}</div>
      </div>
      <div class="dossier-block">
        <h4>КБЖУ и хранение</h4>
        <p style="font-size:12.5px;color:var(--ink-muted);margin-bottom:6px;">${item.kbju || '—'}</p>
        <p style="font-size:12.5px;color:var(--ink-dim);">${item.storage || '—'}</p>
      </div>
      <div class="dossier-block" style="border-color:rgba(240,115,139,0.35);">
        <h4 style="color:var(--rose);">Противопоказания и осторожность</h4>
        <p style="font-size:13px;color:var(--ink-muted);">${item.contraindications || 'Индивидуальная непереносимость.'}</p>
      </div>
    `;

    $('dossierBackdrop').classList.add('open');
    $('dossierDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDossier() {
    $('dossierBackdrop')?.classList.remove('open');
    $('dossierDrawer')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ---- CLINICAL QUIZ WIZARD ----
  function getQKey(qId) {
    const map = { 2: 'goals', 3: 'sun', 4: 'fish', 5: 'diet_veg', 6: 'stress', 7: 'gut', 8: 'skin', 9: 'training', 10: 'cautions' };
    return map[qId] || ('q_' + qId);
  }

  function computeProtocol() {
    const a = state.answers;
    const map = {};
    const deficits = [];
    const add = (id, score, reason, period, defText) => {
      if (defText && !deficits.includes(defText)) deficits.push(defText);
      if (!map[id]) map[id] = { id, score: 0, reason, period };
      map[id].score += score;
      if (score >= 20) { map[id].reason = reason; map[id].period = period; }
    };

    const goals = a.goals || [];
    if (a.gut === 'gut_both' || a.gut === 'gut_issues' || a.gut === 'gut_antibiotics') {
      add('chlorophyll', 38, 'Восстановление слизистой ЖКТ и поддержка микробиоты', 'morning', 'Нагрузка на ЖКТ / микробиоту');
    }
    if (a.stress === 'stress_severe' || a.stress === 'stress_high' || goals.includes('stress')) {
      add('magnesium', 40, 'Снижение кортизола, защита нервной системы и снятие спазмов', 'evening', 'Истощение магния на фоне стресса');
      add('gaba', 26, 'Мягкое торможение ментального перевозбуждения вечером', 'evening');
    }
    if (a.stress === 'stress_severe' || goals.includes('sleep')) {
      add('melatonin', 30, 'Синхронизация циркадных ритмов и глубины засыпания', 'evening', 'Нарушение фаз сна');
    }
    if (a.sun === 'sun_low' || a.sun === 'sun_none' || goals.includes('immunity')) {
      add('vitamin_d3', 38, 'Базовая иммунная и эндокринная поддержка при нехватке солнца', 'morning', 'Риск дефицита Витамина D (25-OH)');
    }
    if (a.fish === 'fish_rare' || a.fish === 'fish_never' || goals.includes('heart')) {
      add('omega_3', 36, 'Противовоспалительная защита сосудов, мозга и мембран клеток', 'morning', 'Низкое поступление ЭПК/ДГК (Омега-3)');
    }
    if (a.diet_veg === 'veg_low' || goals.includes('immunity')) {
      add('vitamin_c', 28, 'Антиоксидантная защита и кофактор синтеза коллагена', 'day');
    }
    if (a.skin === 'skin_severe' || a.skin === 'skin_mild' || goals.includes('skin_hair')) {
      add('collagen', 32, 'Структурные пептиды для кожи, волос, ногтей и связок', 'morning');
      add('zinc', 24, 'Регенерация эпителия и противовоспалительный эффект', 'day');
    }
    if (a.training === 'train_pro' || a.training === 'train_regular' || goals.includes('sport') || goals.includes('muscle')) {
      add('creatine', 34, 'Ресинтез АТФ, силовая выносливость и когнитивная энергия', 'day');
      add('bcaa', 22, 'Защита мышечных волокон и ускорение восстановления', 'day');
      add('protein', 20, 'Восполнение суточной нормы полноценного белка', 'day');
    }
    if (goals.includes('energy') || (a.gender === 'female' && (a.age || 28) < 50)) {
      add('b_complex', 24, 'Коферменты клеточного энергообмена и митохондрий', 'day');
    }

    // Ensure at least 3 baseline recommendations
    if (Object.keys(map).length < 3) {
      add('vitamin_d3', 20, 'Базовая профилактическая поддержка в северных широтах', 'morning');
      add('omega_3', 18, 'Базовая поддержка сердечно-сосудистой системы', 'morning');
      add('magnesium', 16, 'Поддержка сна и устойчивости к повседневным нагрузкам', 'evening');
    }

    const supps = getSupps();
    const stack = Object.values(map)
      .sort((x, y) => y.score - x.score)
      .slice(0, 6)
      .map(entry => ({ ...entry, data: supps.find(s => s.id === entry.id) }))
      .filter(x => x.data);

    const doctors = [];
    if (a.gut === 'gut_issues' || a.gut === 'gut_both') {
      doctors.push({ name: 'Гастроэнтеролог', note: 'Оценка ЖКТ и всасывания нутриентов (копрограмма, УЗИ ОБП)' });
    }
    if (a.stress === 'stress_high' || a.stress === 'stress_severe' || goals.includes('sleep')) {
      doctors.push({ name: 'Невролог / Сомнолог', note: 'Диагностика хронического стресса и фаз сна (магний эритроцитов, кортизол)' });
    }
    if (a.skin === 'skin_severe' || goals.includes('skin_hair')) {
      doctors.push({ name: 'Дерматолог / Трихолог', note: 'Исключение дефицитов цинка, ферритина и дерматозов' });
    }
    if (!doctors.length) {
      doctors.push({ name: 'Врач-терапевт', note: 'Профилактический чекап перед курсом: ОАК, биохимия, 25-OH Витамин D, ферритин' });
    }

    return { stack, deficits, doctors };
  }

  function renderQuiz() {
    const qs = getQuiz();
    const wrap = $('wizardMount');
    if (!wrap || !qs.length) return;

    if (state.quizStep >= qs.length) {
      const proto = computeProtocol();
      state.lastProtocol = proto;
      $('wizardRailFill').style.width = '100%';

      wrap.innerHTML = `
        <div class="wizard-card">
          <div class="eyebrow">Персональный протокол готов · ${state.answers.gender === 'male' ? 'Мужчина' : 'Женщина'}, ${state.answers.age} лет</div>
          <h3 style="font-family:var(--font-display);font-size:24px;margin-bottom:8px;">Рекомендованный стек (${proto.stack.length})</h3>
          <p style="font-size:13.5px;color:var(--ink-muted);margin-bottom:18px;">
            ${proto.deficits.length ? 'Выявленные зоны внимания: ' + proto.deficits.join(' • ') : 'Сбалансированный профилактический протокол.'}
          </p>
          <div class="protocol-grid">
            ${proto.stack.map((s, idx) => `
              <div class="proto-card">
                <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:10.5px;color:var(--copper);">
                  <span>ПРИОРИТЕТ #${idx + 1}</span>
                  <span>${s.period === 'morning' ? 'УТРО' : s.period === 'day' ? 'ДЕНЬ' : 'ВЕЧЕР'}</span>
                </div>
                <strong style="font-family:var(--font-display);font-size:16px;">${s.data.name}</strong>
                <p style="font-size:12.5px;color:var(--ink-muted);flex:1;">${s.reason}</p>
                <button class="btn-ghost" style="padding:8px 12px;font-size:12px;" data-open-id="${s.id}">Открыть досье →</button>
              </div>
            `).join('')}
          </div>

          <div class="dossier-block" style="margin-top:20px;">
            <h4>Рекомендованные специалисты и анализы</h4>
            <div class="brand-card-row">
              ${proto.doctors.map(d => `<div class="brand-item"><strong>${d.name}</strong><small>${d.note}</small></div>`).join('')}
            </div>
          </div>

          <div class="wizard-foot" style="flex-wrap:wrap;gap:10px;">
            <button class="btn-ghost" id="btnQuizRestart">Пройти заново</button>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn-ghost" id="btnCopyProto">Скопировать текст</button>
              <button class="btn-primary" id="btnOpenChrono">Перейти в Хронобиологию →</button>
            </div>
          </div>
        </div>
      `;

      wrap.querySelectorAll('[data-open-id]').forEach(b => b.addEventListener('click', () => openDossier(b.dataset.openId)));
      $('btnQuizRestart').onclick = () => { state.quizStep = 0; renderQuiz(); };
      $('btnOpenChrono').onclick = () => goView('chrono');
      $('btnCopyProto').onclick = () => {
        const text = 'Персональный протокол «Код Добавки»:\n' + proto.stack.map((s, i) => `${i + 1}. ${s.data.name} (${s.period}) — ${s.reason}`).join('\n');
        navigator.clipboard?.writeText(text).then(() => showToast('Протокол скопирован в буфер')).catch(() => showToast('Скопировано'));
      };
      return;
    }

    const q = qs[state.quizStep];
    $('wizardRailFill').style.width = `${Math.round(((state.quizStep + 1) / qs.length) * 100)}%`;

    let bodyHtml = '';
    if (q.type === 'demographics') {
      bodyHtml = `
        <div class="opt-grid">
          <button class="opt-btn ${state.answers.gender === 'female' ? 'selected' : ''}" data-gender="female"><span>Женский</span><span>♀</span></button>
          <button class="opt-btn ${state.answers.gender === 'male' ? 'selected' : ''}" data-gender="male"><span>Мужской</span><span>♂</span></button>
        </div>
        <div class="dossier-block">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span style="font-size:13px;color:var(--ink-muted);">Возраст</span>
            <strong id="ageReadout" style="font-family:var(--font-mono);font-size:20px;color:var(--copper);">${state.answers.age} лет</strong>
          </div>
          <input id="ageRange" type="range" min="14" max="90" value="${state.answers.age}" style="width:100%;accent-color:var(--copper);">
        </div>
      `;
    } else {
      const key = getQKey(q.id);
      const isMulti = q.type === 'multi';
      const cur = state.answers[key];
      bodyHtml = `<div class="opt-grid">
        ${(q.options || []).map(o => {
          const sel = isMulti ? (Array.isArray(cur) && cur.includes(o.id)) : (cur === o.id);
          return `<button class="opt-btn ${sel ? 'selected' : ''}" data-opt="${o.id}"><span>${o.label}</span><span>${sel ? '●' : '○'}</span></button>`;
        }).join('')}
      </div>`;
    }

    wrap.innerHTML = `
      <div class="wizard-card">
        <div class="eyebrow">Шаг ${String(state.quizStep + 1).padStart(2, '0')} / ${qs.length}</div>
        <h3 style="font-family:var(--font-display);font-size:22px;margin-bottom:6px;">${q.title}</h3>
        <p style="font-size:13.5px;color:var(--ink-muted);">${q.subtitle || ''}</p>
        ${bodyHtml}
        <div class="wizard-foot">
          <button class="btn-ghost" id="btnPrevStep" ${state.quizStep === 0 ? 'style="visibility:hidden;"' : ''}>← Назад</button>
          <button class="btn-primary" id="btnNextStep">${state.quizStep === qs.length - 1 ? 'Сформировать протокол →' : 'Далее →'}</button>
        </div>
      </div>
    `;

    if (q.type === 'demographics') {
      wrap.querySelectorAll('[data-gender]').forEach(b => b.addEventListener('click', () => {
        state.answers.gender = b.dataset.gender;
        renderQuiz();
      }));
      const r = $('ageRange');
      if (r) r.addEventListener('input', () => {
        state.answers.age = Number(r.value);
        $('ageReadout').textContent = state.answers.age + ' лет';
      });
    } else {
      const key = getQKey(q.id);
      wrap.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
        const val = b.dataset.opt;
        if (q.type === 'multi') {
          const arr = Array.isArray(state.answers[key]) ? [...state.answers[key]] : [];
          const i = arr.indexOf(val);
          if (i >= 0) arr.splice(i, 1);
          else if (arr.length < 3 || q.id === 10) arr.push(val);
          state.answers[key] = arr;
        } else {
          state.answers[key] = val;
        }
        renderQuiz();
      }));
    }

    $('btnPrevStep').onclick = () => { if (state.quizStep > 0) { state.quizStep--; renderQuiz(); } };
    $('btnNextStep').onclick = () => { state.quizStep++; renderQuiz(); };
  }

  // ---- CHRONOBIOLOGY BOARD ----
  function renderChrono() {
    const supps = getSupps();
    const byPeriod = { morning: [], day: [], evening: [] };
    const sourceBadge = $('chronoSourceBadge');

    if (state.lastProtocol && state.lastProtocol.stack.length) {
      if (sourceBadge) sourceBadge.textContent = 'На основе вашего клинического теста';
      state.lastProtocol.stack.forEach(s => {
        byPeriod[s.period || 'day'].push({ data: s.data, note: s.reason });
      });
    } else {
      if (sourceBadge) sourceBadge.textContent = 'Эталонный базовый график (пройдите тест для персонализации)';
      ['morning', 'day', 'evening'].forEach(p => {
        DEFAULT_CHRONO[p].forEach(it => {
          const d = supps.find(s => s.id === it.id);
          if (d) byPeriod[p].push({ data: d, note: it.note });
        });
      });
    }

    ['morning', 'day', 'evening'].forEach(p => {
      const el = $('chrono-' + p);
      if (!el) return;
      if (!byPeriod[p].length) {
        el.innerHTML = '<div style="font-size:12.5px;color:var(--ink-dim);padding:10px 0;">На это время приём не назначен</div>';
        return;
      }
      el.innerHTML = byPeriod[p].map(item => `
        <div class="chrono-item" data-id="${item.data.id}">
          <strong style="display:block;font-family:var(--font-display);font-size:15px;">${item.data.name}</strong>
          <small style="display:block;font-size:12px;color:var(--ink-muted);margin-top:4px;">${item.note}</small>
        </div>
      `).join('');
      el.querySelectorAll('.chrono-item').forEach(c => c.addEventListener('click', () => openDossier(c.dataset.id)));
    });
  }

  // ---- MOLECULAR LAB (FORMULA + PHARMA SALTS + 118 PERIODIC TABLE) ----
  function runFormulaCalc() {
    const raw = ($('labFormulaInput')?.value || 'C6H8O6').trim();
    const out = $('labFormulaResult');
    if (!out || typeof parseChemicalFormula !== 'function') return;
    const parsed = parseChemicalFormula(raw);
    if (!parsed || !parsed.totalMass) {
      out.innerHTML = `<div style="color:var(--rose);font-size:13px;">Некорректная формула. Пример: C6H8O6, Mg3(C6H5O7)2, CaCO3</div>`;
      return;
    }
    const weights = getWeights();
    const rows = Object.entries(parsed.counts).map(([sym, cnt]) => {
      const mass = (weights[sym] || 0) * cnt;
      const pct = ((mass / parsed.totalMass) * 100).toFixed(2);
      return `
        <div style="margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:12.5px;margin-bottom:4px;">
            <span><strong>${sym}</strong> × ${cnt}</span>
            <span>${mass.toFixed(2)} г/моль (${pct}%)</span>
          </div>
          <div style="height:6px;border-radius:99px;background:var(--bg-elev);overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,var(--copper),var(--jade));"></div>
          </div>
        </div>
      `;
    }).join('');

    out.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border);">
        <span style="font-family:var(--font-display);font-size:20px;font-weight:700;">${typeof formatFormulaSubscripts === 'function' ? formatFormulaSubscripts(raw) : raw}</span>
        <span style="font-family:var(--font-mono);font-size:18px;color:var(--jade);font-weight:700;">${parsed.totalMass.toFixed(3)} г/моль</span>
      </div>
      ${rows}
    `;
  }

  function initPharmaWorkbench() {
    const data = getPharma();
    const minSel = $('labMinSelect');
    const formSel = $('labFormSelect');
    const doseInp = $('labDoseInput');
    if (!data || !minSel || !formSel) return;

    minSel.innerHTML = Object.entries(data).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');

    const populateForms = () => {
      const m = data[minSel.value];
      formSel.innerHTML = m.forms.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
      if (doseInp) doseInp.value = String(m.rda || 400);
      renderPharmaResult();
    };

    const renderPharmaResult = () => {
      const m = data[minSel.value];
      const f = m.forms.find(x => x.id === formSel.value) || m.forms[0];
      const targetPure = Math.max(1, Number(doseInp.value) || m.rda);
      const saltNeeded = Math.round(targetPure / f.ratio);
      const purePct = (f.ratio * 100).toFixed(1);

      $('labPharmaResult').innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">
          <div class="dossier-block">
            <h4>Чистый элемент (${m.sym})</h4>
            <div style="font-family:var(--font-mono);font-size:22px;font-weight:700;color:var(--jade);">${targetPure} мг</div>
          </div>
          <div class="dossier-block">
            <h4>Требуется соли (${f.name})</h4>
            <div style="font-family:var(--font-mono);font-size:22px;font-weight:700;color:var(--copper);">${saltNeeded} мг</div>
          </div>
        </div>
        <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);">
          Доля чистого ${m.sym}: <strong style="color:var(--jade);">${purePct}%</strong> · Биодоступность: <strong>${f.bio}</strong>
        </div>
        <div class="split-bar">
          <div class="split-pure" style="width:${Math.min(100, Number(purePct))}%"></div>
          <div class="split-carrier"></div>
        </div>
        <p style="font-size:13px;color:var(--ink-muted);">${f.note}</p>
      `;
    };

    minSel.onchange = populateForms;
    formSel.onchange = renderPharmaResult;
    doseInp.oninput = renderPharmaResult;
    populateForms();
  }

  function renderPeriodicTable() {
    const grid = $('ptableGrid');
    const els = getElements();
    if (!grid || !els.length) return;
    const q = state.ptSearch.trim().toLowerCase();

    grid.innerHTML = els.map(e => {
      const matchFilter = state.ptFilter === 'all' || (state.ptFilter === 'bio' && e.bio) || e.cat === state.ptFilter;
      const matchSearch = !q || e.name.toLowerCase().includes(q) || e.sym.toLowerCase().includes(q) || String(e.num) === q;
      const dim = !(matchFilter && matchSearch);
      const row = e.period <= 7 ? e.period : (e.period === 8 ? 9 : 10);
      return `
        <div class="el-cell ${e.bio ? 'bio' : ''} ${dim ? 'dim' : ''}" style="grid-column:${e.group};grid-row:${row};" data-num="${e.num}">
          <div class="el-num">${e.num}</div>
          <div class="el-sym">${e.sym}</div>
          <div class="el-name">${e.name}</div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('.el-cell').forEach(cell => {
      cell.addEventListener('click', () => {
        const el = els.find(x => x.num === Number(cell.dataset.num));
        if (!el) return;
        $('dossierTitle').textContent = `${el.num}. ${el.name} (${el.sym})`;
        $('dossierLatin').textContent = `${el.latin || ''} · ${el.catRu} · ${el.mass} а.е.м.`;
        $('dossierBody').innerHTML = `
          <div class="dossier-block">
            <h4>Биологическая роль</h4>
            <p style="font-size:13.5px;color:var(--ink-muted);">${el.role || 'Не является эссенциальным биогенным элементом.'}</p>
          </div>
          <div class="dossier-block">
            <h4>Пищевые источники</h4>
            <p style="font-size:13.5px;color:var(--ink-muted);">${el.sources || '—'}</p>
          </div>
          <div class="dossier-block">
            <h4>Суточная потребность</h4>
            <p style="font-size:13.5px;color:var(--ink-muted);">${el.daily || '—'}</p>
          </div>
        `;
        $('dossierBackdrop').classList.add('open');
        $('dossierDrawer').classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });
  }

  // ---- AUTHORS GRID (ALL 8 INCLUDING МАГОМЕДОВА АЙШАТ) ----
  function renderAuthors() {
    const grid = $('authorsGrid');
    if (!grid) return;
    grid.innerHTML = AUTHORS.map((a, i) => `
      <div class="author-card">
        <div class="author-init">${a.init}</div>
        <div>
          <div class="author-name">${a.name}</div>
          <div class="author-idx">ИССЛЕДОВАТЕЛЬ · 0${i + 1}</div>
        </div>
      </div>
    `).join('');
  }

  // ---- BOOTSTRAP ----
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(state.theme);

    document.querySelectorAll('.rail-link').forEach(btn => {
      btn.addEventListener('click', () => goView(btn.dataset.view));
    });
    document.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => goView(btn.dataset.jump));
    });
    document.querySelectorAll('.theme-opt').forEach(btn => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
    });

    $('btnMobileMenu')?.addEventListener('click', openMobileRail);
    $('railBackdrop')?.addEventListener('click', closeMobileRail);
    $('btnMobileTheme')?.addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));

    $('dossierBackdrop')?.addEventListener('click', closeDossier);
    $('btnDossierClose')?.addEventListener('click', closeDossier);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDossier(); });

    // Atlas search & filters
    const filterWrap = $('atlasFilters');
    if (filterWrap) {
      filterWrap.innerHTML = Object.entries(CAT_LABELS).map(([k, lbl]) =>
        `<button class="pill ${k === 'all' ? 'active' : ''}" data-cat="${k}">${lbl}</button>`
      ).join('');
      filterWrap.querySelectorAll('.pill').forEach(p => {
        p.addEventListener('click', () => {
          filterWrap.querySelectorAll('.pill').forEach(x => x.classList.remove('active'));
          p.classList.add('active');
          state.cat = p.dataset.cat;
          renderAtlas();
        });
      });
    }
    $('atlasSearch')?.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderAtlas();
    });

    // Lab tabs & controls
    document.querySelectorAll('.lab-tab').forEach(t => {
      t.addEventListener('click', () => {
        document.querySelectorAll('.lab-tab').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        state.labTab = t.dataset.lab;
        document.querySelectorAll('.lab-panel').forEach(p => p.classList.toggle('active', p.id === 'lab-' + state.labTab));
        if (state.labTab === 'ptable') renderPeriodicTable();
      });
    });

    $('btnCalcFormula')?.addEventListener('click', runFormulaCalc);
    $('labFormulaInput')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') runFormulaCalc(); });
    document.querySelectorAll('[data-preset]').forEach(p => {
      p.addEventListener('click', () => {
        $('labFormulaInput').value = p.dataset.preset;
        runFormulaCalc();
      });
    });

    document.querySelectorAll('[data-ptfilter]').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('[data-ptfilter]').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        state.ptFilter = b.dataset.ptfilter;
        renderPeriodicTable();
      });
    });
    $('ptSearch')?.addEventListener('input', (e) => {
      state.ptSearch = e.target.value;
      renderPeriodicTable();
    });

    renderOverviewSpotlight();
    renderAtlas();
    renderQuiz();
    renderChrono();
    runFormulaCalc();
    initPharmaWorkbench();
    renderAuthors();
  });
})();
