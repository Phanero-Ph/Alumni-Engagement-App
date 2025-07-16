import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { STORAGE_KEYS, saveData, fetchData } from "@/lib/storage";
import { ImagePlus, Loader2 } from "lucide-react";

const EditNewsDialog = ({ isOpen, onClose, article, isEditing }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    date: new Date().toISOString().split('T')[0],
    content: "",
    summary: "",
    imageUrl: "",
  });
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (article && isEditing) {
        setFormData({
          title: article.title || "",
          date: article.date || new Date().toISOString().split('T')[0],
          content: article.content || "",
          summary: article.summary || "",
          imageUrl: article.imageUrl || "",
        });
        setImagePreview(article.imageUrl || "");
      } else {
        setFormData({
          title: "",
          date: new Date().toISOString().split('T')[0],
          content: "",
          summary: "",
          imageUrl: "",
        });
        setImagePreview("");
      }
    }
  }, [article, isOpen, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast({
        title: "Missing Title",
        description: "Please enter a title for the article",
        variant: "destructive",
      });
      return;
    }

    if (!formData.summary.trim()) {
      toast({
        title: "Missing Summary",
        description: "Please enter a summary for the article",
        variant: "destructive",
      });
      return;
    }

    if (!formData.content.trim()) {
      toast({
        title: "Missing Content",
        description: "Please enter the article content",
        variant: "destructive",
      });
      return;
    }

    if (!imagePreview) {
      toast({
        title: "Missing Image",
        description: "Please upload an image for the article",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const existingNews = fetchData(STORAGE_KEYS.NEWS) || [];
      const newsArticle = {
        id: isEditing && article ? article.id : `news_${Date.now()}`,
        title: formData.title.trim(),
        date: formData.date,
        content: formData.content.trim(),
        summary: formData.summary.trim(),
        imageUrl: imagePreview,
        createdAt: isEditing && article ? article.createdAt : new Date().toISOString(),
      };

      let updatedNews;
      if (isEditing && article) {
        updatedNews = existingNews.map(news => 
          news.id === article.id ? newsArticle : news
        );
      } else {
        updatedNews = [newsArticle, ...existingNews];
      }

      const savedSuccessfully = saveData(STORAGE_KEYS.NEWS, updatedNews);
      
      if (savedSuccessfully) {
        toast({
          title: "Success",
          description: `Article ${isEditing ? 'updated' : 'created'} successfully`,
        });
        onClose(true);
      } else {
        throw new Error("Failed to save data to localStorage.");
      }
    } catch (error) {
      console.error('Error saving news:', error);
      toast({
        title: "Error",
        description: "Failed to save article. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 5MB",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.onerror = () => {
        toast({
          title: "Error",
          description: "Failed to read the image file. Please try again.",
          variant: "destructive",
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => !isSubmitting && onClose(false)}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Article' : 'Create New Article'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Title *</label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter article title"
                className="w-full"
                disabled={isSubmitting}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Date *</label>
              <Input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full"
                disabled={isSubmitting}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Summary *</label>
              <Textarea
                name="summary"
                value={formData.summary}
                onChange={handleChange}
                placeholder="Brief summary of the article"
                className="w-full resize-none"
                disabled={isSubmitting}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Content *</label>
              <Textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                placeholder="Full article content"
                className="w-full min-h-[200px]"
                disabled={isSubmitting}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Image *</label>
              <div className="flex justify-center mb-4">
                <div className="relative w-full">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isSubmitting}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    disabled={isSubmitting} 
                    className="w-full bg-white hover:bg-gray-50"
                  >
                    <ImagePlus className="h-4 w-4 mr-2" />
                    {imagePreview ? 'Change Image' : 'Upload Image'}
                  </Button>
                </div>
              </div>
              {imagePreview && (
                <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onClose(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting} 
              className="min-w-[100px] bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Saving...' : isEditing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditNewsDialog;