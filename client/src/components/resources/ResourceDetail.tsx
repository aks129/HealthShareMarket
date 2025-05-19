import { Resource } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ResourceDetailProps {
  resource: Resource;
}

const ResourceDetail = ({ resource }: ResourceDetailProps) => {
  return (
    <Card>
      <CardContent className="p-0">
        <img
          src={resource.imagePath}
          alt={resource.title}
          className="w-full h-64 object-cover"
        />
        <div className="p-6">
          <Badge className="mb-4">{resource.category}</Badge>
          <h1 className="text-3xl font-bold mb-2">{resource.title}</h1>
          <p className="text-neutral-600 mb-6">{resource.description}</p>

          <div className="prose max-w-none">
            {/* Format content into paragraphs */}
            {resource.content.split('\n\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-neutral-200">
            <h3 className="text-lg font-semibold mb-4">Share this resource</h3>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <i className="fab fa-facebook-f mr-2"></i>
                Facebook
              </Button>
              <Button variant="outline" size="sm">
                <i className="fab fa-twitter mr-2"></i>
                Twitter
              </Button>
              <Button variant="outline" size="sm">
                <i className="fas fa-envelope mr-2"></i>
                Email
              </Button>
            </div>
          </div>

          <div className="mt-8 bg-blue-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">Need more information?</h3>
            <p className="mb-4">
              Our healthcare experts are available to answer your questions and provide personalized guidance.
            </p>
            <Button>
              <i className="fas fa-phone-alt mr-2"></i>
              Contact Support
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResourceDetail;
