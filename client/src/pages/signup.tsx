import { useState } from "react";
import { useLocation } from "wouter";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import AuthForm from "@/components/auth/AuthForm";

const Signup = () => {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    username: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: ''
  });

  const totalSteps = 2;
  const progress = (step / totalSteps) * 100;

  const handleSubmitStep1 = (data: any) => {
    setFormData(prev => ({ ...prev, ...data }));
    setStep(2);
  };

  const handleSubmitStep2 = (data: any) => {
    const completeData = { ...formData, ...data };
    
    // Submit to API
    fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(completeData),
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Registration failed');
        }
        return response.json();
      })
      .then(userData => {
        // Store user data in localStorage (token would be better in a real app)
        localStorage.setItem('user', JSON.stringify(userData));
        // Redirect to home page
        setLocation('/');
      })
      .catch(error => {
        console.error('Error:', error);
        // Handle error
      });
  };

  const handleBack = () => {
    setStep(1);
  };

  return (
    <>
      <Helmet>
        <title>Sign Up | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Create your account to access transparent healthcare pricing, book appointments with providers, and manage your health journey." 
        />
      </Helmet>
      <div className="min-h-screen bg-neutral-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Create Your Account</CardTitle>
                <CardDescription>
                  Join HealthShare to find care, compare prices, and book appointments
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="mb-6">
                  <Progress value={progress} className="h-2" />
                  <div className="flex justify-between mt-2 text-sm text-neutral-500">
                    <span className={step >= 1 ? "text-primary font-medium" : ""}>Account Details</span>
                    <span className={step >= 2 ? "text-primary font-medium" : ""}>Personal Information</span>
                  </div>
                </div>

                {step === 1 && (
                  <AuthForm
                    type="signup-step1"
                    onSubmit={handleSubmitStep1}
                    defaultValues={{
                      email: formData.email,
                      password: formData.password,
                      username: formData.username
                    }}
                  />
                )}

                {step === 2 && (
                  <AuthForm
                    type="signup-step2"
                    onSubmit={handleSubmitStep2}
                    onBack={handleBack}
                    defaultValues={{
                      firstName: formData.firstName,
                      lastName: formData.lastName,
                      phone: formData.phone,
                      address: formData.address,
                      city: formData.city,
                      state: formData.state,
                      zipCode: formData.zipCode
                    }}
                  />
                )}
              </CardContent>

              <CardFooter className="flex flex-col space-y-4">
                <div className="text-center text-sm text-neutral-600">
                  By signing up, you agree to our{" "}
                  <Link href="#" className="text-primary hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="#" className="text-primary hover:underline">
                    Privacy Policy
                  </Link>
                </div>
                
                <div className="text-center text-sm">
                  Already have an account?{" "}
                  <Link href="/login" className="text-primary font-medium hover:underline">
                    Log in
                  </Link>
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;
