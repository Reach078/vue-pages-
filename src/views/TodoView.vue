<script setup lang="ts">
import { computed } from 'vue'
import { Card } from '@/components/ui/card'
import { useTodoStore } from '@/features/todos/store'
import TodoInput from '@/features/todos/components/TodoInput.vue'
import TodoList from '@/features/todos/components/TodoList.vue'

const store = useTodoStore()

const completionPercent = computed(() => {
  if (store.totalCount === 0) return 0
  return Math.round((store.completedCount / store.totalCount) * 100)
})
</script>

<template>
  <section class="space-y-6">
    <header class="space-y-3">
      <div class="flex items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Today's Tasks
          </h1>
          <p class="mt-1 text-sm text-muted-foreground">
            Keep it simple — capture what matters and check it off.
          </p>
        </div>

        <span
          v-if="store.totalCount > 0"
          class="shrink-0 text-xs font-medium text-muted-foreground"
        >
          {{ completionPercent }}% done
        </span>
      </div>

      <div
        v-if="store.totalCount > 0"
        class="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        :aria-valuenow="completionPercent"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="h-full rounded-full bg-primary transition-all duration-300"
          :style="{ width: `${completionPercent}%` }"
        />
      </div>
    </header>

    <Card class="gap-0 py-0 shadow-sm">
      <div class="border-b border-border/70 p-4">
        <TodoInput />
      </div>
      <TodoList />
    </Card>

    <p v-if="store.totalCount > 0" class="text-center text-xs text-muted-foreground">
      Tip: Double-click a task or use the edit icon to rename it. Tasks save automatically in your
      browser.
    </p>
  </section>
</template>
