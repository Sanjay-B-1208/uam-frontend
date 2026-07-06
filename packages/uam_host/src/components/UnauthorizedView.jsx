import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, LogOut } from 'lucide-react';

export default function UnauthorizedView() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 transition-colors duration-300">
      <div className="max-w-lg w-full bg-white rounded-card shadow-md overflow-hidden border border-gray-100 text-center p-10">
        
        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="text-red-600 w-12 h-12" />
        </div>
        
        <h1 className="text-title font-semibold text-heading mb-4">Access Denied</h1>
        <p className="text-body text-body mb-8 leading-relaxed">
          You are not of role System Administrator. Only System Admins can view these pages.
          Please contact your System Administrator if you believe this is an error.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => window.location.href = '/my-account'} 
            className="w-full sm:w-auto px-6 py-3 rounded-button bg-gray-100 hover:bg-gray-200 text-heading font-medium transition-colors flex items-center justify-center space-x-2 cursor-pointer"
          >
            <ArrowLeft size={18} />
            <span>Return to My Account</span>
          </button>
          
          <button 
            onClick={handleLogout}
            className="w-full sm:w-auto px-6 py-3 rounded-button bg-black hover:bg-gray-800 text-white font-medium shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Sign Out</span>
            <LogOut size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}
