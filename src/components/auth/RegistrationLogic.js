import { saveData, fetchData, STORAGE_KEYS } from "@/lib/storage";
import { createCheckoutSession } from "@/lib/stripe"; 
import { v4 as uuidv4 } from 'uuid';


const STRIPE_PRICE_ID_PLACEHOLDERS = ["your_stripe_price_id_here", "prod_SHdaE664Ns0b0V"];


const useRegistrationLogic = ({ setLoading, toast, navigate, clearanceStatus }) => {

  const handleSuccessfulRegistration = async (userData, isGraduatingStudentPaymentSuccess = false) => {
    setLoading(true);
    try {
      let existingAlumni = await fetchData(STORAGE_KEYS.ALUMNI) || [];
      
      const emailExists = existingAlumni.some(user => user.email === userData.email);
      if (emailExists && !isGraduatingStudentPaymentSuccess) {
        toast({ title: "Error", description: "An account with this email already exists.", variant: "destructive" });
        setLoading(false);
        return;
      }

      const alumniId = `ALUMNI-${userData.graduationYear}-${uuidv4().slice(0, 4).toUpperCase()}`;
      const commonUserDetails = {
        id: `user_${Date.now()}_${uuidv4().slice(0,8)}`,
        firstName: userData.firstName,
        surname: userData.surname,
        middleName: userData.middleName || "",
        name: `${userData.firstName} ${userData.middleName ? userData.middleName + " " : ""}${userData.surname}`,
        email: userData.email,
        password: userData.password, 
        role: "user",
        userType: userData.userType || "alumni",
        status: "pending_approval",
        alumniStatus: "pending",
        profilePicture: "", 
        dateOfBirth: "",
        gender: "",
        contactInfo: { phone: "", address: "", city: "", state: "", country: "", linkedin: "", twitter: "" },
        bio: "",
        matricNumber: userData.matricNumber,
        alumniId: alumniId,
        faculty: userData.faculty,
        department: userData.department,
        degree: "",
        graduationYear: userData.graduationYear,
        professionalInfo: { company: "", position: "", location: "" },
        skills: [],
        experience: [],
        profileVisibility: "network",
        chapter: userData.chapter || "other",
        isGraduating: userData.isGraduating || false,
        membershipFeePaid: false,
        membershipExpiryDate: null,
        paymentDate: null,
        lastLogin: null,
        newsletterSubscribed: true,
        registrationDate: new Date().toISOString(),
      };

      let newUser;
      if (userData.isGraduating) {
        newUser = {
          ...commonUserDetails,
          status: isGraduatingStudentPaymentSuccess ? "approved" : "pending_payment",
          alumniStatus: isGraduatingStudentPaymentSuccess ? "active" : "pending_payment",
          membershipFeePaid: isGraduatingStudentPaymentSuccess, 
          paymentDate: isGraduatingStudentPaymentSuccess ? new Date().toISOString() : null,
          
        };
      } else {
        newUser = { ...commonUserDetails };
      }

      if (isGraduatingStudentPaymentSuccess) {
         const alumniIndex = existingAlumni.findIndex(user => user.email === userData.email && user.status === "pending_payment");
         if (alumniIndex !== -1) {
            existingAlumni[alumniIndex] = { ...existingAlumni[alumniIndex], ...newUser, status: "approved", alumniStatus: "active" };
         } else {
            
            const cleanExistingAlumni = existingAlumni.filter(user => user.email !== userData.email);
            existingAlumni = [...cleanExistingAlumni, newUser];
         }
      } else {
        existingAlumni = [...existingAlumni, newUser];
      }
      
      await saveData(STORAGE_KEYS.ALUMNI, existingAlumni);

      toast({
        title: "Registration Successful!",
        description: userData.isGraduating && isGraduatingStudentPaymentSuccess 
          ? "Your payment was successful and your account is now active." 
          : "Your registration is complete. Account approval may be required.",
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
    await handleSuccessfulRegistration(formData, false);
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


  return {
    handleSuccessfulRegistration,
    handleRegularRegistration,
    handleGraduatingStudentPayment
  };
};

export default useRegistrationLogic;