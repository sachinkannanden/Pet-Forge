<div align="center">

# 🐾 PetForge

### *Create, Customize & Compile Your Own AI-Powered Desktop Pet*

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Electron](https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)

<img alt="PetForge Banner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" width="100%" style="border-radius: 12px; margin: 20px 0;" />

</div>

---

## ✨ What is PetForge?

**PetForge** is a full-stack web application and desktop runtime for creating customizable, animated desktop companion pets. Users design cats with unique personalities, color palettes, and accessories, preview real-time animations, and download ready-to-run desktop applications. The system combines a React-based design studio, server-side sprite generation, and an Electron desktop shell to deliver delightful pet companions to the desktop.

---

## 🎯 Key Features

<table>
  <tr>
    <td align="center">
      <strong>🎨 Real-Time Preview</strong><br/>
      Live animation preview as you customize traits, colors, and accessories
    </td>
    <td align="center">
      <strong>🧬 Trait System</strong><br/>
      Sleepy, curious, grumpy, or playful — each trait affects animation weights
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>🌈 Color Palettes</strong><br/>
      Orange, black, white, gray, calico — choose your pet's look
    </td>
    <td align="center">
      <strong>🎩 Accessories</strong><br/>
      Bow ties, collars, hats — add flair to your companion
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>⚡ One-Click Download</strong><br/>
      Get a packaged, runnable Electron app in seconds
    </td>
    <td align="center">
      <strong>💾 Cloud Persistence</strong><br/>
      Save pet designs to Supabase for future reference
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>🎬 Server-Side Rendering</strong><br/>
      High-fidelity sprite sheets generated on demand
    </td>
    <td align="center">
      <strong>🖥️ Desktop Execution</strong><br/>
      Lightweight Electron shell runs your pet anywhere
    </td>
  </tr>
</table>

---

## 🏗️ Architecture

```
Pet-Forge/
├── src/                          # React web application
│   ├── main.tsx                  # Entry point
│   ├── lib/mockData.ts           # Animation config & trait logic
│   ├── types.ts                  # TypeScript definitions
│   └── components/               # UI components (design studio, preview, controls)
│
├── server/                       # Backend services
│   ├── lib/
│   │   ├── spriteEngine.ts       # Canvas-based sprite sheet generator
│   │   ├── packager.ts           # ZIP packaging & Electron shell bundler
│   │   └── animationConfig.ts    # Pet personality animation weights
│   └── routes/                   # API endpoints
│
├── electron-shell/               # Desktop runtime
│   ├── main.js                   # Electron main process
│   ├── renderer/                 # Canvas renderer for sprite playback
│   └── assets/                   # Bundled sprites & configs
│
├── server.ts                     # Express server & orchestration
├── vite.config.ts                # Frontend build config (Vite + Tailwind)
└── package.json                  # Dependencies & scripts
```

### How It Flows

1. **Design Studio** (React): User customizes pet traits, palette, & accessories in real-time
2. **Animation Preview** (Motion.js): Live sprite animation shows personality traits in action
3. **API Request** (`POST /api/generate-pet`): Sends pet spec to server
4. **Server Compositing** (`server.ts`):
   - Calculates animation config based on traits (same logic as preview)
   - Generates sprite sheet on canvas (high-fidelity PNG)
   - Bundles with Electron shell template
   - Creates downloadable ZIP
5. **Download & Run**: User extracts ZIP and launches Electron app with their pet

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (18+)
- **npm** or **bun**

### Installation & Local Development

```bash
# Clone the repository
git clone https://github.com/sachinkannanden/Pet-Forge
cd Pet-Forge

# Install dependencies
npm install
# or with bun:
bun install

# Set up environment variables (optional Supabase integration)
cp .env.example .env.local
# Edit .env.local with your Supabase keys (optional)

# Start development server
npm run dev
# Open http://localhost:3000 in your browser
```

### Build & Production

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Start production server
npm start
```

### Clean Build Artifacts
```bash
npm run clean
```

---

## 📋 Available Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start Vite dev server + Express backend (HMR enabled) |
| `npm run build` | Build React app with Vite + bundle server as CJS |
| `npm start` | Run production server from built output |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Type-check with TypeScript |
| `npm run clean` | Remove build artifacts |

---

## ⚙️ Configuration

### Environment Variables

```env
# Optional: Supabase project URL
VITE_SUPABASE_URL=https://your-project.supabase.co

# Optional: Supabase anonymous key (client-side)
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional: Supabase service role key (server-side, for /api/generate-pet)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Injected by AI Studio (or set manually)
APP_URL=http://localhost:3000
```

**Note:** The app runs perfectly without Supabase. With Supabase configured, pet designs are persisted to the `pet_specs` table.

---

## 🔌 API Endpoints

### Health Check
```bash
GET /api/health
```
**Response:**
```json
{
  "status": "ok",
  "app": "PetForge",
  "timestamp": "2026-07-25T12:00:00Z",
  "supabaseConnected": true
}
```

### Generate Pet Package
```bash
POST /api/generate-pet
Content-Type: application/json

{
  "species": "cat",
  "palette": "orange",
  "traits": ["sleepy", "curious"],
  "accessory": "bow"
}
```

**Valid Options:**
- `palette`: `"orange" | "black" | "white" | "gray" | "calico"`
- `traits`: Array of up to 2 from `["sleepy", "curious", "grumpy", "playful"]`
- `accessory`: `"none" | "bow" | "collar" | "hat"`

**Response:**
```json
{
  "specId": "uuid-here",
  "downloadUrl": "/downloads/petforge-orange-uuid.zip",
  "petSpec": { ... },
  "createdAt": "2026-07-25T12:00:00Z",
  "savedToSupabase": true,
  "message": "Pet package generated — real sprite sheet + Electron shell, ready to unzip and run."
}
```

---

## 🛠️ Tech Stack

### Frontend
- **React 19** – UI framework
- **Vite 6** – Lightning-fast bundler
- **TypeScript** – Type safety
- **Tailwind CSS 4** – Utility styling
- **Motion (Framer Motion)** – Smooth animation library
- **Lucide React** – Icon library

### Backend
- **Express.js** – HTTP server
- **Node.js / tsx** – TypeScript runtime
- **Canvas 3** – Server-side sprite rendering
- **Archiver** – ZIP packaging

### Desktop
- **Electron 43** – Cross-platform desktop app
- **Electron Builder** – App distribution (Windows NSIS, macOS DMG)

### Database & Storage
- **Supabase** – PostgreSQL + Auth + Storage (optional integration)

### Build & Deploy
- **esbuild** – Fast bundling for production server
- **Vite** – React app bundling with HMR
- **TypeScript** – Compile-time type checking

---

## 📦 Download & Run Your Pet

1. **Generate**: Customize your cat and click "Generate Pet Package"
2. **Download**: Get the `.zip` file automatically
3. **Extract**: Unzip the file to any directory
4. **Run**: 
   - **Windows**: Double-click `PetForge Companion.exe`
   - **macOS**: Open `PetForge Companion.app`
5. **Enjoy**: Your pet sits on your desktop with animated personality!

---

## 🗺️ Road Map

The project tracks future enhancements in the `/Road Map` directory:
- **Supabase schema finalization** – Full persistence layer setup
- **Additional species** – More than cats (dogs, bunnies, dragons!)
- **Advanced animations** – Weather effects, interaction states
- **Community sharing** – Pet gallery & design marketplace
- **Mobile companion** – React Native version

---

## 💡 Project Highlights

✅ **Full-Stack TypeScript** – Single language across frontend, backend, and desktop  
✅ **Real-Time Preview** – What you see in the browser is what you download  
��� **Zero-Config Desktop** – Electron shell auto-configured per pet  
✅ **Scalable** – Server-side rendering handles complex animations  
✅ **Cloud-Ready** – Supabase integration for persistent pet designs  
✅ **Production-Hardened** – Error handling, validation, and graceful fallbacks  

---

## 🎮 Try It Live

Visit your deployed instance or run locally at **`http://localhost:3000`**

---

## 📝 License

This project is open source. Check for LICENSE file in the repository.

---

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report issues
- Suggest features (check Road Map first)
- Submit pull requests
- Improve documentation

---

<div align="center">

### 🐾 Craft Your Perfect Desktop Companion Today!

**[⬇️ Run Locally](#-quick-start)** • **[📖 View Docs](#-configuration)** • **[🚀 Deploy](#-quick-start)**

---

**Built with ❤️ by [@sachinkannanden](https://github.com/sachinkannanden)**

*PetForge: Where AI meets personality, and desktop pets come to life.*

</div>
