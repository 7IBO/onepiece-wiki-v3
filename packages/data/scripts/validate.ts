#!/usr/bin/env bun

/**
 * Validation script
 * Validates all JSON files against schemas defined in meta/
 */

import { readdir } from "node:fs/promises";
import { join } from "path";
import { file } from "bun";
import { EntitySchema, EntityAttributesSchema } from "../../meta/schemas";
import { ENTITY_TYPES } from "../../meta/entity-types";

const DATA_DIR = join(import.meta.dir, "..");
let errors = 0;
let validated = 0;

console.log("🔍 Validating data files...\n");

async function validateEntities() {
  const entitiesDir = join(DATA_DIR, "entities");

  for (const entityType of ENTITY_TYPES) {
    const typeDir = join(entitiesDir, entityType.id);

    try {
      const files = await readdir(typeDir);
      const jsonFiles = files.filter((f) => f.endsWith(".json"));

      console.log(`📁 ${entityType.label.fr} (${jsonFiles.length} fichiers)`);

      for (const filename of jsonFiles) {
        const filePath = join(typeDir, filename);

        try {
          const content = await file(filePath).json();
          const result = EntitySchema.safeParse(content);

          if (!result.success) {
            console.error(`  ❌ ${filename}:`, result.error.errors[0]?.message);
            errors++;
          } else {
            validated++;
          }
        } catch (err) {
          console.error(`  ❌ ${filename}: Invalid JSON -`, err);
          errors++;
        }
      }
    } catch (err) {
      // Directory doesn't exist yet, skip
      console.log(`  ⚠️  Répertoire non trouvé, ignoré`);
    }
  }
}

async function validateAttributes() {
  const attributesDir = join(DATA_DIR, "attributes");

  console.log(`\n📊 Validation des attributs...\n`);

  for (const entityType of ENTITY_TYPES) {
    const typeDir = join(attributesDir, entityType.id);

    try {
      const files = await readdir(typeDir);
      const jsonFiles = files.filter((f) => f.endsWith(".json"));

      console.log(`📁 ${entityType.label.fr} attributes (${jsonFiles.length} fichiers)`);

      for (const filename of jsonFiles) {
        const filePath = join(typeDir, filename);

        try {
          const content = await file(filePath).json();

          // Validate with EntityAttributesSchema
          const result = EntityAttributesSchema.safeParse(content);
          if (!result.success) {
            console.error(`  ❌ ${filename}: Invalid schema`);
            console.error(result.error.issues);
            errors++;
            continue;
          }

          validated++;
        } catch (err) {
          console.error(`  ❌ ${filename}: Invalid JSON -`, err);
          errors++;
        }
      }
    } catch (err) {
      // Directory doesn't exist yet, skip
      console.log(`  ⚠️  Répertoire non trouvé, ignoré`);
    }
  }
}

// Run validation
await validateEntities();
await validateAttributes();

console.log(`\n${"=".repeat(50)}`);
console.log(`📊 Résumé de la validation`);
console.log(`${"=".repeat(50)}`);
console.log(`✅ Fichiers valides: ${validated}`);
console.log(`❌ Erreurs: ${errors}`);
console.log(`${"=".repeat(50)}\n`);

if (errors > 0) {
  console.error("❌ Validation échouée");
  process.exit(1);
}

console.log("✅ Tous les fichiers sont valides");
process.exit(0);
