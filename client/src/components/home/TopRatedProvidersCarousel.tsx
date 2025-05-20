import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { apiRequest } from '@/lib/queryClient';
import { Provider } from '@shared/schema';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StarIcon } from 'lucide-react';

const TopRatedProvidersCarousel = () => {
  const [, navigate] = useLocation();

  // Fetch top providers
  const { data: providers, isLoading } = useQuery({
    queryKey: ['/api/providers'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/providers', undefined);
      return res.json();
    }
  });

  // Filter to get only top rated providers
  const topProviders = providers?.filter((provider: Provider) => provider.isTopRated)
    .sort((a: Provider, b: Provider) => (b.averageRating || 0) - (a.averageRating || 0))
    .slice(0, 12);

  return (
    <div className="w-full py-12 bg-gray-50">
      <div className="container px-4 mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-2">Top Rated Providers</h2>
            <p className="text-gray-600">Highly rated healthcare professionals in their fields</p>
          </div>
          <Button 
            onClick={() => navigate('/find-care?topRated=true')}
            variant="outline"
          >
            View all top rated
          </Button>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-10 w-full mt-4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Carousel
            opts={{
              align: "start",
              loop: true
            }}
            className="w-full"
          >
            <CarouselContent>
              {topProviders?.map((provider: Provider) => (
                <CarouselItem key={provider.id} className="md:basis-1/2 lg:basis-1/3 xl:basis-1/4">
                  <Card className="overflow-hidden h-full border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="relative h-48 bg-gray-100">
                      <img 
                        src={provider.profileImage || "https://randomuser.me/api/portraits/men/1.jpg"} 
                        alt={provider.name}
                        className="w-full h-full object-cover" 
                      />
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-blue-600 hover:bg-blue-700 text-white">
                          Top 5% Provider
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-lg">{provider.name}</h3>
                        <div className="flex items-center">
                          <StarIcon className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                          <span className="text-sm font-medium ml-1">{(provider.averageRating || 4.5).toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mb-3">{provider.specialty}</p>
                      <p className="text-sm text-gray-600 mb-1">
                        <span className="font-medium">Location:</span> {provider.location}
                      </p>
                      
                      <div className="flex flex-wrap gap-1 mt-3 mb-4">
                        {provider.inNetwork && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                            In-Network
                          </Badge>
                        )}
                        {provider.videoVisits && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            Video Visits
                          </Badge>
                        )}
                        {provider.sameDay && (
                          <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                            Same-Day
                          </Badge>
                        )}
                      </div>
                      
                      <Button 
                        className="w-full mt-2" 
                        onClick={() => navigate(`/provider-details/${provider.id}`)}
                      >
                        View Profile
                      </Button>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="hidden md:block">
              <CarouselPrevious className="left-0" />
              <CarouselNext className="right-0" />
            </div>
          </Carousel>
        )}
      </div>
    </div>
  );
};

export default TopRatedProvidersCarousel;