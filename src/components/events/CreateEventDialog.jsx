import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { eventsAPI } from "@/lib/api";
import { Loader2, Calendar, MapPin, Users, Clock, Upload, X, DollarSign } from "lucide-react";

const CreateEventDialog = ({ isOpen, onClose, onEventCreated }) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    type: 'conference',
    maxAttendees: '',
    registrationDeadline: '',
    isPublic: true,
    imageUrl: '',
    fee: '0.00',
    paymentUrl: ''
  });

  const eventTypes = [
    { value: 'conference', label: 'Conference' },
    { value: 'workshop', label: 'Workshop' },
    { value: 'seminar', label: 'Seminar' },
    { value: 'networking', label: 'Networking' },
    { value: 'alumni_reunion', label: 'Alumni Reunion' },
    { value: 'career_fair', label: 'Career Fair' },
    { value: 'lecture', label: 'Lecture' },
    { value: 'gala', label: 'Gala' },
    { value: 'other', label: 'Other' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file (JPEG, PNG, etc.)",
          variant: "destructive"
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 5MB",
          variant: "destructive"
        });
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
        setFormData(prev => ({
          ...prev,
          imageUrl: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData(prev => ({
      ...prev,
      imageUrl: ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.date || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Title, Date, Location).",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Combine date and time
      const dateTime = formData.time 
        ? `${formData.date}T${formData.time}:00`
        : `${formData.date}T00:00:00`;

      const eventData = {
        title: formData.title,
        description: formData.description,
        date: dateTime,
        location: formData.location,
        type: formData.type,
        maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees) : null,
        registrationDeadline: formData.registrationDeadline || null,
        isPublic: formData.isPublic,
        status: 'upcoming',
        imageUrl: formData.imageUrl || null,
        fee: formData.fee ? parseFloat(formData.fee) : null,
        paymentUrl: formData.paymentUrl || null
      };

      const response = await eventsAPI.create(eventData);
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Event created successfully!"
        });
        
        // Reset form
        setFormData({
          title: '',
          description: '',
          date: '',
          time: '',
          location: '',
          type: 'conference',
          maxAttendees: '',
          registrationDeadline: '',
          isPublic: true,
          imageUrl: '',
          fee: '0.00',
          paymentUrl: ''
        });
        setImagePreview(null);
        
        onEventCreated(response.event);
        onClose();
      } else {
        throw new Error(response.message || 'Failed to create event');
      }
    } catch (error) {
      console.error('Error creating event:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create event. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setFormData({
        title: '',
        description: '',
        date: '',
        time: '',
        location: '',
        type: 'conference',
        maxAttendees: '',
        registrationDeadline: '',
        isPublic: true,
        imageUrl: '',
        fee: '0.00',
        paymentUrl: ''
      });
      setImagePreview(null);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Create New Event
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Event Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="event-image">Event Image</Label>
            <div className="space-y-4">
              {imagePreview ? (
                <div className="relative image-preview">
                  <img 
                    src={imagePreview} 
                    alt="Event preview" 
                    className="w-full h-48 object-cover rounded-lg border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={removeImage}
                    className="absolute top-2 right-2"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center image-upload-area">
                  <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">
                    Click to upload event image
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              )}
              <Input
                id="event-image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('event-image').click()}
                className="w-full"
              >
                <Upload className="h-4 w-4 mr-2" />
                {imagePreview ? 'Change Image' : 'Upload Image'}
              </Button>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Event Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Enter event title"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter event description"
              rows={3}
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => handleInputChange('time', e.target.value)}
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                placeholder="Enter event location"
                className="pl-10"
                required
              />
            </div>
          </div>

          {/* Event Type and Max Attendees */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Event Type</Label>
              <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select event type" />
                </SelectTrigger>
                <SelectContent>
                  {eventTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxAttendees">Max Attendees</Label>
              <div className="relative">
                <Users className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="maxAttendees"
                  type="number"
                  value={formData.maxAttendees}
                  onChange={(e) => handleInputChange('maxAttendees', e.target.value)}
                  placeholder="No limit"
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Registration Deadline */}
          <div className="space-y-2">
            <Label htmlFor="registrationDeadline">Registration Deadline</Label>
            <div className="relative">
              <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="registrationDeadline"
                type="datetime-local"
                value={formData.registrationDeadline}
                onChange={(e) => handleInputChange('registrationDeadline', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Public/Private Toggle */}
          <div className="space-y-2">
            <Label htmlFor="isPublic">Event Visibility</Label>
            <Select value={formData.isPublic ? 'public' : 'private'} onValueChange={(value) => handleInputChange('isPublic', value === 'public')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public - Visible to all users</SelectItem>
                <SelectItem value="private">Private - Admin only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Fee */}
          <div className="space-y-2">
            <Label htmlFor="fee">Registration Fee ($)</Label>
            <Input
              id="fee"
              type="number"
              step="0.01"
              min="0"
              value={formData.fee}
              onChange={(e) => handleInputChange('fee', e.target.value)}
              placeholder="0.00"
            />
          </div>

          {parseFloat(formData.fee || 0) > 0 && (
            <div className="space-y-2">
              <Label htmlFor="paymentUrl">Payment Link</Label>
              <Input
                id="paymentUrl"
                type="url"
                value={formData.paymentUrl}
                onChange={(e) => handleInputChange('paymentUrl', e.target.value)}
                placeholder="https://pay.example.com/event-payment"
              />
              <p className="text-xs text-muted-foreground">
                Enter the payment link where users will be redirected to pay for this event
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="min-w-[100px]"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Event'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEventDialog; 