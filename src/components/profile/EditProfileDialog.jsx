import React, { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { usersAPI } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { chapters as chapterList } from "@/lib/sampleData"; 
import { Loader2 } from "lucide-react";
import EditProfilePersonalInfoSection from "@/components/profile/edit-sections/EditProfilePersonalInfoSection";
import EditProfileContactInfoSection from "@/components/profile/edit-sections/EditProfileContactInfoSection";
import EditProfileAcademicInfoSection from "@/components/profile/edit-sections/EditProfileAcademicInfoSection";
import EditProfileProfessionalInfoSection from "@/components/profile/edit-sections/EditProfileProfessionalInfoSection";
import EditProfileOtherInfoSection from "@/components/profile/edit-sections/EditProfileOtherInfoSection";

const EditProfileDialog = ({ profile, onProfileUpdate, chapters: propChapters }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chapters, setChapters] = useState(propChapters || chapterList);

  const initialFormState = useCallback(() => {
    console.log('🔍 [EditProfileDialog] Initializing form with profile:', profile);
    return {
      firstName: profile?.name?.split(' ')[0] || "",
      surname: profile?.name?.split(' ').slice(1).join(' ') || "",
    middleName: profile?.middleName || "",
    uniqueIdNumber: profile?.uniqueIdNumber || "",
      phone: profile?.phone || "",
    email: profile?.email || "",
    matricNumber: profile?.matricNumber || "",
    alumniId: profile?.alumniId || "",
    affiliation: profile?.affiliation || "",
    gender: profile?.gender || "",
    faculty: profile?.faculty || "",
    department: profile?.department || "",
    degree: profile?.degree || "",
    graduationYear: profile?.graduationYear || "",
    dateOfBirth: profile?.dateOfBirth ? profile.dateOfBirth.split("T")[0] : "",
      address: profile?.address || "",
      city: profile?.city || "",
      state: profile?.state || "",
      country: profile?.country || "",
    chapter: profile?.chapter || "other",
    bio: profile?.bio || "",
      company: profile?.company || "",
      position: profile?.position || "",
      location: profile?.professionalInfo?.location || "",
      linkedin: profile?.linkedin || "",
      twitter: profile?.twitter || "",
      skills: Array.isArray(profile?.skills) ? profile.skills.join(', ') : (profile?.skills || ""),
    profilePicture: profile?.profilePicture || "",
    profileVisibility: profile?.profileVisibility || "public",
    };
  }, [profile]);

  const [formData, setFormData] = useState(initialFormState);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (profile && isOpen) {
      setFormData(initialFormState());
    }
  }, [profile, isOpen, initialFormState]);

  useEffect(() => {
    const fetchChapters = async () => {
        if (!propChapters) {
                setChapters(chapterList); 
        }
    };
    fetchChapters();
  }, [propChapters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Handle profile picture - if it's a base64 data URL, we need to handle it differently
      let profilePictureUrl = formData.profilePicture;
      
      // If it's a base64 data URL, we'll keep it as is for now
      // In a real app, you'd upload this to a file storage service
      if (profilePictureUrl && profilePictureUrl.startsWith('data:')) {
        // For now, we'll store the base64 data URL directly
        // In production, you'd upload this to S3, Cloudinary, etc.
        console.log('Profile picture is base64 data URL');
      } else if (!profilePictureUrl) {
        // If no profile picture provided, use a default or keep existing
        profilePictureUrl = profile?.profile_picture || `https://source.unsplash.com/random/100x100?person=${profile.id}`;
      }

      // Prepare update data for API
      const updateData = {
        first_name: formData.firstName,
        last_name: formData.surname,
        faculty: formData.faculty,
        department: formData.department,
        graduation_year: formData.graduationYear,
        matric_number: formData.matricNumber,
        bio: formData.bio,
        profile_picture: profilePictureUrl,
        // New fields
        middle_name: formData.middleName,
        unique_id_number: formData.uniqueIdNumber,
        chapter: formData.chapter,
        gender: formData.gender,
        date_of_birth: formData.dateOfBirth,
        affiliation: formData.affiliation,
        alumni_id: formData.alumniId,
        degree: formData.degree,
        profile_visibility: formData.profileVisibility,
        contact_info: {
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          linkedin: formData.linkedin,
          twitter: formData.twitter,
        },
        professional_info: {
          company: formData.company,
          position: formData.position,
          location: formData.location,
        },
        skills: Array.isArray(formData.skills) ? formData.skills : (formData.skills ? formData.skills.split(',').map(s => s.trim()) : []),
      };
      
      console.log('🔍 [EditProfileDialog] Sending update data:', updateData);
      
      // Update via API
      await usersAPI.update(profile.id, updateData);

        toast({
          title: "Success",
          description: "Profile updated successfully!",
          className: "bg-green-500 text-white"
        });
      
      if (onProfileUpdate) {
        // Create updated profile object for callback
        const updatedProfile = {
          ...profile,
          first_name: formData.firstName,
          last_name: formData.surname,
          faculty: formData.faculty,
          department: formData.department,
          graduation_year: formData.graduationYear,
          matric_number: formData.matricNumber,
          bio: formData.bio,
          profile_picture: profilePictureUrl,
          middle_name: formData.middleName,
          unique_id_number: formData.uniqueIdNumber,
          chapter: formData.chapter,
          gender: formData.gender,
          date_of_birth: formData.dateOfBirth,
          affiliation: formData.affiliation,
          alumni_id: formData.alumniId,
          degree: formData.degree,
          profile_visibility: formData.profileVisibility,
          contact_info: updateData.contact_info,
          professional_info: updateData.professional_info,
          skills: updateData.skills,
        };
        onProfileUpdate(updatedProfile);
      }
      
      setIsOpen(false); 
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleSkillsChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, skills: value }));
  };

  const handleFileChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="bg-primary hover:bg-primary/90 text-primary-foreground">Edit Profile</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto p-6 bg-white dark:bg-slate-900 rounded-lg shadow-xl">
        <DialogHeader className="pb-4 border-b border-gray-200 dark:border-gray-700">
          <DialogTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Edit Your Profile</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          
          <EditProfilePersonalInfoSection 
            formData={formData} 
            handleChange={handleChange} 
            handleSelectChange={handleSelectChange} 
            isSubmitting={isSubmitting} 
            chapters={chapters}
          />

          <EditProfileContactInfoSection
            formData={formData}
            handleChange={handleChange}
            handleSelectChange={handleSelectChange}
            isSubmitting={isSubmitting}
          />
          
          <EditProfileAcademicInfoSection
            formData={formData}
            handleChange={handleChange}
            isSubmitting={isSubmitting}
          />

          <EditProfileProfessionalInfoSection
            formData={formData}
            handleChange={handleChange}
            isSubmitting={isSubmitting}
          />

          <EditProfileOtherInfoSection
            formData={formData}
            handleChange={handleChange}
            handleSkillsChange={handleSkillsChange}
            handleSelectChange={handleSelectChange}
            handleFileChange={handleFileChange}
            isSubmitting={isSubmitting}
          />

          <DialogFooter className="pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? "Updating..." : "Update Profile"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileDialog;