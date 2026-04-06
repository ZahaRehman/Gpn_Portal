
import { Building, BarChart3, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const QuickActions = () => {
  return (
    <Card className="overflow-hidden hover-scale">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Frequently used actions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Button variant="outline" className="w-full justify-start gap-2 py-6 hover:border-rea-red hover:text-rea-red">
            <Upload className="h-5 w-5" />
            Upload New Feed
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2 py-6 hover:border-rea-red hover:text-rea-red">
            <Building className="h-5 w-5" />
            Add New Property
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2 py-6 hover:border-rea-red hover:text-rea-red">
            <BarChart3 className="h-5 w-5" />
            View Analytics
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActions;
