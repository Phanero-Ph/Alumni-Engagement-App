import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { countries, getCountryStates, getCountryCode } from "@/lib/locationData";

const EditProfileContactInfoSection = ({ formData, handleChange, handleSelectChange, isSubmitting }) => {
  const [availableStates, setAvailableStates] = useState([]);

  useEffect(() => {
    if (formData.country) {
      const countryCode = getCountryCode(formData.country);
      if (countryCode) {
        const states = getCountryStates(countryCode);
        setAvailableStates(states);
      } else {
        setAvailableStates([]);
      }
    } else {
      setAvailableStates([]);
    }
  }, [formData.country]);

  const onCountryChange = (value) => {
    handleSelectChange("country", value);
    handleSelectChange("state", ""); 
  };

  return (
    <>
      <h3 className="text-xl font-semibold pt-4 border-t border-gray-200 dark:border-gray-700 mt-6 text-gray-800 dark:text-gray-100">Contact Information</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="email" className="font-medium text-gray-700 dark:text-gray-300">Email</Label>
          <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="font-medium text-gray-700 dark:text-gray-300">Phone</Label>
          <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address" className="font-medium text-gray-700 dark:text-gray-300">Address</Label>
        <Input id="address" name="address" value={formData.address} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <Label htmlFor="city" className="font-medium text-gray-700 dark:text-gray-300">City</Label>
          <Input id="city" name="city" value={formData.city} onChange={handleChange} disabled={isSubmitting} className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="country" className="font-medium text-gray-700 dark:text-gray-300">Country</Label>
          <Select name="country" value={formData.country} onValueChange={onCountryChange} disabled={isSubmitting}>
            <SelectTrigger className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700"><SelectValue placeholder="Select country" /></SelectTrigger>
            <SelectContent className="dark:bg-slate-800 dark:text-gray-200">
              <SelectItem value="">Select a country</SelectItem>
              {countries.map((country) => <SelectItem key={country.code} value={country.name}>{country.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="state" className="font-medium text-gray-700 dark:text-gray-300">State/Region</Label>
          <Select name="state" value={formData.state} onValueChange={(value) => handleSelectChange("state", value)} disabled={!formData.country || availableStates.length === 0 || isSubmitting}>
            <SelectTrigger className="dark:bg-slate-800 dark:text-gray-200 dark:border-slate-700"><SelectValue placeholder="Select state" /></SelectTrigger>
            <SelectContent className="dark:bg-slate-800 dark:text-gray-200">
              <SelectItem value="">Select a state</SelectItem>
              {availableStates.map((state) => <SelectItem key={state} value={state}>{state}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
};

export default EditProfileContactInfoSection;