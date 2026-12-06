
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


// ================================================
// 08. 사이트맵 최종 수정일 자동 생성
// ================================================

const { execFileSync } = require("child_process");

const sitePages = [
  {
    url: "/",
    files: ["index.html", "press.js", "reviews.js", "build.js"]
  },
  {
    url: "/cheonggyesan/",
    files: ["cheonggyesan/index.html"]
  },
  {
    url: "/gangnam/",
    files: ["gangnam/index.html"]
  },
  {
    url: "/jigi/",
    files: ["jigi/index.html"]
  },
  {
    url: "/press/",
    files: ["press/index.html", "press.js", "build.js"]
  }
];

function getLastModified(files) {

  try {

    const shallow = execFileSync(
      "git",
      ["rev-parse", "--is-shallow-repository"],
      { cwd: __dirname, encoding: "utf8" }
    ).trim();

    if (shallow === "true") return "";

    return execFileSync(
      "git",
      [
        "log", "-1",
        "--format=%cs",
        "--",
        ...files
      ],
      {
        cwd: __dirname,
        encoding: "utf8"
      }
    ).trim();

  } catch {

    return "";

  }

}

const sitemapXML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitePages.map(page => {

  const lastmod = getLastModified(page.files);

  return `  <url>
    <loc>https://www.cheonggyeforest.com${page.url}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}  </url>`;

}).join("\n")}
</urlset>
`;

fs.writeFileSync(
  path.join(__dirname, "sitemap.xml"),
  sitemapXML,
  "utf8"
);

console.log("사이트맵 자동 생성 완료");


// ================================================
// 09. 공식 홈페이지 RSS 자동 생성
// ================================================

const siteURL = "https://www.cheonggyeforest.com";

function createRSSDate(date) {

  const parsed = new Date(date + "T00:00:00+09:00");

  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toUTCString();

}

const rssItems = pressArticles.slice(0, 30)
  .map(article => {

    const pubDate = createRSSDate(article.date);

    return `
    <item>
      <title>${escapeHTML(article.title)}</title>
      <link>${escapeHTML(article.url)}</link>
      <guid isPermaLink="true">${escapeHTML(article.url)}</guid>
      <description>${escapeHTML(article.summary)}</description>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ""}
      <category>언론 보도</category>
    </item>`;

  }).join("");

const rssXML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>청계숲 공식 홈페이지</title>
    <link>${siteURL}/</link>
    <description>청계숲양대창 청계산본점, 강남직영점, 청계산지기의 공식 소식과 언론 보도</description>
    <language>ko</language>
    <atom:link href="${siteURL}/rss.xml"
               rel="self"
               type="application/rss+xml"/>
    ${rssItems}
  </channel>
</rss>
`;

fs.writeFileSync(
  path.join(__dirname, "rss.xml"),
  rssXML,
  "utf8"
);

console.log("RSS 자동 생성 완료");

console.log("청계숲 홈페이지 빌드 완료");
