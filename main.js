const API_KEY = "cf59e34cacdc2a08f9d1e21828d0e4b8";
const API_URL = `https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}&language=ko-KR&page=10`;
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

const statusEl = document.getElementById("status");
const gridEl = document.getElementById("movie-grid");
const countEl = document.getElementById("movie-count");

let masonryInstance = null;

function showStatus(message, isError = false) {
  statusEl.hidden = false;
  statusEl.classList.toggle("movies__status--error", isError);
  statusEl.innerHTML = `<p>${message}</p>`;
}

function hideStatus() {
  statusEl.hidden = true;
}

function formatDate(dateStr) {
  if (!dateStr) return "개봉일 미정";
  const date = new Date(dateStr);
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function truncateText(text, maxLength = 160) {
  if (!text) return "줄거리 정보가 없습니다.";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trim()}…`;
}

function createMovieCard(movie) {
  const item = document.createElement("article");
  item.className = "grid-item movie-card";

  const posterHtml = movie.poster_path
    ? `<img class="movie-card__poster" src="${IMAGE_BASE}${movie.poster_path}" alt="${movie.title} 포스터" loading="lazy">`
    : `<div class="movie-card__no-poster">포스터 없음</div>`;

  item.innerHTML = `
    <div class="movie-card__poster-wrap">
      ${posterHtml}
      <span class="movie-card__rating">${movie.vote_average.toFixed(1)}</span>
    </div>
    <div class="movie-card__body">
      <h3 class="movie-card__title">${movie.title}</h3>
      <p class="movie-card__date">${formatDate(movie.release_date)}</p>
      <p class="movie-card__overview">${truncateText(movie.overview)}</p>
    </div>
  `;

  return item;
}

function initMasonry() {
  if (masonryInstance) {
    masonryInstance.destroy();
  }

  masonryInstance = new Masonry(gridEl, {
    itemSelector: ".grid-item",
    columnWidth: ".grid-sizer",
    percentPosition: true,
    transitionDuration: "0.3s",
  });

  imagesLoaded(gridEl, () => {
    masonryInstance.layout();
  });
}

async function fetchMovies() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`API 요청 실패 (${response.status})`);
    }

    const data = await response.json();
    const movies = data.results ?? [];

    if (movies.length === 0) {
      showStatus("상영 중인 영화가 없습니다.");
      return;
    }

    hideStatus();
    gridEl.hidden = false;

    movies.forEach((movie) => {
      gridEl.appendChild(createMovieCard(movie));
    });

    countEl.textContent = `${movies.length}편`;
    countEl.hidden = false;

    initMasonry();
  } catch (error) {
    showStatus(`영화를 불러오지 못했습니다. ${error.message}`, true);
  }
}

fetchMovies();
