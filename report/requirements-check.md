# Перевірка вимог 1–14 (стан на 08.12.2026)

| № | Вимога | Стан | Де в коді |
|---|--------|------|-----------|
| 1 | ≥ 4 логічні сторінки | є — 12 сторінок × 2 мови | `index`, `exchange`, `status`, `catalog`, `about`, `docs`, `faq`, `contacts`, `aml-kyc`, `terms`, `privacy`, `thanks` (`.html`), `en/` |
| 2 | Валідний семантичний HTML5 | є | `header`/`nav`/`main`/`section`/`article`/`footer`, `figure`/`blockquote`, `dl`, один `h1`; перевіряє `tests/site.test.js` |
| 3 | Стилі на Tailwind CSS | є (до 08.12 — без конфігу в репозиторії) | `tailwind.config.js`, `src/tailwind.input.css` → `css/tailwind.css` (`npm run build:css`); `css/style.css` — лише те, чого не виразити класами |
| 4 | Бізнес-логіка на vanilla JS | є | `js/*.js` — без фреймворків |
| 5 | Інтерактивний віджет з обробкою некоректного вводу | є | калькулятор комісії `js/widget.js` (`#fee-calc` на `index.html`); фільтр і пошук каталогу `js/catalog.js`; пошук угоди `js/status.js` |
| 6 | Сторонні JS-бібліотеки через CDN | є | Swiper 11, Fancybox 5, Typed.js 2.1 з jsDelivr — `index.html`, `js/gallery.js` |
| 7 | Адаптивність | є | mobile-first класи `sm:`/`md:`/`lg:`, `max-md:`; `css/style.css` розд. 10, 14 |
| 8 | Контактна форма з regex-валідацією (email, маска телефону) | **додано 08.12** (було лише `required`/`type=email`) | `contacts.html`, `en/contacts.html`, `js/contact-form.js`; тести `tests/contact-form.test.js` |
| 9 | Git + деплой на Vercel/Netlify | є | GitHub `mchlss77/Equilock`, Vercel `equilock-lovat.vercel.app` |
| 10 | Темна/світла тема через `dark:` Tailwind + localStorage | **доповнено 08.12** (тема була на CSS-змінних, без `dark:`) | `tailwind.config.js` → `darkMode`; `dark:block`, `dark:hidden`, `dark:shadow-float` в `index.html`; `js/theme.js` (localStorage), inline-скрипт у `<head>` |
| 11 | Контент у `data.json` + fetch/async/await | **додано 08.12** | `data.json` (відгуки uk/en), `js/reviews.js` |
| 12 | Власні ШІ-зображення + промпти у звіті | зображення є, промпти — описати у звіті | `assets/images/`, `assets/icons/` |
| 13 | GitHub Actions: тест і деплой на push у main | **доповнено 08.12** (був лише деплой) | `.github/workflows/deploy.yml`: job `test` → job `deploy` (`needs: test`) |
| 14 | Аналітика + повні Open Graph | OG було; **аналітику додано 08.12** | Vercel Web Analytics на всіх 24 сторінках; `og:*` + `twitter:card` у `<head>` кожної сторінки |

## Безпека: секретні ключі

- У `js/`, HTML і `data.json` немає ключів і токенів: CoinGecko викликається через публічний API без ключа.
- Історію git перевірено за шаблонами ключів AWS, Google, OpenAI/Stripe, GitHub і приватних ключів — збігів немає.
- Ключі Vercel є лише в GitHub Secrets (`secrets.VERCEL_TOKEN` у workflow), у репозиторії їх немає.
- Тест `у клієнтському коді немає секретних ключів` (`tests/site.test.js`) повторює цю перевірку на кожен push.
