import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";
import HeroSectionEditor from "@/components/admin/homepage-editor/HeroSectionEditor";
import FeaturesSectionEditor from "@/components/admin/homepage-editor/FeaturesSectionEditor";
import TestimonialsSectionEditor from "@/components/admin/homepage-editor/TestimonialsSectionEditor";
import StaffSectionEditor from "@/components/admin/homepage-editor/StaffSectionEditor";
import CtaSectionEditor from "@/components/admin/homepage-editor/CtaSectionEditor";
import { Card, CardContent } from "@/components/ui/card";
import SectionCardHeader from "@/components/admin/homepage-editor/SectionCardHeader";

const initialContentState = {
  hero: {
    title: "Connect with Your Alumni Community",
    subtitle: "Build meaningful connections, discover opportunities, and stay engaged with your alma mater and fellow graduates.",
    image: "",
    background: "",
    backgroundColor: "#FFFFFF",
    overlayColor: "from-blue-600/30 to-purple-600/30",
    isVisible: true,
  },
  features: {
    title: "Everything You Need to Stay Connected",
    subtitle: "Our platform provides all the tools and resources you need to maintain meaningful connections.",
    background: "",
    isVisible: true,
  },
  upcomingEvents: {
    title: "Upcoming Events",
    isVisible: true,
  },
  testimonials: {
    title: "What Our Alumni Say",
    subtitle: "Hear from members who have found value in our community.",
    background: "",
    isVisible: true,
  },
  staff: {
    title: "Meet Our Alumni Staff",
    subtitle: "Dedicated professionals working to support and enhance your alumni experience.",
    background: "",
    isVisible: true,
  },
  cta: {
    title: "Ready to Connect?",
    subtitle: "Join thousands of graduates benefiting from our network. Sign up or log in today!",
    background: "",
    backgroundColor: "#3B82F6",
    isVisible: true,
  }
};

const defaultStaffMembers = [
  {
    id: 1,
    name: "Dr. Sarah Mitchell",
    role: "Director of Alumni Relations",
    email: "sarah.mitchell@example.com",
    phone: "+1 (555) 123-4567",
    description: "Leading alumni engagement initiatives and strategic partnerships.",
    imageUrl: ""
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "Alumni Career Services Manager",
    email: "michael.chen@example.com",
    phone: "+1 (555) 234-5678",
    description: "Providing career guidance and professional development opportunities for alumni.",
    imageUrl: ""
  },
  {
    id: 3,
    name: "Lisa Thompson",
    role: "Events Coordinator",
    email: "lisa.thompson@example.com",
    phone: "+1 (555) 345-6789",
    description: "Organizing alumni events, reunions, and networking opportunities.",
    imageUrl: ""
  }
];

const HomepageEditor = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [content, setContent] = useState(initialContentState);
  const [staffMembers, setStaffMembers] = useState(defaultStaffMembers);

  useEffect(() => {
    const loadContent = async () => {
      setIsLoading(true);
      try {
        const savedContent = await fetchData(STORAGE_KEYS.HOMEPAGE_CONTENT);
        if (savedContent) {
          setContent(prevContent => ({
            hero: { ...prevContent.hero, ...savedContent.hero, isVisible: savedContent.hero?.isVisible !== undefined ? savedContent.hero.isVisible : true, backgroundColor: savedContent.hero?.backgroundColor || initialContentState.hero.backgroundColor },
            features: { ...prevContent.features, ...savedContent.features, isVisible: savedContent.features?.isVisible !== undefined ? savedContent.features.isVisible : true },
            upcomingEvents: { ...prevContent.upcomingEvents, ...savedContent.upcomingEvents, isVisible: savedContent.upcomingEvents?.isVisible !== undefined ? savedContent.upcomingEvents.isVisible : true },
            testimonials: { ...prevContent.testimonials, ...savedContent.testimonials, isVisible: savedContent.testimonials?.isVisible !== undefined ? savedContent.testimonials.isVisible : true },
            staff: { ...prevContent.staff, ...savedContent.staff, isVisible: savedContent.staff?.isVisible !== undefined ? savedContent.staff.isVisible : true },
            cta: { ...prevContent.cta, ...savedContent.cta, isVisible: savedContent.cta?.isVisible !== undefined ? savedContent.cta.isVisible : true, backgroundColor: savedContent.cta?.backgroundColor || initialContentState.cta.backgroundColor },
          }));
          setStaffMembers(savedContent.staffMembers || defaultStaffMembers);
        } else {
          setContent(initialContentState);
          setStaffMembers(defaultStaffMembers);
        }
      } catch (error) {
        console.error("Failed to load homepage content:", error);
        toast({
          title: "Error",
          description: "Failed to load homepage content. Using default content.",
          variant: "destructive",
        });
        setContent(initialContentState);
        setStaffMembers(defaultStaffMembers);
      } finally {
        setIsLoading(false);
      }
    };
    loadContent();
  }, [toast]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveData(STORAGE_KEYS.HOMEPAGE_CONTENT, { ...content, staffMembers });
      toast({
        title: "Success",
        description: "Homepage content has been updated successfully.",
      });
      const event = new CustomEvent('storageUpdate', { detail: { key: STORAGE_KEYS.HOMEPAGE_CONTENT } });
      window.dispatchEvent(event);
    } catch (error) {
      console.error("Failed to save homepage content:", error);
      toast({
        title: "Error",
        description: "Failed to save homepage content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = useCallback((section, field, value) => {
    setContent(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  }, []);

  const handleVisibilityChange = useCallback((section, isVisible) => {
    handleChange(section, 'isVisible', isVisible);
  }, [handleChange]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Homepage Content Editor</h2>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <HeroSectionEditor
        content={content.hero}
        handleChange={handleChange}
        handleVisibilityChange={handleVisibilityChange}
      />

      <FeaturesSectionEditor
        content={content.features}
        handleChange={handleChange}
        handleVisibilityChange={handleVisibilityChange}
      />

      <Card>
        <SectionCardHeader
          title="Upcoming Events Section"
          sectionKey="upcomingEvents"
          isVisible={content.upcomingEvents?.isVisible}
          onVisibilityChange={handleVisibilityChange}
        />
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Control the visibility of the Upcoming Events section on the homepage. Event content is managed separately on the Events page.
          </p>
        </CardContent>
      </Card>

      <TestimonialsSectionEditor
        content={content.testimonials}
        handleChange={handleChange}
        handleVisibilityChange={handleVisibilityChange}
      />

      <StaffSectionEditor
        content={content.staff}
        staffMembers={staffMembers}
        setStaffMembers={setStaffMembers}
        handleChange={handleChange}
        handleVisibilityChange={handleVisibilityChange}
      />

      <CtaSectionEditor
        content={content.cta}
        handleChange={handleChange}
        handleVisibilityChange={handleVisibilityChange}
      />
    </div>
  );
};

export default HomepageEditor;