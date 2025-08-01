import React from "react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Briefcase, GraduationCap, Mail, Linkedin, Twitter, Building, Calendar, Phone, User, Hash, Users, Award, Globe, UserCheck, Eye, Fingerprint } from "lucide-react";
import ProfileInfoItem from "./ProfileInfoItem";

const ProfileSidebar = React.memo(({ profile }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatName = (name, middleName) => {
    if (!name) return "Not specified";
    const nameParts = name.split(' ');
    if (nameParts.length >= 2 && middleName) {
      return `${nameParts[0]} ${middleName} ${nameParts.slice(1).join(' ')}`;
    }
    return name;
  };

  const getDisplayName = () => {
    return formatName(profile.name, profile.middleName);
  };

  const getMiddleNameDisplay = () => {
    if (!profile.middleName) return null;
    return `(Middle: ${profile.middleName})`;
  };

  const getProfessionalTitle = () => {
    const position = profile.position || profile.professionalInfo?.position;
    const company = profile.company || profile.professionalInfo?.company;
    
    if (position && company) {
      return `${position} at ${company}`;
    } else if (position) {
      return position;
    } else if (company) {
      return company;
    }
    return null;
  };

  return (
    <motion.div 
      className="w-full"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="shadow-xl bg-white dark:bg-slate-800 overflow-hidden">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            {/* Profile Picture */}
            <Avatar className="h-32 w-32 mb-4 border-4 border-primary-focus dark:border-primary-light shadow-lg">
              <AvatarImage src={profile.profilePicture || `https://source.unsplash.com/random/400x400?person=${profile.id}`} alt={profile.name} />
              <AvatarFallback className="text-4xl bg-primary-light dark:bg-primary-dark text-white">
                {profile.name ? profile.name.charAt(0).toUpperCase() : 'A'}
              </AvatarFallback>
            </Avatar>
            
            {/* Name */}
            <h1 className="text-3xl font-bold mb-1 text-gray-800 dark:text-gray-100">{getDisplayName()}</h1>
            
            {/* Middle Name */}
            {getMiddleNameDisplay() && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{getMiddleNameDisplay()}</p>
            )}
            
            {/* Title/Position */}
            {getProfessionalTitle() && (
              <p className="text-primary dark:text-primary-light font-semibold mb-3">
                {getProfessionalTitle()}
              </p>
            )}
            
            {/* Social/Contact Icons */}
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

          {/* Detailed Personal Information */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="space-y-2 text-sm">
              <ProfileInfoItem icon={Fingerprint} label="User ID" value={profile.uniqueIdNumber || profile.alumniId || profile.id} />
              <ProfileInfoItem icon={Users} label="Affiliation" value={profile.affiliation || 'Regular Alumni'} />
              <ProfileInfoItem icon={Hash} label="Matric No" value={profile.matricNumber || 'Not specified'} />
              <ProfileInfoItem icon={User} label="Gender" value={profile.gender || 'Not specified'} />
              <ProfileInfoItem icon={Calendar} label="Date of Birth" value={formatDate(profile.dateOfBirth)} />
              <ProfileInfoItem icon={Phone} label="Phone Number" value={profile.contactInfo?.phone || profile.phone || 'Not specified'} />
              <ProfileInfoItem icon={Mail} label="Email Address" value={profile.email || 'Not specified'} />
              <ProfileInfoItem icon={MapPin} label="Address" value={profile.contactInfo?.address || profile.address || 'Not specified'} />
              <ProfileInfoItem icon={Building} label="City" value={profile.contactInfo?.city || profile.city || 'Not specified'} />
              <ProfileInfoItem icon={MapPin} label="State/Province" value={profile.contactInfo?.state || profile.state || 'Not specified'} />
              <ProfileInfoItem icon={Globe} label="Country" value={profile.contactInfo?.country || profile.country || 'Not specified'} />
              <ProfileInfoItem icon={GraduationCap} label="Degree Obtained" value={profile.degree || 'Not specified'} />
              <ProfileInfoItem icon={GraduationCap} label="Graduation Year" value={profile.graduationYear || 'Not specified'} />
              <ProfileInfoItem icon={Building} label="Faculty" value={profile.faculty || 'Not specified'} />
              <ProfileInfoItem icon={Building} label="Department" value={profile.department || 'Not specified'} />
              <ProfileInfoItem icon={Eye} label="Profile Visibility" value={profile.profileVisibility ? profile.profileVisibility.charAt(0).toUpperCase() + profile.profileVisibility.slice(1) : 'Not specified'} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
});
ProfileSidebar.displayName = 'ProfileSidebar';

export default ProfileSidebar;