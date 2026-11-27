import { defineStore } from 'pinia';
import { apiRequest } from '../api';

export const useEnrollmentsStore = defineStore('enrollments', {
  state: () => ({
    enrollments: [],
    loading: false,
    error: ''
  }),
  actions: {
    async loadForCourse(courseId) {
      if (!courseId) {
        this.enrollments = [];
        this.error = '';
        return;
      }
      this.loading = true;
      this.error = '';
      try {
        this.enrollments = await apiRequest(`/api/enrollments?courseId=${encodeURIComponent(courseId)}`);
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
    async enroll(studentId, courseId) {
      return apiRequest('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, courseId })
      });
    }
  }
});
