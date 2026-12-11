<script setup lang="ts">
import { ref } from 'vue'
import { Plus, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTodoStore } from '../store'

const store = useTodoStore()
const text = ref('')
const wrapperRef = ref<HTMLElement | null>(null)

function focusInput() {
  wrapperRef.value?.querySelector('input')?.focus()
}

function handleSubmit() {
  if (!text.value.trim()) return
  store.addTodo(text.value)
  text.value = ''
  focusInput()
}

function clearInput() {
  text.value = ''
  focusInput()
}
</script>

<template>
  <form class="flex items-center gap-2" @submit.prevent="handleSubmit">
    <div ref="wrapperRef" class="relative flex-1">
      <Input
        v-model="text"
        placeholder="What needs to be done?"
        aria-label="New task"
        class="h-10 pr-9 text-sm"
      />
      <button
        v-if="text.length > 0"
        type="button"
        aria-label="Clear input"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
        @click="clearInput"
      >
        <X class="size-4" />
      </button>
    </div>

    <Button type="submit" size="lg" class="h-10 px-4" :disabled="!text.trim()">
      <Plus class="size-4" />
      <span>Add</span>
    </Button>
  </form>
</template>
