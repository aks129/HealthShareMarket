import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Service } from "@shared/schema";

interface ServicePriceRowProps {
  service: Service;
}

const ServicePriceRow = ({ service }: ServicePriceRowProps) => {
  const formatPriceRange = (avgPrice: number) => {
    const min = Math.round(avgPrice * 0.8);
    const max = Math.round(avgPrice * 1.2);
    return `$${min} - $${max}`;
  };
  
  return (
    <div className="py-4 flex flex-col md:flex-row md:items-center">
      <div className="flex-1 mb-3 md:mb-0">
        <h4 className="font-medium">{service.name}</h4>
        <p className="text-sm text-neutral-500">{service.description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="px-4 py-2 bg-neutral-50 rounded-lg">
          <p className="text-sm text-neutral-500">Average Price</p>
          <p className="font-bold text-neutral-800">{formatPriceRange(service.avgMarketPrice)}</p>
        </div>
        <div className="px-4 py-2 bg-green-50 rounded-lg">
          <p className="text-sm text-neutral-500">HealthShare Price</p>
          <p className="font-bold text-secondary">${service.price}</p>
        </div>
        <Link href={`/find-care?service=${encodeURIComponent(service.name)}`}>
          <Button size="sm">Find Providers</Button>
        </Link>
      </div>
    </div>
  );
};

export default ServicePriceRow;
