// Kredensial Admin (client-side untuk prototipe/Netlify static site)
const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "adminpeluangmahasiswa"
};

// Data awal (contoh peluang untuk mahasiswa)
const initialOpportunities = [
  {
    id: 1,
    title: "Digital Business & Data Analyst Intern",
    category: "Magang",
    organizer: "PT Telkom Indonesia (Persero) Tbk",
    deadline: getFutureDate(5),
    mode: "Hybrid",
    location: "Jakarta Selatan",
    benefit: "Uang Saku, Mentoring & Sertifikat BUMN",
    tags: ["BUMN", "Paid", "Semester 5+"],
    link: "https://internship.telkom.co.id",
    desc: "Terbuka untuk mahasiswa aktif semester 5-7 jurusan Bisnis Digital, Sistem Informasi, atau Statistika. Mampu mengolah data menggunakan Excel/Python."
  },
  {
    id: 2,
    title: "National Business Plan Competition 2026",
    category: "Lomba",
    organizer: "BEM FEB Universitas Indonesia",
    deadline: getFutureDate(12),
    mode: "Hybrid",
    location: "Online & Grand Final Depok",
    benefit: "Total Hadiah Rp 25.000.000 + Trophy",
    tags: ["Tim 3 Orang", "Nasional", "S1/D3"],
    link: "https://example.com/bpc-2026",
    desc: "Kompetisi perencanaan bisnis tingkat nasional bagi tim mahasiswa S1/D3 dengan tema Inovasi Ekonomi Digital Berkelanjutan."
  },
  {
    id: 3,
    title: "Beasiswa Unggulan Mahasiswa Berprestasi",
    category: "Beasiswa",
    organizer: "Kemendikbudristek",
    deadline: getFutureDate(20),
    mode: "Remote",
    location: "Seluruh Indonesia",
    benefit: "Biaya UKT Penuh + Biaya Hidup Bulanan",
    tags: ["Fully Funded", "IPK 3.25+", "Pemerintah"],
    link: "https://beasiswaunggulan.kemdikbud.go.id",
    desc: "Ditujukan bagi mahasiswa aktif maksimal semester 3 dengan IPK minimal 3.25 dan memiliki sertifikat prestasi tingkat nasional/internasional."
  },
  {
    id: 4,
    title: "UI/UX Design & Product Intern",
    category: "Magang",
    organizer: "GoTo Financial",
    deadline: getFutureDate(3),
    mode: "Remote",
    location: "WFH / Remote Indonesia",
    benefit: "Paid Internship + MacBook Pinjaman",
    tags: ["Figma", "Paid", "Tech Startup"],
    link: "https://www.gotocompany.com/careers",
    desc: "Membantu tim desain merancang wireframe dan prototipe interaktif di Figma serta melakukan usability testing kepada pengguna."
  },
  {
    id: 5,
    title: "Hackathon Smart Campus & AI Innovation",
    category: "Lomba",
    organizer: "Google Developer Groups Indonesia",
    deadline: getFutureDate(16),
    mode: "Remote",
    location: "Online",
    benefit: "Dana Inkubasi Proyek & Swag Eksklusif",
    tags: ["AI", "Gratis", "Developer"],
    link: "https://gdg.community.dev",
    desc: "Bangun solusi aplikasi web atau mobile berbasis kecerdasan buatan untuk menyelesaikan permasalahan sehari-hari di lingkungan kampus."
  },
  {
    id: 6,
    title: "Beasiswa Bank Indonesia (GenBI)",
    category: "Beasiswa",
    organizer: "Bank Indonesia",
    deadline: getFutureDate(25),
    mode: "Offline",
    location: "Perguruan Tinggi Mitra",
    benefit: "Tunjangan Studi + Komunitas GenBI",
    tags: ["Tunjangan", "Organisasi", "S1"],
    link: "https://www.bi.go.id",
    desc: "Beasiswa untuk mahasiswa S1 berprestasi yang aktif berorganisasi dan siap berkontribusi dalam program sosial edukasi kebanksentralan."
  }
];

function getFutureDate(daysToAdd) {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split("T")[0];
}

// State
let opportunities = JSON.parse(localStorage.getItem("peluangKita_v4_data")) || initialOpportunities;
let savedIds = JSON.parse(localStorage.getItem("peluangKita_v4_saved")) || [];
let isAdminLoggedIn = sessionStorage.getItem("peluangKita_isAdmin") === "true";
let currentCategory = "Semua";
let currentMode = "Semua";
let showSavedOnly = false;

// DOM Elements
const gridEl = document.getElementById("opportunityGrid");
const emptyStateEl = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const modeSelect = document.getElementById("modeSelect");
const sortSelect = document.getElementById("sortSelect");
const categoryTabs = document.getElementById("categoryTabs");
const savedCountEl = document.getElementById("savedCount");
const btnSavedFilter = document.getElementById("btnSavedFilter");
const listTitleEl = document.getElementById("listTitle");
const btnResetFilters = document.getElementById("btnResetFilters");
const btnResetData = document.getElementById("btnResetData");
const btnThemeToggle = document.getElementById("btnThemeToggle");
const btnOpenAdmin = document.getElementById("btnOpenAdmin");
const btnLogoutAdmin = document.getElementById("btnLogoutAdmin");
const adminBanner = document.getElementById("adminBanner");
const btnBannerAdd = document.getElementById("btnBannerAdd");
const btnExportJson = document.getElementById("btnExportJson");

function updateAdminUI() {
  if (isAdminLoggedIn) {
    btnOpenAdmin.textContent = "+ Panel Admin";
    btnLogoutAdmin.classList.remove("hidden");
    adminBanner.classList.remove("hidden");
    btnResetData.classList.remove("hidden");
  } else {
    btnOpenAdmin.textContent = "🔒 Login Admin";
    btnLogoutAdmin.classList.add("hidden");
    adminBanner.classList.add("hidden");
    btnResetData.classList.add("hidden");
  }
}

// Tema (Dark / Light Mode)
function initTheme() {
  const savedTheme = localStorage.getItem("peluangKita_theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  btnThemeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";
}

btnThemeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("peluangKita_theme", next);
  btnThemeToggle.textContent = next === "dark" ? "☀️" : "🌙";
  showToast(next === "dark" ? "Mode gelap aktif 🌙" : "Mode terang aktif ☀️");
});

function saveToStorage() {
  localStorage.setItem("peluangKita_v4_data", JSON.stringify(opportunities));
  localStorage.setItem("peluangKita_v4_saved", JSON.stringify(savedIds));
}

function getDaysRemaining(deadlineStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(deadlineStr);
  target.setHours(0, 0, 0, 0);
  const diffTime = target - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function formatDateID(dateStr) {
  const options = { day: "numeric", month: "short", year: "numeric" };
  return new Date(dateStr).toLocaleDateString("id-ID", options);
}

function updateStats() {
  const total = opportunities.length;
  let active = 0;
  let urgent = 0;

  opportunities.forEach(item => {
    const days = getDaysRemaining(item.deadline);
    if (days >= 0) {
      active++;
      if (days <= 7) urgent++;
    }
  });

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statActive").textContent = active;
  document.getElementById("statUrgent").textContent = urgent;
  document.getElementById("statSaved").textContent = savedIds.length;
  savedCountEl.textContent = savedIds.length;
}

function renderCards() {
  const keyword = searchInput.value.toLowerCase().trim();
  const sortBy = sortSelect.value;

  const isFiltering =
    currentCategory !== "Semua" ||
    currentMode !== "Semua" ||
    keyword !== "" ||
    showSavedOnly;
  btnResetFilters.classList.toggle("hidden", !isFiltering);

  let filtered = opportunities.filter(item => {
    const matchCategory = currentCategory === "Semua" || item.category === currentCategory;
    const matchMode = currentMode === "Semua" || item.mode === currentMode;
    const matchSaved = !showSavedOnly || savedIds.includes(item.id);
    const tagsStr = (item.tags || []).join(" ").toLowerCase();
    const matchKeyword =
      item.title.toLowerCase().includes(keyword) ||
      item.organizer.toLowerCase().includes(keyword) ||
      item.desc.toLowerCase().includes(keyword) ||
      item.location.toLowerCase().includes(keyword) ||
      tagsStr.includes(keyword);

    return matchCategory && matchMode && matchSaved && matchKeyword;
  });

  if (sortBy === "deadline-asc") {
    filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  } else if (sortBy === "title-asc") {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    filtered.sort((a, b) => b.id - a.id);
  }

  if (showSavedOnly) {
    listTitleEl.textContent = `Peluang Tersimpan (${filtered.length})`;
  } else if (currentCategory === "Semua") {
    listTitleEl.textContent = `Menampilkan Semua Peluang (${filtered.length})`;
  } else {
    listTitleEl.textContent = `Kategori ${currentCategory} (${filtered.length})`;
  }

  gridEl.innerHTML = "";

  if (filtered.length === 0) {
    emptyStateEl.classList.remove("hidden");
    updateStats();
    return;
  }

  emptyStateEl.classList.add("hidden");

  filtered.forEach((item, index) => {
    const daysLeft = getDaysRemaining(item.deadline);
    const isSaved = savedIds.includes(item.id);

    let deadlineText = "";
    let deadlineClass = "";
    if (daysLeft < 0) {
      deadlineText = "Sudah Ditutup";
      deadlineClass = "deadline-closed";
    } else if (daysLeft === 0) {
      deadlineText = "Tutup Hari Ini!";
      deadlineClass = "deadline-urgent";
    } else if (daysLeft <= 7) {
      deadlineText = `Sisa ${daysLeft} hari (${formatDateID(item.deadline)})`;
      deadlineClass = "deadline-urgent";
    } else {
      deadlineText = `${formatDateID(item.deadline)} (${daysLeft} hari lagi)`;
      deadlineClass = "deadline-safe";
    }

    const tagsHtml = (item.tags || [])
      .slice(0, 3)
      .map(t => `<span class="tag-chip">#${t}</span>`)
      .join("");

    const adminButtons = isAdminLoggedIn
      ? `
        <button class="btn btn-outline btn-icon-sm" onclick="editOpportunity(${item.id})" title="Edit info">✏️</button>
        <button class="btn btn-outline btn-icon-sm" onclick="deleteOpportunity(${item.id})" title="Hapus info">🗑️</button>
      `
      : "";

    const card = document.createElement("article");
    card.className = "card";
    card.style.animationDelay = `${Math.min(index * 45, 270)}ms`;
    card.innerHTML = `
      <div>
        <div class="card-top">
          <div class="badge-group">
            <span class="badge badge-${item.category}">${item.category}</span>
            <span class="badge badge-mode">${item.mode || "Hybrid"}</span>
          </div>
          <button class="btn-bookmark" onclick="toggleSave(${item.id})" title="${isSaved ? 'Hapus dari tersimpan' : 'Simpan peluang'}">
            ${isSaved ? "🔖" : "📑"}
          </button>
        </div>
        <h4 onclick="openDetail(${item.id})">${item.title}</h4>
        <p class="card-org">🏢 ${item.organizer}</p>
        <div class="card-meta">
          <div>📍 <strong>Lokasi:</strong> ${item.location}</div>
          <div>🎁 <strong>Benefit:</strong> ${item.benefit}</div>
          <div>⏳ <strong>Tutup:</strong> <span class="deadline-tag ${deadlineClass}">${deadlineText}</span></div>
        </div>
        ${tagsHtml ? `<div class="tags-row">${tagsHtml}</div>` : ""}
      </div>

      <div class="card-actions">
        <button class="btn btn-primary" onclick="openDetail(${item.id})">Lihat Detail</button>
        <button class="btn btn-outline btn-icon-sm" onclick="copyShareLink(${item.id})" title="Salin info untuk dibagikan">🔗</button>
        ${adminButtons}
      </div>
    `;
    gridEl.appendChild(card);
  });

  updateStats();
}

window.toggleSave = function(id) {
  if (savedIds.includes(id)) {
    savedIds = savedIds.filter(item => item !== id);
    showToast("Dihapus dari daftar tersimpan");
  } else {
    savedIds.push(id);
    showToast("Berhasil disimpan ke daftar!");
  }
  saveToStorage();
  renderCards();
};

window.copyShareLink = function(id) {
  const item = opportunities.find(o => o.id === id);
  if (!item) return;
  const text = `${item.title} (${item.category}) - ${item.organizer}\nDeadline: ${formatDateID(item.deadline)}\nLink: ${item.link}`;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast("Info & link berhasil disalin! 📋");
    }).catch(() => {
      showToast("Link: " + item.link);
    });
  } else {
    showToast("Info: " + item.title + " (" + item.link + ")");
  }
};

window.openDetail = function(id) {
  const item = opportunities.find(o => o.id === id);
  if (!item) return;

  const tagsHtml = (item.tags || [])
    .map(t => `<span class="tag-chip">#${t}</span>`)
    .join("");

  const detailContent = document.getElementById("detailContent");
  detailContent.innerHTML = `
    <div class="badge-group" style="margin-bottom: 10px;">
      <span class="badge badge-${item.category}">${item.category}</span>
      <span class="badge badge-mode">${item.mode || "Hybrid"}</span>
    </div>
    <h2 style="font-size: 1.45rem; margin-bottom: 4px; line-height: 1.3;">${item.title}</h2>
    <p style="color: var(--text-muted); font-weight: 600; margin-bottom: 16px;">🏢 ${item.organizer}</p>
    
    <div class="card-meta" style="margin-bottom: 14px;">
      <div>📍 <strong>Lokasi:</strong> ${item.location}</div>
      <div>🎁 <strong>Benefit:</strong> ${item.benefit}</div>
      <div>📅 <strong>Batas Pendaftaran:</strong> ${formatDateID(item.deadline)}</div>
    </div>

    ${tagsHtml ? `<div class="tags-row" style="margin-bottom: 16px;">${tagsHtml}</div>` : ""}

    <h4 style="margin-bottom: 6px;">Deskripsi &amp; Persyaratan</h4>
    <p style="color: var(--text-muted); font-size: 0.94rem; margin-bottom: 22px;">${item.desc}</p>

    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
      <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex: 1; justify-content: center; text-decoration: none;">
        Daftar Sekarang ↗
      </a>
      <button class="btn btn-outline" onclick="copyShareLink(${item.id})">🔗 Salin Info</button>
      <button class="btn btn-outline" onclick="toggleSave(${item.id}); closeModal('detailModal');">
        ${savedIds.includes(item.id) ? "Hapus Simpanan" : "Simpan"}
      </button>
    </div>
  `;

  openModal("detailModal");
};

// Login Admin Handlers
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const loginPassword = document.getElementById("loginPassword");
const btnTogglePwd = document.getElementById("btnTogglePwd");

btnTogglePwd.addEventListener("click", () => {
  const isPwd = loginPassword.type === "password";
  loginPassword.type = isPwd ? "text" : "password";
  btnTogglePwd.textContent = isPwd ? "🙈" : "👁️";
});

function openAdminPanelOrLogin() {
  if (isAdminLoggedIn) {
    oppForm.reset();
    document.getElementById("oppId").value = "";
    document.getElementById("adminModalTitle").textContent = "➕ Tambah Info Peluang Baru";
    openModal("adminModal");
  } else {
    loginForm.reset();
    loginError.classList.add("hidden");
    loginPassword.type = "password";
    btnTogglePwd.textContent = "👁️";
    openModal("loginModal");
    setTimeout(() => document.getElementById("loginUsername").focus(), 100);
  }
}

btnOpenAdmin.addEventListener("click", openAdminPanelOrLogin);
btnBannerAdd.addEventListener("click", openAdminPanelOrLogin);

loginForm.addEventListener("submit", function(e) {
  e.preventDefault();
  const user = document.getElementById("loginUsername").value.trim();
  const pass = document.getElementById("loginPassword").value;

  if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
    isAdminLoggedIn = true;
    sessionStorage.setItem("peluangKita_isAdmin", "true");
    closeModal("loginModal");
    updateAdminUI();
    renderCards();
    showToast("Berhasil login sebagai Admin! 🛡️");
  } else {
    loginError.classList.remove("hidden");
  }
});

btnLogoutAdmin.addEventListener("click", () => {
  isAdminLoggedIn = false;
  sessionStorage.removeItem("peluangKita_isAdmin");
  updateAdminUI();
  renderCards();
  showToast("Berhasil logout dari Panel Admin");
});

// Tambah / Edit Data
const oppForm = document.getElementById("opportunityForm");
oppForm.addEventListener("submit", function(e) {
  e.preventDefault();
  if (!isAdminLoggedIn) {
    closeModal("adminModal");
    openAdminPanelOrLogin();
    return;
  }

  const idVal = document.getElementById("oppId").value;
  const rawTags = document.getElementById("oppTags").value;
  const tags = rawTags
    .split(",")
    .map(t => t.trim())
    .filter(t => t.length > 0);

  const newOpp = {
    id: idVal ? Number(idVal) : Date.now(),
    title: document.getElementById("oppTitle").value.trim(),
    category: document.getElementById("oppCategory").value,
    organizer: document.getElementById("oppOrganizer").value.trim(),
    deadline: document.getElementById("oppDeadline").value,
    mode: document.getElementById("oppMode").value,
    location: document.getElementById("oppLocation").value.trim(),
    benefit: document.getElementById("oppBenefit").value.trim(),
    tags: tags,
    link: document.getElementById("oppLink").value.trim(),
    desc: document.getElementById("oppDesc").value.trim()
  };

  if (idVal) {
    const index = opportunities.findIndex(o => o.id === Number(idVal));
    if (index !== -1) opportunities[index] = newOpp;
    showToast("Info peluang berhasil diperbarui!");
  } else {
    opportunities.unshift(newOpp);
    showToast("Peluang baru berhasil dipublikasikan!");
  }

  saveToStorage();
  renderCards();
  closeModal("adminModal");
  oppForm.reset();
});

window.editOpportunity = function(id) {
  if (!isAdminLoggedIn) {
    openAdminPanelOrLogin();
    return;
  }
  const item = opportunities.find(o => o.id === id);
  if (!item) return;

  document.getElementById("adminModalTitle").textContent = "✏️ Edit Info Peluang";
  document.getElementById("oppId").value = item.id;
  document.getElementById("oppTitle").value = item.title;
  document.getElementById("oppCategory").value = item.category;
  document.getElementById("oppOrganizer").value = item.organizer;
  document.getElementById("oppDeadline").value = item.deadline;
  document.getElementById("oppMode").value = item.mode || "Hybrid";
  document.getElementById("oppLocation").value = item.location;
  document.getElementById("oppBenefit").value = item.benefit;
  document.getElementById("oppTags").value = (item.tags || []).join(", ");
  document.getElementById("oppLink").value = item.link;
  document.getElementById("oppDesc").value = item.desc;

  openModal("adminModal");
};

window.deleteOpportunity = function(id) {
  if (!isAdminLoggedIn) {
    openAdminPanelOrLogin();
    return;
  }
  if (confirm("Yakin ingin menghapus informasi peluang ini?")) {
    opportunities = opportunities.filter(o => o.id !== id);
    savedIds = savedIds.filter(savedId => savedId !== id);
    saveToStorage();
    renderCards();
    showToast("Informasi berhasil dihapus");
  }
};

// Export CSV
document.getElementById("btnExportCsv").addEventListener("click", () => {
  const headers = ["Judul", "Kategori", "Penyelenggara", "Sistem", "Lokasi", "Deadline", "Benefit", "Link"];
  const rows = opportunities.map(o => [
    `"${o.title.replace(/"/g, '""')}"`,
    o.category,
    `"${o.organizer.replace(/"/g, '""')}"`,
    o.mode || "Hybrid",
    `"${o.location.replace(/"/g, '""')}"`,
    o.deadline,
    `"${o.benefit.replace(/"/g, '""')}"`,
    o.link
  ]);

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "daftar-peluang-mahasiswa.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast("Berhasil export ke CSV! 📥");
});

// Backup JSON untuk Admin
btnExportJson.addEventListener("click", () => {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(opportunities, null, 2));
  const link = document.createElement("a");
  link.setAttribute("href", dataStr);
  link.setAttribute("download", "data-peluang-backup.json");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast("Backup JSON berhasil diunduh! 💾");
});

function openModal(modalId) {
  document.getElementById(modalId).classList.remove("hidden");
}

window.closeModal = function(modalId) {
  document.getElementById(modalId).classList.add("hidden");
};

document.querySelectorAll("[data-close]").forEach(el => {
  el.addEventListener("click", () => closeModal(el.getAttribute("data-close")));
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeModal("detailModal");
    closeModal("loginModal");
    closeModal("adminModal");
  }
});

categoryTabs.addEventListener("click", e => {
  if (!e.target.classList.contains("tab")) return;
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  e.target.classList.add("active");
  currentCategory = e.target.getAttribute("data-category");
  showSavedOnly = false;
  btnSavedFilter.classList.remove("active");
  renderCards();
});

btnSavedFilter.addEventListener("click", () => {
  showSavedOnly = !showSavedOnly;
  btnSavedFilter.classList.toggle("active", showSavedOnly);
  renderCards();
});

searchInput.addEventListener("input", renderCards);
modeSelect.addEventListener("change", () => {
  currentMode = modeSelect.value;
  renderCards();
});
sortSelect.addEventListener("change", renderCards);

function resetAllFilters() {
  searchInput.value = "";
  modeSelect.value = "Semua";
  currentMode = "Semua";
  currentCategory = "Semua";
  showSavedOnly = false;
  btnSavedFilter.classList.remove("active");
  document.querySelectorAll(".tab").forEach(t => {
    t.classList.toggle("active", t.getAttribute("data-category") === "Semua");
  });
  renderCards();
}

btnResetFilters.addEventListener("click", resetAllFilters);
document.getElementById("btnEmptyReset").addEventListener("click", resetAllFilters);

btnResetData.addEventListener("click", () => {
  if (!isAdminLoggedIn) return;
  if (confirm("Kembalikan daftar peluang ke data demo awal?")) {
    opportunities = initialOpportunities;
    savedIds = [];
    saveToStorage();
    renderCards();
    showToast("Data berhasil di-reset ke awal");
  }
});

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2600);
}

// Init
initTheme();
updateAdminUI();
renderCards();
