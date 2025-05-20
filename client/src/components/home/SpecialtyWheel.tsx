import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { 
  Heart, 
  Brain, 
  Baby, 
  Bone, 
  Eye, 
  Ear, 
  Pill, 
  Stethoscope, 
  UserCircle, 
  Spline,
  LucideIcon
} from 'lucide-react';

type Specialty = {
  name: string;
  icon: LucideIcon;
  color: string;
  query: string;
};

const specialties: Specialty[] = [
  { 
    name: 'Cardiology', 
    icon: Heart, 
    color: 'bg-red-100 text-red-600 border-red-200', 
    query: 'cardiology'
  },
  { 
    name: 'Neurology', 
    icon: Brain, 
    color: 'bg-purple-100 text-purple-600 border-purple-200', 
    query: 'neurology' 
  },
  { 
    name: 'Pediatrics', 
    icon: Baby, 
    color: 'bg-blue-100 text-blue-600 border-blue-200', 
    query: 'pediatrics' 
  },
  { 
    name: 'Orthopedics', 
    icon: Bone, 
    color: 'bg-amber-100 text-amber-600 border-amber-200', 
    query: 'orthopedics' 
  },
  { 
    name: 'Ophthalmology', 
    icon: Eye, 
    color: 'bg-emerald-100 text-emerald-600 border-emerald-200', 
    query: 'ophthalmology' 
  },
  { 
    name: 'ENT', 
    icon: Ear, 
    color: 'bg-indigo-100 text-indigo-600 border-indigo-200', 
    query: 'ent' 
  },
  { 
    name: 'Dermatology', 
    icon: UserCircle, 
    color: 'bg-pink-100 text-pink-600 border-pink-200', 
    query: 'dermatology' 
  },
  { 
    name: 'Family Medicine', 
    icon: Stethoscope, 
    color: 'bg-green-100 text-green-600 border-green-200', 
    query: 'family-medicine' 
  },
  { 
    name: 'Psychiatry', 
    icon: Brain, 
    color: 'bg-violet-100 text-violet-600 border-violet-200', 
    query: 'psychiatry' 
  },
  { 
    name: 'Chiropractic', 
    icon: Spline, 
    color: 'bg-cyan-100 text-cyan-600 border-cyan-200', 
    query: 'chiropractic' 
  },
  { 
    name: 'Internal Medicine', 
    icon: Pill, 
    color: 'bg-teal-100 text-teal-600 border-teal-200', 
    query: 'internal-medicine' 
  }
];

const SpecialtyWheel = () => {
  const [, navigate] = useLocation();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const handleSpecialtyClick = (specialty: Specialty) => {
    navigate(`/find-care?specialty=${specialty.query}`);
  };

  return (
    <div className="w-full py-8">
      <div className="container px-4 mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Browse by Specialty</h2>
          <Button 
            variant="ghost" 
            className="text-blue-600"
            onClick={() => navigate('/find-care')}
          >
            View all
          </Button>
        </div>
        
        <ScrollArea className="w-full whitespace-nowrap">
          <div className="flex space-x-4 pb-4">
            {specialties.map((specialty, index) => (
              <div 
                key={specialty.name}
                className="flex-none"
              >
                <button 
                  className={`flex flex-col items-center justify-center space-y-3 p-4 rounded-xl border transition-all ${
                    activeIndex === index 
                      ? `${specialty.color} border-2` 
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onClick={() => handleSpecialtyClick(specialty)}
                >
                  <div className={`w-16 h-16 flex items-center justify-center rounded-full ${
                    specialty.color.split(' ')[0]
                  }`}>
                    <specialty.icon className={specialty.color.split(' ')[1]} size={32} />
                  </div>
                  <span className="font-medium text-sm whitespace-nowrap">
                    {specialty.name}
                  </span>
                </button>
              </div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    </div>
  );
};

export default SpecialtyWheel;