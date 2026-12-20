
// ==========================================
// MARIOMOD — SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://ivsduilkehuzrquuoboc.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_unbs4REoVauVdMxi5cKwqQ_Kd8V6saI";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

// ==========================================
// DEFAULT GAMES
// ==========================================

const DEFAULT_GAMES = [
  {
    name: "Sky Legends",
    category: "Game Android",
    platform: "Android",
    version: "v2.4",
    description: "Petualangan fantasi dengan dunia luas, tantangan seru, dan eksplorasi.",
    image: "",
    link: ""
  },
  {
    name: "Urban Racer",
    category: "Game Android",
    platform: "Android",
    version: "v1.8",
    description: "Game balap jalanan dengan koleksi kendaraan dan trek yang beragam.",
    image: "",
    link: ""
  },
  {
    name: "Bully: Anniversary Edition",
    category: "Game Port",
    platform: "Android",
    version: "v1.0",
    description: "Petualangan aksi dengan cerita kehidupan sekolah dan dunia terbuka.",
    image: "",
    link: ""
  },
  {
    name: "PES 2017",
    category: "Game Port",
    platform: "Android",
    version: "v4.0",
    description: "Game sepak bola klasik dengan mode pertandingan dan tim favorit.",
    image: "",
    link: ""
  },
  {
    name: "Retro Quest",
    category: "Emulator",
    platform: "Android",
    version: "v1.2",
    description: "Koleksi pengalaman retro untuk bernostalgia dengan game klasik.",
    image: "",
    link: ""
  },
  {
    name: "Pixel Kingdom",
    category: "PC Games",
    platform: "PC",
    version: "v1.5",
    description: "Bangun kerajaan, jelajahi area baru, dan selesaikan berbagai misi.",
    image: "",
    link: ""
  }
];

// ==========================================
// GLOBAL VARIABLES
// ==========================================

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

let games = [];
let posts = [];
let activeCategory = "Semua";
let adminLoggedIn = false;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function toast(message) {
  const element = $("#toast");
  if (!element) return;

  element.textContent = message;
  element.classList.add("show");

  setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("id-ID");
}

// ==========================================
// LOAD GAMES FROM SUPABASE
// ==========================================

async function loadGames() {
  const { data, error } = await db
    .from("games")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("LOAD GAMES ERROR:", error);
    toast("Gagal memuat game: " + error.message);
    return false;
  }

  games = (data || []).map(item => ({
    id: item.id,
    name: item.title,
    category: item.category || "Lainnya",
    platform: item.platform || "Android",
    version: item.version || "",
    description: item.description || "",
    image: item.image_url || "",
    link: item.download_url || ""
  }));

  renderAll();
  return true;
}

// ==========================================
// INSERT DEFAULT GAMES
// ==========================================

async function seedDefaultGames() {
  const { count, error } = await db
    .from("games")
    .select("*", { count: "exact", head: true });

  if (error) {
    console.error("SEED CHECK ERROR:", error);
    toast("Gagal memeriksa database: " + error.message);
    return;
  }

  if (count === 0) {
    const defaultData = DEFAULT_GAMES.map(game => ({
      title: game.name,
      category: game.category,
      platform: game.platform,
      version: game.version,
      description: game.description,
      image_url: game.image,
      download_url: game.link
    }));

    const { error: insertError } = await db
      .from("games")
      .insert(defaultData);

    if (insertError) {
      console.error("SEED INSERT ERROR:", insertError);
      toast("Gagal memasukkan game awal: " + insertError.message);
      return;
    }
  }

  await loadGames();
}

// ==========================================
// LOAD COMMUNITY POSTS
// ==========================================

async function loadPosts() {
  const { data, error } = await db
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("LOAD POSTS ERROR:", error);
    toast("Gagal memuat komunitas: " + error.message);
    return;
  }

  posts = data || [];
  renderPosts();
}

// ==========================================
// CATEGORIES
// ==========================================

function categories() {
  return [
    "Semua",
    ...new Set(games.map(game => game.category))
  ];
}

function renderCategories() {
  const row = $("#categoryRow");
  if (!row) return;

  row.innerHTML = categories().map(category => `
    <button
      class="category-pill ${category === activeCategory ? "active" : ""}"
      data-category="${esc(category)}">
      ${esc(category)}
    </button>
  `).join("");
}

// ==========================================
// RENDER GAMES
// ==========================================

function renderGames() {
  const query = $("#searchInput").value.toLowerCase().trim();

  const list = games.filter(game => {
    const categoryMatch =
      activeCategory === "Semua" ||
      game.category === activeCategory;

    const searchMatch = [
      game.name,
      game.category,
      game.platform,
      game.description
    ].join(" ").toLowerCase().includes(query);

    return categoryMatch && searchMatch;
  });

  $("#gameGrid").innerHTML = list.map(game => `
    <article class="game-card" data-detail="${esc(game.id)}">

      <div class="game-cover">
        ${
          game.image
            ? `<img src="${esc(game.image)}" alt="${esc(game.name)}" onerror="this.remove()">`
            : `<div class="cover-fallback">${esc(game.name.slice(0, 1).toUpperCase())}</div>`
        }

        <div class="cover-shade"></div>

        <span class="game-tag">
          ${esc(game.category.toUpperCase())}
        </span>
      </div>

      <div class="game-info">
        <h3>${esc(game.name)}</h3>
        <p>${esc(game.description)}</p>

        <div class="game-meta">
          <span>
            ${esc(game.platform)} · ${esc(game.version || "Versi belum diisi")}
          </span>

          <span class="view-link">DETAIL ↗</span>
        </div>
      </div>

    </article>
  `).join("");

  $("#resultCount").textContent = list.length;

  $("#gameCountHero").textContent =
    String(games.length).padStart(2, "0");

  $("#emptyState").classList.toggle(
    "hidden",
    list.length !== 0
  );
}

// ==========================================
// COMMUNITY POSTS
// ==========================================

function renderPosts() {
  const list = $("#postList");
  if (!list) return;

  list.innerHTML = posts.map(post => `
    <article class="post">

      <div class="post-head">
        <span>● ${esc(post.username)} / COMMUNITY</span>
        <span>${esc(formatDate(post.created_at))}</span>
      </div>

      <p>${esc(post.content)}</p>

    </article>
  `).join("");
}

// ==========================================
// GAME DETAILS
// ==========================================

function openDetail(id) {
  const game = games.find(item => String(item.id) === String(id));

  if (!game) return;

  $("#detailContent").innerHTML = `
    <div class="detail-cover">

      ${
        game.image
          ? `<img src="${esc(game.image)}" alt="${esc(game.name)}" onerror="this.remove()">`
          : ""
      }

      <span>${esc(game.category.toUpperCase())}</span>

    </div>

    <div class="eyebrow">GAME DETAILS</div>

    <h2>${esc(game.name)}</h2>

    <p>${esc(game.description)}</p>

    <div class="detail-facts">
      <span>Platform: ${esc(game.platform)}</span>
      <span>Versi: ${esc(game.version || "Belum tersedia")}</span>
      <span>${esc(game.category)}</span>
    </div>

    ${
      game.link
        ? `<a class="primary-btn"
             href="${esc(game.link)}"
             target="_blank"
             rel="noopener noreferrer">
             Download ↗
           </a>`
        : `<p class="tiny-note">Link download belum ditambahkan admin.</p>`
    }
  `;

  $("#detailModal").classList.remove("hidden");
}

// ==========================================
// ADMIN PANEL
// ==========================================

function openAdmin() {
  $("#adminModal").classList.remove("hidden");

  $("#adminLogin").classList.toggle(
    "hidden",
    adminLoggedIn
  );

  $("#adminDashboard").classList.toggle(
    "hidden",
    !adminLoggedIn
  );

  if (adminLoggedIn) {
    renderAdminList();
  }
}

function renderAdminList() {
  $("#adminGameList").innerHTML = games.map(game => `
    <div class="admin-item">

      <div>
        <b>${esc(game.name)}</b>
        <small>
          ${esc(game.category)} · ${esc(game.platform)}
        </small>
      </div>

      <div>
        <button data-edit="${esc(game.id)}">Edit</button>

        <button
          class="delete"
          data-delete="${esc(game.id)}">
          Hapus
        </button>
      </div>

    </div>
  `).join("");
}

function resetForm() {
  $("#gameForm").reset();
  $("#editId").value = "";
  $("#saveGame").textContent = "Simpan game ↗";
  $("#cancelEdit").classList.add("hidden");
}

// ==========================================
// ADMIN LOGIN
// ==========================================

$("#loginBtn").addEventListener("click", async () => {
  const email = $("#adminEmail").value.trim();
  const password = $("#adminPassword").value;

  if (!email || !password) {
    toast("Masukkan email dan password.");
    return;
  }

  const button = $("#loginBtn");

  button.disabled = true;
  button.textContent = "Memproses...";

  try {
    const { data, error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error("LOGIN ERROR:", error);
      toast("Login gagal: " + error.message);
      return;
    }

    adminLoggedIn = true;
    $("#adminPassword").value = "";

    await seedDefaultGames();
    await loadPosts();

    openAdmin();
    toast("Berhasil login.");

  } catch (error) {
    console.error(error);
    toast("Kesalahan login: " + error.message);

  } finally {
    button.disabled = false;
    button.textContent = "Masuk ke dashboard ↗";
  }
});

// ==========================================
// LOGOUT
// ==========================================

$("#logoutBtn").addEventListener("click", async () => {
  const { error } = await db.auth.signOut();

  if (error) {
    console.error("LOGOUT ERROR:", error);
    toast("Gagal logout: " + error.message);
    return;
  }

  adminLoggedIn = false;

  $("#adminModal").classList.add("hidden");

  toast("Berhasil keluar.");
});

// ==========================================
// ADD / EDIT GAME
// ==========================================

$("#gameForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (!adminLoggedIn) {
    toast("Silakan login terlebih dahulu.");
    return;
  }

  const id = $("#editId").value;

  const gameData = {
    title: $("#gameName").value.trim(),
    category: $("#gameCategory").value,
    platform: $("#gamePlatform").value.trim(),
    version: $("#gameVersion").value.trim(),
    description: $("#gameDescription").value.trim(),
    image_url: $("#gameImage").value.trim(),
    download_url: $("#gameLink").value.trim()
  };

  if (!gameData.title) {
    toast("Nama game wajib diisi.");
    return;
  }

  const button = $("#saveGame");

  button.disabled = true;
  button.textContent = "Menyimpan...";

  try {
    let result;

    if (id) {
      result = await db
        .from("games")
        .update(gameData)
        .eq("id", id);
    } else {
      result = await db
        .from("games")
        .insert([gameData]);
    }

    if (result.error) {
      console.error("SUPABASE SAVE ERROR:", result.error);

      toast("Gagal: " + result.error.message);
      return;
    }

    const loaded = await loadGames();

    if (!loaded) {
      toast("Game tersimpan, tetapi gagal memuat ulang katalog.");
      return;
    }

    resetForm();
    renderAdminList();

    toast(
      id
        ? "Game berhasil diperbarui."
        : "Game berhasil ditambahkan."
    );

  } catch (error) {
    console.error("SAVE ERROR:", error);

    toast("Kesalahan: " + error.message);

  } finally {
    button.disabled = false;
    button.textContent = id
      ? "Update game ↗"
      : "Simpan game ↗";
  }
});

// ==========================================
// EDIT / DELETE GAME
// ==========================================

$("#adminGameList").addEventListener("click", async event => {

  const edit = event.target.closest("[data-edit]");
  const del = event.target.closest("[data-delete]");

  if (edit) {
    const game = games.find(item =>
      String(item.id) === edit.dataset.edit
    );

    if (!game) return;

    $("#editId").value = game.id;
    $("#gameName").value = game.name;
    $("#gameCategory").value = game.category;
    $("#gamePlatform").value = game.platform;
    $("#gameVersion").value = game.version;
    $("#gameDescription").value = game.description;
    $("#gameImage").value = game.image;
    $("#gameLink").value = game.link;

    $("#saveGame").textContent = "Update game ↗";
    $("#cancelEdit").classList.remove("hidden");

    $("#gameName").focus();
  }

  if (del) {
    const game = games.find(item =>
      String(item.id) === del.dataset.delete
    );

    if (!game) return;

    if (!confirm("Hapus " + game.name + " dari katalog?")) {
      return;
    }

    const { error } = await db
      .from("games")
      .delete()
      .eq("id", game.id);

    if (error) {
      console.error("DELETE ERROR:", error);
      toast("Gagal menghapus: " + error.message);
      return;
    }

    await loadGames();
    renderAdminList();

    toast("Game berhasil dihapus.");
  }
});

$("#cancelEdit").addEventListener("click", resetForm);

// ==========================================
// COMMUNITY POST
// ==========================================

$("#postBtn").addEventListener("click", async () => {
  const content = $("#postInput").value.trim();

  if (!content) {
    toast("Tulis pesan terlebih dahulu.");
    return;
  }

  const { data: sessionData, error: sessionError } =
    await db.auth.getSession();

  if (sessionError || !sessionData.session) {
    toast("Login terlebih dahulu untuk posting.");
    return;
  }

  const username = sessionData.session.user.email
    ? sessionData.session.user.email.split("@")[0]
    : "Player";

  const { error } = await db
    .from("posts")
    .insert([{
      username,
      content
    }]);

  if (error) {
    console.error("POST ERROR:", error);
    toast("Gagal posting: " + error.message);
    return;
  }

  $("#postInput").value = "";

  await loadPosts();

  toast("Postingan berhasil ditambahkan.");
});

// ==========================================
// CATEGORY AND SEARCH
// ==========================================

$("#categoryRow").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");

  if (!button) return;

  activeCategory = button.dataset.category;

  renderCategories();
  renderGames();
});

$("#searchInput").addEventListener("input", renderGames);

$("#gameGrid").addEventListener("click", event => {
  const card = event.target.closest("[data-detail]");

  if (card) {
    openDetail(card.dataset.detail);
  }
});

$("#openSearch").addEventListener("click", () => {
  $("#searchInput").focus();

  $("#library").scrollIntoView({
    behavior: "smooth"
  });
});

$("#filterToggle").addEventListener("click", () => {
  $("#categoryRow").classList.toggle("show");
});

// ==========================================
// MODAL CONTROLS
// ==========================================

$("#adminOpen").addEventListener("click", openAdmin);

$$("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    $("#" + button.dataset.close).classList.add("hidden");
  });
});

$$(".modal-backdrop").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.classList.add("hidden");
    }
  });
});

// ==========================================
// NAVIGATION
// ==========================================

$("#menuBtn").addEventListener("click", () => {
  $(".desktop-nav").classList.toggle("open");
});

$$(".desktop-nav a").forEach(link => {
  link.addEventListener("click", () => {
    $(".desktop-nav").classList.remove("open");
  });
});

document.addEventListener("keydown", event => {
  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "k"
  ) {
    event.preventDefault();

    $("#searchInput").focus();

    $("#library").scrollIntoView({
      behavior: "smooth"
    });
  }

  if (event.key === "Escape") {
    $$(".modal-backdrop").forEach(modal => {
      modal.classList.add("hidden");
    });
  }
});

// ==========================================
// RENDER ALL
// ==========================================

function renderAll() {
  renderCategories();
  renderGames();
  renderPosts();
}

// ==========================================
// INITIALIZE
// ==========================================

async function initialize() {
  $("#year").textContent = new Date().getFullYear();

  try {
    const { data, error } = await db.auth.getSession();

    if (error) {
      throw error;
    }

    adminLoggedIn = !!data.session;

    await loadGames();
    await loadPosts();

    if (adminLoggedIn) {
      await seedDefaultGames();
    }

    renderAll();

    db.auth.onAuthStateChange((event, session) => {
      adminLoggedIn = !!session;

      if (event === "SIGNED_OUT") {
        $("#adminModal").classList.add("hidden");
      }
    });

  } catch (error) {
    console.error("INITIALIZATION ERROR:", error);
    toast("Koneksi gagal: " + error.message);
  }
}

initialize();
