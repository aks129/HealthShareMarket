import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Resource } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import ResourceCard from "@/components/resources/ResourceCard";
import ResourceDetail from "@/components/resources/ResourceDetail";
import { Helmet } from 'react-helmet';

const Resources = () => {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Parse the URL to check for resource ID
  const location = useLocation()[0];
  const resourceIdMatch = location.match(/\/resources\/(\d+)/);
  const resourceId = resourceIdMatch ? parseInt(resourceIdMatch[1]) : null;

  // Fetch all resources
  const { data: resources, isLoading } = useQuery({
    queryKey: ['/api/resources'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/resources', undefined);
      return res.json();
    }
  });

  // Fetch single resource if ID is present
  const { data: singleResource, isLoading: isLoadingSingle } = useQuery({
    queryKey: [`/api/resources/${resourceId}`],
    queryFn: async () => {
      if (!resourceId) return null;
      const res = await apiRequest('GET', `/api/resources/${resourceId}`, undefined);
      return res.json();
    },
    enabled: !!resourceId
  });

  // Get unique categories for the tabs
  const categories = resources ? 
    ['all', ...Array.from(new Set(resources.map((r: Resource) => r.category)))] : 
    ['all'];

  // Filter resources based on search and category
  const filteredResources = resources?.filter((resource: Resource) => {
    const matchesSearch = 
      searchQuery === "" || 
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = 
      selectedCategory === "all" || 
      resource.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search is reactive, this just prevents form submission
  };

  // If viewing a single resource
  if (resourceId) {
    return (
      <>
        <Helmet>
          <title>{isLoadingSingle ? "Loading Resource..." : singleResource?.title} | HealthShare</title>
          <meta 
            name="description" 
            content={singleResource?.description || "Healthcare educational resources"} 
          />
        </Helmet>
        <div className="bg-neutral-50 min-h-screen py-8">
          <div className="container mx-auto px-4">
            <Button 
              variant="ghost" 
              className="mb-4"
              onClick={() => setLocation("/resources")}
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Back to Resources
            </Button>
            
            {isLoadingSingle ? (
              <Card>
                <CardContent className="p-6">
                  <Skeleton className="h-10 w-3/4 mb-4" />
                  <Skeleton className="h-6 w-1/2 mb-8" />
                  <Skeleton className="h-64 w-full mb-6" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </CardContent>
              </Card>
            ) : singleResource ? (
              <ResourceDetail resource={singleResource} />
            ) : (
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold mb-2">Resource Not Found</h2>
                <p className="text-neutral-600 mb-6">The resource you're looking for doesn't exist or has been removed.</p>
                <Button onClick={() => setLocation("/resources")}>
                  Browse All Resources
                </Button>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Healthcare Resources | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Explore healthcare educational resources to make informed decisions about your health and wellness." 
        />
      </Helmet>
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-3xl font-bold mb-4">Healthcare Resources</h1>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Explore our educational content to help you make informed healthcare decisions.
            </p>
          </div>

          {/* Search and Filters */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                <Input
                  type="text"
                  placeholder="Search resources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit">
                  <i className="fas fa-search mr-2"></i>
                  Search
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Category Tabs */}
          <Tabs defaultValue="all" value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
            <TabsList className="bg-white border border-neutral-200 p-1 rounded-lg">
              {categories.map((category) => (
                <TabsTrigger 
                  key={category} 
                  value={category}
                  className="capitalize"
                >
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {/* Resources Grid - We don't need separate TabsContent since filtering is handled in JS */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                // Skeleton loading state
                Array(6)
                  .fill(0)
                  .map((_, index) => (
                    <Card key={index} className="overflow-hidden">
                      <Skeleton className="w-full h-48" />
                      <CardContent className="p-6">
                        <Skeleton className="h-6 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-full mb-4" />
                        <Skeleton className="h-4 w-1/3" />
                      </CardContent>
                    </Card>
                  ))
              ) : filteredResources?.length > 0 ? (
                filteredResources.map((resource: Resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))
              ) : (
                <div className="col-span-3 text-center py-12">
                  <i className="fas fa-book-open text-4xl text-neutral-300 mb-4"></i>
                  <h3 className="text-xl font-semibold mb-2">No resources found</h3>
                  <p className="text-neutral-500">
                    Try adjusting your search criteria to find resources.
                  </p>
                </div>
              )}
            </div>
          </Tabs>

          {/* Educational Content Section */}
          <div className="mt-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Health Education Matters</h2>
              <p className="text-neutral-600 max-w-2xl mx-auto">
                Informed patients make better healthcare decisions. Our resources are reviewed by medical professionals to ensure accuracy.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-primary text-2xl mb-4">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2">Verified Information</h3>
                <p className="text-neutral-600">
                  All content is created or reviewed by healthcare professionals to ensure medical accuracy.
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-primary text-2xl mb-4">
                  <i className="fas fa-laptop-medical"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2">Easy to Understand</h3>
                <p className="text-neutral-600">
                  Complex medical topics explained in simple language, making healthcare information accessible to everyone.
                </p>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="text-primary text-2xl mb-4">
                  <i className="fas fa-sync-alt"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2">Regularly Updated</h3>
                <p className="text-neutral-600">
                  We keep our resources current with the latest medical research and healthcare guidelines.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Resources;
