import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Provider } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import AirbnbStyleFilters from "@/components/providers/AirbnbStyleFilters";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ProviderCard from "@/components/providers/ProviderCard";
import ProviderFilter from "@/components/providers/ProviderFilter";
import { Helmet } from 'react-helmet';
import { Search, MapPin } from "lucide-react";

const FindCare = () => {
  const [location] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeFilters, setActiveFilters] = useState({
    specialty: [] as string[],
    features: [] as string[],
    maxPrice: 500,
    insuranceTypes: [] as string[],
    acceptedInsurance: false,
    topRatedOnly: false,
    availableNow: false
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

  // State to track if we're showing NPPES results
  const [showingNPPESResults, setShowingNPPESResults] = useState(false);
  
  // Fetch providers with search query support
  const { data: providers, isLoading, refetch: refetchProviders } = useQuery({
    queryKey: ['/api/providers/search', searchQuery, locationQuery, activeFilters.specialty.join(',')],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      
      if (searchQuery) {
        queryParams.append('query', searchQuery);
        queryParams.append('service', searchQuery);
      }
      
      if (locationQuery) {
        queryParams.append('location', locationQuery);
      }
      
      if (activeFilters.specialty.length > 0) {
        queryParams.append('specialty', activeFilters.specialty[0]);
      }
      
      const url = `/api/providers/search?${queryParams.toString()}`;
      const res = await apiRequest('GET', url, undefined);
      // Reset NPPES flag when searching our local database
      setShowingNPPESResults(false);
      return res.json();
    },
    enabled: true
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
    
    // Filter by top rated
    if (activeFilters.topRatedOnly && !provider.isTopRated) {
      return false;
    }
    
    // Filter by insurance (this is a simplified implementation)
    // In a real app, this would check against specific provider's accepted insurance
    if (activeFilters.acceptedInsurance && activeFilters.insuranceTypes.length > 0) {
      // For demo purposes, let's say providers with inNetwork = true accept all insurance types
      if (!provider.inNetwork) return false;
    }
    
    // Filter by available now (this is a simplified implementation)
    // In a real app, this would check against provider's actual availability
    if (activeFilters.availableNow && !provider.sameDay) {
      return false;
    }
    
    return true;
  });

  const handleFilterChange = (filters: any) => {
    setActiveFilters(filters);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if searchQuery contains a condition and zip code pattern (e.g., "ADHD 15241")
    const zipCodeMatch = searchQuery.match(/([a-zA-Z\s]+)\s+(\d{5}(?:-\d{4})?)/);
    
    if (zipCodeMatch) {
      // We found a condition + zip code pattern
      const condition = zipCodeMatch[1].trim();
      const zipCode = zipCodeMatch[2];
      
      // Update the state variables
      setSearchQuery(condition);
      setLocationQuery(zipCode);
    }
    
    // Trigger a refetch with the current search params
    refetchProviders();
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
      <div className="bg-neutral-50 min-h-screen">
        {/* Hero Search Section */}
        <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-3">Find Your Ideal Healthcare Provider</h1>
              <p className="text-blue-100 text-lg">
                Search and compare top-rated doctors, specialists, and healthcare services with transparent pricing
              </p>
            </div>
            
            <Card className="mb-6 shadow-lg border-0">
              <CardContent className="p-0">
                <form onSubmit={handleSearch} className="lg:flex">
                  <div className="flex-1 p-4 border-b lg:border-b-0 lg:border-r border-neutral-200">
                    <label className="block text-sm font-medium text-neutral-500 mb-1">
                      What care do you need?
                    </label>
                    <div className="flex items-center">
                      <Search className="h-5 w-5 text-neutral-400 mr-2" />
                      <Input
                        type="text"
                        placeholder="Search by specialty, condition, procedure..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1 border-0 shadow-none focus-visible:ring-0 p-0 text-lg"
                      />
                    </div>
                  </div>
                  
                  <div className="lg:w-1/3 p-4 border-b lg:border-b-0 lg:border-r border-neutral-200">
                    <label className="block text-sm font-medium text-neutral-500 mb-1">
                      Where?
                    </label>
                    <div className="flex items-center">
                      <MapPin className="h-5 w-5 text-neutral-400 mr-2" />
                      <Input
                        type="text"
                        placeholder="City, state, or ZIP code"
                        value={locationQuery}
                        onChange={(e) => setLocationQuery(e.target.value)}
                        className="flex-1 border-0 shadow-none focus-visible:ring-0 p-0 text-lg"
                      />
                    </div>
                  </div>
                  
                  <div className="p-4 flex items-end">
                    <Button type="submit" size="lg" className="w-full">
                      Search
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-white" style={{ clipPath: 'polygon(0 100%, 100% 100%, 100% 0)' }}></div>
        </div>
        
        {/* Airbnb-style Filters */}
        <AirbnbStyleFilters />

        <div className="container mx-auto px-4 pt-6 pb-12">
          {/* Sidebar Filters and Results */}
          <div className="lg:flex lg:gap-8">
            <div className="lg:w-1/4 lg:shrink-0 mb-6 lg:mb-0">
              <ProviderFilter
                specialties={specialties || []}
                onFilterChange={handleFilterChange}
              />
            </div>
            <div className="lg:w-3/4">
              {/* Results Summary */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-semibold">
                    {!isLoading && (
                      <>
                        {filteredProviders?.length || 0} {filteredProviders?.length === 1 ? 'provider' : 'providers'} found
                      </>
                    )}
                  </h2>
                  
                  {showingNPPESResults && !isLoading && filteredProviders?.length > 0 && (
                    <p className="text-sm text-blue-600 mt-1">
                      Showing providers from the National Provider Identifier database
                    </p>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-500">Sort by:</span>
                  <select className="border rounded-md px-2 py-1 text-sm">
                    <option>Highest Rating</option>
                    <option>Lowest Price</option>
                    <option>Closest Location</option>
                  </select>
                </div>
              </div>

              {/* Results */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-6">
                {isLoading ? (
                  // Skeleton loading state for Airbnb-style cards
                  Array(6)
                    .fill(0)
                    .map((_, index) => (
                      <div key={index} className="rounded-xl overflow-hidden shadow bg-white">
                        <Skeleton className="w-full h-60" />
                        <div className="p-6">
                          <div className="flex justify-between mb-4">
                            <Skeleton className="h-7 w-1/2" />
                            <Skeleton className="h-5 w-1/4" />
                          </div>
                          <Skeleton className="h-4 w-2/3 mb-3" />
                          <Skeleton className="h-4 w-3/4 mb-5" />
                          
                          <div className="space-y-2 mb-5">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-full" />
                          </div>
                          
                          <div className="pt-4 border-t">
                            <div className="flex flex-wrap gap-2 mb-4">
                              <Skeleton className="h-6 w-20" />
                              <Skeleton className="h-6 w-24" />
                            </div>
                            <div className="flex justify-between items-center">
                              <Skeleton className="h-7 w-24" />
                              <Skeleton className="h-10 w-28 rounded-full" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                ) : filteredProviders?.length > 0 ? (
                  filteredProviders.map((provider: Provider) => (
                    <ProviderCard key={provider.id} provider={provider} />
                  ))
                ) : (
                  <div className="col-span-3 bg-white rounded-xl p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neutral-100 mb-4">
                      <Search className="h-8 w-8 text-neutral-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No providers found</h3>
                    <p className="text-neutral-500 max-w-md mx-auto mb-4">
                      Try adjusting your search criteria or filters to see more results. You can broaden your search by removing some filters or trying a different location.
                    </p>
                    
                    <div className="flex flex-col items-center gap-4 mt-6">
                      <Button 
                        variant="outline" 
                        onClick={() => handleFilterChange({
                          specialty: [],
                          features: [],
                          maxPrice: 250,
                          insuranceTypes: [],
                          acceptedInsurance: false,
                          topRatedOnly: false,
                          availableNow: false
                        })}
                      >
                        Clear all filters
                      </Button>
                      
                      <div className="relative my-6 w-full max-w-sm">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t"></span>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-white px-2 text-neutral-500">or</span>
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <h4 className="text-lg font-medium mb-2">Search the National Provider Database</h4>
                        <p className="text-neutral-500 max-w-md mx-auto mb-4">
                          Search all healthcare providers in the United States using the NPI database.
                        </p>
                        <Button 
                          className="bg-gradient-to-r from-blue-600 to-indigo-700"
                          onClick={async () => {
                            try {
                              toast({
                                title: "Searching nationwide...",
                                description: "Looking for providers in the NPPES database",
                              });
                              
                              const queryParams = new URLSearchParams();
                              if (searchQuery) queryParams.append('query', searchQuery);
                              if (locationQuery) queryParams.append('location', locationQuery);
                              if (activeFilters.specialty.length > 0) {
                                queryParams.append('specialty', activeFilters.specialty[0]);
                              }
                              
                              // Direct search with the NPPES-specific endpoint
                              const url = `/api/nppes/providers?${queryParams.toString()}`;
                              const res = await apiRequest('GET', url, undefined);
                              const nppesProviders = await res.json();
                              
                              // If we got results, update the query cache
                              if (nppesProviders && nppesProviders.length > 0) {
                                // Update the query cache with the NPPES results
                                queryClient.setQueryData(
                                  ['/api/providers/search', searchQuery, locationQuery, activeFilters.specialty.join(',')], 
                                  nppesProviders
                                );
                                
                                // Show success message with provider count
                                toast({
                                  title: `${nppesProviders.length} nationwide providers found`,
                                  description: "Results now include providers from the National Provider Registry"
                                });
                              } else {
                                // If no results from NPPES either, show empty array
                                queryClient.setQueryData(
                                  ['/api/providers/search', searchQuery, locationQuery, activeFilters.specialty.join(',')], 
                                  []
                                );
                                
                                // Show message that no providers were found in the nationwide database either
                                toast({
                                  title: "No providers found",
                                  description: "We couldn't find any providers matching your search criteria in the national database."
                                });
                              }
                              
                              setShowingNPPESResults(true);
                            } catch (error) {
                              console.error("Error searching NPPES database:", error);
                              toast({
                                title: "Search failed",
                                description: "There was a problem accessing the nationwide provider database",
                                variant: "destructive",
                              });
                            }
                          }}
                        >
                          Search Nationwide Providers
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FindCare;