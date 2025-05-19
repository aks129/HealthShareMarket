import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import BookingForm from "@/components/booking/BookingForm";
import { useToast } from "@/hooks/use-toast";

const Booking = () => {
  const { providerId, serviceId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  
  // Check if user is logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      toast({
        variant: "destructive",
        title: "Login required",
        description: "You need to be logged in to book an appointment.",
      });
      setLocation(`/login?redirect=/booking/${providerId}/${serviceId}`);
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [providerId, serviceId, setLocation, toast]);

  // Fetch provider details
  const { data: provider, isLoading: isLoadingProvider } = useQuery({
    queryKey: [`/api/providers/${providerId}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/providers/${providerId}`, undefined);
      return res.json();
    }
  });

  // Fetch service details
  const { data: service, isLoading: isLoadingService } = useQuery({
    queryKey: [`/api/services/${serviceId}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/services/${serviceId}`, undefined);
      return res.json();
    }
  });

  // Create appointment mutation
  const createAppointment = useMutation({
    mutationFn: async (appointmentData: any) => {
      const res = await apiRequest('POST', '/api/appointments', appointmentData);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Appointment booked",
        description: "Your appointment has been successfully booked!",
      });
      setLocation('/profile');
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Booking failed",
        description: "There was a problem booking your appointment. Please try again.",
      });
    }
  });

  const handleBookingSubmit = (data: any) => {
    if (!user || !provider || !service) return;
    
    const appointmentData = {
      userId: user.id,
      providerId: provider.id,
      serviceId: service.id,
      date: data.date,
      status: "scheduled",
      paymentStatus: data.paymentMethod === "insurance" ? "pending" : "paid",
      paymentAmount: service.price,
      // Additional fields from form data as needed
    };
    
    createAppointment.mutate(appointmentData);
  };

  if (isLoadingProvider || isLoadingService) {
    return (
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Card className="max-w-3xl mx-auto">
            <CardHeader>
              <Skeleton className="h-8 w-1/2 mb-2" />
              <Skeleton className="h-4 w-1/3" />
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/3">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-12 w-full mb-6" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-12 w-full mb-6" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-24 w-full" />
                </div>
                <div className="md:w-2/3">
                  <Skeleton className="h-6 w-1/2 mb-2" />
                  <Skeleton className="h-40 w-full mb-4" />
                  <Skeleton className="h-12 w-32 ml-auto" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!provider || !service) {
    return (
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-2">Service Not Found</h2>
          <p className="text-neutral-600 mb-6">The service you're trying to book doesn't exist or has been removed.</p>
          <Button onClick={() => setLocation('/find-care')}>
            Find Other Providers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Book Appointment | HealthShare Horizon</title>
        <meta 
          name="description" 
          content={`Book an appointment with ${provider.name} for ${service.name}. Select your preferred date and time.`} 
        />
      </Helmet>
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Button 
            variant="ghost" 
            className="mb-4"
            onClick={() => setLocation(`/provider/${providerId}`)}
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Provider
          </Button>
          
          <Card className="max-w-3xl mx-auto">
            <CardHeader>
              <CardTitle>Book an Appointment</CardTitle>
              <CardDescription>
                You're booking with {provider.name} for {service.name}
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Service Summary */}
                <div className="md:col-span-1 bg-neutral-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Service Details</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-neutral-500">Service</p>
                      <p className="font-medium">{service.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">Provider</p>
                      <p className="font-medium">{provider.name}</p>
                      <div className="flex items-center text-sm mt-1">
                        <i className="fas fa-map-marker-alt text-neutral-400 mr-1"></i>
                        <span className="text-neutral-600">{provider.location}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">Price</p>
                      <p className="text-2xl font-bold text-primary">${service.price}</p>
                      {service.avgMarketPrice > service.price && (
                        <div className="flex items-center text-sm mt-1">
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Save ${(service.avgMarketPrice - service.price).toFixed(0)}
                          </Badge>
                          <span className="text-neutral-500 ml-2 line-through">
                            ${service.avgMarketPrice}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-neutral-500">Duration</p>
                      <p className="font-medium">{service.duration} minutes</p>
                    </div>
                  </div>
                </div>
                
                {/* Booking Form */}
                <div className="md:col-span-2">
                  <BookingForm
                    service={service}
                    provider={provider}
                    onSubmit={handleBookingSubmit}
                    isSubmitting={createAppointment.isPending}
                  />
                </div>
              </div>
            </CardContent>
            
            <CardFooter className="flex-col items-start text-sm text-neutral-500 border-t border-neutral-200 pt-6">
              <div className="flex items-start mb-2">
                <i className="fas fa-info-circle mt-1 mr-2 text-primary"></i>
                <p>You can reschedule or cancel your appointment up to 24 hours before the scheduled time without any charges.</p>
              </div>
              <div className="flex items-start">
                <i className="fas fa-shield-alt mt-1 mr-2 text-primary"></i>
                <p>Your personal and payment information is securely encrypted and protected.</p>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </>
  );
};

export default Booking;
