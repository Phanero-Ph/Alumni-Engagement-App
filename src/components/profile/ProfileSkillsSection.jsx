import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ProfileSkillsSection = React.memo(({ skills }) => {
  if (!skills || skills.length === 0) return null;
  return (
    <Card className="shadow-lg bg-white dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Skills & Expertise</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-lightest dark:bg-primary-darker text-primary-dark dark:text-primary-lighter shadow"
            >
              {skill}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});
ProfileSkillsSection.displayName = 'ProfileSkillsSection';

export default ProfileSkillsSection;