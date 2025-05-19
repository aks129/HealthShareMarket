import { Link } from "wouter";
import { Provider } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Award, MapPin, CheckCircle } from "lucide-react";

interface ProviderCardProps {
  provider: Provider;
}

const ProviderCard = ({ provider }: ProviderCardProps) => {
  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        <div className="flex text-amber-500">
          <Star className="h-4 w-4 fill-current" />
          <span className="ml-1 font-medium text-neutral-700">
            {rating?.toFixed(1)}
          </span>
        </div>
        <span className="mx-1 text-neutral-400">·</span>
        <span className="text-neutral-600 text-sm">
          {provider.totalReviews} reviews
        </span>
      </div>
    );
  };

  // Get first 3 standout features if available
  const highlightedFeatures = provider.standoutFeatures?.slice(0, 3) || [];

  return (
    <Card className={`overflow-hidden rounded-xl ${provider.isTopRated ? 'ring-2 ring-amber-500' : ''} transition duration-300 hover:shadow-lg`}>
      <div className="relative">
        {/* Top Provider Banner */}
        {provider.isTopRated && (
          <div className="absolute left-0 top-4 z-10 bg-gradient-to-r from-amber-500 to-amber-400 py-1 pl-3 pr-4 text-xs font-medium text-white shadow-sm rounded-r-full flex items-center">
            <Award className="h-3.5 w-3.5 mr-1" />
            Top 5% Provider
          </div>
        )}
        
        <img
          src={provider.profileImage as string || 'https://images.unsplash.com/photo-1551601651-2a8555f1a136'}
          alt={provider.name}
          className="h-60 w-full object-cover"
        />
      </div>

      <CardContent className="p-6">
        <div className="mb-2 flex justify-between">
          <h3 className="text-xl font-bold text-neutral-900 line-clamp-1">{provider.name}</h3>
          {renderStars(provider.averageRating || 0)}
        </div>

        <p className="text-neutral-600 text-sm font-medium">{provider.specialty}</p>

        <div className="flex items-center mt-1 text-sm text-neutral-500">
          <MapPin className="h-3.5 w-3.5 mr-1" />
          <span>{provider.location}</span>
        </div>

        {/* Standout Features */}
        {highlightedFeatures.length > 0 && (
          <div className="mt-4 space-y-2">
            {highlightedFeatures.map((feature, index) => (
              <div key={index} className="flex items-start">
                <CheckCircle className="h-4 w-4 mr-2 text-emerald-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-neutral-700">{feature}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 border-t border-neutral-200 pt-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {provider.inNetwork && (
              <Badge variant="secondary" className="bg-blue-50 text-blue-700 border border-blue-100">
                In-network
              </Badge>
            )}
            {provider.videoVisits && (
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border border-emerald-100">
                Video visits
              </Badge>
            )}
            {provider.sameDay && (
              <Badge variant="secondary" className="bg-orange-50 text-orange-700 border border-orange-100">
                Same-day
              </Badge>
            )}
            {provider.weekend && (
              <Badge variant="secondary" className="bg-purple-50 text-purple-700 border border-purple-100">
                Weekend
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm text-neutral-500">Starting at </span>
              <span className="text-xl font-semibold text-neutral-900">
                $150
              </span>
            </div>

            <Link href={`/booking-flow?providerId=${provider.id}&serviceId=1`}>
              <Button className="rounded-full px-6" size="sm">Book Now</Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProviderCard;
