<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Plus, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getTodayDateString, useSpendingStore } from '../store'
import { CURRENCIES, SPENDING_CATEGORIES, type CurrencyCode, type SpendingCategory } from '../types'

const store = useSpendingStore()

const title = ref('')
const amountInput = ref<string | number>('')
const currency = ref<CurrencyCode>(store.displayCurrency)
const category = ref<SpendingCategory>('food')
const date = ref(getTodayDateString())
const titleWrapperRef = ref<HTMLElement | null>(null)

watch(
  () => store.displayCurrency,
  (next) => {
    currency.value = next
  },
)

const parsedAmount = computed(() => {
  const num = typeof amountInput.value === 'number' ? amountInput.value : Number(amountInput.value)
  return Number.isFinite(num) ? num : 0
})

const canSubmit = computed(() => title.value.trim().length > 0 && parsedAmount.value > 0)

function focusTitle() {
  titleWrapperRef.value?.querySelector('input')?.focus()
}

function handleSubmit() {
  if (!canSubmit.value) return
  store.addExpense({
    title: title.value,
    amount: parsedAmount.value,
    currency: currency.value,
    category: category.value,
    date: date.value || getTodayDateString(),
  })
  title.value = ''
  amountInput.value = ''
  focusTitle()
}

function clearTitle() {
  title.value = ''
  focusTitle()
}
</script>

<template>
  <form class="space-y-3" @submit.prevent="handleSubmit">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div ref="titleWrapperRef" class="relative flex-1">
        <Input
          v-model="title"
          placeholder="What did you spend on?"
          aria-label="Expense description"
          class="h-10 pr-9 text-sm"
        />
        <button
          v-if="title.length > 0"
          type="button"
          aria-label="Clear expense description"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
          @click="clearTitle"
        >
          <X class="size-4" />
        </button>
      </div>

      <div class="flex items-center gap-1.5">
        <div class="relative flex-1 sm:w-32 sm:flex-none">
          <span
            v-if="currency === 'USD'"
            class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
          >
            $
          </span>
          <Input
            v-model="amountInput"
            type="number"
            step="any"
            :min="currency === 'KHR' ? '1' : '0.01'"
            :placeholder="currency === 'KHR' ? '0' : '0.00'"
            aria-label="Expense amount"
            class="h-10 text-sm tabular-nums"
            :class="currency === 'USD' ? 'pl-7' : 'pr-7'"
          />
          <span
            v-if="currency === 'KHR'"
            class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
          >
            ៛
          </span>
        </div>

        <select
          v-model="currency"
          aria-label="Expense currency"
          class="h-10 rounded-lg border border-input bg-background px-2 text-sm font-medium text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        >
          <option v-for="c in CURRENCIES" :key="c.code" :value="c.code">
            {{ c.label }}
          </option>
        </select>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <select
        v-model="category"
        aria-label="Expense category"
        class="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        <option v-for="cat in SPENDING_CATEGORIES" :key="cat.value" :value="cat.value">
          {{ cat.label }}
        </option>
      </select>

      <Input
        v-model="date"
        type="date"
        aria-label="Expense date"
        class="h-9 w-auto text-sm"
      />

      <Button type="submit" class="ml-auto h-9 px-4" :disabled="!canSubmit">
        <Plus class="size-4" />
        <span>Add expense</span>
      </Button>
    </div>
  </form>
</template>
