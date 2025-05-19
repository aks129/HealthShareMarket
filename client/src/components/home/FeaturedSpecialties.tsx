import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";

const FeaturedSpecialties = () => {
  const { data: specialties, isLoading } = useQuery({
    queryKey: ['/api/specialties'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/specialties', undefined);
      return res.json();
    }
  });

  // Specialties with icons mapping
  const specialtyIcons: Record<string, string> = {
    "Family Medicine": "fas fa-user-md",
    "Primary Care": "fas fa-user-md",
    "Dentistry": "fas fa-tooth",
    "Ophthalmology": "fas fa-eye",
    "Cardiology": "fas fa-heartbeat",
    "Neurology": "fas fa-brain",
    "Pediatrics": "fas fa-child",
    "Orthopedics": "fas fa-bone",
    "Dermatology": "fas fa-allergies",
    "Psychiatry": "fas fa-brain",
  };

  // Limit to 5 specialties plus "More"
  const displaySpecialties = specialties?.slice(0, 5) || [];

  return (
    <section className="py-16 bg-neutral-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Popular Specialties</h2>
          <p className="text-neutral-600 max-w-2xl mx-auto">
            Browse providers by specialty or medical service.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* Specialty Cards */}
          {isLoading ? (
            // Show skeletons while loading
            Array(6)
              .fill(0)
              .map((_, index) => (
                <div key={index} className="bg-white border border-neutral-200 rounded-lg p-4 text-center">
                  <Skeleton className="h-8 w-8 rounded-full mx-auto mb-2" />
                  <Skeleton className="h-4 w-24 mx-auto" />
                </div>
              ))
          ) : (
            <>
              {displaySpecialties.map((specialty) => (
                <Link
                  key={specialty}
                  href={`/find-care?specialty=${encodeURIComponent(specialty)}`}
                >
                  <a className="specialty-card bg-white hover:bg-blue-50 border border-neutral-200 rounded-lg p-4 text-center transition-colors">
                    <div className="text-primary mb-2">
                      <i className={specialtyIcons[specialty] || "fas fa-stethoscope"} style={{ fontSize: "2rem" }}></i>
                    </div>
                    <h3 className="font-medium">{specialty}</h3>
                  </a>
                </Link>
              ))}

              <Link href="/find-care">
                <a className="specialty-card bg-white hover:bg-blue-50 border border-neutral-200 rounded-lg p-4 text-center transition-colors">
                  <div className="text-primary mb-2">
                    <i className="fas fa-plus-square text-2xl"></i>
                  </div>
                  <h3 className="font-medium">More</h3>
                </a>
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeaturedSpecialties;
