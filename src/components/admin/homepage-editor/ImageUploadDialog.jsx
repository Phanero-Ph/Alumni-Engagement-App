import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

const ImageUploadDialog = ({ isOpen, onOpenChange, onImageUpdate, dialogTitle }) => {
  const { toast } = useToast();
  const [imageDescription, setImageDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "File size should not exceed 5MB",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleImageSubmit = async () => {
    if (selectedFile) {
      try {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64Image = e.target.result;
          onImageUpdate(base64Image);
          onOpenChange(false);
          setSelectedFile(null);
          toast({
            title: "Success",
            description: "Image uploaded successfully.",
          });
        };
        reader.readAsDataURL(selectedFile);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to upload image. Please try again.",
          variant: "destructive",
        });
      }
    } else if (imageDescription.trim()) {
      onImageUpdate(imageDescription.trim());
      onOpenChange(false);
      setImageDescription("");
      toast({
        title: "Success",
        description: "Image description updated successfully.",
      });
    } else {
      toast({
        title: "Error",
        description: "Please either upload an image or enter an image description.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload">Upload Image</TabsTrigger>
            <TabsTrigger value="description">Image Description</TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Upload Image</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="cursor-pointer"
              />
              <p className="text-sm text-muted-foreground">
                Maximum file size: 5MB. Supported formats: JPG, PNG, GIF
              </p>
            </div>
          </TabsContent>
          <TabsContent value="description" className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Image Description</Label>
              <Textarea
                value={imageDescription}
                placeholder="Describe the image you want (e.g., 'A professional group of diverse alumni networking at a modern office space')"
                onChange={(e) => setImageDescription(e.target.value)}
              />
            </div>
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleImageSubmit}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ImageUploadDialog;