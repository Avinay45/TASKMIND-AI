import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Task, TaskCreateInput, TaskUpdateInput, TaskStatus, TaskPriority } from '../types/task';
import { taskService } from '../services/taskService';
import { TaskList } from '../components/TaskList';
import { CreateTaskModal } from '../components/CreateTaskModal';
import { EditTaskModal } from '../components/EditTaskModal';
import { TaskBreakdownModal } from '../components/TaskBreakdownModal';
import { TaskPriorityModal } from '../components/TaskPriorityModal';

type StatusFilter = 'all' | TaskStatus;
type SortOption = 'created_at' | 'due_date' | 'priority';

export const TasksPage: React.FC = () => {
  const { user, session, signOut } = useAuth();
  const navigate = useNavigate();
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);
  const [breakdownTask, setBreakdownTask] = useState<Task | null>(null);
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [priorityTask, setPriorityTask] = useState<Task | null>(null);
  
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('created_at');

  const token = session?.access_token;

  const fetchTasks = async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await taskService.getTasks(token);
      setTasks(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load tasks. Verify backend engine connectivity.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [token]);

  const handleCreateTask = async (taskData: TaskCreateInput) => {
    if (!token) return;
    try {
      const newTask = await taskService.createTask(taskData, token);
      setTasks((prev) => [newTask, ...prev]);
    } catch (err: any) {
      throw new Error(err.message || 'Could not save new task.');
    }
  };

  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setIsEditOpen(true);
  };

  const handleUpdateTask = async (id: string, taskData: TaskUpdateInput) => {
    if (!token) return;
    try {
      const updatedTask = await taskService.updateTask(id, taskData, token);
      setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
    } catch (err: any) {
      throw new Error(err.message || 'Could not update task details.');
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!token) return;
    try {
      await taskService.deleteTask(id, token);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete task.');
    }
  };

  const handleOpenBreakdown = (task: Task) => {
    setBreakdownTask(task);
    setIsBreakdownOpen(true);
  };

  const handleOpenPriority = (task: Task) => {
    setPriorityTask(task);
    setIsPriorityOpen(true);
  };

  const handleApplyPriority = (taskId: string, priority: TaskPriority) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, priority } : t)));
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (statusFilter === 'all') return true;
    return t.status === statusFilter;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'created_at') {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    if (sortBy === 'due_date') {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }
    if (sortBy === 'priority') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    return 0;
  });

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
            <div
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2.5 text-slate-400 hover:text-slate-200 font-medium rounded-xl text-sm transition-colors cursor-pointer"
            >
              Overview Dashboard
            </div>
            <div className="px-4 py-2.5 bg-brand-500/10 text-brand-300 font-medium rounded-xl text-sm transition-colors cursor-pointer border border-brand-500/20">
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
      <main className="flex-1 p-6 md:p-10 max-w-6xl">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Task Manager</h1>
            <p className="mt-1 text-slate-400">Create, monitor, and coordinate your pending deliverables.</p>
          </div>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="py-3 px-5 bg-gradient-to-r from-brand-600 to-violet-600 hover:from-brand-500 hover:to-violet-500 text-white font-semibold rounded-xl text-sm transition-all duration-150 active:scale-[0.98] shadow-lg shadow-brand-950/40 hover:shadow-brand-500/25 flex items-center justify-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create New Task</span>
          </button>
        </header>

        {/* Toolbar with filters & sorting */}
        <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 pb-6 border-b border-slate-850">
          {/* Status filters */}
          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'in_progress', 'completed'] as const).map((filterOpt) => (
              <button
                key={filterOpt}
                onClick={() => setStatusFilter(filterOpt)}
                className={`py-2 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-150 border ${
                  statusFilter === filterOpt
                    ? 'bg-brand-500/10 text-brand-300 border-brand-500/30'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {filterOpt === 'all' ? 'All Tasks' : filterOpt.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Sort By controls */}
          <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs text-slate-350 font-medium focus:outline-none cursor-pointer"
            >
              <option value="created_at">Created Date</option>
              <option value="due_date">Due Date</option>
              <option value="priority">Priority level</option>
            </select>
          </div>
        </section>

        {/* Error notification banner */}
        {errorMsg && (
          <div className="p-4 bg-red-950/30 border border-red-900/40 rounded-2xl text-sm text-red-400 mb-6 flex justify-between items-center">
            <span>{errorMsg}</span>
            <button onClick={fetchTasks} className="text-xs underline font-semibold text-red-300 hover:text-red-200">
              Retry Fetch
            </button>
          </div>
        )}

        {/* Tasks grid */}
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-brand-500/20 border-t-brand-500 rounded-full animate-spin"></div>
            <span className="text-xs text-slate-500 font-medium">Synchronizing task details...</span>
          </div>
        ) : (
          <TaskList
            tasks={sortedTasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onBreakdown={handleOpenBreakdown}
            onPriority={handleOpenPriority}
          />
        )}
      </main>

      {/* Slide-over / Modal overlays */}
      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateTask}
      />

      <EditTaskModal
        isOpen={isEditOpen}
        task={selectedTask}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleUpdateTask}
      />

      <TaskBreakdownModal
        isOpen={isBreakdownOpen}
        task={breakdownTask}
        onClose={() => {
          setIsBreakdownOpen(false);
          setBreakdownTask(null);
        }}
      />

      <TaskPriorityModal
        isOpen={isPriorityOpen}
        task={priorityTask}
        onClose={() => {
          setIsPriorityOpen(false);
          setPriorityTask(null);
        }}
        onApplyPriority={handleApplyPriority}
      />
    </div>
  );
};

