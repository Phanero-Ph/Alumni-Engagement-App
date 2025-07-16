import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { HexColorPicker } from 'react-colorful';

const GradientPicker = ({ startColor, setStartColor, endColor, setEndColor, startOpacity, setStartOpacity, endOpacity, setEndOpacity }) => {
  const isValidHexColor = (hex) => /^#[0-9A-F]{6}$/i.test(hex);

  const handleColorInputChange = (e, setColor) => {
    const newColor = e.target.value;
    setColor(newColor);
  };

  const renderColorPicker = (color, setColor, opacity, setOpacity, label) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center space-x-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="p-2"
            >
              <div
                className="h-6 w-6 rounded-md border"
                style={{ backgroundColor: isValidHexColor(color) ? color : '#000000' }}
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 border-0">
            <HexColorPicker color={isValidHexColor(color) ? color : '#000000'} onChange={setColor} />
          </PopoverContent>
        </Popover>
        <Input
          type="text"
          value={color}
          onChange={(e) => handleColorInputChange(e, setColor)}
          className={`w-24 h-10 ${!isValidHexColor(color) && color.length > 0 ? 'border-red-500' : ''}`}
          maxLength="7"
          placeholder="#RRGGBB"
        />
      </div>
      {!isValidHexColor(color) && color.length > 0 && (
        <p className="text-xs text-red-500">Invalid hex color format.</p>
      )}
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>Opacity</span>
          <span>{Math.round(opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={opacity}
          onChange={(e) => setOpacity(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-primary"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <Label>Overlay Gradient</Label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderColorPicker(startColor, setStartColor, startOpacity, setStartOpacity, "Start Color")}
        {renderColorPicker(endColor, setEndColor, endOpacity, setEndOpacity, "End Color")}
      </div>
    </div>
  );
};

export default GradientPicker;