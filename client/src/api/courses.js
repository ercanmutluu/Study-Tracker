import { request } from './request.js';

export const getCourses = () => request('/api/courses');
export const getCourse = (id) => request(`/api/courses/${id}`);
export const createCourse = (body) => request('/api/courses', { method: 'POST', body });
export const deleteCourse = (id) => request(`/api/courses/${id}`, { method: 'DELETE' });
