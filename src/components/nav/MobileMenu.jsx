
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, User, LogOut, Home, Users, CalendarDays, Briefcase, MessageSquare, LogIn, UserPlus, LayoutDashboard, CreditCard, Settings, Bell, X, Gift, Sun, Moon, ShieldCheck, Newspaper, Vote } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2 } from "lucide-react";

const MobileMenu = ({ 
  isOpen, 
  setIsOpen, 
  navLinks, 
  currentUser, 
  isAdmin, 
  unreadCount, 
  handleLogout, 
  needsToPayMembership, 
  handlePayMembership, 
  isPayingMembership, 
  giveButtonConfig, 
  theme, 
  toggleTheme,
  siteTitle,
  logoUrl,
  siteTitleColor,
  siteTitleLastWordColor
}) => {
  const navigate = useNavigate();

  const handleSheetOpenChange = (open) => {
    setIsOpen(open);
  };

  const onLogout = () => {
    handleLogout();
    handleSheetOpenChange(false);
  };

  const onLinkClick = (path) => {
    if (!path) return;
    navigate(path);
    handleSheetOpenChange(false);
  };
  
  const onPayMembershipFee = () => {
    handlePayMembership();
    
  };

  const menuIcons = {
    Home: Home,
    "Alumni Directory": Users,
    Events: CalendarDays,
    "Job Board": Briefcase,
    News: Newspaper, 
    Community: MessageSquare,
    Elections: Vote,
    Admin: ShieldCheck,
    Profile: User,
    Notifications: Bell,
    Settings: Settings,
    Give: Gift,
  };

  const siteTitleParts = siteTitle ? siteTitle.split(" ") : ["Alumni", "Konnect"];
  const mainTitle = siteTitleParts.slice(0, -1).join(" ");
  const lastWordTitle = siteTitleParts.slice(-1)[0];

  const titleStyle = {
    color: siteTitleColor || (theme === 'dark' ? '#FFFFFF' : '#111827'), 
  };
  const lastWordStyle = {
    color: siteTitleLastWordColor || (theme === 'dark' ? '#A78BFA' : '#3b82f6'), 
  };

  const giveButtonStyle = giveButtonConfig?.color 
    ? { backgroundColor: giveButtonConfig.color, color: 'white' } 
    : { backgroundColor: theme === 'dark' ? '#EF4444' : '#DC2626', color: 'white' }; 
  
  const giveButtonHoverStyle = giveButtonConfig?.color
    ? { filter: 'brightness(90%)' }
    : { filter: 'brightness(90%)' };


  return (
    <Sheet open={isOpen} onOpenChange={handleSheetOpenChange}>
      <SheetContent side="left" className="w-full sm:w-[320px] p-0 flex flex-col bg-gradient-to-b from-background to-slate-50 dark:from-slate-900 dark:to-slate-800">
        <SheetHeader className="p-4 border-b dark:border-slate-700">
          <div className="flex justify-between items-center">
             <div className="flex items-center space-x-2">
                <img  
                  className="h-8 w-8" 
                  alt={`${siteTitle} Logo`} src={logoUrl || "https://images.unsplash.com/photo-1470781125250-124de17ebdea"} />
                <SheetTitle className="text-xl font-bold" style={titleStyle}>
                  {mainTitle} <span style={lastWordStyle}>{lastWordTitle}</span>
                </SheetTitle>
              </div>
            <SheetClose asChild>
              <Button variant="ghost" size="icon"><X className="h-5 w-5" /></Button>
            </SheetClose>
          </div>
        </SheetHeader>

        <div className="flex-grow overflow-y-auto p-4 space-y-1.5">
          {currentUser && (
            <div className="p-3 mb-3 rounded-lg bg-primary/5 dark:bg-slate-700/30 border border-primary/10 dark:border-slate-600">
              <button onClick={() => onLinkClick(`/profile/${currentUser.id}`)} className="flex items-center space-x-3 group w-full text-left">
                <Avatar className="h-10 w-10 border-2 border-primary dark:border-primary-light">
                  <AvatarImage src={currentUser.profilePicture || `https://source.unsplash.com/random/80x80?person=${currentUser.id}`} alt={currentUser.name} />
                  <AvatarFallback className="bg-primary-light text-primary-dark dark:bg-primary-dark dark:text-primary-light">
                    {currentUser.name ? currentUser.name.split(' ').map(n=>n[0]).join('').toUpperCase() : "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 group-hover:text-primary dark:group-hover:text-primary-light">{currentUser.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 group-hover:text-primary dark:group-hover:text-primary-light">{currentUser.email}</p>
                </div>
              </button>
            </div>
          )}

          {navLinks.map((link) => {
            if (!link.path || (link.isAdminOnly && !isAdmin) || (link.hideWhenLoggedIn && currentUser) || (link.showWhenLoggedIn && !currentUser) ) {
              return null;
            }
            const Icon = menuIcons[link.name] || Home;
            const linkClasses = `w-full justify-start text-gray-700 dark:text-gray-300 hover:bg-primary/10 dark:hover:bg-slate-700/70 hover:text-primary dark:hover:text-primary-light text-md py-2.5 px-3 rounded-md ${link.isAdminOnly ? 'text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300' : ''}`;
            return (
              <Button
                key={link.id || link.path}
                variant="ghost"
                className={linkClasses}
                onClick={() => onLinkClick(link.path)}
              >
                <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                {link.name}
              </Button>
            );
          })}

          {giveButtonConfig && giveButtonConfig.isVisible && giveButtonConfig.url && (
            <Button
              variant="ghost"
              className="w-full justify-start text-md py-2.5 px-3 rounded-md text-white font-semibold shadow-md transition-all duration-300 transform hover:scale-105"
              style={giveButtonStyle}
              onMouseEnter={(e) => e.currentTarget.style.filter = giveButtonHoverStyle.filter}
              onMouseLeave={(e) => e.currentTarget.style.filter = 'none'}
              onClick={() => {
                window.open(giveButtonConfig.url, '_blank', 'noopener,noreferrer');
                handleSheetOpenChange(false);
              }}
            >
              <Gift className="mr-3 h-5 w-5 flex-shrink-0" />
              {giveButtonConfig.text || "Give"}
            </Button>
          )}

          {currentUser && (
            <>
              <Button
                variant="ghost"
                className="w-full justify-start text-gray-700 dark:text-gray-300 hover:bg-primary/10 dark:hover:bg-slate-700/70 hover:text-primary dark:hover:text-primary-light text-md py-2.5 px-3 rounded-md relative"
                onClick={() => onLinkClick('/notifications')}
              >
                <Bell className="mr-3 h-5 w-5 flex-shrink-0" />
                Notifications
                {unreadCount > 0 && (
                  <span className="ml-auto text-xs bg-red-500 text-white rounded-full px-1.5 py-0.5 font-medium animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-gray-700 dark:text-gray-300 hover:bg-primary/10 dark:hover:bg-slate-700/70 hover:text-primary dark:hover:text-primary-light text-md py-2.5 px-3 rounded-md"
                onClick={() => onLinkClick('/settings')}
              >
                <Settings className="mr-3 h-5 w-5 flex-shrink-0" />
                Settings
              </Button>
               {needsToPayMembership && (
                <Button
                  variant="ghost"
                  onClick={onPayMembershipFee}
                  disabled={isPayingMembership}
                  className="w-full justify-start text-green-600 dark:text-green-400 hover:bg-green-500/10 hover:text-green-700 dark:hover:text-green-300 dark:hover:bg-green-700/30 text-md py-2.5 px-3 rounded-md"
                >
                  {isPayingMembership && <Loader2 className="mr-3 h-5 w-5 animate-spin flex-shrink-0" />}
                  {!isPayingMembership && <CreditCard className="mr-3 h-5 w-5 flex-shrink-0" />}
                  {isPayingMembership ? "Processing..." : "Pay Membership Fee"}
                </Button>
              )}
            </>
          )}
        </div>

        <div className="p-4 mt-auto border-t dark:border-slate-700 space-y-2">
           <Button 
            variant="outline" 
            onClick={() => {
              toggleTheme();
              handleSheetOpenChange(false);
            }} 
            className="w-full dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700/70 flex items-center justify-center text-md py-2.5 px-3 rounded-md"
          >
            {theme === 'light' ? <Moon className="mr-2 h-4 w-4" /> : <Sun className="mr-2 h-4 w-4" />}
            Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
          </Button>
          {currentUser ? (
            <Button
              variant="destructive"
              className="w-full text-md py-2.5 px-3 rounded-md bg-red-500 hover:bg-red-600 text-white"
              onClick={onLogout}
            >
              <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
              Logout
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                className="w-full text-md py-2.5 px-3 rounded-md dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700/70"
                onClick={() => onLinkClick('/login')}
              >
                <LogIn className="mr-3 h-5 w-5 flex-shrink-0" />
                Login
              </Button>
              <Button
                className="w-full text-md py-2.5 px-3 rounded-md bg-primary hover:bg-primary/90 text-white"
                onClick={() => onLinkClick('/register')}
              >
                <UserPlus className="mr-3 h-5 w-5 flex-shrink-0" />
                Register
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
