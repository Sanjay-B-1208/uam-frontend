import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, Outlet } from 'react-router-dom';
import { 
  LogOut, Users, Shield, Building2, FileText, ChevronRight, 
  Sun, Moon, Menu, User, KeyRound 
} from 'lucide-react';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import LoginView from './components/LoginView';
import UnauthorizedView from './components/UnauthorizedView';
import MyAccountView from './components/MyAccountView';
import ChangePasswordView from './components/ChangePasswordView';

// Remote Components loaded lazily via module federation
const UsersView = React.lazy(() => import('uam_users/UsersView'));
const ProfilesView = React.lazy(() => import('uam_profiles/ProfilesView'));
const DepartmentsView = React.lazy(() => import('uam_departments/DepartmentsView'));
const AuditLogsView = React.lazy(() => import('uam_audit/AuditLogsView'));

function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-gray-950 text-gray-500 dark:text-gray-400">
        Loading...
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user?.role === 'USER') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

function Layout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { isDark, toggleDark } = useTheme();
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem('uam_sidebar_collapsed') === 'true'; } catch { return false; }
  });

  const toggleCollapsed = () => setCollapsed(c => {
    const next = !c;
    try { localStorage.setItem('uam_sidebar_collapsed', String(next)); } catch {}
    return next;
  });

  const navTabs = [
    { name: 'User Management', path: '/users',       icon: Users },
    { name: 'Profile',         path: '/profiles',    icon: Shield },
    { name: 'Departments',     path: '/departments', icon: Building2 }
  ];
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';

  if (isAdmin) {
    navTabs.push({ name: 'Audit Logs', path: '/audit', icon: FileText });
  }

  const sidebarW = collapsed ? 'w-[60px]' : 'w-[220px]';

  return (
    <div className="min-h-screen flex font-sans bg-[#f8fafc] dark:bg-gray-900 text-[#475569] dark:text-gray-300 transition-colors duration-300">
      
      {/* ── SIDEBAR ──────────────────────────────────────────── */}
      <aside
        className={`${sidebarW} flex flex-col shrink-0 h-screen sticky top-0 transition-all duration-300 overflow-hidden
          bg-white dark:bg-gray-800 border-r border-[#e2e8f0] dark:border-gray-700`}
        style={{ boxShadow: '1px 0 4px 0 rgba(0,0,0,0.05)' }}
      >
        {/* Logo + Toggle */}
        <div className={`flex items-center border-b border-[#e2e8f0] dark:border-gray-700 shrink-0 h-[56px] ${collapsed ? 'justify-center px-0' : 'justify-between px-5'}`}>
          {!collapsed && (
            <span className="font-bold text-[16px] tracking-tight text-[#0f172a] dark:text-white whitespace-nowrap">
              UAM <span className="text-blue-500">Portal</span>
            </span>
          )}
          <button
            onClick={toggleCollapsed}
            className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all text-[#94a3b8] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-[#0f172a] dark:hover:text-white`}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Menu size={18} />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col gap-0.5 px-2 py-4 flex-1">
          {navTabs.map((tab) => {
            const isActive = location.pathname.startsWith(tab.path);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.name}
                to={tab.path}
                title={collapsed ? tab.name : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-[13px] font-medium group relative
                  ${isActive
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
                    : 'text-[#64748b] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-[#0f172a] dark:hover:text-white'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
              >
                <Icon size={17} className="shrink-0" />
                {!collapsed && (
                  <span className="whitespace-nowrap overflow-hidden">{tab.name}</span>
                )}
                {!collapsed && isActive && (
                  <ChevronRight size={14} className="ml-auto opacity-50" />
                )}
                {/* Tooltip when collapsed */}
                {collapsed && (
                  <div className="absolute left-full ml-3 px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all z-50
                    bg-gray-900 dark:bg-gray-700 text-white shadow-lg">
                    {tab.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: Dark mode toggle + User */}
        <div className={`border-t border-[#e2e8f0] dark:border-gray-700 py-3 px-2 flex flex-col gap-1`}>
          
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDark}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg w-full transition-all duration-150 text-[13px] font-medium
              text-[#64748b] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-[#0f172a] dark:hover:text-white
              ${collapsed ? 'justify-center' : ''}
            `}
          >
            {isDark
              ? <Sun size={17} className="shrink-0 text-amber-400" />
              : <Moon size={17} className="shrink-0" />
            }
            {!collapsed && (
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            )}
          </button>

          {/* User Profile */}
          <div className="relative group">
            <div
              className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all hover:bg-gray-100 dark:hover:bg-gray-700 ${collapsed ? 'justify-center' : ''}`}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-sm bg-blue-600 shrink-0">
                {(user?.username || 'A')[0].toUpperCase()}
              </div>
              {!collapsed && (
                <div className="flex flex-col overflow-hidden">
                  <span className="text-[13px] font-semibold text-[#0f172a] dark:text-white truncate leading-tight">
                    {user?.username || 'Admin'}
                  </span>
                  <span className="text-[11px] text-[#94a3b8] truncate leading-tight">
                    {user?.role || 'Administrator'}
                  </span>
                </div>
              )}
            </div>

            {/* Hover popup menu */}
            <div className={`absolute ${collapsed ? 'left-full ml-2 bottom-0' : 'bottom-full left-0 mb-1 w-full'} rounded-xl shadow-xl border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[200]
              bg-white dark:bg-gray-800 border-[#e2e8f0] dark:border-gray-700 min-w-[180px]`}>
              <div className="py-1.5">
                <Link to="/my-account"
                  className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium transition-colors text-[#0f172a] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <User size={14} className="text-gray-400" /> Profile
                </Link>
                <Link to="/change-password"
                  className="flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium transition-colors text-[#0f172a] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <KeyRound size={14} className="text-gray-400" /> Change Password
                </Link>
                <div className="my-1 border-t border-gray-100 dark:border-gray-700" />
                <button
                  onClick={logout}
                  className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-[13px] font-medium transition-colors text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                >
                  <LogOut size={14} /> Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ─────────────────────────────────────── */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>

        {/* Footer */}
        <footer className="border-t px-8 py-3 flex justify-between items-center text-[11.5px] shrink-0
          bg-white dark:bg-gray-800 border-[#e2e8f0] dark:border-gray-700 text-[#94a3b8] dark:text-gray-500">
          <span>© 2026 UAM Portal. All rights reserved.</span>
          <div className="flex space-x-5">
            <a href="#" className="hover:text-[#3b82f6] transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#3b82f6] transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-[#3b82f6] transition-colors">Help Desk</a>
          </div>
          <span className="font-semibold tracking-wider uppercase text-[#cbd5e1] dark:text-gray-600">UAM Portal</span>
        </footer>
      </div>
    </div>
  );
}

function RootRedirect() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  return <Navigate to={isAdmin ? "/users" : "/my-account"} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginView />} />
            <Route path="/unauthorized" element={<UnauthorizedView />} />
            
            <Route element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/users" element={
                <ProtectedRoute>
                  <React.Suspense fallback={<div className="p-8 text-center text-gray-400 text-sm">Loading module...</div>}>
                    <UsersView />
                  </React.Suspense>
                </ProtectedRoute>
              } />
              <Route path="/profiles" element={
                <ProtectedRoute>
                  <React.Suspense fallback={<div className="p-8 text-center text-gray-400 text-sm">Loading module...</div>}>
                    <ProfilesView />
                  </React.Suspense>
                </ProtectedRoute>
              } />
              <Route path="/departments" element={
                <ProtectedRoute>
                  <React.Suspense fallback={<div className="p-8 text-center text-gray-400 text-sm">Loading module...</div>}>
                    <DepartmentsView />
                  </React.Suspense>
                </ProtectedRoute>
              } />
              <Route path="/audit" element={
                <ProtectedRoute requireAdmin={true}>
                  <React.Suspense fallback={<div className="p-8 text-center text-gray-400 text-sm">Loading module...</div>}>
                    <AuditLogsView />
                  </React.Suspense>
                </ProtectedRoute>
              } />
              <Route path="/my-account" element={<MyAccountView />} />
              <Route path="/change-password" element={<ChangePasswordView />} />
              <Route path="*" element={<div className="p-8 text-center text-red-500 font-bold">404: Page Not Found</div>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
