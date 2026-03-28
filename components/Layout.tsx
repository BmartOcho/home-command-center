import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getAuthFromStorage, clearAuthFromStorage } from '@/lib/auth';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const router = useRouter();
  const { authenticated, userName } = getAuthFromStorage();

  const handleLogout = () => {
    clearAuthFromStorage();
    router.push('/');
  };

  const isActive = (href: string) => router.pathname === href;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="container-main">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-8">
              <Link href="/dashboard" className="text-xl font-bold text-blue-600">
                Home Command Center
              </Link>

              {authenticated && (
                <div className="flex gap-6">
                  <NavLink href="/dashboard" active={isActive('/dashboard')}>
                    Projects
                  </NavLink>
                  <NavLink href="/costco" active={isActive('/costco')}>
                    Costco
                  </NavLink>
                  <NavLink href="/pt" active={isActive('/pt')}>
                    PT Tracker
                  </NavLink>
                </div>
              )}
            </div>

            {authenticated && (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">{userName}</span>
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary text-sm"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container-main">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="container-main text-center text-sm text-gray-500">
          <p>&copy; 2025 Home Command Center. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

interface NavLinkProps {
  href: string;
  active: boolean;
  children: React.ReactNode;
}

const NavLink: React.FC<NavLinkProps> = ({ href, active, children }) => (
  <Link
    href={href}
    className={`font-medium transition-colors ${
      active
        ? 'text-blue-600 border-b-2 border-blue-600 pb-1'
        : 'text-gray-600 hover:text-blue-600'
    }`}
  >
    {children}
  </Link>
);
