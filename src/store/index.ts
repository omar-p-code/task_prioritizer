// src/store/taskStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task } from '../types/task';
import { brain } from '../lib/taskBrain';

interface TaskState {
  tasks: Task[];
  addTask: (taskData: Omit<Task, 'id' | 'createdAt'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  setTasks: (tasks: Task[]) => void;

  prioritizedTasks: Task[];
  todayPlan: ReturnType<typeof brain.getDailyPlan>;
  eisenhowerCounts: {
    do: number;
    schedule: number;
    delegate: number;
    delete: number;
  };

  selectedTaskId: string | null;
  setSelectedTask: (id: string | null) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      selectedTaskId: null,

      setTasks: (tasks) => {
        set({ tasks });
        brain.setTasks(tasks);
      },


      addTask: (taskData) => {
        const newTask = brain.addTask(taskData);
        const updatedTasks = [...get().tasks, newTask];

        set({ tasks: updatedTasks });
        return newTask;
      },

      updateTask: (id, updates) => {
        set((state) => {
          const updatedTasks = state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          );
          brain.setTasks(updatedTasks);
          return { tasks: updatedTasks };
        });
      },

      deleteTask: (id) => {
        set((state) => {
          const filtered = state.tasks.filter((t) => t.id !== id);
          brain.setTasks(filtered);
          return { tasks: filtered };
        });
      },

      toggleComplete: (id) => {
        set((state) => {
          const updatedTasks = state.tasks.map((task) =>
            task.id === id ? { ...task, completed: !task.completed } : task
          );
          brain.setTasks(updatedTasks);   // مهم
          return { tasks: updatedTasks };
        });
      },

      setSelectedTask: (id) => set({ selectedTaskId: id }),

      // Getters
      get prioritizedTasks() {
        return brain.getPrioritizedTasks();
      },

      get todayPlan() {
        return brain.getDailyPlan(480); // 8 hours default
      },

      get eisenhowerCounts() {
        const counts = { do: 0, schedule: 0, delegate: 0, delete: 0 };
        get().tasks.forEach((task) => {
          if (task.completed) return;
          const quadrant = brain.getEisenhowerQuadrant(task);
          counts[quadrant]++;
        });
        return counts;
      },
    }),
    {
      name: 'smartflow-tasks',
      partialize: (state) => ({ tasks: state.tasks }),
    }
  )
);