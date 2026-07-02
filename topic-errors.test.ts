import { describe, expect, test } from 'bun:test'
import { isStaleTopicError } from './topic-errors'

describe('isStaleTopicError', () => {
  test('true for Telegram signals that a topic was deleted server-side', () => {
    // Real strings observed from grammy/Telegram (see daemon.log).
    expect(isStaleTopicError('Call to \'editForumTopic\' failed! (400: Bad Request: TOPIC_ID_INVALID)')).toBe(true)
    expect(isStaleTopicError('Bad Request: message thread not found')).toBe(true)
    expect(isStaleTopicError('Bad Request: TOPIC_DELETED')).toBe(true)
  })

  test('case-insensitive', () => {
    expect(isStaleTopicError('topic_id_invalid')).toBe(true)
    expect(isStaleTopicError('Message Thread Not Found')).toBe(true)
  })

  test('false for unrelated Telegram errors — must not trigger a spurious recreate', () => {
    expect(isStaleTopicError('Bad Request: chat not found')).toBe(false)
    expect(isStaleTopicError('Unauthorized')).toBe(false)
    expect(isStaleTopicError('Too Many Requests: retry after 5')).toBe(false)
    expect(isStaleTopicError('Bad Request: message to reply not found')).toBe(false)
    expect(isStaleTopicError('Bad Request: not enough rights to manage topics')).toBe(false)
  })

  test('false for empty / nullish input', () => {
    expect(isStaleTopicError('')).toBe(false)
    expect(isStaleTopicError(undefined)).toBe(false)
    expect(isStaleTopicError(null)).toBe(false)
  })
})
