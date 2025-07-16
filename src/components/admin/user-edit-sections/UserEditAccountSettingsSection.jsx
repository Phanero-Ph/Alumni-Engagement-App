import React from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const UserEditAccountSettingsSection = ({ formData, handleChange, handleSelectChange, isSubmitting }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="role">User Role</Label>
          <Select name="role" value={formData.role || "user"} onValueChange={(value) => handleSelectChange("role", value)} disabled={isSubmitting}>
            <SelectTrigger><SelectValue placeholder="Select role" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="profileVisibility">Profile Visibility</Label>
          <Select name="profileVisibility" value={formData.profileVisibility || "public"} onValueChange={(value) => handleSelectChange("profileVisibility", value)} disabled={isSubmitting}>
            <SelectTrigger><SelectValue placeholder="Select visibility" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="private">Private</SelectItem>
              <SelectItem value="network">Network Only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="newsletterSubscribed"
          name="newsletterSubscribed"
          checked={formData.newsletterSubscribed || false}
          onChange={handleChange}
          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
          disabled={isSubmitting}
        />
        <Label htmlFor="newsletterSubscribed" className="text-sm font-medium">
          Subscribed to Newsletter
        </Label>
      </div>
    </>
  );
};

export default UserEditAccountSettingsSection;