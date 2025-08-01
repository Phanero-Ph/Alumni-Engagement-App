import React, { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { fetchData, saveData, STORAGE_KEYS } from "@/lib/storage";
import { useToast } from "@/components/ui/use-toast";
import { countries, getCountryStates, getCountryCode } from "@/lib/locationData";
import { chapters as chapterList } from "@/lib/sampleData";
import { Loader2 } from "lucide-react";
import { ALL_ADMIN_ROLES, usePermissions, PERMISSIONS } from "@/lib/permissions";
import { usersAPI } from '@/lib/api';

import UserEditPersonalInfoSection from "@/components/admin/user-edit-sections/UserEditPersonalInfoSection";
import UserEditContactInfoSection from "@/components/admin/user-edit-sections/UserEditContactInfoSection";
import UserEditAcademicInfoSection from "@/components/admin/user-edit-sections/UserEditAcademicInfoSection";
import UserEditProfessionalInfoSection from "@/components/admin/user-edit-sections/UserEditProfessionalInfoSection";
import UserEditAccountSettingsSection from "@/components/admin/user-edit-sections/UserEditAccountSettingsSection";
import UserEditChapterSection from "@/components/admin/user-edit-sections/UserEditChapterSection";
import UserEditAdminRoleSection from "@/components/admin/user-edit-sections/UserEditAdminRoleSection";


const UserEditDialog = ({ isOpen, onClose, user, onUserUpdate }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chapters, setChapters] = useState(chapterList);
  const { currentUser: loggedInAdmin, hasPermission: adminHasPermission } = usePermissions();
  
  const initialFormState = useCallback(() => ({
    firstName: user?.firstName || "",
    surname: user?.surname || "",
    middleName: user?.middleName || "",
    phone: user?.contactInfo?.phone || user?.phone || "",
    email: user?.email || "",
    matricNumber: user?.matricNumber || "",
    alumniId: user?.alumniId || "",
    affiliation: user?.affiliation || "",
    gender: user?.gender || "",
    faculty: user?.faculty || "",
    department: user?.department || "",
    degree: user?.degree || "",
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.split("T")[0] : "",
    address: user?.contactInfo?.address || user?.address || "",
    city: user?.contactInfo?.city || user?.city || "",
    state: user?.contactInfo?.state || user?.state || "",
    country: user?.contactInfo?.country || user?.country || "",
    chapter: user?.chapter || "other",
    bio: user?.bio || "",
    company: user?.professionalInfo?.company || user?.company || "",
    position: user?.professionalInfo?.position || user?.position || "",
    location: user?.professionalInfo?.location || user?.location || "", 
    role: user?.role || user?.userType || "alumni", 
    adminRole: user?.adminRole || "",
    graduationYear: user?.graduationYear || "",
    profileVisibility: user?.profileVisibility || "public",
    newsletterSubscribed: user?.newsletterSubscribed !== undefined ? user.newsletterSubscribed : true,
    status: user?.status || "approved",
    alumniStatus: user?.alumniStatus || "active",
    isGraduating: user?.isGraduating || false,
    membershipFeePaid: user?.membershipFeePaid || false,
    membershipExpiryDate: user?.membershipExpiryDate ? user.membershipExpiryDate.split("T")[0] : "",
    password: "",
    confirmPassword: "",
  }), [user]);

  const [formData, setFormData] = useState(initialFormState);
  const [availableStates, setAvailableStates] = useState([]);

  useEffect(() => {
    if (user && isOpen) {
      setFormData(initialFormState());
    } else if (!isOpen) {
       setFormData(initialFormState()); 
    }
  }, [user, isOpen, initialFormState]);

  useEffect(() => {
    if (formData.country) {
      const countryCode = getCountryCode(formData.country);
      if (countryCode) {
        const states = getCountryStates(countryCode);
        setAvailableStates(states);
      } else {
        setAvailableStates([]);
      }
    } else {
      setAvailableStates([]);
    }
  }, [formData.country]);

  useEffect(() => {
    const fetchChaptersData = async () => {
        const storedChapters = await fetchData(STORAGE_KEYS.CHAPTERS);
        if (storedChapters && storedChapters.length > 0) {
            setChapters(storedChapters);
        } else {
            setChapters(chapterList);
        }
    };
    fetchChaptersData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (!user) {
        // Creating a new user
        if (!formData.password || !formData.confirmPassword) {
          toast({ title: "Error", description: "Password fields are required.", variant: "destructive" });
          setIsSubmitting(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          toast({ title: "Error", description: "Passwords do not match.", variant: "destructive" });
          setIsSubmitting(false);
          return;
        }
        // Call backend API to create user
        const userData = {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          surname: formData.surname,
          middleName: formData.middleName,
          role: formData.role || 'alumni',
          faculty: formData.faculty,
          department: formData.department,
          graduationYear: formData.graduationYear,
          matricNumber: formData.matricNumber,
          bio: formData.bio,
          contactInfo: {
            phone: formData.phone,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            country: formData.country,
          },
          professionalInfo: {
            company: formData.company,
            position: formData.position,
            location: formData.location,
          },
          skills: [],
          profilePicture: null,
          chapter: formData.chapter,
          gender: formData.gender,
          dateOfBirth: formData.dateOfBirth,
          affiliation: formData.affiliation,
          alumniId: formData.alumniId,
          degree: formData.degree,
          profileVisibility: formData.profileVisibility,
          adminRole: formData.adminRole,
        };
        
        console.log('[FRONTEND] Sending user data:', userData);
        await usersAPI.create(userData);
        toast({ title: "Success", description: "User created successfully!" });
        if (onUserUpdate) onUserUpdate();
        onClose();
        setIsSubmitting(false);
        return;
      }
      if (!user || !user.id) {
        toast({ title: "Error", description: "No user selected for editing.", variant: "destructive" });
        setIsSubmitting(false);
        return;
      }
      const alumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const updatedUserData = {
        ...user, 
        firstName: formData.firstName,
        surname: formData.surname,
        middleName: formData.middleName,
        name: `${formData.firstName || ""} ${formData.middleName || ""} ${formData.surname || ""}`.replace(/\s+/g, ' ').trim(),
        email: formData.email,
        matricNumber: formData.matricNumber,
        alumniId: formData.alumniId,
        affiliation: formData.affiliation,
        gender: formData.gender,
        faculty: formData.faculty,
        department: formData.department,
        degree: formData.degree,
        dateOfBirth: formData.dateOfBirth,
        bio: formData.bio,
        graduationYear: formData.graduationYear,
        profileVisibility: formData.profileVisibility,
        newsletterSubscribed: formData.newsletterSubscribed,
        userType: formData.role, 
        role: formData.role, 
        adminRole: formData.role === 'admin' ? formData.adminRole : '', 
        chapter: formData.chapter,
        contactInfo: {
          ...(user.contactInfo || {}),
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
        },
        professionalInfo: {
          ...(user.professionalInfo || {}),
          company: formData.company,
          position: formData.position,
          location: formData.location,
        },
        address: formData.address, 
        city: formData.city,
        state: formData.state,
        country: formData.country,
        company: formData.company,
        position: formData.position,
        location: formData.location, 
        status: formData.status,
        alumniStatus: formData.alumniStatus,
        isGraduating: formData.isGraduating,
        membershipFeePaid: formData.membershipFeePaid,
        membershipExpiryDate: formData.membershipExpiryDate,
      };
      
      const updatedAlumni = alumni.map((alum) =>
        alum.id === user.id ? updatedUserData : alum
      );

      const success = await saveData(STORAGE_KEYS.ALUMNI, updatedAlumni);
      if (success) {
        toast({
          title: "Success",
          description: "User profile updated successfully!",
          className: "bg-green-500 text-white"
        });
        if (onUserUpdate) onUserUpdate();
        onClose(); 
      } else {
        throw new Error("Failed to save data.");
      }
    } catch (error) {
      console.error("Error updating user profile:", error);
      toast({
        title: "Error",
        description: "Failed to update user profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (name === "country") {
      setFormData((prev) => ({ ...prev, state: "" }));
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "country") {
      setFormData((prev) => ({ ...prev, state: "" }));
    }
    if (name === "role" && value !== "admin") {
      setFormData((prev) => ({ ...prev, adminRole: "" }));
    }
  };

  if (!isOpen) return null;

  const canAssignAdminRoles = adminHasPermission(PERMISSIONS.ASSIGN_ADMIN_ROLES);

  return (
    <Dialog open={isOpen} onOpenChange={() => !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto p-6 bg-white dark:bg-slate-900 rounded-lg shadow-xl">
        <DialogHeader className="pb-4 border-b border-gray-200 dark:border-gray-700">
          <DialogTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Edit User: {user ? `${formData.firstName} ${formData.surname}` : "New User"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          
          <details open className="group">
            <summary className="text-lg font-semibold cursor-pointer list-none group-hover:text-primary dark:text-primary-light py-2">Personal Information</summary>
            <div className="mt-2 space-y-4 p-4 border rounded-md bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
              <UserEditPersonalInfoSection formData={formData} handleChange={handleChange} handleSelectChange={handleSelectChange} isSubmitting={isSubmitting} />
            </div>
          </details>

          <details className="group">
            <summary className="text-lg font-semibold cursor-pointer list-none group-hover:text-primary dark:text-primary-light py-2">Contact Information</summary>
            <div className="mt-2 space-y-4 p-4 border rounded-md bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
              <UserEditContactInfoSection formData={formData} handleChange={handleChange} handleSelectChange={handleSelectChange} isSubmitting={isSubmitting} countries={countries} availableStates={availableStates} />
            </div>
          </details>

          <details className="group">
            <summary className="text-lg font-semibold cursor-pointer list-none group-hover:text-primary dark:text-primary-light py-2">Academic Information</summary>
            <div className="mt-2 space-y-4 p-4 border rounded-md bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
             <UserEditAcademicInfoSection formData={formData} handleChange={handleChange} handleSelectChange={handleSelectChange} isSubmitting={isSubmitting} />
            </div>
          </details>
          
          <details className="group">
            <summary className="text-lg font-semibold cursor-pointer list-none group-hover:text-primary dark:text-primary-light py-2">Professional Information</summary>
            <div className="mt-2 space-y-4 p-4 border rounded-md bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
              <UserEditProfessionalInfoSection formData={formData} handleChange={handleChange} isSubmitting={isSubmitting} />
            </div>
          </details>
          
          <details className="group">
            <summary className="text-lg font-semibold cursor-pointer list-none group-hover:text-primary dark:text-primary-light py-2">Chapter & Membership</summary>
            <div className="mt-2 space-y-4 p-4 border rounded-md bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
              <UserEditChapterSection formData={formData} handleChange={handleChange} handleSelectChange={handleSelectChange} isSubmitting={isSubmitting} chapters={chapters}/>
            </div>
          </details>

          <details className="group">
            <summary className="text-lg font-semibold cursor-pointer list-none group-hover:text-primary dark:text-primary-light py-2">Account Settings</summary>
            <div className="mt-2 space-y-4 p-4 border rounded-md bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
             <UserEditAccountSettingsSection formData={formData} handleChange={handleChange} handleSelectChange={handleSelectChange} isSubmitting={isSubmitting} />
            </div>
          </details>

          {canAssignAdminRoles && (
            <details className="group">
              <summary className="text-lg font-semibold cursor-pointer list-none group-hover:text-primary dark:text-primary-light py-2">Admin Role</summary>
              <div className="mt-2 space-y-4 p-4 border rounded-md bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700">
                <UserEditAdminRoleSection formData={formData} handleSelectChange={handleSelectChange} isSubmitting={isSubmitting} allAdminRoles={ALL_ADMIN_ROLES} />
              </div>
            </details>
          )}
          
          {!user && (
            <div className="space-y-4">
              <div>
                <label className="block font-medium mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  className="input w-full border rounded px-3 py-2"
                  value={formData.password || ""}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="input w-full border rounded px-3 py-2"
                  value={formData.confirmPassword || ""}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="flex flex-col sm:flex-row justify-end gap-2 pt-6 border-t border-gray-200 dark:border-gray-700">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700">Cancel</Button>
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

export default UserEditDialog;