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
    image_url: "",
  });
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (article && isEditing) {
        // Convert date to YYYY-MM-DD format for the input field
        let formattedDate = new Date().toISOString().split('T')[0]; // Default to today
        if (article.date) {
          // If article has a date, convert it to the correct format without timezone issues
          const dateObj = new Date(article.date);
          const year = dateObj.getFullYear();
          const month = String(dateObj.getMonth() + 1).padStart(2, '0');
          const day = String(dateObj.getDate()).padStart(2, '0');
          formattedDate = `${year}-${month}-${day}`;
        } else if (article.created_at) {
          // If no date but has created_at, use that
          const dateObj = new Date(article.created_at);
          const year = dateObj.getFullYear();
          const month = String(dateObj.getMonth() + 1).padStart(2, '0');
          const day = String(dateObj.getDate()).padStart(2, '0');
          formattedDate = `${year}-${month}-${day}`;
        }
        
        console.log('Article data:', article);
        console.log('Formatted date:', formattedDate);
        
        setFormData({
          title: article.title || "",
          date: formattedDate,
          content: article.content || "",
          image_url: article.image || article.image_url || "",
        });
        setImagePreview(article.image || article.image_url || "");
      } else {
        setFormData({
          title: "",
          date: new Date().toISOString().split('T')[0],
          content: "",
          image_url: "",
        });
        setImagePreview("");
      }
    }
  }, [article, isOpen, isEditing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🔍 [EditNewsDialog] Starting form submission');
    console.log('🔍 [EditNewsDialog] Form data:', formData);
    console.log('🔍 [EditNewsDialog] Image preview:', imagePreview);
    
    if (!formData.title.trim()) {
      toast({
        title: "Missing Title",
        description: "Please enter a title for the article",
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

    // Image is optional - if no image is provided, we'll use a default placeholder
    const imageToUse = imagePreview || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=600&fit=crop';
    
    console.log('🔍 [EditNewsDialog] Image to use:', imageToUse);

    setIsSubmitting(true);

    try {
      if (isEditing && article) {
        // Update existing news
        const token = localStorage.getItem('auth_token');
        console.log('🔍 [EditNewsDialog] Updating news with token:', token ? 'Present' : 'Missing');
        
        const response = await fetch(`http://localhost:3002/api/news/${article.id}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            title: formData.title.trim(),
            content: formData.content.trim(),
            author: 'Admin',
            category: 'General',
            image: imageToUse,
            tags: null,
            published: true,
            created_by: 4
          })
        });
        
        console.log('🔍 [EditNewsDialog] Update response status:', response.status);
        if (!response.ok) {
          const errorText = await response.text();
          console.error('🔍 [EditNewsDialog] Update error:', errorText);
          throw new Error(`Failed to update news: ${errorText}`);
        }
      } else {
        // Create new news
        const token = localStorage.getItem('auth_token');
        console.log('🔍 [EditNewsDialog] Creating news with token:', token ? 'Present' : 'Missing');
        
        const requestBody = {
          title: formData.title.trim(),
          content: formData.content.trim(),
          author: 'Admin',
          category: 'General',
          image: imageToUse,
          tags: null,
          published: true,
          created_by: 4
        };
        
        console.log('🔍 [EditNewsDialog] Request body:', requestBody);
        
        const response = await fetch('http://localhost:3002/api/news', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(requestBody)
        });
        
        console.log('🔍 [EditNewsDialog] Create response status:', response.status);
        if (!response.ok) {
          const errorText = await response.text();
          console.error('🔍 [EditNewsDialog] Create error:', errorText);
          throw new Error(`Failed to save news: ${errorText}`);
        }
      }
      toast({
        title: "Success",
        description: `Article ${isEditing ? 'updated' : 'created'} successfully`,
      });
      onClose(true);
    } catch (error) {
      console.error('🔍 [EditNewsDialog] Error saving news:', error);
      toast({
        title: "Error",
        description: "Failed to save article. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditing || !article) return;
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    setIsSubmitting(true);
    try {
              const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:3002/api/news/${article.id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to delete news');
      toast({ title: 'Success', description: 'Article deleted successfully' });
      onClose(true);
    } catch (error) {
      console.error('Error deleting news:', error);
      toast({ title: 'Error', description: 'Failed to delete article', variant: 'destructive' });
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
              {console.log('Rendering date input with value:', formData.date)}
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
              <label className="text-sm font-medium mb-2 block">Image (Optional)</label>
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
            {isEditing && article && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isSubmitting}
              >
                Delete
              </Button>
            )}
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