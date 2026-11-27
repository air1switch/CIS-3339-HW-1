<script setup>
defineProps({
  message: { type: String, default: '' },
  variant: {
    type: String,
    required: true,
    validator: (value) => ['success', 'error'].includes(value)
  }
});
</script>

<template>
  <p
    v-if="message"
    class="notice"
    :class="variant"
    :role="variant === 'error' ? 'alert' : 'status'"
  >
    {{ message }}
  </p>
</template>
