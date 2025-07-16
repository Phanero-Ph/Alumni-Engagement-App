import React, { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";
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

  const initialFormState = useCallback(() => ({
    firstName: profile?.firstName || "",
    surname: profile?.surname || "",
    middleName: profile?.middleName || "",
    uniqueIdNumber: profile?.uniqueIdNumber || "",
    phone: profile?.contactInfo?.phone || profile?.phone || "",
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
    address: profile?.contactInfo?.address || profile?.address || "",
    city: profile?.contactInfo?.city || profile?.city || "",
    state: profile?.contactInfo?.state || profile?.state || "",
    country: profile?.contactInfo?.country || profile?.country || "",
    chapter: profile?.chapter || "other",
    bio: profile?.bio || "",
    company: profile?.professionalInfo?.company || profile?.company || "",
    position: profile?.professionalInfo?.position || profile?.position || "",
    location: profile?.professionalInfo?.location || profile?.location || "",
    linkedin: profile?.contactInfo?.linkedin || profile?.linkedin || "",
    twitter: profile?.contactInfo?.twitter || profile?.twitter || "",
    skills: profile?.skills || [],
    profilePicture: profile?.profilePicture || "",
    profileVisibility: profile?.profileVisibility || "public",
  }), [profile]);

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
            const storedChapters = await fetchData(STORAGE_KEYS.CHAPTERS);
            if (storedChapters && storedChapters.length > 0) {
                setChapters(storedChapters);
            } else {
                setChapters(chapterList); 
            }
        }
    };
    fetchChapters();
  }, [propChapters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const alumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const updatedUserData = {
        ...profile,
        firstName: formData.firstName,
        surname: formData.surname,
        middleName: formData.middleName,
        uniqueIdNumber: formData.uniqueIdNumber,
        name: `${formData.firstName || ""} ${formData.middleName || ""} ${formData.surname || ""}`.replace(/\s+/g, ' ').trim(),
        email: formData.email,
        matricNumber: formData.matricNumber,
        alumniId: formData.alumniId,
        affiliation: formData.affiliation,
        gender: formData.gender,
        faculty: formData.faculty,
        department: formData.department,
        degree: formData.degree,
        graduationYear: formData.graduationYear,
        dateOfBirth: formData.dateOfBirth,
        chapter: formData.chapter,
        bio: formData.bio,
        profilePicture: formData.profilePicture,
        skills: Array.isArray(formData.skills) ? formData.skills : (formData.skills ? formData.skills.split(',').map(s => s.trim()) : []),
        profileVisibility: formData.profileVisibility,
        contactInfo: {
          ...(profile?.contactInfo || {}),
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          linkedin: formData.linkedin,
          twitter: formData.twitter,
        },
        professionalInfo: {
          ...(profile?.professionalInfo || {}),
          company: formData.company,
          position: formData.position,
          location: formData.location,
        },
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        country: formData.country,
        company: formData.company,
        position: formData.position,
        location: formData.location,
        linkedin: formData.linkedin,
        twitter: formData.twitter,
      };
      
      const updatedAlumni = alumni.map((alum) =>
        alum.id === profile.id ? updatedUserData : alum
      );

      const success = await saveData(STORAGE_KEYS.ALUMNI, updatedAlumni);
      if (success) {
        toast({
          title: "Success",
          description: "Profile updated successfully!",
          className: "bg-green-500 text-white"
        });
        if (onProfileUpdate) onProfileUpdate(updatedUserData);
        
        const currentUser = await fetchData(STORAGE_KEYS.CURRENT_USER);
        if (currentUser && currentUser.id === profile.id) {
          const { password, ...currentUserWithoutPassword } = updatedUserData;
          await saveData(STORAGE_KEYS.CURRENT_USER, currentUserWithoutPassword);
          window.dispatchEvent(new CustomEvent('userUpdate', { detail: currentUserWithoutPassword }));
        }
        setIsOpen(false); 
      } else {
        throw new Error("Failed to save data.");
      }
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

          <DialogFooter className="flex flex-col sm:flex-row justify-end gap-2 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)} disabled={isSubmitting} className="dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="min-w-[120px] bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileDialog;