import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, FileImage as ImageIcon, Eye, EyeOff } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import ImageUploadDialog from './ImageUploadDialog';
import ImageControl from './ImageControl';

const StaffSectionEditor = ({ content, staffMembers, setStaffMembers, handleChange, handleVisibilityChange }) => {
  const [showStaffDialog, setShowStaffDialog] = useState(false);
  const [selectedStaffMember, setSelectedStaffMember] = useState(null);

  const handleStaffImageClick = (staffMember) => {
    setSelectedStaffMember(staffMember);
    setShowStaffDialog(true);
  };

  const handleStaffImageUpdate = (newImageUrl) => {
    if (selectedStaffMember) {
      setStaffMembers(prev => prev.map(staff =>
        staff.id === selectedStaffMember.id
          ? { ...staff, imageUrl: newImageUrl }
          : staff
      ));
    }
  };

  const handleStaffChange = (staffId, field, value) => {
    setStaffMembers(prev => prev.map(staff =>
      staff.id === staffId
        ? { ...staff, [field]: value }
        : staff
    ));
  };

  const addNewStaffMember = () => {
    const newId = staffMembers.length > 0 ? Math.max(...staffMembers.map(s => s.id)) + 1 : 1;
    setStaffMembers(prev => [...prev, {
      id: newId,
      name: "New Staff Member",
      role: "Role Title",
      email: "email@example.com",
      phone: "+1 (555) 000-0000",
      description: "Staff member description",
      imageUrl: ""
    }]);
  };

  const removeStaffMember = (staffId) => {
    setStaffMembers(prev => prev.filter(staff => staff.id !== staffId));
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Staff Section</CardTitle>
            <div className="flex items-center space-x-2">
              {content?.isVisible ? <Eye className="h-5 w-5 text-green-500" /> : <EyeOff className="h-5 w-5 text-red-500" />}
              <Switch
                checked={content?.isVisible === undefined ? true : content?.isVisible}
                onCheckedChange={(checked) => handleVisibilityChange('staff', checked)}
                id="visibility-staff"
              />
              <Label htmlFor="visibility-staff" className="text-sm font-medium">
                {content?.isVisible ? "Visible" : "Hidden"}
              </Label>
              <Button onClick={addNewStaffMember} variant="outline" size="sm" className="ml-4">
                <Plus className="h-4 w-4 mr-2" />
                Add Staff
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="staff-title">Section Title</Label>
            <Input
              id="staff-title"
              value={content?.title || ''}
              onChange={(e) => handleChange('staff', 'title', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="staff-subtitle">Section Subtitle</Label>
            <Textarea
              id="staff-subtitle"
              value={content?.subtitle || ''}
              onChange={(e) => handleChange('staff', 'subtitle', e.target.value)}
            />
          </div>
          <ImageControl
            sectionKey="staff"
            imageType="background"
            label="Section Background"
            currentImage={content?.background}
            onImageChange={(newImage) => handleChange('staff', 'background', newImage)}
          />

          <div className="space-y-4">
            <Label>Staff Members</Label>
            <div className="grid grid-cols-1 gap-6">
              {staffMembers.map((staff) => (
                <Card key={staff.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div
                        className="relative cursor-pointer group"
                        onClick={() => handleStaffImageClick(staff)}
                      >
                        <Avatar className="h-20 w-20">
                          {staff.imageUrl && staff.imageUrl.startsWith('data:image') ? (
                            <AvatarImage src={staff.imageUrl} alt={staff.name} />
                          ) : staff.imageUrl ? (
                            <AvatarImage src={undefined} alt={staff.name} />
                          ) : (
                            <AvatarFallback>
                              {staff.name?.split(' ').map(n => n[0]).join('') || 'SN'}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-full flex items-center justify-center transition-opacity">
                          <ImageIcon className="h-6 w-6 text-white" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-grow space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input placeholder="Name" value={staff.name} onChange={(e) => handleStaffChange(staff.id, 'name', e.target.value)} />
                        <Input placeholder="Role" value={staff.role} onChange={(e) => handleStaffChange(staff.id, 'role', e.target.value)} />
                        <Input placeholder="Email" value={staff.email} onChange={(e) => handleStaffChange(staff.id, 'email', e.target.value)} />
                        <Input placeholder="Phone" value={staff.phone} onChange={(e) => handleStaffChange(staff.id, 'phone', e.target.value)} />
                      </div>
                      <Textarea placeholder="Description" value={staff.description} onChange={(e) => handleStaffChange(staff.id, 'description', e.target.value)} />
                    </div>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive/90" onClick={() => removeStaffMember(staff.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <ImageUploadDialog
        isOpen={showStaffDialog}
        onOpenChange={setShowStaffDialog}
        onImageUpdate={handleStaffImageUpdate}
        dialogTitle="Change Staff Photo"
      />
    </>
  );
};

export default StaffSectionEditor;