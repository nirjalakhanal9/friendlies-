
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
      [
        project.title,
        project.type,
        project.has,
        project.needs,
        JSON.stringify(project.roles)
      ]
    );
  }
}

// READ: Get all projects
export async function getAllProjects() {
  const result = await pool.query(
    "SELECT * FROM projects ORDER BY id ASC"
  );

  return result.rows;
}

// READ: Get one project
export async function getProjectById(projectId) {
  const result = await pool.query(
    "SELECT * FROM projects WHERE id = $1",
    [projectId]
  );

  return result.rows[0];
}

// CREATE: Add a new project
export async function createProject(project) {
  const { title, type, has, needs, roles } = project;

  const result = await pool.query(
    `INSERT INTO projects (title, type, has, needs, roles)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      title,
      type,
      has,
      needs,
      JSON.stringify(roles)
    ]
  );

  return result.rows[0];
}

// UPDATE: Edit an existing project
export async function updateProject(projectId, project) {
  const { title, type, has, needs, roles } = project;

  const result = await pool.query(
    `UPDATE projects
     SET title = $1,
         type = $2,
         has = $3,
         needs = $4,
         roles = $5
     WHERE id = $6
     RETURNING *`,
    [
      title,
      type,
      has,
      needs,
      JSON.stringify(roles),
      projectId
    ]
  );

  return result.rows[0];
}

// DELETE: Remove a project
export async function deleteProject(projectId) {
  const result = await pool.query(
    `DELETE FROM projects
     WHERE id = $1
     RETURNING *`,
    [projectId]
  );

  return result.rows[0];
}

// Get applications belonging to a user
export async function getUserApplications(userId) {
  const result = await pool.query(
    `SELECT project_id, role_name
     FROM applications
     WHERE user_id = $1`,
    [userId]
  );

  return result.rows;
}

// Apply to a project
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
