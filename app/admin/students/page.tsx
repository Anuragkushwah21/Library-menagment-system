'use client';

import { useEffect, useMemo, useState } from 'react';
import { DataTable } from '@/components/admin/data-table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { toast } from 'react-toastify';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Pencil, Trash2 } from 'lucide-react';

type PaymentStatus = 'paid' | 'unpaid' | 'pending';
type MembershipStatus = 'active' | 'inactive' | 'expired';

interface StudentRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  paymentStatus: PaymentStatus;
  membershipStatus: MembershipStatus;
  membershipEndDate: string;
  createdAt: string;
  seatNumber?: string;
}

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    phone: string;
    paymentStatus: PaymentStatus;
    membershipEndDate: string;
    seatNumber: string;
  }>({
    name: '',
    phone: '',
    paymentStatus: 'unpaid',
    membershipEndDate: '',
    seatNumber: '',
  });

  const fetchStudents = async (search?: string) => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (search) params.set('search', search);

      const res = await fetch(`/api/students?${params.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Failed to load students.');
        return;
      }

      setStudents(data.data || []);
    } catch (error) {
      console.error('[StudentsPage] fetch error:', error);
      toast.error('Something went wrong while loading students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    fetchStudents(value);
  };

  const handleDeleteStudent = async (student: StudentRow) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`/api/students/${student._id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Failed to delete student.');
        return;
      }

      toast.success(`${student.name} has been removed.`);

      setStudents((prev) => prev.filter((s) => s._id !== student._id));
    } catch (error) {
      console.error('[StudentsPage] delete error:', error);
      toast.error('Something went wrong while deleting student.');
    }
  };

  const updateStudent = async (
    id: string,
    payload: {
      name?: string;
      phone?: string;
      paymentStatus?: PaymentStatus;
      membershipEndDate?: string;
      seatNumber?: number | null;
    }
  ) => {
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Failed to update student.');
        return;
      }

      toast.success('Student updated successfully.');
      setEditingId(null);
      await fetchStudents(searchTerm || undefined);
    } catch (error) {
      console.error('[StudentsPage] update error:', error);
      toast.error('Something went wrong while updating student.');
    }
  };

  const startEdit = (student: StudentRow) => {
    setEditingId(student._id);
    setEditForm({
      name: student.name,
      phone: student.phone,
      paymentStatus: student.paymentStatus,
      membershipEndDate: student.membershipEndDate?.slice(0, 10) || '',
      seatNumber: student.seatNumber ? String(student.seatNumber) : '',
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleEditChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSave = async (student: StudentRow) => {
    if (!editForm.name.trim() || !editForm.phone.trim()) {
      toast.error('Name and phone are required.');
      return;
    }

    if (
      !['paid', 'unpaid', 'pending'].includes(
        editForm.paymentStatus as PaymentStatus
      )
    ) {
      toast.error('Invalid payment status.');
      return;
    }

    const payload: {
      name?: string;
      phone?: string;
      paymentStatus?: PaymentStatus;
      membershipEndDate?: string;
      seatNumber?: number | null;
    } = {
      name: editForm.name.trim(),
      phone: editForm.phone.trim(),
      paymentStatus: editForm.paymentStatus,
    };

    if (editForm.membershipEndDate) {
      payload.membershipEndDate = editForm.membershipEndDate;
    }

    if (editForm.seatNumber) {
      const seatNum = Number(editForm.seatNumber);
      if (Number.isNaN(seatNum) || seatNum <= 0) {
        toast.error('Seat number must be a positive number.');
        return;
      }
      payload.seatNumber = seatNum;
    } else {
      payload.seatNumber = null;
    }

    await updateStudent(student._id, payload);
  };

  const columns: ColumnDef<StudentRow>[] = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
      },
      {
        accessorKey: 'email',
        header: 'Email',
      },
      {
        accessorKey: 'seatNumber',
        header: 'Seat',
        cell: ({ row }) => {
          const seat = row.getValue('seatNumber') as string | undefined;
          if (!seat) {
            return (
              <span className="text-xs text-muted-foreground">
                Not assigned
              </span>
            );
          }
          return (
            <Badge className="bg-blue-100 text-blue-800">
              Seat {seat}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'membershipStatus',
        header: 'Status',
        cell: ({ row }) => {
          const status = row.getValue('membershipStatus') as string;
          const colorMap: Record<string, string> = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
            expired: 'bg-red-100 text-red-800',
          };
          const classes = colorMap[status] || 'bg-gray-100 text-gray-800';
          return (
            <Badge className={classes}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'membershipEndDate',
        header: 'End Date',
        cell: ({ row }) => {
          const value = row.getValue('membershipEndDate') as string;
          if (!value) return '-';
          const date = new Date(value);
          return date.toLocaleDateString();
        },
      },
      {
        accessorKey: 'paymentStatus',
        header: 'Payment',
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
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const student = row.original;
          const isEditing = editingId === student._id;

          return (
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditSave(student)}
                  >
                    Save
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={cancelEdit}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(student)}
                      >
                        <Pencil className="mr-1 h-4 w-4" />
                        {/* Edit */}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Edit this student&apos;s details.</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteStudent(student)}
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        {/* Delete */}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Delete this student permanently.</p>
                    </TooltipContent>
                  </Tooltip>
                </>
              )}
            </div>
          );
        },
      },
    ],
    [editingId, editForm]
  );
  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">All Students</h1>
            <p className="text-muted-foreground">
              Manage and view all student records
            </p>
          </div>
          <Link href="/admin/add-student">
            <Button>Add Student</Button>
          </Link>
        </div>

        <div className="w-full max-w-sm">
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        {editingId && (
          <div className="border rounded-lg p-4 space-y-3 bg-slate-50">
            <h2 className="text-lg font-semibold">Edit student</h2>
            <div className="grid gap-3 md:grid-cols-4">
              <div className="space-y-1">
                <label className="text-sm font-medium">Name</label>
                <Input
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Phone</label>
                <Input
                  name="phone"
                  value={editForm.phone}
                  onChange={handleEditChange}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Membership end</label>
                <Input
                  name="membershipEndDate"
                  type="date"
                  value={editForm.membershipEndDate}
                  onChange={handleEditChange}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Seat number</label>
                <Input
                  name="seatNumber"
                  placeholder="e.g. 12"
                  value={editForm.seatNumber}
                  onChange={handleEditChange}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Payment status</label>
                <select
                  name="paymentStatus"
                  value={editForm.paymentStatus}
                  onChange={handleEditChange}
                  className="border rounded-md h-9 px-2 text-sm"
                >
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                size="sm"
                onClick={() => {
                  const student = students.find((s) => s._id === editingId);
                  if (student) handleEditSave(student);
                }}
              >
                Save
              </Button>
              <Button size="sm" variant="ghost" onClick={cancelEdit}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        <DataTable
          columns={columns}
          data={students}
        // isLoading={loading}
        />
      </div>
    </TooltipProvider>
  );
}