import { useState } from 'react';
import type { CreateTask, Task } from '../../types/task';
import { categories, icons } from '../../constants';
import { brain } from '../../lib/taskBrain';
import { useBrain } from '../../hooks/useBrain';

interface AddTaskModalProps {
   isOpen: boolean;
   onClose: () => void;
   onAddTask?: (task: CreateTask) => void;
   task: Task | null;
}

export default function AddTaskModal({ isOpen, onClose, onAddTask, task }: AddTaskModalProps) {
   const { updateTask } = useBrain();
   const isEditMode = !!task;

   const [formData, setFormData] = useState<CreateTask>({
      title: isEditMode ? task.title : '',
      description: isEditMode ? task.description || '' : '',
      dueDate: isEditMode ? new Date(task.dueDate || Date.now()) : new Date(),
      importance: isEditMode ? task.importance : 3,
      estimatedMinutes: task ? task.estimatedMinutes : 30,
      category: isEditMode ? task.category : 'work',
      completed: isEditMode ? task.completed : false,
   });

   const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.title.trim()) return;

      if (isEditMode && task) {
         const updatedTask: Task = {
            ...task,
            ...formData,
         };
         updateTask(task.id, updatedTask);
      } else {
         onAddTask ? onAddTask(formData) :
            brain.addTask(formData);
      }

      setFormData({
         title: '',
         description: '',
         dueDate: null,
         importance: 3,
         estimatedMinutes: 30,
         category: 'work',
         completed: false,
      });

      onClose();
   };

   const handleChange = (field: keyof CreateTask, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
   };

   if (!isOpen) return null;

   return (
      <div className="fixed top-0 inset-0 bg-primary/40 backdrop-blur-sm z-99999 flex items-center sm:items-center justify-center px-5 max-h-dvh">

         <div
            className="bg-card w-full rounded-md overflow-y-auto shadow-xl max-h-[80vh] scrollbar-thin relative"
            onClick={e => e.stopPropagation()}
         >
            <div className="px-6 pt-6 pb-4 border-b flex items-center justify-between sticky top-0 left-0 bg-card/20 backdrop-blur-xs">
               <h2 className="text-2xl font-bold capitalize">Add new task</h2>
               <button
                  onClick={onClose}
                  className="text-3xl text-text-primary hover:text-text-secondary transition cursor-pointer"
               >
                  <icons.close />
               </button>
            </div>
            {/* Title */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
               <div>
                  <label className="block text-sm font-medium text-text-primary mb-1">
                     Title
                  </label>
                  <input
                     type="text"
                     value={formData.title}
                     onChange={(e) => handleChange('title', e.target.value)}
                     placeholder="e.g: Finishing the project's report"
                     className="input-field"
                     required
                  />
               </div>

               {/* Description */}
               <div>
                  <label className="block text-sm font-medium text-text-primary mb-1">
                     Description (optional)
                  </label>
                  <textarea
                     value={formData.description}
                     onChange={(e) => handleChange('description', e.target.value)}
                     placeholder="More Details..."
                     rows={3}
                     className="input-field resize-y min-h-[80px]"
                  />
               </div>

               <div className="grid grid-cols-2 gap-4">
                  {/* Due Date */}
                  <div className='h-full flex flex-col justify-end'>
                     <label className="block text-sm font-medium text-text-primary mb-1">
                        Due Date
                     </label>
                     <input
                        type="date"
                        value={formData.dueDate ? new Date().toISOString().split('T')[0] : new Date().toISOString().split('T')[0]}
                        onChange={(e) => handleChange('dueDate', e.target.value ? new Date(e.target.value) : new Date())}
                        className="input-field"
                     />
                  </div>

                  {/* Estimated Time */}
                  <div className='h-full flex flex-col justify-end'>
                     <label className="block text-sm font-medium text-text-primary mb-1">
                        Estimated Time (min)
                     </label>
                     <input
                        type="number"
                        value={formData.estimatedMinutes}
                        onChange={(e) => handleChange('estimatedMinutes', parseInt(e.target.value) || 30)}
                        min="5"
                        max="480"
                        className="input-field"
                     />
                  </div>
               </div>

               {/* Importance */}
               <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                     Importance Lv
                  </label>
                  <div className="flex gap-2">
                     {[1, 2, 3, 4, 5].map((level) => (
                        <button
                           key={level}
                           type="button"
                           onClick={() => handleChange('importance', level)}
                           className={`flex-1 py-3 rounded-2xl text-sm font-medium transition-all text-primary ${formData.importance === level
                              ? 'bg-accent-primary shadow'
                              : ' text-text-primary bg-primary'
                              }`}
                        >
                           {level}
                        </button>
                     ))}
                  </div>
               </div>

               {/* Category */}
               <div>
                  <label className="block text-sm font-medium text-text-primary mb-2">
                     category
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                     {categories.map((cat) => (
                        <button
                           key={cat.value}
                           type="button"
                           onClick={() => handleChange('category', cat.value)}
                           className={`py-3 rounded-2xl text-sm font-medium transition-all ${formData.category === cat.value
                              ? 'bg-accent-primary shadow'
                              : ' text-text-primary bg-primary'
                              }`}
                        >
                           {cat.label}
                        </button>
                     ))}
                  </div>
               </div>

               <button
                  type="submit"
                  className="w-full btn-primary py-4 text-lg font-semibold mt-4"
               >
                  {isEditMode ? 'Update Task' : 'Add Task'}
               </button>
            </form>
         </div>
      </div>
   );
}