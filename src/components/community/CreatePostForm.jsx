import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import communityAPI from '@/lib/communityAPI';

const CreatePostForm = ({ onPostCreated, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    post_type: 'discussion',
    tags: [],
    is_anonymous: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Check if user is trying to create an announcement
    if (formData.post_type === 'announcement' && user?.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "Only administrators can create announcements.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await communityAPI.createPost(formData);
      
      if (onPostCreated) {
        onPostCreated(response.post);
      }
      
      // Show different messages based on post type and user role
      if (formData.post_type === 'announcement' && user?.role === 'admin') {
        toast({
          title: "Announcement published!",
          description: "Your announcement has been published and is now visible to all users.",
        });
      } else {
        toast({
          title: "Post submitted!",
          description: "Your post has been submitted and is pending approval by an admin.",
        });
      }
    } catch (error) {
      console.error('Error creating post:', error);
      
      // Handle specific error for non-admin trying to create announcement
      if (error.message && error.message.includes('Only administrators can create announcements')) {
        toast({
          title: "Access Denied",
          description: "Only administrators can create announcements.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to create post. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTagsChange = (e) => {
    const tagsString = e.target.value;
    const tags = tagsString.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    setFormData(prev => ({
      ...prev,
      tags
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          placeholder="Enter a compelling title..."
          required
          disabled={isSubmitting}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">Content *</Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={(e) => handleChange('content', e.target.value)}
          placeholder="Share your thoughts, questions, or announcements..."
          rows={6}
          required
          disabled={isSubmitting}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="post_type">Post Type</Label>
          <Select
            value={formData.post_type}
            onValueChange={(value) => handleChange('post_type', value)}
            disabled={isSubmitting}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select post type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="discussion">Discussion</SelectItem>
              <SelectItem value="question">Question</SelectItem>
              {user?.role === 'admin' && (
                <SelectItem value="announcement">Announcement</SelectItem>
              )}
            </SelectContent>
          </Select>
          {user?.role !== 'admin' && (
            <p className="text-sm text-gray-500">
              Only administrators can create announcements
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            value={formData.tags.join(', ')}
            onChange={handleTagsChange}
            placeholder="alumni, networking, career..."
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="anonymous"
          checked={formData.is_anonymous}
          onCheckedChange={(checked) => handleChange('is_anonymous', checked)}
          disabled={isSubmitting}
        />
        <Label htmlFor="anonymous" className="text-sm">
          Post anonymously
        </Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-primary hover:bg-primary/90"
        >
          {isSubmitting ? 'Creating...' : 'Create Post'}
        </Button>
      </div>
    </form>
  );
};

export default CreatePostForm;