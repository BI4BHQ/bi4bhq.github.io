(function () {
  "use strict";

  const manifestUrl = "assets/articles/manifest.json";
  const list = document.getElementById("article-list");

  if (!list) return;

  let articles = [];

  let currentLanguage =
    localStorage.getItem("bi4bhq-language") || "en";

  if (!["zh", "en", "it"].includes(currentLanguage)) {
    currentLanguage = "zh";
  }

  function getPublishedArticles() {
    return articles
      .filter(article =>
        article &&
        article.status === "published" &&
        typeof article.title === "string"
      )
      .sort((a, b) =>
        String(b.date || "").localeCompare(String(a.date || ""))
      );
  }

  function applyTranslations() {
    const published = getPublishedArticles();

    const cards = Array.from(
      list.querySelectorAll(".article-card")
    );

    cards.forEach((card, index) => {
      if (card.dataset.renderedLanguage === currentLanguage) {
        return;
      }

      const article = published[index];

      if (!article) return;

      const title = card.querySelector("h3");
      const body = card.querySelector(".article-body");

      if (!title || !body) return;

      let translatedTitle = article.title;
      let translatedBody = article.body;

      if (currentLanguage === "en") {
        translatedTitle = article.title_en || article.title;
        translatedBody = article.body_en || article.body;
      }

      if (currentLanguage === "it") {
        translatedTitle = article.title_it || article.title;
        translatedBody = article.body_it || article.body;
      }

      title.textContent = translatedTitle;

      card.dataset.renderedLanguage = currentLanguage;

      if (typeof window.cleanArticleBody === "function") {
        body.replaceChildren(
          window.cleanArticleBody(translatedBody)
        );
      } else {
        body.textContent = translatedBody || "";
      }
    });
  }

  async function loadManifest() {
    try {
      const response = await fetch(
        manifestUrl + "?v=" + Date.now(),
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Article manifest unavailable");
      }

      articles = await response.json();

      applyTranslations();

    } catch (error) {
      console.error(
        "Article language loading failed:",
        error
      );
    }
  }

  const switcher = document.getElementById(
    "bi4bhq-language-switcher"
  );

  if (switcher) {
    switcher.addEventListener("click", function (event) {
      const button = event.target.closest(
        "button[data-lang]"
      );

      if (!button) return;

      currentLanguage = button.dataset.lang;

      applyTranslations();
    });
  }

  const observer = new MutationObserver(function () {
    applyTranslations();
  });

  observer.observe(list, {
    childList: true,
    subtree: true
  });

  loadManifest();

})();
