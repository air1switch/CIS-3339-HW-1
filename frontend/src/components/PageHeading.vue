<script setup>
defineProps({
  eyebrow: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  count: { type: [Number, String], required: true },
  countLabel: { type: String, required: true }
});
</script>

<template>
  <section class="page-heading">
    <div>
      <p class="eyebrow">{{ eyebrow }}</p>
      <h1>{{ title }}</h1>
      <p class="subtitle">{{ subtitle }}</p>
    </div>
    <div class="record-count" aria-live="polite">
      <span class="count-number">{{ count }}</span>
      <span>{{ countLabel }}</span>
    </div>
  </section>
</template>
