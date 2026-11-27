import { defineStore } from 'pinia';
import { apiRequest } from '../api';

export const useCoursesStore = defineStore('courses', {
  state: () => ({
    courses: [],
    loading: false,
    error: ''
  }),
  actions: {
    async loadCourses() {
      this.loading = true;
      this.error = '';
      try {
        this.courses = await apiRequest('/api/courses');
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
    async addCourse(course) {
      const created = await apiRequest('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(course)
      });
      this.courses = [...this.courses, created].sort((a, b) => a.courseId.localeCompare(b.courseId));
      return created;
    },
    async deleteCourse(courseId) {
      await apiRequest(`/api/courses/${encodeURIComponent(courseId)}`, {
        method: 'DELETE'
      });
      this.courses = this.courses.filter((course) => course.courseId !== courseId);
    }
  }
});
