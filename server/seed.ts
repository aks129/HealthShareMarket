import { db } from './db';
import { users, providers, services, resources } from '@shared/schema';

async function seedDatabase() {
  console.log('Starting database seeding...');
  
  // First check if data already exists to avoid duplicates
  const existingProviders = await db.select().from(providers);
  
  if (existingProviders.length > 0) {
    console.log('Database already contains data. Skipping seed.');
    return;
  }
  
  console.log('Seeding providers...');
  const [provider1, provider2, provider3] = await db.insert(providers).values([
    {
      name: "Dr. Sarah Johnson, MD",
      specialty: "Family Medicine",
      description: "Dr. Johnson specializes in preventative care, chronic disease management, and women's health. With over 15 years of experience, she takes a holistic approach to patient care.",
      location: "San Francisco, CA",
      address: "123 Healthcare Ave",
      city: "San Francisco",
      state: "CA",
      zipCode: "94107",
      phone: "415-555-1234",
      email: "sjohnson@healthshare.com",
      profileImage: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
      averageRating: 4.8,
      totalReviews: 128,
      inNetwork: true,
      videoVisits: true,
      sameDay: false,
      weekend: false,
      languages: ["English", "Spanish"],
      isTopRated: true,
      standoutFeatures: ["Personalized Care Plans", "24/7 Patient Portal", "Holistic Approach"]
    },
    {
      name: "Dr. Michael Roberts, MD",
      specialty: "Cardiology",
      description: "Board-certified cardiologist specializing in heart disease prevention, cardiac imaging, and interventional procedures. Dr. Roberts is known for his patient-centered approach.",
      location: "Chicago, IL",
      address: "456 Medical Center Blvd",
      city: "Chicago",
      state: "IL",
      zipCode: "60611",
      phone: "312-555-7890",
      email: "mroberts@healthshare.com",
      profileImage: "https://images.unsplash.com/photo-1537368910025-700350fe46c7",
      averageRating: 5.0,
      totalReviews: 156,
      inNetwork: true,
      videoVisits: false,
      sameDay: true,
      weekend: false,
      languages: ["English"],
      isTopRated: true,
      standoutFeatures: ["Top 1% in Heart Disease Prevention", "Advanced Cardiac Imaging", "Patient-Centered Approach"]
    },
    {
      name: "Dr. Lisa Chen, MD",
      specialty: "Pediatrics",
      description: "Compassionate pediatrician providing comprehensive care for children from newborns to adolescents. Dr. Chen focuses on developmental milestones, nutrition, and preventative care.",
      location: "Boston, MA",
      address: "789 Children's Way",
      city: "Boston",
      state: "MA",
      zipCode: "02115",
      phone: "617-555-4321",
      email: "lchen@healthshare.com",
      profileImage: "https://images.unsplash.com/photo-1594824476967-48c8b964273f",
      averageRating: 4.7,
      totalReviews: 95,
      inNetwork: true,
      videoVisits: true,
      sameDay: false,
      weekend: true,
      languages: ["English", "Mandarin"],
      isTopRated: false,
      standoutFeatures: ["Child-Friendly Environment", "Multilingual Care", "Weekend Availability"]
    }
  ]).returning();
  
  console.log('Seeding services...');
  await db.insert(services).values([
    {
      providerId: provider1.id,
      name: "Annual Physical Exam",
      description: "Comprehensive health assessment",
      category: "Preventive Care",
      price: 99,
      avgMarketPrice: 150,
      duration: 60
    },
    {
      providerId: provider1.id,
      name: "Well Woman Exam",
      description: "Gynecological checkup",
      category: "Preventive Care",
      price: 129,
      avgMarketPrice: 200,
      duration: 45
    },
    {
      providerId: provider1.id,
      name: "Flu Shot",
      description: "Seasonal influenza vaccination",
      category: "Preventive Care",
      price: 19,
      avgMarketPrice: 40,
      duration: 15
    },
    {
      providerId: provider2.id,
      name: "Cardiac Consultation",
      description: "Initial heart health evaluation",
      category: "Diagnostic",
      price: 200,
      avgMarketPrice: 275,
      duration: 60
    },
    {
      providerId: provider2.id,
      name: "Echocardiogram",
      description: "Ultrasound of the heart",
      category: "Diagnostic Tests",
      price: 350,
      avgMarketPrice: 500,
      duration: 45
    },
    {
      providerId: provider3.id,
      name: "Well Child Visit",
      description: "Comprehensive pediatric checkup",
      category: "Preventive Care",
      price: 120,
      avgMarketPrice: 180,
      duration: 30
    },
    {
      providerId: provider3.id,
      name: "Child Immunizations",
      description: "Standard childhood vaccines",
      category: "Preventive Care",
      price: 85,
      avgMarketPrice: 120,
      duration: 20
    },
    {
      providerId: provider1.id,
      name: "Complete Blood Count (CBC)",
      description: "Basic blood screening test",
      category: "Diagnostic Tests",
      price: 35,
      avgMarketPrice: 65,
      duration: 15
    },
    {
      providerId: provider2.id,
      name: "Colonoscopy",
      description: "Diagnostic endoscopic procedure",
      category: "Procedures",
      price: 1200,
      avgMarketPrice: 2250,
      duration: 90
    }
  ]);
  
  console.log('Seeding resources...');
  await db.insert(resources).values([
    {
      title: "Understanding Health Insurance",
      description: "Learn about different insurance plans, coverage options, and how to maximize your benefits.",
      content: "Health insurance is a crucial component of healthcare...",
      category: "Insurance",
      imagePath: "https://images.unsplash.com/photo-1576091160550-2173dba999ef"
    },
    {
      title: "Preventive Care Guidelines",
      description: "Stay healthy with recommended screenings and vaccinations by age, gender, and risk factors.",
      content: "Preventive care is the foundation of maintaining good health...",
      category: "Wellness",
      imagePath: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3"
    },
    {
      title: "How to Compare Healthcare Costs",
      description: "Tips for evaluating healthcare prices and understanding what you're really paying for.",
      content: "Healthcare pricing can be confusing, but with the right approach...",
      category: "Financial",
      imagePath: "https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0"
    }
  ]);
  
  console.log('Database seeding completed successfully');
}

export { seedDatabase };