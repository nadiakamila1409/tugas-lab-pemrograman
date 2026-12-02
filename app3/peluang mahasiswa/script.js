// Data awal (contoh peluang untuk mahasiswa)
const initialOpportunities = [
  {
    id: 1,
    title: "Digital Business & Data Analyst Intern",
    category: "Magang",
    organizer: "PT Telkom Indonesia (Persero) Tbk",
    deadline: getFutureDate(5),
    location: "Jakarta (Hybrid)",
    benefit: "Uang Saku, Mentoring & Sertifikat BUMN",
    link: "https://internship.telkom.co.id",
    desc: "Terbuka untuk mahasiswa aktif semester 5-7 jurusan Bisnis Digital, Sistem Informasi, atau Statistika. Mampu mengolah data menggunakan Excel/Python."
  },
  {
    id: 2,
    title: "National Business Plan Competition 2026",
    category: "Lomba",
    organizer: "BEM FEB Universitas Indonesia",
    deadline: getFutureDate(12),
    location: "Online & Grand Final Depok",
    benefit: "Total Hadiah Rp 25.000.000 + Trophy",
    link: "https://example.com/bpc-2026",
    desc: "Kompetisi perencanaan bisnis tingkat nasional bagi tim mahasiswa S1/D3 (1 tim terdiri dari 3 orang) dengan tema Inovasi Ekonomi Digital Berkelanjutan."
  },
  {
    id: 3,
    title: "Beasiswa Unggulan Mahasiswa Berprestasi",
    category: "Beasiswa",
    organizer: "Kemendikbudristek",
    deadline: getFutureDate(20),
    location: "Seluruh Indonesia",
    benefit: "Biaya UKT Penuh + Biaya Hidup Bulanan",
    link: "https://beasiswaunggulan.kemdikbud.go.id",
    desc: "Ditujukan bagi mahasiswa aktif maksimal semester 3 dengan IPK minimal 3.25 dan memiliki sertifikat prestasi tingkat nasional/internasional."
  },
  {
    id: 4,
    title: "UI/UX Design & Product Intern",
    category: "Magang",
    organizer: "GoTo Financial",
    deadline: getFutureDate(3),
    location: "Remote (WFH)",
    benefit: "Paid Internship + MacBook Pinjaman",
    link: "https://www.gotocompany.com/careers",
    desc: "Membantu tim desain merancang wireframe dan prototipe interaktif di Figma serta melakukan usability testing kepada pengguna."
  },
  {
    id: 5,
    title: "Hackathon Smart Campus & AI Innovation",
    category: "Lomba",
    organizer: "Google Developer Groups Indonesia",
    deadline: getFutureDate(16),
    location: "Online",
    benefit: "Dana Inkubasi Proyek & Swag Eksklusif",
    link: "https://gdg.community.dev",
    desc: "Bangun solusi aplikasi web atau mobile berbasis kecerdasan buatan untuk menyelesaikan permasalahan sehari-hari di lingkungan kampus."
  },
  {
    id: 6,
    title: "Beasiswa Bank Indonesia (GenBI)",
    category: "Beasiswa",
    organizer: "Bank Indonesia",
    deadline: getFutureDate(25),
    location: "Perguruan Tinggi Mitra",
    benefit: "Tunjangan Studi + Komunitas GenBI",
    link: "https://www.bi.go.id",
    desc: "Beasiswa untuk mahasiswa S1 berprestasi yang aktif berorganisasi dan siap berkontribusi dalam program sosial edukasi kebanksentralan."
  }
];

// Fungsi pembantu untuk menghasilkan tanggal dinamis (H+N hari dari hari ini)
function getFutureDate(daysToAdd) {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split("T")[0];
}

// State Aplikasi
let opportunities = JSON.parse(localStorage.getItem("peluangKita_data")) || initialOpportunities;
let savedIds = JSON.parse(localStorage.getItem("peluangKita_saved")) || [];
let currentCategory = "Semua";
let showSavedOnly = false;

// Elemen DOM
const gridEl = document.getElementById("opportunityGrid");
const emptyStateEl = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const categoryTabs = document.getElementById("categoryTabs");
const savedCountEl = document.getElementById("savedCount");
const btnSavedFilter = document.getElementById("btnSavedFilter");
const listTitleEl = document.getElementById("listTitle");

// Simpan ke LocalStorage
function saveToStorage() {
  localStorage.setItem("peluangKita_data", JSON.stringify(opportunities));
  localStorage.setItem("peluangKita_saved", JSON.stringify(savedIds));
}

// Hitung selisih hari ke deadline
function getDaysRemaining(deadlineStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(deadlineStr);
  target.setHours(0, 0, 0, 0);
  const diffTime = target - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// Format tanggal Indonesia
function formatDateID(dateStr) {
  const options = { day: "numeric", month: "short", year: "numeric" };
  return new Date(dateStr).toLocaleDateString("id-ID", options);
}

// Update Statistik di Hero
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
  savedCountEl.textContent = savedIds.length;
}

// Render Daftar Kartu
function renderCards() {
  const keyword = searchInput.value.toLowerCase().trim();
  const sortBy = sortSelect.value;

  let filtered = opportunities.filter(item => {
    const matchCategory = currentCategory === "Semua" || item.category === currentCategory;
    const matchSaved = !showSavedOnly || savedIds.includes(item.id);
    const matchKeyword =
      item.title.toLowerCase().includes(keyword) ||
      item.organizer.toLowerCase().includes(keyword) ||
      item.desc.toLowerCase().includes(keyword) ||
      item.location.toLowerCase().includes(keyword);

    return matchCategory && matchSaved && matchKeyword;
  });

  // Pengurutan
  if (sortBy === "deadline-asc") {
    filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
  } else {
    filtered.sort((a, b) => b.id - a.id);
  }

  // Update Judul Bagian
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
    return;
  }

  emptyStateEl.classList.add("hidden");

  filtered.forEach(item => {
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

    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div>
        <div class="card-top">
          <span class="badge badge-${item.category}">${item.category}</span>
          <button class="btn-bookmark" onclick="toggleSave(${item.id})" title="${isSaved ? 'Hapus dari tersimpan' : 'Simpan peluang'}">
            ${isSaved ? "🔖" : "📑"}
          </button>
        </div>
        <h4>${item.title}</h4>
        <p class="card-org">🏢 ${item.organizer}</p>
        <div class="card-meta">
          <div>📍 <strong>Lokasi:</strong> ${item.location}</div>
          <div>🎁 <strong>Benefit:</strong> ${item.benefit}</div>
          <div>⏳ <strong>Tutup:</strong> <span class="deadline-tag ${deadlineClass}">${deadlineText}</span></div>
        </div>
      </div>

      <div class="card-actions">
        <button class="btn btn-primary" onclick="openDetail(${item.id})">Lihat Detail</button>
        <button class="btn btn-outline btn-icon-sm" onclick="editOpportunity(${item.id})" title="Edit info">✏️</button>
        <button class="btn btn-outline btn-icon-sm" onclick="deleteOpportunity(${item.id})" title="Hapus info">🗑️</button>
      </div>
    `;
    gridEl.appendChild(card);
  });

  updateStats();
}

// Toggle Simpan (Bookmark)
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

// Buka Modal Detail
window.openDetail = function(id) {
  const item = opportunities.find(o => o.id === id);
  if (!item) return;

  const detailContent = document.getElementById("detailContent");
  detailContent.innerHTML = `
    <span class="badge badge-${item.category}" style="margin-bottom: 10px; display: inline-block;">${item.category}</span>
    <h2 style="font-size: 1.4rem; margin-bottom: 4px;">${item.title}</h2>
    <p style="color: var(--text-muted); font-weight: 600; margin-bottom: 16px;">🏢 ${item.organizer}</p>
    
    <div class="card-meta" style="margin-bottom: 18px;">
      <div>📍 <strong>Lokasi / Sistem:</strong> ${item.location}</div>
      <div>🎁 <strong>Benefit:</strong> ${item.benefit}</div>
      <div>📅 <strong>Batas Pendaftaran:</strong> ${formatDateID(item.deadline)}</div>
    </div>

    <h4 style="margin-bottom: 6px;">Deskripsi & Persyaratan</h4>
    <p style="color: #334155; font-size: 0.94rem; margin-bottom: 22px;">${item.desc}</p>

    <div style="display: flex; gap: 10px;">
      <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="flex: 1; justify-content: center; text-decoration: none;">
        Daftar Sekarang ↗
      </a>
      <button class="btn btn-outline" onclick="toggleSave(${item.id}); closeModal('detailModal');">
        ${savedIds.includes(item.id) ? "Hapus Simpanan" : "Simpan Peluang"}
      </button>
    </div>
  `;

  openModal("detailModal");
};

// Tambah / Edit Data (Panel Admin)
const oppForm = document.getElementById("opportunityForm");
oppForm.addEventListener("submit", function(e) {
  e.preventDefault();

  const idVal = document.getElementById("oppId").value;
  const newOpp = {
    id: idVal ? Number(idVal) : Date.now(),
    title: document.getElementById("oppTitle").value.trim(),
    category: document.getElementById("oppCategory").value,
    organizer: document.getElementById("oppOrganizer").value.trim(),
    deadline: document.getElementById("oppDeadline").value,
    location: document.getElementById("oppLocation").value.trim(),
    benefit: document.getElementById("oppBenefit").value.trim(),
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

// Buka Form Edit
window.editOpportunity = function(id) {
  const item = opportunities.find(o => o.id === id);
  if (!item) return;

  document.getElementById("adminModalTitle").textContent = "✏️ Edit Info Peluang";
  document.getElementById("oppId").value = item.id;
  document.getElementById("oppTitle").value = item.title;
  document.getElementById("oppCategory").value = item.category;
  document.getElementById("oppOrganizer").value = item.organizer;
  document.getElementById("oppDeadline").value = item.deadline;
  document.getElementById("oppLocation").value = item.location;
  document.getElementById("oppBenefit").value = item.benefit;
  document.getElementById("oppLink").value = item.link;
  document.getElementById("oppDesc").value = item.desc;

  openModal("adminModal");
};

// Hapus Data
window.deleteOpportunity = function(id) {
  if (confirm("Yakin ingin menghapus informasi peluang ini?")) {
    opportunities = opportunities.filter(o => o.id !== id);
    savedIds = savedIds.filter(savedId => savedId !== id);
    saveToStorage();
    renderCards();
    showToast("Informasi berhasil dihapus");
  }
};

// Kontrol Modal
function openModal(modalId) {
  document.getElementById(modalId).classList.remove("hidden");
}

window.closeModal = function(modalId) {
  document.getElementById(modalId).classList.add("hidden");
};

document.querySelectorAll("[data-close]").forEach(el => {
  el.addEventListener("click", () => closeModal(el.getAttribute("data-close")));
});

document.getElementById("btnOpenAdmin").addEventListener("click", () => {
  oppForm.reset();
  document.getElementById("oppId").value = "";
  document.getElementById("adminModalTitle").textContent = "➕ Tambah Info Peluang Baru";
  openModal("adminModal");
});

// Filter Kategori & Pencarian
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
sortSelect.addEventListener("change", renderCards);

// Reset Data Demo
document.getElementById("btnResetData").addEventListener("click", () => {
  if (confirm("Kembalikan daftar peluang ke data demo awal?")) {
    opportunities = initialOpportunities;
    savedIds = [];
    saveToStorage();
    renderCards();
    showToast("Data berhasil di-reset ke awal");
  }
});

// Toast Notifikasi
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2600);
}

// Inisialisasi Awal
renderCards();
