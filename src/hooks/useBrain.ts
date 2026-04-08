import { useEffect, useCallback, useMemo } from 'react';
import { useTaskStore } from '../store';
import type { Task } from '../types/task';
import { brain } from '../lib/taskBrain';
import { taskDB } from '../lib/database';
import { AppStorage } from '../lib/storage';

export const useBrain = () => {
  const {
    tasks,
    setTasks,
    addTask: storeAddTask,
    updateTask: storeUpdateTask,
    deleteTask: storeDeleteTask,
    toggleComplete: storeToggleComplete,
    selectedTaskId,
    setSelectedTask,
  } = useTaskStore();

  useEffect(() => {
    brain.setTasks(tasks);
  }, [tasks]);


  // Load Tasks
  const loadTasks = useCallback(async () => {
    try {
      let savedTasks = await AppStorage.loadTasks();

      if (savedTasks.length === 0) {
        savedTasks = await taskDB.loadTasks();
      }

      if (savedTasks.length === 0) {
        const localData = localStorage.getItem('smartflow-tasks');

        if (localData) {
          savedTasks = JSON.parse(localData).map((task: any) => ({
            ...task,
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            createdAt: new Date(task.createdAt),
          }));
        }
      }

      if (savedTasks.length > 0) {
        setTasks(savedTasks);
      }

    } catch (error) {
      console.error('Failed to load tasks:', error);

      // Fallback to localStorage if database loading fails
      try {
        const localData = localStorage.getItem('smartflow-tasks');
        if (localData) {
          const savedTasks = JSON.parse(localData).map((task: any) => ({
            ...task,
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            createdAt: new Date(task.createdAt),
          }));
          setTasks(savedTasks);
        }
      } catch (localError) {
        console.error('Failed to load tasks from localStorage:', localError);
      }
    }
  }, [setTasks]);

  const saveTasks = useCallback(async () => {
    if (tasks.length === 0) return;

    try {
      // Save to Capacitor Storage
      await AppStorage.saveTasks(tasks);

      // Backup to IndexedDB
      await taskDB.saveTasks(tasks).catch(() => { })
    } catch (error) {
      console.error('Failed to save tasks to database:', error);
    }

    // Backup to localStorage in case of database failure (for devlopment)
    try {
      localStorage.setItem('smartflow-tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('localStorage backup failed', e);
    }
  }, [tasks]);


  // auto-save with debounce
  useEffect(() => {
    const timeout = setTimeout(saveTasks, 800);
    return () => clearTimeout(timeout);
  }, [tasks, saveTasks]);


  // Computed values
  const prioritizedTasks = useMemo(() => brain.getPrioritizedTasks(), [tasks]);
  const todayPlan = useMemo(() => brain.getDailyPlan(480), [tasks]);
  const eisenhowerCounts = useMemo(() => {
    const counts = { do: 0, schedule: 0, delegate: 0, delete: 0 };
    tasks.forEach(task => {
      if (task.completed) return;
      const q = brain.getEisenhowerQuadrant(task);
      counts[q]++;
    });
    return counts;
  }, [tasks]);

  const askAI = useCallback((query: string): string => {
    return brain.respondToQuery(query);
  }, []);

  // actions with auto-save

  const addTask = useCallback((taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask = storeAddTask(taskData);
    return newTask;
  }, [storeAddTask]);

  const updateTask = useCallback(async (id: string, updates: Partial<Task>) => {
    storeUpdateTask(id, updates);
    // Auto-save will be triggered by the tasks change via useEffect
  }, [storeUpdateTask]);

  const deleteTask = useCallback(async (id: string) => {
    storeDeleteTask(id);
    // Auto-save will be triggered automatically
  }, [storeDeleteTask]);

  const toggleComplete = useCallback(async (id: string) => {
    storeToggleComplete(id);
    // Auto-save will be triggered automatically
  }, [storeToggleComplete]);

  return {
    // Data
    tasks,
    prioritizedTasks,
    todayPlan,
    eisenhowerCounts,
    selectedTaskId,

    // Actions
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    setSelectedTask,
    loadTasks,

    // AI
    askAI,

    // Stats
    totalTasks: tasks.length,
    completedTasks: tasks.filter(t => t.completed).length,
    pendingTasks: tasks.filter(t => !t.completed).length,
    overdueCount: tasks.filter(t =>
      !t.completed && t.dueDate && new Date(t.dueDate).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0)
    ).length,
  };
};