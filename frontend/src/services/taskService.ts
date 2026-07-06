import { Task, TaskCreateInput, TaskUpdateInput } from '../types/task';

const API_URL = 'http://localhost:8000/api/tasks';

const getHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

export const taskService = {
  async getTasks(token: string): Promise<Task[]> {
    const response = await fetch(API_URL, {
      headers: getHeaders(token),
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch tasks: ${response.statusText}`);
    }
    return response.json();
  },

  async getTask(id: string, token: string): Promise<Task> {
    const response = await fetch(`${API_URL}/${id}`, {
      headers: getHeaders(token),
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch task details: ${response.statusText}`);
    }
    return response.json();
  },

  async createTask(taskData: TaskCreateInput, token: string): Promise<Task> {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(taskData),
    });
    if (!response.ok) {
      const errorMsg = await response.text();
      throw new Error(errorMsg || 'Failed to create task');
    }
    return response.json();
  },

  async updateTask(id: string, taskData: TaskUpdateInput, token: string): Promise<Task> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(taskData),
    });
    if (!response.ok) {
      const errorMsg = await response.text();
      throw new Error(errorMsg || 'Failed to update task');
    }
    return response.json();
  },

  async deleteTask(id: string, token: string): Promise<Task> {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    if (!response.ok) {
      throw new Error(`Failed to delete task: ${response.statusText}`);
    }
    return response.json();
  },
};
