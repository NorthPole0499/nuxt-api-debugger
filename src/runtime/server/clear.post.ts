import { defineEventHandler } from 'h3'
import { clearRecords } from '../store'

export default defineEventHandler(() => {
  clearRecords()
  return { ok: true }
})
