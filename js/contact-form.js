/* EQUILOCK — контактна форма (contacts.html, en/contacts.html): маска телефону і валідація через регулярні вирази.

   ЯК ПРАЦЮЄ
   1. Маска телефону: на кожен input з поля беруться лише цифри, і з них збирається
      рядок «+380 (67) 123-45-67». Код країни 380 дописується сам.
   2. Перевірка поля — коли користувач його лишає (blur) і ще раз усіх полів при відправці.
      Поки поле має помилку, вона перевіряється на кожен input — повідомлення зникає, щойно виправили.
   3. Відправка: якщо є помилки — submit скасовується (preventDefault), під полями
      з'являється текст, поле отримує aria-invalid="true", фокус переходить на перше невалідне.
   4. Без JS форма теж не «гола»: required, type="email" і pattern у розмітці дають
      стандартну перевірку браузера. Скрипт вимикає її (noValidate), щоб показувати свої повідомлення.

   Клієнтська перевірка — лише для зручності: сервер мав би повторити ту саму валідацію,
   бо запит можна відправити й в обхід сторінки (DevTools, curl).

   Правила — чисті функції без DOM (RULES, validate, formatPhone): їх перевіряють тести
   tests/contact-form.test.js у GitHub Actions. */

const PATTERNS = {
  // Літери (латиниця + кирилиця з і/ї/є/ґ), апостроф, дефіс, пробіл; 2–50 символів
  name: /^[A-Za-zА-Яа-яЁёІіЇїЄєҐґ'ʼ’\- ]{2,50}$/u,
  // локальна частина @ домен . зона з 2+ літер; без пробілів і другого @
  email: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,
  // рівно маска: +380 (XX) XXX-XX-XX
  phone: /^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$/,
  // номер угоди EQUILOCK: EQ- і 5 цифр (поле необов'язкове)
  deal: /^EQ-\d{5}$/,
};

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

const TEXTS = {
  uk: {
    name: { empty: "Вкажіть імʼя", invalid: "Імʼя — 2–50 літер, без цифр і символів" },
    email: { empty: "Вкажіть email", invalid: "Email у форматі name@example.com" },
    phone: { empty: "Вкажіть телефон", invalid: "Телефон повністю: +380 (67) 123-45-67" },
    deal: { invalid: "Номер угоди у форматі EQ-84920" },
    message: {
      empty: "Напишіть повідомлення",
      short: `Повідомлення — щонайменше ${MESSAGE_MIN} символів`,
      long: `Повідомлення — не більше ${MESSAGE_MAX} символів`,
    },
    summary: (n) => `Перевірте поля форми: помилок — ${n}.`,
  },
  en: {
    name: { empty: "Enter your name", invalid: "Name — 2–50 letters, no digits or symbols" },
    email: { empty: "Enter your email", invalid: "Email like name@example.com" },
    phone: { empty: "Enter your phone", invalid: "Full phone number: +380 (67) 123-45-67" },
    deal: { invalid: "Deal number like EQ-84920" },
    message: {
      empty: "Write a message",
      short: `Message — at least ${MESSAGE_MIN} characters`,
      long: `Message — at most ${MESSAGE_MAX} characters`,
    },
    summary: (n) => `Please check the form: ${n} error(s).`,
  },
};

/* --- чисті функції --- */

// Будь-який ввід → маска «+380 (XX) XXX-XX-XX». Приймає й 0671234567, і 380671234567
const formatPhone = (raw) => {
  let digits = String(raw).replace(/\D/g, "");
  if (digits.startsWith("380")) digits = digits.slice(3);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  digits = digits.slice(0, 9);
  if (!digits) return "";
  let out = "+380 (" + digits.slice(0, 2);
  if (digits.length >= 2) out += ")";
  if (digits.length > 2) out += " " + digits.slice(2, 5);
  if (digits.length > 5) out += "-" + digits.slice(5, 7);
  if (digits.length > 7) out += "-" + digits.slice(7, 9);
  return out;
};

// Кожне правило: значення → ключ помилки або "" (валідно)
const RULES = {
  name: (v) => (!v ? "empty" : PATTERNS.name.test(v) ? "" : "invalid"),
  email: (v) => (!v ? "empty" : PATTERNS.email.test(v) ? "" : "invalid"),
  phone: (v) => (!v ? "empty" : PATTERNS.phone.test(v) ? "" : "invalid"),
  deal: (v) => (!v || PATTERNS.deal.test(v.toUpperCase()) ? "" : "invalid"),
  message: (v) => (!v ? "empty" : v.length < MESSAGE_MIN ? "short" : v.length > MESSAGE_MAX ? "long" : ""),
};

// Перевірка одного поля: ім'я правила + сирий рядок → { ok, key }
const validate = (field, raw) => {
  const key = RULES[field](String(raw ?? "").trim());
  return { ok: key === "", key };
};

/* --- DOM --- */

if (typeof document !== "undefined") {
  (() => {
    const form = document.querySelector("[data-contact-form]");
    if (!form) return;

    const lang = document.documentElement.lang.startsWith("en") ? "en" : "uk";
    const texts = TEXTS[lang];
    const summary = form.querySelector("[data-form-summary]");

    // поле форми → id інпуту; помилка — #<id>-error
    const FIELDS = { name: "c-name", email: "c-email", phone: "c-phone", deal: "c-deal", message: "c-message" };
    const inputs = Object.fromEntries(
      Object.entries(FIELDS).map(([field, id]) => [field, document.getElementById(id)]),
    );
    if (Object.values(inputs).some((el) => !el)) {
      console.warn("Контактна форма: бракує полів у розмітці");
      return;
    }

    form.noValidate = true; // свої повідомлення замість спливаючих підказок браузера

    // Рамка помилки — на обгортці поля (у неї focus-within:border-primary), для textarea — на самому полі
    const frame = (input) => (input.parentElement.classList.contains("rounded-ui") ? input.parentElement : input);

    const check = (field) => {
      const input = inputs[field];
      const { ok, key } = validate(field, input.value);
      const errorEl = document.getElementById(`${input.id}-error`);
      errorEl.textContent = ok ? "" : texts[field][key];
      errorEl.hidden = ok;
      frame(input).classList.toggle("border-danger", !ok);
      frame(input).classList.toggle("border-line", ok);
      if (ok) input.removeAttribute("aria-invalid");
      else input.setAttribute("aria-invalid", "true");
      return ok;
    };

    // Маска: переписуємо значення і ставимо курсор у кінець
    inputs.phone.addEventListener("input", () => {
      inputs.phone.value = formatPhone(inputs.phone.value);
    });
    // Номер угоди — завжди великими літерами (eq-84920 → EQ-84920)
    inputs.deal.addEventListener("input", () => {
      inputs.deal.value = inputs.deal.value.toUpperCase();
    });

    Object.entries(inputs).forEach(([field, input]) => {
      input.addEventListener("blur", () => {
        if (input.value.trim() || input.hasAttribute("aria-invalid")) check(field);
      });
      input.addEventListener("input", () => {
        if (input.hasAttribute("aria-invalid")) check(field);
      });
    });

    form.addEventListener("submit", (event) => {
      const invalid = Object.keys(inputs).filter((field) => !check(field));
      if (!invalid.length) {
        summary.hidden = true;
        return; // усе валідно — звичайна відправка на thanks.html
      }
      event.preventDefault();
      summary.textContent = texts.summary(invalid.length);
      summary.hidden = false;
      inputs[invalid[0]].focus();
    });
  })();
}

// Для тестів у Node (у браузері module не існує)
if (typeof module !== "undefined") {
  module.exports = { PATTERNS, RULES, TEXTS, validate, formatPhone };
}
