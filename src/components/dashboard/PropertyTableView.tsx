
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

// Sample data for the list view
const recentListingsData = [
  {
    id: 1,
    title: "Modern Apartment with Ocean View",
    address: "123 Seaside Ave, Miami Beach, FL",
    price: "$750,000",
    views: 342,
    interest: "High",
    type: "Apartment",
    date: "2023-07-15"
  },
  {
    id: 2,
    title: "Luxury Penthouse in Downtown",
    address: "500 Main St, New York, NY",
    price: "$1,850,000",
    views: 289,
    interest: "Medium",
    type: "Penthouse",
    date: "2023-07-12"
  },
  {
    id: 3,
    title: "Beachfront Villa with Private Pool",
    address: "78 Shoreline Dr, Malibu, CA",
    price: "$3,200,000",
    views: 419,
    interest: "Very High",
    type: "House",
    date: "2023-07-10"
  }
];

const PropertyTableView = () => {
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Property</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Interest</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Date Added</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentListingsData.map((listing) => (
              <TableRow key={listing.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{listing.title}</div>
                    <div className="text-xs text-gray-500">{listing.address}</div>
                  </div>
                </TableCell>
                <TableCell>{listing.price}</TableCell>
                <TableCell>{listing.views}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    listing.interest === 'Very High' 
                      ? 'bg-green-100 text-green-800' 
                      : listing.interest === 'High'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {listing.interest}
                  </span>
                </TableCell>
                <TableCell>{listing.type}</TableCell>
                <TableCell>{new Date(listing.date).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default PropertyTableView;
