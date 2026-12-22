import test from "node:test";
import assert from "node:assert/strict";
import { requiresLeadReview } from "../lib/lead-spam.ts";

test("flags three patterns observed in suspect mail", () => {
  for (const text of [
    "Здравствуйте, если не отвечаю на звонок напишите в макс или ватсап +79161271873",
    "Здравствуйте, если не отвечу напишите в ватсап +79027504609",
    "Могу не ответить, если что, пишите в WhatsApp +79109437787",
  ]) {
    assert.equal(requiresLeadReview(text), true, text);
  }
});

test("does not flag concrete technical inquiry even with messenger mention", () => {
  assert.equal(requiresLeadReview("Нужны мешки диаметром 500 мм, 10 шт. Напишите в WhatsApp, если не отвечу."), false);
});

test("does not flag ordinary messenger or contact requests", () => {
  for (const text of [
    "Пожалуйста, напишите мне в WhatsApp.",
    "Нужны фильтровальные рукава, сколько стоят?",
    "Заявка: оформить заказ (главная страница)\n\nТип продукции:\nМешки для аспирации\n\nКомментарий:\nНужны мешки 500 мм, 10 шт. Свяжитесь по WhatsApp, если не отвечу.",
  ]) {
    assert.equal(requiresLeadReview(text), false, text);
  }
});

test("extracts user comment from composed form message", () => {
  const payload = "Заявка: оформить заказ (главная страница)\nТип продукции: Мешки для аспирации\nКомментарий:\nЗдравствуйте, если не отвечу, напишите в WhatsApp";
  assert.equal(requiresLeadReview(payload), true);
});
