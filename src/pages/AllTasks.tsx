// src/pages/AllTasks.tsx
import { useState } from 'react';
import { useBrain } from '../hooks/useBrain';
import TaskCard from '../components/common/TaskCard';

export default function AllTasks() {
  const { tasks, addTask } = useBrain();
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const filteredTasks = tasks
    .filter(task => {
      if (filter === 'pending') return !task.completed;
      if (filter === 'completed') return task.completed;
      return true;
    })
    .sort((a, b) => (b.importance - a.importance));

  return (
    <div className="p-4 pb-24">
      <h1 className="text-3xl font-bold mb-6">All Tasks</h1>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-2xl">
        {(['all', 'pending', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${filter === f
              ? 'bg-white shadow-sm text-blue-600'
              : 'text-gray-600'
              }`}
          >
            {f === 'all' && 'All'}
            {f === 'pending' && 'Pending'}
            {f === 'completed' && 'Completed'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredTasks.length > 0 ? (
          filteredTasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))
        ) : (
          <div className="text-center py-16 text-gray-500">
            No tasks in this category
          </div>
        )}
      </div>
    </div>
  );
}