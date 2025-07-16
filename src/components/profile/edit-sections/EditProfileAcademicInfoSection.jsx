import React from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const EditProfileAcademicInfoSection = ({ formData, handleChange, isSubmitting }) => {
  return (
    <>
      <h3 className="text-xl font-semibold pt-4 border-t border-gray-200 dark:border-gray-700 mt-6 text-gray-800 dark:text-gray-100">Academic Information</h3>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="matricNumber" className="font-medium text-gray-700 dark:text-gray-300">Matric Number</Label>
          <Input id="matricNumber" name="matricNumber" value={formData.matricNumber} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="faculty" className="font-medium text-gray-700 dark:text-gray-300">Faculty</Label>
          <Input id="faculty" name="faculty" value={formData.faculty} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="department" className="font-medium text-gray-700 dark:text-gray-300">Department</Label>
          <Input id="department" name="department" value={formData.department} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="degree" className="font-medium text-gray-700 dark:text-gray-300">Degree</Label>
          <Input id="degree" name="degree" value={formData.degree} onChange={handleChange} placeholder="e.g., B.Sc. Computer Science" disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="graduationYear" className="font-medium text-gray-700 dark:text-gray-300">Graduation Year</Label>
        <Input id="graduationYear" name="graduationYear" type="number" value={formData.graduationYear} onChange={handleChange} placeholder="YYYY" disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
      </div>
    </>
  );
};

export default EditProfileAcademicInfoSection;