const HowItWorks = () => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">How HealthShare Works</h2>
          <p className="text-neutral-600 max-w-2xl mx-auto">
            A simpler way to find, compare, and book quality healthcare at
            transparent prices.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="flex flex-col items-center text-center">
            <div className="bg-blue-100 text-primary rounded-full p-4 mb-4">
              <i className="fas fa-search text-2xl"></i>
            </div>
            <h3 className="text-xl font-semibold mb-2">Search & Compare</h3>
            <p className="text-neutral-600">
              Find providers by specialty, location, price, and reviews. See
              actual costs before booking.
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center text-center">
            <div className="bg-green-100 text-secondary rounded-full p-4 mb-4">
              <i className="fas fa-calendar-check text-2xl"></i>
            </div>
            <h3 className="text-xl font-semibold mb-2">Book Appointments</h3>
            <p className="text-neutral-600">
              Schedule visits online instantly. Choose from available times that
              work for you.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center text-center">
            <div className="bg-amber-100 text-accent rounded-full p-4 mb-4">
              <i className="fas fa-star text-2xl"></i>
            </div>
            <h3 className="text-xl font-semibold mb-2">Rate & Review</h3>
            <p className="text-neutral-600">
              Share your experience and help others find the right care. Your
              feedback improves the community.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
