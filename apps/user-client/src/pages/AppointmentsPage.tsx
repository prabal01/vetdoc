import { useEffect, useState } from 'react';
import { fetchAppointments } from '../api';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, ChevronRight, CalendarPlus, PawPrint } from 'lucide-react';

interface Appointment {
  id: string;
  pet_name: string;
  pet_avatar: string;
  breed: string;
  species: string;
  owner_name: string;
  vet_name: string;
  reason: string;
  status: string;
  scheduled_at: string;
  hospital_id: string;
}

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  scheduled: { label: 'Upcoming', bg: 'bg-brand-sky/10', text: 'text-brand-sky' },
  'checked-in': { label: 'Checked In', bg: 'bg-brand-sky/10', text: 'text-brand-sky' },
  'in-consultation': { label: 'In Progress', bg: 'bg-[#FDF6EA]', text: 'text-brand-amber' },
  completed: { label: 'Completed', bg: 'bg-brand-primary/10', text: 'text-brand-primary' },
  cancelled: { label: 'Cancelled', bg: 'bg-red-50', text: 'text-red-500' },
  'no-show': { label: 'No Show', bg: 'bg-slate-100', text: 'text-slate-500' },
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments('owner-1').then(data => {
      setAppointments(data);
      setLoading(false);
    });
  }, []);

  function formatTime(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
      hour: 'numeric', minute: '2-digit', hour12: true
    });
  }

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      weekday: 'short', month: 'short', day: 'numeric'
    });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <PawPrint size={40} className="text-brand-primary/30" />
          <p className="text-slate-400 text-sm font-medium">Loading appointments...</p>
        </div>
      </div>
    );
  }

  const upcoming = appointments.filter(a => a.status !== 'completed' && a.status !== 'cancelled');
  const past = appointments.filter(a => a.status === 'completed' || a.status === 'cancelled');

  return (
    <div className="px-6 space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-slate-500 font-medium text-sm mb-1">Schedule</p>
          <h2 className="text-3xl font-bold text-brand-navy">Appointments</h2>
        </div>
        <button className="flex items-center gap-2 bg-brand-primary text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-primary/90 transition-colors shadow-sm">
          <CalendarPlus size={16} />
          Book Visit
        </button>
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Active & Upcoming</h3>
          <div className="space-y-3">
            {upcoming.map(appt => {
              const config = STATUS_CONFIG[appt.status] || STATUS_CONFIG.scheduled;
              return (
                <div key={appt.id} className="dossier-card p-4 flex gap-4 items-center hover:-translate-y-0.5 transition-all">
                  <div className="h-12 w-12 rounded-full bg-slate-100 overflow-hidden flex-shrink-0">
                    <img src={appt.pet_avatar} alt={appt.pet_name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-brand-navy text-sm">{appt.pet_name} — {appt.reason}</h4>
                      <span className={`${config.bg} ${config.text} text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded flex-shrink-0`}>
                        {config.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(appt.scheduled_at)} • {formatTime(appt.scheduled_at)}</span>
                      <span className="flex items-center gap-1"><MapPin size={12} /> {appt.vet_name}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Past */}
      {past.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Past Visits</h3>
          <div className="space-y-3">
            {past.map(appt => {
              const config = STATUS_CONFIG[appt.status] || STATUS_CONFIG.completed;
              return (
                <div key={appt.id} className="dossier-card p-4 flex gap-4 items-center opacity-70">
                  <div className="h-12 w-12 rounded-full bg-slate-100 overflow-hidden flex-shrink-0">
                    <img src={appt.pet_avatar} alt={appt.pet_name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-brand-navy text-sm">{appt.pet_name} — {appt.reason}</h4>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(appt.scheduled_at)}</span>
                      <span className={`${config.bg} ${config.text} text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded`}>
                        {config.label}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
