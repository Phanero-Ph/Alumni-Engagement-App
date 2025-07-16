import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Toaster } from '@/components/ui/toaster';
import { fetchData, STORAGE_KEYS } from '@/lib/storage';
import { Link } from 'react-router-dom'; 
import { Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme/ThemeProvider";

const DEFAULT_NAV_MENU_SETTINGS = {
  isVisible: true,
};
const DEFAULT_TITLE = "Alumni Konnect";
const DEFAULT_LOGO = "https://images.unsplash.com/photo-1470781125250-124de17ebdea";
const DEFAULT_TITLE_COLOR = "#111827"; 
const DEFAULT_TITLE_LAST_WORD_COLOR = "#3b82f6"; 


const MinimalNavbar = () => {
  const { theme, setTheme } = useTheme();
  const [siteTitle, setSiteTitle] = useState(DEFAULT_TITLE);
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [siteTitleColor, setSiteTitleColor] = useState(DEFAULT_TITLE_COLOR);
  const [siteTitleLastWordColor, setSiteTitleLastWordColor] = useState(DEFAULT_TITLE_LAST_WORD_COLOR);


  const loadBrandingSettings = useCallback(() => {
    const settings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
    if (settings) {
      setSiteTitle(settings.siteTitle || DEFAULT_TITLE);
      setLogoUrl(settings.logoUrl || DEFAULT_LOGO);
      setSiteTitleColor(settings.siteTitleColor || DEFAULT_TITLE_COLOR);
      setSiteTitleLastWordColor(settings.siteTitleLastWordColor || DEFAULT_TITLE_LAST_WORD_COLOR);
    } else {
      setSiteTitle(DEFAULT_TITLE);
      setLogoUrl(DEFAULT_LOGO);
      setSiteTitleColor(DEFAULT_TITLE_COLOR);
      setSiteTitleLastWordColor(DEFAULT_TITLE_LAST_WORD_COLOR);
    }
  }, []);

  useEffect(() => {
    loadBrandingSettings();
    const handlePlatformSettingsUpdate = (event) => {
      if (event.type === 'platformSettingsUpdate' || (event.type === 'storageUpdate' && event.detail?.key === STORAGE_KEYS.PLATFORM_SETTINGS)) {
        loadBrandingSettings();
      }
    };
    window.addEventListener('platformSettingsUpdate', handlePlatformSettingsUpdate);
    window.addEventListener('storageUpdate', handlePlatformSettingsUpdate);
    return () => {
      window.removeEventListener('platformSettingsUpdate', handlePlatformSettingsUpdate);
      window.removeEventListener('storageUpdate', handlePlatformSettingsUpdate);
    };
  }, [loadBrandingSettings]);
  
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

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
    <div className="bg-white dark:bg-slate-900 shadow-lg sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex-shrink-0 flex items-center space-x-3 group">
            <img  
              className="h-12 w-auto transition-transform duration-300 group-hover:scale-110" 
              alt={`${siteTitle} Logo`} src={logoUrl} />
            <span className="text-2xl font-extrabold tracking-tight transition-colors duration-300" style={titleStyle}>
              {mainTitle} <span style={lastWordStyle}>{lastWordTitle}</span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    </div>
  );
};


const AppLayout = ({ children }) => {
  const [navMenuSettings, setNavMenuSettings] = useState(DEFAULT_NAV_MENU_SETTINGS);

  const loadNavMenuSettings = useCallback(() => {
    const settings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
    if (settings && settings.navMenuSettings) {
      setNavMenuSettings(settings.navMenuSettings);
    } else {
      setNavMenuSettings(DEFAULT_NAV_MENU_SETTINGS);
    }
  }, []);

  useEffect(() => {
    loadNavMenuSettings();
    const handlePlatformSettingsUpdate = (event) => {
      if (event.type === 'platformSettingsUpdate' || (event.type === 'storageUpdate' && event.detail?.key === STORAGE_KEYS.PLATFORM_SETTINGS)) {
        loadNavMenuSettings();
      }
    };
    window.addEventListener('platformSettingsUpdate', handlePlatformSettingsUpdate);
    window.addEventListener('storageUpdate', handlePlatformSettingsUpdate);
    return () => {
      window.removeEventListener('platformSettingsUpdate', handlePlatformSettingsUpdate);
      window.removeEventListener('storageUpdate', handlePlatformSettingsUpdate);
    };
  }, [loadNavMenuSettings]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-gray-100">
      {navMenuSettings.isVisible ? <Navbar /> : <MinimalNavbar />}
      <main className="flex-grow container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <Footer />
      <Toaster />
    </div>
  );
};

export default AppLayout;