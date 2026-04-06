
import { Link } from "react-router-dom";
import { Building, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

const DashboardHeader = () => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <div>
        <h1 className="text-3xl font-bold text-rea-snowgun-800">Dashboard</h1>
        <p className="text-rea-snowgun-500 sm:hidden">Welcome back, manage your property portfolio</p>
      </div>
      <div className="flex gap-2">
        <Button asChild variant="outline" className="gap-2">
          <Link to="/upload">
            <Upload className="h-4 w-4" />
            Bulk Upload
          </Link>
        </Button>
        <Button asChild className="gap-2 bg-saas-blue hover:bg-saas-blue/90 text-white">
          <Link to="/add-property">
            <Building className="h-4 w-4" />
            Add Property
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default DashboardHeader;
