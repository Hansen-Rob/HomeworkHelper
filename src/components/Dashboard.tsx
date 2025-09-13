import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Upload, 
  DollarSign, 
  Users, 
  Download, 
  Star,
  LogOut,
  Plus,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import ReferralSystem from './ReferralSystem';

interface Assignment {
  id: string;
  title: string;
  course: string;
  status: 'pending' | 'in-progress' | 'completed' | 'delivered';
  submittedDate: string;
  dueDate: string;
  pages: number;
  price: number;
  rating?: number;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    if (!user?.id) {
      setAssignments([]);
      return;
    }
    try {
      const key = `assignments_${user.id}`;
      const stored: Assignment[] = JSON.parse(localStorage.getItem(key) || '[]');
      setAssignments(stored);
    } catch (e) {
      console.error('Failed to load assignments', e);
      setAssignments([]);
    }
  }, [user?.id]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getStatusIcon = (status: Assignment['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'in-progress':
        return <AlertCircle className="h-4 w-4 text-blue-500" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'delivered':
        return <Download className="h-4 w-4 text-purple-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: Assignment['status']) => {
    const variants = {
      pending: 'secondary',
      'in-progress': 'default',
      completed: 'secondary',
      delivered: 'secondary'
    } as const;
    
    return (
      <Badge variant={variants[status]} className="capitalize">
        {status.replace('-', ' ')}
      </Badge>
    );
  };

  const stats = {
    totalAssignments: assignments.length,
    completedAssignments: assignments.filter(a => a.status === 'completed' || a.status === 'delivered').length,
    totalSpent: assignments.reduce((sum, a) => sum + (a.price || 0), 0),
    referrals: 0
  };

  const currentAssignments = assignments.filter(a => a.status !== 'completed' && a.status !== 'delivered');
  const historyAssignments = assignments.filter(a => a.status === 'completed' || a.status === 'delivered');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Welcome back, {user?.name || 'Student'}!
              </h1>
              <p className="text-sm text-gray-500">Manage your assignments and track progress</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => navigate('/submit-assignment')}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                New Assignment
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Assignments</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalAssignments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completedAssignments}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Spent</p>
                  <p className="text-2xl font-bold text-gray-900">${stats.totalSpent.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Referrals</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.referrals}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Tabs defaultValue="assignments" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="assignments">My Assignments</TabsTrigger>
                <TabsTrigger value="history">Assignment History</TabsTrigger>
              </TabsList>
              
              <TabsContent value="assignments" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold">Current Assignments</h2>
                  <Button 
                    onClick={() => navigate('/submit-assignment')}
                    size="sm"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Submit New
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {currentAssignments.length === 0 ? (
                    <Card>
                      <CardContent className="p-6 text-center text-gray-600">
                        {user ? 'No assignments yet. Submit your first assignment to see it here.' : 'Please log in to view your assignments.'}
                      </CardContent>
                    </Card>
                  ) : (
                    currentAssignments.map((assignment) => (
                      <Card key={assignment.id}>
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="text-lg">{assignment.title}</CardTitle>
                              <CardDescription>
                                {assignment.course} • {assignment.pages} pages • Due: {new Date(assignment.dueDate).toLocaleDateString()}
                              </CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(assignment.status)}
                              {getStatusBadge(assignment.status)}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-4 text-sm text-gray-600">
                              <span>Submitted: {new Date(assignment.submittedDate).toLocaleDateString()}</span>
                              <span>Price: ${assignment.price?.toFixed(2)}</span>
                            </div>
                            {assignment.status === 'completed' && (
                              <Button size="sm" variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="history" className="space-y-4">
                <h2 className="text-lg font-semibold">Assignment History</h2>
                <div className="space-y-4">
                  {historyAssignments.length === 0 ? (
                    <Card>
                      <CardContent className="p-6 text-center text-gray-600">
                        No completed assignments yet.
                      </CardContent>
                    </Card>
                  ) : (
                    historyAssignments.map((assignment) => (
                      <Card key={assignment.id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="font-medium">{assignment.title}</h3>
                              <p className="text-sm text-gray-600">
                                {assignment.course} • Completed {new Date(assignment.submittedDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {assignment.rating && (
                                <div className="flex items-center">
                                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                  <span className="ml-1 text-sm">{assignment.rating}/5</span>
                                </div>
                              )}
                              <Button size="sm" variant="outline">
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <ReferralSystem 
              referralCode="STUDENT123"
              successfulReferrals={stats.referrals}
              availableDiscount={stats.referrals > 0}
            />
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  onClick={() => navigate('/submit-assignment')}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Submit New Assignment
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <FileText className="h-4 w-4 mr-2" />
                  View All Assignments
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  Refer Friends
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}