// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import jsonServer from 'json-server';

describe('JSON Server persistence integration', () => {
  let server;
  let baseUrl;
  let tempDir;
  let tempDbPath;

  beforeAll(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hiresphere-db-'));
    tempDbPath = path.join(tempDir, 'db.json');
    fs.copyFileSync(path.resolve(process.cwd(), 'db.json'), tempDbPath);

    const app = jsonServer.create();
    const router = jsonServer.router(tempDbPath);
    app.use(jsonServer.defaults({ logger: false }));
    app.use(router);

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('serves all collections from db.json', async () => {
    const diskDb = JSON.parse(fs.readFileSync(tempDbPath, 'utf-8'));
    const collections = ['users', 'jobs', 'applications', 'candidates', 'drives', 'students'];

    for (const collection of collections) {
      const res = await fetch(`${baseUrl}/${collection}`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data).toHaveLength(diskDb[collection].length);
    }
  });

  it('persists POST, PATCH, and DELETE changes to the JSON file on disk', async () => {
    // Create a drive
    const postRes = await fetch(`${baseUrl}/drives`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        company: 'IntegrationTech',
        role: 'Platform Engineer',
        date: 'Oct 01, 2026',
        registered: 0,
        status: 'Pending',
      }),
    });
    expect(postRes.status).toBe(201);
    const created = await postRes.json();
    expect(created.id).toBeTruthy();

    // Approve the drive
    const patchRes = await fetch(`${baseUrl}/drives/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Approved' }),
    });
    expect(patchRes.status).toBe(200);

    // Verify change was flushed to tempDbPath
    const diskState = JSON.parse(fs.readFileSync(tempDbPath, 'utf-8'));
    const savedDrive = diskState.drives.find((d) => String(d.id) === String(created.id));
    expect(savedDrive?.status).toBe('Approved');

    // Delete the drive and confirm removal
    const delRes = await fetch(`${baseUrl}/drives/${created.id}`, { method: 'DELETE' });
    expect(delRes.status).toBe(200);

    const diskAfterDelete = JSON.parse(fs.readFileSync(tempDbPath, 'utf-8'));
    expect(diskAfterDelete.drives.some((d) => String(d.id) === String(created.id))).toBe(false);
  });
});
