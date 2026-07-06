import { Task } from './task';

export interface DashboardMetrics {
  total_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  completed_tasks: number;
  high_priority_tasks: number;
  completion_rate: number;
}

export interface DashboardInsights {
  due_today: Task[];
  due_this_week: Task[];
  overdue: Task[];
  recent_tasks: Task[];
}

export interface DashboardResponse {
  metrics: DashboardMetrics;
  insights: DashboardInsights;
}
