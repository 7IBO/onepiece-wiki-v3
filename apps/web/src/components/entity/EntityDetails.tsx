import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import type {
  Entity,
  AttributeRecord,
  AttributeDefinition,
  AppearanceRecord,
} from "meta";
import { getAttributesForType, supportsAppearances } from "meta";
import {
  loadEntityAttributes,
  updateEntityAttributes,
  loadEntity,
  updateEntity,
} from "@/lib/entityLoader";
import { AttributeEditor } from "./AttributeEditor";
import { AppearancesTableEditor } from "./AppearancesTableEditor";
import { useEntityName } from "@/hooks/useEntityData";
import { EntityReferenceArrayDisplay } from "./EntityReferenceArrayDisplay";
import { EntityDisplay } from "./EntitySelect";

interface EntityDetailsProps {
  entity: Entity;
}

export function EntityDetails({ entity }: EntityDetailsProps) {
  const [, setAttributes] = useState<AttributeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [formValues, setFormValues] = useState<
    Record<string, AttributeRecord[]>
  >({});
  const [activeTab, setActiveTab] = useState<string>("attributs");

  // Entity data state for appearances
  const [entityData, setEntityData] = useState<Entity | null>(null);
  const [chapterAppearances, setChapterAppearances] = useState<
    Array<{ number: number; type: any }>
  >([]);
  const [episodeAppearances, setEpisodeAppearances] = useState<
    Array<{ number: number; type: any }>
  >([]);

  // Editor state (sidebar instead of modal)
  const [editingAttribute, setEditingAttribute] =
    useState<AttributeDefinition | null>(null);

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

          // Separate chapter and episode appearances
          const chapters: Array<{ number: number; type: any }> = [];
          const episodes: Array<{ number: number; type: any }> = [];

          if (loadedEntity.appearances) {
            for (const app of loadedEntity.appearances) {
              if (app.chapter) {
                chapters.push({ number: app.chapter, type: app.type });
              }
              if (app.episode) {
                episodes.push({ number: app.episode, type: app.type });
              }
            }
          }

          setChapterAppearances(chapters);
          setEpisodeAppearances(episodes);
        }
      } catch (error) {
        console.error("Error loading entity data:", error);
      }
    }

    loadEntityData();
  }, [entity.id, entity.type]);

  const handleSaveAttribute = async (
    attribute: AttributeDefinition,
    records: AttributeRecord[]
  ) => {
    console.log("[EntityDetails] handleSaveAttribute called", { attribute: attribute.key, recordsCount: records.length });
    const updatedValues = { ...formValues };

    if (records.length === 0) {
      // Delete the attribute
      delete updatedValues[attribute.key];
    } else {
      updatedValues[attribute.key] = records;
    }

    setFormValues(updatedValues);

    // Save to backend
    const allRecords = Object.values(updatedValues).flat();
    console.log("[EntityDetails] Saving to backend", { entityId: entity.id, recordsCount: allRecords.length });
    const result = await updateEntityAttributes(
      entity.id,
      entity.type,
      allRecords
    );

    console.log("[EntityDetails] Backend result:", result);

    if (!result.success) {
      console.error("Failed to save attributes:", result.error);
      alert(`Erreur: ${result.error}`);
      return;
    }

    setAttributes(allRecords);

    // Refresh the entity list
    if ((window as any).__refreshEntityList) {
      (window as any).__refreshEntityList();
    }
  };

  const handleSaveAppearances = async (
    chapters: Array<{ number: number; type: any }>,
    episodes: Array<{ number: number; type: any }>
  ) => {
    if (!entityData) return;

    // Combine chapter and episode appearances
    const appearances: AppearanceRecord[] = [];

    // Group by chapter/episode to avoid duplicates
    const chapterMap = new Map<number, any>();
    const episodeMap = new Map<number, any>();

    for (const chap of chapters) {
      chapterMap.set(chap.number, chap.type);
    }

    for (const ep of episodes) {
      episodeMap.set(ep.number, ep.type);
    }

    // Create appearances
    for (const [number, type] of chapterMap) {
      appearances.push({ chapter: number, type });
    }

    for (const [number, type] of episodeMap) {
      // Check if we already have this episode in a chapter appearance
      const existing = appearances.find((a) => a.episode === number);
      if (!existing) {
        appearances.push({ episode: number, type });
      }
    }

    const updatedEntity: Entity = {
      ...entityData,
      appearances,
    };

    const result = await updateEntity(updatedEntity);

    if (!result.success) {
      console.error("Failed to save entity:", result.error);
      alert(`Erreur: ${result.error}`);
      return;
    }

    setEntityData(updatedEntity);
    setChapterAppearances(chapters);
    setEpisodeAppearances(episodes);

    // Refresh the entity list
    if ((window as any).__refreshEntityList) {
      (window as any).__refreshEntityList();
    }
  };

  const formatValue = (
    attribute: AttributeDefinition,
    records: AttributeRecord[]
  ): { text: string; validity?: string } => {
    if (!records || records.length === 0) {
      return { text: "Non défini" };
    }

    const latest = records[records.length - 1];
    if (!latest || !latest.value) {
      return { text: "Non défini" };
    }

    const value = latest.value;
    let text: string;

    switch (attribute.type) {
      case "translatable-text":
        if (typeof value === "object" && "fr" in value) {
          text =
            (value as Record<string, string>).fr ||
            (value as Record<string, string>).en ||
            "Non défini";
        } else {
          text = String(value);
        }
        break;

      case "translatable-text-array":
        if (Array.isArray(value) && value.length > 0) {
          const items = value
            .map((v: any) => {
              if (typeof v === "object" && "fr" in v) {
                return v.fr || v.en || "";
              }
              return String(v);
            })
            .filter(Boolean);
          text = items.length > 0 ? items.join(", ") : "Non défini";
        } else {
          text = "Non défini";
        }
        break;

      case "number":
        text = String(value);
        break;

      case "boolean":
        text = value ? "Oui" : "Non";
        break;

      case "date":
        text = String(value);
        break;

      case "url":
        text =
          String(value).substring(0, 40) +
          (String(value).length > 40 ? "..." : "");
        break;

      case "entity-reference":
        text = String(value);
        break;

      case "entity-reference-array":
        if (Array.isArray(value) && value.length > 0) {
          text = value.join(", ");
        } else {
          text = "Non défini";
        }
        break;

      default:
        if (typeof value === "object") {
          text = JSON.stringify(value).substring(0, 50) + "...";
        } else {
          text = String(value);
        }
    }

    return {
      text,
      validity:
        latest.validity && latest.validity !== "current"
          ? latest.validity
          : undefined,
    };
  };

  const hasValue = (records: AttributeRecord[]): boolean => {
    return records && records.length > 0;
  };

  return (
    <>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header with Entity ID and Tabs */}
        <div className="px-4 py-3 border-b flex justify-between items-center h-16">
          <h3 className="font-semibold text-md">
            {useEntityName(entity.id, entity.type).name}
          </h3>

          {!loading && supportsAppearances(entity.type) && (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full">
                {supportsAppearances(entity.type) && (
                  <TabsTrigger value="apparitions" className="flex-1">
                    Apparitions
                  </TabsTrigger>
                )}
                <TabsTrigger value="attributs" className="flex-1">
                  Attributs
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}

          {!loading && (
            <>
              {activeTab === "apparitions" &&
                supportsAppearances(entity.type) &&
                entityData && (
                  <div className="p-4">
                    <AppearancesTableEditor
                      chapterAppearances={chapterAppearances}
                      episodeAppearances={episodeAppearances}
                      onChange={handleSaveAppearances}
                    />
                  </div>
                )}

              {activeTab === "attributs" && (
                <div className="flex h-full">
                  <div className="flex-1 space-y-0.5 p-4 overflow-auto">
                    {attributeDefinitions.map((attr) => {
                      const records = formValues[attr.key] || [];
                      const { text, validity } = formatValue(attr, records);
                      const isEmpty = !hasValue(records);
                      const hasMultipleVersions = records.length > 1;

                      return (
                        <div
                          key={attr.key}
                          className="flex items-center justify-between py-2 px-3 hover:bg-muted rounded-md transition-colors cursor-pointer"
                          onClick={() => setEditingAttribute(attr)}
                        >
                          <div className="flex items-baseline gap-2 flex-1 min-w-0">
                            <span className="text-sm font-medium shrink-0">
                              {attr.label.fr}
                              {attr.required && (
                                <span className="text-destructive ml-1">*</span>
                              )}
                              :
                            </span>
                            <span
                              className={`text-sm ${
                                isEmpty
                                  ? "text-muted-foreground italic"
                                  : validity === "retconned"
                                  ? "text-destructive line-through"
                                  : validity === "superseded"
                                  ? "text-muted-foreground line-through"
                                  : validity === "believed"
                                  ? "text-accent-foreground"
                                  : ""
                              }`}
                            >
                              {attr.type === "entity-reference-array" && attr.targetType ? (
                                <EntityReferenceArrayDisplay
                                  records={records}
                                  targetType={attr.targetType}
                                />
                              ) : attr.type === "entity-reference" && attr.targetType && !isEmpty ? (
                                <EntityDisplay
                                  entityId={records[records.length - 1]?.value as string}
                                  entityType={attr.targetType}
                                />
                              ) : (
                                <span className="truncate">{text}</span>
                              )}
                            </span>
                            {validity && (
                              <span className="text-xs text-muted-foreground italic">
                                {validity === "retconned" && "(retcon)"}
                                {validity === "superseded" && "(remplacé)"}
                                {validity === "believed" && "(croyance)"}
                              </span>
                            )}
                            {hasMultipleVersions && (
                              <Badge
                                variant="secondary"
                                className="text-xs ml-1"
                              >
                                {records.length} versions
                              </Badge>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Attribute Editor Sidebar */}
                  {editingAttribute && (
                    <AttributeEditor
                      attribute={editingAttribute}
                      history={formValues[editingAttribute.key] || []}
                      onSave={(records) =>
                        handleSaveAttribute(editingAttribute, records)
                      }
                      onClose={() => setEditingAttribute(null)}
                    />
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
