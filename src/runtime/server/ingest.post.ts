import { createError, defineEventHandler, readBody } from 'h3'
import type { ApiDebuggerIngestPayload } from '../types'
import { upsertRecord } from '../store'

export default defineEventHandler(async (event) => {
  const body = await readBody<ApiDebuggerIngestPayload>(event)

  if (!body?.record?.id) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid api debugger record',
    })
  }

  upsertRecord(body.record)

  return { ok: true }
})
