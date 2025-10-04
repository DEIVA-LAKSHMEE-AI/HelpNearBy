import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { JOB_CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";

const CategorySelection = () => {
  const navigate = useNavigate();
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    // Request location permission
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Location error:", error);
          toast.error("Location access is required to find nearby workers");
          navigate("/");
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
        }
      );
    } else {
      toast.error("Geolocation is not supported by your browser");
      navigate("/");
    }
  }, [navigate]);

  const handleCategoryClick = (categoryId: string) => {
    if (!userLocation) {
      toast.error("Please wait while we get your location...");
      return;
    }
    navigate(`/workers/${categoryId}?lat=${userLocation.lat}&lng=${userLocation.lng}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background p-4">
      <div className="max-w-6xl mx-auto py-8">
        <Button variant="ghost" onClick={() => navigate("/")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">What service do you need?</h1>
          <p className="text-muted-foreground">
            Select a category to find skilled workers nearby
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {JOB_CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryClick(category.id)}
              className="group p-6 bg-card rounded-xl border-2 border-border hover:border-primary hover:shadow-lg transition-all duration-200 flex flex-col items-center gap-3"
            >
              <div className="text-4xl group-hover:scale-110 transition-transform">
                {category.icon}
              </div>
              <span className="text-sm font-medium text-center">{category.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategorySelection;
