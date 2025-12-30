import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "path";
import { existsSync } from "node:fs";

const DATA_DIR = join(import.meta.dir, "..");
const ENTITY_TYPES_WITH_APPEARANCES = [
  "character",
  "crew",
  "arc",
  "saga",
  "location",
  "technique",
  "devil-fruit",
  "ship",
  "weapon",
  "alliance",
  "organization",
];

interface Entity {
  id: string;
  type: string;
  firstAppearanceChapter?: number;
  firstAppearanceEpisode?: number;
  appearances?: Array<{
    chapter?: number;
    episode?: number;
    type: string;
  }>;
}

interface AttributeRecord {
  key: string;
  value: any;
  chapter?: number;
  episode?: number;
}

interface EntityAttributes {
  entityId: string;
  attributes: AttributeRecord[];
}

async function migrateAppearances() {
  console.log("=".repeat(60));
  console.log("Migration des apparitions - Début");
  console.log("=".repeat(60));
  console.log();

  let totalMigrated = 0;
  let totalEntities = 0;

  for (const entityType of ENTITY_TYPES_WITH_APPEARANCES) {
    console.log(`\nTraitement de ${entityType}...`);
    console.log("-".repeat(60));

    const entitiesDir = join(DATA_DIR, "entities", entityType);
    const attributesDir = join(DATA_DIR, "attributes", entityType);

    if (!existsSync(entitiesDir)) {
      console.log(`  ⚠️  Répertoire d'entités non trouvé, skip`);
      continue;
    }

    let migratedCount = 0;
    let entityFiles: string[] = [];

    try {
      entityFiles = await readdir(entitiesDir);

      for (const filename of entityFiles) {
        if (!filename.endsWith(".json")) continue;

        totalEntities++;

        const entityPath = join(entitiesDir, filename);
        const attributePath = join(attributesDir, filename);

        // Load entity
        const entityContent = await readFile(entityPath, "utf-8");
        const entity: Entity = JSON.parse(entityContent);

        // Load attributes if they exist
        if (!existsSync(attributePath)) {
          continue; // No attributes file, nothing to migrate
        }

        const attrContent = await readFile(attributePath, "utf-8");
        const attributes: EntityAttributes = JSON.parse(attrContent);

        // Find first appearance attributes
        const firstChapter = attributes.attributes.find(
          (a) => a.key === "firstAppearanceChapter"
        );
        const firstEpisode = attributes.attributes.find(
          (a) => a.key === "firstAppearanceEpisode"
        );

        if (!firstChapter && !firstEpisode) {
          continue; // Nothing to migrate for this entity
        }

        // Extract numbers from entity references
        // Expected format: "chapter_1" or "episode_1"
        let chapterNum: number | undefined;
        let episodeNum: number | undefined;

        if (firstChapter?.value) {
          const match = String(firstChapter.value).match(/chapter_(\d+)/);
          if (match && match[1]) {
            chapterNum = parseInt(match[1], 10);
          }
        }

        if (firstEpisode?.value) {
          const match = String(firstEpisode.value).match(/episode_(\d+)/);
          if (match && match[1]) {
            episodeNum = parseInt(match[1], 10);
          }
        }

        // Update entity with new fields
        if (chapterNum !== undefined) {
          entity.firstAppearanceChapter = chapterNum;
        }
        if (episodeNum !== undefined) {
          entity.firstAppearanceEpisode = episodeNum;
        }

        // Create initial appearance record
        if (chapterNum !== undefined || episodeNum !== undefined) {
          entity.appearances = [
            {
              ...(chapterNum !== undefined && { chapter: chapterNum }),
              ...(episodeNum !== undefined && { episode: episodeNum }),
              type: "normal",
            },
          ];
        }

        // Remove first appearance attributes from attributes array
        attributes.attributes = attributes.attributes.filter(
          (a) =>
            a.key !== "firstAppearanceChapter" &&
            a.key !== "firstAppearanceEpisode"
        );

        // Write updated entity file
        await writeFile(entityPath, JSON.stringify(entity, null, 2), "utf-8");

        // Write updated attributes file
        await writeFile(
          attributePath,
          JSON.stringify(attributes, null, 2),
          "utf-8"
        );

        migratedCount++;
        console.log(
          `  ✓ ${filename.replace(".json", "")} - Ch:${chapterNum ?? "-"} Ep:${episodeNum ?? "-"}`
        );
      }
    } catch (error) {
      console.error(`  ❌ Erreur lors du traitement de ${entityType}:`, error);
    }

    console.log(
      `  → ${migratedCount} entité(s) migrée(s) sur ${entityFiles.length || 0} fichier(s)`
    );
    totalMigrated += migratedCount;
  }

  console.log();
  console.log("=".repeat(60));
  console.log("Migration terminée");
  console.log("=".repeat(60));
  console.log(`Total d'entités traitées: ${totalEntities}`);
  console.log(`Total de migrations effectuées: ${totalMigrated}`);
  console.log();
}

// Execute the migration
migrateAppearances().catch((error) => {
  console.error("Erreur fatale lors de la migration:", error);
  process.exit(1);
});
