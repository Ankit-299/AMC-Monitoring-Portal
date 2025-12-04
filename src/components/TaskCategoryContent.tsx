import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface Props {
  category: string;
  predefinedTasks: any[];
  existingTasks: any[];
  onAssignTask: (id: string) => void;
  getUserInfo: (id: string) => any;
  getStatusBadge: (status: string) => JSX.Element;
}

const TaskCategoryContent: React.FC<Props> = ({
  category,
  predefinedTasks,
  existingTasks,
  onAssignTask,
  getUserInfo,
  getStatusBadge,
}) => {
  return (
    <div className="space-y-4">
      {/* EXISTING TASKS */}
      <h3 className="text-lg font-semibold mb-2">Existing Tasks</h3>

      {existingTasks.length === 0 && (
        <p className="text-gray-500 text-sm">No tasks found for {category}.</p>
      )}

      {existingTasks.map((task) => {
        const user = getUserInfo(task.assignedTo);

        return (
          <Card key={task.id} className="hover:shadow-sm transition">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {task.title}
                {getStatusBadge(task.status)}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-gray-600">{task.description}</p>

              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback>
                      {user.name
                        ?.split(" ")
                        .map((n: string) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>

                  <div>
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.post}</p>
                  </div>
                </div>

                <Button size="sm" onClick={() => onAssignTask(task.id)}>
                  Assign
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* PREDEFINED TASKS */}
      <h3 className="text-lg font-semibold mt-6 mb-2">Predefined Tasks</h3>

      {predefinedTasks.length === 0 && (
        <p className="text-gray-500 text-sm">No predefined tasks found.</p>
      )}

      {predefinedTasks.map((task, index) => (
        <Card key={index} className="hover:shadow-sm transition">
          <CardHeader>
            <CardTitle>{task.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">{task.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default TaskCategoryContent;
