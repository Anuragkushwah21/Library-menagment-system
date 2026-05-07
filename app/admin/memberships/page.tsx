'use client';

import { useEffect, useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ColumnDef } from '@tanstack/react-table';
import { Mail } from 'lucide-react';
import { toast } from 'react-toastify';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type PaymentStatus = 'paid' | 'unpaid' | 'pending';
type MembershipStatus = 'active' | 'inactive' | 'expired';

interface StudentRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  paymentStatus: PaymentStatus;
  membershipStatus: MembershipStatus;
  membershipEndDate: string; // ISO string from API
  createdAt: string;
}

const columns: ColumnDef<StudentRow>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'membershipEndDate',
    header: 'Membership Expires',
    cell: ({ row }) => {
      const dateStr = row.getValue('membershipEndDate') as string;
      if (!dateStr) return '-';

      const expiryDate = new Date(dateStr);
      const today = new Date();
      const diffMs = expiryDate.getTime() - today.getTime();
      const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      let color = 'bg-green-100 text-green-800';
      if (daysLeft <= 30) color = 'bg-red-100 text-red-800';
      else if (daysLeft <= 60) color = 'bg-yellow-100 text-yellow-800';

      return (
        <div className="space-y-1">
          <p className="font-medium">{expiryDate.toLocaleDateString()}</p>
          <Badge className={color}>
            {daysLeft > 0 ? `${daysLeft} days left` : 'Expired'}
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: 'paymentStatus',
    header: 'Payment Status',
    cell: ({ row }) => {
      const status = row.getValue('paymentStatus') as string;
      const colorMap: Record<string, string> = {
        paid: 'bg-green-100 text-green-800',
        pending: 'bg-yellow-100 text-yellow-800',
        unpaid: 'bg-red-100 text-red-800',
      };
      const classes = colorMap[status] || 'bg-gray-100 text-gray-800';
      return (
        <Badge className={classes}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </Badge>
      );
    },
  },
];

export default function MembershipsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedMember, setSelectedMember] = useState<StudentRow | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const res = await fetch('/api/students', { cache: 'no-store' });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Failed to load students.');
        return;
      }

      setStudents(data.data || []);
    } catch (error) {
      console.error('[MembershipsPage] fetch error:', error);
      toast.error('Something went wrong while loading memberships.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Filter only paid members on frontend
  const paidMembers = useMemo(
    () => students.filter((s) => s.paymentStatus === 'paid'),
    [students]
  );

  const handleSendReminder = (member: StudentRow) => {
    setSelectedMember(member);
    setIsDialogOpen(true);
  };

  const handleConfirmSend = async () => {
    try {
      const res = await fetch('/api/send-reminders', {
        method: 'POST',
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Failed to send reminders.');
        return;
      }

      toast.success(`Sent ${data.details?.sentCount ?? 0} reminder(s).`);
    } catch (error) {
      console.error('[Memberships] reminder error:', error);
      toast.error('Failed to send reminders.');
    } finally {
      setIsDialogOpen(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Memberships</h1>
          <p className="text-muted-foreground">
            Manage paid memberships and send renewal reminders
          </p>
        </div>

        <DataTable
          columns={[
            ...columns,
            {
              id: 'actions',
              header: 'Actions',
              cell: ({ row }) => {
                const member = row.original;
                return (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSendReminder(member)}
                      >
                        <Mail className="mr-2 h-4 w-4" />
                        {/* Send Reminder */}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Send renewal reminder email to this member.</p>
                    </TooltipContent>
                  </Tooltip>
                );
              },
            },
          ]}
          data={paidMembers}
          // isLoading={loading}
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Renewal Reminder</DialogTitle>
              <DialogDescription>
                This will send an email reminder to the selected member about
                their upcoming membership expiry.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {selectedMember && (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">Member</p>
                    <p className="font-medium">{selectedMember.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedMember.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Membership Expires
                    </p>
                    <p className="font-medium">
                      {new Date(
                        selectedMember.membershipEndDate
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </>
              )}
              <Button onClick={handleConfirmSend} className="w-full">
                <Mail className="mr-2 h-4 w-4" />
                Send Email Reminder
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}