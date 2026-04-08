import { useBrain } from '../hooks/useBrain';

export default function EisenhowerMatrix() {
  const { tasks, eisenhowerCounts } = useBrain();

  const quadrants = [
    { key: 'do', label: 'Do Now', color: 'quadrant-do', count: eisenhowerCounts.do },
    { key: 'schedule', label: 'Schedule', color: 'quadrant-schedule', count: eisenhowerCounts.schedule },
    { key: 'delegate', label: 'Delegate', color: 'quadrant-delegate', count: eisenhowerCounts.delegate },
    { key: 'delete', label: 'Delete', color: 'quadrant-delete', count: eisenhowerCounts.delete },
  ];

  return (
    <div className="p-4 pb-24">
      <h1 className="text-3xl font-bold mb-6">Eisenhower Matrix</h1>

      <div className="grid grid-cols-2 gap-3">
        {quadrants.map((q) => (
          <div
            key={q.key}
            className={`quadrant-${q.key} rounded-3xl p-5 min-h-[180px] flex flex-col justify-between`}
          >
            <div>
              <h3 className="font-semibold text-lg">{q.label}</h3>
              <p className="text-sm opacity-90 mt-1">Tasks: {q.count}</p>
            </div>
            <div className="text-4xl opacity-70 mt-auto">
              {q.key === 'do' && '⚡'}
              {q.key === 'schedule' && '📅'}
              {q.key === 'delegate' && '👥'}
              {q.key === 'delete' && '🗑️'}
            </div>
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-gray-500 mt-8">
        Long press a task to move it between quadrants (coming soon)
      </p>
    </div>
  );
}