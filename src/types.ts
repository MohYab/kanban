export type Task = {
  id: string;
  title: string;
  description?: string;
  hidden?: boolean; // arkiverad/gömd
  createdAt: string;
};

export type Column = {
  id: string;
  title: string;
  taskIds: string[];
};

export type Board = {
  id: string;
  title: string;
  columns: Record<string, Column>;
  columnOrder: string[];
  tasks: Record<string, Task>;
  background?: string;
  theme?: "light" | "dark" | "blue";
};
