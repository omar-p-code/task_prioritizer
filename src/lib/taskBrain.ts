import type { Task } from '../types/task';

export class TaskBrain {
  private tasks: Task[] = [];

  setTasks(tasks: Task[]) {
    this.tasks = [...tasks];
  }

  // ==================== PRIORITY SCORING ====================
  private calculatePriorityScore(task: Task): number {
    if (task.completed) return -Infinity;

    const now = new Date();
    const daysUntilDue = task.dueDate
      ? Math.ceil((task.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : 30; // no deadline = low urgency

    // Urgency component (0-100)
    let urgency = 0;
    if (daysUntilDue <= 0) urgency = 100;                    // overdue
    else if (daysUntilDue <= 1) urgency = 90;
    else if (daysUntilDue <= 3) urgency = 70;
    else if (daysUntilDue <= 7) urgency = 50;
    else urgency = Math.max(10, 40 - daysUntilDue * 2);


    const importanceScore = task.importance * 20;

    // Effort penalty (long tasks get slight penalty)
    const effortPenalty = Math.min(30, task.estimatedMinutes / 10);

    // Category bonus
    const categoryBonus = {
      health: 15,
      work: 10,
      finance: 5,
      personal: 0,
      other: 0,
    }[task.category];

    // Dependencies bonus (tasks that unlock others get higher score)
    const dependencyBonus = task.dependencies && task.dependencies.length > 0 ? 15 : 0;

    return (
      importanceScore + urgency + categoryBonus + dependencyBonus - effortPenalty
    );
  }

  // ==================== EISENHOWER MATRIX ====================
  getEisenhowerQuadrant(task: Task): 'do' | 'schedule' | 'delegate' | 'delete' {
    const isUrgent = task.isUrgent !== undefined
      ? task.isUrgent
      : this.calculatePriorityScore(task) > 70;

    const isImportant = task.isImportant !== undefined
      ? task.isImportant
      : task.importance >= 4;

    if (isUrgent && isImportant) return 'do';        // Do immediately
    if (!isUrgent && isImportant) return 'schedule'; // Plan it
    if (isUrgent && !isImportant) return 'delegate'; // Quick or outsource
    return 'delete';                                 // Low value
  }

  // ==================== MAIN PRIORITIZER ====================
  getPrioritizedTasks(forTodayOnly = false): Task[] {
    let filtered = this.tasks.filter(t => !t.completed);

    if (forTodayOnly) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      filtered = filtered.filter(t => {
        if (!t.dueDate) return new Date();
        return t.dueDate >= today && t.dueDate < tomorrow;
      });
    }

    return filtered
      .sort((a, b) => this.calculatePriorityScore(b) - this.calculatePriorityScore(a))
      .slice(0, 20);
  }

  // ==================== DAILY PLAN ====================
  getDailyPlan(availableMinutesToday: number = 480) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const allTodayTasks = this.tasks.filter(task => {
      if (!task.dueDate) return false;
      const due = new Date(task.dueDate);
      return due >= todayStart && due < todayEnd;
    });

    const usedMinutes = allTodayTasks.reduce((sum, task) => {
      return sum + task.estimatedMinutes;
    }, 0);

    let pendingTasks = allTodayTasks.filter(task => !task.completed);

    pendingTasks.sort((a, b) => this.calculatePriorityScore(b) - this.calculatePriorityScore(a));

    let remaining = Math.max(0, availableMinutesToday - usedMinutes);
    const plan: Task[] = [];

    for (const task of pendingTasks) {
      if (task.estimatedMinutes <= remaining) {
        plan.push(task);
      } else {
        break;
      }
    }

    return {
      tasks: plan,
      totalMinutes: availableMinutesToday,
      remainingMinutes: remaining,
      usedMinutes: usedMinutes,
      message: plan.length > 0
        ? `${usedMinutes} min out of ${availableMinutesToday} min have been allocated`
        : remaining < 30 && remaining > 0
          ? `Only ${remaining} minutes left — focus on the most critical tasks!`
          : remaining > 120 && remaining < 480
            ? `You have ${remaining} free minutes today — consider adding some tasks!`
            : 'Today without urgent tasks — an excellent time for in-depth work!',
    };
  }

  // ==================== RULE-BASED AI ASSISTANT ====================
  respondToQuery(query: string): string {
    const lower = query.toLowerCase().trim()

    if (lower.includes('prioritize') || lower.includes('today') || lower.includes('plan')) {
      const plan = this.getDailyPlan();
      return `📅 **Today's AI Plan**\n${plan.tasks
        .map((t, i) => `${i + 1}. ${t.title} (${t.estimatedMinutes}min)`)
        .join('\n')}\n\n${plan.message}`;
    }

    if (lower.includes('urgent') || lower.includes('overdue')) {
      const urgent = this.tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date());
      return urgent.length
        ? `🚨 You have ${urgent.length} overdue tasks:\n${urgent.map(t => `- ${t.title}`).join('\n')}`
        : '✅ No overdue tasks — you’re crushing it!';
    }

    if (lower.includes('add task') || lower.includes('new task')) {
      return '✅ Just call `addTask()` from your UI with the new task object. I’ll auto-score it!';
    }

    if (lower.includes('eisenhower') || lower.includes('matrix')) {
      const matrix = {
        do: this.tasks.filter(t => this.getEisenhowerQuadrant(t) === 'do'),
        schedule: this.tasks.filter(t => this.getEisenhowerQuadrant(t) === 'schedule'),
        delegate: this.tasks.filter(t => this.getEisenhowerQuadrant(t) === 'delegate'),
        delete: this.tasks.filter(t => this.getEisenhowerQuadrant(t) === 'delete'),
      };
      return `🧠 Eisenhower Matrix:\nDo: ${matrix.do.length} | Schedule: ${matrix.schedule.length} | Delegate: ${matrix.delegate.length} | Delete: ${matrix.delete.length}`;
    }

    // Default helpful responses
    return "🤖 I'm your offline brain! Try:\n• 'prioritize today'\n• 'urgent tasks'\n• 'eisenhower matrix'";
  }

  // ==================== Helpers ====================
  addTask(taskData: Omit<Task, 'id' | 'createdAt'>): Task {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    this.tasks.push(newTask);
    return newTask;
  }
}


export const brain = new TaskBrain();