import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { analyticsService } from '../services/analyticsService';
import { DashboardResponse } from '../types/analytics';
import { DashboardGrid } from '../components/DashboardGrid';
import { TaskInsightsPanel } from '../components/TaskInsightsPanel';
import { DailyPlannerModal } from '../components/DailyPlannerModal';

export const DashboardPage: React.FC = () => {
  const { user, session, signOut } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);

  const token = session?.access_token;

  const fetchDashboardData = async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await analyticsService.getDashboardData(token);
      setDashboardData(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to sync workspace statistics. Verify backend connectivity.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-violet-500 flex items-center justify-center">
              <span className="font-extrabold text-sm text-white">T</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">TaskMind <span className="text-brand-400">AI</span></span>
          </div>

          <nav className="space-y-1">
            <div className="px-4 py-2.5 bg-brand-500/10 text-brand-300 font-medium rounded-xl text-sm transition-colors cursor-pointer border border-brand-500/20">
              Overview Dashboard
            </div>
            <div
              onClick={() => navigate('/tasks')}
              className="px-4 py-2.5 text-slate-400 hover:text-slate-200 font-medium rounded-xl text-sm transition-colors cursor-pointer"
            >
              Task Manager
            </div>
            <div
              onClick={() => navigate('/insights')}
              className="px-4 py-2.5 text-slate-400 hover:text-slate-200 font-medium rounded-xl text-sm transition-colors cursor-pointer"
            >
              AI Insights (Sprint 3)
            </div>
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800 space-y-4">
          <div className="flex flex-col">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Logged In User</span>
            <span className="text-sm font-medium text-slate-300 truncate">{user?.email}</span>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-xl text-sm font-medium transition-all duration-150 active:scale-[0.98]"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main dashboard content */}
      <main className="flex-1 p-6 md:p-10 max-w-5xl space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Welcome Back</h1>
            <p className="mt-1 text-slate-400">Here is your workspace productivity overview.</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsPlannerOpen(true)}
              className="py-2.5 px-4 bg-gradient-to-r from-brand-600 to-violet-600 hover:from-brand-500 hover:to-violet-500 text-white font-semibold rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 active:scale-[0.98] shadow-md shadow-brand-950/20 flex items-center space-x-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>AI Daily Plan</span>
            </button>
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? 'Syncing...' : 'Sync Workspace'}
            </button>
          </div>
        </header>

        {errorMsg && (
          <div className="p-4 bg-red-950/30 border border-red-900/40 rounded-2xl text-sm text-red-400 flex justify-between items-center">
            <span>{errorMsg}</span>
            <button onClick={fetchDashboardData} className="text-xs underline font-semibold text-red-300 hover:text-red-200">
              Try Again
            </button>
          </div>
        )}

        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
            <span className="text-xs text-slate-500 font-medium">Loading analytics summaries...</span>
          </div>
        ) : (
          dashboardData && (
            <div className="space-y-8">
              {/* Metrics Grid */}
              <DashboardGrid metrics={dashboardData.metrics} />

              {/* Insights Panel */}
              <TaskInsightsPanel insights={dashboardData.insights} />
            </div>
          )
        )}
      </main>

      <DailyPlannerModal
        isOpen={isPlannerOpen}
        onClose={() => setIsPlannerOpen(false)}
      />
    </div>
  );
};
