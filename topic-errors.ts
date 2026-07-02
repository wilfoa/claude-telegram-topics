/**
 * Classifies Telegram API errors that mean a stored forum topic no longer
 * exists server-side (deleted in the group). When a send/edit against a stored
 * topicId returns one of these, the id is stale and the daemon must recreate
 * the topic rather than failing forever against a dead thread.
 *
 * Pure — takes the error's description/message string so tests need no grammy.
 * The daemon passes GrammyError.description, falling back to Error.message.
 */

// Kept narrow on purpose: only signals Telegram emits for a genuinely-gone
// topic. Broader matches (e.g. bare "not found") would misfire on unrelated
// 400s like "message to reply not found" and recreate topics spuriously.
const STALE_TOPIC_SIGNALS = [
  'topic_id_invalid',
  'thread not found', // covers "message thread not found"
  'topic_deleted',
]

export function isStaleTopicError(errText: string | undefined | null): boolean {
  if (!errText) return false
  const m = errText.toLowerCase()
  return STALE_TOPIC_SIGNALS.some(sig => m.includes(sig))
}
