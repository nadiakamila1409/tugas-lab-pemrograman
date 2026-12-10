/* =====================================================
   SakuKampus — Pencatat Keuangan Pribadi Mahasiswa
   Client-Side Only (LocalStorage, Tanpa Database)
   ===================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'sakukampus_state_v1';

  const MONTH_NAMES = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const DEFAULT_CATEGORIES = {
    expense: [
      { id: 'makan', name: 'Makan & Minum', color: '#F97316', short: 'MK' },
      { id: 'kost', name: 'Kost & Utilitas', color: '#0EA5E9', short: 'KS' },
      { id: 'transport', name: 'Transportasi', color: '#14B8A6', short: 'TR' },
      { id: 'kuliah', name: 'Kuliah & Buku', color: '#6366F1', short: 'KL' },
      { id: 'nongkrong', name: 'Hiburan & Nongkrong', color: '#EC4899', short: 'HB' },
      { id: 'lainnya_keluar', name: 'Kebutuhan Lainnya', color: '#64748B', short: 'LN' }
    ],
    income: [
      { id: 'uang_saku', name: 'Uang Saku / Orang Tua', color: '#059669', short: 'US' },
      { id: 'beasiswa', name: 'Beasiswa', color: '#0D9488', short: 'BS' },
      { id: 'freelance', name: 'Freelance / Part-time', color: '#2563EB', short: 'FL' },
      { id: 'lainnya_masuk', name: 'Pemasukan Lainnya', color: '#64748B', short: 'LM' }
    ]
  };

  const DEFAULT_CATEGORY_BUDGETS = {
    makan: 550000,
    kost: 750000,
    transport: 200000,
    kuliah: 150000,
    nongkrong: 150000,
    lainnya_keluar: 150000
  };

  // ---------- Utility Helpers ----------
  function formatRupiah(amount) {
    const abs = Math.abs(Math.round(amount || 0));
    const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (amount < 0 ? '-Rp ' : 'Rp ') + formatted;
  }

  function formatCompactRupiah(amount) {
    const abs = Math.abs(amount || 0);
    if (abs >= 1000000) {
      return (abs / 1000000).toFixed(1).replace(/\.0$/, '').replace('.', ',') + 'jt';
    }
    if (abs >= 1000) {
      return Math.round(abs / 1000) + 'rb';
    }
    return abs.toString();
  }

  function parseRupiahInput(str) {
    const digits = String(str || '').replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  function formatInputThousands(num) {
    if (!num) return '';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getMonthKey(year, monthIndex) {
    return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  }

  function formatDateID(isoDate) {
    if (!isoDate) return '-';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    const day = parseInt(parts[2], 10);
    const month = MONTH_NAMES[parseInt(parts[1], 10) - 1] || '';
    return `${day} ${month.slice(0, 3)}`;
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function generateId(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createSeedState() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const mk = getMonthKey(y, m);
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const clampDay = (d) => `${mk}-${String(Math.min(d, daysInMonth)).padStart(2, '0')}`;

    return {
      isPro: false,
      defaultBudget: 1500000,
      monthlyBudgets: {
        [mk]: 1500000
      },
      customCategories: [],
      categoryBudgets: { ...DEFAULT_CATEGORY_BUDGETS },
      savingsGoals: [
        { id: 'goal_1', name: 'Dana Darurat Kos', target: 1000000, saved: 450000 },
        { id: 'goal_2', name: 'Upgrade SSD Laptop', target: 750000, saved: 300000 }
      ],
      transactions: [
        { id: 'seed_1', type: 'income', amount: 2000000, categoryId: 'uang_saku', note: 'Kiriman bulanan orang tua', date: clampDay(1) },
        { id: 'seed_2', type: 'expense', amount: 650000, categoryId: 'kost', note: 'Bayar kost & Wi-Fi bulanan', date: clampDay(2) },
        { id: 'seed_3', type: 'expense', amount: 135000, categoryId: 'makan', note: 'Makan warteg & stok telur', date: clampDay(3) },
        { id: 'seed_4', type: 'expense', amount: 42000, categoryId: 'kuliah', note: 'Fotokopi modul & jilid tugas', date: clampDay(5) },
        { id: 'seed_5', type: 'expense', amount: 65000, categoryId: 'transport', note: 'Isi bensin & ojek ke kampus', date: clampDay(6) },
        { id: 'seed_6', type: 'income', amount: 350000, categoryId: 'freelance', note: 'Jasa desain poster acara UKM', date: clampDay(7) },
        { id: 'seed_7', type: 'expense', amount: 48000, categoryId: 'nongkrong', note: 'Kopi & nugas kelompok di kafe', date: clampDay(8) },
        { id: 'seed_8', type: 'expense', amount: 95000, categoryId: 'makan', note: 'Nasi padang & isi ulang galon', date: clampDay(9) },
        { id: 'seed_9', type: 'expense', amount: 75000, categoryId: 'lainnya_keluar', note: 'Laundry kiloan & perlengkapan mandi', date: clampDay(10) }
      ]
    };
  }

  // ---------- Application State ----------
  const today = new Date();
  let state = loadState();
  let ui = {
    year: today.getFullYear(),
    month: today.getMonth(), // 0-indexed
    formType: 'expense',
    filterType: 'all',
    filterCategory: 'all',
    filterSearch: '',
    chartMode: 'category',
    billingCycle: 'monthly',
    selectedCustomColor: '#0F766E'
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      return {
        isPro: Boolean(parsed.isPro),
        defaultBudget: Number(parsed.defaultBudget) || 1500000,
        monthlyBudgets: parsed.monthlyBudgets || {},
        customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
        categoryBudgets: { ...DEFAULT_CATEGORY_BUDGETS, ...(parsed.categoryBudgets || {}) },
        savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : [],
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : []
      };
    } catch (err) {
      return createSeedState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast('Gagal menyimpan ke LocalStorage browser.');
    }
  }

  function getAllCategories(type) {
    const base = DEFAULT_CATEGORIES[type] || [];
    const custom = state.customCategories.filter((c) => c.type === type);
    return [...base, ...custom];
  }

  function findCategory(categoryId) {
    const all = [
      ...DEFAULT_CATEGORIES.expense,
      ...DEFAULT_CATEGORIES.income,
      ...state.customCategories
    ];
    return all.find((c) => c.id === categoryId) || {
      id: categoryId,
      name: 'Lainnya',
      color: '#64748B',
      short: 'LN'
    };
  }

  function getCurrentMonthKey() {
    return getMonthKey(ui.year, ui.month);
  }

  function getCurrentMonthBudget() {
    const key = getCurrentMonthKey();
    return state.monthlyBudgets[key] ?? state.defaultBudget;
  }

  function getMonthTransactions() {
    const key = getCurrentMonthKey();
    return state.transactions
      .filter((tx) => typeof tx.date === 'string' && tx.date.startsWith(key))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)));
  }

  // ---------- DOM Elements ----------
  const el = {
    monthLabel: document.getElementById('current-month-label'),
    prevMonthBtn: document.getElementById('prev-month-btn'),
    nextMonthBtn: document.getElementById('next-month-btn'),
    headerUpgradeBtn: document.getElementById('header-upgrade-btn'),
    headerPlanText: document.getElementById('header-plan-text'),

    totalBalance: document.getElementById('total-balance'),
    balanceMeta: document.getElementById('balance-meta'),
    totalIncome: document.getElementById('total-income'),
    incomeCount: document.getElementById('income-count'),
    totalExpense: document.getElementById('total-expense'),
    expenseCount: document.getElementById('expense-count'),

    budgetStatusPill: document.getElementById('budget-status-pill'),
    budgetProgressTrack: document.getElementById('budget-progress-track'),
    budgetProgressFill: document.getElementById('budget-progress-fill'),
    budgetPercentText: document.getElementById('budget-percent-text'),
    budgetUsedText: document.getElementById('budget-used-text'),
    budgetLimitText: document.getElementById('budget-limit-text'),
    budgetRemainingText: document.getElementById('budget-remaining-text'),
    budgetDailyText: document.getElementById('budget-daily-text'),
    editBudgetBtn: document.getElementById('edit-budget-btn'),

    txForm: document.getElementById('transaction-form'),
    typeExpenseBtn: document.getElementById('type-expense-btn'),
    typeIncomeBtn: document.getElementById('type-income-btn'),
    txAmount: document.getElementById('tx-amount'),
    txCategory: document.getElementById('tx-category'),
    txDate: document.getElementById('tx-date'),
    txNote: document.getElementById('tx-note'),
    addCustomCatBtn: document.getElementById('add-custom-cat-btn'),

    historySubtitle: document.getElementById('history-subtitle'),
    exportCsvBtn: document.getElementById('export-csv-btn'),
    exportProTag: document.getElementById('export-pro-tag'),
    filterCategory: document.getElementById('filter-category'),
    filterSearch: document.getElementById('filter-search'),
    txList: document.getElementById('tx-list'),

    chartViewCategory: document.getElementById('chart-view-category'),
    chartViewCashflow: document.getElementById('chart-view-cashflow'),
    donutContainer: document.getElementById('donut-chart-container'),
    donutLegend: document.getElementById('donut-legend'),
    cashflowContainer: document.getElementById('cashflow-chart-container'),
    weeklyContainer: document.getElementById('weekly-chart-container'),

    proWidgetsContainer: document.getElementById('pro-widgets-container'),
    proLockOverlay: document.getElementById('pro-lock-overlay'),
    proSectionBadge: document.getElementById('pro-section-badge'),
    toggleProQuickBtn: document.getElementById('toggle-pro-quick-btn'),
    unlockProCardBtn: document.getElementById('unlock-pro-card-btn'),
    goalsList: document.getElementById('goals-list'),
    addGoalBtn: document.getElementById('add-goal-btn'),
    catBudgetList: document.getElementById('cat-budget-list'),

    billingMonthlyBtn: document.getElementById('billing-monthly-btn'),
    billingYearlyBtn: document.getElementById('billing-yearly-btn'),
    proPriceDisplay: document.getElementById('pro-price-display'),
    proPeriodDisplay: document.getElementById('pro-period-display'),
    proPriceNote: document.getElementById('pro-price-note'),
    badgeCurrentFree: document.getElementById('badge-current-free'),
    badgeCurrentPro: document.getElementById('badge-current-pro'),
    selectFreePlanBtn: document.getElementById('select-free-plan-btn'),
    selectProPlanBtn: document.getElementById('select-pro-plan-btn'),

    loadDemoBtn: document.getElementById('load-demo-btn'),
    resetDataBtn: document.getElementById('reset-data-btn'),

    // Modals
    budgetModal: document.getElementById('budget-modal'),
    budgetModalMonth: document.getElementById('budget-modal-month'),
    budgetForm: document.getElementById('budget-form'),
    budgetLimitInput: document.getElementById('budget-limit-input'),

    proModal: document.getElementById('pro-modal'),
    proContextBanner: document.getElementById('pro-context-banner'),
    modalToggleProBtn: document.getElementById('modal-toggle-pro-btn'),

    categoryModal: document.getElementById('category-modal'),
    customCategoryForm: document.getElementById('custom-category-form'),
    customCatType: document.getElementById('custom-cat-type'),
    customCatName: document.getElementById('custom-cat-name'),

    goalModal: document.getElementById('goal-modal'),
    goalForm: document.getElementById('goal-form'),
    goalNameInput: document.getElementById('goal-name-input'),
    goalTargetInput: document.getElementById('goal-target-input'),
    goalSavedInput: document.getElementById('goal-saved-input'),

    toastContainer: document.getElementById('toast-container')
  };

  // ---------- Toast ----------
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(6px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  // ---------- Modal Control ----------
  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
  }

  function openProModal(contextMessage) {
    if (contextMessage) {
      el.proContextBanner.textContent = contextMessage;
      el.proContextBanner.classList.remove('hidden');
    } else {
      el.proContextBanner.classList.add('hidden');
    }

    if (state.isPro) {
      el.modalToggleProBtn.textContent = 'Kembali ke Paket Gratis';
      el.modalToggleProBtn.classList.remove('btn-gold');
      el.modalToggleProBtn.classList.add('btn-outline');
    } else {
      el.modalToggleProBtn.textContent = 'Aktifkan Simulasi Pro';
      el.modalToggleProBtn.classList.add('btn-gold');
      el.modalToggleProBtn.classList.remove('btn-outline');
    }

    openModal(el.proModal);
  }

  // ---------- Render Functions ----------
  function renderAll() {
    const monthTxs = getMonthTransactions();
    renderHeader();
    renderSummary(monthTxs);
    renderBudget(monthTxs);
    renderCategorySelects();
    renderTransactionList(monthTxs);
    renderCharts(monthTxs);
    renderProWidgets(monthTxs);
    renderPricingSection();
  }

  function renderHeader() {
    el.monthLabel.textContent = `${MONTH_NAMES[ui.month]} ${ui.year}`;
    if (state.isPro) {
      el.headerUpgradeBtn.classList.add('is-pro');
      el.headerPlanText.textContent = 'Pro Aktif';
    } else {
      el.headerUpgradeBtn.classList.remove('is-pro');
      el.headerPlanText.textContent = 'Upgrade Pro';
    }
  }

  function renderSummary(monthTxs) {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    monthTxs.forEach((tx) => {
      if (tx.type === 'income') {
        income += tx.amount;
        incomeCount += 1;
      } else {
        expense += tx.amount;
        expenseCount += 1;
      }
    });

    const balance = income - expense;
    el.totalBalance.textContent = formatRupiah(balance);
    el.totalBalance.classList.toggle('text-expense', balance < 0);

    if (income > 0) {
      const savePct = Math.round(((income - expense) / income) * 100);
      el.balanceMeta.textContent = savePct >= 0
        ? `Tersisa ${savePct}% dari pemasukan bulan ini`
        : `Pengeluaran melebihi pemasukan ${Math.abs(savePct)}%`;
    } else {
      el.balanceMeta.textContent = 'Catat pemasukan bulan ini untuk melihat rasio';
    }

    el.totalIncome.textContent = formatRupiah(income);
    el.incomeCount.textContent = `${incomeCount} transaksi pemasukan`;

    el.totalExpense.textContent = formatRupiah(expense);
    el.expenseCount.textContent = `${expenseCount} transaksi pengeluaran`;
  }

  function renderBudget(monthTxs) {
    const limit = getCurrentMonthBudget();
    const spent = monthTxs
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const remaining = limit - spent;
    const rawPct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
    const clampedPct = Math.min(rawPct, 100);

    el.budgetProgressFill.style.width = `${clampedPct}%`;
    el.budgetProgressTrack.setAttribute('aria-valuenow', String(clampedPct));
    el.budgetPercentText.textContent = `${rawPct}%`;

    el.budgetProgressFill.classList.remove('is-warn', 'is-over');
    el.budgetStatusPill.classList.remove('status-safe', 'status-warn', 'status-over');

    if (rawPct >= 100) {
      el.budgetProgressFill.classList.add('is-over');
      el.budgetStatusPill.classList.add('status-over');
      el.budgetStatusPill.textContent = 'Melebihi Batas';
    } else if (rawPct >= 75) {
      el.budgetProgressFill.classList.add('is-warn');
      el.budgetStatusPill.classList.add('status-warn');
      el.budgetStatusPill.textContent = 'Mendekati Batas';
    } else {
      el.budgetStatusPill.classList.add('status-safe');
      el.budgetStatusPill.textContent = 'Aman Terkendali';
    }

    el.budgetUsedText.textContent = formatRupiah(spent);
    el.budgetLimitText.textContent = formatRupiah(limit);
    el.budgetRemainingText.textContent = remaining >= 0
      ? formatRupiah(remaining)
      : `Lewat ${formatRupiah(Math.abs(remaining))}`;
    el.budgetRemainingText.classList.toggle('text-expense', remaining < 0);

    // Calculate daily safe allowance based on remaining days in month
    const daysInMonth = new Date(ui.year, ui.month + 1, 0).getDate();
    const now = new Date();
    let remainingDays = daysInMonth;
    if (ui.year === now.getFullYear() && ui.month === now.getMonth()) {
      remainingDays = Math.max(1, daysInMonth - now.getDate() + 1);
    }

    const dailySafe = remaining > 0 ? Math.floor(remaining / remainingDays) : 0;
    el.budgetDailyText.textContent = remaining > 0
      ? `${formatRupiah(dailySafe)} / hari`
      : 'Rp 0 / hari';
  }

  function renderCategorySelects() {
    // 1. Form category select based on ui.formType
    const formCats = getAllCategories(ui.formType);
    const currentFormVal = el.txCategory.value;
    el.txCategory.innerHTML = formCats
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
      .join('');
    if (formCats.some((c) => c.id === currentFormVal)) {
      el.txCategory.value = currentFormVal;
    }

    // 2. Filter category select (all categories)
    const currentFilterVal = ui.filterCategory;
    const expCats = getAllCategories('expense');
    const incCats = getAllCategories('income');

    el.filterCategory.innerHTML = `
      <option value="all">Semua Kategori</option>
      <optgroup label="Pengeluaran">
        ${expCats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('')}
      </optgroup>
      <optgroup label="Pemasukan">
        ${incCats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('')}
      </optgroup>
    `;
    el.filterCategory.value = currentFilterVal;

    // Update "+ Kustom" button badge based on Pro state
    el.addCustomCatBtn.innerHTML = state.isPro
      ? '+ Kategori Baru'
      : '+ Kustom <span class="pro-tag">PRO</span>';
  }

  function renderTransactionList(monthTxs) {
    const query = ui.filterSearch.trim().toLowerCase();
    const filtered = monthTxs.filter((tx) => {
      if (ui.filterType !== 'all' && tx.type !== ui.filterType) return false;
      if (ui.filterCategory !== 'all' && tx.categoryId !== ui.filterCategory) return false;
      if (query) {
        const cat = findCategory(tx.categoryId);
        const hay = `${tx.note} ${cat.name}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    el.historySubtitle.textContent = `Menampilkan ${filtered.length} dari ${monthTxs.length} transaksi bulan ini`;
    el.exportProTag.classList.toggle('hidden', state.isPro);

    if (filtered.length === 0) {
      el.txList.innerHTML = `
        <li class="empty-state">
          <p class="empty-state-title">Belum ada transaksi yang cocok</p>
          <p>Catat pemasukan atau pengeluaran pertamamu di form atas, atau ubah filter pencarian.</p>
        </li>
      `;
      return;
    }

    el.txList.innerHTML = filtered.map((tx) => {
      const cat = findCategory(tx.categoryId);
      const isIncome = tx.type === 'income';
      const sign = isIncome ? '+' : '-';
      const amountClass = isIncome ? 'text-income' : 'text-expense';

      return `
        <li class="tx-item">
          <div class="tx-left">
            <div class="tx-dot-badge" style="background: ${escapeHtml(cat.color)}18; color: ${escapeHtml(cat.color)};">
              ${escapeHtml(cat.short || cat.name.slice(0, 2).toUpperCase())}
            </div>
            <div class="tx-info">
              <p class="tx-note" title="${escapeHtml(tx.note)}">${escapeHtml(tx.note)}</p>
              <div class="tx-meta">
                <span class="tx-cat-pill">
                  <span class="tx-cat-dot" style="background:${escapeHtml(cat.color)}"></span>
                  ${escapeHtml(cat.name)}
                </span>
                <span>·</span>
                <span>${formatDateID(tx.date)}</span>
              </div>
            </div>
          </div>
          <div class="tx-right">
            <span class="tx-amount ${amountClass}">${sign}${formatRupiah(tx.amount)}</span>
            <button type="button" class="tx-delete-btn" data-delete-id="${escapeHtml(tx.id)}" title="Hapus transaksi" aria-label="Hapus transaksi ${escapeHtml(tx.note)}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
          </div>
        </li>
      `;
    }).join('');
  }

  // ---------- Simple Charts (SVG Donut + Bars) ----------
  function renderCharts(monthTxs) {
    renderDonutChart(monthTxs);
    renderCashflowChart(monthTxs);
  }

  function renderDonutChart(monthTxs) {
    const expenses = monthTxs.filter((tx) => tx.type === 'expense');
    const totalExpense = expenses.reduce((sum, tx) => sum + tx.amount, 0);

    if (totalExpense === 0) {
      el.donutContainer.innerHTML = `
        <svg class="donut-svg" viewBox="0 0 180 180" aria-label="Grafik pengeluaran kosong">
          <circle cx="90" cy="90" r="66" fill="none" stroke="#E5E8EE" stroke-width="20" />
        </svg>
        <div class="donut-center">
          <span class="donut-center-label">Pengeluaran</span>
          <span class="donut-center-val">Rp 0</span>
        </div>
      `;
      el.donutLegend.innerHTML = `<li class="empty-state" style="padding:8px 0;">Belum ada pengeluaran bulan ini.</li>`;
      return;
    }

    const totalsMap = {};
    expenses.forEach((tx) => {
      totalsMap[tx.categoryId] = (totalsMap[tx.categoryId] || 0) + tx.amount;
    });

    const items = Object.entries(totalsMap)
      .map(([catId, amount]) => {
        const cat = findCategory(catId);
        return {
          id: catId,
          name: cat.name,
          color: cat.color,
          amount,
          pct: (amount / totalExpense) * 100
        };
      })
      .sort((a, b) => b.amount - a.amount);

    const radius = 66;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;

    const segmentsSvg = items.map((item) => {
      const length = (item.amount / totalExpense) * circumference;
      const gap = items.length > 1 ? 2.5 : 0;
      const dashLength = Math.max(0, length - gap);
      const circle = `
        <circle
          class="donut-segment"
          cx="90"
          cy="90"
          r="${radius}"
          fill="none"
          stroke="${escapeHtml(item.color)}"
          stroke-width="21"
          stroke-dasharray="${dashLength.toFixed(2)} ${(circumference - dashLength).toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}"
          data-cat-id="${escapeHtml(item.id)}"
          data-cat-name="${escapeHtml(item.name)}"
          data-cat-val="${escapeHtml(formatRupiah(item.amount))}"
          data-cat-pct="${Math.round(item.pct)}%"
        />
      `;
      offset += length;
      return circle;
    }).join('');

    el.donutContainer.innerHTML = `
      <svg class="donut-svg" viewBox="0 0 180 180" role="img" aria-label="Proporsi pengeluaran per kategori">
        <circle cx="90" cy="90" r="${radius}" fill="none" stroke="#F1F4F8" stroke-width="21" />
        ${segmentsSvg}
      </svg>
      <div class="donut-center" id="donut-center-display">
        <span class="donut-center-label">Total Keluar</span>
        <span class="donut-center-val">${formatCompactRupiah(totalExpense)}</span>
        <span class="donut-center-pct">${items.length} kategori</span>
      </div>
    `;

    el.donutLegend.innerHTML = items.map((item) => `
      <li class="legend-item" data-legend-cat="${escapeHtml(item.id)}" data-cat-name="${escapeHtml(item.name)}" data-cat-val="${escapeHtml(formatRupiah(item.amount))}" data-cat-pct="${Math.round(item.pct)}%" title="Klik untuk filter kategori ini">
        <div class="legend-left">
          <span class="legend-swatch" style="background:${escapeHtml(item.color)}"></span>
          <span class="legend-name">${escapeHtml(item.name)}</span>
        </div>
        <div class="legend-right">
          <span class="legend-val">${formatRupiah(item.amount)}</span>
          <span class="legend-pct">${Math.round(item.pct)}%</span>
        </div>
      </li>
    `).join('');

    // Interactive hover update on donut center
    const centerDisplay = document.getElementById('donut-center-display');
    const resetCenter = () => {
      if (!centerDisplay) return;
      centerDisplay.innerHTML = `
        <span class="donut-center-label">Total Keluar</span>
        <span class="donut-center-val">${formatCompactRupiah(totalExpense)}</span>
        <span class="donut-center-pct">${items.length} kategori</span>
      `;
    };

    const showItemCenter = (name, val, pct) => {
      if (!centerDisplay) return;
      centerDisplay.innerHTML = `
        <span class="donut-center-label">${escapeHtml(name)}</span>
        <span class="donut-center-val">${escapeHtml(val)}</span>
        <span class="donut-center-pct">${escapeHtml(pct)}</span>
      `;
    };

    el.donutContainer.querySelectorAll('.donut-segment').forEach((seg) => {
      seg.addEventListener('mouseenter', () => {
        showItemCenter(seg.dataset.catName, seg.dataset.catVal, seg.dataset.catPct);
      });
      seg.addEventListener('mouseleave', resetCenter);
      seg.addEventListener('click', () => toggleCategoryFilter(seg.dataset.catId));
    });

    el.donutLegend.querySelectorAll('.legend-item').forEach((row) => {
      row.addEventListener('mouseenter', () => {
        showItemCenter(row.dataset.catName, row.dataset.catVal, row.dataset.catPct);
      });
      row.addEventListener('mouseleave', resetCenter);
      row.addEventListener('click', () => toggleCategoryFilter(row.dataset.legendCat));
    });
  }

  function toggleCategoryFilter(catId) {
    if (ui.filterCategory === catId) {
      ui.filterCategory = 'all';
      ui.filterType = 'all';
      syncFilterPills();
      showToast('Filter kategori direset.');
    } else {
      ui.filterCategory = catId;
      ui.filterType = 'expense';
      syncFilterPills();
      showToast(`Filter riwayat: ${findCategory(catId).name}`);
    }
    el.filterCategory.value = ui.filterCategory;
    renderTransactionList(getMonthTransactions());
  }

  function renderCashflowChart(monthTxs) {
    const income = monthTxs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTxs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const maxCash = Math.max(income, expense, 1);

    const incPct = Math.round((income / maxCash) * 100);
    const expPct = Math.round((expense / maxCash) * 100);

    el.cashflowContainer.innerHTML = `
      <div class="cashflow-row">
        <div class="cashflow-row-head">
          <span>Pemasukan</span>
          <span class="text-income">${formatRupiah(income)}</span>
        </div>
        <div class="cashflow-bar-track">
          <div class="cashflow-bar-fill bar-income" style="width:${incPct}%"></div>
        </div>
      </div>
      <div class="cashflow-row">
        <div class="cashflow-row-head">
          <span>Pengeluaran</span>
          <span class="text-expense">${formatRupiah(expense)}</span>
        </div>
        <div class="cashflow-bar-track">
          <div class="cashflow-bar-fill bar-expense" style="width:${expPct}%"></div>
        </div>
      </div>
    `;

    // Weekly spending breakdown (Mgg 1: 1-7, Mgg 2: 8-14, Mgg 3: 15-21, Mgg 4: 22-31)
    const weeks = [0, 0, 0, 0];
    monthTxs.forEach((tx) => {
      if (tx.type !== 'expense') return;
      const day = parseInt((tx.date || '').split('-')[2], 10) || 1;
      const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
      weeks[idx] += tx.amount;
    });

    const maxWeek = Math.max(...weeks, 1);
    el.weeklyContainer.innerHTML = weeks.map((val, idx) => {
      const hPct = val > 0 ? Math.max(8, Math.round((val / maxWeek) * 100)) : 2;
      return `
        <div class="week-col">
          <span class="week-val">${val > 0 ? formatCompactRupiah(val) : '0'}</span>
          <div class="week-bar-shell">
            <div class="week-bar-fill" style="height:${hPct}%; opacity:${val > 0 ? 1 : 0.25}"></div>
          </div>
          <span class="week-label">Mgg ${idx + 1}</span>
        </div>
      `;
    }).join('');
  }

  // ---------- Freemium Pro Widgets ----------
  function renderProWidgets(monthTxs) {
    el.proWidgetsContainer.classList.toggle('is-locked', !state.isPro);
    el.proLockOverlay.classList.toggle('hidden', state.isPro);
    el.proSectionBadge.textContent = state.isPro ? 'PRO AKTIF' : 'FREEMIUM';
    el.toggleProQuickBtn.textContent = state.isPro ? 'Kelola Paket' : 'Lihat Paket';

    // 1. Savings goals
    if (state.savingsGoals.length === 0) {
      el.goalsList.innerHTML = `<p class="muted-xs">Belum ada target tabungan. Klik "+ Tambah Target" untuk mulai menabung.</p>`;
    } else {
      el.goalsList.innerHTML = state.savingsGoals.map((g) => {
        const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
        return `
          <div class="goal-item">
            <div class="goal-top">
              <span class="goal-name">${escapeHtml(g.name)}</span>
              <div class="goal-actions">
                <button type="button" class="goal-add-btn" data-add-goal-id="${escapeHtml(g.id)}" title="Tambah tabungan Rp 50.000">+50rb</button>
                <button type="button" class="tx-delete-btn" style="width:22px;height:22px;" data-del-goal-id="${escapeHtml(g.id)}" title="Hapus target" aria-label="Hapus target ${escapeHtml(g.name)}">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>
            <div class="mini-track">
              <div class="mini-fill" style="width:${pct}%"></div>
            </div>
            <div class="goal-meta">
              <span>${formatRupiah(g.saved)} / ${formatRupiah(g.target)}</span>
              <strong>${pct}%</strong>
            </div>
          </div>
        `;
      }).join('');
    }

    // 2. Per-category mini budgets (top 3 spending categories)
    const expTotals = {};
    monthTxs.filter((t) => t.type === 'expense').forEach((t) => {
      expTotals[t.categoryId] = (expTotals[t.categoryId] || 0) + t.amount;
    });

    const catIds = Object.keys(expTotals).sort((a, b) => expTotals[b] - expTotals[a]).slice(0, 3);
    const displayIds = catIds.length > 0 ? catIds : ['makan', 'kost', 'transport'];

    el.catBudgetList.innerHTML = displayIds.map((catId) => {
      const cat = findCategory(catId);
      const used = expTotals[catId] || 0;
      const limit = state.categoryBudgets[catId] || 200000;
      const pct = Math.min(100, Math.round((used / limit) * 100));
      const barColor = used > limit ? '#E11D48' : pct >= 80 ? '#F59E0B' : cat.color;

      return `
        <div class="cat-budget-item">
          <div class="goal-top">
            <span class="goal-name">${escapeHtml(cat.name)}</span>
            <div class="goal-actions">
              <button type="button" class="goal-add-btn" data-cat-step="-50000" data-cat-id="${escapeHtml(catId)}" title="Kurangi batas Rp 50.000">−</button>
              <button type="button" class="goal-add-btn" data-cat-step="50000" data-cat-id="${escapeHtml(catId)}" title="Tambah batas Rp 50.000">+</button>
            </div>
          </div>
          <div class="mini-track">
            <div class="mini-fill" style="width:${pct}%; background:${escapeHtml(barColor)};"></div>
          </div>
          <div class="goal-meta">
            <span>Terpakai ${formatRupiah(used)}</span>
            <span>Batas ${formatRupiah(limit)} (${Math.round((used / limit) * 100)}%)</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderPricingSection() {
    const isYearly = ui.billingCycle === 'yearly';
    el.billingMonthlyBtn.classList.toggle('active', !isYearly);
    el.billingYearlyBtn.classList.toggle('active', isYearly);

    if (isYearly) {
      el.proPriceDisplay.textContent = 'Rp 12.400';
      el.proPeriodDisplay.textContent = '/ bulan';
      el.proPriceNote.textContent = 'Ditagih Rp 149.000 per tahun (hemat 35% khusus mahasiswa).';
    } else {
      el.proPriceDisplay.textContent = 'Rp 19.000';
      el.proPeriodDisplay.textContent = '/ bulan';
      el.proPriceNote.textContent = 'Tanpa komitmen, batalkan kapan saja.';
    }

    el.badgeCurrentFree.classList.toggle('hidden', state.isPro);
    el.badgeCurrentPro.classList.toggle('hidden', !state.isPro);

    if (state.isPro) {
      el.selectFreePlanBtn.textContent = 'Kembali ke Paket Gratis';
      el.selectFreePlanBtn.disabled = false;
      el.selectProPlanBtn.textContent = 'Simulasi Pro Sedang Aktif';
    } else {
      el.selectFreePlanBtn.textContent = 'Sedang Digunakan (Gratis)';
      el.selectFreePlanBtn.disabled = true;
      el.selectProPlanBtn.textContent = 'Coba Simulasi Pro (Demo)';
    }
  }

  // ---------- CSV Export (Pro Feature) ----------
  function exportCurrentMonthCsv() {
    const monthTxs = getMonthTransactions();
    if (monthTxs.length === 0) {
      showToast('Tidak ada transaksi pada bulan ini untuk diekspor.');
      return;
    }

    const header = ['Tanggal', 'Tipe', 'Kategori', 'Catatan', 'Nominal (Rp)'];
    const rows = monthTxs.map((tx) => {
      const cat = findCategory(tx.categoryId);
      const safeNote = `"${String(tx.note || '').replace(/"/g, '""')}"`;
      return [
        tx.date,
        tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
        `"${cat.name}"`,
        safeNote,
        tx.amount
      ].join(',');
    });

    const csvContent = '\uFEFF' + [header.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sakukampus-${getCurrentMonthKey()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Laporan ${MONTH_NAMES[ui.month]} ${ui.year} berhasil diunduh (.csv).`);
  }

  // ---------- Event Handlers ----------
  function syncFilterPills() {
    document.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === ui.filterType);
    });
  }

  function bindAmountFormatter(inputEl) {
    inputEl.addEventListener('input', () => {
      const val = parseRupiahInput(inputEl.value);
      inputEl.value = formatInputThousands(val);
    });
  }

  function setFormType(type) {
    ui.formType = type;
    el.typeExpenseBtn.classList.toggle('active', type === 'expense');
    el.typeExpenseBtn.setAttribute('aria-pressed', String(type === 'expense'));
    el.typeIncomeBtn.classList.toggle('active', type === 'income');
    el.typeIncomeBtn.setAttribute('aria-pressed', String(type === 'income'));
    el.txNote.placeholder = type === 'expense'
      ? 'Contoh: Makan siang warteg, print tugas...'
      : 'Contoh: Kiriman orang tua, honor asisten lab...';
    renderCategorySelects();
  }

  function setProMode(enable) {
    state.isPro = enable;
    saveState();
    renderAll();
    showToast(
      enable
        ? 'Mode Simulasi Pro aktif! Semua fitur premium terbuka.'
        : 'Kembali ke paket Gratis (MVP).'
    );
  }

  function bindEvents() {
    // Formatters
    bindAmountFormatter(el.txAmount);
    bindAmountFormatter(el.budgetLimitInput);
    bindAmountFormatter(el.goalTargetInput);
    bindAmountFormatter(el.goalSavedInput);

    // Month Navigation
    el.prevMonthBtn.addEventListener('click', () => {
      ui.month -= 1;
      if (ui.month < 0) {
        ui.month = 11;
        ui.year -= 1;
      }
      renderAll();
    });

    el.nextMonthBtn.addEventListener('click', () => {
      ui.month += 1;
      if (ui.month > 11) {
        ui.month = 0;
        ui.year += 1;
      }
      renderAll();
    });

    // Header Pro button
    el.headerUpgradeBtn.addEventListener('click', () => {
      openProModal('');
    });

    // Type Switch
    el.typeExpenseBtn.addEventListener('click', () => setFormType('expense'));
    el.typeIncomeBtn.addEventListener('click', () => setFormType('income'));

    // Quick Amount Chips
    document.querySelectorAll('.chip-btn[data-add]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const current = parseRupiahInput(el.txAmount.value);
        const add = parseInt(chip.dataset.add, 10) || 0;
        el.txAmount.value = formatInputThousands(current + add);
        el.txAmount.focus();
      });
    });

    // Transaction Submit
    el.txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = parseRupiahInput(el.txAmount.value);
      const categoryId = el.txCategory.value;
      const date = el.txDate.value || getTodayISO();
      const note = el.txNote.value.trim();

      if (amount <= 0) {
        showToast('Masukkan nominal yang valid lebih dari Rp 0.');
        el.txAmount.focus();
        return;
      }
      if (!note) {
        showToast('Isi catatan singkat agar transaksi mudah diingat.');
        el.txNote.focus();
        return;
      }

      const newTx = {
        id: generateId('tx'),
        type: ui.formType,
        amount,
        categoryId,
        note,
        date
      };

      state.transactions.push(newTx);
      saveState();

      // Switch view to the month of the recorded transaction if different
      const [yStr, mStr] = date.split('-');
      const txYear = parseInt(yStr, 10);
      const txMonth = parseInt(mStr, 10) - 1;
      if (!Number.isNaN(txYear) && !Number.isNaN(txMonth)) {
        ui.year = txYear;
        ui.month = txMonth;
      }

      el.txAmount.value = '';
      el.txNote.value = '';
      renderAll();
      showToast(
        ui.formType === 'income'
          ? `Pemasukan ${formatRupiah(amount)} tercatat.`
          : `Pengeluaran ${formatRupiah(amount)} tercatat.`
      );
    });

    // Delete Transaction (Event Delegation)
    el.txList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-delete-id]');
      if (!btn) return;
      const id = btn.dataset.deleteId;
      state.transactions = state.transactions.filter((tx) => tx.id !== id);
      saveState();
      renderAll();
      showToast('Transaksi dihapus.');
    });

    // Filter Controls
    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        ui.filterType = pill.dataset.filter;
        syncFilterPills();
        renderTransactionList(getMonthTransactions());
      });
    });

    el.filterCategory.addEventListener('change', () => {
      ui.filterCategory = el.filterCategory.value;
      renderTransactionList(getMonthTransactions());
    });

    el.filterSearch.addEventListener('input', () => {
      ui.filterSearch = el.filterSearch.value;
      renderTransactionList(getMonthTransactions());
    });

    // Chart Tabs
    document.querySelectorAll('.mini-tab[data-chart]').forEach((tab) => {
      tab.addEventListener('click', () => {
        ui.chartMode = tab.dataset.chart;
        document.querySelectorAll('.mini-tab[data-chart]').forEach((t) => {
          t.classList.toggle('active', t.dataset.chart === ui.chartMode);
        });
        el.chartViewCategory.classList.toggle('hidden', ui.chartMode !== 'category');
        el.chartViewCashflow.classList.toggle('hidden', ui.chartMode !== 'cashflow');
      });
    });

    // Edit Monthly Budget Modal
    el.editBudgetBtn.addEventListener('click', () => {
      el.budgetModalMonth.textContent = `${MONTH_NAMES[ui.month]} ${ui.year}`;
      el.budgetLimitInput.value = formatInputThousands(getCurrentMonthBudget());
      openModal(el.budgetModal);
      setTimeout(() => el.budgetLimitInput.focus(), 50);
    });

    document.querySelectorAll('.budget-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.dataset.budget, 10);
        el.budgetLimitInput.value = formatInputThousands(val);
      });
    });

    el.budgetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = parseRupiahInput(el.budgetLimitInput.value);
      if (val < 50000) {
        showToast('Batas anggaran minimal Rp 50.000.');
        return;
      }
      state.monthlyBudgets[getCurrentMonthKey()] = val;
      state.defaultBudget = val;
      saveState();
      closeModal(el.budgetModal);
      renderAll();
      showToast(`Batas anggaran bulanan diatur ke ${formatRupiah(val)}.`);
    });

    // Freemium Gated Actions
    el.exportCsvBtn.addEventListener('click', () => {
      if (!state.isPro) {
        openProModal('Fitur Export CSV / Excel tersedia di paket SakuKampus Pro.');
        return;
      }
      exportCurrentMonthCsv();
    });

    el.addCustomCatBtn.addEventListener('click', () => {
      if (!state.isPro) {
        openProModal('Penambahan Kategori Kustom tersedia di paket SakuKampus Pro.');
        return;
      }
      el.customCatType.value = ui.formType;
      el.customCatName.value = '';
      openModal(el.categoryModal);
      setTimeout(() => el.customCatName.focus(), 50);
    });

    el.unlockProCardBtn.addEventListener('click', () => {
      openProModal('Target Tabungan & Batas Anggaran per Kategori adalah fitur eksklusif SakuKampus Pro.');
    });

    el.toggleProQuickBtn.addEventListener('click', () => {
      if (state.isPro) {
        openProModal('');
      } else {
        document.getElementById('paket-freemium').scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Pro Modal Toggle Action
    el.modalToggleProBtn.addEventListener('click', () => {
      const next = !state.isPro;
      closeModal(el.proModal);
      setProMode(next);
    });

    // Pricing Section Controls
    el.billingMonthlyBtn.addEventListener('click', () => {
      ui.billingCycle = 'monthly';
      renderPricingSection();
    });

    el.billingYearlyBtn.addEventListener('click', () => {
      ui.billingCycle = 'yearly';
      renderPricingSection();
    });

    el.selectFreePlanBtn.addEventListener('click', () => {
      if (state.isPro) setProMode(false);
    });

    el.selectProPlanBtn.addEventListener('click', () => {
      if (!state.isPro) {
        setProMode(true);
      } else {
        openProModal('');
      }
    });

    // Custom Category Modal (Pro)
    document.querySelectorAll('#custom-cat-colors .color-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        ui.selectedCustomColor = sw.dataset.color;
        document.querySelectorAll('#custom-cat-colors .color-swatch').forEach((s) => {
          s.classList.toggle('active', s === sw);
        });
      });
    });

    el.customCategoryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = el.customCatName.value.trim();
      const type = el.customCatType.value;
      if (!name) return;

      const short = name
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      const newCat = {
        id: generateId('cat'),
        type,
        name,
        color: ui.selectedCustomColor,
        short: short || 'KT'
      };
      state.customCategories.push(newCat);
      saveState();
      closeModal(el.categoryModal);
      setFormType(type);
      el.txCategory.value = newCat.id;
      renderAll();
      showToast(`Kategori kustom "${name}" ditambahkan.`);
    });

    // Savings Goals (Pro)
    el.addGoalBtn.addEventListener('click', () => {
      if (!state.isPro) {
        openProModal('Target Tabungan Mahasiswa tersedia di paket SakuKampus Pro.');
        return;
      }
      el.goalNameInput.value = '';
      el.goalTargetInput.value = '';
      el.goalSavedInput.value = '';
      openModal(el.goalModal);
      setTimeout(() => el.goalNameInput.focus(), 50);
    });

    el.goalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = el.goalNameInput.value.trim();
      const target = parseRupiahInput(el.goalTargetInput.value);
      const saved = parseRupiahInput(el.goalSavedInput.value);

      if (!name || target <= 0) {
        showToast('Isi nama target dan nominal target lebih dari Rp 0.');
        return;
      }

      state.savingsGoals.push({
        id: generateId('goal'),
        name,
        target,
        saved: Math.min(saved, target)
      });
      saveState();
      closeModal(el.goalModal);
      renderProWidgets(getMonthTransactions());
      showToast(`Target "${name}" ditambahkan.`);
    });

    el.goalsList.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add-goal-id]');
      if (addBtn) {
        const goal = state.savingsGoals.find((g) => g.id === addBtn.dataset.addGoalId);
        if (goal) {
          goal.saved = Math.min(goal.target, goal.saved + 50000);
          saveState();
          renderProWidgets(getMonthTransactions());
          showToast(`+Rp 50.000 ditambahkan ke "${goal.name}".`);
        }
        return;
      }

      const delBtn = e.target.closest('[data-del-goal-id]');
      if (delBtn) {
        state.savingsGoals = state.savingsGoals.filter((g) => g.id !== delBtn.dataset.delGoalId);
        saveState();
        renderProWidgets(getMonthTransactions());
        showToast('Target tabungan dihapus.');
      }
    });

    el.catBudgetList.addEventListener('click', (e) => {
      const stepBtn = e.target.closest('[data-cat-step]');
      if (!stepBtn) return;
      const catId = stepBtn.dataset.catId;
      const delta = parseInt(stepBtn.dataset.catStep, 10) || 0;
      const current = state.categoryBudgets[catId] || 200000;
      const next = Math.max(50000, current + delta);
      state.categoryBudgets[catId] = next;
      saveState();
      renderProWidgets(getMonthTransactions());
      showToast(`Batas ${findCategory(catId).name}: ${formatRupiah(next)}`);
    });

    // Footer Utility Actions
    el.loadDemoBtn.addEventListener('click', () => {
      const keepPro = state.isPro;
      state = createSeedState();
      state.isPro = keepPro;
      ui.year = today.getFullYear();
      ui.month = today.getMonth();
      saveState();
      renderAll();
      showToast('Data contoh mahasiswa berhasil dimuat ulang.');
    });

    el.resetDataBtn.addEventListener('click', () => {
      if (!window.confirm('Kosongkan semua transaksi dan mulai dari Rp 0?')) return;
      state.transactions = [];
      saveState();
      renderAll();
      showToast('Semua data transaksi telah dikosongkan.');
    });

    // Generic Modal Close (button, backdrop, Escape key)
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.close);
        if (modal) closeModal(modal);
      });
    });

    [el.budgetModal, el.proModal, el.categoryModal, el.goalModal].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        [el.budgetModal, el.proModal, el.categoryModal, el.goalModal].forEach(closeModal);
      }
    });
  }

  // ---------- Init ----------
  el.txDate.value = getTodayISO();
  bindEvents();
  renderAll();
})();
