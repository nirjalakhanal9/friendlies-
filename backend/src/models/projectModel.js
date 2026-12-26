import pool from "../config/db.js";

const initialProjects = [
  {
    title: "Midnight Bus",
    type: "Song",
    has: ["lyrics", "vocals"],
    needs: ["Producer"],
    roles: [
      { name: "Lyrics and Vocals", filledBy: "Maya" },
      { name: "Guitar", filledBy: "Rohan" },
      { name: "Producer", filledBy: null }
    ]
  },
  {
    title: "Paper Moon",
    type: "Comic",
    has: ["script"],
    needs: ["Artist", "Writer"],
    roles: [
      { name: "Script", filledBy: "Aarya Sharma" },
      { name: "Artist", filledBy: null },
      { name: "Colorist", filledBy: null },
      { name: "Letterer", filledBy: null }
    ]
  },
  {
    title: "Last Bell",
    type: "Short film",
    has: ["story", "camera"],
    needs: ["Editor"],
    roles: [
      { name: "Story", filledBy: "Nisha" },
      { name: "Camera", filledBy: "Bikash" },
      { name: "Sound", filledBy: "Suman" },
      { name: "Editor", filledBy: null }
    ]
  },
  {
    title: "Rooftop Sessions",
    type: "Song",
    has: ["guitar", "melody"],
    needs: ["Writer", "Producer"],
    roles: [
      { name: "Guitar and Melody", filledBy: "Kabir" },
      { name: "Writer", filledBy: null },
      { name: "Producer", filledBy: null }
    ]
  },
  {
    title: "The Lantern Keeper",
    type: "Comic",
    has: ["character art"],
    needs: ["Writer", "Artist"],
    roles: [
      { name: "Character Art", filledBy: "Sita Rai" },
      { name: "Panel Layout", filledBy: "Sita Rai" },
      { name: "Writer", filledBy: null },
      { name: "Colorist", filledBy: null }
    ]
  },
  {
    title: "Exam Week",
    type: "Short film",
    has: ["script", "actors"],
    needs: ["Editor"],
    roles: [
      { name: "Script", filledBy: "Ananya" },
      { name: "Lead Cast", filledBy: "Ananya" },
      { name: "Camera", filledBy: null },
      { name: "Editor", filledBy: null }
    ]
  }
];

export async function createProjectTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) UNIQUE NOT NULL,
      type VARCHAR(30) NOT NULL,
      has TEXT[] NOT NULL DEFAULT '{}',
      needs TEXT[] NOT NULL DEFAULT '{}',
      roles JSONB NOT NULL DEFAULT '[]',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE projects
      ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS credit_agreement BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS owner_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS image_url TEXT
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY,
      reporter_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
      reason VARCHAR(80) NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      resolved_at TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id SERIAL PRIMARY KEY,
      project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      role_name VARCHAR(100) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT NOW(),
      UNIQUE(project_id, user_id, role_name)
    )
  `);

  for (const project of initialProjects) {
    await pool.query(
      `INSERT INTO projects (title, type, has, needs, roles)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (title) DO NOTHING`,
      [project.title, project.type, project.has, project.needs, JSON.stringify(project.roles)]
    );
  }
}

export async function getAllProjects() {
  const result = await pool.query("SELECT * FROM projects ORDER BY id DESC");
  return result.rows;
}

export async function getProjectById(projectId) {
  const result = await pool.query("SELECT * FROM projects WHERE id = $1", [projectId]);
  return result.rows[0];
}

export async function createProject(project, ownerId) {
  const { title, type, description, has, needs, roles, creditAgreement, imageUrl } = project;
  const result = await pool.query(
    `INSERT INTO projects (title, type, description, has, needs, roles, credit_agreement, owner_id, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [title, type, description, has, needs, JSON.stringify(roles), creditAgreement, ownerId, imageUrl || null]
  );
  return result.rows[0];
}

export async function updateProject(projectId, project, ownerId = null, isAdmin = false) {
  const { title, type, description, has, needs, roles, creditAgreement, imageUrl } = project;
  const result = await pool.query(
    `UPDATE projects
     SET title = $1,
         type = $2,
         description = $3,
         has = $4,
         needs = $5,
         roles = $6,
         credit_agreement = $7,
         image_url = $8
     WHERE id = $9 AND ($10::boolean = TRUE OR owner_id = $11)
     RETURNING *`,
    [title, type, description, has, needs, JSON.stringify(roles), creditAgreement, imageUrl || null, projectId, isAdmin, ownerId]
  );
  return result.rows[0];
}

export async function deleteProject(projectId, ownerId = null, isAdmin = false) {
  const result = await pool.query("DELETE FROM projects WHERE id = $1 AND ($2::boolean = TRUE OR owner_id = $3) RETURNING *", [projectId, isAdmin, ownerId]);
  return result.rows[0];
}

export async function getUserApplications(userId) {
  const result = await pool.query(
    `SELECT project_id, role_name
     FROM applications
     WHERE user_id = $1`,
    [userId]
  );
  return result.rows;
}

export async function createApplication(projectId, userId, roleName) {
  const result = await pool.query(
    `INSERT INTO applications (project_id, user_id, role_name)
     VALUES ($1, $2, $3)
     ON CONFLICT (project_id, user_id, role_name) DO NOTHING
     RETURNING *`,
    [projectId, userId, roleName]
  );
  return result.rows[0];
}
