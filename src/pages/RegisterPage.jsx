import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import RegisterFormFields from "@/components/auth/RegisterFormFields";
import useRegistrationLogic from "@/components/auth/RegistrationLogic";
import PageTransition from "@/components/animations/PageTransition";
import FormContainer from "@/components/auth/FormContainer";
import RegistrationCard from "@/components/auth/RegistrationCard";


const RegisterPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  
  const paymentStatus = searchParams.get("payment_status"); 
  const savedDataParam = searchParams.get("data");

  const initialFormData = {
    firstName: "",
    surname: "",
    middleName: "",
    email: "",
    password: "",
    confirmPassword: "",
    matricNumber: "",
    faculty: "",
    department: "",
    graduationYear: "",
    isGraduating: false,
    userType: "alumni",
    chapter: "other",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);

  const {
    handleSuccessfulRegistration,
    handleRegularRegistration,
    handleGraduatingStudentPayment,
  } = useRegistrationLogic({ setLoading, toast, navigate, clearanceStatus: paymentStatus });

  const memoizedHandleSuccessfulRegistration = useCallback(handleSuccessfulRegistration, [handleSuccessfulRegistration]);

  useEffect(() => {
    if (paymentStatus === "clearance_success" && savedDataParam) {
      try {
        const parsedData = JSON.parse(decodeURIComponent(savedDataParam));
        const completeFormData = { ...initialFormData, ...parsedData, isGraduating: true };
        setFormData(completeFormData);
        memoizedHandleSuccessfulRegistration(completeFormData, true);
      } catch (error) {
        console.error("Error parsing saved data from URL:", error);
        toast({
          title: "Registration Error",
          description: "There was an issue processing your registration data after payment. Please contact support if the issue persists.",
          variant: "destructive"
        });
        navigate("/register", { replace: true });
      }
    } else if (paymentStatus === "clearance_cancelled") {
      toast({
        title: "Payment Cancelled",
        description: "Your alumni fee payment was cancelled. Please try again to complete registration.",
        variant: "destructive"
      });
      if (savedDataParam) {
        try {
          const parsedData = JSON.parse(decodeURIComponent(savedDataParam));
          setFormData(prev => ({ ...initialFormData, ...prev, ...parsedData, isGraduating: true }));
        } catch (error) {
          console.error("Error parsing saved data after cancellation:", error);
        }
      }
      navigate("/register", { replace: true });
    }
  }, [paymentStatus, savedDataParam, toast, navigate, memoizedHandleSuccessfulRegistration]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match. Please try again.",
        variant: "destructive",
      });
      return false;
    }
    const requiredFields = ['firstName', 'surname', 'email', 'password', 'confirmPassword', 'matricNumber', 'faculty', 'department', 'graduationYear', 'chapter'];
    for (const field of requiredFields) {
        if (!formData[field]) {
            toast({
                title: "Missing Information",
                description: `Please fill out the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()} field.`,
                variant: "destructive",
            });
            return false;
        }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);

    if (formData.isGraduating) {
      await handleGraduatingStudentPayment(formData);
    } else {
      await handleRegularRegistration(formData);
    }
    
  };

  return (
    <PageTransition>
      <FormContainer>
        <RegistrationCard>
          <form onSubmit={handleSubmit} className="space-y-6">
            <RegisterFormFields
              formData={formData}
              handleChange={handleChange}
              handleSelectChange={handleSelectChange}
              loading={loading}
            />
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button type="submit" className="w-full sm:flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white" disabled={loading}>
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  formData.isGraduating ? "Proceed to Payment" : "Register"
                )}
              </Button>
            </div>
          </form>
          <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-300">
            Already have an account?{" "}
            <Button variant="link" onClick={() => navigate("/login")} className="p-0 h-auto font-medium text-primary hover:underline">
              Log in
            </Button>
          </p>
        </RegistrationCard>
      </FormContainer>
    </PageTransition>
  );
};

export default RegisterPage;