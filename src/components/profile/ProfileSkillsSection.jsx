import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ProfileSkillsSection = React.memo(({ skills }) => {
  // Handle different formats of skills data
  let skillsArray = [];
  
  if (skills) {
    if (Array.isArray(skills)) {
      skillsArray = skills;
    } else if (typeof skills === 'string') {
      try {
        // Try to parse as JSON
        const parsed = JSON.parse(skills);
        skillsArray = Array.isArray(parsed) ? parsed : [];
      } catch {
        // If not JSON, split by comma
        skillsArray = skills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      }
    }
  }

  if (!skillsArray || skillsArray.length === 0) return null;
  
  return (
    <Card className="shadow-lg bg-white dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Skills & Expertise</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {skillsArray.map((skill, index) => (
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