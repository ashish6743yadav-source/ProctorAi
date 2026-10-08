import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { LogOut, X } from 'lucide-react';

type NavItemProps = {
  icon: React.ElementType;
  label: string;
  href: string;
  active?: boolean;
};

type SidebarProps = {
  items: NavItemProps[];
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
};

export default function Sidebar({ items, isOpen, setIsOpen }: SidebarProps) {
  const [, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        sidebarRef.current && 
        !sidebarRef.current.contains(event.target as Node) &&
        window.innerWidth < 1024 &&
        isOpen
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, setIsOpen]);

  // Handle logout
  const handleLogout = () => {
    logoutMutation.mutate();
    navigate('/auth');
  };

  return (
    <aside 
      ref={sidebarRef}
      className={cn(
        "bg-white w-64 shadow-md fixed inset-y-0 left-0 transform transition-transform duration-300 ease-in-out z-20 pt-16",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      <div className="flex flex-col h-full">
        {/* Close button - only on mobile */}
        <button 
          className="lg:hidden absolute top-4 right-4 p-1 rounded-full hover:bg-neutral-100" 
          onClick={() => setIsOpen(false)}
        >
          <X className="h-5 w-5 text-neutral-500" />
        </button>
        
        <div className="px-4 py-6">
          {/* User info */}
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white">
              {user?.fullName.charAt(0)}
            </div>
            <div className="ml-3">
              <p className="font-medium text-sm">{user?.fullName}</p>
              <p className="text-neutral-500 text-xs capitalize">{user?.role}</p>
            </div>
          </div>
          
          {/* Navigation links */}
          <nav>
            <ul className="space-y-2">
              {items.map((item, index) => (
                <li key={index}>
                  <Link href={item.href}>
                    <a 
                      className={cn(
                        "flex items-center px-4 py-3 rounded transition-colors",
                        item.active
                          ? "bg-primary-50 text-primary"
                          : "text-neutral-700 hover:bg-primary-50 hover:text-primary"
                      )}
                      onClick={() => {
                        if (window.innerWidth < 1024) {
                          setIsOpen(false);
                        }
                      }}
                    >
                      <item.icon className="mr-3 h-5 w-5" />
                      <span>{item.label}</span>
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        
        {/* Logout button */}
        <div className="mt-auto p-4 border-t">
          <Button 
            variant="ghost" 
            className="w-full flex items-center justify-start px-4 py-3 text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
          >
            <LogOut className="mr-3 h-5 w-5" />
            <span>{logoutMutation.isPending ? "Logging out..." : "Logout"}</span>
          </Button>
        </div>
      </div>
    </aside>
  );
}
