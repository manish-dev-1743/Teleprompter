# Teleprompter

A simple browser teleprompter built with React and Bootstrap. Paste your script, set the font size, line height and scroll speed, and press play. The text can be mirrored for use with teleprompter glass.

![Teleprompter screenshot](docs/screenshot.png)

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer
- [pnpm](https://pnpm.io/) — the version is pinned in `package.json` (`packageManager`), so the easiest way to get it is through Corepack:

  ```sh
  corepack enable
  ```

  Or install it globally with `npm install -g pnpm`.

## Getting started

```sh
pnpm install
pnpm start
```

Then open [http://localhost:3000](http://localhost:3000).

## Using the teleprompter

1. Click the pencil icon (or press **E**) to type or paste your script. It is saved in your browser's local storage.
2. Click the check icon (or press **E** / **Esc**) to leave the editor.
3. Press **Space** to start scrolling. While it plays, the controls fade out and the top and bottom of the screen are dimmed so the reading line stands out.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / pause |
| `,` / `.` | Slower / faster scrolling |
| `←` / `→` | Smaller / larger font |
| `↓` / `↑` | Smaller / larger line height |
| `;` | Mirror horizontally (for teleprompter glass) |
| `'` | Flip vertically |
| `F` | Toggle fullscreen |
| `R` | Reset: stop, clear the mirroring and scroll back to the top |
| `E` | Edit the script |

## Available scripts

### `pnpm start`

Runs the app in development mode at [http://localhost:3000](http://localhost:3000). The page reloads when you make changes.

### `pnpm test`

Runs the tests in interactive watch mode. See [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `pnpm build`

Builds the app for production into the `build` folder. The output is minified and the filenames include content hashes, so it is ready to deploy to any static host. To preview the build locally:

```sh
pnpm dlx serve -s build
```

See [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `pnpm serve`

Serves the production `build` folder with a small Node server (no extra dependencies) at [http://localhost:3000](http://localhost:3000). Set `PORT` to use a different port. Run `pnpm build` first.

### `pnpm eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

Copies the Create React App build configuration (webpack, Babel, ESLint, etc.) into the project so you can change it directly. You don't need to do this for normal use.

## Health check

`GET /api/health` reports the app's health. It works under both `pnpm start` and `pnpm serve`. The response follows the standard [Health Check Response Format for HTTP APIs](https://datatracker.ietf.org/doc/html/draft-inadarei-api-health-check) (`Content-Type: application/health+json`):

```json
{
  "status": "pass",
  "version": "0",
  "releaseId": "0.1.0",
  "serviceId": "teleprompter",
  "description": "health of teleprompter",
  "checks": {
    "database:connection": [{ "componentType": "datastore", "status": "pass", "configured": true, "connected": true, "observedValue": 1, "observedUnit": "ms", "time": "2026-12-03T06:08:32.299Z" }],
    "redis:connection": [{ "componentType": "datastore", "status": "warn", "configured": false, "connected": false, "output": "not configured" }],
    "uptime": [{ "componentType": "system", "status": "pass", "observedValue": 42, "observedUnit": "s", "time": "2026-12-03T06:08:32.302Z" }]
  }
}
```

The database and Redis checks run only when their environment variables are set:

| Variable | Example | What is checked |
| --- | --- | --- |
| `DATABASE_URL` | `postgres://user:pass@host:5432/app` | The database host accepts a TCP connection (default ports are known for Postgres, MySQL/MariaDB, MongoDB and SQL Server) |
| `REDIS_URL` | `redis://:pass@host:6379` or `rediss://...` for TLS | Connects, sends `AUTH` if the URL has a password, and expects `PONG` to `PING` |
| `HEALTH_TIMEOUT_MS` | `2000` | How long each check may take (default 2000 ms) |

If a dependency is not configured, its check shows `"status": "warn"` and `"output": "not configured"`, and the service is still healthy. If a configured dependency can't be reached, its check and the overall `status` become `fail`, and the endpoint returns **HTTP 503** instead of 200. That lets load balancers and container orchestrators take the instance out of rotation. The response is never cached.

## Learn more

- [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started)
- [React documentation](https://react.dev/)
- [pnpm documentation](https://pnpm.io/motivation)
