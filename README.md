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

### `pnpm eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

Copies the Create React App build configuration (webpack, Babel, ESLint, etc.) into the project so you can change it directly. You don't need to do this for normal use.

## Learn more

- [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started)
- [React documentation](https://react.dev/)
- [pnpm documentation](https://pnpm.io/motivation)
