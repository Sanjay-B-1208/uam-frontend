import React, { useState, useEffect } from 'react';
import { Loader2, User, Mail, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { selfServiceApi } from '../api';
import { useAuth } from '../context/AuthContext';

export default function MyAccountView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({ fullName: '', email: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null); // { type: 'success' | 'error', text: '' }

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await selfServiceApi.getMe();
        setProfile(data);
        setFormData({
          fullName: data.fullName || data.userName || data.name || '',
          email: data.email || data.emailId || ''
        });
      } catch (err) {
        setProfileMessage({ type: 'error', text: 'Failed to load profile details.' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setProfileMessage(null);
    try {
      const updated = await selfServiceApi.updateMe({
        fullName: formData.fullName,
        email: formData.email
      });
      setProfile(updated);
      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
      
      setTimeout(() => setProfileMessage(null), 3000);
    } catch (err) {
      setProfileMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center text-gray-400">
          <Loader2 className="animate-spin mb-4" size={32} />
          <p className="text-body">Loading your profile...</p>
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

  return (
    <div className="px-6 lg:px-12 py-10 max-w-[1000px] mx-auto w-full font-sans text-body transition-colors duration-300 animate-in fade-in duration-300">
      <div className="mb-8">
        <h2 className="text-title font-semibold text-heading">My Account</h2>
        <p className="text-body text-body mt-2">Manage your personal settings and security preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Sidebar Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-card shadow-sm border border-gray-100 p-6 flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-sm overflow-hidden mb-4 flex items-center justify-center">
              <User className="text-gray-400 w-12 h-12" />
            </div>
            <h3 className="font-bold text-lg text-heading">{profile.fullName || profile.userName || profile.name}</h3>
            <p className="text-xs text-body font-mono mt-1">{profile.id}</p>
            
            <div className="mt-6 w-full space-y-3">
              <div className="flex items-center justify-between text-sm px-4 py-2 bg-gray-50 rounded-card">
                <span className="text-body text-label uppercase tracking-wider font-semibold">Department</span>
                <span className="font-semibold text-heading">{profile.departmentName || profile.dept || profile.departmentId || 'Global'}</span>
              </div>
              <div className="flex items-center justify-between text-sm px-4 py-2 bg-gray-50 rounded-card">
                <span className="text-body text-label uppercase tracking-wider font-semibold">Status</span>
                <span className="font-semibold text-success uppercase tracking-wider text-xs">
                  {profile.status ? profile.status.replace(/_/g, ' ') : 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm px-4 py-2 bg-gray-50 rounded-card">
                <span className="text-body text-label uppercase tracking-wider font-semibold">Auth Method</span>
                <span className="font-semibold text-heading">{authMethod}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Forms */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-card shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50 flex items-center gap-3">
              <User size={18} className="text-gray-500" />
              <h3 className="font-semibold text-section text-heading">Profile Details</h3>
            </div>
            
            <div className="p-6">
              {profileMessage && (
                <div className={`mb-6 p-4 rounded-card flex items-center gap-3 text-sm font-medium ${
                  profileMessage.type === 'success' 
                    ? 'bg-green-50 text-green-700 border border-green-200' 
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {profileMessage.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <span className="text-body">{profileMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div>
                  <label className="block text-label font-medium text-body mb-2 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text" 
                      value={formData.fullName} 
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-input text-body focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 border border-gray-200 text-heading"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-label font-medium text-body mb-2 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="email" 
                      value={formData.email} 
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-3 rounded-input text-body focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 border border-gray-200 text-heading"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit" 
                    disabled={isSaving}
                    className="px-8 py-2.5 rounded-button text-body font-semibold text-white transition-all shadow-sm cursor-pointer bg-black hover:bg-gray-800 disabled:opacity-70 flex items-center gap-2"
                  >
                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : null}
                    Save Profile
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
