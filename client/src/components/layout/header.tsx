import { useState } from 'react';
import { Link } from 'wouter';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';
import { 
  Menu, 
  Bell, 
  ChevronDown, 
  Settings,
  LogOut,
  User
} from 'lucide-react';

type HeaderProps = {
  title: string;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

export default function Header({ title, sidebarOpen, setSidebarOpen }: HeaderProps) {
  const { user, logoutMutation } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <header className="bg-primary text-white shadow-md z-30 fixed top-0 left-0 right-0">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded hover:bg-primary-600 focus:outline-none focus:bg-primary-600"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            <Link href="/">
              <a className="flex items-center">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="h-6 w-6 mr-2"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                </svg>
                <span className="text-xl font-semibold">{title}</span>
              </a>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            <Link href={user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'}>
              <a className="text-white hover:bg-primary-600 px-3 py-2 rounded">Dashboard</a>
            </Link>
            <Link href={user?.role === 'admin' ? '/admin/exams' : '/student/exams'}>
              <a className="text-white hover:bg-primary-600 px-3 py-2 rounded">Exams</a>
            </Link>
            {user?.role === 'admin' && (
              <>
                <Link href="/admin/reports">
                  <a className="text-white hover:bg-primary-600 px-3 py-2 rounded">Reports</a>
                </Link>
                <Link href="/admin/settings">
                  <a className="text-white hover:bg-primary-600 px-3 py-2 rounded">Settings</a>
                </Link>
              </>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Notifications dropdown */}
            <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative p-2 text-white hover:bg-primary-600 focus:outline-none"
                >
                  <Bell className="h-5 w-5" />
                  {/* Notification indicator */}
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-72" align="end">
                <div className="p-2 font-medium">Notifications</div>
                <DropdownMenuSeparator />
                <div className="p-4 text-center text-sm text-neutral-500">
                  No new notifications
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="flex items-center space-x-2 p-2 text-white hover:bg-primary-600 focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-300 flex items-center justify-center">
                    <span className="text-primary-800 font-semibold">
                      {user?.fullName.charAt(0)}
                    </span>
                  </div>
                  <span className="hidden md:inline">{user?.fullName}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <div className="p-2 font-medium">{user?.fullName}</div>
                <div className="p-2 text-xs text-neutral-500 capitalize">
                  {user?.role}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logoutMutation.mutate()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
