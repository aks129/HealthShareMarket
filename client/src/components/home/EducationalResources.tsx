import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { Resource } from "@shared/schema";

const EducationalResources = () => {
  const { data: resources, isLoading } = useQuery({
    queryKey: ['/api/resources'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/resources', undefined);
      return res.json();
    }
  });

  return (
    <section className="py-16 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Healthcare Resources</h2>
          <p className="text-neutral-600 max-w-2xl mx-auto">
            Explore our educational content to make informed healthcare decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isLoading ? (
            // Skeleton loading state
            Array(3)
              .fill(0)
              .map((_, index) => (
                <Card key={index} className="bg-white shadow-sm">
                  <Skeleton className="w-full h-48" />
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-full mb-4" />
                    <Skeleton className="h-4 w-1/3" />
                  </CardContent>
                </Card>
              ))
          ) : (
            // Actual resources
            resources?.slice(0, 3).map((resource: Resource) => (
              <Card key={resource.id} className="service-card bg-white shadow-sm transition-all duration-300 hover:shadow-md">
                <img
                  src={resource.imagePath}
                  alt={resource.title}
                  className="w-full h-48 object-cover"
                />
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{resource.title}</h3>
                  <p className="text-neutral-600 mb-4">{resource.description}</p>
                  <Link href={`/resources/${resource.id}`}>
                    <a className="text-primary hover:text-primary-dark font-medium inline-flex items-center">
                      Read More
                      <i className="fas fa-arrow-right ml-2"></i>
                    </a>
                  </Link>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="text-center mt-8">
          <Link href="/resources">
            <Button variant="outline" className="bg-white hover:bg-neutral-100 text-primary font-medium">
              Explore All Resources
              <i className="fas fa-arrow-right ml-2"></i>
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default EducationalResources;
