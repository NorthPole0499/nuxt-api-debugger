import type { $Fetch } from 'ofetch'

function currentFetch(): $Fetch {
  return globalThis.$fetch as $Fetch
}

const apiDebuggerFetch = ((...args: Parameters<$Fetch>) => {
  return currentFetch()(...args)
}) as $Fetch

apiDebuggerFetch.raw = ((...args: Parameters<$Fetch['raw']>) => {
  return currentFetch().raw(...args)
}) as $Fetch['raw']

apiDebuggerFetch.create = ((...args: Parameters<$Fetch['create']>) => {
  return currentFetch().create(...args)
}) as $Fetch['create']

apiDebuggerFetch.native = ((...args: Parameters<$Fetch['native']>) => {
  return currentFetch().native(...args)
}) as $Fetch['native']

export { apiDebuggerFetch as $fetch }
