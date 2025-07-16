import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const UserEditContactInfoSection = ({ formData, handleChange, handleSelectChange, isSubmitting, countries, availableStates }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" value={formData.email || ""} onChange={handleChange} required disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" value={formData.phone || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input id="address" name="address" value={formData.address || ""} onChange={handleChange} disabled={isSubmitting} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" value={formData.city || ""} onChange={handleChange} disabled={isSubmitting} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Select name="country" value={formData.country || ""} onValueChange={(value) => handleSelectChange("country", value)} disabled={isSubmitting}>
            <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Select a country</SelectItem>
              {countries.map((c) => (<SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State/Region</Label>
          <Select name="state" value={formData.state || ""} onValueChange={(value) => handleSelectChange("state", value)} disabled={isSubmitting || !formData.country || availableStates.length === 0}>
            <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Select a state</SelectItem>
              {availableStates.map((s) => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
};

export default UserEditContactInfoSection;