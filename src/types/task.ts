
// الواجهة الأساسية للمهمة
export interface Task {
   id: string;
   title: string;
   description?: string;

   dueDate: Date | null;
   importance: 1 | 2 | 3 | 4 | 5;
   estimatedMinutes: number;

   category: 'work' | 'personal' | 'health' | 'finance' | 'other';

   completed: boolean;
   createdAt: Date;

   dependencies?: string[];
   isUrgent?: boolean;
   isImportant?: boolean;
   energyLevel?: 'high' | 'medium' | 'low';
}


export type CreateTask = Omit<Task, 'id' | 'createdAt'>;


export type UpdateTask = Partial<Omit<Task, 'id' | 'createdAt'>>;


export type TaskCategory = Task['category'];
export type TaskImportance = Task['importance'];


export interface AIResponse {
   message: string;
   suggestedTasks?: Task[];
   action?: 'prioritize' | 'schedule' | 'review';
}


export interface DailyPlan {
   tasks: Task[];
   totalMinutes: number;
   remainingMinutes: number;
   message: string;
}


export interface EisenhowerCounts {
   do: number;
   schedule: number;
   delegate: number;
   delete: number;
}