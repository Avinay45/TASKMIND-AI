import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isPlaceholder = (
  !supabaseUrl || 
  supabaseUrl.includes('placeholder') || 
  !supabaseAnonKey || 
  supabaseAnonKey.includes('placeholder')
);

let supabaseInstance: any;

if (isPlaceholder) {
  console.log('TaskMind AI Client: Running in Developer Auth Mock Mode');
  
  const mockUser = {
    id: '8432a5fa-1234-4567-8910-abcdef012345',
    email: 'developer@taskmind.ai',
    role: 'authenticated',
    aud: 'authenticated',
    created_at: new Date().toISOString(),
    app_metadata: {},
    user_metadata: {},
  };

  const mockSession = {
    access_token: 'mock-jwt-token-for-dev',
    token_type: 'bearer',
    expires_in: 3600,
    refresh_token: 'mock-refresh-token',
    user: mockUser,
  };

  supabaseInstance = {
    auth: {
      async getSession() {
        const stored = localStorage.getItem('taskmind_mock_session');
        if (stored === 'true') {
          return { data: { session: mockSession }, error: null };
        }
        return { data: { session: null }, error: null };
      },
      onAuthStateChange(callback: any) {
        const stored = localStorage.getItem('taskmind_mock_session');
        if (stored === 'true') {
          callback('SIGNED_IN', mockSession);
        } else {
          callback('SIGNED_OUT', null);
        }
        return {
          data: {
            subscription: {
              unsubscribe() {}
            }
          }
        };
      },
      async signInWithPassword(_credentials: any) {
        localStorage.setItem('taskmind_mock_session', 'true');
        setTimeout(() => window.location.reload(), 100);
        return { data: { session: mockSession, user: mockUser }, error: null };
      },
      async signUp(_credentials: any) {
        localStorage.setItem('taskmind_mock_session', 'true');
        setTimeout(() => window.location.reload(), 100);
        return { data: { session: mockSession, user: mockUser }, error: null };
      },
      async signOut() {
        localStorage.removeItem('taskmind_mock_session');
        setTimeout(() => window.location.reload(), 100);
        return { error: null };
      }
    }
  };
} else {
  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
}

export const supabase = supabaseInstance;
export default supabase;
