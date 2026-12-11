<script setup lang="ts">
import { computed, ref } from 'vue'
import { Trash2, Wallet } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { convertCurrency, formatCurrency, getTodayDateString, useSpendingStore } from '../store'
import { SPENDING_CATEGORIES, type Expense, type SpendingCategory, type SpendingFilter } from '../types'

const store = useSpendingStore()
const confirmClear = ref(false)

const CATEGORY_META: Record<SpendingCategory, { label: string; badgeClass: string }> = {
  food: {
    label: 'Food',
    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  transport: {
    label: 'Transport',
    badgeClass: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  },
  bills: {
    label: 'Bills',
    badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
  },
  shopping: {
    label: 'Shopping',
    badgeClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
  },
  other: {
    label: 'Other',
    badgeClass: 'bg-zinc-500/15 text-zinc-700 dark:text-zinc-300',
  },
}

const filters = computed<{ value: SpendingFilter; label: string; count: number }[]>(() => [
  { value: 'all', label: 'All', count: store.expenses.length },
  ...SPENDING_CATEGORIES.map((cat) => ({
    value: cat.value,
    label: cat.label,
    count: store.countByCategory[cat.value],
  })),
])

function formatDisplayDate(dateStr: string): string {
  if (dateStr === getTodayDateString()) return 'Today'
  const parsed = new Date(`${dateStr}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return dateStr
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function getConvertedDisplay(expense: Expense): string | null {
  const itemCurrency = expense.currency ?? 'USD'
  if (itemCurrency === store.displayCurrency) return null
  const converted = convertCurrency(
    expense.amount,
    itemCurrency,
    store.displayCurrency,
    store.khrRate,
  )
  return formatCurrency(converted, store.displayCurrency)
}

function handleClearAll() {
  if (!confirmClear.value) {
    confirmClear.value = true
    return
  }
  store.clearAll()
  confirmClear.value = false
}
</script>

<template>
  <div>
    <div
      v-if="store.expenses.length > 0"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/30 px-4 py-2.5"
    >
      <div
        class="flex flex-wrap items-center gap-1 rounded-lg bg-muted p-0.5"
        role="tablist"
        aria-label="Filter expenses by category"
      >
        <button
          v-for="f in filters"
          :key="f.value"
          type="button"
          role="tab"
          :aria-selected="store.filter === f.value"
          class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-all"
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

      <span class="text-xs font-medium tabular-nums text-muted-foreground">
        {{ formatCurrency(store.filteredTotal, store.displayCurrency) }}
      </span>
    </div>

    <ul v-if="store.filteredExpenses.length" class="divide-y divide-border/70">
      <li
        v-for="expense in store.filteredExpenses"
        :key="expense.id"
        class="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40"
      >
        <span
          class="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium"
          :class="CATEGORY_META[expense.category].badgeClass"
        >
          {{ CATEGORY_META[expense.category].label }}
        </span>

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium text-foreground">
            {{ expense.title }}
          </p>
          <p class="text-xs text-muted-foreground">
            {{ formatDisplayDate(expense.date) }}
          </p>
        </div>

        <div class="shrink-0 text-right">
          <p class="text-sm font-semibold tabular-nums text-foreground">
            {{ formatCurrency(expense.amount, expense.currency ?? 'USD') }}
          </p>
          <p v-if="getConvertedDisplay(expense)" class="text-[11px] tabular-nums text-muted-foreground">
            ≈ {{ getConvertedDisplay(expense) }}
          </p>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          :aria-label="`Delete ${expense.title}`"
          class="text-muted-foreground transition-opacity hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
          @click="store.removeExpense(expense.id)"
        >
          <Trash2 class="size-3.5" />
        </Button>
      </li>
    </ul>

    <div
      v-else-if="store.expenses.length === 0"
      class="flex flex-col items-center justify-center px-4 py-12 text-center"
    >
      <div
        class="mb-3 flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground"
      >
        <Wallet class="size-5" />
      </div>
      <p class="text-sm font-medium text-foreground">No expenses recorded yet</p>
      <p class="mt-1 text-xs text-muted-foreground">
        Add an expense in USD ($) or Riel (៛) above.
      </p>
    </div>

    <div v-else class="flex flex-col items-center justify-center px-4 py-10 text-center">
      <p class="text-sm text-muted-foreground">No expenses in this category.</p>
      <Button variant="link" size="sm" class="mt-1" @click="store.setFilter('all')">
        Show all expenses
      </Button>
    </div>

    <div
      v-if="store.expenses.length > 0"
      class="flex items-center justify-between border-t border-border/70 bg-muted/20 px-4 py-2.5"
    >
      <span class="text-xs text-muted-foreground">
        {{ store.expenses.length }} {{ store.expenses.length === 1 ? 'entry' : 'entries' }}
      </span>

      <Button
        variant="ghost"
        size="sm"
        class="text-xs text-muted-foreground hover:text-destructive"
        @click="handleClearAll"
        @blur="confirmClear = false"
      >
        {{ confirmClear ? 'Click again to clear all' : 'Clear all' }}
      </Button>
    </div>
  </div>
</template>
