import path from 'node:path';
import jsonServer from 'json-server';

const server = jsonServer.create();
const router = jsonServer.router(path.resolve(process.cwd(), 'db.json'));
const middlewares = jsonServer.defaults();

const PORT = Number(process.env.PORT) || 3001;
const HOST = '0.0.0.0';

server.use(middlewares);
server.use(router);

server.listen(PORT, HOST, () => {
  console.log(`HireSphere JSON Server running at http://${HOST}:${PORT}`);
});
