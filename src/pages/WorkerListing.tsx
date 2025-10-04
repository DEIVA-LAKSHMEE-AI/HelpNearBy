import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Phone, Loader2, MapPin } from "lucide-react";
import { JOB_CATEGORIES } from "@/lib/constants";
import { toast } from "sonner";

interface Worker {
  id: string;
  name: string;
  age: number;
  phone: string;
  profile_photo_url: string | null;
  latitude: number;
  longitude: number;
  distance?: number;
}

const WorkerListing = () => {
  const { categoryId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);

  const userLat = parseFloat(searchParams.get("lat") || "0");
  const userLng = parseFloat(searchParams.get("lng") || "0");

  const category = JOB_CATEGORIES.find((c) => c.id === categoryId);

  useEffect(() => {
    fetchWorkers();
  }, [categoryId]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const fetchWorkers = async () => {
    try {
      setLoading(true);
      
      // Fetch all workers with this job type
      const { data, error } = await supabase
        .from("workers")
        .select("*")
        .contains("job_types", [categoryId]);

      if (error) throw error;

      // Calculate distances and sort
      const workersWithDistance = (data || []).map((worker) => ({
        ...worker,
        distance: calculateDistance(userLat, userLng, worker.latitude, worker.longitude),
      }));

      // Filter within 5km OR get nearest 3
      let filteredWorkers = workersWithDistance.filter((w) => w.distance! <= 5);
      
      if (filteredWorkers.length === 0) {
        // If no workers within 5km, get nearest 3
        filteredWorkers = workersWithDistance
          .sort((a, b) => a.distance! - b.distance!)
          .slice(0, 3);
      } else {
        // Sort by distance
        filteredWorkers.sort((a, b) => a.distance! - b.distance!);
      }

      setWorkers(filteredWorkers);
    } catch (error) {
      console.error("Error fetching workers:", error);
      toast.error("Failed to load workers");
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background p-4">
      <div className="max-w-4xl mx-auto py-8">
        <Button variant="ghost" onClick={() => navigate("/categories")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Categories
        </Button>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">{category?.icon}</span>
            <h1 className="text-3xl font-bold">{category?.label}</h1>
          </div>
          <p className="text-muted-foreground">
            {workers.length} worker{workers.length !== 1 ? "s" : ""} found nearby
          </p>
        </div>

        {workers.length === 0 ? (
          <Card className="p-12 text-center">
            <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No workers found nearby</h2>
            <p className="text-muted-foreground">
              Try searching for a different service or check back later
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {workers.map((worker) => (
              <Card key={worker.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={worker.profile_photo_url || undefined} />
                    <AvatarFallback className="text-lg">
                      {worker.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{worker.name}</h3>
                    <p className="text-muted-foreground mb-2">Age: {worker.age} years</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <MapPin className="h-4 w-4" />
                      <span>{worker.distance?.toFixed(1)} km away</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-foreground">{worker.phone}</span>
                      <Button
                        onClick={() => handleCall(worker.phone)}
                        size="sm"
                        className="bg-secondary hover:bg-secondary/90"
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        Call Now
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerListing;
