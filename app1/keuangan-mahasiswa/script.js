const STORAGE_KEYS = {
  TRANSACTIONS: "sakukita_transactions_v1",
  BUDGET: "sakukita_monthly_budget_v1",
  PREMIUM: "sakukita_is_premium_v1"
};

let benchmarkData = {
  sumber_data: "Referensi Empiris Mahasiswa",
  kategori_benchmark: []
};

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || [];
let monthlyBudget = Number(localStorage.getItem(STORAGE_KEYS.BUDGET)) || 1500000;
let isPremium = JSON.parse(localStorage.getItem(STORAGE_KEYS.PREMIUM)) || false;

const el = {
  monthlyBudgetInput: document.getElementById("monthlyBudgetInput"),
  saveBudgetBtn: document.getElementById("saveBudgetBtn"),
  totalIncome: document.getElementById("totalIncome"),
  totalExpense: document.getElementById("totalExpense"),
  remainingBudget: document.getElementById("remainingBudget"),
  burnRateValue: document.getElementById("burnRateValue"),
  budgetPercentText: document.getElementById("budgetPercentText"),
  budgetProgressFill: document.getElementById("budgetProgressFill"),
  transactionForm: document.getElementById("transactionForm"),
  txType: document.getElementById("txType"),
  txCategory: document.getElementById("txCategory"),
  txAmount: document.getElementById("txAmount"),
  txDate: document.getElementById("txDate"),
  txNote: document.getElementById("txNote"),
  categoryChart: document.getElementById("categoryChart"),
  datasetInfo: document.getElementById("datasetInfo"),
  runwayText: document.getElementById("runwayText"),
  anomalySummaryText: document.getElementById("anomalySummaryText"),
  transactionTableBody: document.getElementById("transactionTableBody"),
  planBadge: document.getElementById("planBadge"),
  togglePlanBtn: document.getElementById("togglePlanBtn"),
  unlockFromBoxBtn: document.getElementById("unlockFromBoxBtn"),
  premiumLockBox: document.getElementById("premiumLockBox"),
  premiumAnalyticsBox: document.getElementById("premiumAnalyticsBox"),
  smartSuggestionList: document.getElementById("smartSuggestionList"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  resetDemoBtn: document.getElementById("resetDemoBtn")
};

function formatRupiah(num) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(num || 0);
}

function getCategoryBenchmark(categoryName) {
  return (
    benchmarkData.kategori_benchmark.find((item) => item.kategori === categoryName) || {
      kategori: categoryName,
      proporsi_persen: 15,
      ambang_anomali_transaksi: 150000,
      saran_batas_persen: 15
    }
  );
}

function isTransactionAnomaly(tx) {
  if (tx.type !== "expense") return false;
  const bench = getCategoryBenchmark(tx.category);
  return Number(tx.amount) > Number(bench.ambang_anomali_transaksi);
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  localStorage.setItem(STORAGE_KEYS.BUDGET, String(monthlyBudget));
  localStorage.setItem(STORAGE_KEYS.PREMIUM, JSON.stringify(isPremium));
}

function renderPlanUI() {
  if (isPremium) {
    el.planBadge.textContent = "Paket: Premium (Aktif)";
    el.planBadge.className = "badge badge-premium";
    el.togglePlanBtn.textContent = "Kembali ke Gratis";
    el.premiumLockBox.classList.add("hidden");
    el.premiumAnalyticsBox.classList.remove("hidden");
  } else {
    el.planBadge.textContent = "Paket: Gratis (MVP)";
    el.planBadge.className = "badge badge-free";
    el.togglePlanBtn.textContent = "Coba Fitur Premium (Freemium)";
    el.premiumLockBox.classList.remove("hidden");
    el.premiumAnalyticsBox.classList.add("hidden");
  }
}

function renderDashboard() {
  el.monthlyBudgetInput.value = monthlyBudget;

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const remaining = monthlyBudget - expense;
  const usagePct = monthlyBudget > 0 ? Math.min(100, (expense / monthlyBudget) * 100) : 0;

  const now = new Date();
  const elapsedDays = Math.max(1, now.getDate());
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(0, daysInMonth - elapsedDays);
  const burnRate = expense / elapsedDays;

  el.totalIncome.textContent = formatRupiah(income);
  el.totalExpense.textContent = formatRupiah(expense);
  el.remainingBudget.textContent = formatRupiah(remaining);
  el.remainingBudget.style.color = remaining < 0 ? "var(--expense)" : "var(--text)";
  el.burnRateValue.textContent = formatRupiah(Math.round(burnRate)) + "/hr";

  el.budgetPercentText.textContent = `${usagePct.toFixed(1)}% dari ${formatRupiah(monthlyBudget)}`;
  el.budgetProgressFill.style.width = `${usagePct}%`;
  el.budgetProgressFill.style.background =
    usagePct > 90 ? "var(--expense)" : usagePct > 70 ? "var(--warning)" : "var(--primary)";

  if (burnRate > 0 && remaining > 0) {
    const estDaysLeft = Math.floor(remaining / burnRate);
    el.runwayText.innerHTML = `<strong>Estimasi Ketahanan Anggaran:</strong> Dengan rata-rata pengeluaran ${formatRupiah(
      Math.round(burnRate)
    )}/hari, sisa dana diperkirakan bertahan sekitar <strong>${estDaysLeft} hari</strong> (sisa bulan ini: ${remainingDays} hari).`;
  } else if (remaining <= 0) {
    el.runwayText.innerHTML = `<strong>Peringatan Anggaran:</strong> Batas anggaran bulanan telah terlampaui sebesar <strong>${formatRupiah(
      Math.abs(remaining)
    )}</strong>.`;
  } else {
    el.runwayText.innerHTML = `<strong>Estimasi Ketahanan Anggaran:</strong> Belum ada pengeluaran tercatat. Sisa anggaran penuh ${formatRupiah(
      remaining
    )}.`;
  }

  const anomalyCount = transactions.filter(isTransactionAnomaly).length;
  el.anomalySummaryText.innerHTML = `<strong>Deteksi Anomali Empiris:</strong> Terdeteksi <strong>${anomalyCount}</strong> transaksi pengeluaran di atas ambang batas kategori acuan.`;

  renderCategoryChart(expense);
  renderTable();
  renderPremiumSuggestions();
}

function renderCategoryChart(totalExpense) {
  const map = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      map[t.category] = (map[t.category] || 0) + Number(t.amount);
    });

  const categories = Object.keys(map);
  if (categories.length === 0) {
    el.categoryChart.innerHTML = `<p class="muted">Belum ada data pengeluaran untuk ditampilkan pada grafik.</p>`;
    return;
  }

  el.categoryChart.innerHTML = categories
    .sort((a, b) => map[b] - map[a])
    .map((cat) => {
      const val = map[cat];
      const pct = totalExpense > 0 ? ((val / totalExpense) * 100).toFixed(1) : 0;
      return `
        <div>
          <div class="chart-row-meta">
            <span><strong>${cat}</strong></span>
            <span>${formatRupiah(val)} (${pct}%)</span>
          </div>
          <div class="chart-track">
            <div class="chart-fill" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderTable() {
  if (transactions.length === 0) {
    el.transactionTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; color: var(--muted);">
          Belum ada transaksi tersimpan. Silakan input pemasukan atau pengeluaran pertama Anda.
        </td>
      </tr>
    `;
    return;
  }

  el.transactionTableBody.innerHTML = transactions
    .slice()
    .reverse()
    .map((tx) => {
      const anomaly = isTransactionAnomaly(tx);
      const statusHtml =
        tx.type === "expense"
          ? anomaly
            ? `<span class="status-anomaly">Anomali</span>`
            : `<span class="status-normal">Wajar</span>`
          : `<span class="muted">-</span>`;

      return `
        <tr>
          <td>${tx.date}</td>
          <td>${tx.type === "income" ? "Pemasukan" : "Pengeluaran"}</td>
          <td>${tx.category}</td>
          <td>${tx.note}</td>
          <td>${formatRupiah(tx.amount)}</td>
          <td>${statusHtml}</td>
          <td>
            <button class="btn btn-del" onclick="deleteTransaction('${tx.id}')">Hapus</button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderPremiumSuggestions() {
  if (!isPremium || !benchmarkData.kategori_benchmark.length) return;

  el.smartSuggestionList.innerHTML = benchmarkData.kategori_benchmark
    .map((item) => {
      const recommendedAmount = Math.round((monthlyBudget * Number(item.saran_batas_persen)) / 100);
      return `<li><strong>${item.kategori}</strong>: saran batas ${item.saran_batas_persen}% (${formatRupiah(
        recommendedAmount
      )}) — acuan empiris ${item.proporsi_persen}%.</li>`;
    })
    .join("");
}

window.deleteTransaction = function (id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveState();
  renderDashboard();
};

el.transactionForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const newTx = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: el.txType.value,
    category: el.txCategory.value,
    amount: Number(el.txAmount.value),
    date: el.txDate.value,
    note: el.txNote.value.trim()
  };

  transactions.push(newTx);
  saveState();
  renderDashboard();

  el.txAmount.value = "";
  el.txNote.value = "";
});

el.saveBudgetBtn.addEventListener("click", () => {
  const val = Number(el.monthlyBudgetInput.value);
  if (val >= 50000) {
    monthlyBudget = val;
    saveState();
    renderDashboard();
  }
});

function togglePremiumMode() {
  isPremium = !isPremium;
  saveState();
  renderPlanUI();
  renderDashboard();
}

el.togglePlanBtn.addEventListener("click", togglePremiumMode);
el.unlockFromBoxBtn.addEventListener("click", togglePremiumMode);

el.exportCsvBtn.addEventListener("click", () => {
  if (!isPremium) return;
  const headers = ["id", "tanggal", "jenis", "kategori", "catatan", "nominal", "anomali"];
  const rows = transactions.map((t) => [
    t.id,
    t.date,
    t.type,
    `"${t.category}"`,
    `"${t.note.replace(/"/g, '""')}"`,
    t.amount,
    isTransactionAnomaly(t) ? "ya" : "tidak"
  ]);
  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "laporan_keuangan_mahasiswa_sakukita.csv";
  a.click();
  URL.revokeObjectURL(url);
});

el.resetDemoBtn.addEventListener("click", () => {
  transactions = [];
  saveState();
  renderDashboard();
});

async function init() {
  el.txDate.value = new Date().toISOString().split("T")[0];
  renderPlanUI();

  try {
    const res = await fetch("data_mahasiswa_empiris.json");
    if (res.ok) {
      benchmarkData = await res.json();
      el.datasetInfo.textContent = `Acuan: ${benchmarkData.sumber_data}`;
    } else {
      el.datasetInfo.textContent = "Acuan: Parameter default mahasiswa";
    }
  } catch {
    el.datasetInfo.textContent = "Acuan: Parameter default mahasiswa (mode lokal)";
  }

  renderDashboard();
}

init();
