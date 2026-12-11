import { createPinia, setActivePinia } from 'pinia'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import TodoView from '@/views/TodoView.vue'

describe('TodoView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('shows empty state initially and lets the user add, complete, filter, and clear tasks', async () => {
    const wrapper = mount(TodoView)

    expect(wrapper.text()).toContain('No tasks yet')

    const input = wrapper.get('input[aria-label="New task"]')
    await input.setValue('Buy milk')
    await wrapper.get('form').trigger('submit')

    expect(wrapper.text()).toContain('Buy milk')
    expect(wrapper.text()).toContain('1 item left')
    expect(wrapper.text()).toContain('0% done')

    await wrapper.get('button[role="checkbox"]').trigger('click')
    expect(wrapper.text()).toContain('0 items left')
    expect(wrapper.text()).toContain('100% done')

    await wrapper.get('button[aria-label="Delete task"]').trigger('click')
    expect(wrapper.text()).toContain('No tasks yet')
  })

  it('clears the draft input with the inline clear button', async () => {
    const wrapper = mount(TodoView)
    const input = wrapper.get('input[aria-label="New task"]')

    await input.setValue('Draft task')
    const clearBtn = wrapper.get('button[aria-label="Clear input"]')
    await clearBtn.trigger('click')

    expect((input.element as HTMLInputElement).value).toBe('')
    expect(wrapper.find('button[aria-label="Clear input"]').exists()).toBe(false)
  })
})
