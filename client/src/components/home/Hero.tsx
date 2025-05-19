import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const Hero = () => {
  const [, setLocation] = useLocation();
  const [service, setService] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [showLocationMenu, setShowLocationMenu] = useState(false);

  const handleLocationTrigger = () => {
    setShowLocationMenu(!showLocationMenu);
  };

  const handleLocationSelect = (location: string) => {
    setLocationQuery(location);
    setShowLocationMenu(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    
    if (service) {
      queryParams.append("service", service);
    }
    
    if (locationQuery) {
      queryParams.append("location", locationQuery);
    }
    
    const queryString = queryParams.toString();
    setLocation(`/find-care${queryString ? `?${queryString}` : ""}`);
  };

  const handleUseCurrentLocation = () => {
    // Simulate getting current location
    setLocationQuery("Current Location");
    setShowLocationMenu(false);
  };

  return (
    <section className="relative bg-gradient-to-r from-primary-dark to-primary py-12 md:py-24">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 text-white mb-8 md:mb-0">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Healthcare that puts you in control
            </h1>
            <p className="text-lg md:text-xl mb-6 text-blue-100">
              Compare providers, see real prices, read verified reviews, and book
              appointments—all in one place.
            </p>

            {/* Search Form */}
            <Card className="bg-white max-w-3xl">
              <CardContent className="p-4">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                  <div className="flex-1">
                    <label htmlFor="service-search" className="block text-neutral-700 text-sm font-medium mb-1">
                      What do you need?
                    </label>
                    <Input
                      type="text"
                      id="service-search"
                      placeholder="Search for services or specialists..."
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-neutral-800"
                    />
                  </div>

                  <div className="relative md:w-64">
                    <label htmlFor="location-search" className="block text-neutral-700 text-sm font-medium mb-1">
                      Where?
                    </label>
                    <div className="relative">
                      <Input
                        type="text"
                        id="location-search"
                        placeholder="City or ZIP code"
                        value={locationQuery}
                        onChange={(e) => setLocationQuery(e.target.value)}
                        className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-neutral-800"
                      />
                      <button
                        type="button"
                        onClick={handleLocationTrigger}
                        className="absolute right-2 top-2 text-neutral-400"
                      >
                        <i className="fas fa-map-marker-alt"></i>
                      </button>

                      {/* Location Dropdown */}
                      {showLocationMenu && (
                        <div className="absolute z-10 mt-1 w-full bg-white border border-neutral-200 rounded-lg shadow-lg">
                          <div className="p-2">
                            <button
                              type="button"
                              className="w-full text-left px-3 py-2 hover:bg-neutral-100 rounded"
                              onClick={handleUseCurrentLocation}
                            >
                              Use current location
                            </button>
                            <div className="text-xs text-neutral-500 px-3 py-1">
                              Recent locations
                            </div>
                            <button
                              type="button"
                              className="w-full text-left px-3 py-2 hover:bg-neutral-100 rounded"
                              onClick={() => handleLocationSelect("San Francisco, CA")}
                            >
                              San Francisco, CA
                            </button>
                            <button
                              type="button"
                              className="w-full text-left px-3 py-2 hover:bg-neutral-100 rounded"
                              onClick={() => handleLocationSelect("New York, NY")}
                            >
                              New York, NY
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="md:self-end">
                    <Button type="submit" className="w-full md:w-auto bg-accent hover:bg-accent-dark">
                      <i className="fas fa-search mr-2"></i>
                      Search
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center mt-6 space-x-4 text-blue-100">
              <div className="flex items-center">
                <i className="fas fa-shield-alt mr-2"></i>
                <span>Verified providers</span>
              </div>
              <div className="flex items-center">
                <i className="fas fa-tag mr-2"></i>
                <span>Transparent pricing</span>
              </div>
              <div className="flex items-center">
                <i className="fas fa-user-check mr-2"></i>
                <span>10,000+ user reviews</span>
              </div>
            </div>
          </div>

          <div className="md:w-1/2">
            <img
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1200&h=800"
              alt="Healthcare professionals using digital technology"
              className="rounded-lg shadow-xl w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
