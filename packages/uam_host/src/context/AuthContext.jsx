import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // { username, role }
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load state from local storage on mount
  // (We use localStorage to persist the frontend's awareness of the session. The actual JWT is in the HttpOnly cookie.)
  useEffect(() => {
    const storedUser = localStorage.getItem('authUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
    setLoading(false);

    // Listen to session expiry events from api.js interceptor
    const handleSessionExpired = () => {
      // Clear frontend state and trigger a logout internally
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('authUser');
    };

    window.addEventListener('session-expired', handleSessionExpired);
    return () => window.removeEventListener('session-expired', handleSessionExpired);
  }, []);

  const login = async (username, password) => {
    const data = await authApi.login(username, password);
    const userInfo = { username: data.username, role: data.role, id: data.id, auth: data.auth };
    setUser(userInfo);
    setIsAuthenticated(true);
    localStorage.setItem('authUser', JSON.stringify(userInfo));
    return userInfo;
  };

  const logout = async () => {
    try {
      if (isAuthenticated) {
        await authApi.logout();
      }
    } catch (err) {
      console.error('Logout API error:', err);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem('authUser');
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
