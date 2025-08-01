import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Bell, CreditCard, Sun, Moon } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import DesktopNavLinks from "@/components/nav/DesktopNavLinks";
import UserMenu from "@/components/nav/UserMenu";
import MobileMenu from "@/components/nav/MobileMenu";
import { createCheckoutSession } from "@/lib/stripe";
import { useTheme } from "@/components/theme/ThemeProvider"; 
import { usePlatformSettings } from "@/hooks/usePlatformSettings";
import { useAuth } from "@/contexts/SupabaseAuthContext";


const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user: currentUser, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isPayingMembership, setIsPayingMembership] = useState(false);
  const { theme, setTheme } = useTheme();
  
  const {
    siteTitle,
    logoUrl,
    siteTitleColor,
    siteTitleLastWordColor,
    navLinks,
    giveButtonConfig,
    navMenuSettings,
    paymentSettings,
  } = usePlatformSettings();


  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  useEffect(() => {
    // Set unread count to 0 for now since notifications API not implemented
    setUnreadCount(0);
  }, [currentUser]);

  const isAdminUser = currentUser?.role === "admin" || currentUser?.userType === "admin" || currentUser?.adminRole;
  const needsToPayMembership = currentUser && currentUser.userType === 'alumni' && currentUser.alumniStatus !== 'active' && !currentUser.isGraduating;

  const handleLogout = () => {
    logout();
      setUnreadCount(0);
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of your account.",
        duration: 3000,
      });
      navigate("/");
  };



  const handlePayMembership = async () => {
    if (!currentUser) return;
    setIsPayingMembership(true);

    try {
      const { 
        membershipPaymentMethod, 
        stripePublishableKey, 
        stripeMembershipPriceId, 
        membershipPaymentLinkUrl,
        paymentGatewayName
      } = paymentSettings || {};

      if (!paymentSettings) {
        toast({ title: "Configuration Error", description: "Payment settings are not configured.", variant: "destructive" });
        setIsPayingMembership(false);
        return;
      }

      const clientReferenceData = {
        id: currentUser.id,
        email: currentUser.email,
        name: currentUser.name,
        isMembershipPayment: true, 
      };

      if (membershipPaymentMethod === "payment_link") {
        if (!membershipPaymentLinkUrl) {
          toast({ title: "Configuration Error", description: "Membership Payment Link URL is not configured in Platform Settings.", variant: "destructive" });
          setIsPayingMembership(false);
          return;
        }
        let paymentLink = membershipPaymentLinkUrl;
        if (!paymentLink.startsWith('http://') && !paymentLink.startsWith('https://')) {
           paymentLink = `https://${paymentLink}`;
        }
        
        const successRedirectUrl = `${window.location.origin}${location.pathname}?payment_status=membership_payment_success&user_id=${encodeURIComponent(currentUser.id)}&payment_type=membership`;
        const cancelRedirectUrl = `${window.location.origin}${location.pathname}?payment_status=membership_payment_cancelled&user_id=${encodeURIComponent(currentUser.id)}&payment_type=membership`;

        const params = new URLSearchParams();
        params.append('client_reference_id', currentUser.id); 
        params.append('user_id', currentUser.id); 
        if (currentUser.email) {
          params.append('prefilled_email', currentUser.email); 
          params.append('email', currentUser.email); 
        }
        params.append('payment_type', 'membership');
        params.append('success_url', successRedirectUrl);
        params.append('cancel_url', cancelRedirectUrl);

        paymentLink += (paymentLink.includes('?') ? '&' : '?') + params.toString();
        window.location.href = paymentLink;
        // Intentionally not setting setIsPayingMembership(false) here as page will redirect

      } else if (membershipPaymentMethod === "stripe_checkout") { 
        if (paymentGatewayName?.toLowerCase() !== 'stripe' || !stripePublishableKey) {
          toast({ title: "Configuration Error", description: "Stripe Publishable Key is not configured or Stripe is not the selected gateway for Checkout.", variant: "destructive" });
          setIsPayingMembership(false);
          return;
        }
        if (!stripeMembershipPriceId) {
          toast({ title: "Configuration Error", description: "Stripe Membership Fee Price ID is not configured for Checkout.", variant: "destructive" });
          setIsPayingMembership(false);
          return;
        }
        await createCheckoutSession(stripeMembershipPriceId, 1, clientReferenceData, 'membership_payment_success', 'membership_payment_cancelled');
        // createCheckoutSession redirects or throws, so setIsPayingMembership(false) might not be reached if successful redirect.
        // It's generally handled in the finally block of the calling context if needed, or page navigation makes it irrelevant.
      } else {
        toast({ title: "Configuration Error", description: "No valid payment method selected for membership fees.", variant: "destructive" });
        setIsPayingMembership(false);
        return;
      }

    } catch (error) {
      toast({
        title: "Payment Error",
        description: error.message || "There was an error initiating the membership payment. Please try again.",
        variant: "destructive",
      });
       setIsPayingMembership(false);
    }
  };
  
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const paymentStatus = queryParams.get("payment_status");
    let userId = queryParams.get("user_id") || queryParams.get("client_reference_id");
    const paymentType = queryParams.get("payment_type");


    if (paymentStatus === "membership_payment_success" && userId && paymentType === "membership") {
      const updateUserMembership = async () => {
        const alumniData = await fetchData(STORAGE_KEYS.ALUMNI) || [];
        const userIndex = alumniData.findIndex(u => u.id === userId);

        if (userIndex !== -1) {
          const updatedUser = {
            ...alumniData[userIndex],
            alumniStatus: "active",
            membershipFeePaid: true,
            membershipPaymentDate: new Date().toISOString(),
            membershipExpiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
          };
          alumniData[userIndex] = updatedUser;
          await saveData(STORAGE_KEYS.ALUMNI, alumniData);
          
          const loggedInUser = getCurrentUserFromStorage();
          if (loggedInUser && loggedInUser.id === userId) {
            const { password, ...userToStore } = updatedUser;
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userToStore));
            window.dispatchEvent(new CustomEvent('userUpdate', { detail: userToStore }));
          }

          toast({
            title: "Membership Payment Successful!",
            description: "Your membership is now active for one year.",
            className: "bg-green-500 text-white",
          });
        }
        const newUrl = `${location.pathname}`;
        navigate(newUrl, { replace: true }); 
      };
      updateUserMembership();
    } else if (paymentStatus === "membership_payment_cancelled" && userId && paymentType === "membership") {
       toast({
        title: "Membership Payment Cancelled",
        description: "Your membership payment was cancelled. You can try again anytime.",
        variant: "destructive",
      });
      const newUrl = `${location.pathname}`;
      navigate(newUrl, { replace: true });
    }
  }, [location.search, navigate, toast]);


  const visibleNavLinks = navLinks.filter(link => link.isVisible);
  const currentNavLinks = visibleNavLinks.filter(link => !link.isAdminOnly || (link.isAdminOnly && isAdminUser));
  const isActive = (path) => location.pathname === path;

  const siteTitleParts = siteTitle.split(" ");
  const mainTitle = siteTitleParts.slice(0, -1).join(" ");
  const lastWordTitle = siteTitleParts.slice(-1)[0];

  const titleStyle = {
    color: siteTitleColor,
  };
  const lastWordStyle = {
    color: siteTitleLastWordColor,
  };


  return (
    <nav className="bg-white dark:bg-slate-900 shadow-lg sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center space-x-3 group mr-8">
              <img  
                className="h-12 w-auto transition-transform duration-300 group-hover:scale-110" 
                alt={`${siteTitle} Logo`} src={logoUrl} />
              <span className="text-xl font-extrabold tracking-tight transition-colors duration-300" style={titleStyle}>
                {mainTitle} <span style={lastWordStyle}>{lastWordTitle}</span>
              </span>
            </Link>
          </div>

          {navMenuSettings.isVisible && (
            <DesktopNavLinks navLinks={currentNavLinks} isActive={isActive} giveButtonConfig={giveButtonConfig} />
          )}
          
          <div className="hidden md:flex items-center space-x-3">
             <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
            {currentUser ? (
              <UserMenu onLinkClick={() => {}} currentUser={currentUser} handleLogout={handleLogout}/>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" className="text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-primary hover:bg-primary/90 text-white">
                    Register
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center md:hidden">
            {currentUser && navMenuSettings.isVisible && (
              <>
                {needsToPayMembership && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePayMembership}
                    disabled={isPayingMembership}
                    className="mr-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white border-none hover:from-green-600 hover:to-emerald-600 px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm"
                  >
                    <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">{isPayingMembership ? "Processing..." : "Pay Fee"}</span>
                    <span className="sm:hidden">{isPayingMembership ? "..." : "Pay"}</span>
                  </Button>
                )}
                <Link to="/notifications" className="relative mr-2 sm:mr-3 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800">
                  <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </>
            )}
             <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full mr-2"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
            {navMenuSettings.isVisible && (
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
              >
                <span className="sr-only">Open main menu</span>
                {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {navMenuSettings.isVisible && (
        <AnimatePresence>
          <MobileMenu
            isOpen={isOpen}
            setIsOpen={setIsOpen}
            navLinks={currentNavLinks}
            currentUser={currentUser}
            isAdmin={isAdminUser}
            unreadCount={unreadCount}
            handleLogout={handleLogout}
            needsToPayMembership={needsToPayMembership}
            handlePayMembership={handlePayMembership}
            isPayingMembership={isPayingMembership}
            giveButtonConfig={giveButtonConfig}
            theme={theme}
            toggleTheme={toggleTheme}
            siteTitle={siteTitle}
            logoUrl={logoUrl}
            siteTitleColor={siteTitleColor}
            siteTitleLastWordColor={siteTitleLastWordColor}
          />
        </AnimatePresence>
      )}
    </nav>
  );
};

export default Navbar;