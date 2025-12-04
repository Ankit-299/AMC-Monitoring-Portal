import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";
import { useTask } from "@/context/TaskContext";
import { ComponentErrorBoundary } from "@/components/ErrorBoundary";
import {
  Users,
  Search,
  CheckCircle,
  TrendingUp,
} from "lucide-react";
import { format } from "date-fns";

/* 💡 Safe Type for Backend Response */
type UsersResponse =
  | { users: any[] }
  | { data: any[] }
  | any[]
  | any;

const UserManagement = () => {
  const { getAllUsers } = useAuth();
  const { getTasksByUser } = useTask();

  const [searchTerm, setSearchTerm] = useState("");
  const [allUsers, setAllUsers] = useState<any[]>([]);

  /* ==========================================
       LOAD USERS SAFELY
  ========================================== */
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = (await getAllUsers()) as UsersResponse;
        console.log("getAllUsers RESPONSE =", res);

        let backendUsers: any[] = [];

        // Case 1: backend returns { users: [...] }
        if (Array.isArray((res as any)?.users)) {
          backendUsers = (res as any).users;
        }
        // Case 2: backend returns [...] directly
        else if (Array.isArray(res)) {
          backendUsers = res;
        }
        // Case 3: backend returns { data: [...] }
        else if (Array.isArray((res as any)?.data)) {
          backendUsers = (res as any).data;
        }
        // Fallback
        else {
          backendUsers = [];
        }

        const list = backendUsers.map((user: any) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          post: user.post || "",
          department: user.department || "",
          joinDate: user.createdAt || new Date().toISOString(),
          lastActive: new Date().toISOString(),
          status: "active",
        }));

        setAllUsers(list);
      } catch (error) {
        console.error("Failed to load users:", error);
        setAllUsers([]);
      }
    };

    loadUsers();
  }, []);

  /* ==========================================
     FILTER USERS
  ========================================== */
  const filteredUsers = allUsers.filter((user) =>
    [user.name, user.email, user.post]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  /* ==========================================
     USER TASK STATS
  ========================================== */
  const getUserStats = (userId: string) => {
    const tasks = getTasksByUser(userId);
    return {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === "completed").length,
      pending: tasks.filter((t) => t.status === "pending").length,
      overdue: tasks.filter(
        (t) =>
          new Date(t.dueDate) < new Date() &&
          t.status !== "completed"
      ).length,
    };
  };

  const getPerformanceScore = (userId: string) => {
    const stats = getUserStats(userId);
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  const getStatusBadge = (status: string) => (
    <Badge className="bg-green-100 text-green-800 border-green-200">
      Active
    </Badge>
  );

  /* ==========================================
     UI
  ========================================== */

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-600 mt-1">
          Manage users, monitor performance, and assign tasks
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm">Total Users</CardTitle>
            <Users className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allUsers.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm">Active Today</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600 font-bold">
              {allUsers.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm">Avg Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-blue-600 font-bold">
              {allUsers.length > 0
                ? Math.round(
                    allUsers.reduce(
                      (acc, user) => acc + getPerformanceScore(user.id),
                      0
                    ) / allUsers.length
                  )
                : 0}
              %
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Search by name, email, or position…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </CardContent>
      </Card>

      {/* User Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredUsers.map((user) => {
          const stats = getUserStats(user.id);
          const performance = getPerformanceScore(user.id);

          return (
            <Card key={user.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>
                        {user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{user.name}</CardTitle>
                      <CardDescription>
                        {user.post} • {user.department}
                      </CardDescription>
                    </div>
                  </div>
                  {getStatusBadge(user.status)}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <p className="font-medium">{user.email}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Join Date:</span>
                    <p className="font-medium">
                      {format(new Date(user.joinDate), "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>

                {/* Task Stats */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <h4 className="text-sm font-medium mb-2">
                    Task Overview
                  </h4>

                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-medium">{stats.total}</div>
                      <div className="text-gray-600">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-green-600">
                        {stats.completed}
                      </div>
                      <div className="text-gray-600">Done</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-yellow-600">
                        {stats.pending}
                      </div>
                      <div className="text-gray-600">Pending</div>
                    </div>
                    <div className="text-center">
                      <div className="font-medium text-red-600">
                        {stats.overdue}
                      </div>
                      <div className="text-gray-600">Overdue</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredUsers.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium">No users found</h3>
            <p className="text-gray-600">Try adjusting your search.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const UserManagementWithErrorBoundary = () => (
  <ComponentErrorBoundary componentName="User Management">
    <UserManagement />
  </ComponentErrorBoundary>
);

export default UserManagementWithErrorBoundary;
