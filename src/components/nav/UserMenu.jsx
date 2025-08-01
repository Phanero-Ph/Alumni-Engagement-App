import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { User, LogOut, Settings, Bell, ShieldCheck } from 'lucide-react';
import { authAPI } from '@/lib/api';

const UserMenu = ({ onLinkClick, currentUser, handleLogout }) => {
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    // For now, set notifications to 0 since we haven't implemented notifications API yet
    setUnreadNotifications(0);
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="flex items-center space-x-2">
        <Button asChild variant="ghost" onClick={onLinkClick} className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800">
          <Link to="/login">Login</Link>
        </Button>
        <Button asChild onClick={onLinkClick} className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold">
          <Link to="/register">Register</Link>
        </Button>
      </div>
    );
  }

  const isAdmin = currentUser && (currentUser.role === 'admin' || currentUser.userType === 'admin');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative rounded-full h-10 w-10 p-0 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900">
          <Avatar className="h-10 w-10 border-2 border-primary dark:border-primary-light">
            <AvatarImage src={currentUser.profilePicture || `https://source.unsplash.com/random/100x100?person=${currentUser.id}`} alt={currentUser.name} />
            <AvatarFallback className="bg-primary-light text-primary-dark dark:bg-primary-dark dark:text-primary-light font-semibold">
              {(() => {
                if (currentUser.name) {
                  return currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase();
                }
                if (currentUser.first_name && currentUser.last_name) {
                  return `${currentUser.first_name[0]}${currentUser.last_name[0]}`.toUpperCase();
                }
                if (currentUser.first_name) {
                  return currentUser.first_name[0].toUpperCase();
                }
                if (currentUser.email) {
                  return currentUser.email[0].toUpperCase();
                }
                return '?';
              })()}
            </AvatarFallback>
          </Avatar>
          {unreadNotifications > 0 && (
            <span className="absolute top-0 right-0 block h-3 w-3 rounded-full bg-red-500 ring-2 ring-background animate-pulse" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60 bg-white dark:bg-slate-800 shadow-xl rounded-lg border dark:border-slate-700 p-1" align="end" forceMount>
        <DropdownMenuLabel className="font-normal px-3 py-2.5">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-semibold leading-none text-gray-900 dark:text-gray-50">
              {(() => {
                if (currentUser.name) return currentUser.name;
                if (currentUser.first_name && currentUser.last_name) {
                  return `${currentUser.first_name} ${currentUser.last_name}`;
                }
                if (currentUser.first_name) return currentUser.first_name;
                if (currentUser.email) return currentUser.email.split('@')[0];
                return 'User';
              })()}
            </p>
            <p className="text-xs leading-none text-gray-500 dark:text-gray-400">{currentUser.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-gray-200 dark:bg-slate-700 my-1" />
        <DropdownMenuItem asChild className="group cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 focus:bg-gray-100 dark:focus:bg-slate-700 px-3 py-2.5 rounded-md">
          <Link to={`/profile/${currentUser.id}`} onClick={onLinkClick}>
            <User className="mr-2.5 h-4 w-4 text-gray-500 dark:text-gray-400 group-hover:text-primary dark:group-hover:text-primary-light" />
            <span className="text-gray-700 dark:text-gray-200 group-hover:text-primary dark:group-hover:text-primary-light">Profile</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="group cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 focus:bg-gray-100 dark:focus:bg-slate-700 px-3 py-2.5 rounded-md">
          <Link to="/notifications" onClick={onLinkClick} className="relative flex items-center w-full">
            <Bell className="mr-2.5 h-4 w-4 text-gray-500 dark:text-gray-400 group-hover:text-primary dark:group-hover:text-primary-light" />
            <span className="text-gray-700 dark:text-gray-200 group-hover:text-primary dark:group-hover:text-primary-light">Notifications</span>
            {unreadNotifications > 0 && (
              <span className="ml-auto text-xs bg-red-500 text-white rounded-full px-1.5 py-0.5 font-medium">
                {unreadNotifications}
              </span>
            )}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="group cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 focus:bg-gray-100 dark:focus:bg-slate-700 px-3 py-2.5 rounded-md">
          <Link to="/settings" onClick={onLinkClick}>
            <Settings className="mr-2.5 h-4 w-4 text-gray-500 dark:text-gray-400 group-hover:text-primary dark:group-hover:text-primary-light" />
            <span className="text-gray-700 dark:text-gray-200 group-hover:text-primary dark:group-hover:text-primary-light">Settings</span>
          </Link>
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem asChild className="group cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 focus:bg-gray-100 dark:focus:bg-slate-700 px-3 py-2.5 rounded-md">
            <Link to="/admin" onClick={onLinkClick}>
              <ShieldCheck className="mr-2.5 h-4 w-4 text-purple-600 dark:text-purple-400" />
              <span className="text-purple-600 dark:text-purple-400 group-hover:text-purple-700 dark:group-hover:text-purple-300">Admin Dashboard</span>
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator className="bg-gray-200 dark:bg-slate-700 my-1" />
        <DropdownMenuItem onClick={handleLogout} className="group cursor-pointer hover:bg-red-50 dark:hover:bg-red-700/30 focus:bg-red-50 dark:focus:bg-red-700/30 px-3 py-2.5 rounded-md text-red-600 dark:text-red-400 focus:text-red-700 dark:focus:text-red-300">
          <LogOut className="mr-2.5 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;