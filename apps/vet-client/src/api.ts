const API_BASE = 'http://localhost:3001/api';

export async function loginStaff(email: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error('Login failed');
  return res.json();
}

export async function fetchAppointments(hospitalId: string) {
  const res = await fetch(`${API_BASE}/appointments?hospital_id=${hospitalId}`);
  return res.json();
}

export async function updateAppointmentStatus(appointmentId: string, status: string) {
  const res = await fetch(`${API_BASE}/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return res.json();
}

export async function fetchHospital(hospitalId: string) {
  const res = await fetch(`${API_BASE}/hospitals/${hospitalId}`);
  return res.json();
}

export async function fetchPetDetail(petId: string) {
  const res = await fetch(`${API_BASE}/pets/${petId}`);
  return res.json();
}

export async function createHealthRecord(data: {
  pet_id: string;
  hospital_id: string;
  record_type: string;
  title: string;
  description: string;
  record_date: string;
  next_due_date?: string;
  status?: string;
}) {
  const res = await fetch(`${API_BASE}/health-records`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}
