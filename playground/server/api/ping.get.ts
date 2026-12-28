export default defineEventHandler(() => {
  return {
    message: 'pong',
    at: Date.now(),
  }
})
