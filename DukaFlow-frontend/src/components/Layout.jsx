import React from 'react'
import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

const Layout = ({ children, user }) => {
  const location = useLocation();
  const isAuthPage = location.pathname === '/login';

  if (isAuthPage) {
    return (
      <div className="min-h-screen bg-[#f8fafc]">
        <main className="p-0">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <div className="print:hidden">
        <Navbar user={user} />
      </div>
      <main className="p-4 pt-20 sm:p-6 sm:pt-20 md:pl-64 md:p-8 md:pt-8 print:p-6 print:pt-6 print:pl-6 print:ml-0">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;