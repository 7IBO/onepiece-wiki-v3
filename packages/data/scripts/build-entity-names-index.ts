#!/usr/bin/env bun

/**
 * Build entity-names index for fast search
 * Creates an index mapping entity IDs to their display names
 */

import { readdir } from "node:fs/promises";
import { join } from "path";
import { file, write } from "bun";

const DATA_DIR = join(import.meta.dir, "..");
const ENTITIES_DIR = join(DATA_DIR, "entities");
const ATTRIBUTES_DIR = join(DATA_DIR, "attributes");
const INDEXES_DIR = join(DATA_DIR, "indexes");

interface EntityNameIndex {
  [entityId: string]: string;
}

async function getEntityDisplayName(
  entityId: string,
  entityType: string
): Promise<string> {
  // Try to load attributes to get the name
  const attributesPath = join(ATTRIBUTES_DIR, entityType, `${entityId}.json`);

  try {
    const attributesData = await file(attributesPath).json();
    const attributes = attributesData.attributes || [];

    // Find name attribute
    const nameAttr = attributes.find((attr: any) => attr.key === "name");
    if (nameAttr && nameAttr.value) {
      if (typeof nameAttr.value === "object" && "fr" in nameAttr.value) {
        return nameAttr.value.fr || nameAttr.value.en || entityId;
      }
      return String(nameAttr.value);
    }
  } catch (error) {
    // If attributes don't exist or have no name, use entity ID
  }

  // Fallback: format entity ID (e.g., "luffy" -> "Luffy")
  return entityId
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function buildIndex() {
  console.log("🔨 Building entity-names index...\n");

  const index: EntityNameIndex = {};
  let totalEntities = 0;

  // Get all entity types
  const entityTypes = await readdir(ENTITIES_DIR);

  for (const entityType of entityTypes) {
    const entityTypeDir = join(ENTITIES_DIR, entityType);

    // Skip if not a directory
    try {
      const stat = await Bun.file(entityTypeDir).stat();
      if (!stat.isDirectory) continue;
    } catch {
      continue;
    }

    console.log(`📁 Processing ${entityType}...`);

    try {
      const files = await readdir(entityTypeDir);
      let count = 0;

      for (const filename of files) {
        if (!filename.endsWith(".json")) continue;

        const entityId = filename.replace(".json", "");
        const name = await getEntityDisplayName(entityId, entityType);

        index[entityId] = name;
        count++;
        totalEntities++;
      }

      console.log(`   ✓ Indexed ${count} entities`);
    } catch (error) {
      console.error(`   ✗ Error processing ${entityType}:`, error);
    }
  }

  // Ensure indexes directory exists
  await Bun.write(join(INDEXES_DIR, ".gitkeep"), "");

  // Write index
  const indexPath = join(INDEXES_DIR, "entity-names.json");
  await write(indexPath, JSON.stringify(index, null, 2));

  console.log(`\n✅ Index built successfully!`);
  console.log(`   Total entities: ${totalEntities}`);
  console.log(`   Output: ${indexPath}`);
}

buildIndex().catch((error) => {
  console.error("❌ Error building index:", error);
  process.exit(1);
});
