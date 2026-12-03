// Shared /api/health handler, used by the dev server (src/setupProxy.js)
// and the production server (server/index.js).
//
// Response follows the "Health Check Response Format for HTTP APIs"
// (draft-inadarei-api-health-check): Content-Type application/health+json,
// an overall `status` of pass | warn | fail, and per-component `checks`.
//
// Optional dependencies are checked only when configured:
//   DATABASE_URL  e.g. postgres://user:pass@host:5432/db  (TCP reachability)
//   REDIS_URL     e.g. redis://:pass@host:6379 or rediss://... (AUTH + PING)
// A dependency that is not configured is reported as "warn" with
// output "not configured" and does not make the service unhealthy.
const net = require('net');
const tls = require('tls');
const { name, version } = require('../package.json');

const TIMEOUT_MS = Number(process.env.HEALTH_TIMEOUT_MS) || 2000;
const DEFAULT_DB_PORTS = {
  'postgres:': 5432,
  'postgresql:': 5432,
  'mysql:': 3306,
  'mariadb:': 3306,
  'mongodb:': 27017,
  'mssql:': 1433,
  'sqlserver:': 1433,
};

const startedAt = Date.now();

function notConfigured(componentType) {
  return { componentType, status: 'warn', configured: false, connected: false, output: 'not configured' };
}

function result(componentType, started, error) {
  return {
    componentType,
    status: error ? 'fail' : 'pass',
    configured: true,
    connected: !error,
    observedValue: Date.now() - started,
    observedUnit: 'ms',
    time: new Date().toISOString(),
    ...(error && { output: error.message }),
  };
}

// Opens a socket, optionally runs `talk(socket)` (which resolves when done),
// and always closes the socket. Rejects on error or timeout.
function withSocket({ host, port, secure }, talk) {
  return new Promise((resolve, reject) => {
    const socket = secure
      ? tls.connect({ host, port, servername: host })
      : net.connect({ host, port });
    const done = (err) => {
      socket.destroy();
      err ? reject(err) : resolve();
    };
    socket.setTimeout(TIMEOUT_MS, () => done(new Error(`timed out after ${TIMEOUT_MS} ms`)));
    socket.once('error', done);
    socket.once(secure ? 'secureConnect' : 'connect', () => {
      if (!talk) return done();
      talk(socket).then(() => done(), done);
    });
  });
}

async function checkDatabase() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return notConfigured('datastore');
  const started = Date.now();
  try {
    const url = new URL(raw);
    const port = Number(url.port) || DEFAULT_DB_PORTS[url.protocol];
    if (!url.hostname || !port) throw new Error('DATABASE_URL needs a host and port');
    await withSocket({ host: url.hostname, port });
    return result('datastore', started);
  } catch (err) {
    return result('datastore', started, err);
  }
}

function redisCommand(...args) {
  return `*${args.length}\r\n` + args.map((a) => `$${Buffer.byteLength(a)}\r\n${a}\r\n`).join('');
}

async function checkRedis() {
  const raw = process.env.REDIS_URL;
  if (!raw) return notConfigured('datastore');
  const started = Date.now();
  try {
    const url = new URL(raw);
    const secure = url.protocol === 'rediss:';
    const host = url.hostname;
    const port = Number(url.port) || 6379;
    const password = decodeURIComponent(url.password);
    const username = decodeURIComponent(url.username);

    await withSocket({ host, port, secure }, (socket) => new Promise((resolve, reject) => {
      let buffer = '';
      let expected = 1;
      if (password) {
        expected = 2;
        socket.write(username ? redisCommand('AUTH', username, password) : redisCommand('AUTH', password));
      }
      socket.write(redisCommand('PING'));
      socket.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\r\n').filter(Boolean);
        const error = lines.find((l) => l.startsWith('-'));
        if (error) return reject(new Error(error.slice(1)));
        if (lines.length >= expected) {
          return lines[expected - 1] === '+PONG' ? resolve() : reject(new Error(`unexpected reply: ${lines[expected - 1]}`));
        }
      });
    }));
    return result('datastore', started);
  } catch (err) {
    return result('datastore', started, err);
  }
}

async function healthReport() {
  const [database, redis] = await Promise.all([checkDatabase(), checkRedis()]);
  const checks = {
    'database:connection': [database],
    'redis:connection': [redis],
    uptime: [{
      componentType: 'system',
      observedValue: Math.round((Date.now() - startedAt) / 1000),
      observedUnit: 's',
      status: 'pass',
      time: new Date().toISOString(),
    }],
  };
  // Only configured dependencies can make the service unhealthy.
  const failed = [database, redis].some((c) => c.configured && c.status === 'fail');
  return {
    status: failed ? 'fail' : 'pass',
    version: version.split('.')[0],
    releaseId: version,
    serviceId: name,
    description: `health of ${name}`,
    checks,
  };
}

async function handleHealth(req, res) {
  let report;
  try {
    report = await healthReport();
  } catch (err) {
    report = { status: 'fail', serviceId: name, releaseId: version, output: err.message };
  }
  res.writeHead(report.status === 'fail' ? 503 : 200, {
    'Content-Type': 'application/health+json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(report));
}

module.exports = { healthReport, handleHealth };
