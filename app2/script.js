
// DATA MAKANAN KULINERKAMPUS
const foods = [
    {
        name: "Nasi Ayam Geprek",
        category: "Makanan Berat",
        price: 12000,
        location: "Tembalang",
        emoji: "🍗"
    },
    {
        name: "Nasi Goreng",
        category: "Makanan Berat",
        price: 15000,
        location: "Baskoro",
        emoji: "🍛"
    },
    {
        name: "Mie Ayam",
        category: "Makanan Berat",
        price: 10000,
        location: "Tembalang",
        emoji: "🍜"
    },
    {
        name: "Roti Bakar",
        category: "Makanan Ringan",
        price: 8000,
        location: "Ngesrep",
        emoji: "🍞"
    },
    {
        name: "Kentang Goreng",
        category: "Makanan Ringan",
        price: 10000,
        location: "Tembalang",
        emoji: "🍟"
    },
    {
        name: "Es Teh",
        category: "Minuman",
        price: 5000,
        location: "Tembalang",
        emoji: "🧋"
    },
    {
        name: "Kopi Susu",
        category: "Minuman",
        price: 12000,
        location: "Baskoro",
        emoji: "☕"
    },
    {
        name: "Jus Alpukat",
        category: "Minuman",
        price: 10000,
        location: "Ngesrep",
        emoji: "🥑"
    }, 

    // TAMBAHAN DATA MAKANAN BERAT
    {
        name: "Nasi Goreng Ayam",
        category: "Makanan Berat",
        price: 15000,
        location: "Tembalang",
        emoji: "🍛"
    },
    {
        name: "Ayam Geprek Sambal Matah",
        category: "Makanan Berat",
        price: 18000,
        location: "Ngesrep",
        emoji: "🍗"
    },
    {
        name: "Nasi Telur Crispy",
        category: "Makanan Berat",
        price: 12000,
        location: "Baskoro",
        emoji: "🍳"
    },
    {
        name: "Mie Dok-Dok",
        category: "Makanan Berat",
        price: 13000,
        location: "Tembalang",
        emoji: "🍜"
    },
    {
        name: "Nasi Ayam Teriyaki",
        category: "Makanan Berat",
        price: 20000,
        location: "Ngesrep",
        emoji: "🍱"
    },
    {
        name: "Nasi Rames",
        category: "Makanan Berat",
        price: 12000,
        location: "Baskoro",
        emoji: "🍚"
    },
    {
        name: "Rice Bowl Beef",
        category: "Makanan Berat",
        price: 25000,
        location: "Tembalang",
        emoji: "🥩"
    },

    // TAMBAHAN DATA MAKANAN RINGAN
    {
        name: "Pisang Crispy",
        category: "Makanan Ringan",
        price: 10000,
        location: "Tembalang",
        emoji: "🍌"
    },
    {
        name: "Cireng Isi",
        category: "Makanan Ringan",
        price: 8000,
        location: "Ngesrep",
        emoji: "🥟"
    },
    {
        name: "Dimsum Ayam",
        category: "Makanan Ringan",
        price: 15000,
        location: "Baskoro",
        emoji: "🥡"
    },
    {
        name: "Sosis Bakar",
        category: "Makanan Ringan",
        price: 10000,
        location: "Tembalang",
        emoji: "🌭"
    },
    {
        name: "Tahu Crispy",
        category: "Makanan Ringan",
        price: 7000,
        location: "Ngesrep",
        emoji: "🍢"
    },
    {
        name: "Kentang Wedges",
        category: "Makanan Ringan",
        price: 12000,
        location: "Baskoro",
        emoji: "🍟"
    },
    {
        name: "Pisang Cokelat",
        category: "Makanan Ringan",
        price: 9000,
        location: "Tembalang",
        emoji: "🍫"
    },

    // TAMBAHAN DATA MINUMAN
    {
        name: "Es Teh Manis",
        category: "Minuman",
        price: 5000,
        location: "Tembalang",
        emoji: "🧋"
    },
    {
        name: "Es Cokelat",
        category: "Minuman",
        price: 10000,
        location: "Ngesrep",
        emoji: "🥤"
    },
    {
        name: "Matcha Latte",
        category: "Minuman",
        price: 18000,
        location: "Baskoro",
        emoji: "🍵"
    },
    {
        name: "Thai Tea",
        category: "Minuman",
        price: 12000,
        location: "Tembalang",
        emoji: "🧋"
    },
    {
        name: "Es Kopi Susu",
        category: "Minuman",
        price: 15000,
        location: "Ngesrep",
        emoji: "☕"
    },
    {
        name: "Lemon Tea",
        category: "Minuman",
        price: 8000,
        location: "Baskoro",
        emoji: "🍋"
    },
    {
        name: "Milk Tea Boba",
        category: "Minuman",
        price: 17000,
        location: "Tembalang",
        emoji: "🧋"
    }

];

// MENGAMBIL ELEMEN HTML
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const priceFilter = document.getElementById("priceFilter");
const foodGrid = document.getElementById("foodGrid");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");

// FILTER AKTIF
let activeCategory = "Semua";

// MENAMPILKAN MAKANAN
function displayFoods(data) {
    foodGrid.innerHTML = "";

    resultCount.textContent = `Menampilkan ${data.length} kuliner`;

    if (data.length === 0) {
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;

    data.forEach(food => {
        const card = document.createElement("div");
        card.className = "food-card";

        card.innerHTML = `
            <div class="food-image">${food.emoji}</div>
            <div class="food-info">
                <span class="food-category">${food.category}</span>
                <h3>${food.name}</h3>
                <p>📍 ${food.location}</p>
                <h4>Rp${food.price.toLocaleString("id-ID")}</h4>
            </div>
        `;

        foodGrid.appendChild(card);
    });
}

// FUNGSI FILTER
function filterFoods() {
    const keyword = searchInput.value.toLowerCase();
    const maxPrice = priceFilter.value;

    const filteredFoods = foods.filter(food => {
        const matchName = food.name.toLowerCase().includes(keyword);
        const matchLocation = food.location.toLowerCase().includes(keyword);
        const matchCategory =
            activeCategory === "Semua" ||
            food.category === activeCategory;

        const matchPrice =
            maxPrice === "all" ||
            food.price <= Number(maxPrice);

        return (matchName || matchLocation) &&
            matchCategory &&
            matchPrice;
    });

    displayFoods(filteredFoods);
}

// EVENT PENCARIAN
searchInput.addEventListener("input", filterFoods);

// EVENT KATEGORI
categoryFilters.addEventListener("click", function(event) {
    const button = event.target.closest(".filter-btn");

    if (!button) return;

    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    activeCategory = button.dataset.category;

    filterFoods();
});

// EVENT FILTER HARGA
priceFilter.addEventListener("change", filterFoods);

// TAMPILKAN DATA AWAL
displayFoods(foods);
