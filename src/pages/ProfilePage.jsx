import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchData, STORAGE_KEYS, getCurrentUserFromStorage, saveData } from "@/lib/storage";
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

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const alumniData = await fetchData(STORAGE_KEYS.ALUMNI);
      const foundProfile = alumniData?.find(a => a.id === id);
      const currentUserFromStorage = getCurrentUserFromStorage();
      
      if (!foundProfile) {
        toast({ title: "Profile Not Found", variant: "destructive" });
        navigate("/directory");
        return;
      }

      setProfile(foundProfile);
      const isOwnProfile = currentUserFromStorage?.id === foundProfile.id;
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
      const alumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const userIndex = alumni.findIndex(a => a.id === id);

      if (userIndex === -1) throw new Error("User not found for payment update.");

      const updatedUser = {
        ...alumni[userIndex],
        membershipFeePaid: true,
        membershipExpiryDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(),
        alumniStatus: "active",
        paymentDate: new Date().toISOString(),
      };
      alumni[userIndex] = updatedUser;
      await saveData(STORAGE_KEYS.ALUMNI, alumni);

      if (isCurrentUser) {
        const { password, ...userToStore } = updatedUser;
        await saveData(STORAGE_KEYS.CURRENT_USER, userToStore);
        window.dispatchEvent(new CustomEvent('userUpdate', { detail: userToStore }));
      }
      
      setProfile(updatedUser);
      toast({ title: "Payment Successful!", description: "Membership updated.", className: "bg-green-500 text-white" });

    } catch (error) {
      toast({ title: "Payment Update Failed", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [id, isCurrentUser, toast]);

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
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ProfileSidebar profile={profile} />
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
    </motion.div>
  );
};

export default ProfilePage;