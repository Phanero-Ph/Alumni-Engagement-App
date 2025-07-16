import React from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import EditProfileDialog from "@/components/profile/EditProfileDialog";

const ProfileHeader = React.memo(({ profile, onBack, isCurrentUser, onProfileUpdate, chapters }) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
      <Button
        variant="ghost"
        onClick={onBack}
        className="self-start sm:self-center text-primary hover:text-primary-dark dark:text-primary-light dark:hover:text-primary-lighter"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>
      {isCurrentUser && (
        <EditProfileDialog profile={profile} onProfileUpdate={onProfileUpdate} chapters={chapters} />
      )}
    </div>
  );
});
ProfileHeader.displayName = 'ProfileHeader';

export default ProfileHeader;