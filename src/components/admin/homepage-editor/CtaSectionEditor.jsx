import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Palette } from 'lucide-react';
import SectionCardHeader from './SectionCardHeader';
import ImageControl from './ImageControl';
import ColorPickerInput from './ColorPickerInput';

const CtaSectionEditor = ({ content, handleChange, handleVisibilityChange }) => {
  return (
    <Card>
      <SectionCardHeader
        title="Call to Action Section"
        sectionKey="cta"
        isVisible={content?.isVisible}
        onVisibilityChange={handleVisibilityChange}
      />
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="cta-title">Title</Label>
          <Input
            id="cta-title"
            value={content?.title || ''}
            onChange={(e) => handleChange('cta', 'title', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cta-subtitle">Subtitle</Label>
          <Textarea
            id="cta-subtitle"
            value={content?.subtitle || ''}
            onChange={(e) => handleChange('cta', 'subtitle', e.target.value)}
          />
        </div>
        <ImageControl
          sectionKey="cta"
          imageType="background"
          label="Background Image"
          currentImage={content?.background}
          onImageChange={(newImage) => handleChange('cta', 'background', newImage)}
        />
        <ColorPickerInput
          label="Background Color"
          color={content?.backgroundColor || '#3B82F6'}
          onChange={(color) => handleChange('cta', 'backgroundColor', color)}
          icon={Palette}
        />
      </CardContent>
    </Card>
  );
};

export default CtaSectionEditor;