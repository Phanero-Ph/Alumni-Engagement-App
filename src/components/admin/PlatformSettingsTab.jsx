import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";
import { Loader2, Save, Settings2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import BrandingSettings from '@/components/admin/settings/BrandingSettings';
import NavigationSettings from '@/components/admin/settings/NavigationSettings';
import GiveButtonSettings from '@/components/admin/settings/GiveButtonSettings';
import PaymentGatewaySettings from '@/components/admin/settings/PaymentGatewaySettings';
import AdminRolesSettings from '@/components/admin/settings/AdminRolesSettings'; 
import FooterSettings from '@/components/admin/settings/FooterSettings';
import { DEFAULT_ROLES_CONFIG } from '@/lib/permissions';


const DEFAULT_TITLE = "Alumni Konnect";
const DEFAULT_LOGO = "https://images.unsplash.com/photo-1470781125250-124de17ebdea";
const DEFAULT_TITLE_COLOR = "#111827"; 
const DEFAULT_TITLE_LAST_WORD_COLOR = "#3b82f6"; 

const ADMIN_NAV_LINK_ID = "admin";

const DEFAULT_NAV_LINKS_BASE = [
  { id: "home", name: "Home", path: "/", isProtected: true, isVisible: true, order: 1 },
  { id: "directory", name: "Alumni Directory", path: "/directory", isVisible: true, order: 2 },
  { id: "events", name: "Events", path: "/events", isVisible: true, order: 3 },
  { id: "news", name: "News", path: "/news", isVisible: true, order: 4 },
  { id: "jobs", name: "Job Board", path: "/jobs", isVisible: true, order: 5 },
  { id: "community", name: "Community", path: "/community", isVisible: true, order: 6 },
];
const ADMIN_NAV_LINK_BASE = { id: ADMIN_NAV_LINK_ID, name: "Admin", path: "/admin", isAdminOnly: true, isProtected: true, isVisible: true, order: 7 };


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

const mergeAndSortNavLinks = (loadedLinks, defaultBaseLinks, adminLinkBase) => {
  const defaultMap = new Map([...defaultBaseLinks, adminLinkBase].map(link => [link.id, link]));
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
    mergedLinks = [...defaultBaseLinks, adminLinkBase].map(link => ({ ...link, isVisible: link.isVisible === undefined ? true : link.isVisible }));
  }
  
  const adminLinkIndex = mergedLinks.findIndex(link => link.id === adminLinkBase.id);
  if (adminLinkIndex !== -1) {
    mergedLinks[adminLinkIndex] = { ...mergedLinks[adminLinkIndex], ...adminLinkBase, isVisible: true };
  } else {
     mergedLinks.push({ ...adminLinkBase, isVisible: true });
  }
  
  return mergedLinks.sort((a, b) => (a.order || 99) - (b.order || 99));
};


const usePlatformSettingsState = () => {
  const [siteTitle, setSiteTitle] = useState(DEFAULT_TITLE);
  const [logoUrl, setLogoUrl] = useState(DEFAULT_LOGO);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(DEFAULT_LOGO);
  const [siteTitleColor, setSiteTitleColor] = useState(DEFAULT_TITLE_COLOR);
  const [siteTitleLastWordColor, setSiteTitleLastWordColor] = useState(DEFAULT_TITLE_LAST_WORD_COLOR);

  const [navLinks, setNavLinks] = useState(() => mergeAndSortNavLinks([], DEFAULT_NAV_LINKS_BASE, ADMIN_NAV_LINK_BASE));
  const [giveButton, setGiveButton] = useState(DEFAULT_GIVE_BUTTON);
  const [navMenuSettings, setNavMenuSettings] = useState(DEFAULT_NAV_MENU_SETTINGS);
  const [paymentSettings, setPaymentSettings] = useState(DEFAULT_PAYMENT_SETTINGS);
  const [adminRolesConfig, setAdminRolesConfig] = useState(DEFAULT_ROLES_CONFIG);
  const [footerSettings, setFooterSettings] = useState(DEFAULT_FOOTER_SETTINGS);


  return {
    siteTitle, setSiteTitle,
    logoUrl, setLogoUrl,
    logoFile, setLogoFile,
    logoPreview, setLogoPreview,
    siteTitleColor, setSiteTitleColor,
    siteTitleLastWordColor, setSiteTitleLastWordColor,
    navLinks, setNavLinks,
    giveButton, setGiveButton,
    navMenuSettings, setNavMenuSettings,
    paymentSettings, setPaymentSettings,
    adminRolesConfig, setAdminRolesConfig,
    footerSettings, setFooterSettings,
  };
};

const useNavLinkDialogState = () => {
  const [showNavLinkDialog, setShowNavLinkDialog] = useState(false);
  const [currentNavLink, setCurrentNavLink] = useState({ id: '', name: '', path: '', isVisible: true, order: 99, isProtected: false, isAdminOnly: false });
  const [isEditingNavLink, setIsEditingNavLink] = useState(false);
  return { showNavLinkDialog, setShowNavLinkDialog, currentNavLink, setCurrentNavLink, isEditingNavLink, setIsEditingNavLink };
};


const PlatformSettingsTab = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const settingsState = usePlatformSettingsState();
  const navLinkDialogState = useNavLinkDialogState();

  const { 
    siteTitle, setSiteTitle,
    logoUrl, setLogoUrl,
    logoFile, setLogoFile,
    logoPreview, setLogoPreview,
    siteTitleColor, setSiteTitleColor,
    siteTitleLastWordColor, setSiteTitleLastWordColor,
    navLinks, setNavLinks,
    giveButton, setGiveButton,
    navMenuSettings, setNavMenuSettings,
    paymentSettings, setPaymentSettings,
    adminRolesConfig, setAdminRolesConfig,
    footerSettings, setFooterSettings,
  } = settingsState;

  const { 
    showNavLinkDialog, setShowNavLinkDialog, 
    currentNavLink, setCurrentNavLink, 
    isEditingNavLink, setIsEditingNavLink 
  } = navLinkDialogState;


  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      const savedSettings = await fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
      if (savedSettings) {
        setSiteTitle(savedSettings.siteTitle || DEFAULT_TITLE);
        setLogoUrl(savedSettings.logoUrl || DEFAULT_LOGO);
        setLogoPreview(savedSettings.logoUrl || DEFAULT_LOGO);
        setSiteTitleColor(savedSettings.siteTitleColor || DEFAULT_TITLE_COLOR);
        setSiteTitleLastWordColor(savedSettings.siteTitleLastWordColor || DEFAULT_TITLE_LAST_WORD_COLOR);
        
        const finalNavLinks = mergeAndSortNavLinks(savedSettings.navLinks, DEFAULT_NAV_LINKS_BASE, ADMIN_NAV_LINK_BASE);
        setNavLinks(finalNavLinks);

        setGiveButton(savedSettings.giveButton ? { ...DEFAULT_GIVE_BUTTON, ...savedSettings.giveButton } : DEFAULT_GIVE_BUTTON);
        setNavMenuSettings(savedSettings.navMenuSettings || DEFAULT_NAV_MENU_SETTINGS);
        setPaymentSettings(savedSettings.paymentSettings ? { ...DEFAULT_PAYMENT_SETTINGS, ...savedSettings.paymentSettings } : DEFAULT_PAYMENT_SETTINGS);
        setAdminRolesConfig(savedSettings.adminRolesConfig || DEFAULT_ROLES_CONFIG);
        
        const loadedFooterSettings = savedSettings.footerSettings || {};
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


      } else {
        setNavLinks(mergeAndSortNavLinks([], DEFAULT_NAV_LINKS_BASE, ADMIN_NAV_LINK_BASE));
        setGiveButton(DEFAULT_GIVE_BUTTON);
        setNavMenuSettings(DEFAULT_NAV_MENU_SETTINGS);
        setSiteTitleColor(DEFAULT_TITLE_COLOR);
        setSiteTitleLastWordColor(DEFAULT_TITLE_LAST_WORD_COLOR);
        setPaymentSettings(DEFAULT_PAYMENT_SETTINGS);
        setAdminRolesConfig(DEFAULT_ROLES_CONFIG);
        setFooterSettings(DEFAULT_FOOTER_SETTINGS);
      }
    } catch (error) {
      console.error("Failed to load platform settings:", error);
      toast({
        title: "Error",
        description: "Failed to load platform settings. Using defaults.",
        variant: "destructive",
      });
      setNavLinks(mergeAndSortNavLinks([], DEFAULT_NAV_LINKS_BASE, ADMIN_NAV_LINK_BASE));
      setGiveButton(DEFAULT_GIVE_BUTTON);
      setNavMenuSettings(DEFAULT_NAV_MENU_SETTINGS);
      setSiteTitleColor(DEFAULT_TITLE_COLOR);
      setSiteTitleLastWordColor(DEFAULT_TITLE_LAST_WORD_COLOR);
      setPaymentSettings(DEFAULT_PAYMENT_SETTINGS);
      setAdminRolesConfig(DEFAULT_ROLES_CONFIG);
      setFooterSettings(DEFAULT_FOOTER_SETTINGS);
    } finally {
      setIsLoading(false);
    }
  }, [toast, setSiteTitle, setLogoUrl, setLogoPreview, setSiteTitleColor, setSiteTitleLastWordColor, setNavLinks, setGiveButton, setNavMenuSettings, setPaymentSettings, setAdminRolesConfig, setFooterSettings]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleLogoFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { 
        toast({
          title: "Error",
          description: "Logo file size should not exceed 2MB.",
          variant: "destructive",
        });
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    let finalLogoUrl = logoUrl;

    if (logoFile) {
      try {
        finalLogoUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(logoFile);
        });
      } catch (error) {
        console.error("Error converting logo to Base64:", error);
        toast({
          title: "Error",
          description: "Could not process logo file. Please try again.",
          variant: "destructive",
        });
        setIsSaving(false);
        return;
      }
    }
    
    const settingsToSave = {
      siteTitle: siteTitle.trim() || DEFAULT_TITLE,
      logoUrl: finalLogoUrl || DEFAULT_LOGO,
      siteTitleColor: siteTitleColor || DEFAULT_TITLE_COLOR,
      siteTitleLastWordColor: siteTitleLastWordColor || DEFAULT_TITLE_LAST_WORD_COLOR,
      navLinks: navLinks,
      giveButton: { ...giveButton, color: giveButton.color || DEFAULT_GIVE_BUTTON.color },
      navMenuSettings: navMenuSettings,
      paymentSettings: paymentSettings,
      adminRolesConfig: adminRolesConfig,
      footerSettings: {
        ...footerSettings,
        footerSiteTitle: footerSettings.footerSiteTitle.trim() || DEFAULT_FOOTER_SETTINGS.footerSiteTitle,
        footerTitleColor: footerSettings.footerTitleColor || DEFAULT_FOOTER_SETTINGS.footerTitleColor,
        footerBackgroundColor: footerSettings.footerBackgroundColor || DEFAULT_FOOTER_SETTINGS.footerBackgroundColor,
      },
    };

    try {
      await saveData(STORAGE_KEYS.PLATFORM_SETTINGS, settingsToSave);
      setLogoUrl(settingsToSave.logoUrl); 
      setLogoPreview(settingsToSave.logoUrl);
      setLogoFile(null); 
      toast({
        title: "Success",
        description: "Platform settings updated successfully.",
      });
      window.dispatchEvent(new CustomEvent('platformSettingsUpdate', { detail: settingsToSave }));
    } catch (error) {
      console.error("Failed to save platform settings:", error);
      toast({
        title: "Error",
        description: "Failed to save platform settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddOrEditNavLink = () => {
    if (!currentNavLink.name.trim() || !currentNavLink.path.trim()) {
      toast({ title: "Error", description: "Link name and path cannot be empty.", variant: "destructive" });
      return;
    }
    const linkToSave = { 
      ...currentNavLink, 
      isVisible: currentNavLink.isVisible === undefined ? true : currentNavLink.isVisible,
      isProtected: currentNavLink.isProtected === undefined ? false : currentNavLink.isProtected,
      isAdminOnly: currentNavLink.isAdminOnly === undefined ? false : currentNavLink.isAdminOnly,
    };

    let updatedNavLinks;
    if (isEditingNavLink) {
      updatedNavLinks = navLinks.map(link => link.id === linkToSave.id ? linkToSave : link);
    } else {
      updatedNavLinks = [...navLinks, { ...linkToSave, id: `custom_${Date.now()}`, order: navLinks.length + 10 }];
    }
    setNavLinks(updatedNavLinks.sort((a, b) => (a.order || 99) - (b.order || 99)));
    setShowNavLinkDialog(false);
    setCurrentNavLink({ id: '', name: '', path: '', isVisible: true, order: 99, isProtected: false, isAdminOnly: false });
    setIsEditingNavLink(false);
  };

  const openEditNavLinkDialog = (link) => {
    setCurrentNavLink({ 
      ...link, 
      isVisible: link.isVisible === undefined ? true : link.isVisible,
      isProtected: link.isProtected === undefined ? false : link.isProtected,
      isAdminOnly: link.isAdminOnly === undefined ? false : link.isAdminOnly,
    });
    setIsEditingNavLink(true);
    setShowNavLinkDialog(true);
  };
  
  const openAddNavLinkDialog = () => {
    setCurrentNavLink({ id: '', name: '', path: '', isVisible: true, order: (navLinks.length + 1) * 10, isProtected: false, isAdminOnly: false });
    setIsEditingNavLink(false);
    setShowNavLinkDialog(true);
  };

  const removeNavLink = (idToRemove) => {
    setNavLinks(navLinks.filter(link => link.id !== idToRemove));
  };

  const moveNavLink = (index, direction) => {
    const newNavLinks = [...navLinks];
    const item = newNavLinks.splice(index, 1)[0];
    let targetIndex;
    if (direction === 'up') {
      targetIndex = Math.max(0, index - 1);
    } else {
      targetIndex = Math.min(newNavLinks.length, index + 1);
    }
    newNavLinks.splice(targetIndex, 0, item);
    
    const reorderedLinks = newNavLinks.map((link, idx) => ({ ...link, order: (idx + 1) * 10 }));
    setNavLinks(reorderedLinks);
  };

  const toggleNavLinkVisibility = (idToToggle) => {
    setNavLinks(navLinks.map(link => 
      link.id === idToToggle ? { ...link, isVisible: !link.isVisible } : link
    ));
  };

  const handlePaymentSettingChange = (key, value) => {
    setPaymentSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleAdminRolesConfigChange = useCallback((newConfig) => {
    setAdminRolesConfig(newConfig);
  }, [setAdminRolesConfig]);

  const handleFooterSettingsChange = useCallback((newFooterSettings) => {
    setFooterSettings(newFooterSettings);
  }, [setFooterSettings]);


  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="shadow-xl border-gray-200 dark:border-slate-700">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center"><Settings2 className="mr-3 h-7 w-7 text-primary"/>Platform Settings</CardTitle>
        <CardDescription className="text-gray-600 dark:text-gray-400">
          Customize the general appearance, branding, navigation, footer, payment settings, and admin roles of the alumni platform.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-10">
        <BrandingSettings 
          siteTitle={siteTitle} setSiteTitle={setSiteTitle}
          siteTitleColor={siteTitleColor} setSiteTitleColor={setSiteTitleColor}
          siteTitleLastWordColor={siteTitleLastWordColor} setSiteTitleLastWordColor={setSiteTitleLastWordColor}
          logoUrl={logoUrl} setLogoUrl={setLogoUrl}
          logoPreview={logoPreview} setLogoPreview={setLogoPreview}
          logoFile={logoFile} setLogoFile={setLogoFile}
          handleLogoFileChange={handleLogoFileChange}
        />
        <NavigationSettings 
          navMenuSettings={navMenuSettings} setNavMenuSettings={setNavMenuSettings}
          navLinks={navLinks}
          openAddNavLinkDialog={openAddNavLinkDialog}
          toggleNavLinkVisibility={toggleNavLinkVisibility}
          openEditNavLinkDialog={openEditNavLinkDialog}
          removeNavLink={removeNavLink}
          moveNavLink={moveNavLink}
          ADMIN_NAV_LINK_ID={ADMIN_NAV_LINK_ID}
        />
        <GiveButtonSettings
          giveButton={giveButton}
          setGiveButton={setGiveButton}
          DEFAULT_GIVE_BUTTON_COLOR={DEFAULT_GIVE_BUTTON.color}
        />
        <FooterSettings
          footerSettings={footerSettings}
          onFooterSettingsChange={handleFooterSettingsChange}
        />
        <PaymentGatewaySettings
          paymentSettings={paymentSettings}
          handlePaymentSettingChange={handlePaymentSettingChange}
        />
        <AdminRolesSettings
          adminRolesConfig={adminRolesConfig}
          onAdminRolesConfigChange={handleAdminRolesConfigChange}
        />

        <div className="flex justify-end pt-6">
          <Button onClick={handleSaveSettings} disabled={isSaving} size="lg" className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white font-semibold">
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-5 w-5" />
                Save All Settings
              </>
            )}
          </Button>
        </div>
      </CardContent>

      <Dialog open={showNavLinkDialog} onOpenChange={setShowNavLinkDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditingNavLink ? 'Edit' : 'Add'} Navigation Link</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="navLinkName">Link Name</Label>
              <Input 
                id="navLinkName" 
                value={currentNavLink.name} 
                onChange={(e) => setCurrentNavLink(prev => ({ ...prev, name: e.target.value }))}
                disabled={isEditingNavLink && currentNavLink.isProtected && currentNavLink.id === ADMIN_NAV_LINK_ID && currentNavLink.name === ADMIN_NAV_LINK_BASE.name}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="navLinkPath">Link Path (e.g., /about-us)</Label>
              <Input 
                id="navLinkPath" 
                value={currentNavLink.path} 
                onChange={(e) => setCurrentNavLink(prev => ({ ...prev, path: e.target.value }))} 
                disabled={isEditingNavLink && currentNavLink.isProtected && currentNavLink.id === ADMIN_NAV_LINK_ID && currentNavLink.path === ADMIN_NAV_LINK_BASE.path}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="navLinkOrder">Order (lower numbers appear first)</Label>
              <Input 
                id="navLinkOrder" 
                type="number"
                value={currentNavLink.order} 
                onChange={(e) => setCurrentNavLink(prev => ({ ...prev, order: parseInt(e.target.value, 10) || 99 }))} 
              />
            </div>
             <div className="flex items-center space-x-2 pt-2">
                <Switch 
                id="navLinkVisibilityDialog" 
                checked={currentNavLink.isVisible} 
                onCheckedChange={(checked) => setCurrentNavLink(prev => ({ ...prev, isVisible: checked }))}
                disabled={isEditingNavLink && currentNavLink.id === ADMIN_NAV_LINK_ID}
                />
                <Label htmlFor="navLinkVisibilityDialog">Show this link in menu</Label>
            </div>
             <div className="flex items-center space-x-2 pt-2">
                <Switch 
                id="navLinkProtectedDialog" 
                checked={currentNavLink.isProtected} 
                onCheckedChange={(checked) => setCurrentNavLink(prev => ({ ...prev, isProtected: checked }))}
                disabled={isEditingNavLink && currentNavLink.id === ADMIN_NAV_LINK_ID}
                />
                <Label htmlFor="navLinkProtectedDialog">Protected (requires login)</Label>
            </div>
            <div className="flex items-center space-x-2 pt-2">
                <Switch 
                id="navLinkAdminOnlyDialog" 
                checked={currentNavLink.isAdminOnly} 
                onCheckedChange={(checked) => setCurrentNavLink(prev => ({ ...prev, isAdminOnly: checked }))}
                disabled={isEditingNavLink && currentNavLink.id === ADMIN_NAV_LINK_ID}
                />
                <Label htmlFor="navLinkAdminOnlyDialog">Admin Only</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNavLinkDialog(false)}>Cancel</Button>
            <Button onClick={handleAddOrEditNavLink}>Save Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default PlatformSettingsTab;