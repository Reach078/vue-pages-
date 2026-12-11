export type CurrencyCode = 'USD' | 'KHR'

export type SpendingCategory = 'food' | 'transport' | 'bills' | 'shopping' | 'other'

export interface Expense {
  id: string
  title: string
  amount: number
  currency?: CurrencyCode
  category: SpendingCategory
  date: string
  createdAt: number
}

export interface SpendingBudget {
  amount: number
  currency: CurrencyCode
}

export type SpendingFilter = 'all' | SpendingCategory

export const DEFAULT_KHR_RATE = 4050

export const CURRENCIES: { code: CurrencyCode; symbol: string; label: string }[] = [
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'KHR', symbol: '៛', label: 'Riel (៛)' },
]

export const SPENDING_CATEGORIES: { value: SpendingCategory; label: string }[] = [
  { value: 'food', label: 'Food' },
  { value: 'transport', label: 'Transport' },
  { value: 'bills', label: 'Bills' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'other', label: 'Other' },
]
