import { describe, expect, test } from 'bun:test'
import { Readable } from 'stream'
import { bufferUploadBody } from './upload-fetch'

describe('bufferUploadBody', () => {
  test('buffers a Node Readable body and drops duplex', async () => {
    const init = { method: 'POST', duplex: 'half', body: Readable.from([Buffer.from('ab'), Buffer.from('cd')]) } as unknown as RequestInit
    const out = await bufferUploadBody(init)
    expect(Buffer.from(out!.body as Buffer).toString()).toBe('abcd')
    expect('duplex' in out!).toBe(false)
    expect(out!.method).toBe('POST')
  })

  test('leaves non-stream bodies untouched', async () => {
    const init = { method: 'POST', body: '{"a":1}' }
    expect(await bufferUploadBody(init)).toBe(init)
    expect(await bufferUploadBody(undefined)).toBeUndefined()
  })
})
