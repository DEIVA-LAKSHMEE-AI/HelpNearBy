import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Upload, Loader2 } from "lucide-react";
import { JOB_CATEGORIES } from "@/lib/constants";

const WorkerRegistration = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    phone: "",
    jobTypes: [] as string[],
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleJobType = (jobType: string) => {
    setFormData((prev) => ({
      ...prev,
      jobTypes: prev.jobTypes.includes(jobType)
        ? prev.jobTypes.filter((j) => j !== jobType)
        : [...prev.jobTypes, jobType],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    
    const age = parseInt(formData.age);
    if (isNaN(age) || age < 18 || age > 55) {
      toast.error("Age must be between 18 and 55 years");
      return;
    }
    
    if (!/^[6-9][0-9]{9}$/.test(formData.phone)) {
      toast.error("Please enter a valid 10-digit Indian phone number");
      return;
    }
    
    if (formData.jobTypes.length === 0) {
      toast.error("Please select at least one job type");
      return;
    }

    setLoading(true);

    try {
      // Get user's location
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });

      let photoUrl = null;

      // Upload photo if provided
      if (photoFile) {
        const fileExt = photoFile.name.split(".").pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const { error: uploadError, data } = await supabase.storage
          .from("worker-profiles")
          .upload(fileName, photoFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("worker-profiles")
          .getPublicUrl(fileName);
        
        photoUrl = publicUrl;
      }

      // Insert worker data
      const { error } = await supabase.from("workers").insert({
        name: formData.name.trim(),
        age,
        phone: formData.phone,
        job_types: formData.jobTypes,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        profile_photo_url: photoUrl,
      });

      if (error) throw error;

      toast.success("Registration successful! Your profile is now live.");
      navigate("/");
    } catch (error: any) {
      console.error("Registration error:", error);
      if (error.code === 1) {
        toast.error("Location permission denied. Please enable location access.");
      } else {
        toast.error("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background p-4">
      <div className="max-w-2xl mx-auto py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="p-6 md:p-8">
          <h1 className="text-3xl font-bold text-center mb-2">Worker Registration</h1>
          <p className="text-center text-muted-foreground mb-8">
            Create your profile to connect with people nearby
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Photo Upload */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative w-32 h-32 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <Label htmlFor="photo" className="cursor-pointer">
                <div className="text-sm text-primary hover:underline">
                  Upload Profile Photo (Optional)
                </div>
                <Input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </Label>
            </div>

            {/* Name */}
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter your full name"
                maxLength={100}
                required
              />
            </div>

            {/* Age */}
            <div>
              <Label htmlFor="age">Age *</Label>
              <Input
                id="age"
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                placeholder="18-55 years"
                min="18"
                max="55"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="10-digit number"
                maxLength={10}
                required
              />
            </div>

            {/* Job Types */}
            <div>
              <Label className="mb-3 block">Select Your Skills * (Multiple allowed)</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {JOB_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => toggleJobType(category.id)}
                    className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                      formData.jobTypes.includes(category.id)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registering...
                </>
              ) : (
                "Register as Worker"
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default WorkerRegistration;
