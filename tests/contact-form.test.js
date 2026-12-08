/* Тести правил контактної форми (js/contact-form.js): regex-валідація і маска телефону.
   Запуск: npm test (node:test, без сторонніх бібліотек). */
const test = require("node:test");
const assert = require("node:assert/strict");
const { validate, formatPhone } = require("../js/contact-form.js");

const ok = (field, value) => assert.equal(validate(field, value).ok, true, `${field}: «${value}» має бути валідним`);
const bad = (field, value, key) => assert.equal(validate(field, value).key, key, `${field}: «${value}» → ${key}`);

test("імʼя: літери кирилиці/латиниці, апостроф, дефіс; 2–50 символів", () => {
  ok("name", "Михайло");
  ok("name", "Анна-Марія");
  ok("name", "Ольга Дʼяченко");
  ok("name", "John O'Neil");
  bad("name", "", "empty");
  bad("name", "   ", "empty");
  bad("name", "А", "invalid");
  bad("name", "Ivan123", "invalid");
  bad("name", "<script>", "invalid");
  bad("name", "Я".repeat(51), "invalid");
});

test("email: формат name@domain.zone", () => {
  ok("email", "user@example.com");
  ok("email", "first.last+tag@mail.co.ua");
  bad("email", "", "empty");
  bad("email", "user@", "invalid");
  bad("email", "user@example", "invalid");
  bad("email", "user example@mail.com", "invalid");
  bad("email", "a@b@c.com", "invalid");
  bad("email", "user@mail.c", "invalid");
});

test("телефон: лише повна маска +380 (XX) XXX-XX-XX", () => {
  ok("phone", "+380 (67) 123-45-67");
  bad("phone", "", "empty");
  bad("phone", "+380 (67) 123-45", "invalid");
  bad("phone", "0671234567", "invalid");
  bad("phone", "+380 (67) 123-45-678", "invalid");
});

test("маска телефону з будь-якого вводу", () => {
  assert.equal(formatPhone("0671234567"), "+380 (67) 123-45-67");
  assert.equal(formatPhone("380671234567"), "+380 (67) 123-45-67");
  assert.equal(formatPhone("+38 (067) 123 45 67"), "+380 (67) 123-45-67");
  assert.equal(formatPhone("67"), "+380 (67)");
  assert.equal(formatPhone("6712"), "+380 (67) 12");
  assert.equal(formatPhone("67123456789999"), "+380 (67) 123-45-67"); // зайві цифри відкидаються
  assert.equal(formatPhone("abc"), "");
  assert.equal(formatPhone(""), "");
});

test("номер угоди: необовʼязковий, але якщо є — EQ-XXXXX", () => {
  ok("deal", "");
  ok("deal", "EQ-84920");
  ok("deal", "eq-84920");
  bad("deal", "EQ-8492", "invalid");
  bad("deal", "84920", "invalid");
});

test("повідомлення: 10–2000 символів", () => {
  ok("message", "Угода EQ-84920 не оновлюється");
  bad("message", "", "empty");
  bad("message", "Привіт", "short");
  bad("message", "x".repeat(2001), "long");
});
