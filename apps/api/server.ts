import { serve, file } from "bun";
import { readdir, writeFile, mkdir } from "node:fs/promises";
import { join } from "path";
import { existsSync } from "node:fs";
import { getAttributesForType } from "@onepiece-wiki/meta";

const DATA_DIR = join(import.meta.dir, "..", "..", "packages", "data");
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : ["http://localhost:5173", "http://localhost:3000"];

// CORS headers
function getCorsHeaders(origin: string | null): Record<string, string> {
  const allowedOrigin =
    origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];

  return {
    "Access-Control-Allow-Origin": allowedOrigin || "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

// Sort attributes by definition order, then by chapter/episode, then by itemId
function sortAttributes(attributes: any[], entityType: string): any[] {
  const attributeDefs = getAttributesForType(entityType);

  // Create a map of attribute key to its index in the definitions
  const keyOrder = new Map<string, number>();
  attributeDefs.forEach((def, index) => {
    keyOrder.set(def.key, index);
  });

  return [...attributes].sort((a, b) => {
    // Primary sort: by attribute definition order
    const orderA = keyOrder.get(a.key) ?? 999999;
    const orderB = keyOrder.get(b.key) ?? 999999;

    if (orderA !== orderB) {
      return orderA - orderB;
    }

    // Secondary sort: by chapter/episode
    const chapterA = a.chapter ?? 999999;
    const chapterB = b.chapter ?? 999999;

    if (chapterA !== chapterB) {
      return chapterA - chapterB;
    }

    const episodeA = a.episode ?? 999999;
    const episodeB = b.episode ?? 999999;

    if (episodeA !== episodeB) {
      return episodeA - episodeB;
    }

    // Tertiary sort: by itemId (for itemized arrays)
    const itemIdA = a.itemId ?? "";
    const itemIdB = b.itemId ?? "";

    return itemIdA.localeCompare(itemIdB);
  });
}

serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const origin = req.headers.get("origin");
    const corsHeaders = getCorsHeaders(origin);

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // GET /api/entities/:type - List all entities of a type (with pagination and search)
    if (
      req.method === "GET" &&
      url.pathname.match(/^\/api\/entities\/([^\/]+)$/)
    ) {
      const type = url.pathname.split("/")[3];
      if (!type) {
        return new Response(JSON.stringify({ error: "Invalid type" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Parse query parameters
      const page = parseInt(url.searchParams.get("page") || "1");
      const limit = Math.min(
        parseInt(url.searchParams.get("limit") || "50"),
        100
      ); // Max 100
      const search = url.searchParams.get("search") || "";

      const entitiesDir = join(DATA_DIR, "entities", type);

      try {
        const files = await readdir(entitiesDir);
        let entities = [];

        // Load all entities
        for (const filename of files) {
          if (filename.endsWith(".json")) {
            const filePath = join(entitiesDir, filename);
            const content = await file(filePath).json();
            entities.push(content);
          }
        }

        // Apply search filter if provided
        if (search) {
          const indexPath = join(DATA_DIR, "indexes", "entity-names.json");
          let searchResults: string[] = [];

          try {
            const entityNames = (await file(indexPath).json()) as Record<
              string,
              string
            >;
            const searchLower = search.toLowerCase();

            searchResults = Object.entries(entityNames)
              .filter(([_, name]) => name.toLowerCase().includes(searchLower))
              .map(([id]) => id);

            entities = entities.filter((e) =>
              searchResults.includes(e.id as string)
            );
          } catch {
            // Fallback to entity ID search if index doesn't exist
            entities = entities.filter((e) =>
              (e.id as string).toLowerCase().includes(search.toLowerCase())
            );
          }
        }

        // Calculate pagination
        const total = entities.length;
        const totalPages = Math.ceil(total / limit);
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedEntities = entities.slice(start, end);

        return new Response(
          JSON.stringify({
            data: paginatedEntities,
            pagination: {
              page,
              limit,
              total,
              totalPages,
              hasNext: page < totalPages,
              hasPrev: page > 1,
            },
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (error) {
        console.error("Error loading entities:", error);
        return new Response(
          JSON.stringify({ error: "Type not found", details: String(error) }),
          {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // GET /api/entities/:type/:id - Get a single entity
    if (
      req.method === "GET" &&
      url.pathname.match(/^\/api\/entities\/([^\/]+)\/([^\/]+)$/)
    ) {
      const [, , , type, id] = url.pathname.split("/");
      if (!type || !id) {
        return new Response(JSON.stringify({ error: "Invalid parameters" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const entityPath = join(DATA_DIR, "entities", type, `${id}.json`);

      try {
        const content = await file(entityPath).json();
        return new Response(JSON.stringify(content), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: "Entity not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // GET /api/attributes/:type/:id - Get attributes for an entity
    if (
      req.method === "GET" &&
      url.pathname.match(/^\/api\/attributes\/([^\/]+)\/([^\/]+)$/)
    ) {
      const [, , , type, id] = url.pathname.split("/");
      if (!type || !id) {
        return new Response(JSON.stringify({ error: "Invalid parameters" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const attrPath = join(DATA_DIR, "attributes", type, `${id}.json`);

      try {
        const content = await file(attrPath).json();
        return new Response(JSON.stringify(content), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: "Attributes not found" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // POST /api/entities/:type - Create new entity
    if (
      req.method === "POST" &&
      url.pathname.match(/^\/api\/entities\/([^\/]+)$/)
    ) {
      const type = url.pathname.split("/")[3];
      if (!type) {
        return new Response(JSON.stringify({ error: "Invalid type" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      try {
        const body = (await req.json()) as {
          entity?: { id: string; type: string };
          attributes?: unknown[];
        };
        const entity = body.entity;
        const attributes = body.attributes;

        if (!entity || !entity.id || !entity.type) {
          return new Response(
            JSON.stringify({ error: "Invalid entity data" }),
            {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        // Extract filename from entity ID (e.g., 'character_luffy' -> 'luffy')
        const filename = entity.id.replace(`${entity.type}_`, "");
        const entitiesDir = join(DATA_DIR, "entities", entity.type);
        const entityPath = join(entitiesDir, `${filename}.json`);

        // Check if entity already exists
        if (existsSync(entityPath)) {
          return new Response(
            JSON.stringify({ error: "Entity already exists" }),
            {
              status: 409,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        // Create directories if they don't exist
        await mkdir(entitiesDir, { recursive: true });

        // Write entity file
        await writeFile(entityPath, JSON.stringify(entity, null, 2), "utf-8");

        // Write attributes file if provided
        if (attributes && attributes.length > 0) {
          const attributesDir = join(DATA_DIR, "attributes", entity.type);
          const attributesPath = join(attributesDir, `${filename}.json`);

          await mkdir(attributesDir, { recursive: true });

          // Sort attributes for better git diff readability
          const sortedAttributes = sortAttributes(
            attributes as any[],
            entity.type
          );

          await writeFile(
            attributesPath,
            JSON.stringify(
              { entityId: entity.id, attributes: sortedAttributes },
              null,
              2
            ),
            "utf-8"
          );
        }

        console.log("Created entity:", entity.id);
        return new Response(
          JSON.stringify({ success: true, entityId: entity.id }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (error) {
        console.error("Error creating entity:", error);
        return new Response(
          JSON.stringify({
            error: "Failed to create entity",
            details: String(error),
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // PUT /api/entities/:type/:id - Update entity
    if (
      req.method === "PUT" &&
      url.pathname.match(/^\/api\/entities\/([^\/]+)\/([^\/]+)$/)
    ) {
      const [, , , type, id] = url.pathname.split("/");
      if (!type || !id) {
        return new Response(JSON.stringify({ error: "Invalid parameters" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      try {
        const body = (await req.json()) as { entity?: unknown };
        const entity = body.entity;

        if (!entity || typeof entity !== "object") {
          return new Response(
            JSON.stringify({ error: "Invalid entity data" }),
            {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        const entityData = entity as { id: string; type: string };

        // Verify entity ID and type match URL parameters
        const filename = id;
        const expectedId = `${type}_${filename}`;

        if (entityData.id !== expectedId || entityData.type !== type) {
          return new Response(
            JSON.stringify({ error: "Entity ID or type mismatch" }),
            {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        const entitiesDir = join(DATA_DIR, "entities", type);
        const entityPath = join(entitiesDir, `${filename}.json`);

        // Check if entity exists
        if (!existsSync(entityPath)) {
          return new Response(JSON.stringify({ error: "Entity not found" }), {
            status: 404,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // Write entity file
        await writeFile(entityPath, JSON.stringify(entity, null, 2), "utf-8");

        console.log("Updated entity:", entityData.id);
        return new Response(
          JSON.stringify({ success: true, entityId: entityData.id }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (error) {
        console.error("Error updating entity:", error);
        return new Response(
          JSON.stringify({
            error: "Failed to update entity",
            details: String(error),
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // PUT /api/attributes/:type/:id - Update entity attributes
    if (
      req.method === "PUT" &&
      url.pathname.match(/^\/api\/attributes\/([^\/]+)\/([^\/]+)$/)
    ) {
      const [, , , type, id] = url.pathname.split("/");
      if (!type || !id) {
        return new Response(JSON.stringify({ error: "Invalid parameters" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      try {
        const body = (await req.json()) as { attributes?: unknown[] };
        const attributes = body.attributes;

        if (!attributes || !Array.isArray(attributes)) {
          return new Response(
            JSON.stringify({ error: "Invalid attributes data" }),
            {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        const attributesDir = join(DATA_DIR, "attributes", type);
        const attributesPath = join(attributesDir, `${id}.json`);
        const entityId = `${type}_${id}`;

        // Create directory if it doesn't exist
        await mkdir(attributesDir, { recursive: true });

        // Sort attributes for better git diff readability
        const sortedAttributes = sortAttributes(attributes, type);

        const dataToWrite = { entityId, attributes: sortedAttributes };
        const jsonContent = JSON.stringify(dataToWrite, null, 2);

        // Write attributes file
        await writeFile(attributesPath, jsonContent, "utf-8");

        return new Response(JSON.stringify({ success: true, entityId }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (error) {
        console.error("Error updating attributes:", error);
        return new Response(
          JSON.stringify({
            error: "Failed to update attributes",
            details: String(error),
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
});

console.log(`🚀 API server running on http://localhost:${PORT}`);
