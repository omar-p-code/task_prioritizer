import { useBrain } from '../hooks/useBrain';
import TaskCard from '../components/common/TaskCard';
import { useNavigate } from 'react-router-dom';
import AddTaskModal from '../components/common/AddTaskModal';
import { useState } from 'react';
import { icons } from '../constants';


export default function Dashboard() {
   const [showAddModal, setShowAddModal] = useState(false);
   const { addTask } = useBrain();

   const {
      prioritizedTasks,
      todayPlan,
      overdueCount,
      completedTasks,
      pendingTasks,
      askAI
   } = useBrain();

   const navigate = useNavigate();

   const topTasks = prioritizedTasks.slice(0, 3);

   return (
      <div className="p-4 space-y-6 pb-24">
         {/* Greeting */}
         <div>
            <h2 className="text-2xl font-bold text-text-primary">Good Morning</h2>
            <p className="text-text-secondary mt-1">Let's make a productive day</p>
         </div>

         {/* Today Summary Card */}
         <div className="bg-linear-to-r from-accent-primary to-accent-success text-text-primary rounded-3xl p-6">
            <div className="flex justify-between items-start">
               <div>
                  <p className="text-blue-100 text-sm">Today's Plan</p>
                  <h3 className="text-3xl font-bold mt-1">{todayPlan.tasks.length} Tasks</h3>
                  <p className="text-blue-100 mt-1">
                     {todayPlan.totalMinutes} min • remain {todayPlan.remainingMinutes} min
                  </p>
               </div>
               <div className="text-right">
                  <div className="text-4xl"><icons.Lightning className='bg-accent-warning bg-clip-text text-accent-warning drop-shadow-lg drop-shadow-accent-warning' /></div>
               </div>
            </div>
         </div>

         <div className="grid grid-cols-3 gap-3">
            <div className="bg-card rounded-2xl p-4 text-center">
               <div className="text-2xl font-bold text-accent-warning">{overdueCount}</div>
               <div className="text-xs text-text-primary mt-1">late</div>
            </div>
            <div className="bg-card rounded-2xl p-4 text-center">
               <div className="text-2xl font-bold text-accent-success">{completedTasks}</div>
               <div className="text-xs text-text-primary mt-1">completed</div>
            </div>
            <div className="bg-card rounded-2xl p-4 text-center">
               <div className="text-2xl font-bold text-accent-primary">{pendingTasks}</div>
               <div className="text-xs text-text-primary mt-1">In progress</div>
            </div>
         </div>

         <div>
            <div className="flex items-center justify-between mb-4">
               <h3 className="font-semibold text-lg">Tody's Priorities</h3>
               <button
                  onClick={() => navigate('/today')}
                  className="text-accent-primary hover:text-accent-primary-hover text-sm font-medium cursor-pointer transition-colors duration-300 active:text-accent-primary-hover"
               >
                  Show All →
               </button>
            </div>

            <div className="space-y-3">
               {topTasks.length > 0 ? (
                  topTasks.map(task => (
                     <TaskCard
                        key={task.id}
                        task={task}
                     />
                  ))
               ) : (
                  <div className="text-center py-10 text-text-primary">
                     No Tasks Today
                  </div>
               )}
            </div>
         </div>

         {/* AI Quick Suggestion */}
         <div className="bg-card rounded-3xl p-5 border border-border-primary">
            <div className="flex items-center gap-3">
               <div className="text-3xl text-accent-primary"><icons.ai /></div>
               <div>
                  <p className="font-medium text-text-primary">AI Assistant Suggestion</p>
                  <p className="text-sm text-text-secondary mt-1">
                     Today is a good day to start creative tasks in the morning.
                  </p>
               </div>
            </div>
            <button
               onClick={() => askAI("Today's Plan")}
               className="mt-4 w-full btn-primary cursor-pointer"
            >
               Order a Plan
            </button>
         </div>

         <button
            onClick={() => setShowAddModal(true)}
            className="fixed bottom-24 right-6 w-14 h-14 bg-accent-primary hover:bg-accent-primary-hover text-white rounded-full flex items-center justify-center shadow-xl text-3xl transition-all active:scale-95 z-40 cursor-pointer"
         >
            <icons.add />
         </button>

         <AddTaskModal
            isOpen={showAddModal}
            onClose={() => setShowAddModal(false)}
            onAddTask={addTask}
         />
      </div>
   );
}