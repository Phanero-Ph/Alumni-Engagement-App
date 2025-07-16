import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, ArrowUp, ArrowDown, Edit3, Eye, EyeOff, Navigation as NavigationIcon } from 'lucide-react';

const NavigationSettings = ({ 
  navMenuSettings, setNavMenuSettings, 
  navLinks, 
  openAddNavLinkDialog, 
  toggleNavLinkVisibility, 
  openEditNavLinkDialog, 
  removeNavLink, 
  moveNavLink, 
  ADMIN_NAV_LINK_ID 
}) => (
  <div className="space-y-3 p-6 border rounded-lg bg-background dark:bg-slate-800/50">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center"><NavigationIcon className="mr-2 h-5 w-5 text-blue-500" /> Navigation Menu</h3>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Switch id="navMenuVisibility" checked={navMenuSettings.isVisible} onCheckedChange={(checked) => setNavMenuSettings(prev => ({ ...prev, isVisible: checked }))}/>
          <Label htmlFor="navMenuVisibility">Show Entire Menu</Label>
        </div>
        <Button onClick={openAddNavLinkDialog} size="sm" variant="outline" disabled={!navMenuSettings.isVisible}><Plus className="mr-2 h-4 w-4" /> Add Link</Button>
      </div>
    </div>
    {navMenuSettings.isVisible && (
      <div className="space-y-2">
        {navLinks.map((link, index) => (
          <div key={link.id} className={`flex items-center space-x-2 p-3 border rounded-md dark:border-slate-700 ${!link.isVisible ? 'opacity-50 bg-slate-50 dark:bg-slate-800/30' : 'bg-white dark:bg-slate-800/70'}`}>
            <div className="flex-grow grid grid-cols-2 gap-2">
              <Input value={link.name} readOnly className={`bg-transparent border-0 p-0 h-auto ${!link.isVisible ? 'text-slate-500 dark:text-slate-400' : ''}`} />
              <Input value={link.path} readOnly className={`bg-transparent border-0 p-0 h-auto ${!link.isVisible ? 'text-slate-500 dark:text-slate-400' : ''}`} />
            </div>
            <div className="flex items-center space-x-1">
              <Button variant="ghost" size="icon" onClick={() => toggleNavLinkVisibility(link.id)} disabled={link.id === ADMIN_NAV_LINK_ID} title={link.isVisible ? "Hide Link" : "Show Link"}>{link.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</Button>
              <Button variant="ghost" size="icon" onClick={() => openEditNavLinkDialog(link)} disabled={(link.isProtected && link.id === ADMIN_NAV_LINK_ID) || !link.isVisible} title="Edit Link"><Edit3 className="h-4 w-4" /></Button>
              {!link.isProtected && (<Button variant="ghost" size="icon" onClick={() => removeNavLink(link.id)} className="text-destructive hover:text-destructive/90" title="Remove Link" disabled={!link.isVisible}><Trash2 className="h-4 w-4" /></Button>)}
              <Button variant="ghost" size="icon" onClick={() => moveNavLink(index, 'up')} disabled={index === 0 || !link.isVisible} title="Move Up"><ArrowUp className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => moveNavLink(index, 'down')} disabled={index === navLinks.length - 1 || !link.isVisible} title="Move Down"><ArrowDown className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default NavigationSettings;