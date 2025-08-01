import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Settings, Users, CheckCircle, Briefcase, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ProfileAboutSection from "./ProfileAboutSection";
import ProfileSkillsSection from "./ProfileSkillsSection";

const ProfileContent = React.memo(({ profile, isAdminProfile, isCurrentUser, needsToPayMembership, isPaying, onPayMembershipFee, getChapterName, chapters }) => {
  const getChapterDisplayName = () => {
    if (profile.chapter) {
      const chapter = chapters.find(c => c.id === profile.chapter);
      return chapter ? `${chapter.name} Chapter` : `${profile.chapter} Chapter`;
    }
    return 'Not specified';
  };

  const getMembershipStatus = () => {
    if (profile.role === 'admin') return 'Admin';
    if (profile.membershipStatus === 'active') return 'Active';
    if (profile.membershipStatus === 'expired') return 'Active'; // Always show "Active" even when expired
    return 'Inactive';
  };

  const getMembershipExpiry = () => {
    if (profile.membershipExpiryDate) {
      return new Date(profile.membershipExpiryDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    return null;
  };

  const hasMembershipInfo = () => {
    return profile.chapter || profile.membershipStatus || profile.membershipExpiryDate || profile.role === 'admin';
  };

  const shouldShowPaymentButton = () => {
    return profile.membershipStatus === 'inactive' || profile.membershipStatus === 'expired';
  };

  const getProfessionalExperience = () => {
    const experiences = [];
    
    // Current position
    if (profile.position || profile.professionalInfo?.position) {
      experiences.push({
        title: profile.position || profile.professionalInfo?.position,
        company: profile.company || profile.professionalInfo?.company,
        period: 'Present',
        description: 'Leading development of web applications.'
      });
    }
    
    // Add sample experience if no current position
    if (experiences.length === 0) {
      experiences.push({
        title: 'Software Engineer',
        company: 'Innovatech Ltd.',
        period: '2014 - 2018',
        description: 'Developed and maintained software solutions.'
      });
    }
    
    return experiences;
  };

  return (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
    >
      {/* Admin Control Panel Card - Only for admin profiles */}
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
      
      {/* About Card */}
      <ProfileAboutSection bio={profile.bio} />

      {/* Membership & Chapter Card - Only show if there's membership info */}
      {hasMembershipInfo() && (
        <Card className="shadow-lg bg-white dark:bg-slate-800">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
              Membership & Chapter
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile.chapter && (
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                <span className="text-gray-700 dark:text-gray-300">
                  Chapter: {getChapterDisplayName()}
                </span>
              </div>
            )}
            
            {/* Show membership status and expiry */}
            {(profile.membershipStatus || profile.role === 'admin') && (
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-green-700 dark:text-green-400">
                  {profile.membershipStatus === 'active' ? (
                    `Membership Active until: ${getMembershipExpiry()}`
                  ) : (
                    <span className="text-red-600 dark:text-red-400">
                      Membership Expired
                    </span>
                  )}
                </span>
              </div>
            )}
            
            {/* Show payment button if membership is inactive or expired */}
            {shouldShowPaymentButton() && (
              <div className="pt-2">
                <Button 
                  onClick={onPayMembershipFee}
                  disabled={isPaying}
                  className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3"
                >
                  {isPaying ? 'Processing Payment...' : (
                    profile.membershipStatus === 'expired' ? 'Renew Membership' : 'Pay Membership Fee'
                  )}
                </Button>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  {profile.membershipStatus === 'expired' ? 'Renew your annual membership' : 'Annual membership fee - valid for 1 year'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Skills & Expertise Card */}
      <ProfileSkillsSection skills={profile.skills} />

      {/* Professional Experience Card */}
      <Card className="shadow-lg bg-white dark:bg-slate-800">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">
            Professional Experience
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {getProfessionalExperience().map((experience, index) => (
            <div key={index} className="border-l-4 border-primary pl-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                    {experience.title}
                  </h3>
                  <p className="text-primary dark:text-primary-light font-medium">
                    {experience.company}
                  </p>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {experience.period}
                </span>
              </div>
              <p className="text-gray-700 dark:text-gray-300 text-sm">
                {experience.description}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
});
ProfileContent.displayName = 'ProfileContent';

export default ProfileContent;