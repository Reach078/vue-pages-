import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '@/composables/useLocalStorage'
import {
  DEFAULT_KHR_RATE,
  type CurrencyCode,
  type Expense,
  type SpendingBudget,
  type SpendingCategory,
  type SpendingFilter,
} from './types'

function createExpenseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  khrRate = DEFAULT_KHR_RATE,
): number {
  if (from === to) return amount
  const safeRate = Number.isFinite(khrRate) && khrRate > 0 ? khrRate : DEFAULT_KHR_RATE
  if (from === 'USD' && to === 'KHR') return amount * safeRate
  return amount / safeRate
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'USD'): string {
  if (currency === 'KHR') {
    const rounded = Math.round(amount)
    return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(rounded)} ៛`
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function roundByCurrency(amount: number, currency: CurrencyCode): number {
  if (currency === 'KHR') return Math.round(amount)
  return Math.round(amount * 100) / 100
}

export const useSpendingStore = defineStore('spending', () => {
  const expenses = useLocalStorage<Expense[]>('spending-expenses', [])
  const filter = useLocalStorage<SpendingFilter>('spending-filter', 'all')
  const displayCurrency = useLocalStorage<CurrencyCode>('spending-currency', 'USD')
  const khrRate = useLocalStorage<number>('spending-khr-rate', DEFAULT_KHR_RATE)
  const rawBudget = useLocalStorage<SpendingBudget | number | null>('spending-budget', null)

  const budget = computed<SpendingBudget | null>(() => {
    if (rawBudget.value === null) return null
    if (typeof rawBudget.value === 'number') {
      return Number.isFinite(rawBudget.value) && rawBudget.value > 0
        ? { amount: rawBudget.value, currency: 'USD' }
        : null
    }
    return rawBudget.value
  })

  const budgetInDisplayCurrency = computed<number | null>(() => {
    if (!budget.value) return null
    return convertCurrency(
      budget.value.amount,
      budget.value.currency,
      displayCurrency.value,
      khrRate.value,
    )
  })

  const sortedExpenses = computed(() =>
    [...expenses.value].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date)
      return b.createdAt - a.createdAt
    }),
  )

  const filteredExpenses = computed(() => {
    if (filter.value === 'all') return sortedExpenses.value
    return sortedExpenses.value.filter((item) => item.category === filter.value)
  })

  function toDisplay(item: Expense): number {
    return convertCurrency(
      item.amount,
      item.currency ?? 'USD',
      displayCurrency.value,
      khrRate.value,
    )
  }

  const totalSpent = computed(() =>
    expenses.value.reduce((sum, item) => sum + toDisplay(item), 0),
  )

  const todaySpent = computed(() => {
    const today = getTodayDateString()
    return expenses.value
      .filter((item) => item.date === today)
      .reduce((sum, item) => sum + toDisplay(item), 0)
  })

  const filteredTotal = computed(() =>
    filteredExpenses.value.reduce((sum, item) => sum + toDisplay(item), 0),
  )

  const countByCategory = computed(() => {
    const counts: Record<SpendingCategory, number> = {
      food: 0,
      transport: 0,
      bills: 0,
      shopping: 0,
      other: 0,
    }
    for (const item of expenses.value) {
      counts[item.category] += 1
    }
    return counts
  })

  function addExpense(input: {
    title: string
    amount: number
    currency?: CurrencyCode
    category: SpendingCategory
    date?: string
  }) {
    const trimmed = input.title.trim()
    if (!trimmed) return
    if (!Number.isFinite(input.amount) || input.amount <= 0) return

    const currency = input.currency ?? displayCurrency.value

    expenses.value.push({
      id: createExpenseId(),
      title: trimmed,
      amount: roundByCurrency(input.amount, currency),
      currency,
      category: input.category,
      date: input.date || getTodayDateString(),
      createdAt: Date.now(),
    })
  }

  function removeExpense(id: string) {
    expenses.value = expenses.value.filter((item) => item.id !== id)
  }

  function setFilter(value: SpendingFilter) {
    filter.value = value
  }

  function setDisplayCurrency(currency: CurrencyCode) {
    displayCurrency.value = currency
  }

  function setKhrRate(rate: number) {
    if (!Number.isFinite(rate) || rate <= 0) return
    khrRate.value = Math.round(rate)
  }

  function setBudget(value: number | null, currency: CurrencyCode = displayCurrency.value) {
    if (value === null || !Number.isFinite(value) || value <= 0) {
      rawBudget.value = null
      return
    }
    rawBudget.value = {
      amount: roundByCurrency(value, currency),
      currency,
    }
  }

  function clearAll() {
    expenses.value = []
  }

  return {
    expenses,
    filter,
    displayCurrency,
    khrRate,
    budget,
    budgetInDisplayCurrency,
    filteredExpenses,
    totalSpent,
    todaySpent,
    filteredTotal,
    countByCategory,
    addExpense,
    removeExpense,
    setFilter,
    setDisplayCurrency,
    setKhrRate,
    setBudget,
    clearAll,
  }
})
