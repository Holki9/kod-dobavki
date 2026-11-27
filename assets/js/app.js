// --- Интерактивное ядро «Код Добавки» (Версия 3.1) ---

// 1. Библиотека векторных SVG иконок (Строго 0 эмодзи)
const SVG_ICONS = {
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`,
  arrowRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>`,
  arrowLeft: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>`,
  shield: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`,
  venus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="5"/><path d="M12 13v8"/><path d="M9 18h6"/></svg>`,
  mars: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 3h5v5"/><path d="m21 3-6.75 6.75"/><circle cx="10" cy="14" r="5"/></svg>`,
  stethoscope: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>`
};

function getIcon(name) {
  return SVG_ICONS[name] || SVG_ICONS.shield;
}

// Тактильный отклик и клик
function tactileTap() {
  playClinicalClick(1050);
  if (navigator.vibrate) {
    try { navigator.vibrate(22); } catch (e) {}
  }
}

// Всплывающее уведомление
function showToast(text) {
  const toast = document.getElementById('cyberToast');
  const toastText = document.getElementById('cyberToastText');
  if (toast && toastText) {
    toastText.textContent = text;
    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 2400);
  }
}

// --------------------------------------------------------------------
// ТЕМАТИЧЕСКИЙ ДВИЖОК (СВЕТЛАЯ / ТЁМНАЯ / СИСТЕМНАЯ)
// --------------------------------------------------------------------
let currentThemeSetting = 'system';

function initTheme() {
  try {
    const saved = localStorage.getItem('kod_dobavki_theme');
    if (saved && ['light', 'dark', 'system'].includes(saved)) {
      currentThemeSetting = saved;
    } else {
      currentThemeSetting = 'system';
    }
  } catch (e) {
    currentThemeSetting = 'system';
  }
  applyTheme(currentThemeSetting, false);

  if (window.matchMedia) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    mql.addEventListener('change', () => {
      if (currentThemeSetting === 'system') {
        applyTheme('system', false);
      }
    });
  }
}

function setAppTheme(theme) {
  tactileTap();
  currentThemeSetting = theme;
  try {
    localStorage.setItem('kod_dobavki_theme', theme);
  } catch (e) {}
  applyTheme(theme, true);
}

function applyTheme(theme, showNotice = false) {
  const root = document.documentElement;
  let resolvedTheme = theme;

  if (theme === 'system') {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    resolvedTheme = isDark ? 'dark' : 'light';
  }

  root.setAttribute('data-theme', resolvedTheme);
  root.setAttribute('data-theme-setting', theme);

  document.querySelectorAll('.theme-btn').forEach(btn => {
    if (btn.getAttribute('data-theme-val') === theme) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  let themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (!themeColorMeta) {
    themeColorMeta = document.createElement('meta');
    themeColorMeta.name = 'theme-color';
    document.head.appendChild(themeColorMeta);
  }
  themeColorMeta.content = (resolvedTheme === 'dark') ? '#0C1210' : '#F7F8F6';

  if (typeof updateSpotlightAfterTheme === 'function') {
    updateSpotlightAfterTheme();
  }

  if (showNotice) {
    const notices = {
      light: 'Светлая тема включена',
      dark: 'Тёмная тема включена',
      system: 'Системная тема установлена'
    };
    showToast(notices[theme] || 'Тема обновлена');
  }
}

// --------------------------------------------------------------------
// 2. Управление экранами и вкладками
// --------------------------------------------------------------------
let currentTabIndex = 0;

function switchTab(idx, syncSpotlight = true) {
  tactileTap();
  currentTabIndex = idx;

  document.querySelectorAll('.screen-panel').forEach((panel, i) => {
    if (i === idx) panel.classList.add('active');
    else panel.classList.remove('active');
  });

  // Синхронизация активного состояния кнопок
  const navItems = document.querySelectorAll('.spotlight-nav .nav-item');
  navItems.forEach((btn, i) => {
    if (i === idx) btn.classList.add('active');
    else btn.classList.remove('active');
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (idx === 1) {
    setTimeout(initCarouselObserver, 80);
  }

  if (syncSpotlight && typeof setSpotlightTab === 'function') {
    setSpotlightTab(idx, false);
  }
}

// 3. КАРУСЕЛЬ КАТАЛОГА (HORIZONTAL CAROUSEL)
let activeCatalogCat = 'all';
let catalogSearchText = '';

function filterCatalog(cat, elem) {
  tactileTap();
  activeCatalogCat = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  if (elem) elem.classList.add('active');
  renderCarouselCards();
}

function renderCarouselCards() {
  const track = document.getElementById('carouselCardsTrack');
  const dotsList = document.getElementById('carouselDotsList');
  const totalElem = document.getElementById('carouselTotal');
  const activeIdxElem = document.getElementById('carouselActiveIdx');

  if (!track) return;

  const filtered = SUPPLEMENTS_DATA.filter(item => {
    const matchesCat = (activeCatalogCat === 'all') || (item.categories && item.categories.includes(activeCatalogCat));
    const q = catalogSearchText.toLowerCase();
    const matchesSearch = !q ||
      item.name.toLowerCase().includes(q) ||
      item.latin_name.toLowerCase().includes(q) ||
      item.tagline.toLowerCase().includes(q) ||
      (item.benefits && item.benefits.some(b => b.toLowerCase().includes(q)));
    return matchesCat && matchesSearch;
  });

  if (totalElem) totalElem.textContent = filtered.length;
  if (activeIdxElem) activeIdxElem.textContent = filtered.length > 0 ? '1' : '0';

  if (filtered.length === 0) {
    track.innerHTML = `
      <div style="flex: 1; text-align: center; padding: 48px 16px; background: #ffffff; border: 1px solid var(--card-border); border-radius: var(--radius-lg);">
        <p style="color: var(--text-sub); font-size: 14px;">Ничего не найдено по вашему запросу</p>
      </div>
    `;
    if (dotsList) dotsList.innerHTML = '';
    return;
  }

  track.innerHTML = filtered.map((item, idx) => `
    <div class="carousel-card-slide" data-idx="${idx + 1}" onclick="openModal('${item.id}')">
      <div class="card-top-row">
        <span class="cat-badge">${item.category_name}</span>
        <span style="color: var(--primary);">${getIcon(item.icon || 'shield')}</span>
      </div>
      <div class="card-img-container">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div class="card-name">${item.name}</div>
      <div class="card-latin">${item.latin_name}</div>
      <div class="card-tagline">${item.tagline}</div>
      <div class="card-bottom-row">
        <span style="font-size: 11.5px; color: var(--text-dim); font-weight: 500;">${item.brands ? item.brands.length + ' препарата' : ''}</span>
        <button type="button" class="card-more-btn">
          Подробнее ${getIcon('arrowRight')}
        </button>
      </div>
    </div>
  `).join('');

  if (dotsList) {
    dotsList.innerHTML = filtered.map((_, idx) => `
      <button type="button" class="carousel-dot-btn ${idx === 0 ? 'active' : ''}" onclick="goToCarouselSlide(${idx})" aria-label="Слайд ${idx + 1}"></button>
    `).join('');
  }

  track.scrollTo({ left: 0, behavior: 'instant' });
  initCarouselObserver();
}

function scrollCarousel(direction) {
  tactileTap();
  const track = document.getElementById('carouselCardsTrack');
  if (!track) return;
  const slide = track.querySelector('.carousel-card-slide');
  if (!slide) return;
  const slideWidth = slide.offsetWidth + 16;
  track.scrollBy({ left: direction * slideWidth, behavior: 'smooth' });
}

function goToCarouselSlide(index) {
  tactileTap();
  const track = document.getElementById('carouselCardsTrack');
  if (!track) return;
  const slides = track.querySelectorAll('.carousel-card-slide');
  if (slides[index]) {
    track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: 'smooth' });
  }
}

function initCarouselObserver() {
  const track = document.getElementById('carouselCardsTrack');
  if (!track) return;

  track.onscroll = () => {
    const slides = track.querySelectorAll('.carousel-card-slide');
    if (!slides.length) return;
    const trackCenter = track.scrollLeft + track.offsetWidth / 2;

    let closestIdx = 0;
    let closestDist = Infinity;

    slides.forEach((slide, idx) => {
      const slideCenter = slide.offsetLeft - track.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(trackCenter - slideCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    const activeIdxElem = document.getElementById('carouselActiveIdx');
    if (activeIdxElem) activeIdxElem.textContent = closestIdx + 1;

    const dots = document.querySelectorAll('.carousel-dot-btn');
    dots.forEach((dot, idx) => {
      if (idx === closestIdx) dot.classList.add('active');
      else dot.classList.remove('active');
    });
  };
}

// 4. МОДАЛЬНОЕ ОКНО ДЕТАЛЕЙ (100% БЕЗУСЛОВНОЕ ЗАКРЫТИЕ ПО КРЕСТИКУ)
function openModal(id) {
  tactileTap();
  const item = SUPPLEMENTS_DATA.find(s => s.id === id);
  if (!item) return;

  const modalLayer = document.getElementById('modalBackdropLayer');
  const target = document.getElementById('modalContentTarget');

  const allImages = [item.image, ...(item.additional_images || [])];

  target.innerHTML = `
    <!-- Фото-галерея -->
    <div class="modal-img-stage">
      <img id="modalHeroImg" src="${item.image}" alt="${item.name}">
    </div>
    ${allImages.length > 1 ? `
      <div class="modal-thumbs-track">
        ${allImages.map((img, idx) => `
          <button type="button" class="modal-thumb-btn ${idx === 0 ? 'active' : ''}" onclick="switchModalPhoto('${img}', this)">
            <img src="${img}" alt="Фото ${idx + 1}">
          </button>
        `).join('')}
      </div>
    ` : ''}

    <!-- Название и понятие -->
    <span class="cat-badge" style="margin-bottom: 8px;">${item.category_name}</span>
    <h2 style="font-size: 19px; font-weight: 600; color: var(--navy); margin-bottom: 2px;">${item.name}</h2>
    <p style="font-size: 12.5px; color: var(--text-dim); margin-bottom: 12px;">${item.latin_name}</p>
    <p style="font-size: 13.5px; color: var(--text-main); line-height: 1.55; margin-bottom: 16px;">${item.concept}</p>

    <!-- Свойства -->
    <div class="modal-props-grid">
      <div class="modal-prop-item">
        <div class="modal-prop-title">Формы и биодоступность</div>
        <div class="modal-prop-val">${item.forms}</div>
      </div>
      <div class="modal-prop-item">
        <div class="modal-prop-title">Правила приёма и дозировка</div>
        <div class="modal-prop-val">${item.dosage}</div>
      </div>
      <div class="modal-prop-item">
        <div class="modal-prop-title">КБЖУ и калорийность</div>
        <div class="modal-prop-val">${item.kbju}</div>
      </div>
      <div class="modal-prop-item">
        <div class="modal-prop-title">Условия хранения</div>
        <div class="modal-prop-val">${item.storage}</div>
      </div>
    </div>

    <!-- Биологические функции -->
    <div style="margin-top: 18px;">
      <div class="modal-prop-title" style="margin-bottom: 6px;">Что делает в организме:</div>
      <ul style="list-style: none; display: flex; flex-direction: column; gap: 6px;">
        ${item.benefits ? item.benefits.map(b => `
          <li style="display: flex; gap: 8px; font-size: 13px; color: var(--text-sub);">
            <span style="color: var(--primary); flex-shrink: 0;">${getIcon('check')}</span>
            <span>${b}</span>
          </li>
        `).join('') : ''}
      </ul>
    </div>

    <!-- Препараты из файла -->
    ${item.brands && item.brands.length ? `
      <div style="margin-top: 20px;">
        <div class="modal-prop-title" style="margin-bottom: 6px;">Оригинальные препараты из файла:</div>
        <table class="brands-table-view">
          <thead>
            <tr>
              <th>Бренд / Продукт</th>
              <th>Состав и особенности</th>
            </tr>
          </thead>
          <tbody>
            ${item.brands.map(b => `
              <tr>
                <td style="width: 38%;">
                  <span class="brand-pill">${b.brand}</span>
                  <div style="font-weight: 500; color: var(--navy); margin-top: 4px;">${b.product}</div>
                </td>
                <td style="color: var(--text-sub);">${b.desc}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}

    <!-- Предостережения -->
    ${item.contraindications ? `
      <div style="margin-top: 18px; padding: 14px; background: rgba(190, 18, 60, 0.05); border: 1px solid rgba(190, 18, 60, 0.15); border-radius: var(--radius-sm);">
        <div style="font-size: 11.5px; font-weight: 600; color: var(--accent-rose); margin-bottom: 4px;">Предостережения:</div>
        <div style="font-size: 12.5px; color: var(--text-main); line-height: 1.45;">${item.contraindications}</div>
      </div>
    ` : ''}

    <!-- Дополнительная кнопка закрытия снизу -->
    <div style="margin-top: 24px; text-align: center;">
      <button type="button" class="btn-quest-prev" onclick="forceCloseModal()" style="padding: 11px 32px; background: #edf5ef;">
        Закрыть карточку
      </button>
    </div>
  `;

  modalLayer.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function switchModalPhoto(src, thumbBtn) {
  tactileTap();
  const hero = document.getElementById('modalHeroImg');
  if (hero) hero.src = src;
  document.querySelectorAll('.modal-thumb-btn').forEach(t => t.classList.remove('active'));
  if (thumbBtn) thumbBtn.classList.add('active');
}

// ГАРАНТИРОВАННОЕ ЗАКРЫТИЕ МОДАЛКИ
function forceCloseModal() {
  tactileTap();
  const modalLayer = document.getElementById('modalBackdropLayer');
  if (modalLayer) {
    modalLayer.classList.remove('active');
  }
  document.body.style.overflow = '';
}

function handleBackdropClick(e) {
  if (e && e.target && e.target.id === 'modalBackdropLayer') {
    forceCloseModal();
  }
}

// 5. ОПРОСНИК (QUIZ ENGINE)
let currentStepNumber = 1;
const surveyAnswers = {
  gender: 'female',
  age: 28,
  goals: ['energy'],
  diet_veg: 'veg_1_2',
  fish: 'fish_1_2',
  sun: 'sun_15_30',
  stress: 'stress_med',
  training: 'train_1_2',
  skin: 'skin_ok',
  gut: 'gut_ok',
  cautions: ['warn_none']
};

function renderQuizStep() {
  const container = document.getElementById('quizStepContainer');
  const stepText = document.getElementById('quizStepText');
  const fillBar = document.getElementById('quizFillBar');
  const backBtn = document.getElementById('quizBackBtn');
  const forwardBtn = document.getElementById('quizForwardBtn');
  const cardBox = document.getElementById('quizCardBox');
  const resContainer = document.getElementById('quizResultsContainer');

  if (!container) return;

  if (currentStepNumber > 10) {
    cardBox.style.display = 'none';
    resContainer.style.display = 'block';
    renderQuizResults();
    return;
  }

  cardBox.style.display = 'block';
  resContainer.style.display = 'none';

  const q = QUIZ_QUESTIONS[currentStepNumber - 1];

  if (stepText) stepText.textContent = `Вопрос ${currentStepNumber} из 10`;
  if (fillBar) fillBar.style.width = `${(currentStepNumber / 10) * 100}%`;

  if (backBtn) backBtn.disabled = (currentStepNumber === 1);
  if (forwardBtn) {
    const span = forwardBtn.querySelector('span');
    if (span) span.textContent = (currentStepNumber === 10) ? 'Показать результат' : 'Далее';
  }

  let html = `
    <h3 class="quest-q-title">${q.title}</h3>
    <p class="quest-q-sub">${q.subtitle}</p>
  `;

  if (q.type === 'demographics') {
    html += `
      <div class="gender-row-grid">
        <div class="quest-choice-card ${surveyAnswers.gender === 'female' ? 'selected' : ''}" onclick="setGender('female', this)">
          <div class="quest-choice-icon">${getIcon('venus')}</div>
          <div class="quest-choice-label">Женский</div>
        </div>
        <div class="quest-choice-card ${surveyAnswers.gender === 'male' ? 'selected' : ''}" onclick="setGender('male', this)">
          <div class="quest-choice-icon">${getIcon('mars')}</div>
          <div class="quest-choice-label">Мужской</div>
        </div>
      </div>

      <div class="age-slider-card">
        <div class="age-meta-row">
          <span>Ваш возраст:</span>
          <span class="age-value-num" id="ageValElem">${surveyAnswers.age} лет</span>
        </div>
        <input type="range" class="age-range-input" min="16" max="85" value="${surveyAnswers.age}" oninput="setAge(this.value)">
      </div>
    `;
  } else if (q.type === 'single') {
    const key = getQuestionKey(q.id);
    html += `
      <div class="quest-opt-grid">
        ${q.options.map(opt => `
          <div class="quest-choice-card ${surveyAnswers[key] === opt.id ? 'selected' : ''}" onclick="setSingleOpt('${key}', '${opt.id}', this)">
            <div class="quest-choice-icon">${getIcon('check')}</div>
            <div class="quest-choice-body">
              <div class="quest-choice-label">${opt.label}</div>
              ${opt.desc ? `<div class="quest-choice-desc">${opt.desc}</div>` : ''}
            </div>
            <div class="quest-choice-radio">${getIcon('check')}</div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (q.type === 'multi') {
    const key = (q.id === 2) ? 'goals' : 'cautions';
    const sel = surveyAnswers[key] || [];
    html += `
      <div class="quest-opt-grid">
        ${q.options.map(opt => {
          const isSelected = sel.includes(opt.id);
          return `
            <div class="quest-choice-card ${isSelected ? 'selected' : ''}" onclick="toggleMultiOpt('${key}', '${opt.id}')">
              <div class="quest-choice-icon">${getIcon('check')}</div>
              <div class="quest-choice-body">
                <div class="quest-choice-label">${opt.label}</div>
                ${opt.desc ? `<div class="quest-choice-desc">${opt.desc}</div>` : ''}
              </div>
              <div class="quest-choice-radio">${getIcon('check')}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  container.innerHTML = html;
}

function getQuestionKey(id) {
  const map = { 3: 'diet_veg', 4: 'fish', 5: 'sun', 6: 'stress', 7: 'training', 8: 'skin', 9: 'gut' };
  return map[id] || 'unknown';
}

function setGender(val, el) {
  tactileTap();
  surveyAnswers.gender = val;
  if (el) {
    const parent = el.closest('.gender-row-grid');
    if (parent) {
      parent.querySelectorAll('.quest-choice-card').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
    }
  } else {
    renderQuizStep();
  }
}

function setAge(val) {
  surveyAnswers.age = parseInt(val, 10);
  const disp = document.getElementById('ageValElem');
  if (disp) disp.textContent = `${val} лет`;
}

function setSingleOpt(key, val, el) {
  tactileTap();
  surveyAnswers[key] = val;
  if (el) {
    const parent = el.closest('.quest-opt-grid');
    if (parent) {
      parent.querySelectorAll('.quest-choice-card').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
    }
  } else {
    renderQuizStep();
  }
}

function toggleMultiOpt(key, val) {
  tactileTap();
  if (!surveyAnswers[key]) surveyAnswers[key] = [];

  if (val === 'warn_none') {
    surveyAnswers[key] = ['warn_none'];
  } else {
    surveyAnswers[key] = surveyAnswers[key].filter(x => x !== 'warn_none');
    if (surveyAnswers[key].includes(val)) {
      surveyAnswers[key] = surveyAnswers[key].filter(x => x !== val);
      if (surveyAnswers[key].length === 0 && key === 'cautions') {
        surveyAnswers[key] = ['warn_none'];
      }
    } else {
      if (key === 'goals' && surveyAnswers[key].length >= 3) {
        surveyAnswers[key].shift();
      }
      surveyAnswers[key].push(val);
    }
  }
  renderQuizStep();
}

function handleQuizNext() {
  tactileTap();
  if (currentStepNumber <= 10) {
    currentStepNumber++;
    renderQuizStep();
    const box = document.getElementById('quizCardBox');
    if (box) {
      const rect = box.getBoundingClientRect();
      if (rect.top < 60) {
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
}

function handleQuizPrev() {
  tactileTap();
  if (currentStepNumber > 1) {
    currentStepNumber--;
    renderQuizStep();
    const box = document.getElementById('quizCardBox');
    if (box) {
      const rect = box.getBoundingClientRect();
      if (rect.top < 60) {
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
}

// 6. ЛОГИКА РЕКОМЕНДАЦИЙ (ПРИОРИТЕТИЗАЦИЯ 2-4 ОСНОВНЫХ БАДОВ И ВРАЧИ)
function calculateRecommendations() {
  const candidateMap = {};
  const deficits = [];
  const warnings = [];

  function registerCandidate(id, score, reason, timing, period, defText) {
    if (defText && !deficits.includes(defText)) {
      deficits.push(defText);
    }
    if (!candidateMap[id]) {
      candidateMap[id] = { id, score: 0, reason, timing, period };
    }
    candidateMap[id].score += score;
    if (score >= 18) {
      candidateMap[id].reason = reason;
      candidateMap[id].timing = timing;
      candidateMap[id].period = period;
    }
  }

  const goals = surveyAnswers.goals || [];
  const gut = surveyAnswers.gut;
  const stress = surveyAnswers.stress;
  const sun = surveyAnswers.sun;
  const fish = surveyAnswers.fish;
  const veg = surveyAnswers.diet_veg;
  const skin = surveyAnswers.skin;
  const training = surveyAnswers.training;
  const gender = surveyAnswers.gender;
  const age = surveyAnswers.age || 28;
  const cautions = surveyAnswers.cautions || [];

  // 1. Проблемы с ЖКТ
  if (gut === 'gut_both') {
    registerCandidate('chlorophyll', 42, 'Мягкий утренний детокс ЖКТ и ускоренная регенерация слизистых', 'Утро (со стаканом тёплой воды натощак)', 'morning', 'Нарушение барьера ЖКТ и микробиоты после антибиотиков');
  } else if (gut === 'gut_issues') {
    registerCandidate('chlorophyll', 38, 'Снижение воспаления слизистой ЖКТ и поддержка пристеночного пищеварения', 'Утро (со стаканом тёплой воды)', 'morning', 'Нарушение пищеварения и абсорбции нутриентов в ЖКТ');
  } else if (gut === 'gut_antibiotics') {
    registerCandidate('chlorophyll', 28, 'Поддержка микрофлоры и заживление слизистых после антибиотиков', 'Утро (натощак)', 'morning', 'Снижение разнообразия полезной микробиоты');
  }

  // 2. Стресс, нервное истощение, нарушения сна
  if (stress === 'stress_severe') {
    registerCandidate('magnesium', 44, 'Критически необходим для снятия мышечных спазмов, снижения кортизола и нервной защиты', 'Вечер (во время или после ужина)', 'evening', 'Острое истощение запасов магния и хронический спазм нервной системы');
    registerCandidate('melatonin', 32, 'Срочная синхронизация циркадных ритмов и засыпания', 'Перед сном в темноте (за 30 мин)', 'evening');
    registerCandidate('gaba', 28, 'Тормозящий нейромедиатор для отключения ментального перевозбуждения', 'Перед сном за 40 мин натощак', 'evening');
  } else if (stress === 'stress_high') {
    registerCandidate('magnesium', 35, 'Снижает тревожность, нормализует тонус сосудов и улучшает глубину сна', 'Вечер (с ужином)', 'evening', 'Повышенный уровень кортизола и стрессорная нагрузка на миокард');
    registerCandidate('gaba', 24, 'Естественная релаксация и снижение ментального шума перед сном', 'Перед сном за 40 мин', 'evening');
  } else if (stress === 'stress_med') {
    registerCandidate('magnesium', 20, 'Базовая поддержка нервной системы при периодических нагрузках', 'Вечер (с ужином)', 'evening');
  }

  if (goals.includes('stress')) {
    registerCandidate('magnesium', 26, 'Главный минерал антистресса для баланса тормозных механизмов ЦНС', 'Вечер (с ужином)', 'evening');
    registerCandidate('gaba', 20, 'Снижение тревожности и ментального напряжения', 'Перед сном за 40 мин', 'evening');
  }

  if (goals.includes('sleep')) {
    registerCandidate('magnesium', 24, 'Расслабление скелетных мышц и углубление медленноволнового сна', 'Вечер (с ужином)', 'evening');
    registerCandidate('melatonin', 32, 'Синхронизация цикла сна-бодрствования и лёгкое засыпание', 'Перед сном в темноте', 'evening', 'Нарушение структуры фаз глубокого сна');
  }

  // 3. Усталость, упадок сил, энергия
  if (goals.includes('energy')) {
    if (gender === 'female') {
      registerCandidate('iron', 38, 'Восполнение скрытого дефицита железа (ферритина) и клеточного дыхания', 'Утро (отдельно от кофе, чая и молочных продуктов)', 'morning', 'Высокий риск латентного железодефицита при упадке сил');
    }
    registerCandidate('coq10', 34, 'Активация митохондрий, ресинтез АТФ и поддержка сердечной мышцы', 'Утро или Обед (с едой)', 'morning', 'Снижение клеточного энергообмена и мышечной выносливости');
    registerCandidate('vitamin_d', 24, 'Гормоноподобный регулятор жизненного тонуса и иммунитета', 'Утро (с жирным завтраком)', 'morning');
  }

  // 4. Инсоляция (Витамин D3)
  if (sun === 'sun_0' || sun === 'sun_spf') {
    registerCandidate('vitamin_d', 34, 'Фундамент иммунитета, костной ткани и настроения при дефиците солнца', 'Утро (с жирным завтраком)', 'morning', 'Острый дефицит эндогенного синтеза Витамина D3');
  } else if (sun === 'sun_15_30') {
    registerCandidate('vitamin_d', 20, 'Базовое поддержание оптимального уровня 25(OH)D в крови', 'Утро (с жирным завтраком)', 'morning');
  }

  // 5. Омега-3 и рацион рыбы
  if (fish === 'fish_0') {
    registerCandidate('omega', 32, 'Защита эндотелия сосудов, липидный профиль и питание клеток мозга', 'Утро или Обед (с едой)', 'morning', 'Критическая нехватка омега-3 жирных кислот (ЭПК и ДГК)');
  } else if (fish === 'fish_unsure' || fish === 'fish_1_2') {
    registerCandidate('omega', 20, 'Поддержание баланса жирных кислот и эластичности клеточных мембран', 'Утро или Обед (с едой)', 'morning');
  }

  // 6. Кожа, волосы, ногти
  if (skin === 'skin_severe') {
    registerCandidate('collagen', 38, 'Пептиды I и III типов для восстановления каркаса дермы и тургора кожи', 'Утро натощак за 30 мин до еды', 'morning', 'Снижение синтеза коллагена, истончение дермы и ломкость волос');
    registerCandidate('zinc', 32, 'Регуляция секреции себума, заживление воспалений и здоровье фолликулов', 'День (во время обеда, не натощак)', 'day');
  } else if (skin === 'skin_mild') {
    registerCandidate('collagen', 22, 'Профилактика сухости кожи и укрепление ногтевых пластин', 'Утро натощак за 30 мин до еды', 'morning');
    registerCandidate('zinc', 18, 'Антиоксидантная защита кожи и регенерация эпидермиса', 'День (во время обеда)', 'day');
  }

  if (goals.includes('skin_hair')) {
    registerCandidate('collagen', 28, 'Упругость дермы, гидратация и синтез собственного коллагена', 'Утро натощак за 30 мин до еды', 'morning');
    registerCandidate('zinc', 24, 'Синтез кератина и защита клеток кожи от свободных радикалов', 'День (во время обеда)', 'day');
    registerCandidate('omega', 16, 'Липидный защитный барьер кожи от пересыхания', 'Утро с едой', 'morning');
  }

  // 7. Иммунитет и овощи
  if (goals.includes('immunity')) {
    registerCandidate('vitamin_d', 30, 'Активация Т-лимфоцитов и макрофагов для защиты от инфекций', 'Утро с завтраком', 'morning');
    registerCandidate('vitamin_c', 26, 'Мощный антиоксидант и барьерная защита слизистых', 'Утро (после завтрака)', 'morning');
    registerCandidate('zinc', 22, 'Блокирование репликации вирусных частиц и синтез интерферона', 'День (во время обеда)', 'day');
  }

  if (veg === 'veg_0') {
    registerCandidate('vitamin_c', 22, 'Восполнение критического недостатка водорастворимых антиоксидантов', 'Утро (после завтрака)', 'morning', 'Дефицит аскорбиновой кислоты и биофлавоноидов');
  }

  // 8. Спорт и тренировки
  if (training === 'train_pro') {
    registerCandidate('creatine', 38, 'Быстрый ресинтез АТФ для взрывной мощности и гипертрофии мышц', 'После тренировки (с углеводами/водой)', 'day', 'Повышенный расход мышечного гликогена и креатинфосфата');
    registerCandidate('protein', 30, 'Строительный белок для предотвращения глубокого катаболизма', 'Через 30–60 минут после нагрузки', 'day');
    registerCandidate('bcaa', 26, 'Защита мышечных волокон от распада в процессе пиковой нагрузки', 'Перед или во время тренировки', 'day');
  } else if (training === 'train_3_4') {
    registerCandidate('creatine', 28, 'Увеличение силовых показателей и ускорение восстановления между подходами', 'После тренировки', 'day');
    registerCandidate('protein', 24, 'Качественный строительный аминокислотный профиль для мышц', 'После тренировки', 'day');
  }

  if (goals.includes('sport')) {
    registerCandidate('creatine', 26, 'Прирост пиковой мощности и выносливости скелетных мышц', 'После тренировки', 'day');
    registerCandidate('protein', 22, 'Оптимизация суточного потребления белка для роста мышц', 'После тренировки', 'day');
  }

  // 9. Возрастной фактор (35+)
  if (age >= 35 && !candidateMap['coq10']) {
    registerCandidate('coq10', 18, 'Поддержка митохондрий, тонуса миокарда и антиоксидантная защита', 'Утро или Обед (с едой)', 'morning');
  }

  // 10. Профилактика дефицитов
  if (goals.includes('prevention')) {
    registerCandidate('vitamin_d', 20, 'Профилактика наиболее распространенного скрытого авитаминоза', 'Утро (с жирным завтраком)', 'morning');
    registerCandidate('omega', 18, 'Базовая защита сосудов, сердца и липидного обмена', 'Утро или Обед (с едой)', 'morning');
    registerCandidate('magnesium', 16, 'Профилактика нервного истощения и мышечных зажимов', 'Вечер (с ужином)', 'evening');
  }

  // Предостережения и фильтрация
  if (cautions.includes('warn_pregnancy')) {
    warnings.push('Беременность / Планирование: согласуйте все дозировки с ведущим акушером-гинекологом.');
    delete candidateMap['vitamin_a'];
    delete candidateMap['citrulline'];
  }
  if (cautions.includes('warn_anticoagulants')) {
    warnings.push('Прием антикоагулянтов: Омега-3 и Коэнзим Q10 в высоких дозах влияют на свертываемость крови — требуется контроль врача.');
    if (candidateMap['omega']) candidateMap['omega'].score -= 15;
    if (candidateMap['coq10']) candidateMap['coq10'].score -= 10;
  }
  if (cautions.includes('warn_allergy')) {
    warnings.push('Аллергия на морепродукты/рыбу: исключена стандартная Омега-3. Рекомендуется растительная форма из микроводорослей.');
    delete candidateMap['omega'];
  }

  // Ранжирование кандидатов и строгий выбор 2-4 основных БАДов
  const ranked = Object.values(candidateMap)
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score);

  let targetCount = 3;
  if (ranked.length >= 4 && ranked[3].score >= 20) {
    targetCount = 4;
  } else if (ranked.length < 3) {
    targetCount = Math.max(2, ranked.length);
  }

  let selectedCandidates = ranked.slice(0, targetCount);

  if (selectedCandidates.length < 2) {
    const fallbacks = [
      { id: 'vitamin_d', reason: 'Базовый регулятор иммунитета и минерального обмена', timing: 'Утро (с жирным завтраком)', period: 'morning', score: 10 },
      { id: 'omega', reason: 'Базовая защита сосудов и клеток мозга', timing: 'Утро или Обед (с едой)', period: 'morning', score: 9 }
    ];
    fallbacks.forEach(fb => {
      if (!selectedCandidates.some(c => c.id === fb.id) && selectedCandidates.length < 2) {
        selectedCandidates.push(fb);
      }
    });
  }

  if (selectedCandidates.length > 4) {
    selectedCandidates = selectedCandidates.slice(0, 4);
  }

  const uniqueRecs = selectedCandidates.map((c, i) => ({
    id: c.id,
    priority: i + 1,
    reason: c.reason,
    timing: c.timing,
    period: c.period
  }));

  const schedule = { morning: [], day: [], evening: [] };
  uniqueRecs.forEach(r => {
    const item = SUPPLEMENTS_DATA.find(s => s.id === r.id);
    const title = item ? item.name : r.id;
    if (r.period === 'morning') schedule.morning.push(`${title} — ${r.timing}`);
    else if (r.period === 'day') schedule.day.push(`${title} — ${r.timing}`);
    else if (r.period === 'evening') schedule.evening.push(`${title} — ${r.timing}`);
  });

  const topDeficits = deficits.slice(0, 3);
  const doctors = calculateDoctorRecommendations();

  return { uniqueRecs, deficits: topDeficits, schedule, warnings, doctors };
}

// РАСЧЕТ РЕКОМЕНДАЦИЙ ПО ВРАЧАМ (СПЕЦИАЛИСТАМ)
function calculateDoctorRecommendations() {
  const doctors = [];
  const gut = surveyAnswers.gut;
  const stress = surveyAnswers.stress;
  const goals = surveyAnswers.goals || [];
  const skin = surveyAnswers.skin;
  const gender = surveyAnswers.gender;
  const training = surveyAnswers.training;

  // 1. Проблемы с ЖКТ -> Гастроэнтеролог
  if (gut === 'gut_issues' || gut === 'gut_both' || gut === 'gut_antibiotics') {
    doctors.push({
      specialist: 'Гастроэнтеролог',
      role: 'Органы пищеварения и микробиом',
      trigger: 'Вы указали проблемы с ЖКТ или недавний курс антибиотиков',
      why: 'Без здоровой слизистой оболочки и сбалансированной микрофлоры кишечника витамины и минералы усваиваются менее чем на 20–30%. Врач поможет снять воспаление и восстановить барьер ЖКТ.',
      tests: ['УЗИ органов брюшной полости', 'Копрограмма', 'Анализ кала на дисбиоз кишечника / СИБР']
    });
  }

  // 2. Усталость / упадок сил / стресс / проблемы со сном -> Невролог
  const hasFatigue = goals.includes('energy');
  const hasStress = stress === 'stress_high' || stress === 'stress_severe' || goals.includes('stress');
  const hasSleepIssues = goals.includes('sleep');

  if (hasFatigue || hasStress || hasSleepIssues) {
    const reasons = [];
    if (hasFatigue) reasons.push('хроническую усталость');
    if (hasStress) reasons.push('высокий уровень стресса');
    if (hasSleepIssues) reasons.push('нарушения качества сна');

    doctors.push({
      specialist: 'Невролог (при необходимости Сомнолог)',
      role: 'Нервная система и регуляция сна',
      trigger: `Вы отметили ${reasons.join(', ')}`,
      why: 'Постоянная утомляемость и расстройства сна часто вызваны истощением нейромедиаторов, вегетативной дисфункцией или скрытыми нарушениями структуры фаз сна.',
      tests: ['Консультация по астеническому синдрому', 'Суточный кортизол (слюна/сыворотка)', 'Уровень магния в эритроцитах']
    });
  }

  // 3. Выраженные проблемы с кожей/волосами -> Дерматолог / Трихолог
  if (skin === 'skin_severe' || (skin === 'skin_mild' && goals.includes('skin_hair'))) {
    doctors.push({
      specialist: 'Дерматолог / Трихолог',
      role: 'Здоровье кожи, фолликулов и ногтей',
      trigger: 'Вы отметили проблемы с кожей, ломкость или выпадение волос',
      why: 'Воспалительные процессы кожи и диффузное выпадение волос требуют исключения дерматозов, себореи и дефицита ключевых микроэлементов.',
      tests: ['Трихоскопия волосистой части головы', 'Спектральный анализ на цинк, медь, селен', 'Общий белок и альбумин']
    });
  }

  // 4. Скрытая анемия / слабость у женщин -> Эндокринолог / Терапевт
  if (gender === 'female' && hasFatigue && !doctors.some(d => d.specialist.includes('Эндокринолог'))) {
    doctors.push({
      specialist: 'Эндокринолог / Терапевт',
      role: 'Щитовидная железа и ферритин',
      trigger: 'Упадок сил и истощение энергии у женщин',
      why: 'В большинстве случаев утомляемость у женщин связана с латентным железодефицитом (низкий ферритин) или субклиническим гипотиреозом.',
      tests: ['Ферритин и сывороточное железо', 'ОАК с лейкоцитарной формулой', 'ТТГ и свободный Т4']
    });
  }

  // 5. Профессиональный спорт -> Спортивный врач
  if (training === 'train_pro') {
    doctors.push({
      specialist: 'Спортивный врач / Кардиолог',
      role: 'Адаптация сердца и связочного аппарата',
      trigger: 'Ежедневные высокоинтенсивные тренировки',
      why: 'Пиковые физические нагрузки требуют периодического инструментального контроля миокарда и суставов.',
      tests: ['ЭКГ под нагрузкой (тредмил-тест)', 'ЭхоКГ (УЗИ сердца)', 'Креатинкиназа (КФК)']
    });
  }

  // 6. Если жалоб нет (профилактика) -> Терапевт
  if (doctors.length === 0) {
    doctors.push({
      specialist: 'Врач-терапевт (Общая практика)',
      role: 'Профилактический лабораторный чекап',
      trigger: 'Профилактический скрининг организма',
      why: 'Перед началом любого курса добавок золотым медицинским стандартом является сдача лабораторных анализов.',
      tests: ['Клинический анализ крови', 'Биохимический профиль (АЛТ, АСТ, билирубин, креатинин)', 'Витамин 25-OH D']
    });
  }

  return doctors.slice(0, 3);
}

function renderQuizResults() {
  const container = document.getElementById('quizResultsContainer');
  const { uniqueRecs, deficits, schedule, warnings, doctors } = calculateRecommendations();

  const genderStr = surveyAnswers.gender === 'female' ? 'Женщина' : 'Мужчина';

  container.innerHTML = `
    <div class="bento-card" style="padding: 24px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <span class="cat-badge">Скрининг завершён</span>
        <h2 style="font-size: 19px; font-weight: 600; color: var(--navy); margin-top: 8px;">Ваш персональный план БАДов</h2>
        <p style="font-size: 12.5px; color: var(--text-sub); margin-top: 4px;">${genderStr}, ${surveyAnswers.age} лет • На основе питания, сна и физической активности</p>
      </div>

      ${deficits.length ? `
        <div style="padding: 12px 14px; background: rgba(180, 83, 9, 0.06); border: 1px solid rgba(180, 83, 9, 0.2); border-radius: var(--radius-sm); margin-bottom: 18px;">
          <div style="font-size: 11.5px; font-weight: 600; color: var(--accent-amber); margin-bottom: 5px;">Выявленные зоны внимания:</div>
          <ul style="list-style: none; display: flex; flex-direction: column; gap: 4px;">
            ${deficits.map(d => `<li style="font-size: 12px; color: var(--text-main);">• ${d}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
        <div style="font-size: 13.5px; font-weight: 600; color: var(--navy);">Основные рекомендованные БАДы (${uniqueRecs.length} шт.):</div>
        <span style="font-size: 11px; color: var(--primary); font-weight: 600; background: rgba(45, 106, 79, 0.08); padding: 2px 8px; border-radius: 4px;">Ключевой приём</span>
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 22px;">
        ${uniqueRecs.map((r, idx) => {
          const item = SUPPLEMENTS_DATA.find(s => s.id === r.id);
          if (!item) return '';
          return `
            <div class="quest-choice-card" onclick="openModal('${item.id}')">
              <div class="quest-choice-icon">
                <img src="${item.image}" alt="${item.name}" style="width: 24px; height: 24px; object-fit: contain;">
              </div>
              <div class="quest-choice-body" style="min-width: 0;">
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 3px;">
                  <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
                    <span class="supp-priority-pill">БАД №${idx + 1}</span>
                    <div class="quest-choice-label" style="white-space: normal; word-break: normal;">${item.name}</div>
                  </div>
                  <div class="timing-badge">${r.timing.split('(')[0].trim()}</div>
                </div>
                <div class="quest-choice-desc" style="white-space: normal; word-break: normal; line-height: 1.4;">${r.reason}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- БЛОК РЕКОМЕНДАЦИЙ ПОСЕЩЕНИЯ ВРАЧЕЙ -->
      ${doctors && doctors.length ? `
        <div class="doctor-rec-box">
          <div class="doctor-rec-head">
            <span class="doctor-icon-badge">${getIcon('stethoscope')}</span>
            <div>
              <div class="doctor-rec-title">Рекомендованная консультация специалистов</div>
              <div class="doctor-rec-subtitle">На основе выбранных симптомов и текущего самочувствия</div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${doctors.map(doc => `
              <div class="doctor-item-card">
                <div class="doctor-card-top">
                  <span class="doctor-name">${doc.specialist}</span>
                  <span class="doctor-badge-role">${doc.role}</span>
                </div>
                <div class="doctor-why">
                  <strong>Повод:</strong> ${doc.trigger}. ${doc.why}
                </div>
                <div class="doctor-tests">
                  <strong>Рекомендуемые анализы / обследования:</strong> ${doc.tests.join(', ')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${warnings.length ? `
        <div style="padding: 12px 14px; background: rgba(190, 18, 60, 0.05); border: 1px solid rgba(190, 18, 60, 0.18); border-radius: var(--radius-sm); margin-bottom: 18px;">
          <div style="font-size: 11.5px; font-weight: 600; color: var(--accent-rose); margin-bottom: 4px;">Медицинские ограничения:</div>
          <ul style="list-style: none; display: flex; flex-direction: column; gap: 4px;">
            ${warnings.map(w => `<li style="font-size: 12px; color: var(--accent-rose);">• ${w}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
        <button type="button" class="btn-quest-next" onclick="copyPlanText()">
          Скопировать план
        </button>
        <button type="button" class="btn-quest-prev" onclick="restartQuiz()">
          Пройти заново
        </button>
        <button type="button" class="btn-quest-prev" onclick="switchTab(1)">
          Открыть в карусели
        </button>
      </div>
    </div>
  `;
}

function copyPlanText() {
  tactileTap();
  const { uniqueRecs, schedule, doctors } = calculateRecommendations();
  let text = `Персональный план БАДов («Код Добавки»)\n`;
  text += `Возраст: ${surveyAnswers.age} лет, Пол: ${surveyAnswers.gender === 'female' ? 'Женский' : 'Мужской'}\n\n`;
  text += `Рекомендованные основные БАДы (${uniqueRecs.length} шт.):\n`;
  uniqueRecs.forEach((r, idx) => {
    const item = SUPPLEMENTS_DATA.find(s => s.id === r.id);
    text += `${idx + 1}. ${item ? item.name : r.id} — ${r.timing}\n   Назначение: ${r.reason}\n`;
  });
  text += `\nГрафик приёма:\n`;
  if (schedule.morning.length) text += `• Утро: ${schedule.morning.join(', ')}\n`;
  if (schedule.day.length) text += `• День: ${schedule.day.join(', ')}\n`;
  if (schedule.evening.length) text += `• Вечер: ${schedule.evening.join(', ')}\n`;

  if (doctors && doctors.length) {
    text += `\nРекомендованные консультации врачей:\n`;
    doctors.forEach(d => {
      text += `• ${d.specialist} (${d.role})\n  Повод: ${d.trigger}\n  Анализы: ${d.tests.join(', ')}\n`;
    });
  }

  text += `\n*Не является лекарственным средством. Перед началом приёма обязательно проконсультируйтесь с врачом и сдайте анализы.`;

  navigator.clipboard.writeText(text).then(() => {
    showToast('План скопирован в буфер обмена');
  }).catch(() => {
    showToast('Сделайте скриншот экрана');
  });
}

function restartQuiz() {
  tactileTap();
  currentStepNumber = 1;
  renderQuizStep();
}

// 7. КЛИНИЧЕСКАЯ ЭКГ-ЗАСТАВКА И СИНТЕЗАТОР ЗВУКА
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playClinicalClick(freq = 1050) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.016);

    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.018);
  } catch (e) {}
}

function playScannerRevealChime() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    [660, 990].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      gain.gain.setValueAtTime(0.04, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.15);
    });
  } catch (e) {}
}

function evaluateEcgComplex(tNorm) {
  let v = 0;
  v += 0.14 * Math.exp(-Math.pow((tNorm - 0.16) / 0.032, 2));
  v -= 0.12 * Math.exp(-Math.pow((tNorm - 0.28) / 0.012, 2));
  v += 1.00 * Math.exp(-Math.pow((tNorm - 0.31) / 0.014, 2));
  v -= 0.24 * Math.exp(-Math.pow((tNorm - 0.345) / 0.014, 2));
  v += 0.26 * Math.exp(-Math.pow((tNorm - 0.56) / 0.055, 2));
  return v;
}

function drawMillimeterGrid(ctx, w, h) {
  const minor = 'rgba(59, 130, 88, 0.08)';
  const major = 'rgba(59, 130, 88, 0.17)';
  const step = 12;

  ctx.strokeStyle = minor;
  ctx.lineWidth = 1;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.strokeStyle = major;
  for (let x = step * 5; x < w; x += step * 5) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step * 5; y < h; y += step * 5) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

let splashAnimId = null;
let splashCloseTimer = null;

function runMedicalSplash() {
  const splash = document.getElementById('splash-screen');
  const stage = document.getElementById('splash-stage');
  const fill = document.getElementById('splash-bar-fill');
  const pctText = document.getElementById('splash-pct-text');
  const statusText = document.getElementById('splash-status-text');
  const canvas = document.getElementById('splash-ecg-canvas');

  if (!splash || !stage || !canvas) return;

  clearTimeout(splashCloseTimer);
  cancelAnimationFrame(splashAnimId);

  splash.classList.remove('hidden');
  stage.classList.remove('phase-shield', 'phase-lens', 'phase-code', 'phase-title');
  if (fill) fill.style.width = '0%';
  if (pctText) pctText.textContent = '0%';

  const rect = stage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = rect.width || 360;
  const h = rect.height || 420;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const start = performance.now();
  const totalMs = 3100;
  let shieldTriggered = false;
  let lensTriggered = false;
  let codeTriggered = false;
  let titleTriggered = false;

  function frame(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / totalMs, 1);
    const eased = 1 - Math.pow(1 - progress, 2.1);

    const baseline = h * 0.43;
    const greenAccent = '#3B8258';
    const navyAccent = '#0F3557';

    ctx.clearRect(0, 0, w, h);
    drawMillimeterGrid(ctx, w, h);

    const dampFactor = progress > 0.55 ? Math.max(0.08, 1 - (progress - 0.55) / 0.45) : 1;
    const sweepX = w * Math.min(progress * 1.18, 1);

    ctx.beginPath();
    for (let x = 0; x <= sweepX; x += 2) {
      const cycle = (x / 108) % 1;
      const centerBoost = Math.exp(-Math.pow((x - w * 0.5) / 55, 2)) * 0.35;
      const localAmp = 54 * dampFactor * (1 + centerBoost);
      const y = baseline - evaluateEcgComplex(cycle) * localAmp;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = greenAccent;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.globalAlpha = progress > 0.72 ? Math.max(0.28, 1 - (progress - 0.72) * 2.2) : 0.92;
    ctx.stroke();
    ctx.globalAlpha = 1;

    if (sweepX < w - 2) {
      const curCycle = (sweepX / 108) % 1;
      const curY = baseline - evaluateEcgComplex(curCycle) * 54 * dampFactor;
      ctx.beginPath();
      ctx.arc(sweepX, curY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = navyAccent;
      ctx.fill();
    }

    if (progress >= 0.22 && !shieldTriggered) {
      shieldTriggered = true;
      stage.classList.add('phase-shield');
    }
    if (progress >= 0.42 && !lensTriggered) {
      lensTriggered = true;
      stage.classList.add('phase-lens');
      playScannerRevealChime();
    }
    if (progress >= 0.56 && !codeTriggered) {
      codeTriggered = true;
      stage.classList.add('phase-code');
    }
    if (progress >= 0.68 && !titleTriggered) {
      titleTriggered = true;
      stage.classList.add('phase-title');
    }

    const pct = Math.round(eased * 100);
    if (fill) fill.style.width = pct + '%';
    if (pctText) pctText.textContent = pct + '%';

    if (statusText) {
      if (pct < 30) statusText.textContent = 'Считывание ЭКГ-импульса...';
      else if (pct < 58) statusText.textContent = 'Калибровка сканера чистоты состава...';
      else if (pct < 88) statusText.textContent = 'Загрузка протоколов «Код Добавки»...';
      else statusText.textContent = 'Информация • Чистота • Здоровье';
    }

    if (progress < 1) {
      splashAnimId = requestAnimationFrame(frame);
    } else {
      splashCloseTimer = setTimeout(() => {
        splash.classList.add('hidden');
      }, 550);
    }
  }

  splashAnimId = requestAnimationFrame(frame);
}

function skipSplash() {
  playClinicalClick(940);
  tactileTap();
  clearTimeout(splashCloseTimer);
  cancelAnimationFrame(splashAnimId);
  const splash = document.getElementById('splash-screen');
  if (splash) splash.classList.add('hidden');
}

// --------------------------------------------------------------------
// 7.5. SPOTLIGHT GLASSY NAVIGATION ENGINE
// --------------------------------------------------------------------
let setSpotlightTab = function() {};
let updateSpotlightAfterTheme = function() {};

function initSpotlightNavigation() {
  const nav = document.getElementById('spotlightNav');
  const rig = document.getElementById('spotlightRig');
  if (!nav || !rig) return;

  const items = Array.from(nav.querySelectorAll('.nav-item'));
  if (!items.length) return;

  const RIG_HALF = 50; // половина ширины .spotlight-rig (100px / 2)
  let activeIndex = currentTabIndex || 0;
  let tabCenters = [];

  let currentX = 0;
  let targetX = 0;
  let isDragging = false;
  let animFrame = null;

  function haptic(ms = 10) {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(ms); } catch (e) {}
    }
  }

  function onTabChange(index) {
    switchTab(index, false);
  }

  function measureCenters() {
    const navRect = nav.getBoundingClientRect();
    if (navRect.width === 0) return;
    tabCenters = items.map((btn) => {
      const r = btn.getBoundingClientRect();
      return r.left - navRect.left + r.width / 2;
    });
  }

  function updateIconsGlow(x) {
    if (!tabCenters.length) return;
    const step = tabCenters.length > 1 ? tabCenters[1] - tabCenters[0] : 76;
    items.forEach((btn, i) => {
      const dist = Math.abs(x - tabCenters[i]);
      const glow = Math.max(0, 1 - dist / (step * 0.95));
      btn.style.setProperty('--glow', glow.toFixed(3));
    });
  }

  function render(x) {
    rig.style.transform = `translate3d(${x - RIG_HALF}px, 0, 0)`;
    updateIconsGlow(x);
  }

  function animate() {
    const ease = isDragging ? 0.35 : 0.18;
    const dx = targetX - currentX;

    if (Math.abs(dx) < 0.25) {
      currentX = targetX;
      render(currentX);
      animFrame = null;
      return;
    }

    currentX += dx * ease;
    render(currentX);
    animFrame = requestAnimationFrame(animate);
  }

  function startAnim() {
    if (!animFrame) {
      animFrame = requestAnimationFrame(animate);
    }
  }

  function getNearestIndex(x) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < tabCenters.length; i++) {
      const d = Math.abs(x - tabCenters[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function setActiveIndex(newIdx, triggerVibrate = true) {
    if (newIdx !== activeIndex) {
      activeIndex = newIdx;
      items.forEach((btn, i) => {
        if (i === activeIndex) btn.classList.add('active');
        else btn.classList.remove('active');
      });
      if (triggerVibrate) haptic(10);
      onTabChange(activeIndex);
    }
  }

  function pointerToLocalX(e) {
    const rect = nav.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const minX = tabCenters[0] || 0;
    const maxX = tabCenters[tabCenters.length - 1] || rect.width;
    return Math.max(minX, Math.min(maxX, rawX));
  }

  nav.addEventListener('pointerdown', (e) => {
    nav.setPointerCapture(e.pointerId);
    isDragging = true;
    nav.classList.add('is-dragging');

    const x = pointerToLocalX(e);
    targetX = x;
    const nearest = getNearestIndex(x);
    setActiveIndex(nearest, true);
    startAnim();
  });

  nav.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const x = pointerToLocalX(e);
    targetX = x;
    const nearest = getNearestIndex(x);
    setActiveIndex(nearest, true);
    startAnim();
  });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    nav.classList.remove('is-dragging');
    if (tabCenters[activeIndex] !== undefined) {
      targetX = tabCenters[activeIndex];
    }
    startAnim();
  }

  nav.addEventListener('pointerup', endDrag);
  nav.addEventListener('pointercancel', endDrag);

  // Клик для вспомогательной доступности
  items.forEach((btn, idx) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      setSpotlightTab(idx, true);
    });
  });

  window.addEventListener('resize', () => {
    measureCenters();
    if (tabCenters[activeIndex] !== undefined) {
      currentX = tabCenters[activeIndex];
      targetX = currentX;
      render(currentX);
    }
  });

  setSpotlightTab = function (newIdx, triggerVibrate = false) {
    if (!tabCenters.length) measureCenters();
    if (newIdx >= 0 && newIdx < items.length) {
      activeIndex = newIdx;
      items.forEach((btn, i) => {
        if (i === activeIndex) btn.classList.add('active');
        else btn.classList.remove('active');
      });
      if (triggerVibrate) haptic(10);
      if (tabCenters[activeIndex] !== undefined) {
        targetX = tabCenters[activeIndex];
        startAnim();
      }
    }
  };

  updateSpotlightAfterTheme = function () {
    measureCenters();
    if (tabCenters[activeIndex] !== undefined) {
      render(tabCenters[activeIndex]);
    }
  };

  measureCenters();
  if (tabCenters.length && tabCenters[activeIndex] !== undefined) {
    currentX = tabCenters[activeIndex];
    targetX = currentX;
    render(currentX);
  }
}

// 8. Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderCarouselCards();
  renderQuizStep();
  runMedicalSplash();
  setTimeout(initSpotlightNavigation, 40);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      forceCloseModal();
      skipSplash();
    }
  });
});

// Запуск инициализации темы при первой загрузке скрипта
initTheme();
