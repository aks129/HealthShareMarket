import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const CTASection = () => {
  return (
    <section className="py-16 bg-gradient-to-r from-primary to-primary-dark text-white">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">
          Ready to take control of your healthcare?
        </h2>
        <p className="text-xl text-blue-100 mb-8">
          Join thousands of patients who have saved time and money with HealthShare.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/signup">
            <Button
              variant="secondary"
              className="bg-white hover:bg-neutral-100 text-primary"
              size="lg"
            >
              <i className="fas fa-user-plus mr-2"></i>
              Sign Up Free
            </Button>
          </Link>
          <Link href="/find-care">
            <Button
              variant="outline"
              className="bg-transparent hover:bg-primary-light border-2 border-white text-white"
              size="lg"
            >
              <i className="fas fa-search mr-2"></i>
              Browse Providers
            </Button>
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-6">
          <div className="flex items-center">
            <i className="fas fa-check-circle text-xl mr-2"></i>
            <span>No signup fees</span>
          </div>
          <div className="flex items-center">
            <i className="fas fa-check-circle text-xl mr-2"></i>
            <span>Save up to 50%</span>
          </div>
          <div className="flex items-center">
            <i className="fas fa-check-circle text-xl mr-2"></i>
            <span>Verified providers</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
