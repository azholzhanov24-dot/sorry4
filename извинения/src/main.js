import './style.css';

// ==================== ФОНОВЫЕ СЕРДЕЧКИ ====================
function initBackgroundHearts() {
  const container = document.getElementById('bg-hearts');
  if (!container) return;

  const symbols = ['♥', '♡', '♥', '❥'];
  const count = 16;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'bg-heart';
    heart.textContent = symbols[i % symbols.length];

    const left = Math.random() * 100;
    const size = 12 + Math.random() * 16;
    const duration = 11 + Math.random() * 10;
    const delay = -Math.random() * duration;

    heart.style.left = `${left}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.animationDuration = `${duration}s`;
    heart.style.animationDelay = `${delay}s`;

    container.appendChild(heart);
  }
}

// ==================== АНИМАЦИЯ ЛЕТЯЩИХ СЕРДЕЧЕК ====================
function launchHeartBurst(originEl) {
  const container = document.getElementById('burst-hearts');
  if (!container) return;

  const rect = originEl
    ? originEl.getBoundingClientRect()
    : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };

  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const symbols = ['♥', '💖', '💕', '💗'];
  const total = 26;

  for (let i = 0; i < total; i++) {
    const heart = document.createElement('span');
    heart.className = 'burst-heart';
    heart.textContent = symbols[i % symbols.length];

    const angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.4;
    const distance = 80 + Math.random() * 180;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - 50;
    const scale = 0.8 + Math.random() * 1.1;
    const rot = `${(Math.random() - 0.5) * 90}deg`;

    heart.style.left = `${originX}px`;
    heart.style.top = `${originY}px`;
    heart.style.fontSize = `${16 + Math.random() * 14}px`;
    heart.style.setProperty('--tx', `${tx}px`);
    heart.style.setProperty('--ty', `${ty}px`);
    heart.style.setProperty('--sc', scale.toFixed(2));
    heart.style.setProperty('--rot', rot);
    heart.style.animationDelay = `${Math.random() * 0.12}s`;

    container.appendChild(heart);
    heart.addEventListener('animationend', () => heart.remove(), { once: true });
  }
}

// ==================== ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ ====================
let currentScreenId = 'screen-1';

function goToScreen(nextId) {
  if (nextId === currentScreenId) return;

  const currentEl = document.getElementById(currentScreenId);
  const nextEl = document.getElementById(nextId);
  if (!currentEl || !nextEl) return;

  currentEl.classList.remove('is-active');
  currentEl.classList.add('is-leaving');

  setTimeout(() => {
    currentEl.classList.add('hidden');
    currentEl.classList.remove('is-leaving');

    nextEl.classList.remove('hidden');
    nextEl.classList.add('is-entering');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        nextEl.classList.remove('is-entering');
        nextEl.classList.add('is-active');
      });
    });

    currentScreenId = nextId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 320);
}

// ==================== ЭКРАН 1: КНОПКИ "ДА" И "НЕТ" ====================
function initScreen1() {
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  if (!btnYes || !btnNo) return;

  let escapeCount = 0;
  let isFloating = false;
  let lastMoveTime = 0;

  function moveNoButton(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Защита от двойного срабатывания pointerdown + click за один тап
    const now = Date.now();
    if (now - lastMoveTime < 120) return;
    lastMoveTime = now;

    const rect = btnNo.getBoundingClientRect();

    if (!isFloating) {
      isFloating = true;
      // Переносим в body, чтобы position: fixed считался строго от видимого окна
      btnNo.style.position = 'fixed';
      btnNo.style.left = `${rect.left}px`;
      btnNo.style.top = `${rect.top}px`;
      btnNo.style.width = `${rect.width}px`;
      btnNo.style.zIndex = '40';
      document.body.appendChild(btnNo);
    }

    const padding = 16;
    const maxX = Math.max(padding, window.innerWidth - rect.width - padding);
    const maxY = Math.max(padding, window.innerHeight - rect.height - padding);

    let nextX = padding + Math.random() * (maxX - padding);
    let nextY = padding + Math.random() * (maxY - padding);

    // Стараемся отпрыгнуть подальше от текущей позиции
    for (let attempt = 0; attempt < 6; attempt++) {
      const dist = Math.hypot(nextX - rect.left, nextY - rect.top);
      if (dist > 70) break;
      nextX = padding + Math.random() * (maxX - padding);
      nextY = padding + Math.random() * (maxY - padding);
    }

    requestAnimationFrame(() => {
      btnNo.style.left = `${Math.round(nextX)}px`;
      btnNo.style.top = `${Math.round(nextY)}px`;
    });

    escapeCount += 1;
    const yesScale = Math.min(1 + escapeCount * 0.12, 2.0);
    btnYes.style.transform = `scale(${yesScale.toFixed(2)})`;
  }

  btnNo.addEventListener('mouseenter', moveNoButton);
  btnNo.addEventListener('pointerdown', moveNoButton);
  btnNo.addEventListener('click', moveNoButton);

  btnYes.addEventListener('click', () => {
    launchHeartBurst(btnYes);
    if (isFloating && btnNo.parentElement === document.body) {
      btnNo.style.opacity = '0';
      btnNo.style.pointerEvents = 'none';
      setTimeout(() => btnNo.remove(), 300);
    }
    setTimeout(() => {
      goToScreen('screen-2');
    }, 520);
  });
}

// ==================== ЭКРАН 2: ПЕРЕХОД К АНКЕТЕ ====================
function initScreen2() {
  const btnToDate = document.getElementById('btn-to-date');
  if (!btnToDate) return;

  btnToDate.addEventListener('click', () => {
    goToScreen('screen-3');
  });
}

// ==================== ЭКРАН 3: ВЛОЖЕННЫЕ ОПЦИИ И ФОРМА ====================
function setCollapsible(id, isOpen) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle('is-open', isOpen);
}

function initFormInteractions() {
  const form = document.getElementById('apology-form');
  if (!form) return;

  // Куда сходим ("Другое")
  const placeRadios = form.querySelectorAll('input[name="place"]');
  placeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const isOther = form.querySelector('input[name="place"]:checked')?.value === 'Другое';
      setCollapsible('place-other-wrap', isOther);
    });
  });

  // Чекбоксы с data-toggle
  const toggleCheckboxes = form.querySelectorAll('input[type="checkbox"][data-toggle]');
  toggleCheckboxes.forEach((cb) => {
    cb.addEventListener('change', () => {
      setCollapsible(cb.dataset.toggle, cb.checked);
    });
  });

  // Напиток: Горячий / Холодный
  const drinkTempRadios = form.querySelectorAll('input[name="drink_temp"]');
  drinkTempRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const val = form.querySelector('input[name="drink_temp"]:checked')?.value;
      setCollapsible('drink-hot-wrap', val === 'Горячий');
      setCollapsible('drink-cold-wrap', val === 'Холодный');
    });
  });

  // Горячий напиток: Другое
  const hotTypeRadios = form.querySelectorAll('input[name="drink_hot_type"]');
  hotTypeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const val = form.querySelector('input[name="drink_hot_type"]:checked')?.value;
      setCollapsible('drink-hot-other-wrap', val === 'Другое');
    });
  });

  // Холодный напиток: Другое
  const coldTypeRadios = form.querySelectorAll('input[name="drink_cold_type"]');
  coldTypeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      const val = form.querySelector('input[name="drink_cold_type"]:checked')?.value;
      setCollapsible('drink-cold-other-wrap', val === 'Другое');
    });
  });
}

function collectReadableData(form) {
  const date = form.querySelector('#date-input')?.value || '';
  const time = form.querySelector('#time-input')?.value || '';

  const placeChoice = form.querySelector('input[name="place"]:checked')?.value || '';
  const placeCustom = form.querySelector('#place-other-input')?.value.trim() || '';
  const placeSummary =
    placeChoice === 'Другое'
      ? placeCustom
        ? `Другое: ${placeCustom}`
        : 'Другое'
      : placeChoice;

  const purchaseLines = [];

  // 1. Покушать
  let foodDetails = '';
  if (form.querySelector('input[name="buy_food"]')?.checked) {
    const foodVal = form.querySelector('#food-input')?.value.trim() || '';
    foodDetails = foodVal ? `Покушать: ${foodVal}` : 'Покушать';
    purchaseLines.push(foodDetails);
  }

  // 2. Сладкое
  let sweetsDetails = '';
  if (form.querySelector('input[name="buy_sweets"]')?.checked) {
    const selected = Array.from(form.querySelectorAll('input[name="sweets_item"]:checked')).map(
      (el) => {
        if (el.value === 'Другое') {
          const custom = form.querySelector('#sweets-other-input')?.value.trim() || '';
          return custom ? `Другое (${custom})` : 'Другое';
        }
        return el.value;
      }
    );
    sweetsDetails = selected.length > 0 ? `Сладкое: ${selected.join(', ')}` : 'Сладкое';
    purchaseLines.push(sweetsDetails);
  }

  // 3. Солёное
  let saltyDetails = '';
  if (form.querySelector('input[name="buy_salty"]')?.checked) {
    const selected = Array.from(form.querySelectorAll('input[name="salty_item"]:checked')).map(
      (el) => {
        if (el.value === 'Чипсы') {
          const flavor = form.querySelector('#chips-input')?.value.trim() || '';
          return flavor ? `Чипсы (${flavor})` : 'Чипсы';
        }
        if (el.value === 'Другое') {
          const custom = form.querySelector('#salty-other-input')?.value.trim() || '';
          return custom ? `Другое (${custom})` : 'Другое';
        }
        return el.value;
      }
    );
    saltyDetails = selected.length > 0 ? `Солёное: ${selected.join(', ')}` : 'Солёное';
    purchaseLines.push(saltyDetails);
  }

  // 4. Напиток
  let drinkDetails = '';
  if (form.querySelector('input[name="buy_drink"]')?.checked) {
    const temp = form.querySelector('input[name="drink_temp"]:checked')?.value || '';
    if (temp === 'Горячий') {
      const hotType = form.querySelector('input[name="drink_hot_type"]:checked')?.value || '';
      if (hotType === 'Другое') {
        const custom = form.querySelector('#drink-hot-other-input')?.value.trim() || '';
        drinkDetails = custom ? `Напиток: Горячий — ${custom}` : 'Напиток: Горячий (Другое)';
      } else if (hotType) {
        drinkDetails = `Напиток: Горячий — ${hotType}`;
      } else {
        drinkDetails = 'Напиток: Горячий';
      }
    } else if (temp === 'Холодный') {
      const coldType = form.querySelector('input[name="drink_cold_type"]:checked')?.value || '';
      if (coldType === 'Другое') {
        const custom = form.querySelector('#drink-cold-other-input')?.value.trim() || '';
        drinkDetails = custom ? `Напиток: Холодный — ${custom}` : 'Напиток: Холодный (Другое)';
      } else if (coldType) {
        drinkDetails = `Напиток: Холодный — ${coldType}`;
      } else {
        drinkDetails = 'Напиток: Холодный';
      }
    } else {
      drinkDetails = 'Напиток';
    }
    purchaseLines.push(drinkDetails);
  }

  // 5. Другое в покупках
  let otherPurchaseDetails = '';
  if (form.querySelector('input[name="buy_other"]')?.checked) {
    const custom = form.querySelector('#buy-other-input')?.value.trim() || '';
    otherPurchaseDetails = custom ? `Другое: ${custom}` : 'Другое';
    purchaseLines.push(otherPurchaseDetails);
  }

  const purchasesSummary = purchaseLines.length > 0 ? purchaseLines.join('; ') : 'Ничего особенного не нужно';
  const notes = form.querySelector('#notes-input')?.value.trim() || '';

  return {
    date,
    time,
    placeChoice,
    placeCustom,
    placeSummary,
    foodDetails,
    sweetsDetails,
    saltyDetails,
    drinkDetails,
    otherPurchaseDetails,
    purchaseLines,
    purchasesSummary,
    notes,
  };
}

function formatDateRu(dateStr) {
  if (!dateStr) return 'Не выбрана';
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  return `${d}.${m}.${y}`;
}

function renderReceipt(data) {
  const list = document.getElementById('receipt-list');
  if (!list) return;

  list.innerHTML = '';

  const rows = [
    { label: 'Дата', value: formatDateRu(data.date) },
    { label: 'Время', value: data.time || 'Не выбрано' },
    { label: 'Место', value: data.placeSummary || 'Не выбрано' },
    {
      label: 'Покупки',
      value: data.purchaseLines.length > 0 ? data.purchaseLines.join(' • ') : 'Ничего не выбрано',
    },
  ];

  if (data.notes) {
    rows.push({ label: 'Заметка', value: data.notes });
  }

  rows.forEach((row) => {
    const item = document.createElement('div');
    item.className = 'flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4 border-b border-powder-100 pb-2 last:border-b-0 last:pb-0';

    const dt = document.createElement('dt');
    dt.className = 'text-xs font-bold uppercase tracking-wider text-cocoa-light shrink-0';
    dt.textContent = row.label;

    const dd = document.createElement('dd');
    dd.className = 'text-sm font-semibold text-cocoa sm:text-right break-words';
    dd.textContent = row.value;

    item.appendChild(dt);
    item.appendChild(dd);
    list.appendChild(item);
  });
}

function initFormSubmit() {
  const form = document.getElementById('apology-form');
  const btnSubmit = document.getElementById('btn-submit');
  const spinner = document.getElementById('submit-spinner');
  const submitText = document.getElementById('submit-text');
  const errorEl = document.getElementById('form-error');

  if (!form || !btnSubmit) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl?.classList.add('hidden');

    const data = collectReadableData(form);

    const formData = new FormData();
    formData.append('form-name', 'apology-date');
    formData.append('date', data.date);
    formData.append('time', data.time);
    formData.append('place', data.placeChoice);
    formData.append('place_custom', data.placeCustom);
    formData.append('place_summary', data.placeSummary);
    formData.append('purchases_summary', data.purchasesSummary);
    formData.append('food_details', data.foodDetails);
    formData.append('sweets_details', data.sweetsDetails);
    formData.append('salty_details', data.saltyDetails);
    formData.append('drink_details', data.drinkDetails);
    formData.append('other_purchase_details', data.otherPurchaseDetails);
    formData.append('notes', data.notes);

    btnSubmit.disabled = true;
    spinner?.classList.remove('hidden');
    if (submitText) submitText.textContent = 'Отправляю...';

    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString(),
      });

      const isLocalhost =
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

      if (!response.ok && !isLocalhost) {
        throw new Error(`HTTP ${response.status}`);
      }

      renderReceipt(data);
      launchHeartBurst(btnSubmit);
      goToScreen('screen-4');
    } catch (err) {
      if (errorEl) {
        errorEl.textContent = 'Не получилось отправить форму. Попробуй ещё раз, пожалуйста 💔';
        errorEl.classList.remove('hidden');
      }
      btnSubmit.disabled = false;
      spinner?.classList.add('hidden');
      if (submitText) submitText.textContent = 'Отправить моё решение';
    }
  });
}

// ==================== ИНИЦИАЛИЗАЦИЯ ====================
document.addEventListener('DOMContentLoaded', () => {
  initBackgroundHearts();
  initScreen1();
  initScreen2();
  initFormInteractions();
  initFormSubmit();
});
