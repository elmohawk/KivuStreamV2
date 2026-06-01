
/* =========================
   SUPABASE
========================= */

const supabaseUrl =
"https://exjgejujfxejjlbfizgz.supabase.co";

const supabaseKey =
"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV4amdlanVqZnhlampsYmZpemd6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1MTQzMTQsImV4cCI6MjA5NDA5MDMxNH0.CWUYLk4qJfriIYXWScB7wcHHVTCuz0SGDhWUV3tMR1Y";

const supabaseClient =
supabase.createClient(
  supabaseUrl,
  supabaseKey
);

/* =========================
   STATE
========================= */

window.allMovies = [];
let allMovies = window.allMovies;
let currentMovie = null;
let currentHero = null;

/* =========================
   DOM HELPER
========================= */

const $ = (id) =>
document.getElementById(id);

/* =========================
   LOAD MOVIES
========================= */

async function loadMovies() {

  const { data, error } =
  await supabaseClient
    .from("movies")
    .select("*")
    .order("created_at", {
      ascending: false
    });
 
  if (error) {
    console.error(error);
    return;
  }

  allMovies = data || [];
window.allMovies = data || [];
allMovies = window.allMovies;
  // RENDER EVERYTHING
  renderAll(allMovies);

  // HERO
  initHero(allMovies);

  // PERFORMANCE
  setTimeout(() => {

    enableLazyImages();

    enableCardEffects();

  }, 100);

}

async function loadEpisodes(seriesId){

  const { data, error } =
  await supabaseClient
    .from("episodes")
    .select("*")
    .eq("series_id", seriesId)
    .order("season", { ascending:true })
    .order("episode", { ascending:true });

  if(error){
    console.log(error);
    return;
  }

  const container =
    $("episodes-container");

  if(!container) return;

  if(!data || data.length === 0){

    container.innerHTML = `
      <p class="no-episodes">
        No Episodes Available
      </p>
    `;

    return;
  }

  container.innerHTML =
    data.map(ep => `

      <div class="episode-card">

        <div class="episode-top">

          <span class="episode-badge">
            S${ep.season}
          </span>

          <span class="episode-badge blue">
            EP ${ep.episode}
          </span>

        </div>

        <h4>${ep.title}</h4>

        <div class="episode-actions">

          <button
            class="watch-episode-btn"
            onclick="watchEpisode('${ep.video}')">

            ▶ Watch

          </button>

          <button
            class="download-episode-btn"
            onclick="window.open('${ep.download}')">

            ⬇ Download

          </button>

        </div>

      </div>

    `).join("");

}
/* =========================
   RENDER ALL
========================= */

function renderAll(movies){

  renderPaginatedRow(
    "movies-container",
    movies.filter(m => m.type === "movie")
  );

  renderPaginatedRow(
    "series-container",
    movies.filter(m => m.type === "series")
  );

  renderPaginatedRow(
    "action-container",
    movies.filter(m => m.category === "Action")
  );

  renderPaginatedRow(
    "horror-container",
    movies.filter(m => m.category === "Horror")
  );

  renderPaginatedRow(
    "comedy-container",
    movies.filter(m => m.category === "Comedy")
  );

  renderPaginatedRow(
    "drama-container",
    movies.filter(m => m.category === "Drama")
  );

  renderPaginatedRow(
    "scifi-container",
    movies.filter(m => m.category === "Sci-Fi")
  );

  renderPaginatedRow(
    "highschool-container",
    movies.filter(m => m.category === "HighSchool")
  );

  renderPaginatedRow(
    "animation-container",
    movies.filter(m => m.category === "Animation")
  );

  renderPaginatedRow(
    "recent-slider",
    movies.slice(0,20)
  );

  renderPaginatedRow(
    "updates-container",
    movies.slice(0,15)
  );

}
/* =========================
   RENDER ROW
========================= */

function renderRow(id, items) {

  const container = $(id);

  if (!container) return;

  container.innerHTML = "";

  if (!items || items.length === 0) {

    container.innerHTML =
      "<p>No content</p>";

    return;
  }

  items.forEach(movie => {

    container.appendChild(
      createMovieCard(movie)
    );

  });

}

/* =========================
   CREATE MOVIE CARD
========================= */

function createMovieCard(movie){

  const card = document.createElement("div");

  card.className = "movie-card";

  card.onclick = () => openMovie(movie.id);

  card.innerHTML = `

    <div class="movie-badge ${movie.type === "series" ? "series" : ""}">
      ${movie.type === "series" ? "SERIES" : "MOVIE"}
    </div>

    <img
  src="${movie.image}"
  alt="${movie.title}"
  loading="lazy"
  onerror="this.src='fallback.jpg'"
>

    <div class="movie-overlay">

      <button class="play-btn">
        ▶
      </button>

    </div>

    <div class="movie-info">

      <h3>${movie.title}</h3>

      <p>
        ${truncateText(movie.description || "", 70)}
      </p>

      <div class="movie-meta">

  <span>⭐ ${movie.rating || "8.5"}</span>

  <span>${movie.year || "2026"}</span>

</div>

<div class="translator-tag">

  🎙 ${movie.translator || "KivuStream"}

</div>

  `;

  return card;

}

/* ========================
   HERO SLIDER
========================= */

let heroIndex = 0;
let heroMovies = [];
let heroInterval = null;

function initHero(movies){

  heroMovies = movies || [];
  if(heroMovies.length === 0) return;

  heroIndex = 0;
  currentHero = heroMovies[0];

  renderHero();

  clearInterval(heroInterval);

  heroInterval = setInterval(() => {
    nextHero();
  }, 6000);
}

function renderHero(){

  const hero = document.getElementById("hero-slider");
  if(!hero || !currentHero) return;

  hero.style.backgroundImage =
    `linear-gradient(to right, rgba(0,0,0,.85), rgba(0,0,0,.2)),
     url(${currentHero.banner || currentHero.image})`;

  document.getElementById("hero-title").innerText =
    currentHero.title;

  document.getElementById("hero-description").innerText =
    currentHero.description || "";
}

function nextHero(){

  heroIndex++;

  if(heroIndex >= heroMovies.length){
    heroIndex = 0;
  }

  currentHero = heroMovies[heroIndex];
  renderHero();
}

function prevHero(){

  heroIndex--;

  if(heroIndex < 0){
    heroIndex = heroMovies.length - 1;
  }

  currentHero = heroMovies[heroIndex];

  renderHero();

}

/* =========================
   HERO BUTTONS
========================= */

function watchHero(){

  if(!currentHero) return;

  currentMovie = currentHero;

  watchMovie();

}

function openHeroInfo(){

  if(!currentHero) return;

  openMovie(currentHero.id);

}

function openMovie(id){

  window.location.href =
    `watch.html?id=${id}`;

}

/* =========================
   CLOSE INFO
========================= */

function closeInfo(){

  $("info-modal").style.display =
  "none";

}

/* =========================
   WATCH MOVIE
========================= */

function watchMovie(){

  if(!currentMovie) return;

  $("watch-modal").style.display =
  "flex";

 const player = $("player");

player.pause();
player.removeAttribute("src");
player.load();

player.src = currentMovie.video;

}
function watchEpisode(video){

  $("watch-modal").style.display =
  "flex";

  $("player").src = video;

}

/* =========================
   CLOSE PLAYER
========================= */

function closePlayer(){

  $("watch-modal").style.display = "none";

  const player = $("player");

  player.pause();

  player.src = "";

}

/* =========================
   DOWNLOAD
========================= */

function downloadMovie(){

  if(!currentMovie?.download){
    alert("No download link");
    return;
  }

  window.open(
    currentMovie.download,
    "_blank"
  );

}

/* =========================
   SHARE
========================= */

function shareMovie(){

  if(!currentMovie) return;

  if (navigator.share) {

    navigator.share({
      title: currentMovie.title,
      text: "Watch on KivuStream",
      url: window.location.href
    });

  } else {

    showToast("Sharing not supported");

  }

}

/* =========================
   LIKE
========================= */

async function likeMovie(){

  if(!currentMovie) return;

  await supabaseClient
  .from("likes")
  .insert([
    {
      movie_id: currentMovie.id
    }
  ]);

  alert("❤️ Liked");

}

/* =========================
   COMMENTS
========================= */

async function addComment(){

  const text =
  $("commentInput").value;

  if(!text || !currentMovie) return;

  await supabaseClient
  .from("comments")
  .insert([
    {
      movie_id: currentMovie.id,
      comment:text
    }
  ]);

  $("commentInput").value = "";

  loadComments(currentMovie.id);

}

async function loadComments(movieId){

  const { data } =
  await supabaseClient
  .from("comments")
  .select("*")
  .eq("movie_id", movieId)
  .order("created_at",
  { ascending:false });

  $("comments-list").innerHTML =
(data || [])
.map(c => `
  <p>💬 ${c.comment}</p>
`)
.join("");

}

"use strict";

/* =========================================
   KIVUSTREAM AI SEARCH ENGINE PRO
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const searchInput =
    document.getElementById("search-input");

  if (!searchInput) {
    console.warn("Search input not found");
    return;
  }

  /* =========================
     CREATE SEARCH CONTAINER
  ========================= */

  const searchResults =
    document.createElement("div");

  searchResults.className =
    "search-results";

  document.body.appendChild(searchResults);

  /* =========================
     SEARCH STATE
  ========================= */

  let debounceTimer = null;
  let selectedIndex = -1;

  /* =========================
     ESCAPE HTML
  ========================= */

  function escapeHTML(text = "") {

    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  }

  /* =========================
     HIGHLIGHT TEXT
  ========================= */

  function highlightMatch(text, keyword) {

    if (!keyword) return text;

    const regex =
      new RegExp(`(${keyword})`, "gi");

    return text.replace(
      regex,
      `<span class="search-highlight">$1</span>`
    );

  }

  /* =========================
     HIDE SEARCH
  ========================= */

  function hideSearch() {

    searchResults.style.display = "none";

    selectedIndex = -1;

  }

  /* =========================
     RENDER SEARCH RESULTS
  ========================= */

  function renderResults(results, keyword) {

    searchResults.innerHTML = "";

    /* NO RESULTS */

    if (!results.length) {

      searchResults.innerHTML = `

        <div class="search-empty">

          🎬 No movies found

        </div>

      `;

      searchResults.style.display = "block";

      return;
    }

    /* LIMIT RESULTS */

    results.slice(0, 10).forEach((movie, index) => {

      const card =
        document.createElement("div");

      card.className = "search-card";

      card.dataset.index = index;

      card.innerHTML = `

        <img
          src="${escapeHTML(movie.image || "fallback.jpg")}"
          alt="${escapeHTML(movie.title || "Movie")}"
          loading="lazy"
        >

        <div class="search-info">

          <h4>

            ${highlightMatch(
              escapeHTML(movie.title || "Untitled"),
              keyword
            )}

          </h4>

          <p>

            ${highlightMatch(
              escapeHTML(movie.category || "Movie"),
              keyword
            )}

          </p>

        </div>

      `;

      card.addEventListener("click", () => {

        openMovie(movie.id);

        hideSearch();

      });

      searchResults.appendChild(card);

    });

    searchResults.style.display = "block";

  }

  /* =========================
     SEARCH ENGINE
  ========================= */

  function performSearch(value) {

    const keyword =
      value.toLowerCase().trim();

    if (!keyword) {

      hideSearch();

      return;
    }

    const movies =
      window.allMovies || [];

    const filtered =
      movies.filter(movie => {

        return (

          (movie.title || "")
            .toLowerCase()
            .includes(keyword)

          ||

          (movie.category || "")
            .toLowerCase()
            .includes(keyword)

          ||

          (movie.description || "")
            .toLowerCase()
            .includes(keyword)

        );

      });

    renderResults(filtered, keyword);

  }

  /* =========================
     INPUT SEARCH
  ========================= */

  searchInput.addEventListener("input", e => {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {

      performSearch(e.target.value);

    }, 180);

  });

  /* =========================
     KEYBOARD NAVIGATION
  ========================= */

  searchInput.addEventListener("keydown", e => {

    const cards =
      searchResults.querySelectorAll(".search-card");

    if (!cards.length) return;

    /* DOWN */

    if (e.key === "ArrowDown") {

      e.preventDefault();

      selectedIndex++;

      if (selectedIndex >= cards.length) {
        selectedIndex = 0;
      }

    }

    /* UP */

    else if (e.key === "ArrowUp") {

      e.preventDefault();

      selectedIndex--;

      if (selectedIndex < 0) {
        selectedIndex = cards.length - 1;
      }

    }

    /* ENTER */

    else if (e.key === "Enter") {

      e.preventDefault();

      if (selectedIndex >= 0) {

        cards[selectedIndex].click();

      }

    }

    /* ESC */

    else if (e.key === "Escape") {

      hideSearch();

    }

    cards.forEach(card =>
      card.classList.remove("active")
    );

    if (cards[selectedIndex]) {

      cards[selectedIndex]
        .classList.add("active");

      cards[selectedIndex]
        .scrollIntoView({
          block: "nearest"
        });

    }

  });

  /* =========================
     CLICK OUTSIDE
  ========================= */

  document.addEventListener("click", e => {

    if (
      !e.target.closest(".search-results") &&
      !e.target.closest("#search-input")
    ) {

      hideSearch();

    }

  });

  /* =========================
     AUTO CLOSE MOBILE
  ========================= */

  window.addEventListener("resize", () => {

    if (window.innerWidth < 768) {

      hideSearch();

    }

  });

});

/* =========================
   SUPABASE ADMIN AUTH
========================= */

async function adminLogin() {

  const email =
    document
      .getElementById("admin-email")
      .value
      .trim();

  const password =
    document
      .getElementById("admin-password")
      .value
      .trim();

  const msg =
    document.getElementById("admin-msg");

  /* EMPTY CHECK */

  if (!email || !password) {

    msg.innerHTML = "⚠ Fill all fields";
    msg.style.color = "#ff4d4d";

    return;

  }

  showLoader();

  /* LOGIN */

  const {
    data,
    error
  } = await supabaseClient.auth.signInWithPassword({

    email,
    password

  });

  hideLoader();

  /* ERROR */

  if (error) {

    msg.innerHTML =
      "❌ Invalid email or password";

    msg.style.color = "#ff4d4d";

    console.log(error);

    return;

  }

  /* SUCCESS */

  if (data.user) {

    localStorage.setItem(
      "kivustream_admin",
      "true"
    );

    msg.innerHTML =
      "✅ Welcome IT HAWK";

    msg.style.color = "#00ff99";

    closeAdminLogin();

    openAdminPanel();

    loadDashboardStats();

    showToast("✅ Welcome IT HAWK");

  }

}

/* =========================
   OPEN ADMIN PANEL
========================= */

function openAdminPanel() {

  const panel =
    document.getElementById("admin-panel");

  if (panel) {

    panel.style.display = "block";

  }

  loadManageContent();
  loadDashboardStats();

}

/* =========================
   ADMIN LOGOUT
========================= */

async function adminLogout() {

  /* SUPABASE LOGOUT */

  await supabaseClient
    .auth
    .signOut();

  /* CLEAR STORAGE */

  localStorage.removeItem(
    "kivustream_admin"
  );

  /* HIDE PANEL */

  const panel =
    document.getElementById(
      "admin-panel"
    );

  if(panel){

    panel.style.display = "none";

  }

  /* CLOSE LOGIN */

  closeAdminLogin();

  /* SUCCESS */

  showToast(
    "👋 Logged out"
  );

}
/* =========================
   AUTO HIDE ADMIN PANEL
========================= */

window.addEventListener(

  "DOMContentLoaded",

  () => {

    /* ALWAYS HIDE PANEL */

    const panel =
      document.getElementById(
        "admin-panel"
      );

    if(panel){

      panel.style.display = "none";

    }

    /* CLEAR OLD SESSION */

    localStorage.removeItem(
      "kivustream_admin"
    );

  }

);

/* =========================
   DASHBOARD STATS
========================= */

async function loadDashboardStats() {

  /* MOVIES */

  const { data: movies } =
    await supabaseClient
      .from("movies")
      .select("*");

  /* SERIES */

  const series =
    (movies || []).filter(
      m => m.type === "series"
    );

  /* EPISODES */

  const { data: episodes } =
    await supabaseClient
      .from("episodes")
      .select("*");

  /* UPDATE UI */

  document.getElementById(
    "movies-count"
  ).innerText =
    (movies || []).length;

  document.getElementById(
    "series-count"
  ).innerText =
    series.length;

  document.getElementById(
    "episodes-count"
  ).innerText =
    (episodes || []).length;

}

/* =====================================================
   SERIES SYSTEM (CLEAN PRO VERSION)
===================================================== */

async function loadSeasons(seriesId) {

  const { data } = await supabaseClient
    .from("seasons")
    .select("*")
    .eq("series_id", seriesId);

  const select = $("season-id");

  if (!select) return;

  select.innerHTML = `<option value="">Select Season</option>`;

  (data || []).forEach(season => {

    const option = document.createElement("option");

    option.value = season.season_number;
    option.textContent = "Season " + season.season_number;

    select.appendChild(option);
  });
}

function renderSeasonButtons(seasons, episodes) {

  const container = $("episodes-container");

  if (!container) return;

  const buttonsWrap = document.createElement("div");

  seasons.forEach(season => {

    const btn = document.createElement("button");

    btn.className = "blue-btn";
    btn.innerText = "Season " + season;

    btn.onclick = () => renderEpisodes(season, episodes);

    buttonsWrap.appendChild(btn);
  });

  container.innerHTML = "";
  container.appendChild(buttonsWrap);
}

function renderEpisodes(season, episodes) {

  const container = $("episodes-container");

  if (!container) return;

  const filtered =
    episodes.filter(e => e.season_number == season);

  const grid = document.createElement("div");

  grid.className = "episode-grid";

  filtered.forEach(ep => {

    const card = document.createElement("div");

    card.className = "episode-card";

    card.innerHTML = `
      <h4>${ep.title}</h4>
      <p>Episode ${ep.episode_number}</p>
    `;

    card.onclick = () => playEpisode(ep);

    grid.appendChild(card);
  });

  container.innerHTML = "";
  container.appendChild(grid);
}

function playEpisode(ep) {

  const player = $("player");

  if (!player) return;

  player.src = ep.video_url;
  player.play();
}

/* =========================
   UPLOAD MOVIE
========================= */
async function uploadMovie(){

  const movie = {

    title:
      $("movie-title").value,

    image:
      $("movie-image").value,

    banner:
      $("movie-banner").value,

    video:
      $("movie-video").value,

    download:
      $("movie-download").value,

    description:
      $("movie-description").value,

    category:
      $("movie-category").value,

    type:
      $("movie-type").value,

    translator:
      $("movie-translator").value

  };

  let response;

  if(window.editingMovieId){

    response =
      await supabaseClient
        .from("movies")
        .update(movie)
        .eq(
          "id",
          window.editingMovieId
        );

    showToast("✅ Movie Updated");

    window.editingMovieId = null;

  }

  else{

    response =
      await supabaseClient
        .from("movies")
        .insert([movie]);

    showToast("✅ Movie Uploaded");

  }

  loadManageContent();

}

async function addEpisode() {

  const series_id = document.getElementById("series-id").value;
  const season_id = document.getElementById("season-id").value;
  const episode_number = document.getElementById("episode-number").value;
  const title = document.getElementById("episode-title").value;
  const video_url = document.getElementById("episode-video").value;
  const download_url = document.getElementById("episode-download").value;

  if (!series_id || !season_id) {
    alert("Select series and season");
    return;
  }

  const { error } = await supabaseClient
    .from("episodes")
    .insert([{
      series_id,
      season_id,
      episode_number,
      title,
      video_url,
      download_url
    }]);

  if (error) {
    alert("Error adding episode");
    console.log(error);
  } else {
    alert("Episode added successfully ✔");
  }
}

/* =========================================
   KIVUSTREAM REALTIME ENGINE PRO
========================================= */

/* =========================
   REALTIME CHANNEL
========================= */

const movieChannel =
  supabaseClient.channel(
    "movies-realtime"
  );

/* =========================
   REALTIME LISTENER
========================= */

movieChannel.on(

  "postgres_changes",

  {
    event: "*",
    schema: "public",
    table: "movies"
  },

  async (payload) => {

    console.log(
      "Realtime update:",
      payload
    );

    try {

      /* RELOAD MOVIES */

      await loadMovies();

      /* OPTIONAL TOAST */

      if (
        payload.eventType === "INSERT"
      ) {

        showToast(
          "🎬 New movie uploaded"
        );

      }

      if (
        payload.eventType === "DELETE"
      ) {

        showToast(
          "🗑 Movie removed"
        );

      }

      if (
        payload.eventType === "UPDATE"
      ) {

        showToast(
          "✏ Movie updated"
        );

      }

    }

    catch(error){

      console.error(
        "Realtime Error:",
        error
      );

    }

  }

)

/* =========================
   SUBSCRIBE
========================= */

.subscribe((status) => {

  console.log(
    "Realtime Status:",
    status
  );

});

/* =========================
   AUTO RECONNECT
========================= */

window.addEventListener(

  "online",

  () => {

    console.log(
      "Reconnecting realtime..."
    );

    movieChannel.subscribe();

  }

);

/* =========================
   CLEANUP
========================= */

window.addEventListener(

  "beforeunload",

  async () => {

    await supabaseClient
      .removeChannel(movieChannel);

  }

);

/* =========================
   INIT
========================= */

document.addEventListener(
"DOMContentLoaded",
() => {

  loadMovies();

});

/* =========================
   LOAD MOVIE PAGE
========================= */

async function loadMoviePage() {

  try {

    const urlParams =
      new URLSearchParams(window.location.search);

    const id = urlParams.get("id");

    if (!id) return;

    const { data: movie, error } =
      await supabaseClient
        .from("movies")
        .select("*")
        .eq("id", id)
        .single();

    if (error || !movie) {

      console.error("Movie not found", error);
      return;

    }

    window.currentMovie = movie;

    if ($("movie-title")) {
      $("movie-title").innerText = movie.title;
    }

    if ($("movie-description")) {
      $("movie-description").innerText =
        movie.description || "";
    }

    if ($("movie-banner")) {

      $("movie-banner").style.backgroundImage =
        `url(${movie.banner || movie.image || ''})`;

    }

    if (movie.type === "series") {
      loadEpisodes(movie.id);
    }

  } catch (err) {

    console.error(
      "loadMoviePage error:",
      err
    );

  }

}

/* AUTO LOAD */
loadMoviePage();

/* =========================
   PERFORMANCE ENGINE
========================= */

const imageObserver = new IntersectionObserver((entries) => {

  entries.forEach(entry => {

    if(entry.isIntersecting){

      const img = entry.target;

      img.src = img.dataset.src;

      img.onload = () => {
        img.classList.add("loaded");
      };

      imageObserver.unobserve(img);

    }

  });

});

/* =========================
   APPLY LAZY LOADING
========================= */

function enableLazyImages(){

  document.querySelectorAll("img").forEach(img => {

    if(img.dataset.src){

      imageObserver.observe(img);

    }

  });

}

/* =========================
   NETFLIX CARD EFFECT
========================= */

function enableCardEffects(){

  document.querySelectorAll(".movie-card").forEach(card => {

    card.addEventListener("mousemove", e => {

      const rect = card.getBoundingClientRect();

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const rotateY =
        ((x / rect.width) - 0.5) * 10;

      const rotateX =
        ((y / rect.height) - 0.5) * -10;

      card.style.transform = `
        perspective(1000px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        scale(1.04)
      `;

    });

    card.addEventListener("mouseleave", () => {

      card.style.transform = "";

    });

  });

}

/* =========================
   SAVE CONTINUE WATCHING
========================= */

function saveContinueWatching(movie){

  let watching =
    JSON.parse(
      localStorage.getItem("continueWatching")
    ) || [];

  const exists =
    watching.find(x => x.id == movie.id);

  watching =
watching.filter(x => x.id != movie.id);

watching.unshift(movie);

  watching = watching.slice(0, 12);

  localStorage.setItem(
    "continueWatching",
    JSON.stringify(watching)
  );

}

/* =========================
   RENDER CONTINUE WATCHING
========================= */

function renderContinueWatching(){

  const container =
    $("continue-container");

  if(!container) return;

  const watching =
    JSON.parse(
      localStorage.getItem("continueWatching")
    ) || [];

  container.innerHTML = "";

  watching.forEach(movie => {

    container.innerHTML += `

      <div class="movie-card"
           onclick="openMovie('${movie.id}')">

        <img
          data-src="${movie.image}"
          alt="${movie.title}"
        >

        <div class="movie-info">

          <h3>${movie.title}</h3>

          <p>
            Continue Watching
          </p>

        </div>

      </div>

    `;

  });

  enableLazyImages();

}

/* =========================
   MOBILE SWIPE HERO
========================= */

let touchStartX = 0;
let touchEndX = 0;

const heroSlider =
  document.getElementById("hero-slider");

if(heroSlider){

  heroSlider.addEventListener(
    "touchstart",
    e => {

      touchStartX =
        e.changedTouches[0].screenX;

    },
    { passive:true }
  );

  heroSlider.addEventListener(
    "touchend",
    e => {

      touchEndX =
        e.changedTouches[0].screenX;

      handleHeroSwipe();

    },
    { passive:true }
  );

}

function handleHeroSwipe(){

  if(touchEndX < touchStartX - 50){

    nextHero();

  }

  if(touchEndX > touchStartX + 50){

    prevHero();

  }

}

/* =========================
   SMART IMAGE PRELOAD
========================= */

function preloadHeroImages(){

  if(!heroMovies) return;

  heroMovies.forEach(movie => {

    const img = new Image();

    img.src =
      movie.banner || movie.image;

  });

}

/* =========================
   AUTO INIT
========================= */

window.addEventListener("load", () => {

  preloadHeroImages();

  enableLazyImages();

  enableCardEffects();

  renderContinueWatching();

});

/* =========================
   SAVE WHEN WATCHING
========================= */

const oldWatchMovie = watchMovie;

watchMovie = function(){

  if(currentMovie){

    saveContinueWatching(currentMovie);

  }

  oldWatchMovie();

};

function truncateText(text, max){

  if(text.length <= max) return text;

  return text.substring(0, max) + "...";

}

/* =========================
   LOAD MANAGE CONTENT
========================= */

async function loadManageContent(){

  const search =
    document
      .getElementById(
        "manage-search"
      )
      .value
      .toLowerCase();

  const container =
    document.getElementById(
      "manage-content-list"
    );

  const { data, error } =
    await supabaseClient
      .from("movies")
      .select("*")
      .order("created_at", {
        ascending:false
      });

  if(error){

    console.log(error);

    return;

  }

  let filtered =
    data.filter(movie => {

      return (
        movie.title
          .toLowerCase()
          .includes(search)
      );

    });

  container.innerHTML =
    filtered.map(movie => `

      <div class="manage-card">

        <img
          src="${movie.image}"
        >

        <div class="manage-info">

          <h4>
            ${movie.title}
          </h4>

          <p>
            ${movie.category}
          </p>

          <div class="manage-actions">

            <button
              class="edit-btn"
              onclick="editMovie('${movie.id}')"
            >

              ✏ Edit

            </button>

            <button
              class="delete-btn"
              onclick="deleteMovie('${movie.id}')"
            >

              🗑 Delete

            </button>

          </div>

        </div>

      </div>

    `).join("");

}

/* =========================
   DELETE MOVIE
========================= */

async function deleteMovie(id){

  const confirmDelete =
    confirm(
      "Delete this content?"
    );

  if(!confirmDelete) return;

  const { error } =
    await supabaseClient
      .from("movies")
      .delete()
      .eq("id", id);

  if(error){

    alert(error.message);

    return;

  }

  loadManageContent();

}

/* =========================
   EDIT MOVIE
========================= */

async function editMovie(id){

  const { data, error } =
    await supabaseClient
      .from("movies")
      .select("*")
      .eq("id", id)
      .single();

  if(error){

    return;

  }

  document.getElementById(
    "movie-title"
  ).value = data.title;

  document.getElementById(
    "movie-image"
  ).value = data.image;

  document.getElementById(
    "movie-banner"
  ).value = data.banner;

  document.getElementById(
    "movie-video"
  ).value = data.video;

  document.getElementById(
    "movie-download"
  ).value = data.download;

  document.getElementById(
    "movie-description"
  ).value = data.description;

  document.getElementById(
    "movie-category"
  ).value = data.category;

  document.getElementById(
    "movie-type"
  ).value = data.type;

  window.editingMovieId = id;

  window.scrollTo({
    top:0,
    behavior:"smooth"
  });

}

document.addEventListener("DOMContentLoaded", () => {

  const loader = document.getElementById("loader");

  if (!loader) {
    console.warn("Loader not found");
    return;
  }

  // smooth fade out
  setTimeout(() => {

    loader.style.opacity = "0";
    loader.style.transition = "opacity 0.3s ease";

    setTimeout(() => {
      loader.style.display = "none";
    }, 300);

  }, 800);

});

document.querySelectorAll(".navbar a")
.forEach(link=>{

  link.addEventListener("click",()=>{

    document
    .querySelectorAll(".navbar a")
    .forEach(l=>l.classList.remove("active"));

    link.classList.add("active");

  });

});

function toggleMobileMenu(){

  document
    .querySelector(".navbar")
    .classList.toggle("show");

}

/* SMOOTH SCROLL */

document
.querySelectorAll('a[href^="#"]')
.forEach(anchor => {

  anchor.addEventListener("click", function(e){

    e.preventDefault();

    const target =
      document.querySelector(
        this.getAttribute("href")
      );

    if(target){

      target.scrollIntoView({
        behavior:"smooth"
      });

    }

  });

});

/* =========================================
   KIVUSTREAM PRO ADMIN SYSTEM
========================================= */

/* =========================
   PRO TOAST
========================= */

function showToast(message,type="success"){

  let toast = document.createElement("div");

  toast.className =
    `toast show ${type}`;

  toast.innerHTML = message;

  document.body.appendChild(toast);

  setTimeout(()=>{

    toast.classList.remove("show");

    setTimeout(()=>{
      toast.remove();
    },300);

  },3000);

}

/* =========================
   LOADER
========================= */

function showLoader(){

  const loader = $("loader");

  if(loader){
    loader.classList.remove("hide");
  }

}

function hideLoader(){

  const loader = $("loader");

  if(loader){
    loader.classList.add("hide");
  }

}

/* =========================
   ADMIN LOGIN CONTROL (UPGRADED)
========================= */

function openAdminLogin() {
  const modal = document.getElementById("admin-login");
  if (modal) {
    modal.style.display = "flex";
    modal.classList.add("show"); // optional for animation
  }
}

function closeAdminLogin() {
  const modal = document.getElementById("admin-login");
  if (modal) {
    modal.style.display = "none";
    modal.classList.remove("show");
  }
}

/* OPTIONAL: close when clicking outside box */
window.addEventListener("click", function (e) {
  const modal = document.getElementById("admin-login");

  if (e.target === modal) {
    closeAdminLogin();
  }
});

/* OPTIONAL: ESC key closes modal */
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeAdminLogin();
  }
});
  

/* =========================
   LOGO UPLOAD SYSTEM
========================= */

let selectedLogo = null;

/* =========================
   PREVIEW LOGO
========================= */

document
.getElementById("logoFile")
.addEventListener("change", function(e){

  const file = e.target.files[0];

  if(!file) return;

  /* VALIDATION */

  if(!file.type.startsWith("image/")){

    showToast(
      "❌ Invalid image",
      "error"
    );

    return;

  }

  const reader = new FileReader();

  reader.onload = function(event){

    selectedLogo = event.target.result;

    document.getElementById(
      "site-logo"
    ).src = selectedLogo;

  };

  reader.readAsDataURL(file);

});

/* =========================
   SAVE LOGO
========================= */

function saveLogo(){

  if(!selectedLogo){

    showToast(
      "⚠ Select logo first",
      "error"
    );

    return;

  }

  /* SAVE LOCAL */

  localStorage.setItem(
    "kivustream_logo",
    selectedLogo
  );

  /* UPDATE WEBSITE */

  document
  .querySelectorAll(".site-logo")
  .forEach(img => {

    img.src = selectedLogo;

  });

  showToast(
    "✅ Logo Updated"
  );

}

/* =========================
   LOAD SAVED LOGO
========================= */

window.addEventListener("DOMContentLoaded", () => {

  const savedLogo =
    localStorage.getItem(
      "kivustream_logo"
    );

  if(savedLogo){

    /* ADMIN PREVIEW */

    const adminLogo =
      document.getElementById(
        "site-logo"
      );

    if(adminLogo){

      adminLogo.src = savedLogo;

    }

    /* WEBSITE LOGOS */

    document
    .querySelectorAll(".site-logo")
    .forEach(img => {

      img.src = savedLogo;

    });

  }

});


/* =========================
   ADMIN SECTION SWITCHER
========================= */

function showAdminSection(id){

  /* REMOVE ACTIVE */

  document
  .querySelectorAll(".admin-section")
  .forEach(section => {

    section.classList.remove(
      "active-section"
    );

  });

  document
  .querySelectorAll(".admin-tab")
  .forEach(tab => {

    tab.classList.remove(
      "active"
    );

  });

  /* SHOW CURRENT */

  document
  .getElementById(id)
  .classList.add(
    "active-section"
  );

  /* ACTIVE BUTTON */

  event.target.classList.add(
    "active"
  );

}

/* =========================
   LIVE IMAGE PREVIEW
========================= */

function setupImagePreview(inputId, previewId){

  const input =
    document.getElementById(inputId);

  const preview =
    document.getElementById(previewId);

  if(!input || !preview) return;

  input.addEventListener("input", () => {

    const url = input.value.trim();

    if(url){

      preview.src = url;
      preview.style.display = "block";

    }

    else{

      preview.style.display = "none";

    }

  });

}

/* AUTO INIT */

document.addEventListener(
  "DOMContentLoaded",
  () => {

    setupImagePreview(
      "movie-image",
      "poster-preview"
    );

    setupImagePreview(
      "movie-banner",
      "banner-preview"
    );

  }
);

/* =========================
   PAGINATION ENGINE
========================= */

const ITEMS_PER_PAGE = 10;

const sectionPages = {};

/* =========================
   PAGINATED RENDER
========================= */

function renderPaginatedRow(
  id,
  items
){

  const container = $(id);

  if(!container) return;

  if(!sectionPages[id]){
    sectionPages[id] = 1;
  }

  const currentPage =
    sectionPages[id];

  const start =
    (currentPage - 1) *
    ITEMS_PER_PAGE;

  const end =
    start + ITEMS_PER_PAGE;

  const paginatedItems =
    items.slice(start, end);

  container.innerHTML = "";

  paginatedItems.forEach(movie => {

    container.appendChild(
      createMovieCard(movie)
    );

  });

  renderPagination(
    id,
    items.length
  );

}

/* =========================
   PAGINATION BUTTONS
========================= */

function renderPagination(
  id,
  totalItems
){

  const container = $(id);

  const totalPages =
    Math.ceil(
      totalItems / ITEMS_PER_PAGE
    );

  if(totalPages <= 1) return;

  const pagination =
    document.createElement("div");

  pagination.className =
    "pagination";

  pagination.innerHTML += `

    <button
      onclick="changePage('${id}', -1)">

      ◀ Prev

    </button>

  `;

  for(
    let i = 1;
    i <= totalPages;
    i++
  ){

    pagination.innerHTML += `

      <button
        class="${
          sectionPages[id] === i
          ? "active-page"
          : ""
        }"
        onclick="goToPage('${id}', ${i})">

        ${i}

      </button>

    `;

  }

  pagination.innerHTML += `

    <button
      onclick="changePage('${id}', 1)">

      Next ▶

    </button>

  `;

  container.appendChild(
    pagination
  );

}

/* =========================
   CHANGE PAGE
========================= */

function changePage(id, dir){

  sectionPages[id] += dir;

  if(sectionPages[id] < 1){
    sectionPages[id] = 1;
  }

  renderAll(allMovies);

}

/* =========================
   GO TO PAGE
========================= */

function goToPage(id, page){

  sectionPages[id] = page;

  renderAll(allMovies);

}

/* =========================
   FULL PAGE MOVIE LOADER
========================= */

async function loadMoviePage(){

  const params =
    new URLSearchParams(
      window.location.search
    );

  const id = params.get("id");

  if(!id) return;

  const { data: movie, error } =
    await supabaseClient
      .from("movies")
      .select("*")
      .eq("id", id)
      .single();

  if(error || !movie){

    console.log(error);

    return;
  }

  currentMovie = movie;

  /* TITLE */

  $("movie-title").innerText =
    movie.title;

  /* DESCRIPTION */

  $("movie-description").innerText =
    movie.description || "";

  /* CATEGORY */

  $("movie-category").innerText =
    movie.category || "Movie";

  /* TRANSLATOR */

  $("movie-translator").innerText =
    movie.translator || "KivuStream";

  /* BANNER */

  $("movie-banner").style.backgroundImage = `
    linear-gradient(
      to top,
      rgba(0,0,0,.95),
      rgba(0,0,0,.3)
    ),
    url(${movie.banner || movie.image})
  `;

  /* WATCH */

  $("watch-btn").onclick = () => {

    const player = $("player");

    player.src = movie.video;

    player.play();

    player.scrollIntoView({
      behavior:"smooth"
    });

  };

  /* DOWNLOAD */

  $("download-btn").onclick = () => {

    if(movie.download){

      window.open(
        movie.download,
        "_blank"
      );

    }

  };

  /* LOAD COMMENTS */

  loadComments(movie.id);

  /* LOAD EPISODES */

  if(movie.type === "series"){

    loadEpisodes(movie.id);

  }

}

/* AUTO LOAD PAGE */

if(
  window.location.pathname
  .includes("watch.html")
){

  loadMoviePage();

}


/* =========================
   UPLOAD TO SUPABASE
========================= */

async function uploadImageToSupabase(
  file,
  bucket
){

  if(!file) return null;

 const fileName =
  `${bucket}/${crypto.randomUUID()}-${file.name}`;
  
  const { error } =
    await supabaseClient
      .storage
      .from(bucket)
      .upload(fileName, file);

  if(error){

    console.error(error);

    showToast(
      "❌ Upload failed"
    );

    return null;

  }

  const { data } =
    supabaseClient
      .storage
      .from(bucket)
      .getPublicUrl(fileName);

  return data.publicUrl;

}