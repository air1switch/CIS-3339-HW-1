<script setup>
import { onMounted, reactive, ref } from 'vue';
import FeedbackMessage from '../components/FeedbackMessage.vue';
import IconBadge from '../components/IconBadge.vue';
import PageHeading from '../components/PageHeading.vue';
import { useCoursesStore } from '../stores/courses';

const store = useCoursesStore();
const form = reactive({ courseId: '', name: '' });
const feedback = ref('');
const formError = ref('');

onMounted(() => store.loadCourses());

async function addCourse() {
  feedback.value = '';
  formError.value = '';
  const course = {
    courseId: form.courseId.trim(),
    name: form.name.trim()
  };
  if (!course.courseId || !course.name) {
    formError.value = 'Please enter both a course ID and course name.';
    return;
  }

  try {
    const created = await store.addCourse(course);
    feedback.value = `${created.courseId} was added successfully.`;
    Object.assign(form, { courseId: '', name: '' });
  } catch (error) {
    formError.value = error.message;
  }
}

async function deleteCourse(course) {
  const prompt = `Delete ${course.courseId} - ${course.name}? Its enrollments will also be removed.`;
  if (!window.confirm(prompt)) return;
  feedback.value = '';
  store.error = '';
  try {
    await store.deleteCourse(course.courseId);
    feedback.value = `${course.courseId} and its enrollments were deleted.`;
  } catch (error) {
    store.error = error.message;
  }
}
</script>

<template>
  <PageHeading
    eyebrow="ACADEMIC CATALOG"
    title="Course management"
    subtitle="Maintain the courses available for student enrollment."
    :count="store.courses.length"
    count-label="courses"
  />

  <FeedbackMessage variant="success" :message="feedback" />
  <FeedbackMessage variant="error" :message="formError" />
  <FeedbackMessage variant="error" :message="store.error" />

  <section class="content-grid">
    <article class="card">
      <div class="card-heading">
        <IconBadge>+</IconBadge>
        <div>
          <h2>Add a course</h2>
          <p>Provide a unique course ID and its name.</p>
        </div>
      </div>
      <form class="student-form" @submit.prevent="addCourse">
        <label>
          Course ID
          <input v-model="form.courseId" name="courseId" required maxlength="40" placeholder="e.g. CIS 3339" />
        </label>
        <label>
          Course name
          <input v-model="form.name" name="courseName" required maxlength="120" placeholder="e.g. Enterprise Applications Development" />
        </label>
        <button class="button primary full-width" type="submit">Add course</button>
      </form>
    </article>

    <article class="card directory-card">
      <div class="directory-header">
        <h2>Course catalog</h2>
        <p>Courses are sorted by ID. Deleting a course also removes its enrollments.</p>
      </div>
      <div v-if="store.loading" class="empty-state" role="status">Loading courses...</div>
      <div v-else-if="store.courses.length === 0" class="empty-state">
        <span class="empty-icon" aria-hidden="true">◎</span>
        <strong>No courses yet</strong>
        <span>Add a course to make it available for enrollment.</span>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Course ID</th>
              <th scope="col">Course name</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="course in store.courses" :key="course._id">
              <td class="student-name">{{ course.courseId }}</td>
              <td>{{ course.name }}</td>
              <td>
                <button class="delete-button" type="button" :aria-label="`Delete ${course.courseId}`" @click="deleteCourse(course)">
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
