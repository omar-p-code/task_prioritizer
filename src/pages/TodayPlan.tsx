import { useBrain } from '../hooks/useBrain';
import TaskCard from '../components/common/TaskCard';

export default function TodayPlan() {
   const { todayPlan } = useBrain();

   return (
      <div className="p-4 pb-24 min-h-screen">
         {/* Header Section */}
         <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Today's Plan</h1>
            <p className="text-gray-600 mt-1 text-lg">
               {todayPlan.totalMinutes} minutes available • Remaining{' '}
               <span className="font-semibold text-blue-600">
                  {todayPlan.remainingMinutes} minutes
               </span>
            </p>
         </div>

         <div className="mb-8">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
               <div
                  className="h-full bg-linear-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                  style={{
                     width: `${Math.min(100,
                        ((todayPlan.totalMinutes - todayPlan.remainingMinutes) /
                           (todayPlan.totalMinutes || 1)) * 100)}%`
                  }}
               />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
               <span>Time Used</span>
               <span>Time Remaining</span>
            </div>
         </div>

         {todayPlan.tasks.length > 0 ? (
            <div className="space-y-4">
               {todayPlan.tasks.map((task, index) => (
                  <div key={task.id} className="relative">
                     {/* Number Circle */}
                     <div className="absolute -left-3 top-5 w-7 h-7 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center font-bold shadow-md z-10">
                        {index + 1}
                     </div>

                     <TaskCard
                        task={task}
                     />
                  </div>
               ))}
            </div>
         ) : (
            <div className="text-center py-20">
               <div className="text-7xl mb-6">🌟</div>
               <h3 className="text-2xl font-semibold text-gray-800 mb-3">
                  A great day with no urgent tasks!
               </h3>
               <p className="text-gray-500 max-w-xs mx-auto">
                  Perfect time for deep work or reviewing your long-term goals
               </p>
            </div>
         )}

         {todayPlan.message && (
            <div className="mt-10 p-5 bg-card border border-border-primary rounded-3xl text-center">
               <p className="text-accent-primary font-bold text-sm leading-relaxed">
                  {todayPlan.message}
               </p>
            </div>
         )}
      </div>
   );
}