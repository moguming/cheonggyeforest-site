
// ================================================
// 청계숲 공식 홈페이지 고객 리뷰
// ================================================


// ================================================
// 청계숲 공식 홈페이지 고객 리뷰 관리
// ================================================

const customerReviews = [
  {
    "store": "청계숲양대창 청계산본점",
    "date": "",
    "text": "고객 리뷰 원문",
    "source": "네이버 영수증 리뷰",
    "url": ""
  },
  {
    "store": "청계숲양대창 강남직영점",
    "date": "",
    "text": "고객 리뷰 원문",
    "source": "네이버 영수증 리뷰",
    "url": ""
  },
  {
    "store": "청계산지기",
    "date": "",
    "text": "고객 리뷰 원문",
    "source": "네이버 영수증 리뷰",
    "url": ""
  },
  {
    "store": "청계숲양대창 강남직영점",
    "date": "2026-12-04",
    "text": "강남역 맛집으로 유명한 청계숲양대창!\n오늘 먹은 보양양곰탕이 정말 맛있었어요!\n국물이 깊고 진하며 부드러운 고기도 푸짐하게 들어 있었어요. 앞으로 강남역 회식, 식사는 여기만 오려구요\n추운날씨에 몸을 따뜻하게 녹여주는 최고의 한 끼였어요! ",
    "source": "네이버 영수증 리뷰",
    "url": "https://m.place.naver.com/my/review/6b122ffde9aa7cf3f9bbabe0"
  }
];



// ================================================
// 고객 리뷰 카드 생성
// ================================================

function escapeReviewHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createReviewCards(reviews) {

  return reviews.map(review => {

    const url = String(review.url || "").trim();

    const hasLink =
      /^https:\/\/([a-z0-9-]+\.)*(naver\.com|naver\.me)(\/|$)/i.test(url);

    const tag = hasLink ? "a" : "article";

    const link = hasLink
      ? `href="${escapeReviewHTML(url)}"
         target="_blank"
         rel="noopener noreferrer"`
      : "";

    return `

      <${tag} class="review-card" ${link}>

        <div class="review-verified">
          <span class="review-naver">N</span>
          ${escapeReviewHTML(review.source)}
        </div>

        <div class="review-store">
          ${escapeReviewHTML(review.store)}
        </div>

        <div class="review-text">
          ${escapeReviewHTML(review.text)}
        </div>

        <div class="review-date">
          ${escapeReviewHTML(review.date)}
        </div>

        ${hasLink ? `
          <div class="review-link">
            네이버 리뷰 보기 ↗
          </div>
        ` : ""}

      </${tag}>

    `;

  }).join("");

}

function createReviewGroups() {

  const reviews = customerReviews.filter(
    review => review.text && review.text.trim()
  );

  if (!reviews.length) return "";

  const cards = createReviewCards(reviews);

  return `
    <div class="review-group">
      ${cards}
    </div>

    <div class="review-group" aria-hidden="true">
      ${cards}
    </div>
  `;

}

if (typeof document !== "undefined") {

  document.addEventListener("DOMContentLoaded", () => {

    const track = document.getElementById("reviewTrack");

    if (!track || track.children.length) return;

    track.innerHTML = createReviewGroups();

  });

}
