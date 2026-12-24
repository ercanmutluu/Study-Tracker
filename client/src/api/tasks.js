import { request } from './request.js';

export const getTasks = (params) => request(`/api/tasks?${new URLSearchParams(params)}`);
export const createTask = (body) => request('/api/tasks', { method: 'POST', body });
export const updateTask = (id, body) => request(`/api/tasks/${id}`, { method: 'PATCH', body });
export const deleteTask = (id) => request(`/api/tasks/${id}`, { method: 'DELETE' });
