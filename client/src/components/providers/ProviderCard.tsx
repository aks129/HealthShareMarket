import { Link } from "wouter";
import { Provider } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ProviderCardProps {
  provider: Provider;
}

const ProviderCard = ({ provider }: ProviderCardProps) => {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    // Full stars
    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={`full-${i}`} className="fas fa-star"></i>);
    }

    // Half star if applicable
    if (halfStar) {
      stars.push(<i key="half" className="fas fa-star-half-alt"></i>);
    }

    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<i key={`empty-${i}`} className="far fa-star"></i>);
    }

    return stars;
  };

  return (
    <Card className="provider-card hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start">
          <img
            src={provider.profileImage}
            alt={provider.name}
            className="w-20 h-20 object-cover rounded-full mr-4"
          />

          <div className="flex-1">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-semibold">{provider.name}</h3>
              <div className="rating-stars text-accent flex items-center">
                {renderStars(provider.averageRating || 0)}
                <span className="ml-1 text-neutral-700 text-sm font-medium">
                  {provider.averageRating?.toFixed(1)}
                </span>
              </div>
            </div>

            <p className="text-neutral-600 text-sm">{provider.specialty}</p>

            <div className="flex items-center mt-1 text-sm text-neutral-500">
              <i className="fas fa-map-marker-alt mr-1"></i>
              <span>{provider.location}</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {provider.inNetwork && (
              <Badge variant="secondary" className="bg-blue-100 text-primary-dark">
                In-network
              </Badge>
            )}
            {provider.videoVisits && (
              <Badge variant="secondary" className="bg-green-100 text-secondary-dark">
                Video visits
              </Badge>
            )}
            {provider.sameDay && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                Same-day
              </Badge>
            )}
            {provider.weekend && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                Weekend
              </Badge>
            )}
            <Badge variant="secondary" className="bg-neutral-100 text-neutral-700">
              {provider.languages?.join(", ")}
            </Badge>
          </div>

          <p className="text-sm text-neutral-600 line-clamp-2">{provider.description}</p>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <span className="text-sm text-neutral-500">Starting at</span>
              <span className="text-xl font-bold text-neutral-800 ml-1">
                ${provider.services?.[0]?.price || "150"}
              </span>
            </div>

            <Link href={`/provider/${provider.id}`}>
              <Button>Book Now</Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProviderCard;
