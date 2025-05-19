import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { User } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProfileForm from "@/components/user/ProfileForm";
import UserAppointments from "@/components/user/UserAppointments";
import { useToast } from "@/hooks/use-toast";

const UserProfile = () => {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("profile");
  const [user, setUser] = useState<User | null>(null);

  // Check if user is logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      setLocation('/login');
      return;
    }
    setUser(JSON.parse(storedUser));
  }, [setLocation]);

  // Fetch user data to ensure we have the latest
  const { data: userData, isLoading } = useQuery({
    queryKey: [`/api/users/${user?.id}`],
    queryFn: async () => {
      if (!user?.id) return null;
      const res = await fetch(`/api/users/${user.id}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch user data');
      return res.json();
    },
    enabled: !!user?.id,
  });

  // Fetch user appointments
  const { data: appointments, isLoading: isLoadingAppointments } = useQuery({
    queryKey: [`/api/appointments/user/${user?.id}`],
    queryFn: async () => {
      if (!user?.id) return null;
      const res = await fetch(`/api/appointments/user/${user.id}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch appointments');
      return res.json();
    },
    enabled: !!user?.id,
  });

  // Update profile mutation
  const updateProfile = useMutation({
    mutationFn: async (updatedData: Partial<User>) => {
      const res = await fetch(`/api/users/${user?.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedData),
        credentials: 'include',
      });
      
      if (!res.ok) throw new Error('Failed to update profile');
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.id}`] });
      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      toast({
        title: "Profile updated",
        description: "Your profile information has been successfully updated.",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: "There was a problem updating your profile. Please try again.",
      });
    },
  });

  const handleProfileUpdate = (data: Partial<User>) => {
    updateProfile.mutate(data);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
    setLocation('/');
  };

  if (!user) {
    return null; // Redirecting to login in useEffect
  }

  return (
    <>
      <Helmet>
        <title>My Profile | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Manage your HealthShare profile, view upcoming appointments, and update your personal information." 
        />
      </Helmet>
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">My Profile</h1>
            <Button variant="outline" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt mr-2"></i>
              Log Out
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* User Summary Card */}
            <Card className="md:col-span-1">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary text-2xl font-bold mb-4">
                    {userData?.firstName?.charAt(0) || user.firstName?.charAt(0) || 'U'}
                    {userData?.lastName?.charAt(0) || user.lastName?.charAt(0) || ''}
                  </div>
                  
                  {isLoading ? (
                    <>
                      <Skeleton className="h-6 w-32 mb-1" />
                      <Skeleton className="h-4 w-24 mb-4" />
                    </>
                  ) : (
                    <>
                      <h2 className="text-xl font-semibold">
                        {userData?.firstName || user.firstName} {userData?.lastName || user.lastName}
                      </h2>
                      <p className="text-neutral-500 mb-4">{userData?.email || user.email}</p>
                    </>
                  )}
                  
                  <div className="w-full border-t border-neutral-200 pt-4 mt-2">
                    <div className="flex flex-col space-y-2 text-left">
                      <div className="flex items-center">
                        <i className="fas fa-calendar-check text-primary w-6"></i>
                        <span className="text-sm">{appointments?.length || 0} Appointments</span>
                      </div>
                      <div className="flex items-center">
                        <i className="fas fa-clock text-primary w-6"></i>
                        <span className="text-sm">Member since {new Date(userData?.dateJoined || user.dateJoined || Date.now()).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Main Content */}
            <Card className="md:col-span-3">
              <CardHeader>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid grid-cols-2">
                    <TabsTrigger value="profile">Profile Information</TabsTrigger>
                    <TabsTrigger value="appointments">My Appointments</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>

              <CardContent>
                <TabsContent value="profile" className="mt-0">
                  {isLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-8 w-1/3 mb-2" />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Skeleton className="h-10" />
                        <Skeleton className="h-10" />
                        <Skeleton className="h-10" />
                        <Skeleton className="h-10" />
                        <Skeleton className="h-10" />
                        <Skeleton className="h-10" />
                      </div>
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-32 ml-auto" />
                    </div>
                  ) : (
                    <ProfileForm 
                      user={userData || user} 
                      onSubmit={handleProfileUpdate}
                      isSubmitting={updateProfile.isPending}
                    />
                  )}
                </TabsContent>

                <TabsContent value="appointments" className="mt-0">
                  <UserAppointments 
                    appointments={appointments || []} 
                    isLoading={isLoadingAppointments} 
                  />
                </TabsContent>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserProfile;
