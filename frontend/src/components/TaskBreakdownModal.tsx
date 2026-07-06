import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Task } from '../types/task';
import { breakdownService, BreakdownData } from '../services/breakdownService';

interface TaskBreakdownModalProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
}

export const TaskBreakdownModal: React.FC<TaskBreakdownModalProps> = ({ isOpen, task, onClose }) => {
  const { session } = useAuth();
  const [breakdown, setBreakdown] = useState<BreakdownData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Local state to track checked off items visually
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  const token = session?.access_token;

  const loadSavedBreakdown = async () => {
    if (!task || !token) return;
    setLoading(true);
    setErrorMsg('');
    setBreakdown(null);
    setCheckedSteps({});
    try {
      const data = await breakdownService.getBreakdown(task.id, token);
      setBreakdown(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to check for saved task breakdown.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && task) {
      loadSavedBreakdown();
    }
  }, [isOpen, task]);

  if (!isOpen || !task) return null;

  const handleGenerate = async () => {
    if (!token) return;
    setGenerating(true);
    setErrorMsg('');
    try {
      const data = await breakdownService.generateBreakdown(task.id, token);
      setBreakdown(data);
      setCheckedSteps({});
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to generate task breakdown plan.');
    } finally {
      setGenerating(false);
    }
  };

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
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
              <span>AI Task intelligence</span>
            </span>
            <h3 className="text-lg font-bold text-white leading-tight">
              Breakdown: {task.title}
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
              <span className="text-xs text-slate-500">Checking for saved breakdowns...</span>
            </div>
          )}

          {generating && (
            <div className="flex flex-col items-center space-y-4 py-8">
              <div className="relative flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
                <div className="absolute w-6 h-6 border-4 border-violet-500/10 border-b-violet-500 rounded-full animate-spin duration-700"></div>
              </div>
              <div className="text-center space-y-1">
                <span className="block text-xs font-semibold text-brand-300">Generating Action Plan</span>
                <span className="block text-[11px] text-slate-500">Analyzing deliverables with Qwen...</span>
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
                Retry Generation
              </button>
            </div>
          )}

          {!loading && !generating && !errorMsg && !breakdown && (
            <div className="text-center py-6 space-y-4">
              <div className="p-3 bg-brand-500/5 border border-brand-500/10 rounded-2xl w-fit mx-auto text-brand-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-200">No Plan Generated</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Analyze your task description and split it into 3-10 actionable milestones.
                </p>
              </div>
              <button
                onClick={handleGenerate}
                className="py-2.5 px-5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs transition-all duration-150 active:scale-[0.98] shadow-md shadow-brand-950/20"
              >
                Generate Breakdown
              </button>
            </div>
          )}

          {!loading && !generating && breakdown && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Subtask Checklist</span>
                <div className="divide-y divide-slate-850 max-h-[250px] overflow-y-auto pr-2">
                  {breakdown.generated_plan.map((step, idx) => {
                    const isChecked = !!checkedSteps[idx];
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleStep(idx)}
                        className="py-3 flex items-center space-x-3 cursor-pointer group"
                      >
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                          isChecked
                            ? 'bg-brand-600 border-brand-500 text-white shadow-sm'
                            : 'border-slate-700 bg-slate-950/50 group-hover:border-slate-500'
                        }`}>
                          {isChecked && (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                        <span className={`text-xs transition-all duration-150 ${
                          isChecked ? 'text-slate-550 line-through' : 'text-slate-300'
                        }`}>
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-850 text-xs">
                <span className="text-slate-500">
                  Last generated: {new Date(breakdown.created_at).toLocaleDateString()}
                </span>
                <button
                  onClick={handleGenerate}
                  className="text-brand-400 hover:text-brand-300 font-semibold underline decoration-brand-500/20 underline-offset-4"
                >
                  Regenerate Plan
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end pt-4 border-t border-slate-850">
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-850 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
};
