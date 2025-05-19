import { Link } from "wouter";
import { Resource } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";

interface ResourceCardProps {
  resource: Resource;
}

const ResourceCard = ({ resource }: ResourceCardProps) => {
  return (
    <Card className="service-card bg-white shadow-sm transition-all duration-300 hover:shadow-md overflow-hidden">
      <img
        src={resource.imagePath}
        alt={resource.title}
        className="w-full h-48 object-cover"
      />
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold mb-2">{resource.title}</h3>
        <p className="text-neutral-600 mb-4">{resource.description}</p>
        <Link href={`/resources/${resource.id}`}>
          <a className="text-primary hover:text-primary-dark font-medium inline-flex items-center">
            Read More
            <i className="fas fa-arrow-right ml-2"></i>
          </a>
        </Link>
      </CardContent>
    </Card>
  );
};

export default ResourceCard;
