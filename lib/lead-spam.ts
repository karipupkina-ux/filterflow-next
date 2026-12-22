/**
 * Conservative triage of repetitive messenger-only lead comments.
 * Never reject a submission merely for mentioning WhatsApp or MAX.
 */
export function requiresLeadReview(message: string): boolean {
  const normalizedMessage = message.toLowerCase().replace(/ё/g, "е");
  const comment = normalizedMessage.includes("комментарий:")
    ? normalizedMessage.split("комментарий:").slice(1).join("комментарий:").trim()
    : normalizedMessage.trim();

  const messengerMention = /(?:whats?\s?app|ватсап|ватсапп|вацап|(?:^|\W)max(?:$|\W)|макс)/i.test(comment);
  const unavailablePhrase = /(?:если\s+(?:я\s+)?(?:не\s+)?(?:отвечаю|отвечу|на\s+связи)|могу\s+не\s+ответить|если\s+что\s+пишите)/i.test(comment);
  const technicalDetails = /(?:\d{2,5}\s*(?:мм|см|шт|мкм|квт|кг)(?=$|[^а-яa-z0-9])|диаметр|размер|чертеж|количеств|артикул|модель|оборудовани[ея])/i.test(comment);
  return messengerMention && unavailablePhrase && !technicalDetails;
}
