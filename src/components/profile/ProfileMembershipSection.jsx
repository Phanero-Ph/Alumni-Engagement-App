import React from "react";
import { CreditCard, ShieldCheck, ShieldAlert, Users2, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ProfileMembershipSection = React.memo(({ profile, getChapterName, chapters, needsToPayMembership, isPaying, onPayMembershipFee }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Card className="shadow-lg bg-white dark:bg-slate-800">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Membership & Chapter</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center">
            <Users2 className="h-5 w-5 mr-3 text-primary" />
            <span className="text-gray-700 dark:text-gray-300">Chapter: <strong className="font-medium">{getChapterName(profile.chapter, chapters)}</strong></span>
        </div>
        
        {profile.membershipFeePaid && profile.membershipExpiryDate && profile.alumniStatus === 'active' ? (
            <div className="flex items-center text-green-600 dark:text-green-400">
                <ShieldCheck className="h-5 w-5 mr-3" />
                <span>Membership Active until: <strong className="font-medium">{formatDate(profile.membershipExpiryDate)}</strong></span>
            </div>
        ) : (
              <div className="flex items-center text-orange-600 dark:text-orange-400">
                <ShieldAlert className="h-5 w-5 mr-3" />
                <span>Membership Status: <strong className="font-medium">{profile.alumniStatus === 'pending_approval' ? 'Pending Approval' : (profile.alumniStatus === 'pending' || profile.alumniStatus === 'pending_payment' ? 'Pending Payment/Clearance' : 'Inactive / Dues Outstanding')}</strong></span>
            </div>
        )}

        {needsToPayMembership && (
          <Button onClick={onPayMembershipFee} disabled={isPaying} className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white">
            {isPaying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPaying ? "Processing..." : "Pay Membership Fee"}
            {!isPaying && <CreditCard className="ml-2 h-5 w-5" />}
          </Button>
        )}
        {!profile.membershipFeePaid && profile.isGraduating && (profile.alumniStatus === 'pending' || profile.alumniStatus === 'pending_payment') && (
            <p className="text-sm text-yellow-600 dark:text-yellow-400">Your graduating student membership is pending admin clearance or payment.</p>
        )}
      </CardContent>
    </Card>
  );
});
ProfileMembershipSection.displayName = 'ProfileMembershipSection';

export default ProfileMembershipSection;