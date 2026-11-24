
// ==================================================
// 청계숲 공식 홈페이지 언론 보도 관리
// CHEONGGYEFOREST PRESS & MEDIA
// ==================================================

// 새로운 기사가 발행되면 아래 목록에 추가합니다.
// 날짜 형식: YYYY-MM-DD
// 최신 기사순으로 자동 정렬합니다.

const pressArticles = [

  // ================================================
  // 언론 보도 01
  // ================================================

  {
    title: "청계숲양대창, 연말 송년회 맞춤형 예약 서비스 운영",
    media: "이투뉴스",
    reporter: "이재욱 기자",
    date: "2026-11-19",
    image: "https://cdn.e2news.com/news/photo/202611/336283_234572_103.jpeg",
    summary: "청계숲양대창 강남직영점이 기업 송년회와 직장인 회식을 위한 맞춤형 예약 서비스를 운영한다. 4~20인 독립형 프라이빗 룸과 삼성 에어드레서, 개별 술냉장고 및 직원 구이 서비스를 제공한다.",
    url: "https://www.e2news.com/news/articleView.html?idxno=336283"
  },

  // ================================================
  // 언론 보도 02
  // ================================================

  {
    title: "‘청계숲양대창’, 2024 한국브랜드 소비자평가 대상 외식업 '양대창 구이' 부문 우수기업 선정",
    media: "한국목재신문",
    reporter: "이지민 기자",
    date: "2024-10-24",
    image: "https://cdn.woodkorea.co.kr/news/photo/202410/81707_93680_4617.jpg",
    summary: "청계숲양대창이 2024 한국브랜드 소비자평가 대상 외식업 양대창 구이 부문 우수기업으로 선정됐다. 삼성 에어드레서, 개별 술냉장고, 네컷사진 포토부스 등 고객 편의시설과 서비스가 소개됐다.",
    url: "https://www.woodkorea.co.kr/news/articleView.html?idxno=81707"
  }

];

// ==================================================
// 최신 언론 보도 순서대로 자동 정렬
// ==================================================

pressArticles.sort(
  (a, b) => b.date.localeCompare(a.date)
);


// ==================================================
// 언론 보도 카드 자동 생성
// ==================================================

function renderPressArticles() {

  const pressGrid = document.getElementById("pressGrid");

  if (!pressGrid) return;

  // 메인 페이지는 최신 3개, 전체 페이지는 모든 기사
  const isArchive = pressGrid.dataset.mode === "all";

  const articles = isArchive
    ? pressArticles
    : pressArticles.slice(0, 3);

  pressGrid.innerHTML = articles.map(article => `
    <article class="press-card">

      <img
        class="press-image"
        src="${article.image}"
        alt="${article.title}"
        loading="lazy"
      >

      <div class="press-content">

        <div class="press-brand">
          ${article.media}
        </div>

        <h3>${article.title}</h3>

        <p class="press-summary">
          ${article.summary}
        </p>

        <div class="press-meta">
          ${article.media} · ${article.reporter}<br>
          <time datetime="${article.date}">
            ${article.date.replace(/-/g, ".")}
          </time>
        </div>

        <a
          class="press-link"
          href="${article.url}"
          target="_blank"
          rel="noopener noreferrer"
        >
          기사 원문 보기 ↗
        </a>

      </div>

    </article>
  `).join("");

}

document.addEventListener(
  "DOMContentLoaded",
  renderPressArticles
);
