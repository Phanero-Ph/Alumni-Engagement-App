import React from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

const UserEditChapterSection = ({ formData, handleChange, handleSelectChange, isSubmitting, chapters }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="chapter">Chapter</Label>
          <Select 
            name="chapter" 
            value={formData.chapter || "other"} 
            onValueChange={(value) => handleSelectChange("chapter", value)} 
            disabled={isSubmitting}
          >
            <SelectTrigger className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700">
              <SelectValue placeholder="Select chapter" />
            </SelectTrigger>
            <SelectContent className="dark:bg-slate-800 dark:text-gray-200">
              {(chapters || []).map(chapter => (
                <SelectItem key={chapter.id} value={chapter.id}>{chapter.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
            <Label htmlFor="membershipFeePaid" className="font-medium text-gray-700 dark:text-gray-300">Membership Fee Paid</Label>
            <Select 
                name="membershipFeePaid" 
                value={formData.membershipFeePaid ? "true" : "false"} 
                onValueChange={(value) => handleSelectChange("membershipFeePaid", value === "true")} 
                disabled={isSubmitting}
            >
                <SelectTrigger className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700">
                    <SelectValue placeholder="Select payment status" />
                </SelectTrigger>
                <SelectContent className="dark:bg-slate-800 dark:text-gray-200">
                    <SelectItem value="true">Yes</SelectItem>
                    <SelectItem value="false">No</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="membershipExpiryDate">Membership Expiry Date</Label>
        <Input 
            id="membershipExpiryDate" 
            name="membershipExpiryDate" 
            type="date" 
            value={formData.membershipExpiryDate || ""} 
            onChange={handleChange} 
            disabled={isSubmitting} 
            className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700"
        />
      </div>
    </>
  );
};

export default UserEditChapterSection;