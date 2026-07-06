import React from 'react';
import { Task, TaskPriority, TaskStatus } from '../types/task';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => Promise<void>;
  onBreakdown: (task: Task) => void;
  onPriority: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete, onBreakdown, onPriority }) => {
  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'high':
        return 'text-red-400 bg-red-950/40 border-red-800/50';
      case 'medium':
        return 'text-brand-300 bg-brand-950/40 border-brand-800/50';
      case 'low':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-800/50';
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return 'text-emerald-400 bg-emerald-950/30 border-emerald-800/40';
      case 'in_progress':
        return 'text-amber-400 bg-amber-950/30 border-amber-800/40';
      case 'pending':
        return 'text-slate-400 bg-slate-900 border-slate-800';
    }
  };

  const getStatusLabel = (status: TaskStatus) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'in_progress':
        return 'In Progress';
      case 'pending':
        return 'Pending';
    }
  };

  const formatDueDate = (isoString: string | null) => {
    if (!isoString) return 'No due date';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Invalid date';
    }
  };

  return (
    <div className="p-5 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl shadow-xl flex flex-col justify-between hover:border-brand-500/30 transition-all duration-300 group">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between">
          <h4 className="text-base font-bold text-white tracking-tight group-hover:text-brand-300 transition-colors line-clamp-2">
            {task.title}
          </h4>
          <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </span>
        </div>

        {task.description ? (
          <p className="text-sm text-slate-400 line-clamp-3 leading-relaxed">
            {task.description}
          </p>
        ) : (
          <p className="text-sm text-slate-600 italic">No description provided</p>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-850 flex items-center justify-between">
        <div className="flex flex-col space-y-1">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Due Date</span>
          <span className="text-xs font-medium text-slate-300">
            {formatDueDate(task.due_date)}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <span className={`text-[10px] font-semibold px-2 py-1 rounded-lg border ${getStatusColor(task.status)}`}>
            {getStatusLabel(task.status)}
          </span>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => onBreakdown(task)}
              className="p-2 bg-brand-950/20 hover:bg-brand-950/60 text-brand-400 hover:text-brand-200 border border-brand-900/30 hover:border-brand-850 rounded-xl transition-all duration-150"
              title="AI Breakdown"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>
            <button
              onClick={() => onPriority(task)}
              className="p-2 bg-brand-950/20 hover:bg-brand-950/60 text-brand-400 hover:text-brand-200 border border-brand-900/30 hover:border-brand-850 rounded-xl transition-all duration-150"
              title="AI Priority Advisory"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2" />
              </svg>
            </button>
            <button
              onClick={() => onEdit(task)}
              className="p-2 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 hover:border-slate-700 rounded-xl transition-all duration-150"
              title="Edit Task"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete this task?')) {
                  onDelete(task.id);
                }
              }}
              className="p-2 bg-red-950/20 hover:bg-red-950/60 text-red-400 hover:text-red-200 border border-red-900/30 hover:border-red-800 rounded-xl transition-all duration-150"
              title="Delete Task"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

