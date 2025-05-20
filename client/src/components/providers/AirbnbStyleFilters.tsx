import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Clock, 
  Star, 
  Video, 
  Heart, 
  Languages, 
  CheckCircle,
  MapPin,
  BadgePercent,
  CreditCard
} from "lucide-react";

interface FilterItem {
  id: string;
  icon: React.ReactNode;
  label: string;
  param: string;
  value: string;
}

const AirbnbStyleFilters = () => {
  const [, navigate] = useLocation();
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  
  const filters: FilterItem[] = [
    {
      id: "top-rated",
      icon: <Star className="w-4 h-4" />,
      label: "Top Rated",
      param: "topRated",
      value: "true"
    },
    {
      id: "video-visits",
      icon: <Video className="w-4 h-4" />,
      label: "Video Visits",
      param: "videoVisits",
      value: "true"
    },
    {
      id: "same-day",
      icon: <Clock className="w-4 h-4" />,
      label: "Same Day",
      param: "sameDay",
      value: "true"
    },
    {
      id: "weekend",
      icon: <Calendar className="w-4 h-4" />,
      label: "Weekend Appts",
      param: "weekend",
      value: "true"
    },
    {
      id: "in-network",
      icon: <CheckCircle className="w-4 h-4" />,
      label: "In-Network",
      param: "inNetwork",
      value: "true"
    },
    {
      id: "cardiology",
      icon: <Heart className="w-4 h-4" />,
      label: "Cardiology",
      param: "specialty",
      value: "Cardiology"
    },
    {
      id: "multilingual",
      icon: <Languages className="w-4 h-4" />,
      label: "Multilingual",
      param: "languages",
      value: "multiple"
    },
    {
      id: "nearby",
      icon: <MapPin className="w-4 h-4" />,
      label: "Nearby",
      param: "distance",
      value: "10"
    },
    {
      id: "deals",
      icon: <BadgePercent className="w-4 h-4" />,
      label: "Special Offers",
      param: "deals",
      value: "true"
    },
    {
      id: "affordable",
      icon: <CreditCard className="w-4 h-4" />,
      label: "Affordable",
      param: "affordable",
      value: "true"
    }
  ];

  const toggleFilter = (filterId: string) => {
    setActiveFilters(prev => {
      if (prev.includes(filterId)) {
        return prev.filter(id => id !== filterId);
      } else {
        return [...prev, filterId];
      }
    });
  };

  const applyFilters = () => {
    const params = new URLSearchParams();
    
    activeFilters.forEach(filterId => {
      const filter = filters.find(f => f.id === filterId);
      if (filter) {
        params.append(filter.param, filter.value);
      }
    });
    
    navigate(`/find-care?${params.toString()}`);
  };

  return (
    <div className="w-full bg-white sticky top-16 z-10 border-b border-gray-200 py-4">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center">
          <div className="flex-1 overflow-x-auto pb-2 hide-scrollbar">
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="h-10 bg-white">
                {filters.map((filter) => (
                  <TabsTrigger
                    key={filter.id}
                    value={filter.id}
                    onClick={() => toggleFilter(filter.id)}
                    className={`
                      flex items-center gap-1.5 px-4 py-2 rounded-full border transition-all
                      ${
                        activeFilters.includes(filter.id)
                          ? "border-blue-600 bg-blue-50 text-blue-600"
                          : "border-gray-200 hover:border-gray-300 text-gray-700"
                      }
                    `}
                  >
                    {filter.icon}
                    <span>{filter.label}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          
          <Button 
            size="sm" 
            className="ml-2 flex-shrink-0"
            onClick={applyFilters}
            disabled={activeFilters.length === 0}
          >
            Apply Filters
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AirbnbStyleFilters;