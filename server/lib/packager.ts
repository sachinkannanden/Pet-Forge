import path from 'path';
import fs from 'fs';
import { ZipArchive, Archiver } from 'archiver';
import { generateSpriteSheet, Palette, Accessory, Trait } from './spriteEngine';

const SHELL_TEMPLATE_DIR = path.join(process.cwd(), 'electron-shell');

export interface PackagePetOptions {
  species: string;
  palette: Palette;
  traits: Trait[];
  accessory: Accessory;
  animationConfig: Record<string, unknown>;
}

/**
 * Builds the full downloadable package for a generated pet:
 *   electron-shell template files + generated sprite-sheet.png + animation-config.json
 * zipped together, ready to `npm install && npm start` (or `electron-builder` for a
 * real installer) on the user's machine.
 *
 * Returns the zip as an in-memory Buffer — no disk writes for the per-user output,
 * so this works the same whether it's later handed to Supabase Storage or served
 * directly from this process.
 */
export async function packagePet(opts: PackagePetOptions): Promise<Buffer> {
  const { palette, accessory, traits, animationConfig } = opts;

  const sprite = generateSpriteSheet(palette, accessory, traits);

  return new Promise<Buffer>((resolve, reject) => {
    const archive = new ZipArchive({ zlib: { level: 9 } });
    const chunks: Buffer[] = [];

    archive.on('data', (chunk: Buffer) => chunks.push(chunk));
    archive.on('error', reject);
    archive.on('end', () => resolve(Buffer.concat(chunks)));

    // Electron shell template: main.js, preload.js, renderer/, package.json, build-assets/.
    // Everything except the placeholder /assets folder, which we overwrite below with
    // this specific pet's real sprite sheet + config.
    addDirectoryToArchive(archive, SHELL_TEMPLATE_DIR, '', ['assets']);

    archive.append(sprite.buffer, { name: 'assets/sprite-sheet.png' });
    archive.append(JSON.stringify(animationConfig, null, 2), { name: 'assets/animation-config.json' });

    archive.append(
      buildReadme(opts),
      { name: 'README.txt' }
    );

    archive.finalize();
  });
}

function addDirectoryToArchive(
  archive: Archiver,
  dir: string,
  destPrefix: string,
  skipTopLevelDirs: string[] = []
) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (destPrefix === '' && skipTopLevelDirs.includes(entry.name)) continue;
    if (entry.name === 'node_modules') continue;

    const fullPath = path.join(dir, entry.name);
    const archivePath = path.posix.join(destPrefix, entry.name);

    if (entry.isDirectory()) {
      addDirectoryToArchive(archive, fullPath, archivePath, []);
    } else {
      archive.file(fullPath, { name: archivePath });
    }
  }
}

function buildReadme(opts: PackagePetOptions): string {
  return `PetForge Desktop Companion
===========================

Species: ${opts.species}
Palette: ${opts.palette}
Traits: ${opts.traits.join(', ') || 'none'}
Accessory: ${opts.accessory}

HOW TO RUN
----------
1. Extract this zip.
2. Open a terminal in the extracted folder.
3. Run: npm install
4. Run: npm start

Your ${opts.palette} cat will appear on your desktop — click it to poke,
drag it to move it around. Right-click the system tray icon to toggle
click-through mode or quit.

HOW TO BUILD A DISTRIBUTABLE INSTALLER
---------------------------------------
Windows: npm run dist:win
Mac:     npm run dist:mac
(requires electron-builder, already listed in package.json devDependencies)

NOTE ON ART
-----------
sprite-sheet.png in this package is generated procedurally (palette recolor +
accessory overlay on a single base pose set), not hand-rigged/animated art.
It's a fully working placeholder so the whole pipeline runs end to end —
see Road Map/05_mvp_roadmap.md Phase 0 for the recommended next step
(commission or hand-animate a proper rigged part library).
`;
}
