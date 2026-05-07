export interface Student {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: 'active' | 'inactive' | 'suspended';
  joinDate: string;
  membershipEndDate?: string;
  paymentStatus: 'paid' | 'pending' | 'overdue';
}

export interface Seat {
  id: string;
  seatNumber: string;
  status: 'available' | 'reserved' | 'occupied';
  assignedTo?: string;
  reservedUntil?: string;
}

export interface Book {
  id: string;
  title: string;
  isbn: string;
  issuedTo: string;
  issueDate: string;
  dueDate: string;
  status: 'issued' | 'returned' | 'overdue';
}

// Mock Students Data
export const mockStudents: Student[] = [
  {
    id: '1',
    name: 'Anurag Kumar',
    email: 'anurag@email.com',
    phone: '+91 9876543210',
    status: 'active',
    joinDate: '2024-01-15',
    membershipEndDate: '2025-01-15',
    paymentStatus: 'paid',
  },
  {
    id: '2',
    name: 'Priya Sharma',
    email: 'priya@email.com',
    phone: '+91 9876543211',
    status: 'active',
    joinDate: '2024-02-20',
    membershipEndDate: '2025-02-20',
    paymentStatus: 'paid',
  },
  {
    id: '3',
    name: 'Rajesh Patel',
    email: 'rajesh@email.com',
    phone: '+91 9876543212',
    status: 'active',
    joinDate: '2024-03-10',
    membershipEndDate: '2024-12-10',
    paymentStatus: 'pending',
  },
  {
    id: '4',
    name: 'Sneha Verma',
    email: 'sneha@email.com',
    phone: '+91 9876543213',
    status: 'active',
    joinDate: '2024-01-05',
    membershipEndDate: '2024-11-05',
    paymentStatus: 'overdue',
  },
  {
    id: '5',
    name: 'Amit Singh',
    email: 'amit@email.com',
    phone: '+91 9876543214',
    status: 'inactive',
    joinDate: '2023-12-01',
    membershipEndDate: '2024-06-01',
    paymentStatus: 'pending',
  },
  {
    id: '6',
    name: 'Deepak Gupta',
    email: 'deepak@email.com',
    phone: '+91 9876543215',
    status: 'active',
    joinDate: '2024-04-15',
    membershipEndDate: '2025-04-15',
    paymentStatus: 'paid',
  },
  {
    id: '7',
    name: 'Neha Arora',
    email: 'neha@email.com',
    phone: '+91 9876543216',
    status: 'active',
    joinDate: '2024-05-20',
    membershipEndDate: '2025-05-20',
    paymentStatus: 'paid',
  },
  {
    id: '8',
    name: 'Vikram Reddy',
    email: 'vikram@email.com',
    phone: '+91 9876543217',
    status: 'suspended',
    joinDate: '2024-02-10',
    membershipEndDate: '2025-02-10',
    paymentStatus: 'overdue',
  },
];

// Mock Seats Data
export const mockSeats: Seat[] = [
  {
    id: '1',
    seatNumber: 'A-01',
    status: 'occupied',
    assignedTo: 'Anurag Kumar',
  },
  {
    id: '2',
    seatNumber: 'A-02',
    status: 'occupied',
    assignedTo: 'Priya Sharma',
  },
  {
    id: '3',
    seatNumber: 'A-03',
    status: 'available',
  },
  {
    id: '4',
    seatNumber: 'A-04',
    status: 'reserved',
    assignedTo: 'Rajesh Patel',
    reservedUntil: '2024-12-15',
  },
  {
    id: '5',
    seatNumber: 'B-01',
    status: 'occupied',
    assignedTo: 'Sneha Verma',
  },
  {
    id: '6',
    seatNumber: 'B-02',
    status: 'available',
  },
  {
    id: '7',
    seatNumber: 'B-03',
    status: 'occupied',
    assignedTo: 'Deepak Gupta',
  },
  {
    id: '8',
    seatNumber: 'B-04',
    status: 'available',
  },
];

// Mock Books Data
export const mockBooks: Book[] = [
  {
    id: '1',
    title: 'The Great Gatsby',
    isbn: '978-0-7432-7356-5',
    issuedTo: 'Anurag Kumar',
    issueDate: '2024-11-01',
    dueDate: '2024-11-15',
    status: 'issued',
  },
  {
    id: '2',
    title: 'To Kill a Mockingbird',
    isbn: '978-0-06-112008-4',
    issuedTo: 'Priya Sharma',
    issueDate: '2024-10-20',
    dueDate: '2024-11-03',
    status: 'overdue',
  },
  {
    id: '3',
    title: '1984',
    isbn: '978-0-452-26059-5',
    issuedTo: 'Rajesh Patel',
    issueDate: '2024-11-05',
    dueDate: '2024-11-19',
    status: 'issued',
  },
  {
    id: '4',
    title: 'Pride and Prejudice',
    isbn: '978-0-14-143951-8',
    issuedTo: 'Sneha Verma',
    issueDate: '2024-09-15',
    dueDate: '2024-10-01',
    status: 'returned',
  },
  {
    id: '5',
    title: 'The Catcher in the Rye',
    isbn: '978-0-316-76948-0',
    issuedTo: 'Deepak Gupta',
    issueDate: '2024-11-08',
    dueDate: '2024-11-22',
    status: 'issued',
  },
];

// Get dashboard stats
export function getDashboardStats() {
  const totalStudents = mockStudents.length;
  const paidMembers = mockStudents.filter(
    (s) => s.paymentStatus === 'paid'
  ).length;
  const occupiedSeats = mockSeats.filter((s) => s.status === 'occupied').length;
  const booksIssued = mockBooks.filter((b) => b.status === 'issued').length;

  return {
    totalStudents,
    paidMembers,
    seatsAvailable: mockSeats.length - occupiedSeats,
    booksIssued,
  };
}

// Get recent activity
export function getRecentActivity() {
  return [
    {
      id: '1',
      type: 'student_join',
      description: 'Neha Arora joined the library',
      timestamp: '2024-11-08 10:30',
    },
    {
      id: '2',
      type: 'book_issued',
      description: 'Deepak Gupta issued "The Catcher in the Rye"',
      timestamp: '2024-11-08 09:15',
    },
    {
      id: '3',
      type: 'payment_received',
      description: 'Payment received from Anurag Kumar',
      timestamp: '2024-11-07 14:45',
    },
    {
      id: '4',
      type: 'overdue_book',
      description: 'Priya Sharma has overdue book "To Kill a Mockingbird"',
      timestamp: '2024-11-07 08:00',
    },
    {
      id: '5',
      type: 'seat_reserved',
      description: 'Seat A-04 reserved by Rajesh Patel',
      timestamp: '2024-11-06 16:20',
    },
  ];
}

// Get student chart data
export function getStudentChartData() {
  return [
    { month: 'Jan', students: 25, paid: 20 },
    { month: 'Feb', students: 35, paid: 28 },
    { month: 'Mar', students: 45, paid: 36 },
    { month: 'Apr', students: 52, paid: 42 },
    { month: 'May', students: 60, paid: 48 },
    { month: 'Jun', students: 68, paid: 54 },
    { month: 'Jul', students: 72, paid: 58 },
    { month: 'Aug', students: 78, paid: 63 },
    { month: 'Sep', students: 82, paid: 66 },
    { month: 'Oct', students: 85, paid: 70 },
    { month: 'Nov', students: 88, paid: 72 },
  ];
}

// Get payment status data
export function getPaymentStatusData() {
  return [
    { name: 'Paid', value: mockStudents.filter((s) => s.paymentStatus === 'paid').length, fill: '#10b981' },
    { name: 'Pending', value: mockStudents.filter((s) => s.paymentStatus === 'pending').length, fill: '#f59e0b' },
    { name: 'Overdue', value: mockStudents.filter((s) => s.paymentStatus === 'overdue').length, fill: '#ef4444' },
  ];
}
