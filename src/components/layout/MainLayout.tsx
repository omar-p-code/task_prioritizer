import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav';

export default function MainLayout() {
   return (
      <div className="app-container">

         <header className="app-header">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-accent-primary rounded-xl flex items-center justify-center text-text-primary font-bold text-xl">
                     S
                  </div>
                  <div>
                     <h1 className="font-semibold text-xl text-text-primary">SmartFlow</h1>
                     <p className="text-xs text-text-muted -mt-1">Offline Assistant</p>
                  </div>
               </div>

               <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">
                  👤
               </div>
            </div>
         </header>

         <main className="flex-1 overflow-auto pb-20 safe-area">
            <Outlet />
         </main>

         <BottomNav />
      </div>
   );
}