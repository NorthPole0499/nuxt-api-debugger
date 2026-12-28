import { defineEventHandler } from 'h3'
import { getRecords } from '../store'

export default defineEventHandler(() => {
  return getRecords()
})
