import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";

export async function getOverview(req,res) {
  const [users, projects, applications, registrations, projectTypes] = await Promise.all([
    pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status='active')::int AS active, COUNT(*) FILTER (WHERE status='suspended')::int AS suspended, COUNT(*) FILTER (WHERE role='admin')::int AS admins FROM users`),
    pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE created_at >= NOW()-INTERVAL '30 days')::int AS recent FROM projects`),
    pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status='pending')::int AS pending FROM applications`),
    pool.query(`SELECT DATE_TRUNC('day',created_at)::date AS day, COUNT(*)::int AS count FROM users WHERE created_at >= NOW()-INTERVAL '14 days' GROUP BY 1 ORDER BY 1`),
    pool.query(`SELECT type, COUNT(*)::int AS count FROM projects GROUP BY type ORDER BY count DESC`)
  ]);
  res.json({users:users.rows[0],projects:projects.rows[0],applications:applications.rows[0],registrations:registrations.rows,projectTypes:projectTypes.rows});
}
export async function listUsers(req,res) {
  const q = String(req.query.q || '').trim();
  const result = await pool.query(`SELECT id,name,email,role,status,avatar_url,created_at FROM users WHERE ($1='' OR name ILIKE '%'||$1||'%' OR email ILIKE '%'||$1||'%') ORDER BY created_at DESC`,[q]);
  res.json({users:result.rows});
}
export async function updateUser(req,res) {
  const id=Number(req.params.id); if(!Number.isInteger(id)||id<1) throw new AppError('Invalid user ID',400);
  const {status,role}=req.body||{};
  if (id===Number(req.user.id) && (status==='suspended' || role==='user')) throw new AppError('You cannot suspend or demote your own admin account.',400);
  if(status!==undefined && !['active','suspended'].includes(status)) throw new AppError('Invalid account status',400);
  if(role!==undefined && !['admin','user'].includes(role)) throw new AppError('Invalid account role',400);
  const result=await pool.query(`UPDATE users SET status=COALESCE($1,status), role=COALESCE($2,role) WHERE id=$3 RETURNING id,name,email,role,status,avatar_url,created_at`,[status??null,role??null,id]);
  if(!result.rowCount) throw new AppError('User not found',404);
  res.json({message:'User updated',user:result.rows[0]});
}
export async function deleteUser(req,res) {
  const id=Number(req.params.id); if(!Number.isInteger(id)||id<1) throw new AppError('Invalid user ID',400);
  if(id===Number(req.user.id)) throw new AppError('You cannot delete your own admin account.',400);
  const result=await pool.query(`DELETE FROM users WHERE id=$1 AND role <> 'admin' RETURNING id`,[id]);
  if(!result.rowCount) throw new AppError('User not found or protected admin account',404);
  res.json({message:'User deleted'});
}
export async function listAllProjects(req,res) {
 const result=await pool.query(`SELECT p.*,u.name AS owner_name,u.email AS owner_email FROM projects p LEFT JOIN users u ON u.id=p.owner_id ORDER BY p.created_at DESC`);
 res.json({projects:result.rows});
}
export async function deleteAnyProject(req,res) {
 const id=Number(req.params.id); if(!Number.isInteger(id)||id<1) throw new AppError('Invalid project ID',400);
 const result=await pool.query('DELETE FROM projects WHERE id=$1 RETURNING id,title',[id]);
 if(!result.rowCount) throw new AppError('Project not found',404);
 res.json({message:'Project removed',project:result.rows[0]});
}
export async function listReports(req,res) {
 const result=await pool.query(`SELECT r.*,u.name AS reporter_name,p.title AS project_title FROM reports r LEFT JOIN users u ON u.id=r.reporter_id LEFT JOIN projects p ON p.id=r.project_id ORDER BY r.created_at DESC`);
 res.json({reports:result.rows});
}
export async function resolveReport(req,res) {
 const id=Number(req.params.id); if(!Number.isInteger(id)||id<1) throw new AppError('Invalid report ID',400);
 const result=await pool.query(`UPDATE reports SET status='resolved', resolved_at=NOW() WHERE id=$1 RETURNING *`,[id]);
 if(!result.rowCount) throw new AppError('Report not found',404);
 res.json({message:'Report resolved',report:result.rows[0]});
}
