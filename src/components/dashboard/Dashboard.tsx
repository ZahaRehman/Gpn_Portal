
import DashboardHeader from "./DashboardHeader";
import StatCardGrid from "./StatCardGrid";
import PerformanceChart from "./PerformanceChart";
import QuickActions from "./QuickActions";
import PropertiesSection from "./PropertiesSection";

export const Dashboard = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      <DashboardHeader />
      <StatCardGrid />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PerformanceChart />
        <QuickActions />
      </div>

      <PropertiesSection />
    </div>
  );
};

export default Dashboard;
