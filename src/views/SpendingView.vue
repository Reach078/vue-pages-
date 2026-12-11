<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { Pencil } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { formatCurrency, useSpendingStore } from '@/features/spending/store'
import { CURRENCIES } from '@/features/spending/types'
import SpendingForm from '@/features/spending/components/SpendingForm.vue'
import SpendingList from '@/features/spending/components/SpendingList.vue'

const store = useSpendingStore()

const editingBudget = ref(false)
const budgetDraft = ref<string | number>('')
const budgetWrapperRef = ref<HTMLElement | null>(null)

const editingRate = ref(false)
const rateDraft = ref<string | number>('')
const rateWrapperRef = ref<HTMLElement | null>(null)

const budgetProgress = computed(() => {
  const limit = store.budgetInDisplayCurrency
  if (!limit || limit <= 0) return 0
  return Math.min(100, Math.round((store.totalSpent / limit) * 100))
})

const isOverBudget = computed(
  () => store.budgetInDisplayCurrency !== null && store.totalSpent > store.budgetInDisplayCurrency,
)

const remainingBudget = computed(() => {
  if (store.budgetInDisplayCurrency === null) return 0
  return store.budgetInDisplayCurrency - store.totalSpent
})

async function startBudgetEdit() {
  budgetDraft.value =
    store.budgetInDisplayCurrency !== null
      ? String(
          store.displayCurrency === 'KHR'
            ? Math.round(store.budgetInDisplayCurrency)
            : Math.round(store.budgetInDisplayCurrency * 100) / 100,
        )
      : ''
  editingBudget.value = true
  await nextTick()
  const input = budgetWrapperRef.value?.querySelector('input')
  input?.focus()
  input?.select()
}

function saveBudget() {
  if (!editingBudget.value) return
  const trimmed = String(budgetDraft.value).trim()
  if (!trimmed) {
    store.setBudget(null)
  } else {
    const parsed = Number(trimmed)
    if (Number.isFinite(parsed) && parsed > 0) {
      store.setBudget(parsed, store.displayCurrency)
    }
  }
  editingBudget.value = false
}

function cancelBudget() {
  editingBudget.value = false
}

async function startRateEdit() {
  rateDraft.value = String(store.khrRate)
  editingRate.value = true
  await nextTick()
  const input = rateWrapperRef.value?.querySelector('input')
  input?.focus()
  input?.select()
}

function saveRate() {
  if (!editingRate.value) return
  const parsed = Number(String(rateDraft.value).trim())
  if (Number.isFinite(parsed) && parsed > 0) {
    store.setKhrRate(parsed)
  }
  editingRate.value = false
}

function cancelRate() {
  editingRate.value = false
}
</script>

<template>
  <section class="space-y-6">
    <header class="space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Spending
          </h1>
          <p class="mt-1 text-sm text-muted-foreground">
            Track daily spending in USD ($) and Riel (៛) — saved locally in your browser.
          </p>
        </div>

        <div class="flex flex-col items-end gap-1.5">
          <div
            class="inline-flex rounded-lg bg-muted p-0.5"
            role="group"
            aria-label="Display currency"
          >
            <button
              v-for="c in CURRENCIES"
              :key="c.code"
              type="button"
              class="rounded-md px-2.5 py-1 text-xs font-medium transition-all"
              :class="
                store.displayCurrency === c.code
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              "
              @click="store.setDisplayCurrency(c.code)"
            >
              {{ c.label }}
            </button>
          </div>

          <div v-if="editingRate" ref="rateWrapperRef" class="flex items-center gap-1">
            <span class="text-[11px] text-muted-foreground">$1 =</span>
            <Input
              v-model="rateDraft"
              type="number"
              min="1"
              step="any"
              aria-label="KHR exchange rate"
              class="h-6 w-20 px-1.5 text-xs tabular-nums"
              @keydown.enter.prevent="saveRate"
              @keydown.esc.prevent="cancelRate"
              @blur="saveRate"
            />
            <span class="text-[11px] text-muted-foreground">៛</span>
          </div>

          <button
            v-else
            type="button"
            class="text-[11px] text-muted-foreground hover:text-foreground"
            title="Click to change exchange rate"
            @click="startRateEdit"
          >
            $1 = {{ store.khrRate.toLocaleString('en-US') }} ៛
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div class="rounded-xl border border-border/70 bg-card px-4 py-3 shadow-xs">
          <p class="text-xs font-medium text-muted-foreground">Total spent</p>
          <p class="mt-1 text-xl font-semibold tabular-nums text-foreground">
            {{ formatCurrency(store.totalSpent, store.displayCurrency) }}
          </p>
        </div>

        <div class="rounded-xl border border-border/70 bg-card px-4 py-3 shadow-xs">
          <p class="text-xs font-medium text-muted-foreground">Today</p>
          <p class="mt-1 text-xl font-semibold tabular-nums text-foreground">
            {{ formatCurrency(store.todaySpent, store.displayCurrency) }}
          </p>
        </div>

        <div class="rounded-xl border border-border/70 bg-card px-4 py-3 shadow-xs">
          <div class="flex items-center justify-between gap-2">
            <p class="text-xs font-medium text-muted-foreground">Budget</p>
            <Button
              v-if="!editingBudget"
              variant="ghost"
              size="icon-xs"
              aria-label="Edit budget"
              class="text-muted-foreground hover:text-foreground"
              @click="startBudgetEdit"
            >
              <Pencil class="size-3" />
            </Button>
          </div>

          <div v-if="editingBudget" ref="budgetWrapperRef" class="mt-1">
            <Input
              v-model="budgetDraft"
              type="number"
              min="0"
              step="any"
              :placeholder="store.displayCurrency === 'KHR' ? 'e.g. 2000000' : 'e.g. 500'"
              aria-label="Budget amount"
              class="h-8 text-sm tabular-nums"
              @keydown.enter.prevent="saveBudget"
              @keydown.esc.prevent="cancelBudget"
              @blur="saveBudget"
            />
          </div>

          <template v-else-if="store.budgetInDisplayCurrency !== null">
            <p
              class="mt-1 text-xl font-semibold tabular-nums"
              :class="isOverBudget ? 'text-destructive' : 'text-foreground'"
            >
              {{ formatCurrency(Math.abs(remainingBudget), store.displayCurrency) }}
              <span class="text-xs font-normal text-muted-foreground">
                {{ isOverBudget ? 'over' : 'left' }}
              </span>
            </p>
          </template>

          <button
            v-else
            type="button"
            class="mt-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            @click="startBudgetEdit"
          >
            Set a budget
          </button>
        </div>
      </div>

      <div v-if="store.budgetInDisplayCurrency !== null" class="space-y-1.5">
        <div class="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Budget used ({{ formatCurrency(store.totalSpent, store.displayCurrency) }} /
            {{ formatCurrency(store.budgetInDisplayCurrency, store.displayCurrency) }})
          </span>
          <span :class="isOverBudget ? 'font-medium text-destructive' : ''">
            {{ Math.round((store.totalSpent / store.budgetInDisplayCurrency) * 100) }}%
          </span>
        </div>
        <div
          class="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          :aria-valuenow="budgetProgress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="h-full rounded-full transition-all duration-300"
            :class="isOverBudget ? 'bg-destructive' : 'bg-primary'"
            :style="{ width: `${budgetProgress}%` }"
          />
        </div>
      </div>
    </header>

    <Card class="gap-0 py-0 shadow-sm">
      <div class="border-b border-border/70 p-4">
        <SpendingForm />
      </div>
      <SpendingList />
    </Card>
  </section>
</template>
