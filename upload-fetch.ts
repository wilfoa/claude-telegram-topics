import { Readable } from 'stream'

// grammy's Node build streams file uploads as a Node Readable body. Bun's
// fetch never consumes a Node stream, so the request hangs until the shim's
// tool timeout. Buffer it first; attachments are capped at 50 MB anyway.
export async function bufferUploadBody(init?: RequestInit): Promise<RequestInit | undefined> {
  const body = init?.body as unknown
  if (!(body instanceof Readable)) return init
  const { duplex: _duplex, ...rest } = init as RequestInit & { duplex?: string }
  return { ...rest, body: Buffer.concat(await body.toArray()) }
}

export const uploadSafeFetch = (async (url: string | URL | Request, init?: RequestInit) =>
  fetch(url, await bufferUploadBody(init))) as typeof fetch
