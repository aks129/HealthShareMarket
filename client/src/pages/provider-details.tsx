import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Helmet } from 'react-helmet';

const ProviderDetails = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("services");

  // Fetch provider details
  const { data: provider, isLoading: isLoadingProvider } = useQuery({
    queryKey: [`/api/providers/${id}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/providers/${id}`, undefined);
      return res.json();
    }
  });

  // Fetch provider services
  const { data: services, isLoading: isLoadingServices } = useQuery({
    queryKey: [`/api/services/provider/${id}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/services/provider/${id}`, undefined);
      return res.json();
    }
  });

  // Fetch provider reviews
  const { data: reviews, isLoading: isLoadingReviews } = useQuery({
    queryKey: [`/api/reviews/provider/${id}`],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/reviews/provider/${id}`, undefined);
      return res.json();
    }
  });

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

  if (isLoadingProvider) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/3">
            <Skeleton className="w-full h-64 rounded-lg" />
          </div>
          <div className="md:w-2/3">
            <Skeleton className="h-10 w-3/4 mb-4" />
            <Skeleton className="h-6 w-1/2 mb-2" />
            <Skeleton className="h-6 w-1/3 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4 mb-4" />
            <div className="flex gap-2 mb-4">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-20" />
            </div>
            <Skeleton className="h-12 w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <i className="fas fa-user-md text-5xl text-neutral-300 mb-4"></i>
        <h2 className="text-2xl font-bold mb-2">Provider Not Found</h2>
        <p className="text-neutral-600 mb-6">The provider you're looking for doesn't exist or has been removed.</p>
        <Link href="/find-care">
          <Button>Browse All Providers</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{provider.name} | HealthShare Horizon</title>
        <meta 
          name="description" 
          content={`Book an appointment with ${provider.name}, ${provider.specialty} in ${provider.location}. View services, prices, and reviews.`} 
        />
      </Helmet>
      <div className="bg-neutral-50 min-h-screen py-8">
        <div className="container mx-auto px-4">
          {/* Provider Header */}
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="md:w-1/4">
                <img
                  src={provider.profileImage}
                  alt={provider.name}
                  className="w-full h-auto rounded-lg shadow-md"
                />
              </div>
              <div className="md:w-3/4">
                <div className="flex flex-col md:flex-row justify-between md:items-center mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">{provider.name}</h1>
                    <p className="text-neutral-600 text-lg">{provider.specialty}</p>
                  </div>
                  <div className="mt-4 md:mt-0 flex items-center">
                    <div className="rating-stars text-accent flex mr-2">
                      {renderStars(provider.averageRating || 0)}
                    </div>
                    <span className="font-medium">{provider.averageRating?.toFixed(1)}</span>
                    <span className="text-neutral-500 ml-1">({provider.totalReviews} reviews)</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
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

                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-2">About</h2>
                  <p className="text-neutral-600">{provider.description}</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mb-4">
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Location</h3>
                    <p>{provider.address}</p>
                    <p>{provider.city}, {provider.state} {provider.zipCode}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-neutral-500">Contact</h3>
                    <p>{provider.phone}</p>
                    <p>{provider.email}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Provider Tabs */}
          <Tabs defaultValue="services" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full bg-white border-b border-neutral-200 px-4">
              <TabsTrigger value="services" className="px-6 py-3">Services & Pricing</TabsTrigger>
              <TabsTrigger value="reviews" className="px-6 py-3">Reviews</TabsTrigger>
            </TabsList>

            <TabsContent value="services" className="bg-white rounded-b-lg shadow-sm p-6">
              <h2 className="text-xl font-bold mb-4">Services & Pricing</h2>
              
              {isLoadingServices ? (
                // Skeleton loading
                <div className="space-y-4">
                  {Array(3).fill(0).map((_, i) => (
                    <div key={i} className="flex flex-col md:flex-row justify-between border-b border-neutral-200 pb-4">
                      <div className="md:w-2/3">
                        <Skeleton className="h-6 w-1/2 mb-2" />
                        <Skeleton className="h-4 w-3/4 mb-2" />
                      </div>
                      <div className="md:w-1/3 flex justify-between items-center mt-4 md:mt-0">
                        <Skeleton className="h-8 w-24" />
                        <Skeleton className="h-10 w-28" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : services?.length > 0 ? (
                <div className="space-y-6">
                  {services.map((service) => (
                    <div key={service.id} className="flex flex-col md:flex-row justify-between border-b border-neutral-200 pb-6">
                      <div className="md:w-2/3">
                        <h3 className="text-lg font-semibold">{service.name}</h3>
                        <p className="text-neutral-600">{service.description}</p>
                        <p className="text-sm text-neutral-500 mt-1">Duration: {service.duration} minutes</p>
                      </div>
                      <div className="md:w-1/3 flex justify-between items-center mt-4 md:mt-0">
                        <div>
                          <p className="text-sm text-neutral-500">Price</p>
                          <p className="text-xl font-bold">${service.price}</p>
                        </div>
                        <Link href={`/booking/${provider.id}/${service.id}`}>
                          <Button>Book Now</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-neutral-500">No services available for this provider.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="reviews" className="bg-white rounded-b-lg shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Patient Reviews</h2>
                <Button>Write a Review</Button>
              </div>
              
              {isLoadingReviews ? (
                // Skeleton loading
                <div className="space-y-6">
                  {Array(3).fill(0).map((_, i) => (
                    <div key={i} className="border-b border-neutral-200 pb-6">
                      <div className="flex items-center mb-2">
                        <Skeleton className="h-10 w-10 rounded-full mr-3" />
                        <div>
                          <Skeleton className="h-5 w-32 mb-1" />
                          <Skeleton className="h-4 w-20" />
                        </div>
                        <div className="ml-auto">
                          <Skeleton className="h-4 w-24" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-full mb-1" />
                      <Skeleton className="h-4 w-full mb-1" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  ))}
                </div>
              ) : reviews?.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b border-neutral-200 pb-6">
                      <div className="flex items-center mb-2">
                        <div className="bg-neutral-300 w-10 h-10 rounded-full flex items-center justify-center text-neutral-600 font-medium mr-3">
                          {`U${review.userId}`}
                        </div>
                        <div>
                          <p className="font-medium">Patient</p>
                          <div className="rating-stars text-accent flex text-sm">
                            {renderStars(review.rating)}
                          </div>
                        </div>
                        <div className="ml-auto text-sm text-neutral-500">
                          {new Date(review.dateCreated).toLocaleDateString()}
                        </div>
                      </div>
                      <p className="text-neutral-600">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-neutral-500">No reviews yet for this provider.</p>
                  <Button variant="outline" className="mt-4">Be the First to Review</Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default ProviderDetails;
