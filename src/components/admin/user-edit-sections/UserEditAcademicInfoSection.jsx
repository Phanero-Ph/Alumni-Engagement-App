import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const UserEditAcademicInfoSection = ({ formData, handleChange, isSubmitting }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="matricNumber">Matric Number</Label>
          <Input id="matricNumber" name="matricNumber" value={formData.matricNumber || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="alumniId">Alumni ID</Label>
          <Input id="alumniId" name="alumniId" value={formData.alumniId || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="faculty">Faculty</Label>
          <Input id="faculty" name="faculty" value={formData.faculty || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">Department</Label>
          <Input id="department" name="department" value={formData.department || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="degree">Degree</Label>
          <Input id="degree" name="degree" value={formData.degree || ""} onChange={handleChange} disabled={isSubmitting} placeholder="e.g., B.Sc. Computer Science" />
        </div>
         <div className="space-y-2">
          <Label htmlFor="graduationYear">Graduation Year</Label>
          <Input id="graduationYear" name="graduationYear" type="number" value={formData.graduationYear || ""} onChange={handleChange} disabled={isSubmitting} placeholder="YYYY" />
        </div>
      </div>
    </>
  );
};

export default UserEditAcademicInfoSection;