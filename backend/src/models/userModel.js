import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
      status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
      avatar_url TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'active'`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT`);
  await pool.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check`);
  await pool.query(`ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'user'))`);
  await pool.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_status_check`);
  await pool.query(`ALTER TABLE users ADD CONSTRAINT users_status_check CHECK (status IN ('active', 'suspended'))`);
}

const PUBLIC_COLUMNS = "id, name, email, role, status, avatar_url, created_at";
export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0];
}
export async function findById(id) {
  const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
  return result.rows[0];
}
export async function createUser(name, email, passwordHash, avatarUrl) {
  const result = await pool.query(`INSERT INTO users (name,email,password_hash,avatar_url) VALUES ($1,$2,$3,$4) RETURNING ${PUBLIC_COLUMNS}`,[name,email,passwordHash,avatarUrl]);
  return result.rows[0];
}
export async function ensureAdminAccount(email, passwordHash) {
  const result = await pool.query(
    `INSERT INTO users (name,email,password_hash,role,status)
     VALUES ('Friendlies Administrator',$1,$2,'admin','active')
     ON CONFLICT (email) DO UPDATE SET role='admin', status='active', password_hash=EXCLUDED.password_hash
     RETURNING ${PUBLIC_COLUMNS}`,
    [email,passwordHash]
  );
  return result.rows[0];
}

export async function setAvatar(id, avatarUrl) {
  const result = await pool.query(
    `UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [avatarUrl, id]
  );
  return result.rows[0];
}
