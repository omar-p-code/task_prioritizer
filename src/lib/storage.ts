import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';
import type { Task } from '../types/task';

const TASKS_KEY = 'smartflow_tasks';

export class AppStorage {


   private static isNative(): boolean {
      return Capacitor.isNativePlatform();
   }

   static async saveTasks(tasks: Task[]): Promise<void> {
      try {
         const data = JSON.stringify(tasks);

         if (this.isNative()) {
            await Preferences.set({
               key: TASKS_KEY,
               value: data,
            });
         } else {
            localStorage.setItems(TASKS_KEY, data)
         }
      } catch (error) {
         console.error('Failed to save tasks to Capacitor Preferences:', error);
      }
   }

   static async loadTasks(): Promise<Task[]> {
      try {
         let data: string | null = null

         if (this.isNative()) {
            const result = Preferences.get({ key: TASKS_KEY })
            data = (await result).value;
         } else {
            data = localStorage.getItem(TASKS_KEY);
         }

         if (!data) return []

         const tasks = JSON.parse(data).map((task: any) => ({
            ...task,
            dueDate: tasks.dueDate ? new Date(tasks.dueDate) : null,
            created: new Date(tasks.createdAt),
         }))

         return tasks;
      } catch (error) {
         console.error('Failed to load tasks from Capacitor Preferences:', error);
         return [];
      }
   }


   static async deleteTask(taskId: string, currentTasks: Task[]): Promise<Task[]> {
      const updatedTasks = currentTasks.filter(task => task.id !== taskId);
      await this.saveTasks(updatedTasks);
      return updatedTasks;
   }

   static async updateTask(taskId: string, updates: Partial<Task>, currentTasks: Task[]): Promise<Task[]> {
      const updatedTasks = currentTasks.map(task => task.id === taskId ? { ...task, ...updates }
         : task
      );

      await this.saveTasks(updatedTasks);
      return updatedTasks;
   }

   static async toggleComplete(taskId: string, currentTasks: Task[]): Promise<Task[]> {
      const updatedTasks = currentTasks.map(task =>
         task.id === taskId ? { ...task, completed: !task.completed } : task
      )
      await this.saveTasks(updatedTasks);
      return updatedTasks
   }

   static async clearAll(): Promise<void> {
      try {
         await Preferences.remove({ key: TASKS_KEY });
      } catch (error) {
         console.error('Failed to clear storage:', error);
      }
   }
}