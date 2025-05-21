import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Loader2, Database, Search, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const SampleDataSection = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [_, setLocation] = useLocation();

  const handleTryMe = async () => {
    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/sample-data/load");
      
      toast({
        title: "Sample data loaded!",
        description: "You can now explore the healthcare marketplace with our sample providers and services.",
      });
      
      // Redirect to find-care page after sample data is loaded
      setTimeout(() => {
        setLocation("/find-care");
      }, 1500);
    } catch (error) {
      console.error("Error loading sample data:", error);
      toast({
        title: "Error",
        description: "Failed to load sample data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="py-12 bg-gradient-to-r from-blue-50 to-indigo-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tight mb-2 bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
            Try HealthShare Horizon
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Experience our healthcare marketplace with sample data. Explore providers, compare prices, and see how HealthShare transforms your healthcare journey.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <Search className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Enhanced Search</CardTitle>
              <CardDescription>
                Find providers by specialty, location, insurance coverage, and more with our advanced search capabilities.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <Database className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Health Data Integration</CardTitle>
              <CardDescription>
                Connect your health data and securely share it with providers before your visit.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <CheckCircle className="h-8 w-8 text-blue-600 mb-2" />
              <CardTitle>Quality Ratings</CardTitle>
              <CardDescription>
                Compare providers based on quality ratings, HEDIS scores, and patient reviews.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
        
        <div className="text-center">
          <Button 
            onClick={handleTryMe} 
            size="lg" 
            disabled={isLoading}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-6 rounded-md font-medium shadow-lg transition-all hover:shadow-xl text-lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Loading Healthcare Data...
              </>
            ) : (
              "Try Me - Explore with Sample Data"
            )}
          </Button>
          
          <p className="mt-4 text-sm text-gray-500">
            Click to load sample providers, services, and insurance plans for demonstration.
          </p>
        </div>
      </div>
    </section>
  );
};

export default SampleDataSection;