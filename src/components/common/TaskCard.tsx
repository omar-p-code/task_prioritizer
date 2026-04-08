import { useState, useRef } from 'react';
import { useBrain } from '../../hooks/useBrain';
import { Trash2, Edit2 } from 'lucide-react';
import AddTaskModal from './AddTaskModal';
import { clsx } from 'clsx';
import { gsap } from 'gsap';
import type { Task } from '../../types/task';

interface TaskCardProps {
   task: Task;
   onClick?: () => void;
   onEdit?: (task: Task) => void;
}

export default function TaskCard({ task, onClick, onEdit }: TaskCardProps) {
   const { toggleComplete, deleteTask } = useBrain();
   const [isDeleting, setIsDeleting] = useState(false);
   const [isEditing, setIsEditing] = useState(false);
   const cardRef = useRef<HTMLDivElement>(null);

   const priorityColors = {
      1: 'bg-priority-1',
      2: 'bg-priority-2',
      3: 'bg-priority-3',
      4: 'bg-priority-4',
      5: 'bg-priority-5',
   };

   const handleComplete = (e: React.ChangeEvent<HTMLInputElement>) => {
      e.stopPropagation();

      if (!cardRef.current) return;

      gsap.to(cardRef.current, {
         opacity: 0,
         x: '100vw',
         duration: 0.4,
         ease: 'power1.inOut',
         onComplete: () => {
            toggleComplete(task.id);
            gsap.set(cardRef.current, { opacity: 1, x: 0 });
         }
      });
   };

   const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (isDeleting || !cardRef.current) return;

      setIsDeleting(true);

      gsap.to(cardRef.current, {
         opacity: 0,
         x: '-100vw',
         scale: 0.9,
         duration: 0.4,
         ease: 'power1.inOut',
         onComplete: () => {
            try {
               deleteTask(task.id);
            } catch (error) {
               console.error('Failed to delete task:', error);
               setIsDeleting(false);
               gsap.set(cardRef.current, { opacity: 1, x: 0, scale: 1 });
            }
         },
      });
   };

   const handleEdit = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onEdit) {
         onEdit(task);
      } else {
         setIsEditing(true);
      }
   };

   const today = new Date();
   const dueDate = task.dueDate && new Date(task.dueDate);
   dueDate?.setHours(0, 0, 0, 0);
   today.setHours(0, 0, 0, 0);

   const isOverdue = dueDate && dueDate < today && !task.completed;

   return (
      <>
         <div
            ref={cardRef}
            onClick={onClick}
            className={clsx('task-card cursor-pointer group', task.completed && 'bg-card/50')}
         >
            <div className="flex items-start justify-between">
               <div className="flex-1 pr-4">
                  <div className="flex items-center gap-3">
                     <div
                        className={clsx('w-3.5 h-3.5 rounded-full shrink-0', isOverdue ? 'bg-accent-danger' : `${priorityColors[task.importance]}`, task.completed && 'bg-text-muted!')}
                     />
                     <h3 className={clsx('font-semibold text-[17px] leading-tight flex-1', task.completed ? 'line-through text-text-primary' : '')}>
                        {task.title}
                     </h3>
                  </div>
                  {task.description && (
                     <p className="text-sm text-text-muted mt-2 line-clamp-2">
                        {task.description}
                     </p>
                  )}
               </div>

               <div className={clsx("checkbox", task.completed && 'checked')} onClick={handleComplete as any}>
                  <input type="checkbox" checked={task.completed} onChange={handleComplete} />
               </div>
            </div>

            <div className="flex items-center justify-between mt-4">
               <div className="flex items-center gap-4 text-sm text-text-muted">
                  {task.dueDate && (
                     <div className={clsx(isOverdue ? 'text-accent-danger font-medium' : '')}>
                        {new Date(task.dueDate).toLocaleDateString('en-US')}
                     </div>
                  )}
                  <div className="flex items-center gap-1">⏱ {task.estimatedMinutes} min</div>
                  <div className={clsx(`px-3 py-0.5 capitalize ${isOverdue ? 'bg-accent-danger' : `${priorityColors[task.importance]}`} text-card font-bold text-xs rounded-full`)}>
                     {task.category}
                  </div>
               </div>

               <div className="flex items-center gap-1 transition-opacity">
                  <button
                     onClick={handleEdit}
                     className={clsx("p-2 text-text-secondary active:text-accent-primary active:bg-accent-primary/40 rounded-lg transition cursor-pointer")}
                     title="edit task"
                  >
                     <Edit2 size={18} />
                  </button>

                  <button
                     onClick={handleDelete}
                     disabled={isDeleting}
                     className={clsx("p-2 text-text-secondary active:text-accent-danger active:bg-accent-danger/40 rounded-lg transition disabled:opacity-50 cursor-pointer")}
                     title="delete task"
                  >
                     <Trash2 size={18} />
                  </button>
               </div>
            </div>
         </div>
         <AddTaskModal isOpen={isEditing} onClose={() => setIsEditing(false)} task={task} />
      </>
   );
}