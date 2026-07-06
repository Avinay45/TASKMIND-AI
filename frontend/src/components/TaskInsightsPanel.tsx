import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardInsights } from '../types/analytics';
import { Task } from '../types/task';

interface TaskInsightsPanelProps {
  insights: DashboardInsights;
}

type TabType = 'overdue' | 'due_today' | 'due_this_week' | 'recent';

export const TaskInsightsPanel: React.FC<TaskInsightsPanelProps> = ({ insights }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overdue');
  const navigate = useNavigate();

  const getPriorityDotColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-brand-400';
      case 'low':
        return 'bg-emerald-500';
      default:
        return 'bg-slate-400';
    }
  };

  const getStatusBadgeStyles = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-emerald-400 bg-emerald-950/20 border-emerald-900/40';
      case 'in_progress':
        return 'text-amber-400 bg-amber-950/20 border-amber-900/40';
      case 'pending':
      default:
        return 'text-slate-400 bg-slate-900 border-slate-800';
    }
  };

  const getActiveList = (): Task[] => {
    switch (activeTab) {
      case 'overdue':
        return insights.overdue;
      case 'due_today':
        return insights.due_today;
      case 'due_this_week':
        return insights.due_this_week;
      case 'recent':
        return insights.recent_tasks;
    }
  };

  const tabs: { type: TabType; label: string; count: number; badgeColor?: string }[] = [
    { type: 'overdue', label: 'Overdue', count: insights.overdue.length, badgeColor: 'bg-red-500/20 text-red-400 border border-red-800/40' },
    { type: 'due_today', label: 'Due Today', count: insights.due_today.length },
    { type: 'due_this_week', label: 'Due This Week', count: insights.due_this_week.length },
    { type: 'recent', label: 'Recent', count: insights.recent_tasks.length },
  ];

  const activeList = getActiveList();

  return (
    <div className="p-6 bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-xl space-y-6">
      <div className="space-y-1">
        <h3 className="text-lg font-bold text-white">Productivity Insights</h3>
        <p className="text-xs text-slate-400">Target critical actions and track timeline distributions.</p>
      </div>

      {/* Tabs navigation */}
      <div className="flex flex-wrap border-b border-slate-850 gap-2 pb-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.type;
          return (
            <button
              key={tab.type}
              onClick={() => setActiveTab(tab.type)}
              className={`flex items-center space-x-2 py-2.5 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 border ${
                isActive
                  ? 'bg-brand-500/10 text-brand-300 border-brand-500/30'
                  : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-950/40'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                tab.badgeColor || (isActive ? 'bg-brand-500/20 text-brand-400' : 'bg-slate-800 text-slate-500')
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Segmented lists */}
      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
        {activeList.length === 0 ? (
          <div className="py-12 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-650 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
            </svg>
            <p className="text-sm font-semibold text-slate-450">Everything is in order</p>
            <p className="text-xs text-slate-500 mt-0.5">No tasks match this filter category.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-850">
            {activeList.map((task) => (
              <div
                key={task.id}
                className="py-3.5 flex items-center justify-between hover:bg-slate-850/20 px-2 rounded-xl transition-all duration-150 group"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${getPriorityDotColor(task.priority)}`} />
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-slate-250 truncate group-hover:text-white transition-colors">
                      {task.title}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {task.due_date ? `Due: ${new Date(task.due_date).toLocaleDateString()}` : 'No due date'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getStatusBadgeStyles(task.status)}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                  <button
                    onClick={() => navigate('/tasks')}
                    className="p-1.5 bg-slate-950 hover:bg-brand-650 hover:text-white border border-slate-850 hover:border-brand-500 text-slate-450 rounded-lg transition-all"
                    title="Open task board"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
