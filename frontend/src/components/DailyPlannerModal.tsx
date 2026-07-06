import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { plannerService, DailyPlanResponseData } from '../services/plannerService';

interface DailyPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DailyPlannerModal: React.FC<DailyPlannerModalProps> = ({ isOpen, onClose }) => {
  const { session } = useAuth();
  const [plan, setPlan] = useState<DailyPlanResponseData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const token = session?.access_token;

  const loadSavedPlan = async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    setPlan(null);
    try {
      const data = await plannerService.getDailyPlan(token);
      setPlan(data);
    } catch (err: any) {
      // Do not treat 404 as a critical error, just means no plan generated yet
      if (err.message && err.message.includes('404')) {
        setPlan(null);
      } else {
        setErrorMsg(err.message || 'Failed to check for saved daily plan.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadSavedPlan();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!token) return;
    setGenerating(true);
    setErrorMsg('');
    try {
      const data = await plannerService.generateDailyPlan(token);
      setPlan(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to generate daily plan.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl space-y-6 max-h-[90vh] flex flex-col justify-between">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-850 pb-4 shrink-0">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest flex items-center space-x-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>AI Productivity Planning</span>
            </span>
            <h3 className="text-xl font-bold text-white leading-tight">
              AI Daily execution Planner
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-sm font-medium transition-colors"
          >
            Close
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto pr-2 py-2 min-h-[250px] flex flex-col justify-center">
          
          {loading && (
            <div className="flex flex-col items-center space-y-3 py-12">
              <div className="w-8 h-8 border-3 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
              <span className="text-xs text-slate-500">Checking for cached schedule...</span>
            </div>
          )}

          {generating && (
            <div className="flex flex-col items-center space-y-4 py-12">
              <div className="relative flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
                <div className="absolute w-6 h-6 border-4 border-violet-500/10 border-b-violet-500 rounded-full animate-spin duration-700"></div>
              </div>
              <div className="text-center space-y-1">
                <span className="block text-xs font-semibold text-brand-300">Synthesizing Daily Routine</span>
                <span className="block text-[11px] text-slate-500">Aggregating deadlines, breakdowns, and statistics...</span>
              </div>
            </div>
          )}

          {errorMsg && !generating && (
            <div className="p-4 bg-red-950/30 border border-red-900/40 rounded-xl space-y-3 mx-auto max-w-md w-full">
              <span className="block text-xs text-red-400 font-medium text-center">{errorMsg}</span>
              <div className="flex justify-center">
                <button
                  onClick={handleGenerate}
                  className="py-1.5 px-4 bg-red-900/20 hover:bg-red-900/40 text-red-300 rounded-lg text-xs font-semibold transition-colors"
                >
                  Retry Request
                </button>
              </div>
            </div>
          )}

          {!loading && !generating && !errorMsg && !plan && (
            <div className="text-center py-8 space-y-5 max-w-sm mx-auto">
              <div className="p-4 bg-brand-500/5 border border-brand-500/10 rounded-2xl w-fit mx-auto text-brand-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div className="space-y-2">
                <h4 className="text-base font-bold text-slate-200">Generate Your Schedule</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Analyze your overall workspace analytics, due dates, custom steps, and priorities to create a tailored timeline.
                </p>
              </div>
              <button
                onClick={handleGenerate}
                className="py-2.5 px-6 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs uppercase tracking-wider transition-all duration-150 active:scale-[0.98] shadow-md shadow-brand-950/20"
              >
                Generate Daily Plan
              </button>
            </div>
          )}

          {!loading && !generating && !errorMsg && plan && (
            <div className="space-y-6">
              {/* Plan Date Header */}
              <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/40 p-3 border border-slate-850 rounded-xl">
                <span>Date: <strong className="text-white">{new Date(plan.plan_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong></span>
                <span>Created: {new Date(plan.created_at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
              </div>

              {/* Timeline list */}
              <div className="relative pl-6 border-l border-slate-800 space-y-6 py-2 ml-3">
                {plan.generated_plan.map((item, idx) => (
                  <div key={idx} className="relative group">
                    {/* Circle Node */}
                    <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-slate-900 border-2 border-brand-500 flex items-center justify-center group-hover:border-violet-400 transition-colors">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-500 group-hover:bg-violet-400"></div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3">
                        <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold tracking-wider text-brand-300 bg-brand-950/40 border border-brand-850 w-fit shrink-0">
                          {item.time_block}
                        </span>
                        <h4 className="text-sm font-bold text-white tracking-tight leading-snug">
                          {item.task}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed pr-4 pl-0.5">
                        {item.reason}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-slate-850 shrink-0">
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-850 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Close Panel
          </button>
          
          {plan && !loading && !generating && (
            <button
              onClick={handleGenerate}
              className="py-2.5 px-5 bg-gradient-to-r from-brand-600 to-violet-600 hover:from-brand-500 hover:to-violet-500 text-white font-semibold rounded-xl text-xs uppercase tracking-wider transition-all duration-150 active:scale-[0.98] shadow-lg shadow-brand-950/40 hover:shadow-brand-500/20 flex items-center space-x-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17" />
              </svg>
              <span>Regenerate Daily Plan</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
