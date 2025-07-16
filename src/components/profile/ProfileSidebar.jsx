import React from "react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Briefcase, GraduationCap, Mail, Linkedin, Twitter, Building, Calendar, Phone, User, Hash, Users, Award, Globe, UserCheck, Eye, Fingerprint } from "lucide-react";
import ProfileInfoItem from "./ProfileInfoItem";

const ProfileSidebar = React.memo(({ profile }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <motion.div 
      className="md:col-span-1"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="shadow-xl bg-white dark:bg-slate-800 overflow-hidden">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            <Avatar className="h-32 w-32 mb-4 border-4 border-primary-focus dark:border-primary-light shadow-lg">
              <AvatarImage src={profile.profilePicture || `https://source.unsplash.com/random/400x400?person=${profile.id}`} alt={profile.name} />
              <AvatarFallback className="text-4xl bg-primary-light dark:bg-primary-dark text-white">{profile.name ? profile.name.charAt(0).toUpperCase() : 'A'}</AvatarFallback>
            </Avatar>
            <h1 className="text-3xl font-bold mb-1 text-gray-800 dark:text-gray-100">{profile.name}</h1>
             {profile.middleName && (
              <p className="text-gray-500 dark:text-gray-400 mb-1 text-sm">
                (Middle: {profile.middleName})
              </p>
            )}
            {(profile.position || profile.professionalInfo?.position) && (profile.company || profile.professionalInfo?.company) && (
              <p className="text-primary dark:text-primary-light font-semibold mb-3">
                {profile.position || profile.professionalInfo?.position} at {profile.company || profile.professionalInfo?.company}
              </p>
            )}
            <div className="flex space-x-4 mb-6">
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="text-gray-500 hover:text-primary dark:hover:text-primary-light" aria-label={`Email ${profile.name}`}>
                  <Mail className="h-6 w-6" />
                </a>
              )}
              {(profile.contactInfo?.linkedin || profile.linkedin) && (
                <a href={profile.contactInfo?.linkedin || profile.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600 dark:hover:text-blue-400" aria-label={`${profile.name}'s LinkedIn`}>
                  <Linkedin className="h-6 w-6" />
                </a>
              )}
              {(profile.contactInfo?.twitter || profile.twitter) && (
                <a href={profile.contactInfo?.twitter || profile.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-sky-500 dark:hover:text-sky-400" aria-label={`${profile.name}'s Twitter`}>
                  <Twitter className="h-6 w-6" />
                </a>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="space-y-2 text-sm">
              <ProfileInfoItem icon={Fingerprint} label="Unique Platform ID" value={profile.uniqueIdNumber} />
              <ProfileInfoItem icon={Hash} label="User ID" value={profile.alumniId || profile.id} />
              {profile.userType !== 'admin' && <ProfileInfoItem icon={UserCheck} label="Affiliation" value={profile.affiliation} />}
              {profile.userType !== 'admin' && <ProfileInfoItem icon={Hash} label="Matric No" value={profile.matricNumber} />}
              <ProfileInfoItem icon={Users} label="Gender" value={profile.gender} />
              <ProfileInfoItem icon={Calendar} label="Date of Birth" value={formatDate(profile.dateOfBirth)} />
              <ProfileInfoItem icon={Phone} label="Phone Number" value={profile.contactInfo?.phone || profile.phone} />
              <ProfileInfoItem icon={Mail} label="Email Address" value={profile.email} />
              <ProfileInfoItem icon={MapPin} label="Address" value={profile.contactInfo?.address || profile.address} />
              <ProfileInfoItem icon={Building} label="City" value={profile.contactInfo?.city || profile.city} />
              <ProfileInfoItem icon={MapPin} label="State/Province" value={profile.contactInfo?.state || profile.state} />
              <ProfileInfoItem icon={Globe} label="Country" value={profile.contactInfo?.country || profile.country} />
              {profile.userType !== 'admin' && <ProfileInfoItem icon={Award} label="Degree Obtained" value={profile.degree} />}
              {profile.userType !== 'admin' && <ProfileInfoItem icon={GraduationCap} label="Graduation Year" value={profile.graduationYear} />}
              {profile.userType !== 'admin' && <ProfileInfoItem icon={Building} label="Faculty" value={profile.faculty} />}
              {profile.userType !== 'admin' && <ProfileInfoItem icon={Building} label="Department" value={profile.department} />}
              <ProfileInfoItem icon={Eye} label="Profile Visibility" value={profile.profileVisibility ? profile.profileVisibility.charAt(0).toUpperCase() + profile.profileVisibility.slice(1) : 'N/A'} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});
ProfileSidebar.displayName = 'ProfileSidebar';

export default ProfileSidebar;