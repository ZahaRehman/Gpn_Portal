
import { Building, Flag, TrendingUp, Upload } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import { useListingsCount } from "@/hooks/useListingsCount";

const StatCardGrid = () => {
  const { data: listingsCount, isLoading: isLoadingListings } = useListingsCount();
  
  // Use the actual count or show "..." while loading
  const activeListings = isLoadingListings ? "..." : listingsCount?.toString() || "0";
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <StatCard 
        title="Active Listings" 
        value={activeListings}
        trend="+12%" 
        trendDirection="up"
        description="From last month" 
        icon={Building}
        iconColor="text-blue-500"
        iconBg="bg-blue-50"
      />
      <StatCard 
        title="Total Views" 
        value="18,421" 
        trend="+8.2%" 
        trendDirection="up"
        description="From last month" 
        icon={TrendingUp}
        iconColor="text-emerald-500"
        iconBg="bg-emerald-50"
      />
      <StatCard 
        title="Pending Uploads" 
        value="3" 
        trend="No change" 
        trendDirection="neutral"
        description="From last upload" 
        icon={Upload}
        iconColor="text-amber-500"
        iconBg="bg-amber-50"
      />
      <StatCard 
        title="Error Reports" 
        value="2" 
        trend="-5" 
        trendDirection="down"
        description="From last week" 
        icon={Flag}
        iconColor="text-rea-red"
        iconBg="bg-red-50"
      />
    </div>
  );
};

export default StatCardGrid;
