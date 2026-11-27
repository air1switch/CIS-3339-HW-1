import { defineStore } from 'pinia';
import { apiRequest } from '../api';

export const useStudentsStore = defineStore('students', {
  state: () => ({
    students: [],
    loading: false,
    error: ''
  }),
  actions: {
    async loadStudents(name = '') {
      this.loading = true;
      this.error = '';
      try {
        const query = name ? `?name=${encodeURIComponent(name)}` : '';
        this.students = await apiRequest(`/api/students${query}`);
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
    async addStudent(student) {
      const created = await apiRequest('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student)
      });
      this.students = [...this.students, created].sort((a, b) => a.name.localeCompare(b.name));
      return created;
    },
    async deleteStudent(id) {
      await apiRequest(`/api/students/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      this.students = this.students.filter((student) => student.id !== id);
    }
  }
});
