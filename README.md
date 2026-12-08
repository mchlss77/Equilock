# EQUILOCK

[![CI/CD](https://github.com/mchlss77/Equilock/actions/workflows/deploy.yml/badge.svg)](https://github.com/mchlss77/Equilock/actions/workflows/deploy.yml)

**Живий сайт:** https://equilock-lovat.vercel.app

**EQUILOCK** — escrow-платформа для безпечних P2P та OTC угод **USDT/UAH**. Кошти продавця блокуються на ескроу-рахунку й передаються покупцеві лише після того, як обидві сторони виконали умови угоди. Так жодна сторона не ризикує, що її ошукають.

Це статичний вебсайт без бекенду. Обмін і статуси угод у ньому демонстраційні, а котирування криптовалют завантажуються наживо з CoinGecko API.

## Можливості

- **Головна сторінка:** послуги (P2P, OTC, мультипідпис, арбітраж, API), тарифи, відеогід і карта офісу.
- **Обмін USDT/UAH:** форма створення угоди.
- **Статус угоди:** пошук за номером (наприклад, `status.html?deal=EQ-84920`) і стан системи.
- **Каталог криптовалют:** живі ціни в USD та UAH, зміна за 24 год, графіки за 7 днів, фільтри й пошук.
- **Документація, FAQ, AML/KYC, умови використання та політика конфіденційності.**
- **Дві мови:** українська (корінь сайту) та англійська (папка `en/`).
- **Світла й темна теми** з перемикачем: варіант `dark:` Tailwind, вибір зберігається в `localStorage`.
- **Калькулятор комісії угоди** на головній з перевіркою некоректного вводу.
- **Відгуки з `data.json`**: завантаження через `fetch` + `async/await`, з обробкою помилок і кнопкою повтору.
- **Контактна форма** з маскою телефону `+380 (XX) XXX-XX-XX` і валідацією полів через регулярні вирази.
- **Vercel Web Analytics** і повні Open Graph мета-теги на кожній сторінці.
- **Адаптивна верстка** для телефонів, планшетів і ПК.

## Технології

- **HTML5:** семантична розмітка, ARIA-атрибути для доступності.
- **CSS3:** [Tailwind CSS](https://tailwindcss.com/) v3 (конфіг `tailwind.config.js`, вхідний файл `src/tailwind.input.css`, зібраний `css/tailwind.css`) і власні стилі в `css/style.css`.
- **JavaScript:** чистий JS без фреймворків і без збирання.
- **Шрифти й іконки:** Manrope, JetBrains Mono, Font Awesome. Усе підключено локально з папки `assets/`.
- **Дані:** [CoinGecko API](https://www.coingecko.com/en/api) для котирувань (публічний, без ключа), `data.json` для відгуків.
- **Бібліотеки через CDN:** Swiper (слайдер), Fancybox (галерея/модальне вікно), Typed.js (ефект друку).
- **CI/CD:** GitHub Actions — тести (`node:test`), перевірка актуальності CSS і деплой на Vercel.

## Структура проєкту

```
.
├── index.html          # Головна сторінка
├── exchange.html       # Обмін USDT/UAH
├── status.html         # Статус угоди та системи
├── catalog.html        # Каталог криптовалют
├── ...                 # Інші сторінки (about, docs, faq, contacts, terms, privacy, aml-kyc, thanks)
├── en/                 # Англійська версія сайту
├── css/                # tailwind.css, style.css
├── js/                 # Скрипти (тема, шапка, каталог, тікер, статус, калькулятор, відгуки, контактна форма)
├── data.json           # Відгуки (uk/en) — завантажуються через fetch
├── src/                # Вхідний файл Tailwind
├── tests/              # Автотести для CI (node:test)
├── report/             # Звіт до самостійної роботи (HTML, PDF, скріншоти)
├── audit/              # Lighthouse-аудит і QA (ЛР №12)
├── tailwind.config.js  # Тема Tailwind: кольори-змінні, darkMode
├── .github/workflows/  # CI/CD: тести → деплой на Vercel
└── assets/             # Шрифти, іконки, зображення, Font Awesome
```

## Як запустити локально

Встановлювати нічого не потрібно.

**Варіант 1.** Відкрийте `index.html` у браузері.

**Варіант 2 (рекомендовано).** Запустіть локальний сервер у папці проєкту:

```bash
# Python 3
python3 -m http.server 8000

# або Node.js
npx serve .
```

Після цього відкрийте у браузері адресу `http://localhost:8000` (для `npx serve` — адресу, яку він покаже в терміналі).

> Для живих котирувань потрібен інтернет. Без нього в каталозі замість цін будуть прочерки, решта сайту працює як звичайно.
>
> Відгуки на головній завантажуються з `data.json` через `fetch`, а браузер не дає робити `fetch` зі сторінки, відкритої як файл (`file://`). Тому для відгуків потрібен варіант 2 з локальним сервером.

## Розробка

Потрібен Node.js 20+.

```bash
npm install        # tailwindcss (лише для збирання CSS і тестів)
npm run build:css  # src/tailwind.input.css → css/tailwind.css
npm test           # автотести з папки tests/
```

Після зміни класів у HTML або JS треба перезібрати CSS: CI перевіряє, що `css/tailwind.css` актуальний.

## Деплой

Push у `main` запускає GitHub Actions (`.github/workflows/deploy.yml`): спершу job `test`, і лише якщо він пройшов — деплой на Vercel. Секрети (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`) зберігаються в GitHub Secrets, у коді їх немає.

## Опубліковані версії

- **Vercel (основна, CI/CD):** https://equilock-lovat.vercel.app
- GitHub Pages (ЛР №8): https://mchlss77.github.io/Equilock/
- Netlify (ЛР №7–10): https://equilockexchng.netlify.app

## ШІ-інструменти, використані в проєкті

| Етап | Інструменти |
|------|-------------|
| Дослідження ринку, User Stories, карта сайту (ЛР №1) | Grok, Claude, ChatGPT |
| Аналітика, тексти, SEO (ЛР №2) | NotebookLM, Gemini, Google Docs |
| Логотип, іконки, hero-банер (ЛР №3) | Ideogram, SVGcode (векторизація) |
| Wireframes, UI-кіт, макети (ЛР №4) | Relume, Figma |
| Верстка, рефакторинг, тестування, CI/CD (ЛР №5–12, самостійна робота) | Claude Code у VS Code, Tailwind Play, StackBlitz, Chrome DevTools, Lighthouse |

Промпти кожного етапу — у звітах лаб і в `prompt-log.md`; результати тестів — у `qa-log.md` і `audit/`.

## Документація

- `report/report.pdf` — звіт до самостійної роботи (джерело — `report/report.html`)
- `report/task.md` — завдання самостійної роботи
- `report/requirements-check.md` — перевірка вимог 1–14
- `audit/AUDIT.md`, `audit/QA.md`, `audit/REPORT.md` — аудит Lighthouse, QA віджета, звіт ЛР №12
- `prompt-log.md`, `qa-log.md` — журнали промптів і тестування

## Автор

**Шарко Михайло**, ст. гр. ПП-23, Національний університет «Львівська політехніка».
Курс «Технології веб-розробки та дизайну», самостійна робота, 2026.

