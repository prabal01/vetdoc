import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export async function getDb(): Promise<Database> {
  if (db) return db;

  db = await open({
    filename: path.join(import.meta.dirname, '..', 'vet-doc.db'),
    driver: sqlite3.Database,
  });

  await db.exec('PRAGMA journal_mode = WAL');
  await db.exec('PRAGMA foreign_keys = ON');

  await db.exec(`
    CREATE TABLE IF NOT EXISTS hospitals (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      phone TEXT,
      brand_color TEXT DEFAULT '#4A7C59',
      logo_url TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS staff (
      id TEXT PRIMARY KEY,
      hospital_id TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('VET', 'RECEPTIONIST')),
      email TEXT UNIQUE,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
    );

    CREATE TABLE IF NOT EXISTS owners (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS pets (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      name TEXT NOT NULL,
      species TEXT NOT NULL DEFAULT 'Dog',
      breed TEXT,
      gender TEXT,
      dob TEXT,
      weight_kg REAL,
      avatar_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (owner_id) REFERENCES owners(id)
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      hospital_id TEXT NOT NULL,
      pet_id TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      vet_name TEXT,
      reason TEXT,
      status TEXT DEFAULT 'scheduled',
      scheduled_at TEXT NOT NULL,
      checked_in_at TEXT,
      completed_at TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
      FOREIGN KEY (pet_id) REFERENCES pets(id),
      FOREIGN KEY (owner_id) REFERENCES owners(id)
    );

    CREATE TABLE IF NOT EXISTS health_records (
      id TEXT PRIMARY KEY,
      pet_id TEXT NOT NULL,
      hospital_id TEXT NOT NULL,
      record_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      record_date TEXT NOT NULL,
      next_due_date TEXT,
      status TEXT DEFAULT 'completed',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (pet_id) REFERENCES pets(id),
      FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
    );
  `);

  await seedData(db);

  return db;
}

async function seedData(db: Database) {
  const existing = await db.get('SELECT id FROM hospitals LIMIT 1');
  
  if (!existing) {
    // Seed Hospital
    await db.run(`INSERT INTO hospitals (id, name, address, phone, brand_color) VALUES (?, ?, ?, ?, ?)`,
      ['hosp-1', 'Happy Paws Clinic', '123 Pet Lane, Koramangala, Bangalore', '+91 98765 43210', '#4A7C59']);

    // Seed Owner
    await db.run(`INSERT INTO owners (id, name, email, phone) VALUES (?, ?, ?, ?)`,
      ['owner-1', 'Sarah Miller', 'sarah@email.com', '+91 99887 76655']);

    // Seed Pets
    await db.run(`INSERT INTO pets (id, owner_id, name, species, breed, gender, dob, weight_kg, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['pet-1', 'owner-1', 'Max', 'Dog', 'Golden Retriever', 'Male', '2021-10-15', 31.5, 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=300&q=80']);
    await db.run(`INSERT INTO pets (id, owner_id, name, species, breed, gender, dob, weight_kg, avatar_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['pet-2', 'owner-1', 'Luna', 'Cat', 'Persian', 'Female', '2022-03-20', 4.2, 'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=300&q=80']);

    // Seed Appointments
    await db.run(`INSERT INTO appointments (id, hospital_id, pet_id, owner_id, vet_name, reason, status, scheduled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['appt-1', 'hosp-1', 'pet-1', 'owner-1', 'Dr. Sarah M.', 'Follow-up Checkup', 'in-consultation', '2024-10-24T10:00:00']);
    await db.run(`INSERT INTO appointments (id, hospital_id, pet_id, owner_id, vet_name, reason, status, scheduled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['appt-2', 'hosp-1', 'pet-2', 'owner-1', 'Dr. Sarah M.', 'Vaccination', 'checked-in', '2024-10-24T10:30:00']);
    await db.run(`INSERT INTO appointments (id, hospital_id, pet_id, owner_id, vet_name, reason, status, scheduled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['appt-3', 'hosp-1', 'pet-1', 'owner-1', 'Dr. Raj K.', 'Annual Checkup', 'completed', '2024-10-24T09:00:00']);

    // Seed Health Records
    await db.run(`INSERT INTO health_records (id, pet_id, hospital_id, record_type, title, description, record_date, next_due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['hr-1', 'pet-1', 'hosp-1', 'vaccination', 'Rabies Vaccination', 'Annual booster for Max', '2024-05-18', '2025-05-18', 'upcoming']);
    await db.run(`INSERT INTO health_records (id, pet_id, hospital_id, record_type, title, description, record_date, next_due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['hr-2', 'pet-1', 'hosp-1', 'checkup', 'Annual Check-up', 'Routine exam, all vitals normal', '2024-05-15', null, 'completed']);
    await db.run(`INSERT INTO health_records (id, pet_id, hospital_id, record_type, title, description, record_date, next_due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['hr-3', 'pet-1', 'hosp-1', 'treatment', 'Flea Treatment', 'Applied Frontline Plus', '2024-04-10', '2024-07-10', 'completed']);
    await db.run(`INSERT INTO health_records (id, pet_id, hospital_id, record_type, title, description, record_date, next_due_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['hr-4', 'pet-2', 'hosp-1', 'vaccination', 'FVRCP Vaccination', 'Core vaccine for Luna', '2024-06-01', '2025-06-01', 'upcoming']);
  }

  // Seed Staff (RBAC) - we do INSERT OR IGNORE inside a transaction or separately so we don't fail if they exist
  await db.run(`INSERT OR IGNORE INTO staff (id, hospital_id, name, role, email) VALUES (?, ?, ?, ?, ?)`,
    ['staff-1', 'hosp-1', 'Dr. Sarah M.', 'VET', 'sarah@vetdoc.com']);
  await db.run(`INSERT OR IGNORE INTO staff (id, hospital_id, name, role, email) VALUES (?, ?, ?, ?, ?)`,
    ['staff-2', 'hosp-1', 'Mike Reynolds', 'RECEPTIONIST', 'mike@vetdoc.com']);

  console.log('✅ Database seeded with demo data');
}
