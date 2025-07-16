import React from 'react';
import { CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Eye, EyeOff } from 'lucide-react';

const SectionCardHeader = ({ title, sectionKey, isVisible, onVisibilityChange }) => {
  return (
    <CardHeader>
      <div className="flex justify-between items-center">
        <CardTitle>{title}</CardTitle>
        <div className="flex items-center space-x-2">
          {isVisible ? <Eye className="h-5 w-5 text-green-500" /> : <EyeOff className="h-5 w-5 text-red-500" />}
          <Switch
            checked={isVisible === undefined ? true : isVisible}
            onCheckedChange={(checked) => onVisibilityChange(sectionKey, checked)}
            id={`visibility-${sectionKey}`}
          />
          <Label htmlFor={`visibility-${sectionKey}`} className="text-sm font-medium">
            {isVisible ? "Visible" : "Hidden"}
          </Label>
        </div>
      </div>
    </CardHeader>
  );
};

export default SectionCardHeader;