import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const UserEditProfessionalInfoSection = ({ formData, handleChange, isSubmitting }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="company">Company</Label>
          <Input id="company" name="company" value={formData.company || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="position">Position</Label>
          <Input id="position" name="position" value={formData.position || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="location">Work Location (City, Country)</Label>
        <Input id="location" name="location" value={formData.location || ""} onChange={handleChange} disabled={isSubmitting} placeholder="e.g. London, UK" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" name="bio" value={formData.bio || ""} onChange={handleChange} className="min-h-[100px]" disabled={isSubmitting} />
      </div>
    </>
  );
};

export default UserEditProfessionalInfoSection;