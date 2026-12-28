const POLL_MS = 700

const state = {
  records: [],
  selectedId: null,
  search: '',
  source: 'all',
  status: 'all',
}

const els = {
  count: document.getElementById('count'),
  search: document.getElementById('search'),
  list: document.getElementById('list'),
  empty: document.getElementById('empty'),
  details: document.getElementById('details'),
  detailsEmpty: document.getElementById('details-empty'),
  clear: document.getElementById('clear'),
  sourceFilters: document.getElementById('source-filters'),
  statusFilters: document.getElementById('status-filters'),
}

function statusGroup(record) {
  if (record.error && !record.status) return 'error'
  if (!record.status) return 'pending'
  if (record.status >= 500) return 'server-error'
  if (record.status >= 400) return 'client-error'
  if (record.status >= 300) return 'redirect'
  if (record.status >= 200) return 'success'
  return 'error'
}

function statusClass(record) {
  const group = statusGroup(record)
  if (group === 'success') return 'ok'
  if (group === 'redirect' || group === 'pending') return group === 'pending' ? 'pending' : 'warn'
  return 'bad'
}

function formatDuration(record) {
  if (record.duration == null) return '…'
  return `${record.duration} ms`
}

function formatStatus(record) {
  if (record.status) return String(record.status)
  if (record.error) return 'ERR'
  return '…'
}

function matches(record) {
  if (state.source !== 'all' && record.source !== state.source) return false
  if (state.status !== 'all' && statusGroup(record) !== state.status) return false

  const query = state.search.trim().toLowerCase()
  if (!query) return true

  return [record.url, record.method, record.status, record.error, record.source]
    .filter(Boolean)
    .some(value => String(value).toLowerCase().includes(query))
}

function pretty(value) {
  if (value == null || value === '') return '—'

  try {
    return JSON.stringify(value, null, 2)
  }
  catch {
    return String(value)
  }
}

function visibleRecords() {
  return state.records.filter(matches)
}

function renderList() {
  const records = visibleRecords()
  els.count.textContent = String(state.records.length)
  els.list.innerHTML = ''
  els.empty.classList.toggle('hidden', records.length > 0)

  for (const record of records) {
    const item = document.createElement('button')
    item.type = 'button'
    item.className = `item${record.id === state.selectedId ? ' active' : ''}`
    item.innerHTML = `
      <span class="method ${record.method.toLowerCase()}">${record.method}</span>
      <span class="url" title="${record.url}">${record.url}</span>
      <span class="meta">
        <span class="status ${statusClass(record)}">${formatStatus(record)} · ${formatDuration(record)}</span>
        <span class="badge ${record.source}">${record.source === 'server' ? 'SSR' : 'Client'}</span>
      </span>
    `
    item.addEventListener('click', () => {
      state.selectedId = record.id
      render()
    })
    els.list.appendChild(item)
  }
}

function renderDetails() {
  const record = state.records.find(item => item.id === state.selectedId)

  if (!record) {
    els.details.classList.add('hidden')
    els.detailsEmpty.classList.remove('hidden')
    return
  }

  els.detailsEmpty.classList.add('hidden')
  els.details.classList.remove('hidden')
  els.details.innerHTML = `
    <h2>${record.method} ${record.url}</h2>
    <div class="summary">
      <span>${record.source === 'server' ? 'SSR' : 'Client'}</span>
      <span>Status: ${formatStatus(record)}${record.statusText ? ` ${record.statusText}` : ''}</span>
      <span>Time: ${formatDuration(record)}</span>
      <span>${new Date(record.startedAt).toLocaleTimeString()}</span>
    </div>
    ${record.error ? `<div class="block"><h3>Error</h3><pre>${escapeHtml(record.error)}</pre></div>` : ''}
    <div class="block">
      <h3>Request headers</h3>
      <pre>${escapeHtml(pretty(record.requestHeaders))}</pre>
    </div>
    <div class="block">
      <h3>Request body</h3>
      <pre>${escapeHtml(pretty(record.requestBody))}</pre>
    </div>
    <div class="block">
      <h3>Response headers</h3>
      <pre>${escapeHtml(pretty(record.responseHeaders))}</pre>
    </div>
    <div class="block">
      <h3>Response body</h3>
      <pre>${escapeHtml(pretty(record.responseBody))}</pre>
    </div>
  `
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function render() {
  renderList()
  renderDetails()
}

async function loadRecords() {
  const response = await fetch('/__api-debugger-api/records', { cache: 'no-store' })
  if (!response.ok) return

  state.records = await response.json()

  if (state.selectedId && !state.records.some(record => record.id === state.selectedId)) {
    state.selectedId = state.records[0]?.id ?? null
  }

  render()
}

function bindFilters(container, key) {
  container.addEventListener('click', (event) => {
    const button = event.target.closest(`button[data-${key}]`)
    if (!button) return

    state[key] = button.dataset[key]
    for (const chip of container.querySelectorAll('.chip')) {
      chip.classList.toggle('active', chip === button)
    }
    render()
  })
}

els.search.addEventListener('input', () => {
  state.search = els.search.value
  render()
})

els.clear.addEventListener('click', async () => {
  await fetch('/__api-debugger-api/clear', { method: 'POST' })
  state.selectedId = null
  await loadRecords()
})

bindFilters(els.sourceFilters, 'source')
bindFilters(els.statusFilters, 'status')

loadRecords()
setInterval(loadRecords, POLL_MS)
