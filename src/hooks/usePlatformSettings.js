import { useState, useEffect, useCallback } from 'react';
import { fetchData, STORAGE_KEYS } from '@/lib/storage';

const DEFAULT_TITLE = "Alumni Konnect";
const DEFAULT_LOGO = "https://images.unsplash.com/photo-1470781125250-124de17ebdea";
const DEFAULT_TITLE_COLOR = "#111827";
const DEFAULT_TITLE_LAST_WORD_COLOR = "#3b82f6";

const DEFAULT_NAV_LINKS_BASE = [
  { id: "home", name: "Home", path: "/", isProtected: true, isVisible: true, order: 1 },
  { id: "directory", name: "Alumni Directory", path: "/directory", isVisible: true, order: 2 },
  { id: "events", name: "Events", path: "/events", isVisible: true, order: 3 },
  { id: "news", name: "News", path: "/news", isVisible: true, order: 4 },
  { id: "jobs", name: "Job Board", path: "/jobs", isVisible: true, order: 5 },
  { id: "community", name: "Community", path: "/community", isVisible: true, order: 6 },
  { id: "elections", name: "Elections", path: "/elections", isVisible: true, order: 7 },
];
const ADMIN_NAV_LINK_BASE = { id: "admin", name: "Admin", path: "/admin", isAdminOnly: true, isProtected: true, isVisible: true, order: 8 };
const ADMIN_ELECTIONS_LINK = { id: "elections-admin", name: "Elections", path: "/admin#elections", isAdminOnly: true, isProtected: true, isVisible: true, order: 9 };

const DEFAULT_GIVE_BUTTON = {
  text: "Give",
  url: "https://test.staging.konnect.community/donate",
  isVisible: true,
  color: "#EF4444",
};

const DEFAULT_NAV_MENU_SETTINGS = {
  isVisible: true,
};

const DEFAULT_PAYMENT_SETTINGS = {
  stripePublishableKey: "",
  membershipPaymentMethod: "stripe_checkout",
  stripeMembershipPriceId: "",
  membershipPaymentLinkUrl: "",
  graduatingFeePaymentMethod: "stripe_checkout",
  stripeGraduatingFeePriceId: "",
  graduatingFeePaymentLinkUrl: "",
  paymentGatewayName: "Stripe",
};

const mergeAndSortNavLinks = (loadedLinks, defaultBaseLinks, adminLinkBase, adminElectionsLink) => {
  const defaultMap = new Map([...defaultBaseLinks, adminLinkBase, adminElectionsLink].map(link => [link.id, link]));
  let mergedLinks = [];

  if (loadedLinks && loadedLinks.length > 0) {
    const loadedLinkIds = new Set(loadedLinks.map(link => link.id));
    
    loadedLinks.forEach(loadedLink => {
      const defaultLink = defaultMap.get(loadedLink.id) || {};
      mergedLinks.push({
        ...defaultLink,
        ...loadedLink,
        isVisible: loadedLink.isVisible === undefined ? (defaultLink.isVisible === undefined ? true : defaultLink.isVisible) : loadedLink.isVisible,
        order: loadedLink.order === undefined ? (defaultLink.order === undefined ? 99 : defaultLink.order) : loadedLink.order,
      });
    });

    defaultMap.forEach(defaultLink => {
      if (!loadedLinkIds.has(defaultLink.id)) {
        mergedLinks.push({ ...defaultLink, isVisible: defaultLink.isVisible === undefined ? true : defaultLink.isVisible });
      }
    });
  } else {
    mergedLinks = [...defaultBaseLinks, adminLinkBase, adminElectionsLink].map(link => ({ ...link, isVisible: link.isVisible === undefined ? true : link.isVisible }));
  }
  
  // Always ensure admin and elections-admin links are visible for admin
  const adminLinkIndex = mergedLinks.findIndex(link => link.id === adminLinkBase.id);
  if (adminLinkIndex !== -1) {
    mergedLinks[adminLinkIndex] = { ...mergedLinks[adminLinkIndex], ...adminLinkBase, isVisible: true };
  } else {
     mergedLinks.push({ ...adminLinkBase, isVisible: true });
  }
  const adminElectionsIndex = mergedLinks.findIndex(link => link.id === adminElectionsLink.id);
  if (adminElectionsIndex !== -1) {
    mergedLinks[adminElectionsIndex] = { ...mergedLinks[adminElectionsIndex], ...adminElectionsLink, isVisible: true };
  } else {
     mergedLinks.push({ ...adminElectionsLink, isVisible: true });
  }
  
  return mergedLinks.sort((a, b) => (a.order || 99) - (b.order || 99));
};


export const usePlatformSettings = () => {
  const [siteTitle, setSiteTitle] = useState(DEFAULT_TITLE);
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [siteTitleColor, setSiteTitleColor] = useState(DEFAULT_TITLE_COLOR);
  const [siteTitleLastWordColor, setSiteTitleLastWordColor] = useState(DEFAULT_TITLE_LAST_WORD_COLOR);
  const [navLinks, setNavLinks] = useState(mergeAndSortNavLinks([], DEFAULT_NAV_LINKS_BASE, ADMIN_NAV_LINK_BASE, ADMIN_ELECTIONS_LINK));
  const [giveButtonConfig, setGiveButtonConfig] = useState(DEFAULT_GIVE_BUTTON);
  const [navMenuSettings, setNavMenuSettings] = useState(DEFAULT_NAV_MENU_SETTINGS);
  const [paymentSettings, setPaymentSettings] = useState(DEFAULT_PAYMENT_SETTINGS);

  const loadSettings = useCallback(() => {
    const settings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
    if (settings) {
      setSiteTitle(settings.siteTitle || DEFAULT_TITLE);
      setLogoUrl(settings.logoUrl || DEFAULT_LOGO);
      setSiteTitleColor(settings.siteTitleColor || DEFAULT_TITLE_COLOR);
      setSiteTitleLastWordColor(settings.siteTitleLastWordColor || DEFAULT_TITLE_LAST_WORD_COLOR);
      
      const finalNavLinks = mergeAndSortNavLinks(settings.navLinks, DEFAULT_NAV_LINKS_BASE, ADMIN_NAV_LINK_BASE, ADMIN_ELECTIONS_LINK);
      setNavLinks(finalNavLinks);

      setGiveButtonConfig(settings.giveButton ? { ...DEFAULT_GIVE_BUTTON, ...settings.giveButton } : DEFAULT_GIVE_BUTTON);
      setNavMenuSettings(settings.navMenuSettings || DEFAULT_NAV_MENU_SETTINGS);
      setPaymentSettings(settings.paymentSettings ? { ...DEFAULT_PAYMENT_SETTINGS, ...settings.paymentSettings } : DEFAULT_PAYMENT_SETTINGS);
    } else {
      setSiteTitle(DEFAULT_TITLE);
      setLogoUrl(DEFAULT_LOGO);
      setSiteTitleColor(DEFAULT_TITLE_COLOR);
      setSiteTitleLastWordColor(DEFAULT_TITLE_LAST_WORD_COLOR);
      setNavLinks(mergeAndSortNavLinks([], DEFAULT_NAV_LINKS_BASE, ADMIN_NAV_LINK_BASE, ADMIN_ELECTIONS_LINK));
      setGiveButtonConfig(DEFAULT_GIVE_BUTTON);
      setNavMenuSettings(DEFAULT_NAV_MENU_SETTINGS);
      setPaymentSettings(DEFAULT_PAYMENT_SETTINGS);
    }
  }, []);

  useEffect(() => {
    loadSettings();
    const handlePlatformSettingsUpdate = (event) => {
      if (event.type === 'platformSettingsUpdate' || (event.type === 'storageUpdate' && event.detail?.key === STORAGE_KEYS.PLATFORM_SETTINGS)) {
        loadSettings();
      }
    };
    window.addEventListener('platformSettingsUpdate', handlePlatformSettingsUpdate);
    window.addEventListener('storageUpdate', handlePlatformSettingsUpdate);
    return () => {
      window.removeEventListener('platformSettingsUpdate', handlePlatformSettingsUpdate);
      window.removeEventListener('storageUpdate', handlePlatformSettingsUpdate);
    };
  }, [loadSettings]);

  return {
    siteTitle,
    logoUrl,
    siteTitleColor,
    siteTitleLastWordColor,
    navLinks,
    giveButtonConfig,
    navMenuSettings,
    paymentSettings,
  };
};