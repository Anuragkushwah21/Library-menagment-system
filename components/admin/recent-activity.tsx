import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
}

interface RecentActivityProps {
  activities: Activity[];
}

const typeColors: Record<string, string> = {
  student_join: 'bg-blue-100 text-blue-800',
  book_issued: 'bg-green-100 text-green-800',
  payment_received: 'bg-purple-100 text-purple-800',
  overdue_book: 'bg-red-100 text-red-800',
  seat_reserved: 'bg-yellow-100 text-yellow-800',
};

const typeLabels: Record<string, string> = {
  student_join: 'Student Join',
  book_issued: 'Book Issued',
  payment_received: 'Payment',
  overdue_book: 'Overdue Book',
  seat_reserved: 'Seat Reserved',
};

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between py-3 border-b last:border-b-0"
            >
              <div className="flex items-center space-x-4">
                <Badge className={typeColors[activity.type] || 'bg-gray-100 text-gray-800'}>
                  {typeLabels[activity.type] || activity.type}
                </Badge>
                <div>
                  <p className="font-medium">{activity.description}</p>
                  <p className="text-sm text-muted-foreground">{activity.timestamp}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
