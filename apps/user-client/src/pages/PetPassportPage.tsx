import { useEffect, useState } from 'react';
import { fetchPets, fetchPetDetail } from '../api';
import { useNavigate } from 'react-router-dom';
import { 
  PawPrint, 
  Award,
  Plus,
  ChevronRight
} from 'lucide-react';

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  gender: string;
  dob: string;
  weight_kg: number;
  avatar_url: string;
}

export default function PetPassportPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPets('owner-1').then(data => {
      setPets(data);
      setLoading(false);
    });
  }, []);

  function getAge(dob: string): string {
    const diff = Date.now() - new Date(dob).getTime();
    const years = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
    return years === 1 ? '1 year old' : `${years} years old`;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <PawPrint size={40} className="text-brand-primary/30" />
          <p className="text-slate-400 text-sm font-medium">Loading your pets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-slate-500 font-medium text-sm mb-1">My Pets</p>
          <h2 className="text-3xl font-bold text-brand-navy">Pet Passport</h2>
        </div>
        <button className="h-10 w-10 bg-brand-primary/10 text-brand-primary rounded-xl flex items-center justify-center hover:bg-brand-primary/20 transition-colors">
          <Plus size={20} />
        </button>
      </div>

      <div className="space-y-4">
        {pets.map(pet => (
          <button
            key={pet.id}
            onClick={() => navigate(`/pet/${pet.id}`)}
            className="w-full text-left dossier-card relative p-1 bg-gradient-to-br from-[#E8F3ED] to-[#EAF2F6] transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="absolute top-4 right-4 flex gap-2 text-brand-primary/40">
              <PawPrint size={16} />
              <Award size={16} />
            </div>

            <div className="glass-card p-5 border-none shadow-none bg-white/40 h-full w-full rounded-xl">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full border-4 border-white shadow-sm overflow-hidden flex-shrink-0 bg-white">
                  <img src={pet.avatar_url} alt={pet.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-2xl font-bold text-brand-navy">{pet.name}</h3>
                  <p className="text-brand-primary font-medium text-sm">{pet.breed}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{getAge(pet.dob)} • {pet.weight_kg} kg</p>
                </div>
                <ChevronRight size={20} className="text-slate-400 flex-shrink-0" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
