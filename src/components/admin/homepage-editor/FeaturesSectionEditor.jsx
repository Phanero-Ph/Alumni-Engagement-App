import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SectionCardHeader from './SectionCardHeader';
import ImageControl from './ImageControl';

const FeaturesSectionEditor = ({ content, handleChange, handleVisibilityChange }) => {
  return (
    <Card>
      <SectionCardHeader
        title="Features Section"
        sectionKey="features"
        isVisible={content?.isVisible}
        onVisibilityChange={handleVisibilityChange}
      />
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="features-title">Title</Label>
          <Input
            id="features-title"
            value={content?.title || ''}
            onChange={(e) => handleChange('features', 'title', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="features-subtitle">Subtitle</Label>
          <Textarea
            id="features-subtitle"
            value={content?.subtitle || ''}
            onChange={(e) => handleChange('features', 'subtitle', e.target.value)}
          />
        </div>
        <ImageControl
          sectionKey="features"
          imageType="background"
          label="Background Image"
          currentImage={content?.background}
          onImageChange={(newImage) => handleChange('features', 'background', newImage)}
        />
      </CardContent>
    </Card>
  );
};

export default FeaturesSectionEditor;