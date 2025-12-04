import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import { useTask } from "@/context/TaskContext";
import { useAuth } from "@/context/AuthContext";
import { getTaskDefinitionsByCategory } from "@/data/taskDefinitions";
import TaskCategoryContent from "@/components/TaskCategoryContent";

  // ✅ FIXED IMPORT

import { TaskCategory } from "@/types";
import {
  Plus,
  Search,
  Filter,
  Users,
  User,
  Calendar,
  Clock,
  Info,
} from "lucide-react";

import { format } from "date-fns";

//##########################################################################################
//                                MAIN COMPONENT STARTS HERE
//##########################################################################################

const TaskManagement = () => {
  const { tasks, createTask, assignTask } = useTask();
  const { getAllUsers } = useAuth(); 

  const [selectedCategory, setSelectedCategory] =
    useState<TaskCategory>("daily");

  const [searchTerm, setSearchTerm] = useState("");
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedTaskForAssign, setSelectedTaskForAssign] = useState<string | null>(null);

  const [availableUsers, setAvailableUsers] = useState<any[]>([]);

  //##################################################################################
  //                           LOAD USERS (WORKING NOW)
  //##################################################################################
  useEffect(() => {
    const loadUsers = async () => {
      const users = await getAllUsers();
      const regularUsers = users
        .filter((u) => u.role === "user")
        .map((u) => ({
          id: u.id,
          name: u.name,
          post: u.post || "Staff",
          email: u.email,
        }));

      setAvailableUsers(regularUsers);
    };
    loadUsers();
  }, []);

  //##################################################################################
  //                   FILTER TASKS BASED ON CATEGORY + SEARCH
  //##################################################################################

  const getTasksForCategory = () => {
    const catTasks = tasks.filter((task) => task.category === selectedCategory);

    return catTasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  };

  const existingTasks = getTasksForCategory();
  const predefinedTasks = getTaskDefinitionsByCategory(selectedCategory);

  //##################################################################################
  //                              ASSIGN DIALOG
  //##################################################################################
  const openAssignDialog = (taskId: string) => {
    setSelectedTaskForAssign(taskId);
    setIsAssignDialogOpen(true);
  };

  const getUserInfo = (userId: string) =>
    availableUsers.find((u) => u.id === userId) || {
      name: "Unassigned",
      post: "",
    };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case "in-progress":
        return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>;
      case "pending":
        return <Badge className="bg-gray-100 text-gray-800">Pending</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  //##################################################################################
  //                              RETURN UI
  //##################################################################################

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
          <p className="text-gray-600 mt-1">
            Create, assign, and manage tasks across all categories
          </p>
        </div>
      </div>

      {/* TABS */}
      <Tabs
        value={selectedCategory}
        onValueChange={(value) => setSelectedCategory(value as TaskCategory)}
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>

        {/* DAILY */}
        <TabsContent value="daily">
          <TaskCategoryContent
            category="daily"
            predefinedTasks={getTaskDefinitionsByCategory("daily")}
            existingTasks={existingTasks}
            onAssignTask={openAssignDialog}
            getUserInfo={getUserInfo}
            getStatusBadge={getStatusBadge}
          />
        </TabsContent>

        {/* WEEKLY */}
        <TabsContent value="weekly">
          <TaskCategoryContent
            category="weekly"
            predefinedTasks={getTaskDefinitionsByCategory("weekly")}
            existingTasks={tasks.filter(t => t.category === "weekly")}
            onAssignTask={openAssignDialog}
            getUserInfo={getUserInfo}
            getStatusBadge={getStatusBadge}
          />
        </TabsContent>

        {/* MONTHLY */}
        <TabsContent value="monthly">
          <TaskCategoryContent
            category="monthly"
            predefinedTasks={getTaskDefinitionsByCategory("monthly")}
            existingTasks={tasks.filter(t => t.category === "monthly")}
            onAssignTask={openAssignDialog}
            getUserInfo={getUserInfo}
            getStatusBadge={getStatusBadge}
          />
        </TabsContent>
      </Tabs>

      {/* ASSIGN DIALOG */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Task</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {availableUsers.length === 0 ? (
              <p>No users available.</p>
            ) : (
              availableUsers.map((user) => (
                <div
                  key={user.id}
                  onClick={() => {
                    assignTask(selectedTaskForAssign!, user.id);
                    setIsAssignDialogOpen(false);
                  }}
                  className="border rounded p-3 cursor-pointer hover:bg-gray-50"
                >
                  {user.name}
                </div>
              ))
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TaskManagement;
