import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ProfileAboutSection from "./ProfileAboutSection";
import ProfileMembershipSection from "./ProfileMembershipSection";
import ProfileSkillsSection from "./ProfileSkillsSection";
import ProfileExperienceSection from "./ProfileExperienceSection";

const ProfileContent = React.memo(({ profile, isAdminProfile, isCurrentUser, needsToPayMembership, isPaying, onPayMembershipFee, getChapterName, chapters }) => {
  return (
    <motion.div 
      className="md:col-span-2 space-y-6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
    >
      {isAdminProfile && (
        <Card className="shadow-lg bg-gradient-to-br from-purple-600 to-indigo-700 text-white">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold flex items-center">
              <Settings className="mr-3 h-7 w-7" />
              Admin Control Panel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-purple-200">Quick access to administrative functions.</p>
            <Link to="/admin">
              <Button className="w-full bg-white text-indigo-600 hover:bg-purple-100 font-semibold">
                Go to Admin Dashboard
              </Button>
            </Link>
            <p className="text-xs text-purple-300 mt-2">Role: {profile.role}</p>
            <p className="text-xs text-purple-300">Status: {profile.status}</p>
          </CardContent>
        </Card>
      )}
      
      <ProfileAboutSection bio={profile.bio} />

      {isCurrentUser && profile.userType !== 'admin' && (
        <ProfileMembershipSection 
          profile={profile}
          getChapterName={getChapterName}
          chapters={chapters}
          needsToPayMembership={needsToPayMembership}
          isPaying={isPaying}
          onPayMembershipFee={onPayMembershipFee}
        />
      )}

      <ProfileSkillsSection skills={profile.skills} />
      <ProfileExperienceSection experience={profile.experience} />
    </motion.div>
  );
});
ProfileContent.displayName = 'ProfileContent';

export default ProfileContent;