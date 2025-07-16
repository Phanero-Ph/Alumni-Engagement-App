import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ProfileAboutSection = React.memo(({ bio }) => {
  return (
    <Card className="shadow-lg bg-white dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">About</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
          {bio || "No bio available."}
        </p>
      </CardContent>
    </Card>
  );
});
ProfileAboutSection.displayName = 'ProfileAboutSection';

export default ProfileAboutSection;