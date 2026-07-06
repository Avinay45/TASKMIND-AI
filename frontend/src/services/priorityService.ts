import { TaskPriority } from '../types/task';

const API_URL = 'http://localhost:8000/api/ai/tasks';

export interface PriorityRecommendationData {
  id: string;
  task_id: string;
  user_id: string;
  priority_level: TaskPriority;
  priority_reason: string;
  created_at: string;
}

export const priorityService = {
  async getPriorityRecommendation(taskId: string, token: string): Promise<PriorityRecommendationData | null> {
    const response = await fetch(`${API_URL}/${taskId}/priority`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to load saved task priority recommendation: ${response.statusText}`);
    }

    return response.json();
  },

  async generatePriorityRecommendation(taskId: string, token: string): Promise<PriorityRecommendationData> {
    const response = await fetch(`${API_URL}/${taskId}/priority`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorMsg = await response.text();
      throw new Error(errorMsg || 'Failed to generate task priority recommendation.');
    }

    return response.json();
  },
};
