import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { useTask } from "@/context/TaskContext";
import { useAuth } from "@/context/AuthContext";

import ModernChart from "@/components/charts/ModernChart";
import DeadlineAlert, { getDeadlineStatus } from "@/components/DeadlineAlert";

import {
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  BarChart3,
  Calendar,
  Target,
  Shield,
  FileText,
  AlertCircle,
  CheckSquare,
  Eye,
} from "lucide-react";

import { Link } from "react-router-dom";
import { format, isToday } from "date-fns";
import { TaskCategory } from "@/types";

const AdminDashboard = () => {
  /* ======================================================
        CREATE TASK MODAL STATES */
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const [category, setCategory] = useState<TaskCategory>("daily");
  const [dueDate, setDueDate] = useState("");
  const [assignAll, setAssignAll] = useState(true);

  const { createTask, tasks, notifications, incidentReports } = useTask();
  const { user } = useAuth();

  const [selectedPeriod, setSelectedPeriod] =
    useState<"daily" | "weekly" | "monthly">("daily");

  /* ======================================================
        CALCULATE STATS
  ====================================================== */
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress").length;
  const overdueTasks = tasks.filter(
    (t) => new Date(t.dueDate) < new Date() && t.status !== "completed"
  ).length;

  const compliancePercentage =
    totalTasks > 0
      ? Math.round(
          ((completedTasks + inProgressTasks) / totalTasks) * 100
        )
      : 0;

  const criticalTasks = tasks.filter((task) => {
    const status = getDeadlineStatus(task.dueDate, task.status);
    return status.urgency === "overdue" || status.urgency === "critical";
  });

  const getTasksByPeriod = (period: "daily" | "weekly" | "monthly") =>
    tasks.filter((task) => task.category === period);

  const periodTasks = getTasksByPeriod(selectedPeriod);

  const periodCompleted = periodTasks.filter(
    (t) => t.status === "completed"
  ).length;
  const periodPending = periodTasks.filter(
    (t) => t.status === "pending"
  ).length;
  const periodInProgress = periodTasks.filter(
    (t) => t.status === "in-progress"
  ).length;

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  /* ======================================================
        CHART DATA
  ====================================================== */
  const taskCompletionData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    datasets: [
      {
        label: "Completed Tasks",
        data: [12, 19, 15, 17, 14, 22, 18],
      },
      {
        label: "Total Tasks",
        data: [15, 22, 18, 20, 17, 25, 21],
      },
    ],
  };

  const taskStatusData = {
    labels: ["Completed", "In Progress", "Pending", "Overdue"],
    datasets: [
      {
        label: "Tasks",
        data: [
          completedTasks,
          inProgressTasks,
          pendingTasks,
          overdueTasks,
        ],
      },
    ],
  };

  const complianceData = {
    labels: ["Compliant", "Non-Compliant"],
    datasets: [
      {
        label: "Compliance",
        data: [compliancePercentage, 100 - compliancePercentage],
      },
    ],
  };

  /* ======================================================
        CREATE TASK HANDLER
  ====================================================== */
  const handleTaskSubmit = async () => {
    if (!title || !description || !dueDate || !frequency) {
      alert("Please fill all fields");
      return;
    }

    // Build payload and cast to any so extra runtime-only fields (like assignAll)
    // don't trigger TypeScript excess property checks on the expected Task type.
    const payload = { title, description, category, dueDate, assignAll };

    await createTask(payload as any);

    alert("Task Created Successfully!");

    setShowModal(false);
    setTitle("");
    setDescription("");
    setDueDate("");
  };

  /* ======================================================
        UI STARTS HERE
  ====================================================== */

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Overview of system performance and task management
          </p>
        </div>

        <div className="flex gap-3">
          <Button onClick={() => setShowModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Task
          </Button>

          <Button variant="outline" asChild>
            <Link to="/admin/reports">
              <BarChart3 className="mr-2 h-4 w-4" />
              View Reports
            </Link>
          </Button>
        </div>
      </div>

      {/* CRITICAL ALERTS */}
      {criticalTasks.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-red-700 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Critical Deadline Alerts ({criticalTasks.length})
          </h2>

          <div className="grid grid-cols-1 gap-2">
            {criticalTasks.slice(0, 3).map((task) => (
              <DeadlineAlert
                key={task.id}
                task={task}
                showAlert={true}
                className="animate-pulse"
              />
            ))}
          </div>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* TOTAL TASKS */}
        <Card>
          <CardHeader className="flex flex-row justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <Target className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTasks}</div>
          </CardContent>
        </Card>

        {/* COMPLIANCE */}
        <Card>
          <CardHeader className="flex flex-row justify-between pb-2">
            <CardTitle className="text-sm font-medium">Compliance</CardTitle>
            <Shield className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {compliancePercentage}%
            </div>
          </CardContent>
        </Card>

        {/* INCIDENTS */}
        <Card>
          <CardHeader className="flex flex-row justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Active Incidents
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {incidentReports.length}
            </div>
          </CardContent>
        </Card>

        {/* OVERDUE / USERS */}
        <Card>
          <CardHeader className="flex flex-row justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {overdueTasks > 0 ? "Overdue Tasks" : "Active Users"}
            </CardTitle>
            {overdueTasks > 0 ? (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            ) : (
              <Users className="h-4 w-4 text-blue-600" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                overdueTasks > 0 ? "text-red-600" : "text-blue-600"
              }`}
            >
              {overdueTasks > 0 ? overdueTasks : 5}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* PERIOD TABS + STATS */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" /> Task Assignment by Period
          </CardTitle>
          <CardDescription>
            Overview of tasks assigned for different time periods
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs
            value={selectedPeriod}
            onValueChange={(v) =>
              setSelectedPeriod(v as "daily" | "weekly" | "monthly")
            }
          >
            <TabsList className="grid grid-cols-3">
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>

            {/* DAILY */}
            <TabsContent value="daily" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatBox label="Completed" count={periodCompleted} color="green" />
                <StatBox
                  label="In Progress"
                  count={periodInProgress}
                  color="blue"
                />
                <StatBox
                  label="Pending"
                  count={periodPending}
                  color="orange"
                />
              </div>
            </TabsContent>

            {/* WEEKLY */}
            <TabsContent value="weekly" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatBox label="Completed" count={periodCompleted} color="green" />
                <StatBox
                  label="In Progress"
                  count={periodInProgress}
                  color="blue"
                />
                <StatBox
                  label="Pending"
                  count={periodPending}
                  color="orange"
                />
              </div>
            </TabsContent>

            {/* MONTHLY */}
            <TabsContent value="monthly" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatBox label="Completed" count={periodCompleted} color="green" />
                <StatBox
                  label="In Progress"
                  count={periodInProgress}
                  color="blue"
                />
                <StatBox
                  label="Pending"
                  count={periodPending}
                  color="orange"
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CHARTS */}
        <div className="lg:col-span-2 space-y-6">
          <ModernChart
            type="line"
            data={taskCompletionData}
            title="Task Completion Trend"
            description="Daily task completion trend"
          />

          <ModernChart
            type="doughnut"
            data={taskStatusData}
            title="Task Status Distribution"
            description="Overview of task status"
          />

          <ModernChart
            type="doughnut"
            data={complianceData}
            title="Compliance Overview"
            description="Compliance vs non-compliance"
          />
        </div>

        {/* SIDEBAR */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Today's Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ActivityRow
                label="Tasks Due Today"
                value={tasks.filter((t) =>
                  isToday(new Date(t.dueDate))
                ).length}
              />
              <ActivityRow
                label="In Progress"
                value={inProgressTasks}
                color="blue"
              />
              <ActivityRow
                label="Unread Notifications"
                value={unreadNotifications}
                color="orange"
              />
            </CardContent>
          </Card>

          {/* INCIDENTS */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Incident Reports</CardTitle>
            </CardHeader>
            <CardContent>
              {incidentReports.slice(0, 5).map((incident) => (
                <div
                  key={incident.id}
                  className="p-3 mb-2 bg-gray-50 rounded"
                >
                  <p className="font-medium">{incident.title}</p>
                  <p className="text-xs text-gray-600">
                    {format(
                      new Date(incident.reportedAt),
                      "MMM dd, HH:mm"
                    )}
                  </p>
                </div>
              ))}

              <Button
                variant="outline"
                size="sm"
                className="w-full mt-3"
              >
                View All Incidents
              </Button>
            </CardContent>
          </Card>

          {/* RECENT TASKS */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              {tasks
                .slice(-5)
                .reverse()
                .map((task) => (
                  <div
                    key={task.id}
                    className="p-2 bg-gray-50 rounded mb-2"
                  >
                    <p className="text-sm font-medium">{task.title}</p>
                    <DeadlineAlert task={task} className="text-xs" />
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ======================================================
            CREATE TASK MODAL
      ====================================================== */}
      {showModal && (
        <>
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" />

          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-lg shadow-xl">
              <CardHeader>
                <CardTitle>Create New Task</CardTitle>
                <CardDescription>
                  Fill the details below to assign a new task
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <Input
                  placeholder="Task Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <Textarea
                  placeholder="Task Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <div>
                  <label className="text-sm font-medium">Frequency</label>
                  <select
                    className="w-full p-2 border rounded mt-1"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div>
                  <select
                    className="w-full p-2 border rounded mt-1"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Due Date</label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={assignAll}
                    onChange={() => setAssignAll(!assignAll)}
                  />
                  <span className="text-sm">Assign to all users</span>
                </div>

                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setShowModal(false)}>
                    Cancel
                  </Button>

                  <Button onClick={handleTaskSubmit}>Create</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

/* ======================================================
        SMALL COMPONENTS
====================================================== */

const StatBox = ({
  label,
  count,
  color,
}: {
  label: string;
  count: number;
  color: string;
}) => (
  <div
    className={`flex items-center justify-between p-4 rounded-lg bg-${color}-50`}
  >
    <div>
      <p className={`text-sm font-medium text-${color}-700`}>{label}</p>
      <p className={`text-2xl font-bold text-${color}-600`}>{count}</p>
    </div>
    <CheckSquare className={`h-8 w-8 text-${color}-600`} />
  </div>
);

const ActivityRow = ({
  label,
  value,
  color = "gray",
}: {
  label: string;
  value: number;
  color?: string;
}) => (
  <div className="flex items-center justify-between">
    <span className="text-sm">{label}</span>
    <span className={`font-medium text-${color}-600`}>{value}</span>
  </div>
);

export default AdminDashboard;
