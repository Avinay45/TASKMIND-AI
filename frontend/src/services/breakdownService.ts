const API_URL = 'http://localhost:8000/api/ai/tasks';

export interface BreakdownData {
  id: string;
  task_id: string;
  user_id: string;
  generated_plan: string[];
  created_at: string;
}

export const breakdownService = {
  async getBreakdown(taskId: string, token: string): Promise<BreakdownData | null> {
    const response = await fetch(`${API_URL}/${taskId}/breakdown`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to load saved task breakdown: ${response.statusText}`);
    }

    return response.json();
  },

  async generateBreakdown(taskId: string, token: string): Promise<BreakdownData> {
    const response = await fetch(`${API_URL}/${taskId}/breakdown`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorMsg = await response.text();
      throw new Error(errorMsg || 'Failed to generate AI task breakdown.');
    }

    return response.json();
  },
};
