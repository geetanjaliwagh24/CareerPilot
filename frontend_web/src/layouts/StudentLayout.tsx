import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, Briefcase, FileText, Sparkles, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import NotificationBell from '@/components/NotificationBell';

export default function StudentLayout() {
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Drives', path: '/drives', icon: Briefcase },
    { name: 'Applications', path: '/applications', icon: FileText },
    { name: 'AI Assistant', path: '/ai', icon: Sparkles },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <Sparkles className="h-6 w-6" />
          <span>PlaceSync</span>
        </div>
        <div className="flex items-center gap-4">
          <NotificationBell />
          <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-800 font-semibold border border-indigo-200">
            S
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <Outlet />
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="md:hidden fixed bottom-0 w-full bg-white border-t flex justify-around p-3 pb-safe z-10">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.name} to={item.path} className={cn("flex flex-col items-center gap-1 text-xs", isActive ? "text-indigo-600" : "text-slate-500")}>
              <item.icon className={cn("h-5 w-5", isActive && "fill-indigo-50")} />
              <span>{item.name}</span>
            </Link>
          )
        })}
      </nav>

      {/* Side Navigation (Desktop) - Optional based on design preference, bottom nav is specified in requirements, but usually bottom nav is mobile-only, for desktop we can use sidebar or top nav. Using bottom nav as requested. */}
    </div>
  );
}
