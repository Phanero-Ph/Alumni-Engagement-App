import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Building, MapPin, Linkedin, Twitter } from "lucide-react";

const ProfileProfessionalInfoSection = React.memo(({ profile }) => {
  return (
    <Card className="shadow-lg bg-white dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Professional Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center space-x-3">
            <Building className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Company</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {profile.professionalInfo?.company || profile.company || 'Not specified'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Briefcase className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Position</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {profile.professionalInfo?.position || profile.position || 'Not specified'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <MapPin className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Work Location</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {profile.professionalInfo?.location || profile.location || 'Not specified'}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <h4 className="font-semibold text-gray-800 dark:text-gray-100 mb-3">Social Media</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3">
              <Linkedin className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">LinkedIn</p>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {profile.contactInfo?.linkedin || profile.linkedin ? (
                    <a 
                      href={profile.contactInfo?.linkedin || profile.linkedin} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      View Profile
                    </a>
                  ) : (
                    'Not specified'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Twitter className="h-5 w-5 text-gray-500 dark:text-gray-400" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Twitter</p>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {profile.contactInfo?.twitter || profile.twitter ? (
                    <a 
                      href={profile.contactInfo?.twitter || profile.twitter} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      View Profile
                    </a>
                  ) : (
                    'Not specified'
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
ProfileProfessionalInfoSection.displayName = 'ProfileProfessionalInfoSection';

export default ProfileProfessionalInfoSection; 