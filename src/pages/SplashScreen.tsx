// src/pages/SplashScreen.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SplashScreen() {
   const navigate = useNavigate();

   useEffect(() => {
      const timer = setTimeout(() => {
         navigate('/dashboard');
      }, 1800);

      return () => clearTimeout(timer);
   }, [navigate]);

   return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-700 flex flex-col items-center justify-center safe-area">
         <div className="text-center">

            <div className="w-24 h-24 mx-auto mb-6 bg-white rounded-2xl flex items-center justify-center shadow-xl">
               <span className="text-5xl">⚡</span>
            </div>

            <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
               SmartFlow
            </h1>
            <p className="text-blue-100 text-lg">
               Your Offline Smart Prioritizer
            </p>

            <div className="mt-12 flex flex-col items-center">
               <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
               <p className="text-white/70 mt-4 text-sm">جاري التحميل...</p>
            </div>
         </div>
      </div>
   );
}