<img src="assets/icon.png" width="96" alt="Swifty Protein logo" />

# Swifty Protein

A mobile app that shows ligands from the [Protein Data Bank](https://www.rcsb.org) in 3D.
It started as a project at 42.

<p>
  <img src="docs/list.png" width="240" alt="List of ligands" />
  <img src="docs/molecule.png" width="240" alt="3D model of heme" />
  <img src="docs/atom.png" width="240" alt="A selected atom in ATP" />
</p>

## Features

- Unlock with fingerprint, face or device passcode. The app locks again when it goes to the background.
- Browse 1,242 ligands as drawings, and search them by code or name.
- Turn, zoom and move the molecule. Single, double and triple bonds are drawn as such.
- Tap an atom to see its name and element, and see which elements a ligand is made of.
- Switch between spheres and cubes, and between Jmol and Rasmol colours.
- Share a picture of the current view.

## Run it

You need Node.js 22.13+ or 24.3+.

```sh
npm install
npm start
```

Then scan the QR code with [Expo Go](https://expo.dev/go), or press `w` for the web version.

Face ID does not work in Expo Go. To test it, build the app yourself with `npm run ios`
(needs a Mac with Xcode) or `npm run android` (needs Android Studio).

## Checks

| Command             | What it does                                      |
| ------------------- | ------------------------------------------------- |
| `npm run typecheck` | Checks the TypeScript types                       |
| `npm run lint`      | Runs ESLint                                       |
| `npm test`          | Runs the unit and screen tests                    |
| `npm run test:live` | Downloads and reads every ligand (needs internet) |

## How it is organised

| Path              | Content                                               |
| ----------------- | ----------------------------------------------------- |
| `App.tsx`         | Starts the app and handles locking                    |
| `src/screens/`    | Lock screen, ligand list and ligand details           |
| `src/components/` | Search bar and 3D viewer                              |
| `src/lib/`        | Download, CIF parsing, bond geometry, touch and share |
| `src/data/`       | List of ligands, their drawings and element colours   |
| `scripts/`        | Creates the drawings in `src/data/catalog.json`       |

Molecules come from `https://files.rcsb.org/ligands/download/{ID}.cif`.

To add a ligand, put its code in `src/data/ligands.ts` and run `npm run build:catalog`.

## Built with

Expo, React Native, TypeScript, React Navigation, three.js and React Three Fiber.
