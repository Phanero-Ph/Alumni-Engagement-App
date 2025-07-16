import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { STORAGE_KEYS, fetchData } from "@/lib/storage";

const DEFAULT_FOOTER_SETTINGS = {
  footerSiteTitle: "Alumni Konnect",
  footerTitleColor: "#FFFFFF", 
  footerBackgroundColor: "#0F172A", // Default dark slate
  footerText: "Connecting graduates, building networks, and fostering lifelong relationships within our alumni community.",
  copyrightText: "Alumni Konnect. All rights reserved.",
  contactInfo: {
    address: "123 University Ave, City, State 12345",
    email: "info@alumnikonnect.com",
    phone: "(123) 456-7890",
  },
  socialLinks: {
    facebook: "#",
    twitter: "#",
    linkedin: "#",
    instagram: "#",
  },
  footerLinks: {
    quickLinks: [
      { id: "footer_home", name: "Home", path: "/", isVisible: true },
      { id: "footer_dir", name: "Alumni Directory", path: "/directory", isVisible: true },
      { id: "footer_events", name: "Events", path: "/events", isVisible: true },
    ],
    resourceLinks: [
      { id: "footer_about", name: "About Us", path: "/about", isVisible: true },
      { id: "footer_faq", name: "FAQ", path: "/faq", isVisible: true },
      { id: "footer_privacy", name: "Privacy Policy", path: "/privacy", isVisible: true },
    ],
  },
};

const DEFAULT_GIVE_BUTTON_CONFIG = { text: "Give", url: "#", isVisible: true };

const Footer = () => {
  const [footerSettings, setFooterSettings] = useState(DEFAULT_FOOTER_SETTINGS);
  const [giveButtonConfig, setGiveButtonConfig] = useState(DEFAULT_GIVE_BUTTON_CONFIG);

  const loadSettings = useCallback(() => {
    const platformSettings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
    if (platformSettings) {
      const loadedFooterSettings = platformSettings.footerSettings || {};
      setFooterSettings({
        ...DEFAULT_FOOTER_SETTINGS,
        ...loadedFooterSettings,
        footerSiteTitle: loadedFooterSettings.footerSiteTitle || DEFAULT_FOOTER_SETTINGS.footerSiteTitle,
        footerTitleColor: loadedFooterSettings.footerTitleColor || DEFAULT_FOOTER_SETTINGS.footerTitleColor,
        footerBackgroundColor: loadedFooterSettings.footerBackgroundColor || DEFAULT_FOOTER_SETTINGS.footerBackgroundColor,
        contactInfo: { ...DEFAULT_FOOTER_SETTINGS.contactInfo, ...(loadedFooterSettings.contactInfo || {}) },
        socialLinks: { ...DEFAULT_FOOTER_SETTINGS.socialLinks, ...(loadedFooterSettings.socialLinks || {}) },
        footerLinks: {
          quickLinks: loadedFooterSettings.footerLinks?.quickLinks || DEFAULT_FOOTER_SETTINGS.footerLinks.quickLinks,
          resourceLinks: loadedFooterSettings.footerLinks?.resourceLinks || DEFAULT_FOOTER_SETTINGS.footerLinks.resourceLinks,
        }
      });
      setGiveButtonConfig(platformSettings.giveButton ? 
        { ...DEFAULT_GIVE_BUTTON_CONFIG, ...platformSettings.giveButton } 
        : DEFAULT_GIVE_BUTTON_CONFIG
      );
    } else {
      setFooterSettings(DEFAULT_FOOTER_SETTINGS);
      setGiveButtonConfig(DEFAULT_GIVE_BUTTON_CONFIG);
    }
  }, []);

  useEffect(() => {
    loadSettings();
    const handleSettingsUpdate = (event) => {
      if (event.type === 'platformSettingsUpdate' || (event.type === 'storageUpdate' && event.detail?.key === STORAGE_KEYS.PLATFORM_SETTINGS)) {
        loadSettings();
      }
    };
    window.addEventListener('platformSettingsUpdate', handleSettingsUpdate);
    window.addEventListener('storageUpdate', handleSettingsUpdate);
    return () => {
      window.removeEventListener('platformSettingsUpdate', handleSettingsUpdate);
      window.removeEventListener('storageUpdate', handleSettingsUpdate);
    };
  }, [loadSettings]);

  const { 
    footerSiteTitle, 
    footerTitleColor,
    footerBackgroundColor,
    footerText, 
    copyrightText, 
    contactInfo, 
    socialLinks, 
    footerLinks 
  } = footerSettings;

  const visibleQuickLinks = footerLinks.quickLinks.filter(link => link.isVisible);
  const visibleResourceLinks = footerLinks.resourceLinks.filter(link => link.isVisible);

  const footerTitleStyle = {
    color: footerTitleColor,
    display: 'inline-block', 
  };

  const footerStyle = {
    backgroundColor: footerBackgroundColor,
  };
  
  const footerClasses = footerBackgroundColor 
    ? "text-slate-200 dark:text-gray-200 shadow-top-lg"
    : "bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-slate-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 dark:text-gray-200 shadow-top-lg";


  return (
    <footer className={footerClasses} style={footerStyle}>
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12">
          
          <div className="space-y-5">
            <span className="text-3xl font-extrabold" style={footerTitleStyle}>
              {footerSiteTitle}
            </span>
            <p className="text-slate-300 dark:text-gray-400 text-sm leading-relaxed">
              {footerText}
            </p>
            <div className="flex space-x-5 pt-2">
              {socialLinks.facebook && (
                <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-400 transition-colors duration-300 transform hover:scale-110">
                  <Facebook className="h-6 w-6" />
                </a>
              )}
              {socialLinks.twitter && (
                <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-400 transition-colors duration-300 transform hover:scale-110">
                  <Twitter className="h-6 w-6" />
                </a>
              )}
              {socialLinks.linkedin && (
                <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-400 transition-colors duration-300 transform hover:scale-110">
                  <Linkedin className="h-6 w-6" />
                </a>
              )}
              {socialLinks.instagram && (
                <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-400 transition-colors duration-300 transform hover:scale-110">
                  <Instagram className="h-6 w-6" />
                </a>
              )}
            </div>
          </div>

          <div>
            <p className="text-xl font-semibold text-slate-100 dark:text-gray-100 mb-5">Quick Links</p>
            <ul className="space-y-3">
              {visibleQuickLinks.map((link) => (
                <li key={link.id || link.name}>
                  <Link to={link.path} className="text-slate-300 dark:text-gray-400 hover:text-sky-400 transition-colors duration-300 text-sm flex items-center group">
                    <ChevronRight className="h-4 w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sky-500" />
                    {link.name}
                  </Link>
                </li>
              ))}
              {giveButtonConfig.isVisible && giveButtonConfig.url && (
                 <li>
                    <a 
                        href={giveButtonConfig.url.startsWith('http') ? giveButtonConfig.url : `https://${giveButtonConfig.url}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-slate-300 dark:text-gray-400 hover:text-sky-400 transition-colors duration-300 text-sm flex items-center group"
                    >
                       <ChevronRight className="h-4 w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sky-500" />
                        {giveButtonConfig.text} <ExternalLink className="h-3 w-3 ml-1.5 opacity-70" />
                    </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="text-xl font-semibold text-slate-100 dark:text-gray-100 mb-5">Resources</p>
            <ul className="space-y-3">
              {visibleResourceLinks.map((link) => (
                <li key={link.id || link.name}>
                  <Link to={link.path} className="text-slate-300 dark:text-gray-400 hover:text-sky-400 transition-colors duration-300 text-sm flex items-center group">
                     <ChevronRight className="h-4 w-4 mr-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-sky-500" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <p className="text-xl font-semibold text-slate-100 dark:text-gray-100 mb-5">Contact Us</p>
            <ul className="space-y-4">
              {contactInfo.address && (
                <li className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-sky-400 mt-0.5 flex-shrink-0" />
                  <span className="text-slate-300 dark:text-gray-400 text-sm">{contactInfo.address}</span>
                </li>
              )}
              {contactInfo.email && (
                <li className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-sky-400 flex-shrink-0" />
                  <a href={`mailto:${contactInfo.email}`} className="text-slate-300 dark:text-gray-400 hover:text-sky-400 transition-colors duration-300 text-sm truncate">
                    {contactInfo.email}
                  </a>
                </li>
              )}
              {contactInfo.phone && (
                <li className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-sky-400 flex-shrink-0" />
                  <a href={`tel:${contactInfo.phone}`} className="text-slate-300 dark:text-gray-400 hover:text-sky-400 transition-colors duration-300 text-sm">
                    {contactInfo.phone}
                  </a>
                </li>
              )}
            </ul>
          </div>

        </div>

        <div className="border-t border-slate-700 dark:border-gray-700 mt-16 pt-10 text-center">
          <p className="text-sm text-slate-400 dark:text-gray-500">&copy; {new Date().getFullYear()} {copyrightText}</p>
        </div>
      </div>
    </footer>
  );
};

const ChevronRight = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
  </svg>
);


export default Footer;