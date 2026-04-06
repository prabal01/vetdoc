import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Home, WalletCards, CalendarDays, User, PawPrint } from 'lucide-react';
import PetPassportPage from './pages/PetPassportPage';
import PetDetailPage from './pages/PetDetailPage';
import AppointmentsPage from './pages/AppointmentsPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen pb-20 max-w-md mx-auto relative bg-[#FDFDFD] shadow-2xl overflow-hidden">

        {/* Top Bar */}
        <header className="flex justify-between items-center p-6 pt-10 sticky top-0 bg-[#FDFDFD]/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-2">
            <div className="bg-brand-primary p-1.5 rounded-lg text-white">
              <PawPrint size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-brand-primary">Vet-Doc</h1>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 py-1.5 px-3 rounded-full">
            <div className="h-6 w-6 rounded-full bg-brand-sky/30 border border-brand-sky/50 flex items-center justify-center text-xs font-bold text-brand-navy">
              S
            </div>
            <span className="text-sm font-semibold text-brand-navy">Sarah</span>
          </div>
        </header>

        {/* Main Content */}
        <main className="pb-4">
          <Routes>
            <Route path="/" element={<Navigate to="/passport" replace />} />
            <Route path="/passport" element={<PetPassportPage />} />
            <Route path="/pet/:petId" element={<PetDetailPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/profile" element={
              <div className="px-6 pt-4 text-center">
                <h2 className="text-2xl font-bold text-brand-navy mb-2">Profile</h2>
                <p className="text-slate-500 text-sm">Coming soon</p>
              </div>
            } />
          </Routes>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-100 pt-3 px-6 pb-6 flex justify-between items-center rounded-t-3xl shadow-[0_-10px_40px_rgb(0,0,0,0.03)] z-30">
          <NavLink to="/passport" className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-brand-primary' : 'text-slate-400 hover:text-brand-primary'}`
          }>
            {({ isActive }) => <>
              <WalletCards size={24} className={isActive ? 'fill-brand-primary/20' : ''} />
              <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-semibold'}`}>Passport</span>
            </>}
          </NavLink>
          <NavLink to="/appointments" className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-brand-primary' : 'text-slate-400 hover:text-brand-primary'}`
          }>
            {({ isActive }) => <>
              <CalendarDays size={24} />
              <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-semibold'}`}>Bookings</span>
            </>}
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-brand-primary' : 'text-slate-400 hover:text-brand-primary'}`
          }>
            {({ isActive }) => <>
              <User size={24} />
              <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-semibold'}`}>Profile</span>
            </>}
          </NavLink>
        </nav>

      </div>
    </BrowserRouter>
  );
}

export default App;
