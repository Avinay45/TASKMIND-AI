import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Task, TaskPriority } from '../types/task';
import { priorityService, PriorityRecommendationData } from '../services/priorityService';
import { taskService } from '../services/taskService';

interface TaskPriorityModalProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onApplyPriority: (taskId: string, priority: TaskPriority) => void;
}

export const TaskPriorityModal: React.FC<TaskPriorityModalProps> = ({
  isOpen,
  task,
  onClose,
  onApplyPriority,
}) => {
  const { session } = useAuth();
  const [recommendation, setRecommendation] = useState<PriorityRecommendationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [applying, setApplying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const token = session?.access_token;

  const loadSavedRecommendation = async () => {
    if (!task || !token) return;
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    setRecommendation(null);
    try {
      const data = await priorityService.getPriorityRecommendation(task.id, token);
      setRecommendation(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to check for saved priority recommendations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && task) {
      loadSavedRecommendation();
    }
  }, [isOpen, task]);

  if (!isOpen || !task) return null;

  const handleGenerate = async () => {
    if (!token) return;
    setGenerating(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const data = await priorityService.generatePriorityRecommendation(task.id, token);
      setRecommendation(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to generate task priority recommendation.');
    } finally {
      setGenerating(false);
    }
  };

  const handleApplyRecommendation = async () => {
    if (!token || !recommendation) return;
    setApplying(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      // Update task priority in Database
      await taskService.updateTask(task.id, { priority: recommendation.priority_level }, token);
      
      // Update local task state list on frontend board
      onApplyPriority(task.id, recommendation.priority_level);
      
      setSuccessMsg('Priority recommendation applied successfully!');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to apply priority recommendation.');
    } finally {
      setApplying(false);
    }
  };

  const getPriorityColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'text-red-400 bg-red-950/40 border-red-800/60';
      case 'medium':
        return 'text-brand-300 bg-brand-950/40 border-brand-800/60';
      case 'low':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-800/60';
      default:
        return 'text-slate-400 bg-slate-900 border-slate-800';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl space-y-6">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-850 pb-4">
          <div className="space-y-1 pr-6">
            <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest flex items-center space-x-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>AI Priority Advisory</span>
            </span>
            <h3 className="text-lg font-bold text-white leading-tight">
              Advisory: {task.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-sm font-medium transition-colors"
          >
            Close
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 min-h-[160px] flex flex-col justify-center">
          {loading && (
            <div className="flex flex-col items-center space-y-3 py-6">
              <div className="w-8 h-8 border-3 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
              <span className="text-xs text-slate-500">Checking for saved recommendations...</span>
            </div>
          )}

          {generating && (
            <div className="flex flex-col items-center space-y-4 py-8">
              <div className="relative flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
                <div className="absolute w-6 h-6 border-4 border-violet-500/10 border-b-violet-500 rounded-full animate-spin duration-700"></div>
              </div>
              <div className="text-center space-y-1">
                <span className="block text-xs font-semibold text-brand-300">Evaluating Priority Levels</span>
                <span className="block text-[11px] text-slate-500">Running connectivity parameters through Qwen...</span>
              </div>
            </div>
          )}

          {errorMsg && !generating && (
            <div className="p-4 bg-red-950/30 border border-red-900/40 rounded-xl space-y-3">
              <span className="block text-xs text-red-400 font-medium">{errorMsg}</span>
              <button
                onClick={handleGenerate}
                className="py-1.5 px-3 bg-red-900/20 hover:bg-red-900/40 text-red-300 rounded-lg text-xs font-semibold transition-colors"
              >
                Retry Request
              </button>
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-emerald-950/30 border border-emerald-900/40 rounded-xl text-center">
              <span className="block text-xs text-emerald-400 font-semibold">{successMsg}</span>
            </div>
          )}

          {!loading && !generating && !errorMsg && !successMsg && !recommendation && (
            <div className="text-center py-6 space-y-4">
              <div className="p-3 bg-brand-500/5 border border-brand-500/10 rounded-2xl w-fit mx-auto text-brand-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                </svg>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-200">No Priority Recommendation</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Evaluate deadlines, task details, and current prioritizations to suggest optimization levels.
                </p>
              </div>
              <button
                onClick={handleGenerate}
                className="py-2.5 px-5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs transition-all duration-150 active:scale-[0.98] shadow-md shadow-brand-950/20"
              >
                Get Recommendation
              </button>
            </div>
          )}

          {!loading && !generating && !successMsg && recommendation && (
            <div className="space-y-5">
              <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Recommended Priority</span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${getPriorityColor(recommendation.priority_level)}`}>
                    {recommendation.priority_level}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Advisory Justification</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">
                    {recommendation.priority_reason}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="text-slate-500">
                  Generated: {new Date(recommendation.created_at).toLocaleDateString()}
                </span>
                <button
                  onClick={handleGenerate}
                  className="text-brand-400 hover:text-brand-300 font-semibold underline decoration-brand-500/20 underline-offset-4"
                >
                  Regenerate Advisory
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-850">
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-850 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Close Panel
          </button>
          
          {recommendation && !successMsg && (
            <button
              onClick={handleApplyRecommendation}
              disabled={applying}
              className="py-2.5 px-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl text-xs transition-all duration-150 active:scale-[0.98] disabled:opacity-50 flex items-center space-x-2"
            >
              {applying ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  <span>Applying...</span>
                </>
              ) : (
                <span>Apply Priority Recommendation</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
