import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProviderCard from "@/components/providers/ProviderCard";
import { Provider } from "@shared/schema";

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
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-6">Top-Rated Providers</h2>

          {/* Provider Listings */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              // Skeleton loading state
              Array(3)
                .fill(0)
                .map((_, index) => (
                  <div key={index} className="border border-neutral-200 rounded-lg p-4">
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
                  </div>
                ))
            ) : (
              topProviders?.map((provider: Provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))
            )}
          </div>

          <div className="text-center mt-8">
            <Link href="/find-care">
              <Button variant="link" className="text-primary hover:text-primary-dark font-medium">
                View more providers
                <i className="fas fa-arrow-right ml-2"></i>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TopRatedProviders;
