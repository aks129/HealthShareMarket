import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Helmet } from "react-helmet";
import PaymentOptions from "@/components/booking/PaymentOptions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, MessageSquare } from "lucide-react";

const BookingPayment = () => {
  const [location, setLocation] = useLocation();
  const [paymentComplete, setPaymentComplete] = useState(false);
  
  // Extract provider ID and service ID from URL parameters
  const params = new URLSearchParams(location.split("?")[1]);
  const providerId = params.get("providerId");
  const serviceId = params.get("serviceId");
  
  // Fetch provider data
  const { data: provider, isLoading: providerLoading } = useQuery({
    queryKey: ['/api/providers', providerId],
    queryFn: async () => {
      if (!providerId) return null;
      const res = await apiRequest('GET', `/api/providers/${providerId}`, undefined);
      return res.json();
    },
    enabled: !!providerId
  });
  
  // Fetch service data
  const { data: service, isLoading: serviceLoading } = useQuery({
    queryKey: ['/api/services', serviceId],
    queryFn: async () => {
      if (!serviceId) return null;
      const res = await apiRequest('GET', `/api/services/${serviceId}`, undefined);
      return res.json();
    },
    enabled: !!serviceId
  });
  
  const handlePaymentSubmit = (paymentMethod: string) => {
    // In a real app, this would process the payment and create the appointment
    console.log(`Processing payment using ${paymentMethod}`);
    setPaymentComplete(true);
  };
  
  const handleBackToSearch = () => {
    setLocation("/find-care");
  };
  
  const isLoading = providerLoading || serviceLoading;
  
  if (!providerId || !serviceId) {
    return (
      <div className="min-h-screen bg-neutral-50 py-12">
        <div className="container mx-auto px-4">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold mb-4">Missing Information</h2>
              <p className="text-neutral-600 mb-6">
                Provider or service information is missing. Please go back and select a provider and service.
              </p>
              <Button onClick={handleBackToSearch}>
                Return to Search
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Helmet>
        <title>Complete Your Booking | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Complete your healthcare appointment booking with transparent pricing and payment options."
        />
      </Helmet>
      
      <div className="min-h-screen bg-neutral-50 py-12">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <button
            onClick={handleBackToSearch}
            className="flex items-center text-neutral-600 hover:text-neutral-900 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>Back to search</span>
          </button>
          
          {paymentComplete ? (
            <div className="max-w-3xl mx-auto">
              <Card className="border-green-200 shadow-md">
                <CardHeader className="bg-green-50 border-b border-green-100">
                  <CardTitle className="text-center text-green-700 flex items-center justify-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Booking Confirmed!
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-medium mb-2">Thank you for your booking</h2>
                    <p className="text-neutral-600">
                      Your appointment has been successfully scheduled. A confirmation email has been sent to your registered email address.
                    </p>
                  </div>
                  
                  <div className="bg-neutral-50 rounded-lg p-4 mb-6">
                    {!isLoading && (
                      <>
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-medium">Provider:</span>
                          <span>{provider?.name}</span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-medium">Service:</span>
                          <span>{service?.name}</span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-medium">Date:</span>
                          <span>May 25, 2025</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-medium">Time:</span>
                          <span>2:30 PM</span>
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button className="flex justify-center items-center py-6">
                      <Calendar className="w-5 h-5 mr-2" />
                      <span>Add to Calendar</span>
                    </Button>
                    <Button variant="outline" className="flex justify-center items-center py-6">
                      <MessageSquare className="w-5 h-5 mr-2" />
                      <span>Contact Provider</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                {!isLoading && (
                  <PaymentOptions
                    serviceName={service?.name || ""}
                    providerName={provider?.name || ""}
                    originalPrice={service?.price || 200}
                    insuranceDiscount={45}
                    insuranceCoverage={75}
                    copay={20}
                    onSubmit={handlePaymentSubmit}
                  />
                )}
              </div>
              
              <div>
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle className="text-lg">Appointment Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {isLoading ? (
                      <div className="animate-pulse space-y-4">
                        <div className="h-4 bg-neutral-200 rounded w-3/4"></div>
                        <div className="h-4 bg-neutral-200 rounded w-1/2"></div>
                        <div className="h-4 bg-neutral-200 rounded w-5/6"></div>
                      </div>
                    ) : (
                      <>
                        <div className="mb-4">
                          <h3 className="font-semibold text-lg">{provider?.name}</h3>
                          <p className="text-neutral-600">{provider?.specialty}</p>
                          <div className="flex items-center mt-1 text-sm">
                            <svg 
                              className="w-4 h-4 text-yellow-500 fill-current" 
                              viewBox="0 0 24 24"
                            >
                              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.45 4.73L5.82 21 12 17.27z" />
                            </svg>
                            <span className="ml-1 font-medium">{provider?.averageRating?.toFixed(1) || "4.5"}</span>
                            <span className="mx-1">·</span>
                            <span className="text-neutral-600">{provider?.totalReviews || 0} reviews</span>
                          </div>
                        </div>
                        
                        <Separator className="my-4" />
                        
                        <div className="mb-4">
                          <div className="font-medium mb-1">Service</div>
                          <p>{service?.name || ""}</p>
                          <p className="text-sm text-neutral-600 mt-1">{service?.description || ""}</p>
                        </div>
                        
                        <div className="mb-4">
                          <div className="font-medium mb-1">Date & Time</div>
                          <p className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1 text-neutral-500" />
                            <span>May 25, 2025 at 2:30 PM</span>
                          </p>
                        </div>
                        
                        <Separator className="my-4" />
                        
                        <div>
                          <div className="font-medium mb-3">Price Breakdown</div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Provider Fee</span>
                              <span>${service?.price?.toFixed(2) || "200.00"}</span>
                            </div>
                            <div className="flex justify-between text-emerald-600">
                              <span>Network Discount</span>
                              <span>-$45.00</span>
                            </div>
                            <div className="flex justify-between text-emerald-600">
                              <span>Insurance Coverage</span>
                              <span>-$75.00</span>
                            </div>
                            <div className="pt-2 border-t border-neutral-200 font-medium flex justify-between text-neutral-900">
                              <span>Your Payment</span>
                              <span>${(service?.price || 200) - 45 - 75}</span>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default BookingPayment;