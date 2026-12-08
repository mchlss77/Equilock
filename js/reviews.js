/* EQUILOCK — відгуки на головній (index.html, en/index.html) з data.json.

   ЯК ПРАЦЮЄ
   1. loadReviews() — async-функція: await fetch(url) чекає відповідь сервера,
      await response.json() — розбір тіла як JSON. Поки чекаємо, сторінка не блокується.
   2. fetch відхиляє проміс лише при мережевій помилці; 404 чи 500 — це «успішна» відповідь,
      тому статус перевіряємо вручну (response.ok) і кидаємо помилку самі.
   3. Дані перевіряються (isReview): битий або неповний запис не потрапляє на сторінку.
   4. Розмітка будується через createElement + textContent, а не innerHTML з даними:
      текст із JSON ніколи не виконається як HTML (захист від XSS).
   5. Помилка (немає мережі, 404, зламаний JSON, таймаут 8 с) — у try/catch:
      замість відгуків текст помилки і кнопка «Спробувати ще», яка запускає завантаження знову. */
(() => {
  const list = document.querySelector("[data-reviews]");
  const status = document.querySelector("[data-reviews-status]");
  if (!list || !status) return;

  const lang = document.documentElement.lang.startsWith("en") ? "en" : "uk";
  const T = {
    uk: {
      loading: "Завантаження відгуків…",
      error: "Не вдалося завантажити відгуки.",
      retry: "Спробувати ще",
      empty: "Відгуків поки немає.",
      rating: (n) => `Оцінка: ${n} з 5`,
      protected: "Захищено",
    },
    en: {
      loading: "Loading reviews…",
      error: "Could not load reviews.",
      retry: "Try again",
      empty: "No reviews yet.",
      rating: (n) => `Rating: ${n} out of 5`,
      protected: "Protected",
    },
  }[lang];
  const number = new Intl.NumberFormat(lang === "en" ? "en-US" : "uk-UA");
  const TIMEOUT_MS = 8000;

  // Мінімальна перевірка запису з JSON
  const isReview = (r) =>
    r &&
    Number.isInteger(r.rating) &&
    r.rating >= 1 &&
    r.rating <= 5 &&
    Number.isFinite(r.protectedUsdt) &&
    r[lang] &&
    ["name", "role", "text"].every((key) => typeof r[lang][key] === "string" && r[lang][key].trim());

  // Маленький помічник: тег + класи + текст
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  // Та сама розмітка й класи, що були в HTML до винесення в data.json
  const renderReview = (review) => {
    const { name, role, text } = review[lang];
    const li = el("li");
    const figure = el(
      "figure",
      "flex flex-col h-full p-5 text-sm rounded-card border border-line bg-surface transition duration-200 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0",
    );

    const stars = el("p", "text-xs text-primary");
    const starIcons = el("span", "inline-flex gap-0.5");
    starIcons.setAttribute("aria-hidden", "true");
    for (let i = 0; i < review.rating; i += 1) starIcons.append(el("i", "fa-solid fa-star"));
    stars.append(starIcons, el("span", "sr-only", T.rating(review.rating)));

    const quote = el("blockquote", "flex-1 mb-4 mt-2.5");
    quote.append(el("p", "", lang === "en" ? `“${text}”` : `«${text}»`));

    const caption = el("figcaption", "flex items-end justify-between gap-3 border-t pt-3 border-line");
    const who = el("div");
    who.append(el("p", "font-semibold", name), el("p", "text-xs text-muted", role));
    const amount = el("div", "text-right");
    const label = el("p", "text-xs text-muted");
    const shield = el("i", "fa-solid fa-shield-halved text-success");
    shield.setAttribute("aria-hidden", "true");
    label.append(shield, ` ${T.protected}`);
    amount.append(label, el("p", "font-mono text-success", `${number.format(review.protectedUsdt)} USDT`));
    caption.append(who, amount);

    figure.append(stars, quote, caption);
    li.append(figure);
    return li;
  };

  const showError = () => {
    status.replaceChildren(T.error, " ");
    const retry = el(
      "button",
      "inline-flex items-center min-h-[44px] font-semibold text-primary underline underline-offset-2 hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm",
      T.retry,
    );
    retry.type = "button";
    retry.addEventListener("click", loadReviews, { once: true });
    status.append(retry);
    status.hidden = false;
  };

  async function loadReviews() {
    list.setAttribute("aria-busy", "true");
    status.textContent = T.loading;
    status.hidden = false;

    // Якщо сервер «завис», не чекаємо вічно
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(list.dataset.reviewsSrc, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const reviews = Array.isArray(data.reviews) ? data.reviews.filter(isReview) : [];

      list.replaceChildren(...reviews.map(renderReview));
      if (reviews.length) {
        status.hidden = true;
      } else {
        status.textContent = T.empty;
      }
    } catch (error) {
      console.warn("Відгуки: не вдалося завантажити data.json —", error.message);
      showError();
    } finally {
      clearTimeout(timer);
      list.setAttribute("aria-busy", "false");
    }
  }

  loadReviews();
})();
