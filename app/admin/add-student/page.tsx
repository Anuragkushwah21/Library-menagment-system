'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'react-toastify';

type PaymentStatus = 'paid' | 'unpaid' | 'pending';
type SeatStatus = 'available' | 'reserved' | 'occupied';

interface Seat {
  _id: string;
  seatNumber: number;
  status: SeatStatus;
}

interface Student {
  _id: string;
  name: string;
  email: string;
  phone: string;
}

export default function AddStudentPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    membershipStartDate: '',
    membershipEndDate: '',
    paymentStatus: 'unpaid' as PaymentStatus,
    address: '',
  });

  const [isLoading, setIsLoading] = useState(false);

  const [availableSeats, setAvailableSeats] = useState<Seat[]>([]);
  const [seatLoading, setSeatLoading] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePaymentStatusChange = (value: string) => {
    setFormData((prev) => ({ ...prev, paymentStatus: value as PaymentStatus }));
  };

  const handleSeatChange = (value: string) => {
    setSelectedSeat(value);
  };

  const fetchAvailableSeats = async () => {
    try {
      setSeatLoading(true);
      const res = await fetch('/api/seats/available');
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Failed to load available seats.');
        return;
      }

      setAvailableSeats(data.data || []);
    } catch (error) {
      console.error('[AddStudent] seats fetch error:', error);
      toast.error('Something went wrong while loading seats.');
    } finally {
      setSeatLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailableSeats();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.email ||
      !formData.phone ||
      !formData.membershipStartDate ||
      !formData.membershipEndDate
    ) {
      toast.error(
        'Name, email, phone, membership start and end date are required.'
      );
      return;
    }

    setIsLoading(true);

    try {
      // 1. Create student
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.success) {
        toast.error(data.error || 'Failed to add student.');
        return;
      }

      const createdStudent: Student = data.data;

      // 2. Reserve seat if selected
      if (selectedSeat) {
        const seatNumber = Number(selectedSeat);

        try {
          const reserveRes = await fetch('/api/seats/reserve', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              seatNumber,
              studentId: createdStudent._id,
            }),
          });

          const reserveData = await reserveRes
            .json()
            .catch(() => ({} as any));

          if (!reserveRes.ok || !reserveData.success) {
            toast.error(
              reserveData.error || 'Failed to reserve selected seat.'
            );
          } else {
            toast.success(
              `Student ${createdStudent.name} added and seat ${seatNumber} reserved.`
            );
          }
        } catch (err) {
          console.error('[AddStudent] reserve error:', err);
          toast.error('Something went wrong while reserving seat.');
        }
      } else {
        toast.success(
          `Student ${createdStudent.name} has been added successfully.`
        );
      }

      // Reset
      setFormData({
        name: '',
        email: '',
        phone: '',
        membershipStartDate: '',
        membershipEndDate: '',
        paymentStatus: 'unpaid',
        address: '',
      });
      setSelectedSeat('');
      fetchAvailableSeats();
    } catch (error) {
      console.error('[AddStudent] error:', error);
      toast.error('Something went wrong while adding student.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Add Student</h1>
        <p className="text-muted-foreground">
          Add a new student and optionally assign an available seat
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Student Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name *</label>
              <Input
                name="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address *</label>
              <Input
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone Number *</label>
              <Input
                name="phone"
                placeholder="+91 9876543210"
                value={formData.phone}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            {/* Address */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Address (optional)</label>
              <Input
                name="address"
                placeholder="Full address"
                value={formData.address}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>

            {/* Membership Start Date */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Membership Start Date *
              </label>
              <Input
                name="membershipStartDate"
                type="date"
                value={formData.membershipStartDate}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            {/* Membership End Date */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Membership End Date *
              </label>
              <Input
                name="membershipEndDate"
                type="date"
                value={formData.membershipEndDate}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>

            {/* Payment Status */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Status</label>
              <Select
                value={formData.paymentStatus}
                onValueChange={handlePaymentStatusChange}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Assign Seat */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Assign Seat (optional)
              </label>
              <Select
                value={selectedSeat}
                onValueChange={handleSeatChange}
                disabled={isLoading || seatLoading}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      seatLoading
                        ? 'Loading seats...'
                        : availableSeats.length === 0
                        ? 'No available seats'
                        : 'Select seat'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {availableSeats.map((seat) => (
                    <SelectItem
                      key={seat._id}
                      value={String(seat.seatNumber)}
                    >
                      Seat {seat.seatNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Only currently available seats are shown here.
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Add Student'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}