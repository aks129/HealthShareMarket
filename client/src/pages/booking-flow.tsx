import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Helmet } from "react-helmet";
import { Steps, Step } from "@/components/ui/steps";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MedicalHistoryForm from "@/components/booking/MedicalHistoryForm";
import InsuranceInformationForm from "@/components/booking/InsuranceInformationForm";
import PaymentOptions from "@/components/booking/PaymentOptions";
import { CalendarIcon, User, FileText, CreditCard, CheckCircle } from "lucide-react";

// Step content components
const AppointmentDetails = ({ provider, service, onNext }: any) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState<string>("09:00");
  
  const formatTime = (hours: number, minutes: number) => {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };
  
  const generateTimeSlots = () => {
    const slots = [];
    
    for (let hour = 9; hour < 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        slots.push(formatTime(hour, minute));
      }
    }
    
    return slots;
  };
  
  const timeSlots = generateTimeSlots();
  
  const handleSubmit = () => {
    onNext({
      date: selectedDate,
      time: selectedTime
    });
  };
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="bg-blue-50 border-b">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-blue-600" />
            <span>Select Appointment Date & Time</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-neutral-700 mb-1">
                Preferred Date
              </label>
              <input
                type="date"
                id="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
              />
            </div>
            
            <div>
              <label htmlFor="time" className="block text-sm font-medium text-neutral-700 mb-1">
                Preferred Time
              </label>
              <select
                id="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
              >
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="mt-6 bg-neutral-50 p-4 rounded-lg border border-neutral-200">
            <h3 className="font-medium mb-2">Appointment Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-neutral-500">Provider:</span>
                  <span className="font-medium">{provider?.name}</span>
                </div>
                <div className="flex justify-between mb-1">
                  <span className="text-neutral-500">Service:</span>
                  <span className="font-medium">{service?.name}</span>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-neutral-500">Base Price:</span>
                  <span className="font-medium">${service?.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-1">
                  <span className="text-neutral-500">Duration:</span>
                  <span className="font-medium">{service?.duration} minutes</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-end">
        <Button onClick={handleSubmit} size="lg">
          Continue
        </Button>
      </div>
    </div>
  );
};

const BookingFlow = () => {
  const [location, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [bookingComplete, setBookingComplete] = useState<boolean>(false);
  const [bookingData, setBookingData] = useState<any>({
    appointmentDetails: null,
    medicalHistory: null,
    insuranceInfo: null,
    paymentInfo: null
  });
  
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
  
  const isLoading = providerLoading || serviceLoading;
  
  const steps = [
    { id: "appointment", label: "Appointment", icon: <CalendarIcon className="h-4 w-4" /> },
    { id: "medical", label: "Medical History", icon: <FileText className="h-4 w-4" /> },
    { id: "insurance", label: "Insurance", icon: <User className="h-4 w-4" /> },
    { id: "payment", label: "Payment", icon: <CreditCard className="h-4 w-4" /> },
    { id: "confirmation", label: "Confirmation", icon: <CheckCircle className="h-4 w-4" /> }
  ];
  
  const handleAppointmentDetailsSubmit = (data: any) => {
    setBookingData(prev => ({
      ...prev,
      appointmentDetails: data
    }));
    setCurrentStep(1);
  };
  
  const handleMedicalHistorySubmit = (data: any) => {
    setBookingData(prev => ({
      ...prev,
      medicalHistory: data
    }));
    setCurrentStep(2);
  };
  
  const handleInsuranceInfoSubmit = (data: any) => {
    setBookingData(prev => ({
      ...prev,
      insuranceInfo: data
    }));
    setCurrentStep(3);
  };
  
  const handlePaymentSubmit = (paymentMethod: string) => {
    setBookingData(prev => ({
      ...prev,
      paymentInfo: {
        method: paymentMethod,
        timestamp: new Date().toISOString()
      }
    }));
    setCurrentStep(4);
    setBookingComplete(true);
  };
  
  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const handleBackToSearch = () => {
    setLocation("/find-care");
  };
  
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
        <title>Book Your Appointment | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Book your healthcare appointment with transparent pricing, insurance verification, and integrated medical history."
        />
      </Helmet>
      
      <div className="min-h-screen bg-neutral-50 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <button
              onClick={handleBackToSearch}
              className="text-neutral-600 hover:text-neutral-900 flex items-center"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-4 w-4 mr-1" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to search
            </button>
          </div>
          
          <div className="mb-8">
            <Steps currentStep={currentStep} className="mb-10">
              {steps.map((step, index) => (
                <Step 
                  key={step.id} 
                  status={
                    index === currentStep 
                      ? "current" 
                      : index < currentStep 
                        ? "complete" 
                        : "incomplete"
                  }
                >
                  <div className="flex items-center gap-2">
                    {step.icon}
                    <span>{step.label}</span>
                  </div>
                </Step>
              ))}
            </Steps>
            
            {isLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin h-8 w-8 border-4 border-blue-500 rounded-full border-t-transparent"></div>
              </div>
            ) : (
              <>
                {currentStep === 0 && (
                  <AppointmentDetails 
                    provider={provider} 
                    service={service} 
                    onNext={handleAppointmentDetailsSubmit} 
                  />
                )}
                
                {currentStep === 1 && (
                  <MedicalHistoryForm 
                    onComplete={handleMedicalHistorySubmit}
                    onBack={handleBack}
                  />
                )}
                
                {currentStep === 2 && (
                  <InsuranceInformationForm 
                    onComplete={handleInsuranceInfoSubmit}
                    onBack={handleBack}
                  />
                )}
                
                {currentStep === 3 && (
                  <PaymentOptions
                    serviceName={service?.name}
                    providerName={provider?.name}
                    originalPrice={service?.price}
                    insuranceDiscount={bookingData.insuranceInfo?.verified ? 45 : 0}
                    insuranceCoverage={bookingData.insuranceInfo?.verified ? 75 : 0}
                    copay={bookingData.insuranceInfo?.hasCopay ? 20 : 0}
                    onSubmit={handlePaymentSubmit}
                  />
                )}
                
                {currentStep === 4 && (
                  <Card className="max-w-3xl mx-auto border-green-200 shadow-md">
                    <CardHeader className="bg-green-50 border-b border-green-100">
                      <CardTitle className="text-center text-green-700 flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 mr-2" />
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
                          <span>{bookingData.appointmentDetails?.date}</span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-medium">Time:</span>
                          <span>{bookingData.appointmentDetails?.time}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="font-medium">Booking ID:</span>
                          <span>BK-{Math.floor(Math.random() * 100000)}</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Button className="flex justify-center items-center py-6">
                          <CalendarIcon className="w-5 h-5 mr-2" />
                          <span>Add to Calendar</span>
                        </Button>
                        <Button variant="outline" className="flex justify-center items-center py-6">
                          <User className="w-5 h-5 mr-2" />
                          <span>View My Appointments</span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default BookingFlow;