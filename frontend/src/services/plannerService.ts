export interface DailyPlanItem {
  time_block: string;
  task: string;
  reason: string;
}

export interface DailyPlanResponseData {
  id: string;
  user_id: string;
  plan_date: string;
  generated_plan: DailyPlanItem[];
  created_at: string;
}

const API_URL = 'http://localhost:8000/api/ai/daily-plan';

export const plannerService = {
  async getDailyPlan(token: string, dateStr?: string): Promise<DailyPlanResponseData | null> {
    const url = dateStr ? `${API_URL}?plan_date=${dateStr}` : API_URL;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to load daily plan: ${response.statusText}`);
    }

    return response.json();
  },

  async generateDailyPlan(token: string, dateStr?: string): Promise<DailyPlanResponseData> {
    const url = dateStr ? `${API_URL}?plan_date=${dateStr}` : API_URL;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorMsg = await response.text();
      throw new Error(errorMsg || 'Failed to generate daily plan.');
    }

    return response.json();
  },
};
