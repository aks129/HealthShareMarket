import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Helmet } from "react-helmet";
import { AlertCircle, Home } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Page Not Found | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="The page you were looking for doesn't exist. Navigate back to HealthShare Horizon." 
        />
      </Helmet>
      <div className="min-h-screen bg-neutral-50 py-8 flex items-center justify-center">
        <div className="container max-w-md mx-auto px-4">
          <Card className="text-center">
            <CardContent className="pt-10 pb-6">
              <div className="mb-6 flex justify-center">
                <AlertCircle className="text-primary h-16 w-16" />
              </div>
              
              <h1 className="text-3xl font-bold mb-2">Page Not Found</h1>
              
              <p className="text-neutral-600">
                The page you were looking for doesn't exist or has been moved.
              </p>
            </CardContent>
            
            <CardFooter className="flex flex-col space-y-4 pb-8">
              <Link href="/">
                <Button className="w-full">
                  <Home className="mr-2 h-4 w-4" />
                  Return to Homepage
                </Button>
              </Link>
              
              <div className="flex justify-center space-x-4">
                <Link href="/find-care" className="text-primary hover:underline">
                  Find Care
                </Link>
                <Link href="/resources" className="text-primary hover:underline">
                  Resources
                </Link>
                <Link href="/compare-prices" className="text-primary hover:underline">
                  Compare Prices
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
}
