import Dexie from 'dexie';

// Local-first storage. Everything lives in the browser's IndexedDB.
// No server, no subscription cost, works fully offline once the app is loaded.
export const db = new Dexie('IMPISitePlanDesigner');

db.version(1).stores({
  projects: 'id, eventName, updatedAt',
  templates: 'id, name, updatedAt',
});

export async function saveProject(project) {
  project.updatedAt = new Date().toISOString();
  await db.projects.put(project);
  return project;
}

export async function loadProject(id) {
  return db.projects.get(id);
}

export async function listProjects() {
  return db.projects.orderBy('updatedAt').reverse().toArray();
}

export async function deleteProject(id) {
  return db.projects.delete(id);
}

export async function saveAsTemplate(template) {
  template.updatedAt = new Date().toISOString();
  await db.templates.put(template);
  return template;
}

export async function listTemplates() {
  return db.templates.orderBy('updatedAt').reverse().toArray();
}

export async function deleteTemplate(id) {
  return db.templates.delete(id);
}
