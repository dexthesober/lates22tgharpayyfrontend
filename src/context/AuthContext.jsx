import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('crm_token');
    const saved = localStorage.getItem('crm_agent');
    if (token && saved) {
      setAgent(JSON.parse(saved));
      // Verify token is still valid
      authApi.getMe()
        .then(res => setAgent(res.data.agent))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token, agent: agentData } = res.data;
    localStorage.setItem('crm_token', token);
    localStorage.setItem('crm_agent', JSON.stringify(agentData));
    setAgent(agentData);
    return agentData;
  };

  const logout = () => {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_agent');
    setAgent(null);
  };

  return (
    <AuthContext.Provider value={{ agent, loading, login, logout, isAdmin: agent?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
