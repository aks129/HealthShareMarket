import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Provider } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ProviderCard from "@/components/providers/ProviderCard";
import ProviderFilter from "@/components/providers/ProviderFilter";
import { Helmet } from 'react-helmet';

const FindCare = () => {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    specialty: [] as string[],
    features: [] as string[],
    maxPrice: 500
  });

  // Parse URL parameters
  useEffect(() => {
    const params = new URLSearchParams(location.split("?")[1]);
    const serviceParam = params.get("service");
    const locationParam = params.get("location");
    const specialtyParam = params.get("specialty");
    
    if (serviceParam) {
      setSearchQuery(serviceParam);
    }
    
    if (locationParam) {
      setLocationQuery(locationParam);
    }
    
    if (specialtyParam) {
      setActiveFilters(prev => ({
        ...prev,
        specialty: [specialtyParam]
      }));
    }
  }, [location]);

  // Fetch providers
  const { data: providers, isLoading } = useQuery({
    queryKey: ['/api/providers'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/providers', undefined);
      return res.json();
    }
  });

  // Fetch specialties for filter
  const { data: specialties } = useQuery({
    queryKey: ['/api/specialties'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/specialties', undefined);
      return res.json();
    }
  });

  // Filter providers based on search and filters
  const filteredProviders = providers?.filter((provider: Provider) => {
    // Filter by search query
    if (searchQuery && 
        !provider.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !provider.specialty.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Filter by location
    if (locationQuery && 
        !provider.location.toLowerCase().includes(locationQuery.toLowerCase()) &&
        !provider.city.toLowerCase().includes(locationQuery.toLowerCase()) &&
        !provider.state.toLowerCase().includes(locationQuery.toLowerCase()) &&
        !provider.zipCode.includes(locationQuery)) {
      return false;
    }
    
    // Filter by specialty
    if (activeFilters.specialty.length > 0 && 
        !activeFilters.specialty.includes(provider.specialty)) {
      return false;
    }
    
    // Filter by features
    if (activeFilters.features.length > 0) {
      for (const feature of activeFilters.features) {
        if (feature === 'videoVisits' && !provider.videoVisits) return false;
        if (feature === 'sameDay' && !provider.sameDay) return false;
        if (feature === 'weekend' && !provider.weekend) return false;
      }
    }
    
    return true;
  });

  const handleFilterChange = (filters: any) => {
    setActiveFilters(filters);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The actual filtering is done reactively, 
    // this just prevents the form from submitting
  };

  return (
    <>
      <Helmet>
        <title>Find Care | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Search and filter healthcare providers by specialty, location, price, and features. Compare ratings and book appointments." 
        />
      </Helmet>
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-6">Find Care</h1>

          {/* Search Bar */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    type="text"
                    placeholder="Search by provider name, specialty, or service..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                <div className="md:w-1/3">
                  <Input
                    type="text"
                    placeholder="Location (city, state, or ZIP)"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Button type="submit">
                  <i className="fas fa-search mr-2"></i>
                  Search
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Filters */}
          <ProviderFilter
            specialties={specialties || []}
            onFilterChange={handleFilterChange}
          />

          {/* Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {isLoading ? (
              // Skeleton loading state
              Array(6)
                .fill(0)
                .map((_, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex items-start">
                        <Skeleton className="w-20 h-20 rounded-full mr-4" />
                        <div className="flex-1">
                          <Skeleton className="h-6 w-3/4 mb-2" />
                          <Skeleton className="h-4 w-1/2 mb-1" />
                          <Skeleton className="h-4 w-1/3" />
                        </div>
                      </div>
                      <div className="mt-4">
                        <Skeleton className="h-4 w-full mb-3" />
                        <Skeleton className="h-4 w-full mb-3" />
                        <div className="mt-4 flex justify-between">
                          <Skeleton className="h-6 w-16" />
                          <Skeleton className="h-10 w-24" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
            ) : filteredProviders?.length > 0 ? (
              filteredProviders.map((provider: Provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))
            ) : (
              <div className="col-span-3 text-center py-12">
                <i className="fas fa-search text-4xl text-neutral-300 mb-4"></i>
                <h3 className="text-xl font-semibold mb-2">No providers found</h3>
                <p className="text-neutral-500">
                  Try adjusting your search criteria or filters to see more results.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default FindCare;
