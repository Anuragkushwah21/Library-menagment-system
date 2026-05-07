'use client';

import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'react-toastify';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { CheckCircle2, Trash2 } from 'lucide-react';

type BookStatus = 'issued' | 'returned' | 'overdue' | 'available';
type MembershipStatus = 'active' | 'inactive' | 'expired';

interface Book {
  _id: string;
  title: string;
  author: string;
  isbn?: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  issuedDate?: string | null;
  dueDate?: string | null;
  status?: BookStatus;
  notes?: string;
}

interface Student {
  _id: string;
  name: string;
  email: string;
  membershipStatus?: MembershipStatus;
}

const statusColors: Partial<Record<BookStatus, string>> = {
  issued: 'bg-blue-100 text-blue-800',
  returned: 'bg-green-100 text-green-800',
  overdue: 'bg-red-100 text-red-800',
};

function safeDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString();
}

export default function BooksPage() {
  const [filterStatus, setFilterStatus] = useState<'all' | BookStatus>('all');
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);

  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  // Issue form state
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookIsbn, setBookIsbn] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [issuing, setIssuing] = useState(false);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/books', { cache: 'no-store' });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data?.success) {
        toast.error(data?.error || 'Failed to load books.');
        return;
      }

      setBooks(Array.isArray(data.data) ? (data.data as Book[]) : []);
    } catch (error) {
      console.error('[BooksPage] fetch error:', error);
      toast.error('Something went wrong while loading books.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      setStudentsLoading(true);
      const res = await fetch('/api/students', { cache: 'no-store' });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data?.success) {
        toast.error(data?.error || 'Failed to load students.');
        return;
      }

      setStudents(Array.isArray(data.data) ? (data.data as Student[]) : []);
    } catch (error) {
      console.error('[BooksPage] students fetch error:', error);
      toast.error('Something went wrong while loading students.');
    } finally {
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
    fetchStudents();
  }, []);

  const activeStudents = useMemo(
    () =>
      students.filter((s) => (s.membershipStatus ?? 'active') === 'active'),
    [students]
  );

  const filteredBooks = useMemo(
    () =>
      books.filter((book) => {
        const status: BookStatus = book.status ?? 'issued';
        if (filterStatus === 'all') return true;
        return status === filterStatus;
      }),
    [books, filterStatus]
  );

  const stats = useMemo(() => {
    const safe = (b: Book): BookStatus => b.status ?? 'issued';
    return {
      issued: books.filter((b) => safe(b) === 'issued').length,
      returned: books.filter((b) => safe(b) === 'returned').length,
      overdue: books.filter((b) => safe(b) === 'overdue').length,
    };
  }, [books]);

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudentId || !bookTitle.trim() || !bookAuthor.trim()) {
      toast.error('Student, book title and author are required.');
      return;
    }

    setIssuing(true);

    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bookTitle.trim(),
          author: bookAuthor.trim(),
          isbn: bookIsbn.trim() || undefined,
          studentId: selectedStudentId,
          dueDate: dueDate || undefined,
          notes: notes || undefined,
        }),
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data?.success) {
        toast.error(data?.error || 'Failed to issue book.');
        return;
      }

      toast.success('Book has been issued successfully.');

      setSelectedStudentId('');
      setBookTitle('');
      setBookAuthor('');
      setBookIsbn('');
      setDueDate('');
      setNotes('');

      fetchBooks();
    } catch (error) {
      console.error('[BooksPage] issue error:', error);
      toast.error('Something went wrong while issuing book.');
    } finally {
      setIssuing(false);
    }
  };

  const handleUpdateBookStatus = async (
    bookId: string,
    newStatus: BookStatus
  ) => {
    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data?.success) {
        toast.error(data?.error || 'Failed to update book.');
        return;
      }

      toast.success(`Book status changed to ${newStatus}.`);

      fetchBooks();
    } catch (error) {
      console.error('[BooksPage] update status error:', error);
      toast.error('Something went wrong while updating book.');
    }
  };

  const handleDeleteBook = async (bookId: string, title: string) => {
    if (!confirm(`Delete book "${title}"? This cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE',
      });

      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data?.success) {
        toast.error(data?.error || 'Failed to delete book.');
        return;
      }

      toast.success(`"${title}" deleted successfully.`);

      fetchBooks();
    } catch (error) {
      console.error('[BooksPage] delete error:', error);
      toast.error('Something went wrong while deleting book.');
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Books Issue &amp; Return</h1>
          <p className="text-muted-foreground">
            Track book issuance and returns
          </p>
        </div>

        {/* Issue Book form */}
        <Card>
          <CardHeader>
            <CardTitle>Issue Book (Physical)</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleIssueBook}
              className="grid gap-4 md:grid-cols-4 items-end"
            >
              <div className="space-y-2 md:col-span-1">
                <label className="text-sm font-medium">Student (active)</label>
                <Select
                  value={selectedStudentId}
                  onValueChange={setSelectedStudentId}
                  disabled={studentsLoading}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        studentsLoading
                          ? 'Loading students...'
                          : activeStudents.length === 0
                          ? 'No active students'
                          : 'Select student'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {activeStudents.map((student) => (
                      <SelectItem key={student._id} value={student._id}>
                        {student.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-1">
                <label className="text-sm font-medium">Book title</label>
                <Input
                  placeholder="Enter physical book name"
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2 md:col-span-1">
                <label className="text-sm font-medium">Author</label>
                <Input
                  placeholder="Enter author name"
                  value={bookAuthor}
                  onChange={(e) => setBookAuthor(e.target.value)}
                />
              </div>

              <div className="space-y-2 md:col-span-1">
                <label className="text-sm font-medium">ISBN (optional)</label>
                <Input
                  placeholder="Enter ISBN if available"
                  value={bookIsbn}
                  onChange={(e) => setBookIsbn(e.target.value)}
                />
              </div>

              <div className="space-y-2 md:col-span-1">
                <label className="text-sm font-medium">
                  Due date (optional)
                </label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty for default 14 days.
                </p>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Notes (optional)</label>
                <Input
                  placeholder="Any remarks about this issue"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="md:col-span-1">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={issuing || activeStudents.length === 0}
                >
                  {issuing ? 'Issuing...' : 'Issue Book'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Books Issued
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.issued}</div>
              <p className="text-xs text-muted-foreground">
                Currently issued
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Books Returned
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.returned}</div>
              <p className="text-xs text-muted-foreground">
                Returned to library
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Overdue Books
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.overdue}</div>
              <p className="text-xs text-muted-foreground">
                Action required
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="w-full max-w-xs">
          <Select
            value={filterStatus}
            onValueChange={(val) =>
              setFilterStatus(val as 'all' | BookStatus)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Books</SelectItem>
              <SelectItem value="issued">Issued</SelectItem>
              <SelectItem value="returned">Returned</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Books Table */}
        <Card>
          <CardHeader>
            <CardTitle>Book Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>ISBN</TableHead>
                    <TableHead>Issued To</TableHead>
                    <TableHead>Issue Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBooks.map((book) => {
                    const status: BookStatus = book.status ?? 'issued';
                    const badgeClass =
                      status === 'available'
                        ? 'bg-gray-100 text-gray-800'
                        : statusColors[status] || 'bg-gray-100 text-gray-800';

                    return (
                      <TableRow key={book._id}>
                        <TableCell className="font-medium">
                          {book.title}
                        </TableCell>
                        <TableCell className="text-sm">
                          {book.author}
                        </TableCell>
                        <TableCell className="text-sm">
                          {book.isbn || '-'}
                        </TableCell>
                        <TableCell>
                          {book.studentName
                            ? `${book.studentName}${
                                book.studentEmail
                                  ? ` (${book.studentEmail})`
                                  : ''
                              }`
                            : '-'}
                        </TableCell>
                        <TableCell>{safeDate(book.issuedDate)}</TableCell>
                        <TableCell>{safeDate(book.dueDate)}</TableCell>
                        <TableCell>
                          <Badge className={badgeClass}>
                            {status.charAt(0).toUpperCase() +
                              status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell className="space-x-2 text-right">
                          {(status === 'issued' || status === 'overdue') && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleUpdateBookStatus(
                                      book._id,
                                      'returned'
                                    )
                                  }
                                >
                                  <CheckCircle2 className="mr-1 h-4 w-4" />
                                  {/* Mark Returned */}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>
                                  Mark this book as returned to the library.
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() =>
                                  handleDeleteBook(book._id, book.title)
                                }
                              >
                                <Trash2 className="mr-1 h-4 w-4" />
                                {/* Delete */}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete this book record permanently.</p>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {!loading && filteredBooks.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center text-sm text-muted-foreground"
                      >
                        No books found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}