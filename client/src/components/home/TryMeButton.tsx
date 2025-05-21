import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

const TryMeButton = () => {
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
    <Button 
      onClick={handleTryMe} 
      size="lg" 
      disabled={isLoading}
      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-md font-medium shadow-lg transition-all hover:shadow-xl"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading Sample Data...
        </>
      ) : (
        "Try Me - Explore with Sample Data"
      )}
    </Button>
  );
};

export default TryMeButton;