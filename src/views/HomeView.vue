<script setup lang="ts">
import { ref } from 'vue'

//this is a declaration of variable
//1. what user is actively typing
const firstName = ref('')
const lastName = ref('')

//2. What hold the value only after submit button is clicked
const submittedFirstName = ref('')
const submittedLastName = ref('')

//Button submit for input
const handleSubmit = () => {
  submittedFirstName.value = firstName.value
  submittedLastName.value = lastName.value
}
</script>

<template>
  <div class="flex items-center justify-center p-4">
    <div class="w-full max-w-md rounded-xl border border-border/60 bg-card p-6 shadow-sm">
      <div class="mb-6 text-center">
        <h1 class="text-2xl font-bold tracking-tight text-foreground">Welcome</h1>
        <p class="text-sm text-muted-foreground mt-1">Please enter your information below</p>
      </div>
    </div>
  </div>
</template>
