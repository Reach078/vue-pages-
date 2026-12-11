import { setActivePinia, createPinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useTodoStore } from './store'

describe('todo store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('adds a todo', () => {
    const store = useTodoStore()
    store.addTodo('  Learn Vue  ')
    expect(store.todos).toHaveLength(1)
    const first = store.todos[0]
    expect(first?.text).toBe('Learn Vue')
    expect(first?.done).toBe(false)
  })

  it('ignores empty or whitespace-only text', () => {
    const store = useTodoStore()
    store.addTodo('   ')
    expect(store.todos).toHaveLength(0)
  })

  it('toggles a todo', () => {
    const store = useTodoStore()
    store.addTodo('Learn Vue')
    const first = store.todos[0]
    expect(first).toBeDefined()
    if (!first) return

    store.toggleTodo(first.id)
    expect(first.done).toBe(true)
    expect(store.completedCount).toBe(1)
    expect(store.remainingCount).toBe(0)
  })

  it('updates and removes a todo', () => {
    const store = useTodoStore()
    store.addTodo('Old task')
    const first = store.todos[0]
    expect(first).toBeDefined()
    if (!first) return

    store.updateTodo(first.id, '  Updated task  ')
    expect(first.text).toBe('Updated task')

    store.updateTodo(first.id, '   ')
    expect(first.text).toBe('Updated task')

    store.removeTodo(first.id)
    expect(store.todos).toHaveLength(0)
  })

  it('filters by active/completed and clears completed', () => {
    const store = useTodoStore()
    store.addTodo('A')
    store.addTodo('B')
    const first = store.todos[0]
    expect(first).toBeDefined()
    if (!first) return

    store.toggleTodo(first.id)

    store.setFilter('completed')
    expect(store.filteredTodos).toHaveLength(1)

    store.setFilter('active')
    expect(store.filteredTodos).toHaveLength(1)

    store.setFilter('all')
    expect(store.filteredTodos).toHaveLength(2)

    store.clearCompleted()
    expect(store.todos).toHaveLength(1)
    expect(store.todos[0]?.text).toBe('B')
  })
})
