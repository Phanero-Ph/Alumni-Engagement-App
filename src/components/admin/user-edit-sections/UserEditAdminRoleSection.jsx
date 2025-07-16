import React, { useEffect, useState } from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePermissions } from '@/lib/permissions';

const UserEditAdminRoleSection = ({ formData, handleSelectChange, isSubmitting }) => {
  const { getRoles } = usePermissions();
  const [availableRoles, setAvailableRoles] = useState([]);

  useEffect(() => {
    setAvailableRoles(getRoles());
  }, [getRoles]);

  return (
    <>
      {formData.role === 'admin' && (
        <div className="grid grid-cols-1 gap-4">
          <div>
            <Label htmlFor="adminRole" className="text-sm font-medium text-gray-700 dark:text-gray-200">Admin Role</Label>
            <Select
              name="adminRole"
              value={formData.adminRole}
              onValueChange={(value) => handleSelectChange("adminRole", value)}
              disabled={isSubmitting}
            >
              <SelectTrigger id="adminRole" className="w-full mt-1 bg-white dark:bg-slate-700">
                <SelectValue placeholder="Select Admin Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None (Basic Admin)</SelectItem>
                {availableRoles.map((roleName) => (
                  <SelectItem key={roleName} value={roleName}>
                    {roleName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">Assign a specific admin role if this user is an administrator.</p>
          </div>
        </div>
      )}
    </>
  );
};

export default UserEditAdminRoleSection;