#!/usr/bin/env bun

/**
 * Index generation script
 * Scans data/ and generates optimized indexes for fast queries
 */

import { readdir, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "path";
import { file } from "bun";
import { ENTITY_TYPES } from "../../meta/entity-types";
import type { Entity, EntityAttributes } from "../../meta/schemas";

const DATA_DIR = join(import.meta.dir, "..");
const INDEXES_DIR = join(DATA_DIR, "indexes");

interface EntityIndex {
  id: string;
  type: string;
  name: string;
}

interface EntityNamesIndex {
  [entityId: string]: string;
}

interface TypeIndex {
  [type: string]: EntityIndex[];
}

console.log("🔄 Generating indexes...\n");

// Ensure indexes directory exists
await mkdir(INDEXES_DIR, { recursive: true });

async function getEntityName(
  entityId: string,
  entityType: string
): Promise<string> {
  const filename = entityId.replace(`${entityType}_`, "");
  const attributesPath = join(
    DATA_DIR,
    "attributes",
    entityType,
    `${filename}.json`
  );

  try {
    if (existsSync(attributesPath)) {
      const data = (await file(attributesPath).json()) as EntityAttributes;
      const nameAttr = data.attributes.find(
        (attr) => attr.key === "name"
      );
      if (nameAttr) {
        // Check if value is a translatable object with 'fr' property
        if (
          typeof nameAttr.value === "object" &&
          nameAttr.value !== null &&
          "fr" in nameAttr.value
        ) {
          return nameAttr.value.fr || entityId;
        }
        // If it's a plain string
        if (typeof nameAttr.value === "string") {
          return nameAttr.value;
        }
      }
    }
  } catch (err) {
    // Fallback to entity ID
  }

  return entityId;
}

async function generateEntityNamesIndex() {
  console.log("📝 Generating entity names index...");

  const entityNames: EntityNamesIndex = {};
  const entitiesDir = join(DATA_DIR, "entities");

  for (const entityType of ENTITY_TYPES) {
    const typeDir = join(entitiesDir, entityType.id);

    try {
      const files = await readdir(typeDir);
      const jsonFiles = files.filter((f) => f.endsWith(".json"));

      for (const filename of jsonFiles) {
        const filePath = join(typeDir, filename);
        const entity = (await file(filePath).json()) as Entity;
        const name = await getEntityName(entity.id, entity.type);
        entityNames[entity.id] = name;
      }

      console.log(`  ✓ ${entityType.label.fr}: ${jsonFiles.length} entités`);
    } catch (err) {
      // Directory doesn't exist
    }
  }

  const outputPath = join(INDEXES_DIR, "entity-names.json");
  await writeFile(outputPath, JSON.stringify(entityNames, null, 2));
  console.log(`  ✅ Index saved: indexes/entity-names.json\n`);

  return entityNames;
}

async function generateTypeIndex() {
  console.log("📁 Generating type index...");

  const typeIndex: TypeIndex = {};
  const entitiesDir = join(DATA_DIR, "entities");

  for (const entityType of ENTITY_TYPES) {
    const typeDir = join(entitiesDir, entityType.id);
    typeIndex[entityType.id] = [];

    try {
      const files = await readdir(typeDir);
      const jsonFiles = files.filter((f) => f.endsWith(".json"));

      for (const filename of jsonFiles) {
        const filePath = join(typeDir, filename);
        const entity = (await file(filePath).json()) as Entity;
        const name = await getEntityName(entity.id, entity.type);

        typeIndex[entityType.id]!.push({
          id: entity.id,
          type: entity.type,
          name,
        });
      }

      console.log(`  ✓ ${entityType.label.fr}: ${jsonFiles.length} entités`);
    } catch (err) {
      // Directory doesn't exist
    }
  }

  const outputPath = join(INDEXES_DIR, "by-type.json");
  await writeFile(outputPath, JSON.stringify(typeIndex, null, 2));
  console.log(`  ✅ Index saved: indexes/by-type.json\n`);

  return typeIndex;
}

async function generateSearchIndex(entityNames: EntityNamesIndex) {
  console.log("🔍 Generating search index...");

  // Create a searchable index with lowercased names for fast lookup
  const searchIndex: { [searchTerm: string]: string[] } = {};

  for (const [entityId, name] of Object.entries(entityNames)) {
    const normalized = name.toLowerCase();

    // Index full name
    if (!searchIndex[normalized]) {
      searchIndex[normalized] = [];
    }
    searchIndex[normalized]!.push(entityId);

    // Index individual words for partial matching
    const words = normalized.split(/\s+/);
    for (const word of words) {
      if (word.length > 2) {
        // Skip very short words
        if (!searchIndex[word]) {
          searchIndex[word] = [];
        }
        if (!searchIndex[word]!.includes(entityId)) {
          searchIndex[word]!.push(entityId);
        }
      }
    }
  }

  const outputPath = join(INDEXES_DIR, "search.json");
  await writeFile(outputPath, JSON.stringify(searchIndex, null, 2));
  console.log(`  ✅ Search index saved: indexes/search.json\n`);

  return searchIndex;
}

// Generate all indexes
const entityNames = await generateEntityNamesIndex();
const typeIndex = await generateTypeIndex();
const searchIndex = await generateSearchIndex(entityNames);

console.log("=".repeat(50));
console.log("📊 Index Generation Summary");
console.log("=".repeat(50));
console.log(`✅ Entity names: ${Object.keys(entityNames).length} entries`);
console.log(`✅ Type index: ${Object.keys(typeIndex).length} types`);
console.log(`✅ Search terms: ${Object.keys(searchIndex).length} terms`);
console.log("=".repeat(50));
console.log("\n✅ All indexes generated successfully");
process.exit(0);
