import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { chapters } from "@/lib/sampleData"; 

const faculties = ["Engineering", "Science", "Arts", "Business & Management", "Social Sciences", "Health Sciences", "Education", "Law", "Agriculture", "Environmental Design"];
const currentYear = new Date().getFullYear();
const graduationYears = Array.from({ length: 70 }, (_, i) => (currentYear + 5 - i).toString());

const RegisterFormFields = ({ formData, handleChange, handleSelectChange, loading }) => {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="firstName">First Name</Label>
          <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required disabled={loading} placeholder="John" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="surname">Last Name</Label>
          <Input id="surname" name="surname" value={formData.surname} onChange={handleChange} required disabled={loading} placeholder="Doe" />
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="middleName">Middle Name (Optional)</Label>
        <Input id="middleName" name="middleName" value={formData.middleName} onChange={handleChange} disabled={loading} placeholder="Michael" />
      </div>
      <div className="space-y-1">
        <Label htmlFor="email">Email Address</Label>
        <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required disabled={loading} placeholder="john.doe@example.com" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required disabled={loading} placeholder="••••••••" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} required disabled={loading} placeholder="••••••••" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label htmlFor="matricNumber">Matriculation Number</Label>
          <Input id="matricNumber" name="matricNumber" value={formData.matricNumber} onChange={handleChange} required disabled={loading} placeholder="U20XX/XXXXXX" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="graduationYear">Graduation Year</Label>
          <Select name="graduationYear" value={formData.graduationYear} onValueChange={(value) => handleSelectChange("graduationYear", value)} required disabled={loading}>
            <SelectTrigger><SelectValue placeholder="Select year" /></SelectTrigger>
            <SelectContent>
              {graduationYears.map(year => <SelectItem key={year} value={year}>{year}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1">
        <Label htmlFor="faculty">Faculty</Label>
        <Select name="faculty" value={formData.faculty} onValueChange={(value) => handleSelectChange("faculty", value)} required disabled={loading}>
          <SelectTrigger><SelectValue placeholder="Select Faculty" /></SelectTrigger>
          <SelectContent>
            {faculties.map(faculty => <SelectItem key={faculty} value={faculty}>{faculty}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="department">Department</Label>
        <Input id="department" name="department" value={formData.department} onChange={handleChange} required disabled={loading} placeholder="e.g. Computer Science" />
      </div>
       <div className="space-y-1">
        <Label htmlFor="chapter">Chapter</Label>
        <Select name="chapter" value={formData.chapter} onValueChange={(value) => handleSelectChange("chapter", value)} required disabled={loading}>
          <SelectTrigger><SelectValue placeholder="Select Chapter" /></SelectTrigger>
          <SelectContent>
            {chapters.map(chapter => <SelectItem key={chapter.id} value={chapter.id}>{chapter.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center space-x-2 pt-2">
        <input
          type="checkbox"
          id="isGraduating"
          name="isGraduating"
          checked={formData.isGraduating}
          onChange={handleChange}
          disabled={loading}
          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
        />
        <Label htmlFor="isGraduating" className="font-medium">
          I am a final year/graduating student (requires alumni fee payment)
        </Label>
      </div>
    </>
  );
};

export default RegisterFormFields;