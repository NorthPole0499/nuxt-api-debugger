<template>
  <div>
    <h1>API Debugger playground</h1>
    <p>SSR request: {{ data?.message ?? 'loading' }}</p>
    <button
      type="button"
      @click="runClientRequest"
    >
      Client request
    </button>
    <button
      type="button"
      @click="runClientError"
    >
      Client error
    </button>
    <pre>{{ clientResult }}</pre>
  </div>
</template>

<script setup lang="ts">
const { data } = await useAsyncData('playground-ping', () => $fetch('/api/ping'))

const clientResult = ref('')

async function runClientRequest() {
  clientResult.value = JSON.stringify(await $fetch('/api/ping'))
}

async function runClientError() {
  try {
    await $fetch('/api/fail')
  }
  catch (error) {
    clientResult.value = error instanceof Error ? error.message : String(error)
  }
}
</script>
