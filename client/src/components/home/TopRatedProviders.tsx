import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProviderCard from "@/components/providers/ProviderCard";
import { Provider } from "@shared/schema";
import { Award, ArrowRight } from "lucide-react";

const TopRatedProviders = () => {
  const { data: providers, isLoading } = useQuery({
    queryKey: ['/api/providers'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/providers', undefined);
      return res.json();
    }
  });

  // Sort providers by rating (descending) and take top 3
  const topProviders = providers?.sort((a: Provider, b: Provider) => 
    (b.averageRating || 0) - (a.averageRating || 0)
  ).slice(0, 3);

  return (
    <section className="py-20 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center bg-amber-50 text-amber-700 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Award className="h-4 w-4 mr-2" />
            Top-Rated Healthcare
          </div>
          <h2 className="text-4xl font-bold text-neutral-900 mb-3">Exceptional Care Providers</h2>
          <p className="text-neutral-600 max-w-2xl mx-auto">
            Discover the highest rated healthcare providers based on verified patient reviews, quality of care, and specialized expertise.
          </p>
        </div>

        {/* Provider Listings */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            // Skeleton loading state
            Array(3)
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
          ) : (
            topProviders?.map((provider: Provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))
          )}
        </div>

        <div className="text-center mt-12">
          <Link href="/find-care">
            <Button variant="outline" size="lg" className="rounded-full px-8 hover:bg-neutral-100">
              View all providers
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TopRatedProviders;
