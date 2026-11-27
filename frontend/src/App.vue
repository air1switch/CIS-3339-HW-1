<script setup>
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/" aria-label="Campus Desk home">
        <span class="brand-mark" aria-hidden="true">C</span>
        <span>Campus Desk</span>
      </RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink class="nav-link" to="/">Students</RouterLink>
        <RouterLink class="nav-link" to="/courses">Courses</RouterLink>
        <RouterLink class="nav-link" to="/enrollments">Enrollments</RouterLink>
      </nav>
    </header>
    <main class="main-content">
      <RouterView />
    </main>
    <footer class="footer">Student Management System</footer>
  </div>
</template>
