import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Palette } from 'lucide-react';
import SectionCardHeader from './SectionCardHeader';
import ImageControl from './ImageControl';
import ColorPickerInput from './ColorPickerInput';
import GradientPicker from './GradientPicker';

const HeroSectionEditor = ({ content, handleChange, handleVisibilityChange }) => {
  const [startColor, setStartColor] = useState('#3B82F6');
  const [endColor, setEndColor] = useState('#9333EA');
  const [startOpacity, setStartOpacity] = useState(0.3);
  const [endOpacity, setEndOpacity] = useState(0.3);

  const isValidHexColor = (hex) => /^#[0-9A-F]{6}$/i.test(hex);

  const convertTailwindToHex = (tailwindColor) => {
    const colorMap = {
      'blue-600': '#3B82F6',
      'purple-600': '#9333EA',
    };
    return colorMap[tailwindColor] || tailwindColor;
  };

  useEffect(() => {
    if (content && content.overlayColor) {
      const overlayMatch = content.overlayColor.match(/from-(.*?)\/(\d+\.?\d*)\s+to-(.*?)\/(\d+\.?\d*)/);
      if (overlayMatch) {
        const loadedStartColor = convertTailwindToHex(overlayMatch[1]);
        const loadedEndColor = convertTailwindToHex(overlayMatch[3]);
        if (isValidHexColor(loadedStartColor)) setStartColor(loadedStartColor);
        if (isValidHexColor(loadedEndColor)) setEndColor(loadedEndColor);
        setStartOpacity(parseFloat(overlayMatch[2]) / 100);
        setEndOpacity(parseFloat(overlayMatch[4]) / 100);
      }
    }
  }, [content]);

  useEffect(() => {
    const finalStartColor = isValidHexColor(startColor) ? startColor : '#3B82F6';
    const finalEndColor = isValidHexColor(endColor) ? endColor : '#9333EA';

    const overlayColor = `from-[${finalStartColor}]/[${startOpacity}] to-[${finalEndColor}]/[${endOpacity}]`;
    handleChange('hero', 'overlayColor', overlayColor);
  }, [startColor, endColor, startOpacity, endOpacity, handleChange]);

  return (
    <Card>
      <SectionCardHeader
        title="Hero Section"
        sectionKey="hero"
        isVisible={content?.isVisible}
        onVisibilityChange={handleVisibilityChange}
      />
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="hero-title">Title</Label>
          <Input
            id="hero-title"
            value={content?.title || ''}
            onChange={(e) => handleChange('hero', 'title', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="hero-subtitle">Subtitle</Label>
          <Textarea
            id="hero-subtitle"
            value={content?.subtitle || ''}
            onChange={(e) => handleChange('hero', 'subtitle', e.target.value)}
          />
        </div>
        <ImageControl
          sectionKey="hero"
          imageType="image"
          label="Hero Image"
          currentImage={content?.image}
          onImageChange={(newImage) => handleChange('hero', 'image', newImage)}
        />
        <ImageControl
          sectionKey="hero"
          imageType="background"
          label="Background Image"
          currentImage={content?.background}
          onImageChange={(newImage) => handleChange('hero', 'background', newImage)}
        />
        <ColorPickerInput
          label="Background Color"
          color={content?.backgroundColor || '#FFFFFF'}
          onChange={(color) => handleChange('hero', 'backgroundColor', color)}
          icon={Palette}
        />
        <GradientPicker
          startColor={startColor}
          setStartColor={setStartColor}
          endColor={endColor}
          setEndColor={setEndColor}
          startOpacity={startOpacity}
          setStartOpacity={setStartOpacity}
          endOpacity={endOpacity}
          setEndOpacity={setEndOpacity}
        />
      </CardContent>
    </Card>
  );
};

export default HeroSectionEditor;