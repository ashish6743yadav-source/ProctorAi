import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  LayoutDashboard,
  FileText,
  Calendar,
  ClipboardList,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';

type DashboardLayoutProps = {
  children: React.ReactNode;
  title: string;
};

export default function DashboardLayout({ children, title }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logoutMutation } = useAuth();
  const [_, navigate] = useLocation();
  const { toast } = useToast();

  const isAdmin = user?.role === 'admin';
  const baseRoute = isAdmin ? '/admin' : '/student';

  const navItems = [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      href: `${baseRoute}/dashboard`,
    },
    {
      icon: FileText,
      label: 'Exams',
      href: `${baseRoute}/exams`,
    },
    {
      icon: Calendar,
      label: 'Schedule',
      href: `${baseRoute}/schedule`,
    },
    {
      icon: ClipboardList,
      label: isAdmin ? 'Reports' : 'My Results',
      href: `${baseRoute}/reports`,
    },
  ];

  // Add Question Bank only for admin
  if (isAdmin) {
    navItems.push({
      icon: ClipboardList,
      label: 'Question Bank',
      href: '/admin/question-bank',
    });
  }

  // Add Settings for both roles
  navItems.push({
    icon: Settings,
    label: 'Settings',
    href: `${baseRoute}/settings`,
  });

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate('/auth');
        toast({
          title: 'Logged out',
          description: 'You have been logged out successfully',
        });
      },
    });
  };

  const [currentLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Mobile header */}
      <header className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-md text-gray-700 hover:bg-gray-100"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold">{title}</h1>
        <div className="w-8"></div> {/* Spacer for alignment */}
      </header>

      {/* Sidebar */}
      <div
        className={`fixed inset-0 z-40 lg:z-auto flex flex-col w-64 bg-white border-r transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:h-screen ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h1 className="text-xl font-bold text-primary">ProctorAI</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1 rounded-md text-gray-700 hover:bg-gray-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <nav className="px-2 space-y-1">
            {navItems.map((item, i) => {
              const isActive = currentLocation === item.href;
              return (
                <Link key={i} href={item.href}>
                  <a
                    className={`flex items-center px-2 py-2 rounded-md text-sm font-medium ${
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    <span>{item.label}</span>
                    {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
                  </a>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t">
          <div className="flex items-center mb-4">
            <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-3">
              {user?.fullName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <p className="text-sm font-medium">{user?.fullName}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full justify-between"
            onClick={handleLogout}
          >
            <span className="flex items-center">
              <LogOut className="h-4 w-4 mr-2" />
              Log out
            </span>
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Desktop header */}
        <header className="hidden lg:flex items-center justify-between p-4 border-b bg-white">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <div className="flex items-center space-x-2">
            <span className="text-sm">{user?.fullName}</span>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 md:p-6 max-w-7xl mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}