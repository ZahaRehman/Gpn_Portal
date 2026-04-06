
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const chartData = [
  { name: "Jan", value: 42 },
  { name: "Feb", value: 53 },
  { name: "Mar", value: 47 },
  { name: "Apr", value: 63 },
  { name: "May", value: 58 },
  { name: "Jun", value: 72 },
  { name: "Jul", value: 87 },
];

const PerformanceChart = () => {
  return (
    <Card className="lg:col-span-2 overflow-hidden hover-scale">
      <CardHeader>
        <CardTitle>Listing Performance</CardTitle>
        <CardDescription>Total views of your properties over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E4002B" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#E4002B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="name" 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8895A7' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#8895A7' }}
                width={30}
              />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F3F5" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#E4002B"
                fillOpacity={1}
                fill="url(#colorValue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default PerformanceChart;
