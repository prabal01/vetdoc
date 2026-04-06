import { useState, useEffect, useCallback } from 'react';
import { 
  Calendar, Users, Settings, Search, Bell, ChevronRight,
  Pill, Clock, CheckCircle2, Play, UserCheck, XCircle,
  PawPrint, X, Syringe, Stethoscope, Droplet, LogOut
} from 'lucide-react';
import { fetchAppointments, updateAppointmentStatus, fetchPetDetail, loginStaff } from './api';

interface Staff {
  id: string;
  name: string;
  role: 'VET' | 'RECEPTIONIST';
  email: string;
}

interface Appointment {
  id: string;
  pet_name: string;
  pet_avatar: string;
  breed: string;
  species: string;
  owner_name: string;
  owner_phone: string;
  vet_name: string;
  reason: string;
  status: string;
  scheduled_at: string;
  pet_id: string;
}

interface HealthRecord {
  id: string;
  record_type: string;
  title: string;
  description: string;
  record_date: string;
  status: string;
}

interface PetDetail {
  id: string;
  name: string;
  breed: string;
  species: string;
  gender: string;
  dob: string;
  weight_kg: number;
  avatar_url: string;
  health_records: HealthRecord[];
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string }> = {
  scheduled: { label: 'Scheduled', bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200' },
  'checked-in': { label: 'Checked In', bg: 'bg-brand-sky/10', text: 'text-brand-sky', border: 'border-brand-sky/30' },
  'in-consultation': { label: 'In Consultation', bg: 'bg-[#FDF6EA]', text: 'text-brand-amber', border: 'border-brand-amber/30' },
  completed: { label: 'Completed', bg: 'bg-brand-primary/10', text: 'text-brand-primary', border: 'border-slate-100' },
  'no-show': { label: 'No Show', bg: 'bg-red-50', text: 'text-red-500', border: 'border-red-100' },
  cancelled: { label: 'Cancelled', bg: 'bg-slate-50', text: 'text-slate-400', border: 'border-slate-100' },
};

const RECORD_ICONS: Record<string, typeof Syringe> = {
  vaccination: Syringe,
  checkup: Stethoscope,
  treatment: Droplet,
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<Staff | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [petDetail, setPetDetail] = useState<PetDetail | null>(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // ─── LOGIN HANDLER ──────────────────────────────────────────────
  async function handleLogin(email: string) {
    try {
      const staff = await loginStaff(email);
      setCurrentUser(staff);
      setLoginError('');
    } catch (err) {
      setLoginError('Login failed. Ensure the server is running.');
    }
  }

  // ─── QUEUE MANAGEMENT ───────────────────────────────────────────
  const loadAppointments = useCallback(async () => {
    if (!currentUser) return;
    const data = await fetchAppointments('hosp-1');
    setAppointments(data);
    setLoading(false);
  }, [currentUser]);

  useEffect(() => {
    loadAppointments();
    // Auto-sync every 5 seconds to keep Receptionist and Vet in sync seamlessly
    const interval = setInterval(loadAppointments, 5000);
    return () => clearInterval(interval);
  }, [loadAppointments]);

  async function handleStatusChange(apptId: string, newStatus: string) {
    const updated = await updateAppointmentStatus(apptId, newStatus);
    setAppointments(prev => prev.map(a => a.id === apptId ? { ...a, ...updated } : a));
    if (selectedAppt?.id === apptId) {
      setSelectedAppt({ ...selectedAppt, ...updated });
    }
  }

  async function openDrawer(appt: Appointment) {
    setSelectedAppt(appt);
    setDrawerLoading(true);
    const detail = await fetchPetDetail(appt.pet_id);
    setPetDetail(detail);
    setDrawerLoading(false);
  }

  function closeDrawer() {
    setSelectedAppt(null);
    setPetDetail(null);
  }

  function formatTime(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
      hour: 'numeric', minute: '2-digit', hour12: true
    });
  }

  // ─── RENDER LOGIN SCREEN ──────────────────────────────────────────
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="h-12 w-12 bg-brand-primary rounded-xl flex items-center justify-center text-white font-bold text-2xl">H</div>
            <div>
              <h1 className="font-heading font-bold text-2xl leading-tight text-brand-navy">Happy Paws</h1>
              <p className="text-brand-sky text-xs uppercase tracking-wider font-semibold">Clinic OS</p>
            </div>
          </div>

          <h2 className="text-center font-bold text-lg mb-6 text-brand-navy">Select Profile to Login</h2>
          
          <div className="space-y-4">
            <button 
              onClick={() => handleLogin('sarah@vetdoc.com')}
              className="w-full p-4 border-2 border-slate-100 rounded-xl flex items-center justify-between hover:border-brand-primary hover:bg-brand-primary/5 transition-all text-left"
            >
              <div>
                <h3 className="font-bold text-brand-navy">Dr. Sarah Miller</h3>
                <p className="text-xs text-brand-primary font-bold uppercase tracking-wider">Veterinarian</p>
              </div>
              <ChevronRight className="text-slate-300" />
            </button>

            <button 
              onClick={() => handleLogin('mike@vetdoc.com')}
              className="w-full p-4 border-2 border-slate-100 rounded-xl flex items-center justify-between hover:border-brand-sky hover:bg-brand-sky/5 transition-all text-left"
            >
              <div>
                <h3 className="font-bold text-brand-navy">Mike Reynolds</h3>
                <p className="text-xs text-brand-sky font-bold uppercase tracking-wider">Receptionist</p>
              </div>
              <ChevronRight className="text-slate-300" />
            </button>
          </div>

          {loginError && <p className="text-red-500 text-sm text-center mt-4 font-semibold">{loginError}</p>}
        </div>
      </div>
    );
  }

  // ─── RBAC QUEUE LOGIC ─────────────────────────────────────────────
  // Vets primarily see Checked-In and In-Consultation patients.
  // Receptionists see Scheduled, and manage Check-ins.
  const isReceptionist = currentUser.role === 'RECEPTIONIST';
  const isVet = currentUser.role === 'VET';

  let activeQueue = appointments.filter(a => !['completed', 'cancelled', 'no-show'].includes(a.status));
  if (isVet) {
    // Vets focus on their ready patients
    activeQueue = activeQueue.filter(a => ['checked-in', 'in-consultation'].includes(a.status));
  }

  const completedQueue = appointments.filter(a => ['completed', 'cancelled', 'no-show'].includes(a.status));
  const inConsultation = appointments.find(a => a.status === 'in-consultation');

  // ─── RENDER MAIN DASHBOARD ────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-brand-navy">

      {/* Sidebar */}
      <aside className="w-72 vet-sidebar shrink-0 flex flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="mb-8 px-2 flex items-center gap-3">
            <div className="h-10 w-10 bg-brand-primary rounded-xl flex items-center justify-center text-white font-bold text-xl">H</div>
            <div>
              <h1 className="font-heading font-bold text-lg leading-tight text-white">Happy Paws</h1>
              <p className="text-brand-sky text-xs uppercase tracking-wider font-semibold">Clinic OS</p>
            </div>
          </div>
          
          {/* User Profile Badge */}
          <div className="mb-6 mx-2 p-3 bg-white/10 rounded-xl flex items-center justify-between">
            <div>
               <p className="text-white text-sm font-bold">{currentUser.name}</p>
               <p className="text-brand-sky text-[10px] font-bold uppercase">{currentUser.role}</p>
            </div>
            <button onClick={() => setCurrentUser(null)} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-white" title="Log out">
               <LogOut size={16} />
            </button>
          </div>

          <nav className="space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 bg-white/10 rounded-lg text-white font-medium"><Calendar size={18} /> Today's Queue</button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-colors"><Users size={18} /> Patients</button>
            <button className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-lg font-medium transition-colors"><Settings size={18} /> Settings</button>
          </nav>
        </div>

        {/* Current Patient Widget */}
        {inConsultation && (
          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <p className="text-xs text-brand-amber font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-brand-amber animate-pulse"></span>
              In Consultation
            </p>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-slate-300 overflow-hidden shrink-0">
                <img src={inConsultation.pet_avatar} alt={inConsultation.pet_name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-white text-sm truncate">{inConsultation.pet_name}</h4>
                <p className="text-xs text-slate-400 truncate">{inConsultation.vet_name}</p>
              </div>
            </div>
            <button onClick={() => openDrawer(inConsultation)} className="w-full py-2 bg-brand-primary hover:bg-brand-primary/80 transition-colors text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1">
              Open Chart <ChevronRight size={14} />
            </button>
          </div>
        )}
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <h2 className="text-xl font-heading font-bold">
            {isVet ? "Doctor's Consult Queue" : "Front Desk Queue"}
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input type="text" placeholder="Search patient or owner..." className="pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm w-64 focus:ring-2 focus:ring-brand-primary/20 outline-none" />
            </div>
            <button className="p-2 text-slate-400 hover:text-brand-navy relative">
              <Bell size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8 bg-slate-50/50 relative">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-pulse flex flex-col items-center gap-3">
                <PawPrint size={40} className="text-brand-primary/30" />
                <p className="text-slate-400 text-sm">Syncing queue...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Active Queue */}
              <div className="space-y-3 mb-8">
                {activeQueue.length === 0 && (
                  <div className="text-center py-10 bg-white border border-slate-200 border-dashed rounded-xl">
                    <PawPrint size={40} className="text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">No patients ready right now.</p>
                  </div>
                )}
                
                {activeQueue.map(appt => {
                  const config = STATUS_CONFIG[appt.status] || STATUS_CONFIG.scheduled;
                  return (
                    <div
                      key={appt.id}
                      onClick={() => openDrawer(appt)}
                      className={`bg-white border ${config.border} rounded-xl p-4 flex items-center justify-between hover:border-brand-primary/30 transition-all cursor-pointer`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="h-12 w-12 rounded-full bg-slate-100 overflow-hidden shrink-0">
                          <img src={appt.pet_avatar} alt={appt.pet_name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-brand-navy truncate">{appt.pet_name} ({appt.breed})</h4>
                          <p className="text-sm text-slate-500 truncate">{appt.reason} • Owner: {appt.owner_name}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 shrink-0 pl-4">
                        <div className="text-right hidden sm:block">
                          <p className="text-xs text-slate-400 flex items-center gap-1 justify-end"><Clock size={12} /> {formatTime(appt.scheduled_at)}</p>
                          <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md ${config.bg} ${config.text} text-[10px] font-bold uppercase`}>
                            {config.label}
                          </span>
                        </div>

                        {/* Quick Action Buttons (RBAC RESTRICTED) */}
                        <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                          
                          {/* Receptionist Actions */}
                          {isReceptionist && appt.status === 'scheduled' && (
                            <button onClick={() => handleStatusChange(appt.id, 'checked-in')} className="p-2 hover:bg-brand-sky/10 text-brand-sky rounded-lg transition-colors" title="Check In">
                              <UserCheck size={18} />
                            </button>
                          )}
                          {isReceptionist && appt.status === 'scheduled' && (
                            <button onClick={() => handleStatusChange(appt.id, 'no-show')} className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors" title="No Show">
                              <XCircle size={18} />
                            </button>
                          )}
                          {isReceptionist && appt.status === 'in-consultation' && (
                            <button onClick={() => handleStatusChange(appt.id, 'completed')} className="p-2 hover:bg-brand-primary/10 text-brand-primary rounded-lg transition-colors" title="Finalize & Bill">
                              <CheckCircle2 size={18} />
                            </button>
                          )}

                          {/* Vet Actions */}
                          {isVet && appt.status === 'checked-in' && (
                            <button onClick={() => handleStatusChange(appt.id, 'in-consultation')} className="p-2 hover:bg-[#FDF6EA] text-brand-amber rounded-lg transition-colors" title="Start Consultation">
                              <Play size={18} />
                            </button>
                          )}
                          {isVet && appt.status === 'in-consultation' && (
                             <button onClick={() => handleStatusChange(appt.id, 'completed')} className="p-2 hover:bg-brand-primary/10 text-brand-primary rounded-lg transition-colors" title="Finish Consultation">
                               <CheckCircle2 size={18} />
                             </button>
                          )}

                        </div>
                        <ChevronRight size={20} className="text-slate-300" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Completed Queue for Receptionist to review */}
              {isReceptionist && completedQueue.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Today's Completed Visits</h4>
                  <div className="space-y-2">
                    {completedQueue.map(appt => {
                      const config = STATUS_CONFIG[appt.status] || STATUS_CONFIG.completed;
                      return (
                        <div key={appt.id} onClick={() => openDrawer(appt)} className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex items-center justify-between opacity-75 hover:opacity-100 transition-all cursor-pointer">
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-sm text-brand-navy">{appt.pet_name}</span>
                            <span className="text-xs text-slate-500 hidden sm:inline">{appt.owner_name}</span>
                          </div>
                          <span className={`${config.bg} ${config.text} text-[10px] uppercase font-bold px-2 py-0.5 rounded`}>{config.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Side Drawer (EHR Chart) */}
      {selectedAppt && (
        <div className="w-96 border-l border-slate-200 bg-white h-screen overflow-auto shrink-0 sticky top-0 shadow-[-10px_0_30px_rgb(0,0,0,0.03)] z-20">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-heading font-bold text-lg">Patient Chart</h3>
              <button onClick={closeDrawer} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><X size={18} /></button>
            </div>

            {drawerLoading ? (
              <div className="flex items-center justify-center h-40">
                <div className="animate-pulse text-slate-400 text-sm">Loading chart...</div>
              </div>
            ) : petDetail ? (
              <div className="space-y-6">
                
                {/* Pet Info */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <div className="h-16 w-16 rounded-full bg-slate-200 overflow-hidden shrink-0">
                    <img src={petDetail.avatar_url} alt={petDetail.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-navy text-lg">{petDetail.name}</h4>
                    <p className="text-sm text-slate-500">{petDetail.breed}</p>
                    <p className="text-xs text-slate-400">{petDetail.weight_kg} kg</p>
                  </div>
                </div>

                {/* Visit Info */}
                <div className="p-4 border border-slate-200 rounded-xl">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-bold text-sm text-brand-navy">Current Visit</h4>
                    <span className={`${STATUS_CONFIG[selectedAppt.status]?.bg} ${STATUS_CONFIG[selectedAppt.status]?.text} text-[10px] font-bold uppercase px-2 py-0.5 rounded`}>
                       {STATUS_CONFIG[selectedAppt.status]?.label}
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-slate-500">Reason</span><span className="font-semibold text-right">{selectedAppt.reason}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Owner</span><span className="font-semibold text-right">{selectedAppt.owner_name}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Phone</span><span className="font-semibold text-right">{selectedAppt.owner_phone || '+91 99887 76655'}</span></div>
                  </div>
                </div>

                {/* RBAC Restricted Area: Vets only */}
                {isVet ? (
                  <div>
                    <h4 className="font-bold text-sm mb-3 text-brand-navy">Clinical Actions</h4>
                    <div className="grid grid-cols-2 gap-2 mb-6">
                      <button className="flex flex-col items-center justify-center gap-2 p-3 bg-brand-sky/10 text-brand-sky rounded-xl text-sm font-semibold hover:bg-brand-sky/20 transition-colors">
                        <Stethoscope size={18} /> Write Notes
                      </button>
                      <button className="flex flex-col items-center justify-center gap-2 p-3 bg-brand-primary/10 text-brand-primary rounded-xl text-sm font-semibold hover:bg-brand-primary/20 transition-colors">
                        <Pill size={18} /> Prescribe
                      </button>
                    </div>

                    <h4 className="font-bold text-sm mb-3 text-brand-navy">Medical History</h4>
                    <div className="space-y-2">
                      {petDetail.health_records.map(rec => {
                        const Icon = RECORD_ICONS[rec.record_type] || Stethoscope;
                        return (
                          <div key={rec.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                            <Icon size={16} className="text-slate-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-brand-navy truncate">{rec.title}</p>
                              <p className="text-xs text-slate-400">{new Date(rec.record_date).toLocaleDateString('en-IN')}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 p-4 bg-slate-50 border border-slate-100 rounded-xl text-center">
                    <UserCheck size={24} className="text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">Medical history is restricted to veterinary staff.</p>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
