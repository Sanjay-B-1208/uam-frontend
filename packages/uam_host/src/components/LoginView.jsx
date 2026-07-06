import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User, AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginView() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const user = await login(username, password);
      navigate('/users');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 transition-colors duration-300">
      <div className="w-full max-w-md bg-white rounded-card shadow-md overflow-hidden border border-gray-100">
        
        {/* Header Area */}
        <div className="p-8 text-center bg-gray-50/50 border-b border-gray-100">
          <div className="w-16 h-16 bg-black/5 rounded-card flex items-center justify-center mx-auto mb-4">
            <Lock className="text-black" size={32} />
          </div>
          <h1 className="text-title font-semibold text-heading mb-2">nxD Admin</h1>
          <p className="text-body text-body text-sm">Please sign in to access the control panel</p>
        </div>

        {/* Form Area */}
        <div className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-input flex items-start space-x-3 text-red-600">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <span className="text-body font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-label font-medium text-body mb-2 uppercase tracking-wider">Username</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-gray-400">
                  <User size={18} />
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-input bg-gray-50/50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black text-heading placeholder-gray-400 transition-all"
                  placeholder="e.g. superadmin"
                />
              </div>
            </div>

            <div>
              <label className="block text-label font-medium text-body mb-2 uppercase tracking-wider">Password</label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-gray-400">
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-input bg-gray-50/50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black text-heading placeholder-gray-400 transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-black hover:bg-gray-800 text-white font-semibold py-3.5 rounded-button shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? 'Authenticating...' : 'Sign In'}</span>
              {!isLoading && <ArrowRight size={18} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
