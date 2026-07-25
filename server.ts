import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import { calculateAnimationConfig } from "./src/lib/mockData";
import { packagePet } from "./server/lib/packager";
import type { Palette, Accessory, Trait } from "./src/types";

const GENERATED_PETS_DIR = path.join(process.cwd(), "generated-pets");

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  if (!fs.existsSync(GENERATED_PETS_DIR)) {
    fs.mkdirSync(GENERATED_PETS_DIR, { recursive: true });
  }
  // Serves the real generated .zip packages. In production this is a stand-in for
  // uploading to the Supabase 'generated-pets' storage bucket and returning a signed
  // URL (see Road Map/03_supabase_schema.md) — swap this for a Supabase Storage
  // upload + signed URL once a real Supabase project is wired up.
  app.use("/downloads", express.static(GENERATED_PETS_DIR));

  // Supabase client initialization if environment variables exist
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  const supabase = (supabaseUrl && supabaseServiceKey && !supabaseUrl.includes("your-supabase-project"))
    ? createClient(supabaseUrl, supabaseServiceKey)
    : null;

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      app: "PetForge",
      timestamp: new Date().toISOString(),
      supabaseConnected: Boolean(supabase),
    });
  });

  // API Route: Generate Pet Spec
  app.post("/api/generate-pet", async (req, res) => {
    try {
      const { species = "cat", palette = "orange", traits = [], accessory = "none" } = req.body || {};

      // Validate input parameters
      const validPalettes = ["orange", "black", "white", "gray", "calico"];
      const validAccessories = ["none", "bow", "collar", "hat"];
      const validTraits = ["sleepy", "curious", "grumpy", "playful"];

      const selectedPalette = validPalettes.includes(palette) ? palette : "orange";
      const selectedAccessory = validAccessories.includes(accessory) ? accessory : "none";
      const selectedTraits = Array.isArray(traits)
        ? traits.filter((t: string) => validTraits.includes(t)).slice(0, 2)
        : ["sleepy"];

      const petSpec = {
        species: "cat" as const,
        palette: selectedPalette as Palette,
        traits: selectedTraits as Trait[],
        accessory: selectedAccessory as Accessory,
      };

      const specId = crypto.randomUUID();

      // Real compositing pipeline:
      // 1. Compute the animation config (weights adjusted per trait — same logic the
      //    client already uses for the live preview, imported here so there's one
      //    source of truth).
      // 2. Generate the sprite sheet PNG server-side (server/lib/spriteEngine.ts).
      // 3. Zip it together with the Electron shell template (server/lib/packager.ts).
      // 4. Write the zip to disk and serve it from /downloads.
      //    (Swap step 4 for a Supabase Storage upload + signed URL once a real
      //    Supabase project is connected — see Road Map/03_supabase_schema.md.)
      const animationConfig = calculateAnimationConfig(petSpec);

      const zipBuffer = await packagePet({
        species: petSpec.species,
        palette: petSpec.palette,
        traits: petSpec.traits,
        accessory: petSpec.accessory,
        animationConfig: animationConfig as unknown as Record<string, unknown>,
      });

      const fileName = `petforge-${petSpec.palette}-${specId}.zip`;
      fs.writeFileSync(path.join(GENERATED_PETS_DIR, fileName), zipBuffer);
      const downloadUrl = `/downloads/${fileName}`;

      let savedToSupabase = false;

      if (supabase) {
        try {
          const { error } = await supabase.from("pet_specs").insert([
            {
              id: specId,
              species: petSpec.species,
              palette: petSpec.palette,
              traits: petSpec.traits,
              accessory: petSpec.accessory,
              spec_json: petSpec,
              download_url: downloadUrl,
            },
          ]);

          if (!error) {
            savedToSupabase = true;
          } else {
            console.warn("Supabase insert notice:", error.message);
          }
        } catch (dbErr) {
          console.warn("Supabase insert exception, continuing with stub response:", dbErr);
        }
      }

      return res.status(200).json({
        specId,
        downloadUrl,
        petSpec,
        createdAt: new Date().toISOString(),
        savedToSupabase,
        message: "Pet package generated — real sprite sheet + Electron shell, ready to unzip and run.",
      });
    } catch (err: any) {
      console.error("Error in /api/generate-pet:", err);
      return res.status(500).json({
        error: "Failed to process pet spec generation request",
        details: err?.message || String(err),
      });
    }
  });

  // Vite middleware for development vs static build serving for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    app.use("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        const indexPath = path.resolve(process.cwd(), "index.html");
        if (!fs.existsSync(indexPath)) {
          return next();
        }
        let template = fs.readFileSync(indexPath, "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).send(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.use("*", (req, res) => {
      const distIndex = path.join(distPath, "index.html");
      if (fs.existsSync(distIndex)) {
        res.sendFile(distIndex);
      } else {
        res.status(404).send("Build output not found. Please run 'npm run build' first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🐾 PetForge server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
