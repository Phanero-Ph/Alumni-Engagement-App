import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const EditProfileProfessionalInfoSection = ({ formData, handleChange, isSubmitting }) => {
  return (
    <>
      <h3 className="text-xl font-semibold pt-4 border-t border-gray-200 dark:border-gray-700 mt-6 text-gray-800 dark:text-gray-100">Professional Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="company" className="font-medium text-gray-700 dark:text-gray-300">Company</Label>
          <Input id="company" name="company" value={formData.company} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="position" className="font-medium text-gray-700 dark:text-gray-300">Position</Label>
          <Input id="position" name="position" value={formData.position} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
      </div>
       <div className="space-y-2">
        <Label htmlFor="location" className="font-medium text-gray-700 dark:text-gray-300">Work Location</Label>
        <Input id="location" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. City, Country" disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="linkedin" className="font-medium text-gray-700 dark:text-gray-300">LinkedIn Profile URL</Label>
        <Input id="linkedin" name="linkedin" value={formData.linkedin} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
      </div>
       <div className="space-y-2">
        <Label htmlFor="twitter" className="font-medium text-gray-700 dark:text-gray-300">Twitter Profile URL</Label>
        <Input id="twitter" name="twitter" value={formData.twitter} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
      </div>
    </>
  );
};

export default EditProfileProfessionalInfoSection;