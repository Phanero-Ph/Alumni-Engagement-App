import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Trash2, Edit3, PlusCircle, ArrowUp, ArrowDown, GripVertical, Link as LinkIcon, Info, Copyright, Phone, Mail, MapPin, Facebook, Twitter, Linkedin, Instagram, Palette, Type } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { HexColorPicker } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const ColorPickerInput = ({ label, color, onChange, icon: IconComponent }) => (
  <div className="space-y-2">
    <Label className="flex items-center">
      {IconComponent && <IconComponent className="mr-2 h-4 w-4 text-sky-500" />}
      {label}
    </Label>
    <div className="flex items-center space-x-2">
      <Input
        value={color}
        onChange={(e) => onChange(e.target.value)}
        className="w-full dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"
        maxLength="7"
        placeholder="#RRGGBB"
      />
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="p-2 border dark:border-slate-600"
            style={{ backgroundColor: /^#[0-9A-F]{6}$/i.test(color) ? color : '#000000' }}
            aria-label={`Pick ${label.toLowerCase()}`}
          >
            <div className="w-6 h-6 rounded-sm shadow-inner" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <HexColorPicker color={/^#[0-9A-F]{6}$/i.test(color) ? color : '#000000'} onChange={onChange} />
        </PopoverContent>
      </Popover>
    </div>
     {!/^#[0-9A-F]{6}$/i.test(color) && color.length > 0 && (
        <p className="text-xs text-red-500">Invalid hex color format. Use #RRGGBB.</p>
      )}
  </div>
);


const FooterLinkDialog = ({ isOpen, onOpenChange, link, onSave, isEditing }) => {
  const [currentLink, setCurrentLink] = useState(link || { name: '', path: '', isVisible: true });

  React.useEffect(() => {
    setCurrentLink(link || { name: '', path: '', isVisible: true });
  }, [link, isOpen]);

  const handleSave = () => {
    onSave(currentLink);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit' : 'Add'} Footer Link</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="footerLinkName">Link Name</Label>
            <Input 
              id="footerLinkName" 
              value={currentLink.name} 
              onChange={(e) => setCurrentLink(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="footerLinkPath">Link Path (e.g., /about-us or https://example.com)</Label>
            <Input 
              id="footerLinkPath" 
              value={currentLink.path} 
              onChange={(e) => setCurrentLink(prev => ({ ...prev, path: e.target.value }))} 
            />
          </div>
          <div className="flex items-center space-x-2 pt-2">
            <Switch 
              id="footerLinkVisibilityDialog" 
              checked={currentLink.isVisible} 
              onCheckedChange={(checked) => setCurrentLink(prev => ({ ...prev, isVisible: checked }))}
            />
            <Label htmlFor="footerLinkVisibilityDialog">Show this link in footer</Label>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Link</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const FooterLinksEditor = ({ title, links, onLinksChange }) => {
  const [showDialog, setShowDialog] = useState(false);
  const [currentLink, setCurrentLink] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const handleAddLink = () => {
    setCurrentLink({ name: '', path: '', isVisible: true });
    setIsEditing(false);
    setShowDialog(true);
  };

  const handleEditLink = (link, index) => {
    setCurrentLink({ ...link });
    setIsEditing(true);
    setEditingIndex(index);
    setShowDialog(true);
  };

  const handleSaveLink = (savedLink) => {
    let updatedLinks;
    if (isEditing && editingIndex !== null) {
      updatedLinks = links.map((link, idx) => idx === editingIndex ? savedLink : link);
    } else {
      updatedLinks = [...links, { ...savedLink, id: `footer_link_${Date.now()}` }];
    }
    onLinksChange(updatedLinks);
    setShowDialog(false);
    setCurrentLink(null);
    setEditingIndex(null);
  };

  const handleRemoveLink = (indexToRemove) => {
    onLinksChange(links.filter((_, index) => index !== indexToRemove));
  };

  const handleMoveLink = (index, direction) => {
    const newLinks = [...links];
    const item = newLinks.splice(index, 1)[0];
    const targetIndex = direction === 'up' ? Math.max(0, index - 1) : Math.min(newLinks.length, index + 1);
    newLinks.splice(targetIndex, 0, item);
    onLinksChange(newLinks);
  };

  const toggleLinkVisibility = (indexToToggle) => {
    onLinksChange(links.map((link, index) => 
      index === indexToToggle ? { ...link, isVisible: !link.isVisible } : link
    ));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">{title}</p>
        <Button onClick={handleAddLink} variant="outline" size="sm" className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" /> Add Link
        </Button>
      </div>
      {links.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">No links added yet.</p>}
      <ul className="space-y-3">
        {links.map((link, index) => (
          <li key={link.id || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800 rounded-md border border-gray-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center space-x-3">
              <GripVertical className="h-5 w-5 text-gray-400 dark:text-slate-500 cursor-grab" />
              <div>
                <span className={`font-medium ${link.isVisible ? 'text-gray-800 dark:text-gray-100' : 'text-gray-400 dark:text-slate-500 line-through'}`}>{link.name}</span>
                <p className={`text-xs ${link.isVisible ? 'text-gray-500 dark:text-gray-400' : 'text-gray-400 dark:text-slate-600 line-through'}`}>{link.path}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={link.isVisible}
                onCheckedChange={() => toggleLinkVisibility(index)}
                aria-label="Toggle link visibility"
              />
              <Button variant="ghost" size="icon" onClick={() => handleMoveLink(index, 'up')} disabled={index === 0} aria-label="Move up">
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleMoveLink(index, 'down')} disabled={index === links.length - 1} aria-label="Move down">
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleEditLink(link, index)} aria-label="Edit link">
                <Edit3 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => handleRemoveLink(index)} className="text-red-500 hover:text-red-600" aria-label="Remove link">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <FooterLinkDialog 
        isOpen={showDialog} 
        onOpenChange={setShowDialog} 
        link={currentLink} 
        onSave={handleSaveLink} 
        isEditing={isEditing} 
      />
    </div>
  );
};


const FooterSettings = ({ footerSettings, onFooterSettingsChange }) => {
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

  const handleInputChange = (e, section, field) => {
    const { name, value } = e.target;
    if (section) {
      onFooterSettingsChange({
        ...footerSettings,
        [section]: {
          ...footerSettings[section],
          [field || name]: value,
        },
      });
    } else {
      onFooterSettingsChange({
        ...footerSettings,
        [field || name]: value,
      });
    }
  };
  
  const handleColorChange = (color, field) => {
     onFooterSettingsChange({
        ...footerSettings,
        [field]: color,
      });
  };

  const handleLinksChange = (linkType, newLinks) => {
    onFooterSettingsChange({
      ...footerSettings,
      footerLinks: {
        ...footerLinks,
        [linkType]: newLinks,
      },
    });
  };

  return (
    <Card className="border-gray-200 dark:border-slate-700 shadow-lg transition-all duration-300 hover:shadow-xl">
      <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b dark:border-slate-700">
        <CardTitle className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
          <Info className="mr-3 h-6 w-6 text-sky-600 dark:text-sky-500" />
          Footer Content & Links
        </CardTitle>
        <CardDescription className="text-gray-500 dark:text-gray-400">
          Manage the text, contact details, social media, and navigation links displayed in your website's footer.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 space-y-8">
        
        <Card className="dark:bg-slate-800/30 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center"><Type className="mr-2 h-5 w-5 text-sky-500"/>Footer Branding & Appearance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="footerSiteTitle">Footer Site Title (Displayed in Footer)</Label>
              <Input 
                id="footerSiteTitle" 
                name="footerSiteTitle" 
                value={footerSiteTitle} 
                onChange={(e) => handleInputChange(e, null, 'footerSiteTitle')} 
                placeholder="e.g., Alumni Konnect Footer"
                className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"
              />
            </div>
            <div>
              <ColorPickerInput
                label="Footer Title Color"
                color={footerTitleColor}
                onChange={(color) => handleColorChange(color, 'footerTitleColor')}
                icon={Palette}
              />
            </div>
            <div>
              <ColorPickerInput
                label="Footer Background Color"
                color={footerBackgroundColor || '#1E293B'}
                onChange={(color) => handleColorChange(color, 'footerBackgroundColor')}
                icon={Palette}
              />
               <p className="text-xs text-muted-foreground mt-1">If set, this solid color will override the default gradient background.</p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 p-4 border rounded-lg dark:border-slate-700">
          <Label htmlFor="footerText" className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center"><Info className="mr-2 h-5 w-5 text-sky-500"/>Footer Description Text</Label>
          <Textarea
            id="footerText"
            name="footerText"
            value={footerText}
            onChange={(e) => handleInputChange(e, null, 'footerText')}
            placeholder="Enter a brief description for your alumni network..."
            className="min-h-[100px] dark:bg-slate-800 dark:border-slate-600 dark:text-gray-200"
          />
        </div>

        <div className="space-y-4 p-4 border rounded-lg dark:border-slate-700">
          <Label htmlFor="copyrightText" className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center"><Copyright className="mr-2 h-5 w-5 text-sky-500"/>Copyright Text</Label>
          <Input
            id="copyrightText"
            name="copyrightText"
            value={copyrightText}
            onChange={(e) => handleInputChange(e, null, 'copyrightText')}
            placeholder="e.g., Your Alumni Association. All rights reserved."
            className="dark:bg-slate-800 dark:border-slate-600 dark:text-gray-200"
          />
        </div>

        <Card className="dark:bg-slate-800/30 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center"><MapPin className="mr-2 h-5 w-5 text-sky-500"/>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="contactAddress">Address</Label>
              <Input id="contactAddress" name="address" value={contactInfo.address} onChange={(e) => handleInputChange(e, 'contactInfo', 'address')} placeholder="123 University Ave, City, State" className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"/>
            </div>
            <div>
              <Label htmlFor="contactEmail">Email</Label>
              <Input id="contactEmail" name="email" type="email" value={contactInfo.email} onChange={(e) => handleInputChange(e, 'contactInfo', 'email')} placeholder="info@example.com" className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"/>
            </div>
            <div>
              <Label htmlFor="contactPhone">Phone</Label>
              <Input id="contactPhone" name="phone" type="tel" value={contactInfo.phone} onChange={(e) => handleInputChange(e, 'contactInfo', 'phone')} placeholder="(123) 456-7890" className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"/>
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-slate-800/30 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center"><LinkIcon className="mr-2 h-5 w-5 text-sky-500"/>Social Media Links</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="socialFacebook" className="flex items-center"><Facebook className="mr-2 h-4 w-4 text-blue-600"/>Facebook URL</Label>
              <Input id="socialFacebook" name="facebook" value={socialLinks.facebook} onChange={(e) => handleInputChange(e, 'socialLinks', 'facebook')} placeholder="https://facebook.com/yourpage" className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"/>
            </div>
            <div>
              <Label htmlFor="socialTwitter" className="flex items-center"><Twitter className="mr-2 h-4 w-4 text-sky-500"/>Twitter URL</Label>
              <Input id="socialTwitter" name="twitter" value={socialLinks.twitter} onChange={(e) => handleInputChange(e, 'socialLinks', 'twitter')} placeholder="https://twitter.com/yourprofile" className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"/>
            </div>
            <div>
              <Label htmlFor="socialLinkedin" className="flex items-center"><Linkedin className="mr-2 h-4 w-4 text-blue-700"/>LinkedIn URL</Label>
              <Input id="socialLinkedin" name="linkedin" value={socialLinks.linkedin} onChange={(e) => handleInputChange(e, 'socialLinks', 'linkedin')} placeholder="https://linkedin.com/in/yourprofile" className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"/>
            </div>
            <div>
              <Label htmlFor="socialInstagram" className="flex items-center"><Instagram className="mr-2 h-4 w-4 text-pink-500"/>Instagram URL</Label>
              <Input id="socialInstagram" name="instagram" value={socialLinks.instagram} onChange={(e) => handleInputChange(e, 'socialLinks', 'instagram')} placeholder="https://instagram.com/yourprofile" className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"/>
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-slate-800/30 dark:border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-gray-700 dark:text-gray-300 flex items-center"><LinkIcon className="mr-2 h-5 w-5 text-sky-500"/>Footer Navigation Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FooterLinksEditor 
              title="Quick Links Column" 
              links={footerLinks.quickLinks} 
              onLinksChange={(newLinks) => handleLinksChange('quickLinks', newLinks)} 
            />
            <FooterLinksEditor 
              title="Resource Links Column" 
              links={footerLinks.resourceLinks} 
              onLinksChange={(newLinks) => handleLinksChange('resourceLinks', newLinks)} 
            />
          </CardContent>
        </Card>

      </CardContent>
    </Card>
  );
};

export default FooterSettings;