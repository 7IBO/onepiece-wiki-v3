import type { Entity, EntityAttributes, AttributeRecord } from "meta";
import { API_BASE_URL } from "@/config/api";

/**
 * Load all entities of a given type from the API
 * @param type - Entity type (e.g., 'character', 'crew', 'devil-fruit')
 * @returns Promise<Entity[]>
 */
export async function loadEntitiesByType(type: string): Promise<Entity[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/entities/${type}`);
    if (!response.ok) {
      console.error(`Failed to load entities of type ${type}:`, response.statusText);
      return [];
    }
    const result = await response.json();
    return result.data || [];
  } catch (error) {
    console.error(`Error loading entities of type ${type}:`, error);
    return [];
  }
}

/**
 * Load attributes for a specific entity from the API
 * @param entityId - Full entity ID (e.g., 'character_luffy')
 * @param entityType - Entity type (e.g., 'character')
 * @returns Promise<AttributeRecord[]>
 */
export async function loadEntityAttributes(
  entityId: string,
  entityType: string
): Promise<AttributeRecord[]> {
  try {
    // Convert entity ID to filename
    // Example: 'character_luffy' -> 'luffy'
    const filename = entityId.replace(`${entityType}_`, "");
    const response = await fetch(
      `${API_BASE_URL}/api/attributes/${entityType}/${filename}`
    );

    if (!response.ok) {
      console.warn(`No attributes found for ${entityId}`);
      return [];
    }

    const data: EntityAttributes = await response.json();
    return data.attributes;
  } catch (error) {
    console.error(`Error loading attributes for ${entityId}:`, error);
    return [];
  }
}

/**
 * Get display name for an entity from its 'name' attribute
 * Falls back to formatted entity ID if name attribute not found
 * @param entityId - Full entity ID (e.g., 'character_luffy')
 * @param entityType - Entity type (e.g., 'character')
 * @returns Promise<string> - Display name in French
 */
export async function getEntityDisplayName(
  entityId: string,
  entityType: string
): Promise<string> {
  try {
    const attributes = await loadEntityAttributes(entityId, entityType);
    const nameAttr = attributes.find((attr) => attr.key === "name");

    if (
      nameAttr &&
      typeof nameAttr.value === "object" &&
      nameAttr.value !== null
    ) {
      const nameValue = nameAttr.value as Record<string, string>;
      if ("fr" in nameValue && nameValue.fr) {
        return nameValue.fr;
      }
      if ("en" in nameValue && nameValue.en) {
        return nameValue.en;
      }
    }

    // Fallback: format the ID nicely
    return formatEntityId(entityId, entityType);
  } catch (error) {
    console.error(`Error loading display name for ${entityId}:`, error);
    return formatEntityId(entityId, entityType);
  }
}

/**
 * Format entity ID for display (fallback when no name attribute)
 * Example: 'character_monkey_d_luffy' -> 'Monkey D Luffy'
 */
function formatEntityId(entityId: string, entityType: string): string {
  return entityId
    .replace(`${entityType}_`, "")
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Create a new entity with attributes
 * @param entity - Entity object with id and type
 * @param attributes - Array of attribute records
 * @returns Promise<{ success: boolean; entityId?: string; error?: string }>
 */
export async function createEntity(
  entity: Entity,
  attributes: AttributeRecord[]
): Promise<{ success: boolean; entityId?: string; error?: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/entities/${entity.type}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ entity, attributes }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error || "Failed to create entity" };
    }

    const data = await response.json();
    return { success: true, entityId: data.entityId };
  } catch (error) {
    console.error("Error creating entity:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Update entity attributes
 * @param entityId - Full entity ID (e.g., 'character_luffy')
 * @param entityType - Entity type (e.g., 'character')
 * @param attributes - Array of attribute records
 * @returns Promise<{ success: boolean; error?: string }>
 */
export async function updateEntityAttributes(
  entityId: string,
  entityType: string,
  attributes: AttributeRecord[]
): Promise<{ success: boolean; error?: string }> {
  try {
    const filename = entityId.replace(`${entityType}_`, "");
    const response = await fetch(
      `${API_BASE_URL}/api/attributes/${entityType}/${filename}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ attributes }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.error || "Failed to update attributes" };
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating attributes:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Helper to convert EntityAttributes to form state
 * Groups attributes by key into arrays
 */
export function attributesToFormState(
  attributes: AttributeRecord[]
): Record<string, AttributeRecord[]> {
  const formState: Record<string, AttributeRecord[]> = {};

  for (const record of attributes) {
    if (!formState[record.key]) {
      formState[record.key] = [];
    }
    formState[record.key].push(record);
  }

  return formState;
}

/**
 * Load a single entity by type and ID
 * @param entityId - Full entity ID (e.g., 'character_luffy')
 * @param entityType - Entity type (e.g., 'character')
 * @returns Promise<Entity | null>
 */
export async function loadEntity(
  entityId: string,
  entityType: string
): Promise<Entity | null> {
  try {
    const filename = entityId.replace(`${entityType}_`, "");
    const response = await fetch(
      `${API_BASE_URL}/api/entities/${entityType}/${filename}`
    );

    if (!response.ok) {
      console.warn(`Entity not found: ${entityId}`);
      return null;
    }

    const entity = await response.json();
    return entity;
  } catch (error) {
    console.error(`Error loading entity ${entityId}:`, error);
    return null;
  }
}

/**
 * Update entity core data (appearances, etc.)
 * @param entity - Entity object with updated data
 * @returns Promise<{ success: boolean; error?: string }>
 */
export async function updateEntity(
  entity: Entity
): Promise<{ success: boolean; error?: string }> {
  try {
    const filename = entity.id.replace(`${entity.type}_`, "");
    const response = await fetch(
      `${API_BASE_URL}/api/entities/${entity.type}/${filename}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || "Failed to update entity",
      };
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating entity:", error);
    return { success: false, error: String(error) };
  }
}
