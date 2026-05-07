'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface StudentChartProps {
  data: Array<{
    month: string;
    students: number;
    paid: number;
  }>;
}

export function StudentChart({ data }: StudentChartProps) {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Student Growth</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="students"
              stroke="#3b82f6"
              dot={{ fill: '#3b82f6' }}
              name="Total Students"
            />
            <Line
              type="monotone"
              dataKey="paid"
              stroke="#10b981"
              dot={{ fill: '#10b981' }}
              name="Paid Members"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
