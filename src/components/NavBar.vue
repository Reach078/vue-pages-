<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Check, Moon, Sun } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { useTodoStore } from '@/features/todos/store'
import { formatCurrency, useSpendingStore } from '@/features/spending/store'

const route = useRoute()
const todoStore = useTodoStore()
const spendingStore = useSpendingStore()
const isDark = ref(false)

function applyTheme(dark: boolean) {
  isDark.value = dark
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark)
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }
}

function toggleTheme() {
  applyTheme(!isDark.value)
}

onMounted(() => {
  const saved = localStorage.getItem('theme')
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved === 'dark')
    return
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  applyTheme(prefersDark)
})
</script>

<template>
  <header class="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-md">
    <div class="container mx-auto flex h-14 max-w-2xl items-center justify-between px-4 sm:px-6">
      <div class="flex items-center gap-6">
        <RouterLink
          to="/"
          class="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          <span class="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <Check class="size-4 stroke-[2.5]" />
          </span>
          <span>Simple Todo</span>
        </RouterLink>

        <nav class="flex items-center gap-1">
          <RouterLink
            to="/"
            class="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            exact-active-class="bg-accent text-accent-foreground"
          >
            Tasks
          </RouterLink>
          <RouterLink
            to="/spending"
            class="rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            active-class="bg-accent text-accent-foreground"
          >
            Spending
          </RouterLink>
        </nav>
      </div>

      <div class="flex items-center gap-2">
        <span
          v-if="route.name === 'spending' && spendingStore.totalSpent > 0"
          class="hidden rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium tabular-nums text-secondary-foreground sm:inline-flex"
        >
          {{ formatCurrency(spendingStore.totalSpent, spendingStore.displayCurrency) }} spent
        </span>
        <span
          v-else-if="route.name !== 'spending' && todoStore.totalCount > 0"
          class="hidden rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium tabular-nums text-secondary-foreground sm:inline-flex"
        >
          {{ todoStore.completedCount }}/{{ todoStore.totalCount }} done
        </span>

        <Button
          variant="ghost"
          size="icon"
          :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        >
          <Sun v-if="isDark" class="size-4" />
          <Moon v-else class="size-4" />
        </Button>
      </div>
    </div>
  </header>
</template>
