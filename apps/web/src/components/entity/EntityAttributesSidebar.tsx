import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Loader2, Edit2 } from "lucide-react";
import type { Entity, AttributeRecord, AttributeDefinition, AppearanceRecord } from "meta";
import { getAttributesForType, supportsAppearances } from "meta";
import { loadEntityAttributes, updateEntityAttributes, loadEntity, updateEntity } from "@/lib/entityLoader";
import { CompactAttributeList } from "./CompactAttributeList";
import { AttributeValueModal } from "./AttributeValueModal";
import { FirstAppearanceFields } from "./FirstAppearanceFields";
import { AppearancesTable } from "./AppearancesTable";

interface EntityAttributesSidebarProps {
  entity: Entity;
  onClose: () => void;
}

export function EntityAttributesSidebar({
  entity,
  onClose,
}: EntityAttributesSidebarProps) {
  const [attributes, setAttributes] = useState<AttributeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [formValues, setFormValues] = useState<Record<string, AttributeRecord[]>>({});

  // Entity data state for appearances
  const [entityData, setEntityData] = useState<Entity | null>(null);
  const [editingAppearances, setEditingAppearances] = useState(false);
  const [entityFields, setEntityFields] = useState<{
    firstAppearanceChapter?: number;
    firstAppearanceEpisode?: number;
    appearances: AppearanceRecord[];
  }>({
    appearances: [],
  });

  // Modal state
  const [editingAttribute, setEditingAttribute] = useState<AttributeDefinition | null>(null);

  const attributeDefinitions = getAttributesForType(entity.type);

  // Load entity attributes
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const loadedAttrs = await loadEntityAttributes(entity.id, entity.type);
        setAttributes(loadedAttrs);

        // Group by key for form state
        const grouped: Record<string, AttributeRecord[]> = {};
        for (const record of loadedAttrs) {
          if (!grouped[record.key]) {
            grouped[record.key] = [];
          }
          grouped[record.key].push(record);
        }
        setFormValues(grouped);
      } catch (error) {
        console.error("Error loading entity attributes:", error);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [entity.id, entity.type]);

  // Load entity data for appearances
  useEffect(() => {
    async function loadEntityData() {
      if (!supportsAppearances(entity.type)) return;

      try {
        const loadedEntity = await loadEntity(entity.id, entity.type);
        if (loadedEntity) {
          setEntityData(loadedEntity);
          setEntityFields({
            firstAppearanceChapter: loadedEntity.firstAppearanceChapter,
            firstAppearanceEpisode: loadedEntity.firstAppearanceEpisode,
            appearances: loadedEntity.appearances || [],
          });
        }
      } catch (error) {
        console.error("Error loading entity data:", error);
      }
    }

    loadEntityData();
  }, [entity.id, entity.type]);

  const handleSaveAttribute = async (attribute: AttributeDefinition, value: AttributeRecord | null) => {
    const updatedValues = { ...formValues };

    if (value === null) {
      // Delete the attribute
      delete updatedValues[attribute.key];
    } else {
      // Replace with single value (simplified - no history)
      updatedValues[attribute.key] = [value];
    }

    setFormValues(updatedValues);

    // Save to backend
    const allRecords = Object.values(updatedValues).flat();
    const result = await updateEntityAttributes(entity.id, entity.type, allRecords);

    if (!result.success) {
      console.error("Failed to save attributes:", result.error);
      alert(`Erreur: ${result.error}`);
      return;
    }

    setAttributes(allRecords);
    console.log("Attributes saved successfully");

    // Refresh the entity list
    if ((window as any).__refreshEntityList) {
      (window as any).__refreshEntityList();
    }
  };

  const handleSaveEntity = async () => {
    if (!entityData) return;

    const updatedEntity: Entity = {
      ...entityData,
      firstAppearanceChapter: entityFields.firstAppearanceChapter,
      firstAppearanceEpisode: entityFields.firstAppearanceEpisode,
      appearances: entityFields.appearances,
    };

    const result = await updateEntity(updatedEntity);

    if (!result.success) {
      console.error("Failed to save entity:", result.error);
      alert(`Erreur: ${result.error}`);
      return;
    }

    setEntityData(updatedEntity);
    setEditingAppearances(false);
    console.log("Entity saved successfully");

    // Refresh the entity list
    if ((window as any).__refreshEntityList) {
      (window as any).__refreshEntityList();
    }
  };

  const handleCancelEntity = () => {
    // Reset to loaded values
    if (entityData) {
      setEntityFields({
        firstAppearanceChapter: entityData.firstAppearanceChapter,
        firstAppearanceEpisode: entityData.firstAppearanceEpisode,
        appearances: entityData.appearances || [],
      });
    }
    setEditingAppearances(false);
  };

  return (
    <>
      <Card className="h-full flex flex-col">
        <CardHeader className="shrink-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Détails</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </div>
          <p className="text-xs text-slate-500 font-mono">{entity.id}</p>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto space-y-4">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
          )}

          {!loading && supportsAppearances(entity.type) && entityData && (
            <>
              <div className="border rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Apparitions</h3>
                  {!editingAppearances && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingAppearances(true)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {!editingAppearances ? (
                  <div className="space-y-2 text-sm">
                    {(entityData.firstAppearanceChapter ||
                      entityData.firstAppearanceEpisode) && (
                      <div>
                        <span className="text-xs text-slate-500">
                          Première apparition:
                        </span>
                        <p>
                          {entityData.firstAppearanceChapter &&
                            `Ch. ${entityData.firstAppearanceChapter}`}
                          {entityData.firstAppearanceChapter &&
                            entityData.firstAppearanceEpisode &&
                            " · "}
                          {entityData.firstAppearanceEpisode &&
                            `Ep. ${entityData.firstAppearanceEpisode}`}
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="text-xs text-slate-500">
                        Nombre d'apparitions:
                      </span>
                      <p>{entityData.appearances?.length || 0}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <FirstAppearanceFields
                      firstAppearanceChapter={entityFields.firstAppearanceChapter}
                      firstAppearanceEpisode={entityFields.firstAppearanceEpisode}
                      onChange={(data) =>
                        setEntityFields((prev) => ({
                          ...prev,
                          firstAppearanceChapter: data.chapter,
                          firstAppearanceEpisode: data.episode,
                        }))
                      }
                    />
                    <Separator />
                    <AppearancesTable
                      appearances={entityFields.appearances}
                      onChange={(appearances) =>
                        setEntityFields((prev) => ({ ...prev, appearances }))
                      }
                    />
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" onClick={handleSaveEntity}>
                        Enregistrer
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancelEntity}
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                )}
              </div>
              <Separator />
            </>
          )}

          {!loading && (
            <>
              <div>
                <h3 className="font-semibold text-sm mb-3">Attributs</h3>
                <CompactAttributeList
                  attributes={attributeDefinitions}
                  values={formValues}
                  onEditAttribute={setEditingAttribute}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {editingAttribute && (
        <AttributeValueModal
          open={!!editingAttribute}
          onOpenChange={(open) => !open && setEditingAttribute(null)}
          attribute={editingAttribute}
          currentValue={formValues[editingAttribute.key]?.[0]}
          onSave={(value) => handleSaveAttribute(editingAttribute, value)}
        />
      )}
    </>
  );
}
