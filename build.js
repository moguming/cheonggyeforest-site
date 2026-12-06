
// ==================================================
// 청계숲 공식 홈페이지
// 언론 보도 정적 HTML 자동 생성
// SEO / AEO / GEO
// ==================================================

const fs = require("fs");
const path = require("path");
const vm = require("vm");

// 01. 언론 보도 데이터 불러오기

const pressSource = fs.readFileSync(
  path.join(__dirname, "press.js"),
  "utf8"
);

const articles = vm.runInNewContext(
  pressSource + "\nJSON.stringify(pressArticles);",
  {
    document: {
      addEventListener() {}
    }
  }
);

const pressArticles = JSON.parse(articles);

pressArticles.sort(
  (a, b) => b.date.localeCompare(a.date)
);

// 02. HTML 특수문자 처리

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// 03. 언론 보도 카드 자동 생성

function createPressCards(articles) {

  return articles.map(article => `

    <article class="press-card">

      <img
        class="press-image"
        src="${escapeHTML(article.image)}"
        alt="${escapeHTML(article.title)}"
        loading="lazy"
      >

      <div class="press-content">

        <div class="press-brand">
          ${escapeHTML(article.media)}
        </div>

        <h3>${escapeHTML(article.title)}</h3>

        <p class="press-summary">
          ${escapeHTML(article.summary)}
        </p>

        <div class="press-meta">
          ${escapeHTML(article.media)} ·
          ${escapeHTML(article.reporter)}
          <br>
          <time datetime="${escapeHTML(article.date)}">
            ${escapeHTML(article.date.replace(/-/g, "."))}
          </time>
        </div>

        <a
          class="press-link"
          href="${escapeHTML(article.url)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          기사 원문 보기 ↗
        </a>

      </div>

    </article>

  `).join("");

}

// 04. HTML 파일에 기사 자동 삽입

function updatePage(file, articles) {

  const filePath = path.join(__dirname, file);

  let html = fs.readFileSync(filePath, "utf8");

  const pattern =
    /(<div\b[^>]*\bid=["']pressGrid["'][^>]*>)\s*(<\/div>)/;

  if (!pattern.test(html)) {
    throw new Error(
      "pressGrid 영역을 찾을 수 없습니다: " + file
    );
  }

  html = html.replace(
    pattern,
    (_, opening, closing) =>
      opening + "\n" +
      createPressCards(articles) +
      "\n" + closing
  );

  fs.writeFileSync(filePath, html, "utf8");

  console.log("언론 보도 생성 완료: " + file);

}

// 05. 메인 홈페이지 최신 기사 3개

updatePage(
  "index.html",
  pressArticles.slice(0, 3)
);

// 06. 전체 언론 보도 페이지

updatePage(
  "press/index.html",
  pressArticles
);


// ================================================
// 07. 고객 리뷰 정적 HTML 자동 생성
// ================================================

const reviewSource = fs.readFileSync(
  path.join(__dirname, "reviews.js"),
  "utf8"
);

const reviewHTML = vm.runInNewContext(
  reviewSource + "\ncreateReviewGroups();",
  {}
);

const reviewPagePath = path.join(
  __dirname,
  "index.html"
);

let reviewPageHTML = fs.readFileSync(
  reviewPagePath,
  "utf8"
);

const reviewPattern =
  /(<div\b[^>]*\bid=["']reviewTrack["'][^>]*>)\s*(<\/div>)/;

if (!reviewPattern.test(reviewPageHTML)) {

  throw new Error(
    "reviewTrack 영역을 찾을 수 없습니다."
  );

}

reviewPageHTML = reviewPageHTML.replace(
  reviewPattern,
  (_, opening, closing) =>
    opening + "\n" +
    reviewHTML +
    "\n" + closing
);

fs.writeFileSync(
  reviewPagePath,
  reviewPageHTML,
  "utf8"
);

console.log("고객 리뷰 정적 HTML 생성 완료");

console.log("청계숲 홈페이지 빌드 완료");
