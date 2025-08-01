import { saveData, fetchData, STORAGE_KEYS } from "@/lib/storage";
import { createCheckoutSession } from "@/lib/stripe"; 
import { authAPI } from "@/lib/api";
import { v4 as uuidv4 } from 'uuid';


const STRIPE_PRICE_ID_PLACEHOLDERS = ["your_stripe_price_id_here", "prod_SHdaE664Ns0b0V"];


const useRegistrationLogic = ({ setLoading, toast, navigate, clearanceStatus }) => {

  const handleSuccessfulRegistration = async (userData, isGraduatingStudentPaymentSuccess = false, isMembershipPaymentSuccess = false) => {
    setLoading(true);
    try {
      // Prepare registration data for API
      const registrationData = {
        email: userData.email,
        password: userData.password,
        first_name: userData.firstName,
        last_name: userData.surname,
        // Profile fields
        faculty: userData.faculty,
        department: userData.department,
        graduation_year: userData.graduationYear,
        matric_number: userData.matricNumber,
        bio: "",
        contact_info: JSON.stringify({ phone: "", address: "", city: "", state: "", country: "", linkedin: "", twitter: "" }),
        professional_info: JSON.stringify({ company: "", position: "", location: "" }),
        skills: JSON.stringify([]),
        profile_picture: "",
        middle_name: userData.middleName || "",
        unique_id_number: `ALUMNI-${userData.graduationYear}-${uuidv4().slice(0, 4).toUpperCase()}`,
        chapter: userData.chapter || "other",
        gender: "",
        date_of_birth: null,
        affiliation: "",
        alumni_id: "",
        degree: "",
        profile_visibility: "public",
        // Membership fields
        membership_payment_date: isMembershipPaymentSuccess ? new Date().toISOString() : null,
        membership_expiry_date: isMembershipPaymentSuccess ? new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString() : null,
        membership_status: isMembershipPaymentSuccess ? 'active' : 'inactive'
      };

      // Register user via API
      const response = await authAPI.register(registrationData);

      toast({
        title: "Registration Successful!",
        description: isMembershipPaymentSuccess
          ? "Your payment was successful and your account is now active." 
          : "Your registration is complete. You can now log in.",
      });
      navigate("/login");

    } catch (error) {
      console.error("Registration error:", error);
      toast({ title: "Registration Error", description: error.message || "An unexpected error occurred.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };


  const handleRegularRegistration = async (formData) => {
    await handleSuccessfulRegistration(formData, false, false);
  };
  
  const handleGraduatingStudentPayment = async (formData) => {
    setLoading(true);
    try {
      const platformSettings = await fetchData(STORAGE_KEYS.PLATFORM_SETTINGS) || {};
      const paymentSettings = platformSettings.paymentSettings || {};
      
      const {
        graduatingFeePaymentMethod,
        stripePublishableKey,
        stripeGraduatingFeePriceId,
        graduatingFeePaymentLinkUrl,
        paymentGatewayName
      } = paymentSettings;

      const tempUserId = `user_${Date.now()}_${uuidv4().slice(0,8)}`;

      let existingAlumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      const emailExists = existingAlumni.some(user => user.email === formData.email && user.status !== "pending_payment");
      if (emailExists) {
        toast({ title: "Error", description: "An account with this email already exists and is not pending payment. Please log in or use a different email.", variant: "destructive" });
        setLoading(false);
        return;
      }

      const userPendingPayment = existingAlumni.find(user => user.email === formData.email && user.status === "pending_payment");
      const userIdForPayment = userPendingPayment ? userPendingPayment.id : tempUserId;

      if (!userPendingPayment) {
          const tempUser = {
            id: userIdForPayment, 
            firstName: formData.firstName,
            surname: formData.surname,
            middleName: formData.middleName || "",
            name: `${formData.firstName} ${formData.middleName ? formData.middleName + " " : ""}${formData.surname}`,
            email: formData.email,
            password: formData.password, 
            role: "user",
            userType: "alumni",
            status: "pending_payment", 
            alumniStatus: "pending_payment",
            matricNumber: formData.matricNumber,
            faculty: formData.faculty,
            department: formData.department,
            graduationYear: formData.graduationYear,
            isGraduating: true,
            chapter: formData.chapter || "other",
            registrationDate: new Date().toISOString(),
          };
          existingAlumni.push(tempUser);
          await saveData(STORAGE_KEYS.ALUMNI, existingAlumni);
      }
      
      const clientReferenceData = {
        ...formData,
        id: userIdForPayment, 
      };
      
      const successUrl = `${window.location.origin}/register?payment_status=clearance_success&data=${encodeURIComponent(JSON.stringify(clientReferenceData))}&payment_type=graduating_fee&user_id=${encodeURIComponent(userIdForPayment)}`;
      const cancelUrl = `${window.location.origin}/register?payment_status=clearance_cancelled&data=${encodeURIComponent(JSON.stringify(clientReferenceData))}&payment_type=graduating_fee&user_id=${encodeURIComponent(userIdForPayment)}`;


      if (graduatingFeePaymentMethod === "payment_link") {
        if (!graduatingFeePaymentLinkUrl) {
          toast({ title: "Configuration Error", description: "Graduating Student Payment Link URL is not configured.", variant: "destructive" });
          setLoading(false);
          return;
        }
        let paymentLink = graduatingFeePaymentLinkUrl;
        if (!paymentLink.startsWith('http://') && !paymentLink.startsWith('https://')) {
          paymentLink = `https://${paymentLink}`;
        }
        const params = new URLSearchParams();
        params.append('client_reference_id', clientReferenceData.id);
        params.append('user_id', clientReferenceData.id);
        if (clientReferenceData.email) {
          params.append('prefilled_email', clientReferenceData.email);
          params.append('email', clientReferenceData.email);
        }
        params.append('payment_type', 'graduating_fee');
        params.append('success_url', successUrl);
        params.append('cancel_url', cancelUrl);

        paymentLink += (paymentLink.includes('?') ? '&' : '?') + params.toString();
        window.location.href = paymentLink;

      } else if (graduatingFeePaymentMethod === "stripe_checkout") {
        if (paymentGatewayName?.toLowerCase() !== 'stripe' || !stripePublishableKey || stripePublishableKey === "your_stripe_publishable_key_here") {
          toast({ title: "Configuration Error", description: "Stripe Publishable Key is not configured or Stripe is not selected.", variant: "destructive" });
          setLoading(false);
          return;
        }
        if (!stripeGraduatingFeePriceId || STRIPE_PRICE_ID_PLACEHOLDERS.includes(stripeGraduatingFeePriceId)) {
          toast({ title: "Configuration Error", description: "Stripe Price ID for graduating fee is not configured.", variant: "destructive" });
          setLoading(false);
          return;
        }
        await createCheckoutSession(stripeGraduatingFeePriceId, 1, clientReferenceData, successUrl, cancelUrl);
      } else {
        toast({ title: "Configuration Error", description: "No valid payment method selected for graduating student fees.", variant: "destructive" });
        setLoading(false);
        return;
      }

    } catch (error) {
      console.error("Payment initiation error:", error);
      toast({ title: "Payment Error", description: error.message || "There was an error initiating the payment.", variant: "destructive" });
      setLoading(false);
    }
  };

  const handleMembershipPayment = async (formData) => {
    setLoading(true);
    try {
      const platformSettings = await fetchData(STORAGE_KEYS.PLATFORM_SETTINGS) || {};
      const paymentSettings = platformSettings.paymentSettings || {};
      
      const {
        membershipPaymentMethod,
        stripePublishableKey,
        stripeMembershipPriceId,
        membershipPaymentLinkUrl,
        paymentGatewayName
      } = paymentSettings;

      // Prepare registration data for API
      const registrationData = {
        email: formData.email,
        password: formData.password,
        first_name: formData.firstName,
        last_name: formData.surname,
        // Profile fields
        faculty: formData.faculty,
        department: formData.department,
        graduation_year: formData.graduationYear,
        matric_number: formData.matricNumber,
        bio: "",
        contact_info: JSON.stringify({ phone: "", address: "", city: "", state: "", country: "", linkedin: "", twitter: "" }),
        professional_info: JSON.stringify({ company: "", position: "", location: "" }),
        skills: JSON.stringify([]),
        profile_picture: "",
        middle_name: formData.middleName || "",
        unique_id_number: `ALUMNI-${formData.graduationYear}-${uuidv4().slice(0, 4).toUpperCase()}`,
        chapter: formData.chapter || "other",
        gender: "",
        date_of_birth: null,
        affiliation: "",
        alumni_id: "",
        degree: "",
        profile_visibility: "public",
        // Membership fields - will be updated after payment
        membership_payment_date: null,
        membership_expiry_date: null,
        membership_status: 'inactive'
      };

      // Register user first
      const response = await authAPI.register(registrationData);
      const userId = response.user.id;
      
      const clientReferenceData = {
        ...formData,
        id: userId,
        registrationData: registrationData
      };
      
      const successUrl = `${window.location.origin}/register?payment_status=membership_success&data=${encodeURIComponent(JSON.stringify(clientReferenceData))}&payment_type=membership&user_id=${encodeURIComponent(userId)}`;
      const cancelUrl = `${window.location.origin}/register?payment_status=membership_cancelled&data=${encodeURIComponent(clientReferenceData)}&payment_type=membership&user_id=${encodeURIComponent(userId)}`;

      if (membershipPaymentMethod === "payment_link") {
        if (!membershipPaymentLinkUrl) {
          toast({ title: "Configuration Error", description: "Membership Payment Link URL is not configured.", variant: "destructive" });
          setLoading(false);
          return;
        }
        let paymentLink = membershipPaymentLinkUrl;
        if (!paymentLink.startsWith('http://') && !paymentLink.startsWith('https://')) {
          paymentLink = `https://${paymentLink}`;
        }
        const params = new URLSearchParams();
        params.append('client_reference_id', clientReferenceData.id);
        params.append('user_id', clientReferenceData.id);
        if (clientReferenceData.email) {
          params.append('prefilled_email', clientReferenceData.email);
          params.append('email', clientReferenceData.email);
        }
        params.append('payment_type', 'membership');
        params.append('success_url', successUrl);
        params.append('cancel_url', cancelUrl);

        paymentLink += (paymentLink.includes('?') ? '&' : '?') + params.toString();
        window.location.href = paymentLink;

      } else if (membershipPaymentMethod === "stripe_checkout") {
        if (paymentGatewayName?.toLowerCase() !== 'stripe' || !stripePublishableKey || stripePublishableKey === "your_stripe_publishable_key_here") {
          toast({ title: "Configuration Error", description: "Stripe Publishable Key is not configured or Stripe is not selected.", variant: "destructive" });
          setLoading(false);
          return;
        }
        if (!stripeMembershipPriceId || stripeMembershipPriceId === "price_your_membership") {
          toast({ title: "Configuration Error", description: "Stripe Price ID for membership fee is not configured.", variant: "destructive" });
          setLoading(false);
          return;
        }
        await createCheckoutSession(stripeMembershipPriceId, 1, clientReferenceData, successUrl, cancelUrl);
      } else {
        toast({ title: "Configuration Error", description: "No valid payment method selected for membership fees.", variant: "destructive" });
        setLoading(false);
        return;
      }

    } catch (error) {
      console.error("Membership payment initiation error:", error);
      toast({ title: "Payment Error", description: error.message || "There was an error initiating the membership payment.", variant: "destructive" });
      setLoading(false);
    }
  };


  return {
    handleSuccessfulRegistration,
    handleRegularRegistration,
    handleGraduatingStudentPayment,
    handleMembershipPayment
  };
};

export default useRegistrationLogic;