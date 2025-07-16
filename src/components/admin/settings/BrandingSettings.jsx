import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HexColorPicker } from "react-colorful";
import { Brush } from 'lucide-react';

const BrandingSettings = ({ 
  siteTitle, setSiteTitle, 
  siteTitleColor, setSiteTitleColor, 
  siteTitleLastWordColor, setSiteTitleLastWordColor, 
  logoUrl, setLogoUrl, 
  logoPreview, setLogoPreview, 
  logoFile, setLogoFile, 
  handleLogoFileChange 
}) => {

  const renderColorPicker = (label, color, setColorFunction) => (
    <div className="space-y-1">
      <Label className="text-sm font-medium text-gray-600 dark:text-gray-300">{label}</Label>
      <div className="flex items-center space-x-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start text-left font-normal">
              <div className="w-5 h-5 rounded-sm border mr-2" style={{ backgroundColor: color }} />
              {color}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <HexColorPicker color={color} onChange={setColorFunction} />
          </PopoverContent>
        </Popover>
        <Input
          type="text"
          value={color}
          onChange={(e) => setColorFunction(e.target.value)}
          className="w-32 text-sm"
          placeholder="#RRGGBB"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6 p-6 border rounded-lg bg-background dark:bg-slate-800/50 shadow-md">
      <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center"><Brush className="mr-2 h-5 w-5 text-purple-500" /> Branding</h3>
      <div className="space-y-2">
        <Label htmlFor="siteTitle" className="text-md font-medium text-gray-700 dark:text-gray-200">Site Title</Label>
        <Input id="siteTitle" type="text" value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} placeholder="e.g., Alumni Konnect" className="text-base"/>
        <p className="text-sm text-muted-foreground">This title will appear in the browser tab and navigation bar.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderColorPicker("Title Main Color", siteTitleColor, setSiteTitleColor)}
        {renderColorPicker("Title Last Word Color", siteTitleLastWordColor, setSiteTitleLastWordColor)}
      </div>
      <p className="text-sm text-muted-foreground">Customize the colors of your site title. The "Last Word Color" applies to the last word of the title for emphasis.</p>
      <div className="space-y-2 pt-4">
        <Label htmlFor="logoUrlDisplay" className="text-md font-medium text-gray-700 dark:text-gray-200">Logo</Label>
        <div className="flex items-center space-x-4">
          {logoPreview && (<div className="w-20 h-20 flex items-center justify-center border rounded-md p-1 bg-gray-50 dark:bg-slate-700"><img src={logoPreview} alt="Logo Preview" className="max-w-full max-h-full object-contain" /></div>)}
          <div className="flex-grow space-y-2">
            <div>
              <Label htmlFor="logoFile" className="text-sm font-medium text-gray-600 dark:text-gray-300">Upload New Logo (Optional)</Label>
              <div className="mt-1 flex items-center">
                <Input id="logoFile" type="file" accept="image/png, image/jpeg, image/svg+xml, image/gif" onChange={handleLogoFileChange} className="block w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary dark:file:bg-primary-dark/20 dark:file:text-primary-light hover:file:bg-primary/20 dark:hover:file:bg-primary-dark/30 cursor-pointer"/>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Max 2MB. PNG, JPG, SVG, GIF. If uploaded, this will replace the URL below.</p>
            </div>
            <div>
              <Label htmlFor="logoUrlInput" className="text-sm font-medium text-gray-600 dark:text-gray-300">Or Enter Logo URL</Label>
              <Input id="logoUrlInput" type="url" value={logoUrl} onChange={(e) => { setLogoUrl(e.target.value); setLogoPreview(e.target.value); setLogoFile(null); }} placeholder="https://example.com/logo.png" className="mt-1 text-sm" disabled={!!logoFile}/>
              <p className="mt-1 text-xs text-muted-foreground">Direct link to your logo image. Disabled if a file is selected for upload.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandingSettings;