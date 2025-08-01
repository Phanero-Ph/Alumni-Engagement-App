import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchData, STORAGE_KEYS, getCurrentUserFromStorage, saveData } from "@/lib/storage";
import { usersAPI } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { createCheckoutSession } from "@/lib/stripe";
import { chapters as chapterList } from "@/lib/sampleData";

import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileSidebar from "@/components/profile/ProfileSidebar";
import ProfileContent from "@/components/profile/ProfileContent";

const ProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCurrentUser, setIsCurrentUser] = useState(false);
  const [chapters, setChapters] = useState(chapterList);
  const [isPaying, setIsPaying] = useState(false);
  const [isAdminProfile, setIsAdminProfile] = useState(false);

  const clearAuthAndRedirect = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('current_user');
    toast({ 
      title: "Session Expired", 
      description: "Please log in again to view profiles.", 
      variant: "destructive" 
    });
    navigate("/login");
  };

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = getCurrentUserFromStorage();
      
      // First try to get profile from API
      let foundProfile = null;
      try {
        const response = await usersAPI.getById(id);
        foundProfile = response.user;
        
        // If the found profile has a different ID than expected, but same email as current user
        if (currentUser && foundProfile && foundProfile.id !== id && foundProfile.email === currentUser.email) {
          foundProfile.id = currentUser.id; // Force the correct ID
        }
      } catch (apiError) {
        console.error('🔍 [ProfilePage] API Error:', apiError);
        
        // Check if it's an authentication error
        if (apiError.message && (apiError.message.includes('401') || apiError.message.includes('403'))) {
          console.log('🔍 [ProfilePage] Authentication error, redirecting to login...');
          clearAuthAndRedirect();
          return;
        }
        
        // For other API errors, try localStorage fallback
        console.log('🔍 [ProfilePage] Trying localStorage fallback...');
        const alumniData = await fetchData(STORAGE_KEYS.ALUMNI);
        foundProfile = alumniData?.find(a => a.id === id);
        
        if (!foundProfile) {
          console.log('🔍 [ProfilePage] No profile found in localStorage either');
        }
      }

      if (!foundProfile) {
        console.error('🔍 [ProfilePage] No profile found for ID:', id);
        toast({ 
          title: "Profile Not Found", 
          description: "The requested profile could not be found. Please check the URL or try again.", 
          variant: "destructive" 
        });
        navigate("/directory");
        return;
      }

      console.log('🔍 [ProfilePage] Found profile from API:', foundProfile);
      
      // Transform API data to match expected format
      const transformedProfile = {
        id: foundProfile.id,
        name: `${foundProfile.firstName || foundProfile.first_name || ''} ${foundProfile.lastName || foundProfile.last_name || ''}`.trim(),
        email: foundProfile.email,
        faculty: foundProfile.faculty || 'Not specified',
        department: foundProfile.department || 'Not specified',
        graduationYear: foundProfile.graduationYear || foundProfile.graduation_year || 'Not specified',
        matricNumber: foundProfile.matricNumber || foundProfile.matric_number || 'Not specified',
        bio: foundProfile.bio || 'No bio available',
        profilePicture: foundProfile.profilePicture || foundProfile.profile_picture || `https://source.unsplash.com/random/100x100?person=${foundProfile.id}`,
        contactInfo: foundProfile.contactInfo || foundProfile.contact_info || {},
        professionalInfo: foundProfile.professionalInfo || foundProfile.professional_info || {},
        skills: (() => {
          // Backend now sends skills as an array, so just use it directly
          if (!foundProfile.skills) return [];
          
          if (Array.isArray(foundProfile.skills)) {
            return foundProfile.skills;
          }
          
          // Fallback for any remaining string format
          if (typeof foundProfile.skills === 'string') {
            try {
              const parsed = JSON.parse(foundProfile.skills);
              if (typeof parsed === 'object' && !Array.isArray(parsed)) {
                return Object.values(parsed);
              }
              if (Array.isArray(parsed)) {
                return parsed;
              }
              return [];
            } catch {
              // Handle malformed JSON by manually parsing
              try {
                const skillsString = foundProfile.skills.replace(/^\{|\}$/g, '');
                const skillsArray = skillsString.split(',').map(skill => 
                  skill.trim().replace(/^"|"$/g, '') // Remove quotes
                ).filter(skill => skill.length > 0);
                return skillsArray;
              } catch (manualError) {
                return [];
              }
            }
          }
          
          return [];
        })(),
        role: foundProfile.role,
        status: foundProfile.status,
        createdAt: foundProfile.createdAt || foundProfile.created_at,
        // Extract contact info from JSON (now simplified since backend sends parsed objects)
        phone: foundProfile.contactInfo?.phone || foundProfile.contact_info?.phone || 'Not specified',
        address: foundProfile.contactInfo?.address || foundProfile.contact_info?.address || 'Not specified',
        city: foundProfile.contactInfo?.city || foundProfile.contact_info?.city || 'Not specified',
        state: foundProfile.contactInfo?.state || foundProfile.contact_info?.state || 'Not specified',
        country: foundProfile.contactInfo?.country || foundProfile.contact_info?.country || 'Not specified',
        linkedin: foundProfile.contactInfo?.linkedin || foundProfile.contact_info?.linkedin || null,
        twitter: foundProfile.contactInfo?.twitter || foundProfile.contact_info?.twitter || null,
        // Extract professional info from JSON (now simplified since backend sends parsed objects)
        position: foundProfile.professionalInfo?.position || foundProfile.professional_info?.position || 'Not specified',
        company: foundProfile.professionalInfo?.company || foundProfile.professional_info?.company || 'Not specified',
        // Direct fields from database
        uniqueIdNumber: foundProfile.uniqueIdNumber || foundProfile.unique_id_number || foundProfile.id,
        gender: foundProfile.gender || 'Not specified',
        dateOfBirth: foundProfile.dateOfBirth || foundProfile.date_of_birth,
        profileVisibility: foundProfile.profileVisibility || foundProfile.profile_visibility || 'public',
        // Add missing fields for EditProfileDialog
        middleName: foundProfile.middleName || foundProfile.middle_name || '',
        alumniId: foundProfile.alumniId || foundProfile.alumni_id || '',
        affiliation: foundProfile.affiliation || '',
        chapter: foundProfile.chapter || '',
        degree: foundProfile.degree || '',
        // Add legacy fields for compatibility
        userType: foundProfile.role === 'admin' ? 'admin' : 'alumni',
        alumniStatus: foundProfile.status,
        // Add membership data from database
        membershipPaymentDate: foundProfile.membershipPaymentDate || foundProfile.membership_payment_date,
        membershipExpiryDate: foundProfile.membershipExpiryDate || foundProfile.membership_expiry_date,
        membershipStatus: foundProfile.membershipStatus || foundProfile.membership_status || 'inactive',
      };
      
      console.log('🔍 [ProfilePage] Final transformed profile:', transformedProfile);
      
      setProfile(transformedProfile);
      
      const isOwnProfile = currentUser?.id === foundProfile.id;
      setIsCurrentUser(isOwnProfile);
      setIsAdminProfile(isOwnProfile && (foundProfile.role === 'admin' || foundProfile.userType === 'admin'));

      const storedChapters = await fetchData(STORAGE_KEYS.CHAPTERS);
      if (storedChapters?.length > 0) setChapters(storedChapters);

    } catch (error) {
      console.error("Error loading profile:", error);
      toast({ title: "Error loading profile", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  const handleSuccessfulMembershipPayment = useCallback(async () => {
    setLoading(true);
    try {
      // Update membership in database
      const paymentDate = new Date().toISOString();
      const expiryDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString();
      
      const response = await usersAPI.update(id, {
        membership_payment_date: paymentDate,
        membership_expiry_date: expiryDate,
        membership_status: 'active'
      });

      if (response.success) {
        // Reload profile to get updated data
        await loadProfile();
        toast({ title: "Payment Successful!", description: "Membership updated.", className: "bg-green-500 text-white" });
      } else {
        throw new Error("Failed to update membership in database");
      }

    } catch (error) {
      console.error("Membership payment update error:", error);
      toast({ title: "Payment Update Failed", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [id, loadProfile, toast]);

  useEffect(() => {
    loadProfile();

    const queryParams = new URLSearchParams(location.search);
    const paymentStatus = queryParams.get('payment_status');
    const userIdFromQuery = queryParams.get('user_id');
    const paymentType = queryParams.get('payment_type');

    if (paymentStatus && userIdFromQuery === id) {
      if (paymentStatus === 'membership_payment_success' && paymentType === 'membership') {
        handleSuccessfulMembershipPayment();
      } else if (paymentStatus.includes('cancel')) {
        toast({ title: "Payment Cancelled", variant: "destructive" });
      }
      navigate(location.pathname, { replace: true });
    }
  }, [id, location.search, loadProfile, handleSuccessfulMembershipPayment, navigate, toast]);

  const handleProfileUpdate = (updatedProfile) => {
    setProfile(updatedProfile);
    loadProfile();
  };

  const handlePayMembershipFee = async () => {
    if (!profile) return;
    setIsPaying(true);

    const platformSettings = await fetchData(STORAGE_KEYS.PLATFORM_SETTINGS) || {};
    const paymentSettings = platformSettings.paymentSettings || {};
    const { membershipPaymentMethod, stripePublishableKey, stripeMembershipPriceId, membershipPaymentLinkUrl, paymentGatewayName } = paymentSettings;

    const clientReferenceData = { id: profile.id, email: profile.email, name: profile.name, isMembershipPayment: true };

    try {
      if (membershipPaymentMethod === 'payment_link') {
        if (!membershipPaymentLinkUrl) throw new Error("Membership Payment Link URL is not configured.");
        let paymentLink = membershipPaymentLinkUrl.startsWith('http') ? membershipPaymentLinkUrl : `https://${membershipPaymentLinkUrl}`;
        const params = new URLSearchParams({
          client_reference_id: profile.id,
          user_id: profile.id,
          email: profile.email,
          prefilled_email: profile.email,
          payment_type: 'membership',
          success_url: `${window.location.origin}${location.pathname}?payment_status=membership_payment_success&user_id=${profile.id}&payment_type=membership`,
          cancel_url: `${window.location.origin}${location.pathname}?payment_status=membership_payment_cancelled&user_id=${profile.id}&payment_type=membership`
        });
        window.location.href = `${paymentLink}?${params.toString()}`;
      } else if (membershipPaymentMethod === 'stripe_checkout') {
        if (paymentGatewayName?.toLowerCase() !== 'stripe' || !stripePublishableKey || !stripeMembershipPriceId) {
          throw new Error("Stripe is not configured correctly.");
        }
        await createCheckoutSession(stripeMembershipPriceId, 1, clientReferenceData, 'membership_payment_success', 'membership_payment_cancelled');
      } else {
        throw new Error("No valid payment method configured.");
      }
    } catch (error) {
      toast({ title: "Payment Error", description: error.message, variant: "destructive" });
      setIsPaying(false);
    }
  };

  const getChapterName = (chapterId, currentChapters) => currentChapters.find(c => c.id === chapterId)?.name || "N/A";

  if (loading && !isPaying) {
    return (
      <div className="container mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-4"><div className="h-96 bg-gray-300 dark:bg-gray-700 rounded-lg"></div></div>
          <div className="md:col-span-2 space-y-6">
            <div className="h-32 bg-gray-300 dark:bg-gray-700 rounded-lg"></div>
            <div className="h-48 bg-gray-300 dark:bg-gray-700 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const needsToPayMembership = profile.userType === 'alumni' && profile.alumniStatus !== 'active' && !profile.isGraduating && profile.role !== 'admin';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="container mx-auto px-2 sm:px-4 py-8"
    >
      <ProfileHeader
        profile={profile}
        onBack={() => navigate(-1)}
        isCurrentUser={isCurrentUser}
        onProfileUpdate={handleProfileUpdate}
        chapters={chapters}
      />
      
      {/* Two-column layout matching the image */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Left Column - Profile Sidebar (1/3 width) */}
        <div className="lg:col-span-1">
          <ProfileSidebar profile={profile} />
        </div>
        
        {/* Right Column - Main Content (2/3 width) */}
        <div className="lg:col-span-2">
          <ProfileContent
            profile={profile}
            isAdminProfile={isAdminProfile}
            isCurrentUser={isCurrentUser}
            needsToPayMembership={needsToPayMembership}
            isPaying={isPaying}
            onPayMembershipFee={handlePayMembershipFee}
            getChapterName={getChapterName}
            chapters={chapters}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default ProfilePage;