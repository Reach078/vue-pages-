import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { formatCurrency, getTodayDateString, useSpendingStore } from './store'

describe('spending store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('adds an expense and computes totals', () => {
    const store = useSpendingStore()
    store.addExpense({
      title: '  Coffee  ',
      amount: 4.5,
      currency: 'USD',
      category: 'food',
    })

    expect(store.expenses).toHaveLength(1)
    expect(store.expenses[0]?.title).toBe('Coffee')
    expect(store.expenses[0]?.date).toBe(getTodayDateString())
    expect(store.totalSpent).toBe(4.5)
    expect(store.todaySpent).toBe(4.5)
  })

  it('converts mixed USD and KHR expenses using the exchange rate', () => {
    const store = useSpendingStore()
    store.setKhrRate(4050)
    store.addExpense({ title: 'Coffee', amount: 2, currency: 'USD', category: 'food' })
    store.addExpense({ title: 'Noodles', amount: 8100, currency: 'KHR', category: 'food' })

    expect(store.totalSpent).toBeCloseTo(4, 5)
    expect(formatCurrency(8100, 'KHR')).toBe('8,100 ៛')

    store.setDisplayCurrency('KHR')
    expect(store.totalSpent).toBeCloseTo(16200, 5)
  })

  it('ignores invalid title or non-positive amount', () => {
    const store = useSpendingStore()
    store.addExpense({ title: '   ', amount: 10, category: 'food' })
    store.addExpense({ title: 'Lunch', amount: 0, category: 'food' })
    store.addExpense({ title: 'Lunch', amount: -5, category: 'food' })

    expect(store.expenses).toHaveLength(0)
  })

  it('filters by category, removes items, and converts budget across currencies', () => {
    const store = useSpendingStore()
    store.setKhrRate(4000)
    store.addExpense({ title: 'Lunch', amount: 12, currency: 'USD', category: 'food', date: '2026-12-10' })
    store.addExpense({ title: 'Taxi', amount: 8, currency: 'USD', category: 'transport', date: '2026-12-11' })

    store.setFilter('food')
    expect(store.filteredExpenses).toHaveLength(1)
    expect(store.filteredTotal).toBe(12)

    store.setFilter('all')
    expect(store.filteredExpenses).toHaveLength(2)
    expect(store.totalSpent).toBe(20)

    store.setBudget(100, 'USD')
    expect(store.budgetInDisplayCurrency).toBe(100)

    store.setDisplayCurrency('KHR')
    expect(store.budgetInDisplayCurrency).toBe(400000)

    const firstId = store.expenses[0]?.id
    expect(firstId).toBeDefined()
    if (firstId) store.removeExpense(firstId)
    expect(store.expenses).toHaveLength(1)

    store.clearAll()
    expect(store.expenses).toHaveLength(0)
  })
})
