/**
 * Short-lived duplicate delivery protection for a single Node.js process.
 * Keys are SHA-256 digests created by the caller; no raw contact details are stored.
 * Only record a submission after SMTP accepted the message.
 */
export function createLeadDuplicateGuard(windowMs = 10 * 60_000, maxEntries = 1000) {
  const sent = new Map<string, { receiptId: string; createdAt: number }>();

  function cleanup(now: number) {
    for (const [key, value] of sent) {
      if (now - value.createdAt >= windowMs) sent.delete(key);
    }
    while (sent.size > maxEntries) {
      const oldest = sent.keys().next().value;
      if (oldest === undefined) break;
      sent.delete(oldest);
    }
  }

  return {
    find(key: string, now = Date.now()): string | null {
      cleanup(now);
      return sent.get(key)?.receiptId ?? null;
    },
    record(key: string, receiptId: string, now = Date.now()): void {
      cleanup(now);
      sent.delete(key);
      sent.set(key, { receiptId, createdAt: now });
      cleanup(now);
    },
  };
}
