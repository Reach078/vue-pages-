import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import SpendingView from '@/views/SpendingView.vue'

describe('SpendingView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('adds USD and Riel expenses, switches display currency, tracks budget, and deletes', async () => {
    const wrapper = mount(SpendingView)

    expect(wrapper.text()).toContain('No expenses recorded yet')

    await wrapper.get('input[aria-label="Expense description"]').setValue('Iced Latte')
    await wrapper.get('input[aria-label="Expense amount"]').setValue('3.75')
    await wrapper.get('select[aria-label="Expense currency"]').setValue('USD')
    await wrapper.get('select[aria-label="Expense category"]').setValue('food')
    await wrapper.get('form').trigger('submit')

    await wrapper.get('input[aria-label="Expense description"]').setValue('Tuk Tuk')
    const amountInput = wrapper.get('input[aria-label="Expense amount"]')
    await wrapper.get('select[aria-label="Expense currency"]').setValue('KHR')
    await amountInput.setValue('6000')
    expect((amountInput.element as HTMLInputElement).checkValidity()).toBe(true)
    await amountInput.setValue('8100')
    await wrapper.get('select[aria-label="Expense category"]').setValue('transport')
    await wrapper.get('form').trigger('submit')

    expect(wrapper.text()).toContain('Iced Latte')
    expect(wrapper.text()).toContain('8,100 ៛')
    expect(wrapper.text()).toContain('$5.75')
    expect(wrapper.text()).toContain('2 entries')

    await wrapper.get('button[aria-label="Edit budget"]').trigger('click')
    const budgetInput = wrapper.get('input[aria-label="Budget amount"]')
    await budgetInput.setValue('20')
    await budgetInput.trigger('keydown.enter')

    expect(wrapper.text()).toContain('$14.25')
    expect(wrapper.text()).toContain('left')

    const rielToggle = wrapper.findAll('div[role="group"] button').find((b) => b.text().includes('Riel'))
    expect(rielToggle).toBeDefined()
    await rielToggle?.trigger('click')

    expect(wrapper.text()).toContain('23,288 ៛')

    await wrapper.get('button[aria-label="Delete Iced Latte"]').trigger('click')
    await wrapper.get('button[aria-label="Delete Tuk Tuk"]').trigger('click')

    expect(wrapper.text()).toContain('No expenses recorded yet')
  })
})
