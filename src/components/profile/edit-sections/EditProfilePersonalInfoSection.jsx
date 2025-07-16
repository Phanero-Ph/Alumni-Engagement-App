import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const EditProfilePersonalInfoSection = ({ formData, handleChange, handleSelectChange, isSubmitting, chapters }) => {
  return (
    <>
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Personal Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="firstName" className="font-medium text-gray-700 dark:text-gray-300">First Name</Label>
          <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="surname" className="font-medium text-gray-700 dark:text-gray-300">Last Name</Label>
          <Input id="surname" name="surname" value={formData.surname} onChange={handleChange} required disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="middleName" className="font-medium text-gray-700 dark:text-gray-300">Middle Name</Label>
          <Input id="middleName" name="middleName" value={formData.middleName} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="uniqueIdNumber" className="font-medium text-gray-700 dark:text-gray-300">Unique ID Number</Label>
          <Input id="uniqueIdNumber" name="uniqueIdNumber" value={formData.uniqueIdNumber} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" placeholder="e.g., Staff ID, National ID" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="space-y-2">
          <Label htmlFor="chapter" className="font-medium text-gray-700 dark:text-gray-300">Chapter</Label>
          <Select name="chapter" value={formData.chapter || "other"} onValueChange={(value) => handleSelectChange("chapter", value)} disabled={isSubmitting}>
            <SelectTrigger className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700"><SelectValue placeholder="Select chapter" /></SelectTrigger>
            <SelectContent className="dark:bg-slate-800 dark:text-gray-200">
              {chapters.map(chapter => <SelectItem key={chapter.id} value={chapter.id}>{chapter.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender" className="font-medium text-gray-700 dark:text-gray-300">Gender</Label>
          <Select name="gender" value={formData.gender} onValueChange={(value) => handleSelectChange("gender", value)} disabled={isSubmitting}>
            <SelectTrigger className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700"><SelectValue placeholder="Select gender" /></SelectTrigger>
            <SelectContent className="dark:bg-slate-800 dark:text-gray-200">
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
              <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="dateOfBirth" className="font-medium text-gray-700 dark:text-gray-300">Date of Birth</Label>
        <Input id="dateOfBirth" name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
      </div>
    </>
  );
};

export default EditProfilePersonalInfoSection;