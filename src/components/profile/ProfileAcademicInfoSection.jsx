import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Building, Hash, Award, Users } from "lucide-react";

const ProfileAcademicInfoSection = React.memo(({ profile, getChapterName, chapters }) => {
  return (
    <Card className="shadow-lg bg-white dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Academic Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center space-x-3">
            <Hash className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Matric Number</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{profile.matricNumber || 'Not specified'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Hash className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Alumni ID</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{profile.alumniId || 'Not specified'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Building className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Faculty</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{profile.faculty || 'Not specified'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Building className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Department</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{profile.department || 'Not specified'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Award className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Degree</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{profile.degree || 'Not specified'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <GraduationCap className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Graduation Year</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{profile.graduationYear || 'Not specified'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Users className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Chapter</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {profile.chapter ? getChapterName(profile.chapter, chapters) : 'Not specified'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Users className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Affiliation</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">{profile.affiliation || 'Not specified'}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
ProfileAcademicInfoSection.displayName = 'ProfileAcademicInfoSection';

export default ProfileAcademicInfoSection; 