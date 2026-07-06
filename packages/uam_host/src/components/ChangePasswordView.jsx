import React, { useState, useEffect } from 'react';
import { Loader2, Lock, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { selfServiceApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function ChangePasswordView() {
  const { user } = useAuth(); 
  const [profile, setProfile] = useState(null);
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await selfServiceApi.getMe();
        setProfile(data);
      } catch (err) {
        setPasswordMessage({ type: 'error', text: 'Failed to load user profile for security settings.' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    
    setIsChangingPassword(true);
    setPasswordMessage(null);
    try {
      await selfServiceApi.changePassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword
      });
      setPasswordMessage({ type: 'success', text: 'Password changed successfully.' });
      setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
      
      setTimeout(() => setPasswordMessage(null), 3000);
    } catch (err) {
      setPasswordMessage({ type: 'error', text: err.message || 'Failed to change password.' });
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center text-gray-400">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="text-body">Loading security settings...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="px-6 lg:px-12 py-10 max-w-[800px] mx-auto">
        <div className="p-6 bg-red-50 text-red-600 rounded-card border border-red-100 flex items-center gap-3">
          <AlertCircle size={20} />
          <p className="font-medium text-body">Could not retrieve profile information. Please try refreshing the page.</p>
        </div>
      </div>
    );
  }

  const authMethod = profile.authMethod || profile.loginType || profile.auth || 'LDAP';
  const isLocalAuth = authMethod === 'LOCAL' || authMethod === 'Local';

  return (
    <div className="px-6 lg:px-12 py-10 max-w-[1000px] mx-auto w-full font-sans text-body transition-colors duration-300 animate-in fade-in duration-300">
      <div className="mb-8">
        <h2 className="text-title font-semibold text-heading">Security Settings</h2>
        <p className="text-body text-body mt-2">Update your account password.</p>
      </div>

      <div className="max-w-2xl">
        {isLocalAuth ? (
          <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
              <Shield size={18} className="text-gray-500" />
              <h3 className="font-semibold text-section text-heading">Change Password</h3>
            </div>
            
            <div className="p-6">
              {passwordMessage && (
                <div className={`mb-6 p-4 rounded-card flex items-center gap-3 text-sm font-medium ${
                  passwordMessage.type === 'success' 
                    ? 'bg-green-50 text-green-700 border border-green-200' 
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {passwordMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <span className="text-body">{passwordMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label htmlFor="currentPassword" className="block text-label font-medium text-body mb-2 uppercase tracking-wider">Current Password</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="password" 
                      id="currentPassword"
                      value={passwordData.oldPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-input text-body focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 border border-gray-200 text-heading"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="newPassword" className="block text-label font-medium text-body mb-2 uppercase tracking-wider">New Password</label>
                    <input 
                      type="password" 
                      id="newPassword"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="w-full px-4 py-3 rounded-input text-body focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 border border-gray-200 text-heading"
                      required
                      minLength={8}
                    />
                  </div>
                  <div>
                    <label htmlFor="confirmPassword" className="block text-label font-medium text-body mb-2 uppercase tracking-wider">Confirm Password</label>
                    <input 
                      type="password" 
                      id="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="w-full px-4 py-3 rounded-input text-body focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 border border-gray-200 text-heading"
                      required
                      minLength={8}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit" 
                    disabled={isChangingPassword}
                    className="px-8 py-2.5 rounded-button text-body font-semibold transition-all cursor-pointer bg-black hover:bg-gray-800 text-white disabled:opacity-70 flex items-center gap-2"
                  >
                    {isChangingPassword ? <Loader2 size={16} className="animate-spin" /> : null}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 text-amber-800 rounded-card p-6 border border-amber-100 flex gap-4">
            <Shield className="shrink-0" size={24} />
            <div>
              <h4 className="font-semibold mb-1 text-section text-heading">SSO Authentication Enabled</h4>
              <p className="text-body opacity-90">Your account is managed through an external Identity Provider. To change your password or security settings, please visit your corporate directory portal.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
