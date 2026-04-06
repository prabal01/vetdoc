import express from 'express';
import cors from 'cors';
import { getDb } from './db.js';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// ─── HOSPITALS ────────────────────────────────────────
app.get('/api/hospitals', async (_req, res) => {
  const db = await getDb();
  const hospitals = await db.all('SELECT * FROM hospitals');
  res.json(hospitals);
});

app.get('/api/hospitals/:id', async (req, res) => {
  const db = await getDb();
  const hospital = await db.get('SELECT * FROM hospitals WHERE id = ?', req.params.id);
  if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
  res.json(hospital);
});

// ─── STAFF / AUTH ─────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  const db = await getDb();
  const { email } = req.body;
  
  const staff = await db.get('SELECT * FROM staff WHERE email = ?', email);
  if (!staff) {
    return res.status(401).json({ error: 'Invalid staff email' });
  }

  res.json(staff);
});

app.get('/api/staff', async (req, res) => {
  const db = await getDb();
  const staff = await db.all('SELECT * FROM staff');
  res.json(staff);
});

// ─── OWNERS ───────────────────────────────────────────
app.get('/api/owners', async (_req, res) => {
  const db = await getDb();
  const owners = await db.all('SELECT * FROM owners');
  res.json(owners);
});

app.get('/api/owners/:id', async (req, res) => {
  const db = await getDb();
  const owner = await db.get('SELECT * FROM owners WHERE id = ?', req.params.id);
  if (!owner) return res.status(404).json({ error: 'Owner not found' });

  const pets = await db.all('SELECT * FROM pets WHERE owner_id = ?', req.params.id);
  res.json({ ...owner, pets });
});

// ─── PETS ─────────────────────────────────────────────
app.get('/api/pets', async (req, res) => {
  const db = await getDb();
  const ownerId = req.query.owner_id as string | undefined;
  const pets = ownerId
    ? await db.all('SELECT * FROM pets WHERE owner_id = ?', ownerId)
    : await db.all('SELECT * FROM pets');
  res.json(pets);
});

app.get('/api/pets/:id', async (req, res) => {
  const db = await getDb();
  const pet = await db.get('SELECT * FROM pets WHERE id = ?', req.params.id);
  if (!pet) return res.status(404).json({ error: 'Pet not found' });

  const records = await db.all(
    'SELECT * FROM health_records WHERE pet_id = ? ORDER BY record_date DESC',
    req.params.id
  );
  res.json({ ...pet, health_records: records });
});

app.post('/api/pets', async (req, res) => {
  const db = await getDb();
  const id = `pet-${crypto.randomUUID().slice(0, 8)}`;
  const { owner_id, name, species, breed, gender, dob, weight_kg, avatar_url } = req.body;
  await db.run(
    `INSERT INTO pets (id, owner_id, name, species, breed, gender, dob, weight_kg, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, owner_id, name, species || 'Dog', breed, gender, dob, weight_kg, avatar_url]
  );
  const pet = await db.get('SELECT * FROM pets WHERE id = ?', id);
  res.status(201).json(pet);
});

// ─── APPOINTMENTS ─────────────────────────────────────
app.get('/api/appointments', async (req, res) => {
  const db = await getDb();
  const hospitalId = req.query.hospital_id as string | undefined;
  const ownerId = req.query.owner_id as string | undefined;

  let query = `
    SELECT a.*, p.name as pet_name, p.species, p.breed, p.avatar_url as pet_avatar,
           o.name as owner_name, o.phone as owner_phone
    FROM appointments a
    JOIN pets p ON a.pet_id = p.id
    JOIN owners o ON a.owner_id = o.id
  `;
  const params: string[] = [];

  if (hospitalId) {
    query += ' WHERE a.hospital_id = ?';
    params.push(hospitalId);
  } else if (ownerId) {
    query += ' WHERE a.owner_id = ?';
    params.push(ownerId);
  }

  query += ' ORDER BY a.scheduled_at ASC';
  const appointments = await db.all(query, params);
  res.json(appointments);
});

app.post('/api/appointments', async (req, res) => {
  const db = await getDb();
  const id = `appt-${crypto.randomUUID().slice(0, 8)}`;
  const { hospital_id, pet_id, owner_id, vet_name, reason, scheduled_at } = req.body;
  await db.run(
    `INSERT INTO appointments (id, hospital_id, pet_id, owner_id, vet_name, reason, scheduled_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, hospital_id, pet_id, owner_id, vet_name, reason, scheduled_at]
  );
  const appt = await db.get('SELECT * FROM appointments WHERE id = ?', id);
  res.status(201).json(appt);
});

app.patch('/api/appointments/:id/status', async (req, res) => {
  const db = await getDb();
  const { status } = req.body;
  const validStatuses = ['scheduled', 'checked-in', 'in-consultation', 'completed', 'no-show', 'cancelled'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const updates: Record<string, string> = { status };
  if (status === 'checked-in') updates.checked_in_at = new Date().toISOString();
  if (status === 'completed') updates.completed_at = new Date().toISOString();

  const setClauses = Object.keys(updates).map(k => `${k} = ?`).join(', ');
  const values = Object.values(updates);

  await db.run(`UPDATE appointments SET ${setClauses} WHERE id = ?`, [...values, req.params.id]);

  const appt = await db.get(
    `SELECT a.*, p.name as pet_name, p.species, p.breed, p.avatar_url as pet_avatar,
            o.name as owner_name
     FROM appointments a JOIN pets p ON a.pet_id = p.id JOIN owners o ON a.owner_id = o.id
     WHERE a.id = ?`,
    req.params.id
  );
  res.json(appt);
});

// ─── HEALTH RECORDS ───────────────────────────────────
app.get('/api/health-records', async (req, res) => {
  const db = await getDb();
  const petId = req.query.pet_id as string | undefined;
  const records = petId
    ? await db.all('SELECT * FROM health_records WHERE pet_id = ? ORDER BY record_date DESC', petId)
    : await db.all('SELECT * FROM health_records ORDER BY record_date DESC');
  res.json(records);
});

app.post('/api/health-records', async (req, res) => {
  const db = await getDb();
  const id = `hr-${crypto.randomUUID().slice(0, 8)}`;
  const { pet_id, hospital_id, record_type, title, description, record_date, next_due_date, status } = req.body;
  await db.run(
    `INSERT INTO health_records (id, pet_id, hospital_id, record_type, title, description, record_date, next_due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, pet_id, hospital_id, record_type, title, description, record_date, next_due_date, status || 'completed']
  );
  const record = await db.get('SELECT * FROM health_records WHERE id = ?', id);
  res.status(201).json(record);
});

// ─── START SERVER ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🐾 Vet-Doc API running at http://localhost:${PORT}`);
});
