import { useLocation } from "wouter";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import AuthForm from "@/components/auth/AuthForm";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const handleLogin = (data: { email: string; password: string }) => {
    // Submit to API
    fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Login failed');
        }
        return response.json();
      })
      .then(userData => {
        // Store user data in localStorage (token would be better in a real app)
        localStorage.setItem('user', JSON.stringify(userData));
        
        toast({
          title: "Login successful",
          description: "Welcome back to HealthShare!",
        });
        
        // Redirect to home page or the page they were trying to access
        setLocation('/');
      })
      .catch(error => {
        console.error('Error:', error);
        toast({
          variant: "destructive",
          title: "Login failed",
          description: "Please check your email and password and try again.",
        });
      });
  };

  return (
    <>
      <Helmet>
        <title>Log In | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Log in to your HealthShare account to manage appointments, view provider information, and access healthcare resources." 
        />
      </Helmet>
      <div className="min-h-screen bg-neutral-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Welcome Back</CardTitle>
                <CardDescription>
                  Log in to your HealthShare account
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <AuthForm
                  type="login"
                  onSubmit={handleLogin}
                  defaultValues={{
                    email: '',
                    password: ''
                  }}
                />
              </CardContent>

              <CardFooter className="flex flex-col space-y-4">
                <div className="text-center">
                  <Link href="#" className="text-primary text-sm hover:underline">
                    Forgot your password?
                  </Link>
                </div>
                
                <div className="text-center text-sm">
                  Don't have an account?{" "}
                  <Link href="/signup" className="text-primary font-medium hover:underline">
                    Sign up
                  </Link>
                </div>
              </CardFooter>
            </Card>
            
            {/* Trust Indicators */}
            <div className="mt-8 text-center">
              <div className="text-sm text-neutral-600 mb-2">Trusted by patients and providers</div>
              <div className="flex justify-center space-x-8">
                <div className="flex items-center">
                  <i className="fas fa-shield-alt text-primary mr-2"></i>
                  <span className="text-sm">Secure login</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-lock text-primary mr-2"></i>
                  <span className="text-sm">Privacy protected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
