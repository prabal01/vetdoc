import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchPetDetail } from '../api';
import { 
  ArrowLeft, 
  Syringe, 
  Stethoscope, 
  Droplet,
  Bell,
  PawPrint
} from 'lucide-react';

interface HealthRecord {
  id: string;
  record_type: string;
  title: string;
  description: string;
  record_date: string;
  next_due_date: string | null;
  status: string;
}

interface PetDetail {
  id: string;
  name: string;
  species: string;
  breed: string;
  gender: string;
  dob: string;
  weight_kg: number;
  avatar_url: string;
  health_records: HealthRecord[];
}

const RECORD_ICONS: Record<string, typeof Syringe> = {
  vaccination: Syringe,
  checkup: Stethoscope,
  treatment: Droplet,
};

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  upcoming: { bg: 'bg-[#FDF6EA]', text: 'text-brand-amber' },
  completed: { bg: 'bg-brand-primary/10', text: 'text-brand-primary' },
};

export default function PetDetailPage() {
  const { petId } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = useState<PetDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!petId) return;
    fetchPetDetail(petId).then(data => {
      setPet(data);
      setLoading(false);
    });
  }, [petId]);

  function getAge(dob: string): string {
    const diff = Date.now() - new Date(dob).getTime();
    const years = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
    return years === 1 ? '1 year old' : `${years} years old`;
  }

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  }

  function getDaysUntilDue(dueDate: string | null): string | null {
    if (!dueDate) return null;
    const diff = new Date(dueDate).getTime() - Date.now();
    const days = Math.ceil(diff / (24 * 60 * 60 * 1000));
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Due Today';
    return `Due in ${days} Days`;
  }

  if (loading || !pet) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <PawPrint size={40} className="text-brand-primary/30" />
          <p className="text-slate-400 text-sm font-medium">Loading health records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-brand-primary hover:text-brand-primary/70 transition-colors font-medium text-sm"
      >
        <ArrowLeft size={18} />
        Back to My Pets
      </button>

      {/* Pet Profile Header */}
      <div className="dossier-card p-1 bg-gradient-to-br from-[#E8F3ED] to-[#EAF2F6]">
        <div className="glass-card p-5 border-none shadow-none bg-white/40 rounded-xl">
          <div className="flex items-start gap-4 mb-6">
            <div className="h-20 w-20 rounded-full border-4 border-white shadow-sm overflow-hidden flex-shrink-0 bg-white">
              <img src={pet.avatar_url} alt={pet.name} className="w-full h-full object-cover" />
            </div>
            <div className="pt-1">
              <h3 className="text-3xl font-bold text-brand-navy mb-1">{pet.name}</h3>
              <p className="text-brand-primary font-medium text-sm">{pet.breed}</p>
              <p className="text-slate-500 text-sm">{getAge(pet.dob)}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 border-t border-brand-primary/10 pt-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">DOB</p>
              <p className="font-semibold text-brand-navy text-sm">{formatDate(pet.dob)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Weight</p>
              <p className="font-semibold text-brand-navy text-sm">{pet.weight_kg} kg</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 mb-1">Sex</p>
              <p className="font-semibold text-brand-navy text-sm">{pet.gender}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Health Timeline */}
      <div className="pt-2">
        <h3 className="text-xl font-bold text-brand-primary/80 mb-4">Health Timeline</h3>
        <div className="space-y-3">
          {pet.health_records.map(record => {
            const Icon = RECORD_ICONS[record.record_type] || Stethoscope;
            const style = STATUS_STYLES[record.status] || STATUS_STYLES.completed;
            const dueLabel = getDaysUntilDue(record.next_due_date);

            return (
              <div
                key={record.id}
                className={`dossier-card p-4 flex gap-4 items-center transition-all hover:-translate-y-0.5 ${
                  record.status === 'completed' ? 'opacity-75' : ''
                }`}
              >
                <div className={`h-12 w-12 rounded-xl ${style.bg} ${style.text} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1 gap-2">
                    <h4 className="font-bold text-brand-navy text-sm truncate">{record.title}</h4>
                    {record.status === 'upcoming' && dueLabel ? (
                      <span className="bg-[#FDF6EA] text-brand-amber text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded flex items-center gap-1 flex-shrink-0">
                        <Bell size={10} />
                        {dueLabel}
                      </span>
                    ) : (
                      <span className={`${style.bg} ${style.text} text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded flex-shrink-0`}>
                        {record.status}
                      </span>
                    )}
                  </div>
                  {record.description && (
                    <p className="text-xs text-slate-500 mb-1">{record.description}</p>
                  )}
                  <p className="text-xs font-semibold text-brand-navy">{formatDate(record.record_date)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
