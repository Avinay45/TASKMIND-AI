import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { aiService, AIChatMessage } from '../services/aiService';
import { Send, Bot, User, Sparkles, Trash2, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export const InsightsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, session, signOut } = useAuth();
  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      role: 'assistant',
      content: "Hello! I am your Qwen Task Intelligence Assistant. I have analyzed your workspace. How can I help you optimize your schedule, prioritize tasks, or break down work today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "Analyze my tasks and highlight overdue ones",
    "Which task has the highest urgency right now?",
    "How can I improve my task completion rate?",
    "Recommend a structured focus plan for today"
  ];

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: AIChatMessage = { role: 'user', content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const token = session?.access_token || '';
      // Only send message history (exclude system messages if any, backend will prepend its own system context)
      const res = await aiService.chatWithAI(updatedMessages, token);
      
      setMessages(prev => [...prev, { role: 'assistant', content: res.content }]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error occurred while communicating with Qwen.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Workspace context refreshed. I am ready for new queries. What would you like to analyze next?"
      }
    ]);
    setErrorMsg(null);
  };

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
            <div
              onClick={() => navigate('/tasks')}
              className="px-4 py-2.5 text-slate-400 hover:text-slate-200 font-medium rounded-xl text-sm transition-colors cursor-pointer"
            >
              Task Manager
            </div>
            <div className="px-4 py-2.5 bg-brand-500/10 text-brand-300 font-medium rounded-xl text-sm transition-colors cursor-pointer border border-brand-500/20 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-brand-400 animate-pulse" />
              <span>AI Insights</span>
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

      {/* Main chat window container */}
      <main className="flex-1 flex flex-col h-screen max-w-5xl mx-auto p-4 md:p-6 space-y-4">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center space-x-2">
                <span>Task Intelligence Assistant</span>
                <span className="text-xs px-2 py-0.5 bg-brand-500/20 text-brand-400 rounded-full font-bold uppercase tracking-wider border border-brand-500/30">Qwen 2.5</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Ask questions and analyze workspace insights in real-time.</p>
            </div>
          </div>

          <button
            onClick={handleClearChat}
            className="p-2.5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-xl transition-all border border-transparent hover:border-red-900/30 flex items-center space-x-1.5 text-xs font-semibold"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </header>

        {/* Message area */}
        <div className="flex-1 overflow-y-auto bg-slate-900/50 border border-slate-800/80 rounded-2xl p-4 md:p-6 space-y-4 shadow-inner">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              {/* Avatar */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                  msg.role === 'user'
                    ? 'bg-slate-800 border border-slate-700 text-slate-300'
                    : 'bg-gradient-to-tr from-brand-600 to-violet-500 text-white'
                }`}
              >
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-5 h-5" />}
              </div>

              {/* Bubble */}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-brand-600 text-white rounded-tr-none font-medium'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>
              </div>
            </div>
          ))}

          {/* Loader bubble */}
          {loading && (
            <div className="flex items-start space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-violet-500 flex items-center justify-center text-white shadow-md">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-slate-900 border border-slate-800 text-slate-400 rounded-2xl rounded-tl-none px-4 py-3 text-sm flex items-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-brand-400" />
                <span>Qwen is analyzing workspace context...</span>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-4 bg-red-950/20 border border-red-900/30 rounded-xl text-red-400 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips */}
        {messages.length === 1 && (
          <div className="space-y-2">
            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Suggested Queries</span>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(sug)}
                  className="px-3.5 py-2 bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800/60 hover:border-slate-700/80 text-xs text-slate-300 hover:text-white rounded-xl transition-all duration-150 active:scale-[0.98]"
                >
                  {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(input);
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Ask about active tasks, priorities, or schedule optimizations..."
            className="flex-1 bg-slate-900 border border-slate-800/80 hover:border-slate-700/80 focus:border-brand-500/80 focus:ring-1 focus:ring-brand-500/30 rounded-2xl px-4 py-3.5 text-sm placeholder-slate-500 text-white focus:outline-none transition-all disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-3.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-2xl transition-all duration-150 active:scale-[0.95] flex items-center justify-center flex-shrink-0 shadow-md shadow-brand-950/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </main>
    </div>
  );
};
