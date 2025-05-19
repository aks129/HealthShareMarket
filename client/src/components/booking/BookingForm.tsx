import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Provider, Service } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

interface BookingFormProps {
  provider: Provider;
  service: Service;
  onSubmit: (data: any) => void;
  isSubmitting: boolean;
}

const BookingForm = ({ provider, service, onSubmit, isSubmitting }: BookingFormProps) => {
  const [date, setDate] = useState<Date | undefined>(undefined);
  
  // Create schema for booking form
  const bookingSchema = z.object({
    date: z.date({
      required_error: "Please select an appointment date",
    }),
    time: z.string({
      required_error: "Please select an appointment time",
    }),
    paymentMethod: z.enum(["creditCard", "insurance"], {
      required_error: "Please select a payment method",
    }),
    insuranceProvider: z.string().optional(),
    insuranceNumber: z.string().optional(),
    notes: z.string().optional(),
  })
  .refine(data => {
    // If insurance is selected, require insurance provider and number
    if (data.paymentMethod === "insurance") {
      return !!data.insuranceProvider && !!data.insuranceNumber;
    }
    return true;
  }, {
    message: "Insurance provider and policy number are required for insurance payment",
    path: ["insuranceProvider"],
  });

  const form = useForm<z.infer<typeof bookingSchema>>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      time: "",
      paymentMethod: "creditCard",
      insuranceProvider: "",
      insuranceNumber: "",
      notes: "",
    },
  });

  const watchPaymentMethod = form.watch("paymentMethod");

  const handleDateSelect = (date: Date | undefined) => {
    setDate(date);
    if (date) {
      form.setValue("date", date);
    }
  };

  // Generate available time slots for the selected date
  const getAvailableTimeSlots = () => {
    // In a real app, this would fetch available slots from the backend
    return [
      "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
      "11:00 AM", "11:30 AM", "01:00 PM", "01:30 PM",
      "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
    ];
  };

  const handleSubmit = (data: z.infer<typeof bookingSchema>) => {
    // Combine date and time
    const dateTime = new Date(data.date);
    const [hours, minutes] = data.time.split(':');
    const isPM = data.time.includes('PM');
    
    dateTime.setHours(
      isPM ? (parseInt(hours) === 12 ? 12 : parseInt(hours) + 12) : (parseInt(hours) === 12 ? 0 : parseInt(hours)),
      parseInt(minutes),
      0,
      0
    );
    
    onSubmit({
      ...data,
      date: dateTime.toISOString(),
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <h3 className="text-lg font-semibold mb-4">Schedule Your Appointment</h3>
        
        {/* Date Picker */}
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Appointment Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${!field.value && "text-muted-foreground"}`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Select date</span>
                      )}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={handleDateSelect}
                    disabled={(date) => {
                      // Disable past dates and weekends if provider doesn't work weekends
                      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                      return (
                        date < new Date() || 
                        (isWeekend && !provider.weekend) ||
                        date > new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
                      );
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Time Picker */}
        <FormField
          control={form.control}
          name="time"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Appointment Time</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {date ? (
                    getAvailableTimeSlots().map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="placeholder" disabled>
                      Select a date first
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Payment Method */}
        <FormField
          control={form.control}
          name="paymentMethod"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Payment Method</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="creditCard" id="creditCard" />
                    <label htmlFor="creditCard" className="flex items-center cursor-pointer">
                      <i className="fas fa-credit-card text-primary mr-2"></i>
                      Credit Card (${service.price})
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="insurance" id="insurance" />
                    <label htmlFor="insurance" className="flex items-center cursor-pointer">
                      <i className="fas fa-file-medical text-primary mr-2"></i>
                      Insurance
                    </label>
                  </div>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Insurance Information (conditional) */}
        {watchPaymentMethod === "insurance" && (
          <div className="space-y-4 border-l-2 border-primary-light pl-4 ml-2">
            <FormField
              control={form.control}
              name="insuranceProvider"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Insurance Provider</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your insurance provider" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="aetna">Aetna</SelectItem>
                      <SelectItem value="bluecross">Blue Cross Blue Shield</SelectItem>
                      <SelectItem value="cigna">Cigna</SelectItem>
                      <SelectItem value="humana">Humana</SelectItem>
                      <SelectItem value="united">UnitedHealthcare</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="insuranceNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Insurance Policy Number</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter your policy number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes for Provider (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Any specific concerns or information you'd like to share with the provider"
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button 
          type="submit" 
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Processing...
            </>
          ) : (
            <>Confirm Booking</>
          )}
        </Button>
      </form>
    </Form>
  );
};

export default BookingForm;
