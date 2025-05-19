import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Service } from "@shared/schema";
import ServicePriceRow from "@/components/pricing/ServicePriceRow";

interface PriceComparisonTabProps {
  services: Service[];
}

const PriceComparisonTab = ({ services }: PriceComparisonTabProps) => {
  const [activeTab, setActiveTab] = useState("preventive");

  // Group services by category
  const groupedServices = services.reduce((acc, service) => {
    const category = service.category.toLowerCase().includes("preventive")
      ? "preventive"
      : service.category.toLowerCase().includes("diagnostic")
      ? "diagnostic"
      : "procedures";
    
    if (!acc[category]) {
      acc[category] = [];
    }
    
    acc[category].push(service);
    return acc;
  }, {} as Record<string, Service[]>);

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden max-w-4xl mx-auto">
      <Tabs defaultValue="preventive" onValueChange={setActiveTab} value={activeTab}>
        <TabsList className="flex border-b border-neutral-200 bg-transparent">
          <TabsTrigger 
            value="preventive" 
            className="flex-1 px-4 py-3 text-center font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=inactive]:border-transparent data-[state=inactive]:text-neutral-600"
          >
            Preventive Care
          </TabsTrigger>
          <TabsTrigger 
            value="diagnostic" 
            className="flex-1 px-4 py-3 text-center font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=inactive]:border-transparent data-[state=inactive]:text-neutral-600"
          >
            Diagnostic Tests
          </TabsTrigger>
          <TabsTrigger 
            value="procedures" 
            className="flex-1 px-4 py-3 text-center font-medium data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=inactive]:border-transparent data-[state=inactive]:text-neutral-600"
          >
            Procedures
          </TabsTrigger>
        </TabsList>
        
        <div className="p-6">
          <TabsContent value="preventive" className="divide-y divide-neutral-200 mt-0">
            {groupedServices.preventive?.map((service) => (
              <ServicePriceRow key={service.id} service={service} />
            ))}
            {(!groupedServices.preventive || groupedServices.preventive.length === 0) && (
              <div className="py-6 text-center text-neutral-500">
                No preventive care services available
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="diagnostic" className="divide-y divide-neutral-200 mt-0">
            {groupedServices.diagnostic?.map((service) => (
              <ServicePriceRow key={service.id} service={service} />
            ))}
            {(!groupedServices.diagnostic || groupedServices.diagnostic.length === 0) && (
              <div className="py-6 text-center text-neutral-500">
                No diagnostic test services available
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="procedures" className="divide-y divide-neutral-200 mt-0">
            {groupedServices.procedures?.map((service) => (
              <ServicePriceRow key={service.id} service={service} />
            ))}
            {(!groupedServices.procedures || groupedServices.procedures.length === 0) && (
              <div className="py-6 text-center text-neutral-500">
                No procedure services available
              </div>
            )}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default PriceComparisonTab;
