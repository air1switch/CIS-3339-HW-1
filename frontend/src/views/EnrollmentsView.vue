<script setup>
import { computed, onMounted, ref } from 'vue';
import { useCoursesStore } from '../stores/courses';
import { useEnrollmentsStore } from '../stores/enrollments';
import { useStudentsStore } from '../stores/students';

const studentsStore = useStudentsStore();
const coursesStore = useCoursesStore();
const enrollmentsStore = useEnrollmentsStore();
const selectedStudentId = ref('');
const selectedCourseId = ref('');
const feedback = ref('');
const formError = ref('');
const isSubmitting = ref(false);
const selectedCourse = computed(() =>
  coursesStore.courses.find((course) => course._id === selectedCourseId.value)
);

onMounted(() => {
  Promise.all([studentsStore.loadStudents(), coursesStore.loadCourses()]);
});

async function changeCourse() {
  feedback.value = '';
  await enrollmentsStore.loadForCourse(selectedCourseId.value);
}

async function addEnrollment() {
  feedback.value = '';
  formError.value = '';
  if (!selectedStudentId.value || !selectedCourseId.value) {
    formError.value = 'Select both a student and a course.';
    return;
  }

  isSubmitting.value = true;
  try {
    await enrollmentsStore.enroll(selectedStudentId.value, selectedCourseId.value);
    const student = studentsStore.students.find((item) => item._id === selectedStudentId.value);
    feedback.value = `${student ? student.name : 'Student'} was enrolled in ${selectedCourse.value.name}.`;
    await enrollmentsStore.loadForCourse(selectedCourseId.value);
  } catch (error) {
    formError.value = error.message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <section class="page-heading">
    <div>
      <p class="eyebrow">STUDENT REGISTRATION</p>
      <h1>Course enrollments</h1>
      <p class="subtitle">Enroll students and review each course roster.</p>
    </div>
    <div class="record-count" aria-live="polite">
      <span class="count-number">{{ enrollmentsStore.enrollments.length }}</span>
      <span>in selected course</span>
    </div>
  </section>

  <p v-if="feedback" class="notice success" role="status">{{ feedback }}</p>
  <p v-if="formError" class="notice error" role="alert">{{ formError }}</p>
  <p v-if="studentsStore.error" class="notice error" role="alert">{{ studentsStore.error }}</p>
  <p v-if="coursesStore.error" class="notice error" role="alert">{{ coursesStore.error }}</p>
  <p v-if="enrollmentsStore.error" class="notice error" role="alert">{{ enrollmentsStore.error }}</p>

  <section class="content-grid">
    <article class="card">
      <div class="card-heading">
        <div class="icon-badge" aria-hidden="true">+</div>
        <div>
          <h2>Enroll a student</h2>
          <p>Choose existing records returned by the server.</p>
        </div>
      </div>
      <form class="student-form" @submit.prevent="addEnrollment">
        <label>
          Student
          <select v-model="selectedStudentId" name="student" required>
            <option value="" disabled>Select a student</option>
            <option v-for="student in studentsStore.students" :key="student._id" :value="student._id">
              {{ student.name }} ({{ student.id }})
            </option>
          </select>
        </label>
        <label>
          Course
          <select v-model="selectedCourseId" name="course" required @change="changeCourse">
            <option value="" disabled>Select a course</option>
            <option v-for="course in coursesStore.courses" :key="course._id" :value="course._id">
              {{ course.courseId }} - {{ course.name }}
            </option>
          </select>
        </label>
        <p v-if="studentsStore.students.length === 0 || coursesStore.courses.length === 0" class="form-help">
          Add at least one student and one course before creating an enrollment.
        </p>
        <button
          class="button primary full-width"
          type="submit"
          :disabled="isSubmitting || studentsStore.loading || coursesStore.loading || !studentsStore.students.length || !coursesStore.courses.length"
        >
          {{ isSubmitting ? 'Enrolling...' : 'Enroll student' }}
        </button>
      </form>
    </article>

    <article class="card directory-card">
      <div class="directory-header">
        <h2>Course roster</h2>
        <p>{{ selectedCourse ? `${selectedCourse.courseId} - ${selectedCourse.name}` : 'Select a course to view enrolled students.' }}</p>
      </div>
      <div v-if="!selectedCourseId" class="empty-state">
        <span class="empty-icon" aria-hidden="true">◎</span>
        <strong>No course selected</strong>
        <span>Choose a course in the enrollment form to view its roster.</span>
      </div>
      <div v-else-if="enrollmentsStore.loading" class="empty-state" role="status">Loading course roster...</div>
      <div v-else-if="enrollmentsStore.enrollments.length === 0" class="empty-state">
        <span class="empty-icon" aria-hidden="true">◎</span>
        <strong>No enrolled students</strong>
        <span>Students enrolled in this course will appear here.</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Student</th>
              <th scope="col">Student ID</th>
              <th scope="col">Phone</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="enrollment in enrollmentsStore.enrollments" :key="enrollment._id">
              <td class="student-name">{{ enrollment.student.name }}</td>
              <td>{{ enrollment.student.id }}</td>
              <td>{{ enrollment.student.phone }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  </section>
</template>
