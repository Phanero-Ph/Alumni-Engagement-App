import React, { useState } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, UploadCloud } from "lucide-react";

const EditProfileOtherInfoSection = ({ formData, handleChange, handleSkillsChange, handleSelectChange, handleFileChange, isSubmitting }) => {
  const [imagePreview, setImagePreview] = useState(formData.profilePicture || null);

  const onFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        if (handleFileChange) {
          handleFileChange("profilePicture", reader.result); 
        }
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(formData.profilePicture || null);
      if (handleFileChange) {
          handleFileChange("profilePicture", formData.profilePicture || "");
      }
    }
  };

  return (
    <>
      <h3 className="text-xl font-semibold pt-4 border-t border-gray-200 dark:border-gray-700 mt-6 text-gray-800 dark:text-gray-100">Other Information</h3>
      
      <div className="space-y-2">
        <Label htmlFor="profilePicture" className="font-medium text-gray-700 dark:text-gray-300">Profile Picture</Label>
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20 border-2 border-primary/50 dark:border-primary-light/50">
            <AvatarImage src={imagePreview} alt="Profile Preview" />
            <AvatarFallback className="bg-gray-100 dark:bg-slate-700">
              <User className="h-10 w-10 text-gray-400" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-grow">
            <Input 
              id="profilePicture" 
              name="profilePicture" 
              type="file" 
              accept="image/*" 
              onChange={onFileSelect} 
              disabled={isSubmitting}
              className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700 file:text-primary dark:file:text-primary-light file:font-semibold" 
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Upload an image (JPG, PNG, GIF). Max 2MB recommended.</p>
          </div>
        </div>
      </div>


      <div className="space-y-2">
        <Label htmlFor="bio" className="font-medium text-gray-700 dark:text-gray-300">Bio</Label>
        <Textarea id="bio" name="bio" value={formData.bio} onChange={handleChange} className="min-h-[120px] dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" disabled={isSubmitting} />
      </div>
      
       <div className="space-y-2">
        <Label htmlFor="skills" className="font-medium text-gray-700 dark:text-gray-300">Skills (comma-separated)</Label>
        <Input id="skills" name="skills" value={Array.isArray(formData.skills) ? formData.skills.join(', ') : formData.skills} onChange={handleSkillsChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" placeholder="e.g. React, Node.js, Project Management"/>
      </div>

      <div className="space-y-2">
        <Label htmlFor="profileVisibility" className="font-medium text-gray-700 dark:text-gray-300">Profile Visibility</Label>
        <Select name="profileVisibility" value={formData.profileVisibility} onValueChange={(value) => handleSelectChange("profileVisibility", value)} disabled={isSubmitting}>
          <SelectTrigger className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700"><SelectValue placeholder="Select visibility" /></SelectTrigger>
          <SelectContent className="dark:bg-slate-800 dark:text-gray-200">
            <SelectItem value="public">Public (Visible to all)</SelectItem>
            <SelectItem value="members_only">Members Only (Visible to logged-in alumni)</SelectItem>
            <SelectItem value="private">Private (Visible only to you and admins)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </>
  );
};

export default EditProfileOtherInfoSection;