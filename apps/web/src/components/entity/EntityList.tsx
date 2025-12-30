import * as React from "react";
import { useEntitiesByType, useEntityName } from "@/hooks/useEntityData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Loader2, Search } from "lucide-react";
import type { Entity } from "meta";
import { EntityDetails } from "./EntityDetails";

interface EntityListProps {
  entityType: string;
  entityTypeLabel: string;
  selectedEntityId: string | null;
  onSelectEntity: (entity: Entity) => void;
  onCreateNew: () => void;
}

function EntityListItem({
  entity,
  isSelected,
  onSelect,
  entityName,
}: {
  entity: Entity;
  isSelected: boolean;
  onSelect: () => void;
  entityName?: string;
}) {
  const { name: loadedName, loading } = useEntityName(entity.id, entity.type);
  const name = entityName || loadedName;

  return (
    <Button
      onClick={onSelect}
      variant={isSelected ? "secondary" : "ghost"}
      className="w-full h-auto justify-start text-left px-3 py-2 rounded-md text-sm transition-colors"
    >
      <div className="flex flex-col gap-1 w-full">
        <span className="font-medium">
          {loading && !entityName ? (
            <Loader2 className="h-4 w-4 animate-spin inline" />
          ) : (
            name
          )}
        </span>
        <span className="text-xs font-mono text-muted-foreground">
          {entity.id}
        </span>
      </div>
    </Button>
  );
}

export function EntityList({
  entityType,
  entityTypeLabel,
  selectedEntityId,
  onSelectEntity,
  onCreateNew,
}: EntityListProps) {
  const { entities, loading, error, refresh } = useEntitiesByType(entityType);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [entityNames, setEntityNames] = React.useState<Record<string, string>>(
    {}
  );

  // Expose refresh function to parent if needed
  React.useEffect(() => {
    (window as any).__refreshEntityList = refresh;
  }, [refresh]);

  // Load entity names for filtering
  React.useEffect(() => {
    const loadNames = async () => {
      const names: Record<string, string> = {};
      for (const entity of entities) {
        try {
          const { getEntityDisplayName } = await import("@/lib/entityLoader");
          const name = await getEntityDisplayName(entity.id, entity.type);
          names[entity.id] = name;
        } catch (err) {
          console.error(`Failed to load name for ${entity.id}:`, err);
          names[entity.id] = entity.id;
        }
      }
      setEntityNames(names);
    };

    if (entities.length > 0) {
      loadNames();
    }
  }, [entities]);

  // Filter entities based on search query
  const filteredEntities = React.useMemo(() => {
    if (!searchQuery.trim()) {
      return entities;
    }

    const query = searchQuery.toLowerCase();
    return entities.filter((entity) => {
      const name = entityNames[entity.id] || entity.id;
      return name.toLowerCase().includes(query);
    });
  }, [entities, searchQuery, entityNames]);

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{entityTypeLabel}</h2>
      </div>

      <Card className="flex-1 flex overflow-hidden">
        <div className="w-80 border-r flex flex-col">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="px-4 py-2 border-b">
            <Button
              size="sm"
              onClick={onCreateNew}
              className="w-full"
              variant="secondary"
            >
              <Plus className="h-4 w-4 mr-1" />
              Nouveau
            </Button>
          </div>

          <CardContent className="flex-1 overflow-y-auto space-y-2 p-4">
            {loading && (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Chargement...
              </div>
            )}

            {error && (
              <div className="text-center py-8 text-destructive">
                <p className="text-sm">Erreur lors du chargement</p>
                <p className="text-xs mt-1">{error.message}</p>
              </div>
            )}

            {!loading && !error && entities.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm">Aucune entité</p>
                <p className="text-xs mt-2">
                  Cliquez sur "Nouveau" pour commencer
                </p>
              </div>
            )}

            {!loading &&
              !error &&
              entities.length > 0 &&
              filteredEntities.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-sm">Aucun résultat pour "{searchQuery}"</p>
                </div>
              )}

            {!loading && !error && filteredEntities.length > 0 && (
              <>
                {filteredEntities.map((entity) => (
                  <EntityListItem
                    key={entity.id}
                    entity={entity}
                    isSelected={selectedEntityId === entity.id}
                    onSelect={() => onSelectEntity(entity)}
                    entityName={entityNames[entity.id]}
                  />
                ))}
              </>
            )}
          </CardContent>
        </div>

        {selectedEntityId && (
          <EntityDetails
            entity={
              entities.find((e) => e.id === selectedEntityId) || {
                id: selectedEntityId,
                type: entityType,
              }
            }
          />
        )}

        {!selectedEntityId && (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <p className="text-sm">
              Sélectionnez une entité pour voir les détails
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
