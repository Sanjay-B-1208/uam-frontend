import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, Outlet } from 'react-router-dom';
import { Bell, Settings, LogOut } from 'lucide-react';

// We will map these 3 components next
import UsersView from './components/UsersView';
import ProfilesView from './components/ProfilesView';
import DepartmentsView from './components/DepartmentsView';

// The persistent Shell of the website
function Layout() {
  const location = useLocation();

  const navTabs = [
    { name: 'User Management', path: '/users' },
    { name: 'Profile', path: '/profiles' },
    { name: 'Departments', path: '/departments' },
  ];

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col font-sans text-gray-800">
      
      {/* PERSISTENT HEADER */}
      <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-xs">
        <div className="flex items-center space-x-8">
          <h1 className="text-[#c9181e] font-bold text-2xl tracking-tight">Enterprise Admin</h1>
          
          <nav className="flex space-x-6 text-sm font-medium text-gray-500 pt-1">
            {navTabs.map((tab) => {
              const isActive = location.pathname.startsWith(tab.path);
              return (
                <Link
                  key={tab.name}
                  to={tab.path}
                  className={`pb-4 transition-colors relative cursor-pointer ${
                    isActive 
                      ? 'text-gray-900 font-semibold border-b-2 border-[#c9181e]' 
                      : 'hover:text-gray-900'
                  }`}
                >
                  {tab.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center space-x-6 text-sm">
          <span className="text-gray-600">Welcome , <strong className="font-semibold text-gray-800">TSTADMIN</strong></span>
          <button className="text-gray-500 hover:text-gray-800"><Bell size={18} /></button>
          <button className="text-gray-500 hover:text-gray-800"><Settings size={18} /></button>
          <div className="w-8 h-8 rounded-full bg-slate-300 border border-gray-400 overflow-hidden">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="Avatar" className="w-full h-full object-cover"/>
          </div>
          <button className="flex items-center space-x-1.5 text-gray-600 hover:text-[#c9181e] font-medium">
            <span>Logout</span>
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* DYNAMIC CONTENT VIEWPORT */}
      <div className="flex-1">
        <Outlet /> 
      </div>

      {/* PERSISTENT FOOTER */}
      <footer className="bg-white border-t border-gray-200 px-8 py-6 flex justify-between items-center text-xs text-gray-500 mt-12">
        <span className="text-[#c9181e] font-medium">© 2024 Enterprise Systems. All rights reserved.</span>
        <div className="flex space-x-6">
          <a href="#" className="hover:underline">Privacy Policy</a>
          <a href="#" className="hover:underline">Terms of Service</a>
          <a href="#" className="hover:underline">Help Desk</a>
        </div>
        <span className="font-bold tracking-wider uppercase text-gray-700">Enterprise Systems</span>
      </footer>

    </div>
  );
}

// Fallback for views we haven't created yet
const PlaceholderView = ({ title }) => (
  <div className="p-8 max-w-[1600px] mx-auto">
    <h2 className="text-3xl font-bold text-gray-900 mb-4">{title} View</h2>
    <div className="bg-white p-12 border border-gray-200 rounded-lg text-center text-gray-400">
      {title} module component will render here...
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Landing on '/' instantly forces user into '/users' */}
          <Route path="/" element={<Navigate to="/users" replace />} />
          
          <Route path="/users" element={<UsersView />} />
          <Route path="/profiles" element={<ProfilesView />} />
          <Route path="/departments" element={<DepartmentsView />} />
          
          <Route path="*" element={<div className="p-8 text-center text-red-500 font-bold">404: Page Not Found</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}