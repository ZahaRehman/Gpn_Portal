import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  AlertCircle, 
  Clock, 
  Download, 
  ExternalLink, 
  FileText, 
  Search,
  CheckCircle,
  Loader2
} from "lucide-react";
import { useRequireAuth } from "@/hooks/useRequireAuth";

const errorData = [
  {
    id: "PROP12345",
    errorType: "Missing Image",
    errorClass: "warning",
    description: "Property listing is missing required primary image",
    file: "listings_update_06_21.xml",
    date: "21/6/2023"
  },
  {
    id: "PROP23456",
    errorType: "Invalid Price Format",
    errorClass: "error",
    description: "Price format does not match requirements",
    file: "listings_update_06_21.xml",
    date: "21/6/2023"
  },
  {
    id: "PROP34567",
    errorType: "Missing Required Field",
    errorClass: "purple",
    description: "Property area size is required but missing",
    file: "listings_update_06_21.xml",
    date: "21/6/2023"
  },
  {
    id: "PROP45678",
    errorType: "Invalid Address",
    errorClass: "blue",
    description: "Property address is incomplete or invalid",
    file: "listings_update_06_21.xml",
    date: "21/6/2023"
  },
  {
    id: "PROP56789",
    errorType: "Incorrect Category",
    errorClass: "green",
    description: "Commercial property has incorrect category",
    file: "commercial_listings_06_18.xml",
    date: "18/6/2023"
  },
  {
    id: "PROP67890",
    errorType: "Invalid Image URL",
    errorClass: "warning",
    description: "Image URL is not accessible",
    file: "commercial_listings_06_18.xml",
    date: "18/6/2023"
  },
  {
    id: "PROP78901",
    errorType: "Invalid XML Format",
    errorClass: "purple",
    description: "XML structure does not match schema",
    file: "commercial_listings_06_18.xml",
    date: "18/6/2023"
  }
];

const fixGuides = [
  {
    title: "Missing Images",
    color: "warning",
    description: "All property listings require at least one primary image. Images should be high-quality JPG or PNG format, at least 1200×800 pixels."
  },
  {
    title: "Invalid Price Format",
    color: "error",
    description: "Prices must be formatted with commas as thousand separators (e.g., 1,000,000) and include the currency symbol if applicable."
  },
  {
    title: "Missing Required Fields",
    color: "purple",
    description: "Check that all mandatory fields are included: property title, description, price, area size, number of bedrooms/bathrooms, and location."
  },
  {
    title: "Invalid Address",
    color: "blue",
    description: "Property addresses must include street name, number, city, region/state, postal code, and country. Coordinates are also recommended."
  }
];

const ErrorReportsPage = () => {
  const { isLoading: isAuthLoading } = useRequireAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getFilteredErrors = () => {
    let filtered = [...errorData];
    
    // Apply tab filtering
    if (activeTab === "today") {
      filtered = filtered.filter(error => error.date === "21/6/2023");
    } else if (activeTab === "older") {
      filtered = filtered.filter(error => error.date !== "21/6/2023");
    }
    
    // Apply search filtering
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(error => 
        error.id.toLowerCase().includes(query) ||
        error.errorType.toLowerCase().includes(query) ||
        error.description.toLowerCase().includes(query) ||
        error.file.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  };

  const getErrorBadgeClass = (errorClass: string) => {
    switch (errorClass) {
      case "warning":
        return "bg-orange-100 text-orange-700";
      case "error":
        return "bg-red-100 text-red-700";
      case "purple":
        return "bg-purple-100 text-purple-700";
      case "blue":
        return "bg-blue-100 text-blue-700";
      case "green":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getIconForFixGuide = (color: string) => {
    switch (color) {
      case "warning":
        return <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>;
      case "error":
        return <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>;
      case "purple":
        return <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>;
      case "blue":
        return <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>;
      default:
        return null;
    }
  };
  
  const filteredErrors = getFilteredErrors();

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-rea-snowgun-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-rea-snowgun-50">
      <Header toggleSidebar={toggleSidebar} isLoggedIn={true} showSearch={false} />
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
      <MainContent sidebarOpen={sidebarOpen}>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-rea-snowgun-800">Error Reports</h1>
            <p className="text-rea-snowgun-500">
              View and fix issues with your property listings
            </p>
          </div>
          <Button variant="outline" className="gap-2 mt-4 md:mt-0">
            <Download className="h-4 w-4" />
            Download Report
          </Button>
        </div>

        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={activeTab === "all" ? "default" : "outline"} 
              size="sm"
              onClick={() => setActiveTab("all")}
              className="rounded-full"
            >
              All Errors (7)
            </Button>
            <Button 
              variant={activeTab === "today" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("today")}
              className="rounded-full"
            >
              <Clock className="mr-1 h-3 w-3" />
              Today (4)
            </Button>
            <Button 
              variant={activeTab === "older" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab("older")}
              className="rounded-full"
            >
              Older (3)
            </Button>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-rea-snowgun-400" />
            <Input 
              placeholder="Search errors..." 
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-rea-snowgun-100 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-5 w-5 text-rea-snowgun-600" />
            <h2 className="text-xl font-semibold text-rea-snowgun-800">Listing Errors</h2>
          </div>
          <p className="text-rea-snowgun-500 mb-6">
            These listings have issues that need to be corrected before they can be published
          </p>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-rea-snowgun-200 text-left text-sm text-rea-snowgun-500">
                  <th className="pb-3 font-medium">Property ID</th>
                  <th className="pb-3 font-medium">Error Type</th>
                  <th className="pb-3 font-medium">Description</th>
                  <th className="pb-3 font-medium">File</th>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredErrors.map((error) => (
                  <tr key={error.id} className="border-b border-rea-snowgun-100 text-rea-snowgun-800">
                    <td className="py-3 font-medium">{error.id}</td>
                    <td className="py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getErrorBadgeClass(error.errorClass)}`}>
                        {error.errorType}
                      </span>
                    </td>
                    <td className="py-3 text-rea-snowgun-600 max-w-xs truncate">{error.description}</td>
                    <td className="py-3 text-rea-snowgun-600 flex items-center">
                      <FileText className="mr-2 h-4 w-4 text-rea-snowgun-400" />
                      {error.file}
                    </td>
                    <td className="py-3 text-rea-snowgun-600">{error.date}</td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" className="text-green-600 border-green-200 bg-green-50 hover:bg-green-100">
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Fix Issue
                        </Button>
                        <Button variant="ghost" size="sm" className="text-rea-snowgun-600 p-0 w-8">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-rea-snowgun-100">
          <h2 className="text-xl font-semibold text-rea-snowgun-800 mb-4">How to fix common errors</h2>
          <p className="text-rea-snowgun-500 mb-6">
            Follow these guidelines to correct the most frequent issues
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fixGuides.map((guide, index) => (
              <div key={index} className="border border-rea-snowgun-100 p-4 rounded-lg">
                <div className="flex items-center mb-2">
                  {getIconForFixGuide(guide.color)}
                  <h3 className="font-semibold text-rea-snowgun-800">{guide.title}</h3>
                </div>
                <p className="text-sm text-rea-snowgun-600">{guide.description}</p>
              </div>
            ))}
          </div>
        </div>
      </MainContent>
    </div>
  );
};

export default ErrorReportsPage;
