import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  FileText,
  Users,
  DollarSign,
  Clock,
  Settings,
  CheckCircle2,
  Upload,
  Filter,
  Search,
  Send
} from "lucide-react";

// Owner/Admin view over all students' assignments aggregated from localStorage
// Storage shape reused from student dashboard: assignments_${userId} = Assignment[]

type Status = "pending" | "in-progress" | "completed" | "delivered";

interface Assignment {
  id: string;
  title: string;
  course: string;
  status: Status;
  submittedDate: string;
  dueDate: string;
  pages: number;
  price: number;
  rating?: number;
  // extra fields optionally managed by owner
  deliveryUrl?: string; // link/file URL to deliver
  // payment fields from student submission
  paymentVerified?: boolean;
  paymentProofUrl?: string;
  // optional extra details
  instructions?: string;
}

interface OwnerAssignment extends Assignment {
  userId: string;
}

const statusBadge = (s: Status) => {
  const map: Record<Status, { label: string; className: string }> = {
    pending: { label: "Pending", className: "" },
    "in-progress": { label: "In Progress", className: "" },
    completed: { label: "Completed", className: "" },
    delivered: { label: "Delivered", className: "" },
  };
  return (
    <Badge variant={s === "pending" ? "secondary" : "default"} className="capitalize">
      {map[s].label}
    </Badge>
  );
};

const loadAllAssignments = (): OwnerAssignment[] => {
  const list: OwnerAssignment[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (!key.startsWith("assignments_")) continue;
      const userId = key.replace("assignments_", "");
      try {
        const arr: Assignment[] = JSON.parse(localStorage.getItem(key) || "[]");
        arr.forEach((a) => list.push({ ...a, userId }));
      } catch {
        // skip bad keys
      }
    }
  } catch {
    // ignore
  }
  // most recent first
  return list.sort((a, b) => Number(b.id) - Number(a.id));
};

const saveAssignment = (updated: OwnerAssignment) => {
  const storageKey = `assignments_${updated.userId}`;
  const arr: Assignment[] = JSON.parse(localStorage.getItem(storageKey) || "[]");
  const next = arr.map((a) => (a.id === updated.id ? { ...a, ...updated } : a));
  localStorage.setItem(storageKey, JSON.stringify(next));
};

export default function OwnerDashboard() {
  const [assignments, setAssignments] = useState<OwnerAssignment[]>([]);
  const [tab, setTab] = useState<Status | "all">("all");
  const [q, setQ] = useState("");
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    setAssignments(loadAllAssignments());
  }, []);

  const stats = useMemo(() => {
    const totalRevenue = assignments.reduce((s, a) => s + (a.price || 0), 0);
    return {
      total: assignments.length,
      pending: assignments.filter((a) => a.status === "pending").length,
      inProgress: assignments.filter((a) => a.status === "in-progress").length,
      completed: assignments.filter((a) => a.status === "completed").length,
      delivered: assignments.filter((a) => a.status === "delivered").length,
      revenue: totalRevenue,
      students: new Set(assignments.map((a) => a.userId)).size,
    };
  }, [assignments]);

  const filtered = useMemo(() => {
    let arr = assignments;
    if (tab !== "all") arr = arr.filter((a) => a.status === tab);
    if (q.trim()) {
      const t = q.toLowerCase();
      arr = arr.filter(
        (a) => a.title.toLowerCase().includes(t) || a.course.toLowerCase().includes(t) || a.userId.toLowerCase().includes(t)
      );
    }
    return arr;
  }, [assignments, tab, q]);

  const refresh = () => setAssignments(loadAllAssignments());

  const updateStatus = (row: OwnerAssignment, status: Status) => {
    const updated = { ...row, status };
    saveAssignment(updated);
    refresh();
  };

  const verifyPayment = (row: OwnerAssignment) => {
    const updated = { ...row, paymentVerified: true };
    saveAssignment(updated);
    refresh();
  };

  const attachDelivery = (row: OwnerAssignment, file: File) => {
    const url = URL.createObjectURL(file);
    const updated = { ...row, deliveryUrl: url, status: "delivered" as Status };
    saveAssignment(updated);
    refresh();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Owner Dashboard</h1>
            <p className="text-sm text-gray-500">Overview across all students</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Settings className="h-4 w-4" /> Settings
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Assignments</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold">{stats.pending}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center">
              <Upload className="h-8 w-8 text-indigo-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Delivered</p>
                <p className="text-2xl font-bold">{stats.delivered}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 flex items-center">
              <DollarSign className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-2xl font-bold">${stats.revenue.toFixed(2)}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Assignments</CardTitle>
            <CardDescription>Verify payments, start work, and deliver files</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <Tabs value={tab} onValueChange={(v) => setTab(v as any)} className="w-full">
                  <TabsList className="grid grid-cols-5 w-full md:w-auto md:inline-grid">
                    <TabsTrigger value="all">All</TabsTrigger>
                    <TabsTrigger value="pending">Pending</TabsTrigger>
                    <TabsTrigger value="in-progress">In Progress</TabsTrigger>
                    <TabsTrigger value="completed">Completed</TabsTrigger>
                    <TabsTrigger value="delivered">Delivered</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
              <div className="ml-auto flex-1 md:flex-none">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search by title, course or student ID"
                    className="pl-9"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-sm text-gray-500 py-10">
                        No assignments found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((a) => (
                      <TableRow key={`${a.userId}_${a.id}`}>
                        <TableCell className="font-medium">{a.title}</TableCell>
                        <TableCell>{a.course}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">{a.userId}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {statusBadge(a.status)}
                            <Badge variant={a.paymentVerified ? "secondary" : "outline"}>
                              {a.paymentVerified ? "Paid" : "Unverified"}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">${a.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {a.status === "pending" && (
                              <>
                                {a.paymentProofUrl && (
                                  <Button size="sm" variant="outline" asChild>
                                    <a href={a.paymentProofUrl} target="_blank" rel="noreferrer">View Payment</a>
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant={a.paymentVerified ? "default" : "outline"}
                                  onClick={() => verifyPayment(a)}
                                  disabled={!a.paymentProofUrl}
                                >
                                  {a.paymentVerified ? "Payment Verified" : "Verify Payment"}
                                </Button>
                                {a.paymentVerified && (
                                  <Button size="sm" onClick={() => updateStatus(a, "in-progress")}>
                                    Start
                                  </Button>
                                )}
                              </>
                            )}
                            {a.status === "in-progress" && (
                              <Button size="sm" variant="outline" onClick={() => updateStatus(a, "completed")}>Mark Completed</Button>
                            )}
                            {(a.status === "completed" || a.status === "in-progress") && (
                              <>
                                <input
                                  ref={(el) => (fileRefs.current[`${a.userId}_${a.id}`] = el)}
                                  type="file"
                                  accept=".pdf,.doc,.docx,.xlsx,.ppt,.pptx,image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) attachDelivery(a, file);
                                  }}
                                />
                                <Button
                                  size="sm"
                                  onClick={() => fileRefs.current[`${a.userId}_${a.id}`]?.click()}
                                  className="gap-2"
                                >
                                  <Upload className="h-4 w-4" /> Attach & Deliver
                                </Button>
                              </>
                            )}
                            {a.status === "delivered" && a.deliveryUrl && (
                              <Button size="sm" variant="outline" asChild>
                                <a href={a.deliveryUrl} target="_blank" rel="noreferrer">
                                  <Send className="h-4 w-4 mr-2" /> View File
                                </a>
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}