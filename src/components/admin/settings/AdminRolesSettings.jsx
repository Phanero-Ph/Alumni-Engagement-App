import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, Edit3, Save, ShieldAlert, Users2 } from 'lucide-react';
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { PERMISSIONS as ALL_PERMISSIONS_OBJECT, ALL_PERMISSIONS_LIST, DEFAULT_ROLES_CONFIG } from '@/lib/permissions';

const AdminRolesSettings = ({ adminRolesConfig, onAdminRolesConfigChange }) => {
  const { toast } = useToast();
  const [roles, setRoles] = useState(() => adminRolesConfig || DEFAULT_ROLES_CONFIG);
  const [showRoleDialog, setShowRoleDialog] = useState(false);
  const [currentRole, setCurrentRole] = useState({ name: '', permissions: [], isSystemRole: false, originalName: '' });
  const [isEditingRole, setIsEditingRole] = useState(false);
  const [roleNameToDelete, setRoleNameToDelete] = useState(null);

  useEffect(() => {
    setRoles(adminRolesConfig || DEFAULT_ROLES_CONFIG);
  }, [adminRolesConfig]);

  const handleOpenAddRoleDialog = () => {
    setCurrentRole({ name: '', permissions: [], isSystemRole: false, originalName: '' });
    setIsEditingRole(false);
    setShowRoleDialog(true);
  };

  const handleOpenEditRoleDialog = (roleName) => {
    const roleToEdit = roles[roleName];
    if (roleToEdit) {
      setCurrentRole({ 
        name: roleName, 
        permissions: Array.isArray(roleToEdit.permissions) ? [...roleToEdit.permissions] : [], 
        isSystemRole: !!roleToEdit.isSystemRole,
        originalName: roleName 
      });
      setIsEditingRole(true);
      setShowRoleDialog(true);
    }
  };

  const handleSaveRole = () => {
    if (!currentRole.name.trim()) {
      toast({ title: "Error", description: "Role name cannot be empty.", variant: "destructive" });
      return;
    }

    const newRoles = { ...roles };
    
    if (isEditingRole) {
      if (currentRole.originalName && currentRole.originalName !== currentRole.name) {
        if (newRoles[currentRole.name] && !currentRole.isSystemRole) {
           toast({ title: "Error", description: `Role name "${currentRole.name}" already exists.`, variant: "destructive" });
           return;
        }
        if (!newRoles[currentRole.originalName]?.isSystemRole) {
            delete newRoles[currentRole.originalName];
        }
      }
    } else if (newRoles[currentRole.name]) {
        toast({ title: "Error", description: `Role "${currentRole.name}" already exists.`, variant: "destructive" });
        return;
    }
    
    newRoles[currentRole.name] = { 
        permissions: currentRole.permissions, 
        isSystemRole: currentRole.isSystemRole 
    };
    
    setRoles(newRoles);
    if (typeof onAdminRolesConfigChange === 'function') {
        onAdminRolesConfigChange(newRoles);
    }
    setShowRoleDialog(false);
    toast({ title: "Success", description: `Role "${currentRole.name}" ${isEditingRole ? 'updated' : 'added'}.` });
  };

  const handleDeleteRole = (roleName) => {
    if (roles[roleName]?.isSystemRole) {
      toast({ title: "Error", description: "System roles cannot be deleted.", variant: "destructive" });
      return;
    }
    setRoleNameToDelete(roleName);
  };

  const confirmDeleteRole = () => {
    if (roleNameToDelete && !roles[roleNameToDelete]?.isSystemRole) {
      const newRoles = { ...roles };
      delete newRoles[roleNameToDelete];
      setRoles(newRoles);
      if (typeof onAdminRolesConfigChange === 'function') {
        onAdminRolesConfigChange(newRoles);
      }
      toast({ title: "Success", description: `Role "${roleNameToDelete}" deleted.` });
    }
    setRoleNameToDelete(null);
  };

  const handlePermissionToggle = (permission) => {
    setCurrentRole(prev => {
      const newPermissions = prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission];
      return { ...prev, permissions: newPermissions };
    });
  };

  return (
    <div className="space-y-6 p-6 border rounded-lg bg-background dark:bg-slate-800/50 shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 flex items-center">
          <Users2 className="mr-3 h-6 w-6 text-teal-500" /> Admin Roles & Permissions
        </h3>
        <Button onClick={handleOpenAddRoleDialog} size="sm" variant="outline" className="bg-teal-500 hover:bg-teal-600 text-white dark:border-teal-600">
          <Plus className="mr-2 h-4 w-4" /> Add New Role
        </Button>
      </div>

      {Object.keys(roles).length === 0 && (
        <p className="text-muted-foreground text-center py-4">No admin roles configured. Add a new role to get started.</p>
      )}

      <div className="space-y-3">
        {Object.entries(roles).map(([roleName, roleDetails]) => (
          <div key={roleName} className="flex items-center justify-between p-4 border rounded-md dark:border-slate-700 bg-white dark:bg-slate-800/70 shadow-sm hover:shadow-md transition-shadow">
            <div>
              <p className="font-medium text-lg text-gray-800 dark:text-gray-100">{roleName} {roleDetails.isSystemRole && <span className="text-xs text-blue-500 dark:text-blue-400 ml-1 px-2 py-0.5 bg-blue-100 dark:bg-blue-900/50 rounded-full">(System Role)</span>}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Permissions: {roleDetails.permissions?.includes(ALL_PERMISSIONS_OBJECT.MANAGE_ALL) ? <span className="font-semibold text-purple-600 dark:text-purple-400">All Permissions (Super Admin)</span> : (roleDetails.permissions?.length > 0 ? roleDetails.permissions.join(', ') : 'No specific permissions assigned')}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" onClick={() => handleOpenEditRoleDialog(roleName)} title="Edit Role" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                <Edit3 className="h-5 w-5" />
              </Button>
              {!roleDetails.isSystemRole && (
                <Button variant="ghost" size="icon" onClick={() => handleDeleteRole(roleName)} className="text-destructive hover:text-destructive/90" title="Delete Role">
                  <Trash2 className="h-5 w-5" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showRoleDialog} onOpenChange={setShowRoleDialog}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col bg-white dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-800 dark:text-gray-100">{isEditingRole ? 'Edit' : 'Add New'} Admin Role</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              {isEditingRole ? `Modifying role: ${currentRole.originalName}` : "Define a new role and assign permissions."}
              {currentRole.isSystemRole && <span className="block text-sm text-blue-500 dark:text-blue-400 mt-1">This is a system role. Name and system status cannot be changed. Permissions can be updated.</span>}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4 flex-grow overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-1">
              <Label htmlFor="roleName" className="text-gray-700 dark:text-gray-300">Role Name</Label>
              <Input 
                id="roleName" 
                value={currentRole.name} 
                onChange={(e) => setCurrentRole(prev => ({ ...prev, name: e.target.value }))}
                disabled={currentRole.isSystemRole}
                className="bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600"
              />
            </div>
            <div>
              <Label className="mb-2 block text-gray-700 dark:text-gray-300">Permissions</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 max-h-72 overflow-y-auto p-3 border rounded-md dark:border-slate-700 bg-gray-50 dark:bg-slate-700/50 custom-scrollbar">
                {ALL_PERMISSIONS_LIST.map(permissionKey => (
                  <div key={permissionKey} className="flex items-center space-x-2.5 p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-slate-600/50 transition-colors">
                    <Checkbox
                      id={`perm-${permissionKey}`}
                      checked={currentRole.permissions?.includes(permissionKey) || currentRole.permissions?.includes(ALL_PERMISSIONS_OBJECT.MANAGE_ALL)}
                      onCheckedChange={() => handlePermissionToggle(permissionKey)}
                      disabled={(currentRole.permissions?.includes(ALL_PERMISSIONS_OBJECT.MANAGE_ALL) && permissionKey !== ALL_PERMISSIONS_OBJECT.MANAGE_ALL) || currentRole.isSystemRole && permissionKey === ALL_PERMISSIONS_OBJECT.MANAGE_ALL && currentRole.name === "Super Admin"}
                    />
                    <Label htmlFor={`perm-${permissionKey}`} className="text-sm font-normal cursor-pointer text-gray-700 dark:text-gray-300">
                      {permissionKey.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </Label>
                  </div>
                ))}
              </div>
               {currentRole.permissions?.includes(ALL_PERMISSIONS_OBJECT.MANAGE_ALL) && (
                <p className="text-xs text-blue-500 dark:text-blue-400 mt-2">This role has 'Manage All' permission, granting access to all features.</p>
              )}
            </div>
          </div>
          <DialogFooter className="border-t dark:border-slate-700 pt-4">
            <Button variant="outline" onClick={() => setShowRoleDialog(false)} className="dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700">Cancel</Button>
            <Button onClick={handleSaveRole} className="bg-primary hover:bg-primary/90 text-white"><Save className="mr-2 h-4 w-4" /> Save Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!roleNameToDelete} onOpenChange={() => setRoleNameToDelete(null)}>
        <DialogContent className="bg-white dark:bg-slate-800">
          <DialogHeader>
            <DialogTitle className="flex items-center text-xl font-semibold text-destructive dark:text-red-400"><ShieldAlert className="mr-2 h-6 w-6"/>Confirm Deletion</DialogTitle>
            <DialogDescription className="text-gray-600 dark:text-gray-400">
              Are you sure you want to delete the role "<strong>{roleNameToDelete}</strong>"? This action cannot be undone. Users currently assigned this role will need to be reassigned.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="border-t dark:border-slate-700 pt-4">
            <Button variant="outline" onClick={() => setRoleNameToDelete(null)} className="dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700">Cancel</Button>
            <Button variant="destructive" onClick={confirmDeleteRole}>Delete Role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminRolesSettings;