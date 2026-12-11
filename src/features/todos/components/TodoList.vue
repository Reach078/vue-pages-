<script setup lang="ts">
import { computed } from 'vue'
import { CheckCircle2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useTodoStore } from '../store'
import TodoItem from './TodoItem.vue'
import type { TodoFilter } from '../types'

const store = useTodoStore()

const filters = computed<{ label: string; value: TodoFilter; count: number }[]>(() => [
  { label: 'All', value: 'all', count: store.totalCount },
  { label: 'Active', value: 'active', count: store.remainingCount },
  { label: 'Completed', value: 'completed', count: store.completedCount },
])

const emptyMessage = computed(() => {
  if (store.filter === 'active') return 'No active tasks — all caught up!'
  if (store.filter === 'completed') return 'No completed tasks yet.'
  return 'Nothing here yet.'
})
</script>

<template>
  <div>
    <div
      v-if="store.totalCount > 0"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/30 px-4 py-2.5"
    >
      <div class="inline-flex rounded-lg bg-muted p-0.5" role="tablist" aria-label="Filter tasks">
        <button
          v-for="f in filters"
          :key="f.value"
          type="button"
          role="tab"
          :aria-selected="store.filter === f.value"
          class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all"
          :class="
            store.filter === f.value
              ? 'bg-background text-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          "
          @click="store.setFilter(f.value)"
        >
          <span>{{ f.label }}</span>
          <span class="text-[11px] opacity-70">{{ f.count }}</span>
        </button>
      </div>

      <span class="text-xs text-muted-foreground">
        {{ store.remainingCount }} {{ store.remainingCount === 1 ? 'item' : 'items' }} left
      </span>
    </div>

    <ul v-if="store.filteredTodos.length" class="divide-y divide-border/70">
      <TodoItem v-for="todo in store.filteredTodos" :key="todo.id" :todo="todo" />
    </ul>

    <div v-else-if="store.totalCount === 0" class="flex flex-col items-center justify-center px-4 py-12 text-center">
      <div class="mb-3 flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <CheckCircle2 class="size-5" />
      </div>
      <p class="text-sm font-medium text-foreground">No tasks yet</p>
      <p class="mt-1 text-xs text-muted-foreground">
        Add a task above to start keeping track of your day.
      </p>
    </div>

    <div v-else class="flex flex-col items-center justify-center px-4 py-10 text-center">
      <p class="text-sm text-muted-foreground">{{ emptyMessage }}</p>
      <Button variant="link" size="sm" class="mt-1" @click="store.setFilter('all')">
        Show all tasks
      </Button>
    </div>

    <div
      v-if="store.completedCount > 0"
      class="flex items-center justify-end border-t border-border/70 bg-muted/20 px-4 py-2.5"
    >
      <Button
        variant="ghost"
        size="sm"
        class="text-xs text-muted-foreground hover:text-destructive"
        @click="store.clearCompleted()"
      >
        Clear completed ({{ store.completedCount }})
      </Button>
    </div>
  </div>
</template>
