import { ref, watch, type Ref } from 'vue'

export function useLocalStorage<T>(key: string, initialValue: T): Ref<T> {
  let parsed = initialValue
  try {
    const stored = localStorage.getItem(key)
    if (stored !== null) {
      parsed = JSON.parse(stored) as T
    }
  } catch {
    parsed = initialValue
  }

  const data = ref<T>(parsed) as Ref<T>

  watch(
    data,
    (value) => {
      localStorage.setItem(key, JSON.stringify(value))
    },
    { deep: true },
  )

  return data
}
