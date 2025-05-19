import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CheckCircle, Calendar, Search, Heart, Filter, Clock, Award, Shield, CreditCard, Banknote } from "lucide-react";

interface FilterOptions {
  specialty: string[];
  features: string[];
  maxPrice: number;
  insuranceTypes: string[];
  acceptedInsurance: boolean;
  topRatedOnly: boolean;
  availableNow: boolean;
}

interface ProviderFilterProps {
  specialties: string[];
  onFilterChange: (filters: FilterOptions) => void;
}

const ProviderFilter = ({ specialties, onFilterChange }: ProviderFilterProps) => {
  const [activeSpecialties, setActiveSpecialties] = useState<string[]>([]);
  const [activeFeatures, setActiveFeatures] = useState<string[]>([]);
  const [activeInsuranceTypes, setActiveInsuranceTypes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number>(250);
  const [acceptedInsurance, setAcceptedInsurance] = useState<boolean>(false);
  const [topRatedOnly, setTopRatedOnly] = useState<boolean>(false);
  const [availableNow, setAvailableNow] = useState<boolean>(false);
  
  const featureOptions = [
    { id: "telemedicine", label: "Video Visits", value: "videoVisits", icon: <Shield className="w-4 h-4" /> },
    { id: "same-day", label: "Same-day Appts", value: "sameDay", icon: <Clock className="w-4 h-4" /> },
    { id: "weekend", label: "Weekend Hours", value: "weekend", icon: <Calendar className="w-4 h-4" /> },
    { id: "top-rated", label: "Top 5% Providers", value: "topRated", icon: <Award className="w-4 h-4" /> },
  ];
  
  const insuranceOptions = [
    { id: "private", label: "Private Insurance", value: "private" },
    { id: "medicare", label: "Medicare", value: "medicare" },
    { id: "medicaid", label: "Medicaid", value: "medicaid" },
    { id: "self-pay", label: "Self-Pay Discount", value: "selfPay" },
  ];

  const toggleSpecialty = (specialty: string) => {
    setActiveSpecialties((prev) =>
      prev.includes(specialty)
        ? prev.filter((s) => s !== specialty)
        : [...prev, specialty]
    );
  };

  const toggleFeature = (feature: string) => {
    if (feature === "topRated") {
      setTopRatedOnly(!topRatedOnly);
      return;
    }
    
    setActiveFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((f) => f !== feature)
        : [...prev, feature]
    );
  };
  
  const toggleInsuranceType = (type: string) => {
    setActiveInsuranceTypes((prev) =>
      prev.includes(type)
        ? prev.filter((t) => t !== type)
        : [...prev, type]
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
      insuranceTypes: activeInsuranceTypes,
      acceptedInsurance,
      topRatedOnly,
      availableNow
    });
  };

  const resetFilters = () => {
    setActiveSpecialties([]);
    setActiveFeatures([]);
    setActiveInsuranceTypes([]);
    setPriceRange(250);
    setAcceptedInsurance(false);
    setTopRatedOnly(false);
    setAvailableNow(false);
    
    onFilterChange({
      specialty: [],
      features: [],
      maxPrice: 250,
      insuranceTypes: [],
      acceptedInsurance: false,
      topRatedOnly: false,
      availableNow: false
    });
  };

  return (
    <Card className="mb-8 shadow-sm border border-neutral-200">
      <CardContent className="p-6">
        <Tabs defaultValue="filters" className="w-full">
          <div className="flex justify-between items-center mb-4">
            <TabsList className="grid w-[400px] grid-cols-3">
              <TabsTrigger value="filters" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <span>All Filters</span>
              </TabsTrigger>
              <TabsTrigger value="insurance" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>Insurance</span>
              </TabsTrigger>
              <TabsTrigger value="specialty" className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                <span>Specialty</span>
              </TabsTrigger>
            </TabsList>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={resetFilters}
              className="text-neutral-500"
            >
              Clear All
            </Button>
          </div>
        
          <TabsContent value="filters" className="space-y-6 mt-2">
            <div>
              <h3 className="text-sm font-medium mb-3">Provider Features</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {featureOptions.map((feature) => (
                  <Button
                    key={feature.id}
                    type="button"
                    variant="outline"
                    className={`justify-start px-4 py-6 h-auto border rounded-xl text-sm font-medium transition-colors ${
                      (feature.value === "topRated" && topRatedOnly) || 
                      activeFeatures.includes(feature.value)
                        ? "bg-blue-50 text-blue-700 border-blue-200"
                        : "bg-white hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200"
                    }`}
                    onClick={() => toggleFeature(feature.value)}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-full ${
                        (feature.value === "topRated" && topRatedOnly) ||
                        activeFeatures.includes(feature.value)
                          ? "text-blue-700 bg-blue-100"
                          : "text-neutral-400 bg-neutral-100"
                      }`}>
                        {feature.icon}
                      </div>
                      <span>{feature.label}</span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium mb-3">Price Range</h3>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <Slider
                      id="price-range"
                      min={0}
                      max={500}
                      step={25}
                      value={[priceRange]}
                      onValueChange={handlePriceChange}
                    />
                    <div className="flex justify-between text-sm text-neutral-500 mt-1">
                      <span>$0</span>
                      <span>$500+</span>
                    </div>
                  </div>
                  <div className="w-16 bg-neutral-100 px-2 py-1 rounded text-center">
                    <span className="text-sm font-medium">${priceRange}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium mb-3">Quick Options</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="available-now" className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-neutral-500" />
                      <span>Available today</span>
                    </Label>
                    <Switch 
                      id="available-now" 
                      checked={availableNow}
                      onCheckedChange={(checked) => setAvailableNow(checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="accepted-insurance" className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-neutral-500" />
                      <span>Accepts my insurance</span>
                    </Label>
                    <Switch 
                      id="accepted-insurance" 
                      checked={acceptedInsurance}
                      onCheckedChange={(checked) => setAcceptedInsurance(checked)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="insurance">
            <h3 className="text-sm font-medium mb-3">Insurance Types</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {insuranceOptions.map((insurance) => (
                <Button
                  key={insurance.id}
                  type="button"
                  variant="outline"
                  className={`justify-start px-4 py-3 h-auto border text-sm font-medium transition-colors ${
                    activeInsuranceTypes.includes(insurance.value)
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-white hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200"
                  }`}
                  onClick={() => toggleInsuranceType(insurance.value)}
                >
                  <div className="flex items-center gap-2">
                    {activeInsuranceTypes.includes(insurance.value) && (
                      <CheckCircle className="w-4 h-4 text-emerald-500" />
                    )}
                    <span>{insurance.label}</span>
                  </div>
                </Button>
              ))}
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg mt-4">
              <div className="flex items-start gap-3">
                <Banknote className="w-5 h-5 text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-medium text-sm text-blue-700">Cost Breakdown</h4>
                  <p className="text-sm text-blue-600 mt-1">We show you what you'll pay and what's covered by insurance or other payment methods.</p>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="specialty">
            {specialties.length > 0 && (
              <>
                <h3 className="text-sm font-medium mb-3">Select Specialty</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-[280px] overflow-y-auto pr-2">
                  {specialties.map((specialty) => (
                    <Button
                      key={specialty}
                      type="button"
                      variant="outline"
                      size="sm"
                      className={`justify-start h-auto py-2 text-sm transition-colors ${
                        activeSpecialties.includes(specialty)
                          ? "bg-purple-50 text-purple-700 border-purple-200"
                          : "bg-white hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200"
                      }`}
                      onClick={() => toggleSpecialty(specialty)}
                    >
                      <div className="flex items-center gap-2">
                        {activeSpecialties.includes(specialty) && (
                          <CheckCircle className="w-3.5 h-3.5 text-purple-500" />
                        )}
                        <span>{specialty}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-end mt-6">
          <Button 
            onClick={applyFilters} 
            className="min-w-[120px]"
          >
            Show Results
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProviderFilter;
