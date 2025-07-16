import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { FileImage as ImageIcon, Upload } from 'lucide-react';
import ImageUploadDialog from './ImageUploadDialog';

const ImageControl = ({ sectionKey, imageType, label, currentImage, onImageChange }) => {
  const [showImageDialog, setShowImageDialog] = useState(false);

  return (
    <>
      <div className="space-y-2">
        <Label>{label}</Label>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => setShowImageDialog(true)}
          >
            {imageType === 'image' ? (
              <ImageIcon className="mr-2 h-4 w-4" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Change {label}
          </Button>
          {currentImage && (
            <div className="flex-1 overflow-hidden">
              {currentImage.startsWith('data:image') ? (
                <div className="relative h-20 w-20">
                  <img
                    src={currentImage}
                    alt={`${sectionKey} ${imageType}`}
                    className="h-full w-full object-cover rounded"
                  />
                </div>
              ) : (
                <span className="text-sm text-muted-foreground truncate" title={currentImage}>
                  Current: {currentImage.substring(0, 50)}{currentImage.length > 50 ? '...' : ''}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <ImageUploadDialog
        isOpen={showImageDialog}
        onOpenChange={setShowImageDialog}
        onImageUpdate={onImageChange}
        dialogTitle={`Change ${label}`}
      />
    </>
  );
};

export default ImageControl;