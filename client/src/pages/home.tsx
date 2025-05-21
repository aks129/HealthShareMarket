import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturedSpecialties from "@/components/home/FeaturedSpecialties";
import TopRatedProviders from "@/components/home/TopRatedProviders";
import Testimonials from "@/components/home/Testimonials";
import EducationalResources from "@/components/home/EducationalResources";
import CTASection from "@/components/home/CTASection";
import SpecialtyWheel from "@/components/home/SpecialtyWheel";
import TopRatedProvidersCarousel from "@/components/home/TopRatedProvidersCarousel";
import SampleDataSection from "@/components/home/SampleDataSection";
import { Helmet } from 'react-helmet';

const Home = () => {
  return (
    <>
      <Helmet>
        <title>HealthShare Horizon | Healthcare Marketplace</title>
        <meta 
          name="description" 
          content="Find, compare, and book healthcare services with transparent pricing and verified reviews. Save time and money on your healthcare with HealthShare."
        />
      </Helmet>
      <Hero />
      <HowItWorks />
      <SpecialtyWheel />
      <TopRatedProvidersCarousel />
      <FeaturedSpecialties />
      <SampleDataSection />
      <Testimonials />
      <EducationalResources />
      <CTASection />
    </>
  );
};

export default Home;
