<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import FeedbackMessage from '../components/FeedbackMessage.vue';
import IconBadge from '../components/IconBadge.vue';
import PageHeading from '../components/PageHeading.vue';
import { useStudentsStore } from '../stores/students';

const store = useStudentsStore();
const form = reactive({ name: '', id: '', phone: '', zip: '' });
const search = ref('');
const feedback = ref('');
const formError = ref('');
const searching = ref(false);
const displayedStudents = computed(() => store.students);

onMounted(() => store.loadStudents());

async function addStudent() {
  feedback.value = '';
  formError.value = '';
  const student = Object.fromEntries(
    Object.entries(form).map(([key, value]) => [key, value.trim()])
  );
  if (Object.values(student).some((value) => !value)) {
    formError.value = 'Please complete every field.';
    return;
  }

  try {
    const created = await store.addStudent(student);
    feedback.value = `${created.name} was added successfully.`;
    Object.assign(form, { name: '', id: '', phone: '', zip: '' });
  } catch (error) {
    formError.value = error.message;
  }
}

async function searchStudents() {
  feedback.value = '';
  searching.value = true;
  await store.loadStudents(search.value.trim());
  searching.value = false;
  if (!store.error && search.value.trim() && displayedStudents.value.length === 0) {
    feedback.value = 'No student found with that name.';
  }
}

async function clearSearch() {
  search.value = '';
  feedback.value = '';
  await store.loadStudents();
}

async function deleteStudent(student) {
  if (!window.confirm(`Delete ${student.name} (ID ${student.id})?`)) return;
  feedback.value = '';
  try {
    await store.deleteStudent(student.id);
    feedback.value = `${student.name} was deleted.`;
  } catch (error) {
    store.error = error.message;
  }
}
</script>

<template>
  <PageHeading
    eyebrow="CAMPUS DIRECTORY"
    title="Student management"
    subtitle="Keep student records organized and easy to find."
    :count="displayedStudents.length"
    count-label="visible students"
  />

  <FeedbackMessage variant="success" :message="feedback" />
  <FeedbackMessage variant="error" :message="formError" />
  <FeedbackMessage variant="error" :message="store.error" />

  <section class="content-grid">
    <article class="card form-card">
      <div class="card-heading">
        <IconBadge>+</IconBadge>
        <div>
          <h2>Add a student</h2>
          <p>Enter the student's contact and ID details.</p>
        </div>
      </div>
      <form class="student-form" @submit.prevent="addStudent">
        <label>
          Full name
          <input v-model="form.name" name="name" autocomplete="name" required maxlength="100" placeholder="e.g. Jordan Lee" />
        </label>
        <label>
          Student ID
          <input v-model="form.id" name="studentId" required maxlength="40" placeholder="e.g. 1001" />
        </label>
        <div class="form-row">
          <label>
            Phone number
            <input v-model="form.phone" name="phone" type="tel" autocomplete="tel" required maxlength="30" placeholder="555-123-4567" />
          </label>
          <label>
            ZIP code
            <input v-model="form.zip" name="zip" autocomplete="postal-code" required maxlength="12" placeholder="77001" />
          </label>
        </div>
        <button class="button primary full-width" type="submit">Add student</button>
      </form>
    </article>

    <article class="card directory-card">
      <div class="directory-header">
        <div>
          <h2>Student directory</h2>
          <p>Search and manage student records.</p>
        </div>
      </div>
      <form class="search-form" @submit.prevent="searchStudents">
        <label class="sr-only" for="student-search">Search students by name</label>
        <input id="student-search" v-model="search" type="search" placeholder="Search by student name" />
        <button class="button secondary" type="submit" :disabled="searching">
          {{ searching ? 'Searching...' : 'Search' }}
        </button>
        <button v-if="search" class="button quiet" type="button" @click="clearSearch">Clear</button>
      </form>

      <div v-if="store.loading" class="empty-state" role="status">Loading students...</div>
      <div v-else-if="displayedStudents.length === 0" class="empty-state">
        <span class="empty-icon" aria-hidden="true">◎</span>
        <strong>{{ search ? 'No matching students' : 'No students yet' }}</strong>
        <span>{{ search ? 'Try another name or clear the search.' : 'Add a student to start your directory.' }}</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Student</th>
              <th scope="col">ID</th>
              <th scope="col">Phone</th>
              <th scope="col">ZIP</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in displayedStudents" :key="student.id">
              <td class="student-name">{{ student.name }}</td>
              <td>{{ student.id }}</td>
              <td>{{ student.phone }}</td>
              <td>{{ student.zip }}</td>
              <td>
                <button class="delete-button" type="button" :aria-label="`Delete ${student.name}`" @click="deleteStudent(student)">
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  </section>
</template>
