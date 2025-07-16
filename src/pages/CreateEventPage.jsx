import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, Upload, X, DollarSign, Link, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { STORAGE_KEYS, fetchData, saveData } from "@/lib/storage";

const CreateEventPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    date: "",
    time: "",
    location: "",
    type: "",
    imageUrl: "",
    fee: "0",
    isFreeEvent: true,
    paymentUrl: "",
    paymentMethod: "custom",
    stripePriceId: ""
  });

  const handleFeeChange = (e) => {
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
      setFormData(prev => ({ 
        ...prev, 
        fee: value,
        isFreeEvent: value === "" || parseFloat(value) === 0
      }));
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "Image size must be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Error",
        description: "Please upload a valid image file (JPEG, PNG, or GIF)",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
        setFormData(prev => ({ ...prev, imageUrl: reader.result }));
        setSelectedFile(file);
      }
    };
    reader.onerror = () => {
      toast({
        title: "Error",
        description: "Failed to read image file. Please try again.",
        variant: "destructive",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setFormData(prev => ({ ...prev, imageUrl: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.title || !formData.description || !formData.date || !formData.time || !formData.location || !formData.type) {
        throw new Error("Please fill in all required fields");
      }

      if (!formData.isFreeEvent) {
        if (formData.paymentMethod === "custom" && !formData.paymentUrl) {
          throw new Error("Please provide a payment URL for custom payments");
        }
        if (formData.paymentMethod === "stripe" && !formData.stripePriceId) {
          throw new Error("Please provide a Stripe Price ID");
        }
      }

      const combinedDateTime = new Date(`${formData.date}T${formData.time}`);
      if (isNaN(combinedDateTime.getTime())) {
        throw new Error("Invalid date or time");
      }

      const events = fetchData(STORAGE_KEYS.EVENTS) || [];
      const newEvent = {
        id: `event_${Date.now()}`,
        title: formData.title,
        subtitle: formData.subtitle,
        description: formData.description,
        date: combinedDateTime.toISOString(),
        location: formData.location,
        type: formData.type,
        imageUrl: formData.imageUrl || "",
        fee: formData.isFreeEvent ? 0 : parseFloat(formData.fee) || 0,
        paymentMethod: formData.paymentMethod,
        paymentUrl: formData.isFreeEvent ? "" : (formData.paymentMethod === "custom" ? formData.paymentUrl : ""),
        stripePriceId: formData.isFreeEvent ? "" : (formData.paymentMethod === "stripe" ? formData.stripePriceId : ""),
        attendees: [],
        organizer: "Admin",
        organizerId: "1"
      };

      const success = saveData(STORAGE_KEYS.EVENTS, [...events, newEvent]);
      
      if (!success) {
        throw new Error("Failed to save event");
      }

      toast({
        title: "Success",
        description: "Event created successfully!",
      });
      
      navigate("/events");
    } catch (error) {
      console.error("Error creating event:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create event. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="container max-w-2xl py-8">
      <h1 className="text-3xl font-bold mb-8">Create New Event</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Event Title *</label>
          <Input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter event title"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Subtitle</label>
          <Input
            name="subtitle"
            value={formData.subtitle}
            onChange={handleChange}
            placeholder="Event subtitle (optional)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description *</label>
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your event"
            required
            rows={4}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Date *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="pl-10"
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Time *</label>
            <div className="relative">
              <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                className="pl-10"
                required
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Location *</label>
          <Input
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Enter event location or online platform"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Event Type *</label>
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select event type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="in-person">In-Person</SelectItem>
              <SelectItem value="virtual">Virtual</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Event Fee</label>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
              <Input
                type="text"
                value={formData.fee}
                onChange={handleFeeChange}
                className="pl-10"
                placeholder="0.00"
                disabled={formData.isFreeEvent}
              />
            </div>
            <Button
              type="button"
              variant={formData.isFreeEvent ? "default" : "outline"}
              onClick={() => setFormData(prev => ({ 
                ...prev, 
                isFreeEvent: !prev.isFreeEvent,
                fee: prev.isFreeEvent ? prev.fee : "0"
              }))}
            >
              {formData.isFreeEvent ? "Add Fee" : "Make Free"}
            </Button>
          </div>
        </div>

        {!formData.isFreeEvent && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Method</label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value) => setFormData(prev => ({ ...prev, paymentMethod: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">
                    <div className="flex items-center">
                      <Link className="h-4 w-4 mr-2" />
                      Custom Payment URL
                    </div>
                  </SelectItem>
                  <SelectItem value="stripe">
                    <div className="flex items-center">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Stripe Checkout
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.paymentMethod === "custom" && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Payment URL *</label>
                <div className="relative">
                  <Link className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    type="url"
                    value={formData.paymentUrl}
                    onChange={(e) => setFormData(prev => ({ ...prev, paymentUrl: e.target.value }))}
                    className="pl-10"
                    placeholder="https://payment-link.com"
                    required={!formData.isFreeEvent && formData.paymentMethod === "custom"}
                  />
                </div>
              </div>
            )}

            {formData.paymentMethod === "stripe" && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center text-sm text-gray-600">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Using Stripe Checkout for secure payments
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium">Event Image</label>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                id="event-image"
              />
              <label
                htmlFor="event-image"
                className="flex items-center gap-2 px-4 py-2 border rounded-md cursor-pointer hover:bg-gray-50"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Image</span>
              </label>
            </div>
            {previewUrl && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleRemoveImage}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          {previewUrl && (
            <div className="mt-2 relative aspect-video rounded-lg overflow-hidden">
              <img
                src={previewUrl}
                alt="Event preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/events")}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Event"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateEventPage;