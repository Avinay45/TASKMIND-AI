import { DashboardResponse } from '../types/analytics';

const API_URL = 'http://localhost:8000/api/analytics/dashboard';

export const analyticsService = {
  async getDashboardData(token: string): Promise<DashboardResponse> {
    const response = await fetch(API_URL, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch dashboard metrics: ${response.statusText}`);
    }
    return response.json();
  },
};
