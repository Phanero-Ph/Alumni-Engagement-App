import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ProfileExperienceSection = React.memo(({ experience }) => {
  if (!experience || experience.length === 0) return null;
  return (
    <Card className="shadow-lg bg-white dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Professional Experience</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {experience.map((exp, index) => (
            <div key={index} className="border-b border-gray-200 dark:border-gray-700 last:border-0 pb-4 last:pb-0">
              <h4 className="font-semibold text-lg text-gray-700 dark:text-gray-200">{exp.title}</h4>
              <p className="text-primary dark:text-primary-light">{exp.company}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{exp.period}</p>
              <p className="mt-2 text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{exp.description}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});
ProfileExperienceSection.displayName = 'ProfileExperienceSection';

export default ProfileExperienceSection;