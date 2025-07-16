import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { HexColorPicker } from 'react-colorful';

const ColorPickerInput = ({ label, color, onChange, icon: IconComponent }) => {
  const isValidHex = /^#[0-9A-F]{6}$/i.test(color);

  return (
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
              style={{ backgroundColor: isValidHex ? color : '#000000' }}
              aria-label={`Pick ${label.toLowerCase()}`}
            >
              <div className="w-6 h-6 rounded-sm shadow-inner" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <HexColorPicker color={isValidHex ? color : '#000000'} onChange={onChange} />
          </PopoverContent>
        </Popover>
      </div>
      {!isValidHex && color && color.length > 0 && (
        <p className="text-xs text-red-500">Invalid hex color format. Use #RRGGBB.</p>
      )}
    </div>
  );
};

export default ColorPickerInput;