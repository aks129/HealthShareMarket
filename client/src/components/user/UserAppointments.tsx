import { Appointment } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface UserAppointmentsProps {
  appointments: Appointment[];
  isLoading: boolean;
}

const UserAppointments = ({ appointments, isLoading }: UserAppointmentsProps) => {
  // Group appointments by status
  const upcomingAppointments = appointments.filter(
    (appointment) => appointment.status === "scheduled" || appointment.status === "confirmed"
  );
  
  const pastAppointments = appointments.filter(
    (appointment) => appointment.status === "completed" || appointment.status === "cancelled"
  );

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "scheduled":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Scheduled</Badge>;
      case "confirmed":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Confirmed</Badge>;
      case "completed":
        return <Badge className="bg-neutral-100 text-neutral-700 border-neutral-200">Completed</Badge>;
      case "cancelled":
        return <Badge className="bg-red-100 text-red-700 border-red-200">Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return <Badge className="bg-green-100 text-green-700 border-green-200">Paid</Badge>;
      case "pending":
        return <Badge className="bg-amber-100 text-amber-700 border-amber-200">Pending</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true
    }).format(date);
  };

  // Render loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full mb-4" />
        {[1, 2, 3].map((i) => (
          <Card key={i} className="mb-4">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between">
                <div className="flex-1">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-1" />
                  <Skeleton className="h-4 w-1/3 mb-3" />
                  <div className="flex space-x-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-6 w-16" />
                  </div>
                </div>
                <div className="mt-4 md:mt-0">
                  <Skeleton className="h-10 w-24" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // If no appointments
  if (appointments.length === 0) {
    return (
      <div className="text-center py-8">
        <i className="fas fa-calendar-times text-4xl text-neutral-300 mb-4"></i>
        <h3 className="text-xl font-semibold mb-2">No appointments found</h3>
        <p className="text-neutral-500 mb-6">
          You don't have any appointments scheduled yet.
        </p>
        <Button>Book an Appointment</Button>
      </div>
    );
  }

  // Render appointments tabs
  return (
    <Tabs defaultValue="upcoming">
      <TabsList className="w-full mb-4">
        <TabsTrigger value="upcoming" className="flex-1">
          Upcoming ({upcomingAppointments.length})
        </TabsTrigger>
        <TabsTrigger value="past" className="flex-1">
          Past ({pastAppointments.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="upcoming">
        {upcomingAppointments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-neutral-500">You don't have any upcoming appointments.</p>
            <Button className="mt-4">Book an Appointment</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.map((appointment) => (
              <Card key={appointment.id} className="mb-4">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">
                        Appointment with Provider #{appointment.providerId}
                      </h3>
                      <p className="text-neutral-600 mb-1">
                        Service #{appointment.serviceId}
                      </p>
                      <p className="text-primary font-medium mb-3">
                        {formatDate(appointment.date)}
                      </p>
                      <div className="flex space-x-2">
                        {getStatusBadge(appointment.status)}
                        {getPaymentStatusBadge(appointment.paymentStatus)}
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 flex flex-col items-end">
                      <p className="font-bold text-lg mb-2">${appointment.paymentAmount}</p>
                      <Button variant="outline">Reschedule</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="past">
        {pastAppointments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-neutral-500">You don't have any past appointments.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pastAppointments.map((appointment) => (
              <Card key={appointment.id} className="mb-4">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">
                        Appointment with Provider #{appointment.providerId}
                      </h3>
                      <p className="text-neutral-600 mb-1">
                        Service #{appointment.serviceId}
                      </p>
                      <p className="text-neutral-500 mb-3">
                        {formatDate(appointment.date)}
                      </p>
                      <div className="flex space-x-2">
                        {getStatusBadge(appointment.status)}
                        {getPaymentStatusBadge(appointment.paymentStatus)}
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 flex flex-col items-end">
                      <p className="font-bold text-lg mb-2">${appointment.paymentAmount}</p>
                      {appointment.status === "completed" && (
                        <Button variant="outline">Write Review</Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
};

export default UserAppointments;
