import { Card, CardContent } from "@/components/ui/card";

const Testimonials = () => {
  const testimonials = [
    {
      name: "James M.",
      since: "Patient since 2022",
      rating: 5,
      comment: "HealthShare saved me over $500 on my MRI. I was able to compare prices from different imaging centers and choose one that worked with my insurance. The booking process was incredibly simple."
    },
    {
      name: "Rebecca L.",
      since: "Patient since 2023",
      rating: 4.5,
      comment: "As someone who recently moved to a new city, finding a primary care doctor was stressful. HealthShare made it easy to find qualified doctors who were accepting new patients. The reviews from other patients helped me make my decision."
    },
    {
      name: "Thomas W.",
      since: "Patient since 2021",
      rating: 5,
      comment: "I run a small business and don't have time to wait on hold with doctor's offices. Being able to book appointments instantly online and see exactly what I'll pay has been a game-changer for me and my employees."
    }
  ];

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
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">What Our Users Say</h2>
          <p className="text-neutral-600 max-w-2xl mx-auto">
            See why thousands of patients trust HealthShare for their healthcare needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="bg-neutral-50 shadow-sm">
              <CardContent className="p-6">
                <div className="rating-stars text-accent mb-3 flex">
                  {renderStars(testimonial.rating)}
                </div>

                <p className="text-neutral-700 mb-4">"{testimonial.comment}"</p>

                <div className="flex items-center">
                  <div className="bg-neutral-300 w-10 h-10 rounded-full flex items-center justify-center text-neutral-600 font-medium mr-3">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium">{testimonial.name}</p>
                    <p className="text-sm text-neutral-500">{testimonial.since}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
