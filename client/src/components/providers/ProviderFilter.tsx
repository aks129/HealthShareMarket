import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

interface FilterOptions {
  specialty: string[];
  features: string[];
  maxPrice: number;
}

interface ProviderFilterProps {
  specialties: string[];
  onFilterChange: (filters: FilterOptions) => void;
}

const ProviderFilter = ({ specialties, onFilterChange }: ProviderFilterProps) => {
  const [activeSpecialties, setActiveSpecialties] = useState<string[]>([]);
  const [activeFeatures, setActiveFeatures] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number>(200);

  const featureOptions = [
    { id: "primary-care", label: "Primary Care", value: "primaryCare" },
    { id: "telemedicine", label: "Telemedicine", value: "videoVisits" },
    { id: "same-day", label: "Same-day", value: "sameDay" },
    { id: "weekend", label: "Weekend", value: "weekend" },
  ];

  const toggleSpecialty = (specialty: string) => {
    setActiveSpecialties((prev) =>
      prev.includes(specialty)
        ? prev.filter((s) => s !== specialty)
        : [...prev, specialty]
    );
  };

  const toggleFeature = (feature: string) => {
    setActiveFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((f) => f !== feature)
        : [...prev, feature]
    );
  };

  const handlePriceChange = (values: number[]) => {
    setPriceRange(values[0]);
  };

  const applyFilters = () => {
    onFilterChange({
      specialty: activeSpecialties,
      features: activeFeatures,
      maxPrice: priceRange,
    });
  };

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-4 mb-6">
        {featureOptions.map((feature) => (
          <Button
            key={feature.id}
            type="button"
            variant="outline"
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeFeatures.includes(feature.value)
                ? "bg-primary-light text-white"
                : "bg-neutral-100 hover:bg-primary-light hover:text-white"
            }`}
            onClick={() => toggleFeature(feature.value)}
          >
            {feature.label}
          </Button>
        ))}

        <div className="ml-auto flex items-center space-x-2">
          <Label htmlFor="price-range" className="text-sm font-medium">
            Max Price:
          </Label>
          <Slider
            id="price-range"
            min={50}
            max={500}
            step={50}
            defaultValue={[200]}
            onValueChange={handlePriceChange}
            className="w-32"
          />
          <span className="text-sm font-medium">${priceRange}</span>
        </div>
      </div>

      {specialties.length > 0 && (
        <div className="mb-4">
          <h3 className="font-medium mb-2">Specialties</h3>
          <div className="flex flex-wrap gap-2">
            {specialties.map((specialty) => (
              <Button
                key={specialty}
                type="button"
                variant="outline"
                size="sm"
                className={`rounded-full text-xs transition-colors ${
                  activeSpecialties.includes(specialty)
                    ? "bg-primary-light text-white"
                    : "bg-neutral-100 hover:bg-primary-light hover:text-white"
                }`}
                onClick={() => toggleSpecialty(specialty)}
              >
                {specialty}
              </Button>
            ))}
          </div>
        </div>
      )}

      <Button onClick={applyFilters} className="mt-2">
        Apply Filters
      </Button>
    </div>
  );
};

export default ProviderFilter;
