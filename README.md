## Empty Files Plugin for Obsidian

**Empty Files Plugin** helps you clean up your vault by:

- **Listing empty notes** (including notes that only contain YAML front matter and no body).
- **Finding empty references** – `[[wikilink]]` / `![[embed]]` links that point to non‑existent files.
- Letting you **open, locate, or create** these files directly from a convenient modal dialog.

The plugin is written in TypeScript and bundled with esbuild into `main.js` for use in Obsidian.

---

## Features

- **Ribbon icon**
  - Adds a left‑sidebar ribbon icon named **“Empty Files Plugin”**.
  - Click the icon to scan your vault and open the result modal.

- **Empty files list**
  - Scans all Markdown files in the current vault.
  - A file is treated as “empty” if:
    - It is completely empty or contains only whitespace, **or**
    - It contains only YAML front matter (`---` … `---`) and no body content.
  - Shows an **“Empty files”** section listing all such notes.
  - Each file name is a link:
    - If a pane is already showing that file, the plugin reuses that pane.
    - Otherwise, it opens the file in a new pane.

- **Empty references list**
  - Uses Obsidian’s metadata cache to scan all Markdown files for:
    - `[[wikilink]]` links.
    - `![[embed]]` links.
  - If a link target does not exist in the vault, it is listed under **“Empty references”**.
  - Each row looks like:  
    `source-file.md -> target-link`
  - Interactions:
    - **Source file link**: opens the source note and scrolls to the exact line where the link appears (reusing an existing pane if that file is already open).
    - **Target link**: creates (if necessary) and opens the missing note at the appropriate location, using Obsidian’s normal `openLinkText` behavior.

---

## Installation

### From source (development / manual install)

1. Clone this repository.
2. Make sure you have **Node.js 18+** installed (`node --version`).
3. Install dependencies:

   ```bash
   npm install
   ```

4. Build the plugin:

   ```bash
   # Development build with watch
   npm run dev

   # or production build
   npm run build
   ```

5. Copy the release files into your vault:
   - `main.js`
   - `manifest.json`
   - `styles.css` (if present)

   Place them in:

   ```text
   <Your Vault>/.obsidian/plugins/obsidian-empty-files-plugin/
   ```

6. In Obsidian, go to **Settings → Community plugins**, enable **Community plugins** if needed, then enable **Empty Files Plugin**.

---

## Usage

1. Open Obsidian with this plugin enabled.
2. Click the **“Empty Files Plugin”** icon in the left ribbon.
3. A modal will appear with two sections:
   - **Empty files**
     - Click a file name to open it. If it’s already open in some pane, that pane is focused instead of opening a new one.
   - **Empty references**
     - Click the **source file** to open the note and jump to the line of the missing link.
     - Click the **target link** to create and open the missing note.
4. Close the modal when you’re done cleaning up.

If there are no empty files and no empty references, a notice will appear:  
`No empty files or empty references found.`

---

## Development

- Entry file: `main.ts`
- Build output: `main.js` (bundled with esbuild)
- Package manager: **npm**

Useful scripts:

- **`npm run dev`** – development build with watch (rebuilds on file changes).
- **`npm run build`** – one‑off production build.

You can use ESLint to check code quality (optional):

```bash
npm install -g eslint
eslint main.ts
```

---

## Releasing

To publish a new version of the plugin:

1. Bump the version in `manifest.json` (and `package.json` / `versions.json` if you use them).
2. Run a production build:

   ```bash
   npm run build
   ```

3. Create a GitHub release with the new version number as the tag (e.g. `1.0.0`, without a leading `v`).
4. Attach the following files to the release:
   - `manifest.json`
   - `main.js`
   - `styles.css` (if present)

If you plan to submit the plugin to the official Obsidian community plugin list, follow the official guidelines in the Obsidian documentation.

 
