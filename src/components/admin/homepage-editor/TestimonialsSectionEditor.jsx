import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SectionCardHeader from './SectionCardHeader';
import ImageControl from './ImageControl';

const TestimonialsSectionEditor = ({ content, handleChange, handleVisibilityChange }) => {
  return (
    <Card>
      <SectionCardHeader
        title="Testimonials Section"
        sectionKey="testimonials"
        isVisible={content?.isVisible}
        onVisibilityChange={handleVisibilityChange}
      />
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="testimonials-title">Title</Label>
          <Input
            id="testimonials-title"
            value={content?.title || ''}
            onChange={(e) => handleChange('testimonials', 'title', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="testimonials-subtitle">Subtitle</Label>
          <Textarea
            id="testimonials-subtitle"
            value={content?.subtitle || ''}
            onChange={(e) => handleChange('testimonials', 'subtitle', e.target.value)}
          />
        </div>
        <ImageControl
          sectionKey="testimonials"
          imageType="background"
          label="Background Image"
          currentImage={content?.background}
          onImageChange={(newImage) => handleChange('testimonials', 'background', newImage)}
        />
      </CardContent>
    </Card>
  );
};

export default TestimonialsSectionEditor;