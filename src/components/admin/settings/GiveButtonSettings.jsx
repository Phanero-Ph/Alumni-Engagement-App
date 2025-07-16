import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { HexColorPicker } from "react-colorful";
import { Gift as GiftIcon } from 'lucide-react';

const GiveButtonSettings = ({ giveButton, setGiveButton, DEFAULT_GIVE_BUTTON_COLOR }) => {
  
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
    <div className="space-y-6 p-6 border rounded-lg bg-background dark:bg-slate-800/50">
      <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center"><GiftIcon className="mr-2 h-5 w-5 text-red-500" /> "Give" Button</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2"><Label htmlFor="giveButtonText">Button Text</Label><Input id="giveButtonText" value={giveButton.text} onChange={(e) => setGiveButton(prev => ({ ...prev, text: e.target.value }))} /></div>
        <div className="space-y-2"><Label htmlFor="giveButtonUrl">Button URL</Label><Input id="giveButtonUrl" type="url" value={giveButton.url} onChange={(e) => setGiveButton(prev => ({ ...prev, url: e.target.value }))} /></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
        {renderColorPicker("Button Color", giveButton.color || DEFAULT_GIVE_BUTTON_COLOR, (newColor) => setGiveButton(prev => ({ ...prev, color: newColor })))}
        <div className="flex items-center space-x-2 pt-2 md:pt-0">
          <Switch id="giveButtonVisibility" checked={giveButton.isVisible} onCheckedChange={(checked) => setGiveButton(prev => ({ ...prev, isVisible: checked }))}/>
          <Label htmlFor="giveButtonVisibility">Show "Give" Button</Label>
        </div>
      </div>
    </div>
  );
};

export default GiveButtonSettings;