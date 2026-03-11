import type { Metadata } from "next";
import { TasksDashboard } from "../_components/TasksDashboard";

export const metadata: Metadata = {
  title: "Tasks",
  description: "Kanban + Eisenhower task manager",
};

export default function TasksPage(): React.ReactElement {
  return <TasksDashboard />;
}
