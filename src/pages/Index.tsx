import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Briefcase, Users } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Help Nearby
          </h1>
          <p className="text-xl text-muted-foreground">
            Connect with skilled workers in your neighborhood
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group">
            <button
              onClick={() => navigate("/categories")}
              className="w-full text-left"
            >
              <div className="mb-6 p-4 bg-primary/10 rounded-full w-fit group-hover:bg-primary/20 transition-colors">
                <Users className="h-10 w-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Looking for Worker</h2>
              <p className="text-muted-foreground">
                Find skilled professionals for your home and business needs
              </p>
            </button>
          </Card>

          <Card className="p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group">
            <button
              onClick={() => navigate("/worker-registration")}
              className="w-full text-left"
            >
              <div className="mb-6 p-4 bg-secondary/10 rounded-full w-fit group-hover:bg-secondary/20 transition-colors">
                <Briefcase className="h-10 w-10 text-secondary" />
              </div>
              <h2 className="text-2xl font-bold mb-3">I am a Worker</h2>
              <p className="text-muted-foreground">
                Register your skills and get connected with nearby customers
              </p>
            </button>
          </Card>
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            Trusted by communities • Safe & Verified • Direct Contact
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
