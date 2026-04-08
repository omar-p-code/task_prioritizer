import type { Task } from '../types/task';

class TaskDatabase {
  private dbName = 'SmartFlowDB';
  private storeName = 'tasks';
  private db: IDBDatabase | null = null;
  private isClosing = false;

  async init(): Promise<IDBDatabase> {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 2);
      request.onerror = () => reject(request.error);

      request.onsuccess = () => {
        this.db = request.result;
        this.isClosing = false;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
          store.createIndex('dueDate', 'dueDate', { unique: false });
          store.createIndex('completed', 'completed', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
    });
  }

  async saveTasks(tasks: Task[]): Promise<void> {
    if (this.isClosing) return; // منع المشكلة

    const db = await this.init();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);

      const clearReq = store.clear();

      clearReq.onsuccess = () => {
        let completed = 0;
        const total = tasks.length;

        if (total === 0) {
          resolve();
          return;
        }

        tasks.forEach(task => {
          const request = store.put(task);

          request.onsuccess = () => {
            completed++;
            if (completed === total) resolve();
          };

          request.onerror = () => reject(request.error);
        });
      };

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(new Error('Transaction aborted'));
    });
  }

  async loadTasks(): Promise<Task[]> {
    const db = await this.init();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        const tasks = request.result.map((task: any) => ({
          ...task,
          dueDate: task.dueDate ? new Date(task.dueDate) : null,
          createdAt: new Date(task.createdAt),
        }));
        resolve(tasks);
      };

      request.onerror = () => reject(request.error);
    });
  }

  async addTask(task: Task): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.add(task);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const getRequest = store.get(id);

      getRequest.onsuccess = () => {
        const task = getRequest.result;
        if (!task) {
          reject(new Error('Task not found'));
          return;
        }
        const updatedTask = { ...task, ...updates };
        const updateRequest = store.put(updatedTask);

        updateRequest.onsuccess = () => resolve();
        updateRequest.onerror = () => reject(updateRequest.error);
      }
    });
  }

  async deleteTask(id: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  close() {
    this.isClosing = true;
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

export const taskDB = new TaskDatabase();