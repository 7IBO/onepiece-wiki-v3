import { useState } from "react";
import { ENTITY_TYPES, type EntityTypeId, type Entity } from "meta";
import { SidebarLeft } from "@/components/sidebar-left";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { EntityList } from "@/components/entity/EntityList";
import { QuickCreateDialog } from "@/components/entity/QuickCreateDialog";

export function EntityManager() {
  const [selectedType, setSelectedType] = useState<EntityTypeId>(
    ENTITY_TYPES[0]?.id || "character"
  );
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const selectedEntityType = ENTITY_TYPES.find((t) => t.id === selectedType);

  const handleSelectType = (type: EntityTypeId) => {
    setSelectedType(type);
    setSelectedEntity(null);
    setIsCreating(false);
  };

  const handleSelectEntity = (entity: Entity) => {
    setSelectedEntity(entity);
  };

  const handleCreateNew = () => {
    setIsCreating(true);
  };

  const handleEntitySaved = (entityId: string) => {
    console.log("Entity saved:", entityId);
    setIsCreating(false);
    // Refresh the entity list
    if ((window as any).__refreshEntityList) {
      (window as any).__refreshEntityList();
    }
  };

  return (
    <SidebarProvider className="h-screen">
      <SidebarLeft
        selectedType={selectedType}
        onSelectType={handleSelectType}
        className="w-64 h-auto"
      />
      <main className="flex flex-1 max-h-full flex-col gap-4 p-4 overflow-hidden">
        <EntityList
          entityType={selectedType}
          entityTypeLabel={selectedEntityType?.label.fr || selectedType}
          selectedEntityId={selectedEntity?.id || null}
          onSelectEntity={handleSelectEntity}
          onCreateNew={handleCreateNew}
        />

        <QuickCreateDialog
          open={isCreating}
          onOpenChange={setIsCreating}
          entityType={selectedType}
          entityTypeLabel={selectedEntityType?.label.fr || selectedType}
          onSuccess={handleEntitySaved}
        />
      </main>
    </SidebarProvider>
  );
}
