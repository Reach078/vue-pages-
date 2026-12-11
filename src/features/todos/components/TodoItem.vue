<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { Pencil, Trash2 } from '@lucide/vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTodoStore } from '../store'
import type { Todo } from '../types'

const props = defineProps<{ todo: Todo }>()
const store = useTodoStore()

const isEditing = ref(false)
const draft = ref('')
const editWrapperRef = ref<HTMLElement | null>(null)

async function startEditing() {
  draft.value = props.todo.text
  isEditing.value = true
  await nextTick()
  const input = editWrapperRef.value?.querySelector('input')
  input?.focus()
  input?.select()
}

function saveEdit() {
  if (!isEditing.value) return
  if (draft.value.trim()) {
    store.updateTodo(props.todo.id, draft.value)
  }
  isEditing.value = false
}

function cancelEdit() {
  isEditing.value = false
  draft.value = props.todo.text
}
</script>

<template>
  <li class="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40">
    <Checkbox
      :model-value="props.todo.done"
      :aria-label="`Mark ${props.todo.text} as ${props.todo.done ? 'active' : 'completed'}`"
      @update:model-value="store.toggleTodo(props.todo.id)"
    />

    <div v-if="isEditing" ref="editWrapperRef" class="flex-1">
      <Input
        v-model="draft"
        aria-label="Edit task"
        class="h-8 text-sm"
        @keydown.enter.prevent="saveEdit"
        @keydown.esc.prevent="cancelEdit"
        @blur="saveEdit"
      />
    </div>

    <span
      v-else
      class="flex-1 cursor-pointer select-none break-words text-sm leading-snug transition-colors"
      :class="props.todo.done ? 'line-through text-muted-foreground' : 'text-foreground'"
      title="Double-click to edit"
      @dblclick="startEditing"
    >
      {{ props.todo.text }}
    </span>

    <div
      v-if="!isEditing"
      class="flex items-center gap-1 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100"
    >
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Edit task"
        class="text-muted-foreground hover:text-foreground"
        @click="startEditing"
      >
        <Pencil class="size-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Delete task"
        class="text-muted-foreground hover:text-destructive"
        @click="store.removeTodo(props.todo.id)"
      >
        <Trash2 class="size-3.5" />
      </Button>
    </div>
  </li>
</template>
