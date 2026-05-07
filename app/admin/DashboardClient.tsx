'use client';

import { useEffect, useState } from 'react';
import { StatCard } from '@/components/admin/stat-card';
import { StudentChart } from '@/components/admin/student-chart';
import { PaymentChart } from '@/components/admin/payment-chart';
import { RecentActivity } from '@/components/admin/recent-activity';
import { Users, CreditCard, Armchair, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type StatData = {
  totalStudents: number;
  paidMembers: number;
  seatsAvailable: number;
  booksIssued: number;
};

type StudentChartPoint = {
  month: string;
  students: number;
  paid: number;
};

type PaymentPoint = {
  name: string;
  value: number;
  fill: string;
};

type ActivityItem = {
  id: string;
  type:
    | 'student_join'
    | 'book_issued'
    | 'payment_received'
    | 'overdue_book'
    | 'seat_reserved';
  description: string;
  timestamp: string;
};

export default function DashboardClient() {
  const { toast } = useToast();

  const [stats, setStats] = useState<StatData | null>(null);
  const [studentData, setStudentData] = useState<StudentChartPoint[]>([]);
  const [paymentData, setPaymentData] = useState<PaymentPoint[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/dashboard', { cache: 'no-store' });
      const json = await res.json().catch(() => ({} as any));

      // Debugging ke liye chaaho to:
      // console.log('API /api/dashboard json:', json);

      if (!res.ok || !json?.success) {
        toast({
          title: 'Error',
          description: json?.error || 'Failed to load dashboard data.',
          variant: 'destructive',
        });
        return;
      }

      setStats(json.data.stats as StatData);
      setStudentData(json.data.studentChart || []);
      setPaymentData(json.data.paymentChart || []);
      setActivities(json.data.activities || []);
    } catch (error) {
      console.error('[Dashboard] fetch error:', error);
      toast({
        title: 'Error',
        description: 'Something went wrong while loading dashboard.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading && !stats) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Loading dashboard data...
        </p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Unable to load dashboard data.
        </p>
        <button
          className="px-4 py-2 text-sm rounded bg-primary text-primary-foreground"
          onClick={fetchDashboard}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to the library management dashboard
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon={<Users className="w-5 h-5" />}
          color="bg-blue-500"
        />
        <StatCard
          title="Paid Members"
          value={stats.paidMembers}
          icon={<CreditCard className="w-5 h-5" />}
          color="bg-green-500"
        />
         <StatCard
          title="Total Seats"
          value={stats.seatsAvailable}
          icon={<Armchair className="w-5 h-5" />}
          color="bg-purple-500"
        />
        <StatCard
          title="Books Issued"
          value={stats.booksIssued}
          icon={<BookOpen className="w-5 h-5" />}
          color="bg-orange-500"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StudentChart data={studentData} />
        <PaymentChart data={paymentData} />
      </div>

      {/* Recent Activity */}
      <RecentActivity activities={activities} />
    </div>
  );
}