const API_BASE = 'http://localhost:3001/api';

export async function fetchPets(ownerId: string) {
  const res = await fetch(`${API_BASE}/pets?owner_id=${ownerId}`);
  return res.json();
}

export async function fetchPetDetail(petId: string) {
  const res = await fetch(`${API_BASE}/pets/${petId}`);
  return res.json();
}

export async function fetchOwner(ownerId: string) {
  const res = await fetch(`${API_BASE}/owners/${ownerId}`);
  return res.json();
}

export async function fetchAppointments(ownerId: string) {
  const res = await fetch(`${API_BASE}/appointments?owner_id=${ownerId}`);
  return res.json();
}

export async function fetchHospitals() {
  const res = await fetch(`${API_BASE}/hospitals`);
  return res.json();
}
