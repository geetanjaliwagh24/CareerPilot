import { Outlet, Link, useLocation } from 'react-router-dom';
import { BarChart3, Building2, Bell, FileText, Activity, Shield, Users, LogOut, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TNPLayout() {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: BarChart3 },
    { name: 'Companies & Drives', path: '/companies', icon: Building2 },
    { name: 'Notices', path: '/notices', icon: Bell },
    { name: 'Applications', path: '/applications', icon: FileText },
    { name: 'Reports', path: '/reports', icon: Activity },
    { name: 'Students', path: '/students', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar (Desktop) */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex-col hidden md:flex h-screen sticky top-0">
        <div className="p-6 flex items-center gap-3 text-white font-bold text-xl border-b border-slate-800">
          <Shield className="h-7 w-7 text-indigo-500" />
          <span>PlaceSync TNP</span>
        </div>
        
        <nav className="flex-1 py-6 px-3 flex flex-col gap-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link 
                key={item.name} 
                to={item.path} 
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium",
                  isActive ? "bg-indigo-600 text-white" : "hover:bg-slate-800 hover:text-white"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 border-t border-slate-800">
          <button className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 w-full text-left text-sm font-medium transition-colors">
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b h-16 flex items-center px-6 sticky top-0 z-10">
          <h1 className="text-lg font-semibold text-slate-800 capitalize">
            {location.pathname === '/' ? 'Dashboard' : location.pathname.split('/')[1]}
          </h1>
        </header>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
