import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Service } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import PriceComparisonTab from "@/components/pricing/PriceComparisonTab";
import { Helmet } from 'react-helmet';

const ComparePrices = () => {
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all services
  const { data: services, isLoading } = useQuery({
    queryKey: ['/api/services'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/services', undefined);
      return res.json();
    }
  });

  // Filter services based on search
  const filteredServices = services?.filter((service: Service) => 
    searchQuery === "" || 
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    service.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Helmet>
        <title>Compare Prices | HealthShare Horizon</title>
        <meta 
          name="description" 
          content="Compare healthcare costs across providers. See real prices for services, procedures, and diagnostic tests." 
        />
      </Helmet>
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="inline-block bg-blue-100 text-primary-dark text-sm px-3 py-1 rounded-full mb-2">Transparent Pricing</span>
            <h1 className="text-3xl font-bold mb-4">See Real Healthcare Costs</h1>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Compare actual prices for common procedures and services across providers in your area.
            </p>
          </div>

          {/* Search Bar */}
          <Card className="max-w-2xl mx-auto mb-10">
            <CardContent className="p-6">
              <div className="flex gap-4">
                <Input
                  type="text"
                  placeholder="Search for a service or procedure..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
                <Button type="button" onClick={() => setSearchQuery("")}>
                  {searchQuery ? "Clear" : "Search"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="flex border-b border-neutral-200">
                {["Preventive Care", "Diagnostic Tests", "Procedures"].map((tab, i) => (
                  <Skeleton key={i} className="flex-1 h-12 rounded-none" />
                ))}
              </div>
              <div className="p-6">
                <Skeleton className="h-8 w-1/2 mb-6" />
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="py-4 border-b border-neutral-200 last:border-0">
                    <div className="flex flex-col md:flex-row md:items-center">
                      <div className="flex-1 mb-3 md:mb-0">
                        <Skeleton className="h-5 w-1/3 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <Skeleton className="h-16 w-28" />
                        <Skeleton className="h-16 w-28" />
                        <Skeleton className="h-10 w-32" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <PriceComparisonTab services={filteredServices || []} />
          )}

          <div className="mt-12 bg-white rounded-lg shadow-sm p-6 max-w-4xl mx-auto">
            <h2 className="text-xl font-bold mb-4">Understanding Healthcare Costs</h2>
            <div className="space-y-4 text-neutral-700">
              <p>
                Healthcare prices can vary significantly between providers for the same services.
                At HealthShare, we believe in complete transparency so you can make informed decisions.
              </p>
              <p>
                <strong>Why do prices vary?</strong> Healthcare costs are influenced by factors
                including provider location, facility fees, equipment costs, and negotiated insurance rates.
              </p>
              <p>
                <strong>HealthShare Advantage:</strong> We've negotiated special rates with our network
                providers, often saving patients 20-50% compared to average market prices.
              </p>
              <p>
                <strong>Please note:</strong> Prices shown are for the specific procedure only and do not
                include additional services that may be recommended based on your individual needs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ComparePrices;
