import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Trash2, Check, X, Edit, Plus, ChevronRight, ChevronDown } from "lucide-react";
import type { AttributeRecord, AttributeDefinition, ValidityStatus } from "meta";
import { EntitySelect, EntityDisplay } from "./EntitySelect";

interface ItemizedArrayEditorProps {
  records: AttributeRecord[];
  attribute: AttributeDefinition;
  onChange: (records: AttributeRecord[]) => void;
}

interface ItemGroup {
  itemId: string;
  versions: Array<{ record: AttributeRecord; originalIndex: number }>;
  latestValue: any;
}

export function ItemizedArrayEditor({
  records,
  attribute,
  onChange,
}: ItemizedArrayEditorProps) {
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [editingRecord, setEditingRecord] = React.useState<AttributeRecord | null>(null);
  const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());
  const [currentLang, setCurrentLang] = React.useState<"fr" | "en">("fr");
  const valueInputRef = React.useRef<HTMLInputElement>(null);
  const lastEditingIndex = React.useRef<number | null>(null);

  // Group records by itemId
  const itemGroups = React.useMemo(() => {
    const groups = new Map<string, ItemGroup>();

    records.forEach((record, index) => {
      const itemId = record.itemId || `legacy-${index}`;

      if (!groups.has(itemId)) {
        groups.set(itemId, {
          itemId,
          versions: [],
          latestValue: null,
        });
      }

      const group = groups.get(itemId)!;
      group.versions.push({ record, originalIndex: index });
    });

    // Sort versions within each group and get latest value
    groups.forEach((group) => {
      group.versions.sort((a, b) => {
        const aNum = a.record.chapter || a.record.episode || 0;
        const bNum = b.record.chapter || b.record.episode || 0;
        return aNum - bNum;
      });

      const latest = group.versions[group.versions.length - 1];
      group.latestValue = latest?.record.value;
    });

    return Array.from(groups.values());
  }, [records]);

  // Focus value input when editing starts (only when switching from null to a new index)
  React.useEffect(() => {
    // Only auto-focus when we START editing (transition from null to non-null)
    if (editingIndex !== null && lastEditingIndex.current === null) {
      const timer = setTimeout(() => {
        if (valueInputRef.current) {
          valueInputRef.current.focus();
          // Only select if the field is empty
          const value = valueInputRef.current.value;
          if (!value || value.trim() === "") {
            valueInputRef.current.select();
          }
        }
      }, 50);

      lastEditingIndex.current = editingIndex;
      return () => clearTimeout(timer);
    }

    // Reset when editing ends
    if (editingIndex === null) {
      lastEditingIndex.current = null;
    }
  }, [editingIndex]); // Only depend on editingIndex

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const handleStartEdit = (record: AttributeRecord, originalIndex: number) => {
    setEditingIndex(originalIndex);
    setEditingRecord({ ...record });
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingRecord(null);
  };

  const handleSaveEdit = () => {
    if (editingIndex === null || !editingRecord) return;

    // Clean up values
    let cleanedRecord = { ...editingRecord };

    if (attribute.type === "translatable-text-array" && typeof cleanedRecord.value === "object") {
      // Remove empty language properties
      const cleaned: Record<string, string> = {};
      for (const [lang, text] of Object.entries(cleanedRecord.value as Record<string, string>)) {
        if (text && text.trim()) {
          cleaned[lang] = text;
        }
      }
      cleanedRecord.value = cleaned;
    } else if (attribute.type === "entity-reference-array" && typeof cleanedRecord.value === "string") {
      // Trim entity references
      cleanedRecord.value = cleanedRecord.value.trim();
    }

    const updated = [...records];
    updated[editingIndex] = cleanedRecord;
    onChange(updated);

    setEditingIndex(null);
    setEditingRecord(null);
  };

  const handleDelete = (originalIndex: number) => {
    onChange(records.filter((_, i) => i !== originalIndex));
  };

  const handleAddNewItem = () => {
    const newItemId = `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newRecord: AttributeRecord = {
      key: attribute.key,
      itemId: newItemId,
      value: getDefaultValue(attribute.type),
      validity: "current",
    };

    onChange([...records, newRecord]);
    setExpandedItems(new Set([...expandedItems, newItemId]));

    // Auto-edit the new record
    setTimeout(() => {
      setEditingIndex(records.length);
      setEditingRecord({ ...newRecord });
    }, 50);
  };

  const handleAddVersionToItem = (itemId: string) => {
    const group = itemGroups.find((g) => g.itemId === itemId);
    if (!group) return;

    const latestVersion = group.versions[group.versions.length - 1].record;
    const newRecord: AttributeRecord = {
      key: attribute.key,
      itemId: itemId,
      value: latestVersion.value, // Copy value from latest version
      validity: "current",
    };

    onChange([...records, newRecord]);
    setExpandedItems(new Set([...expandedItems, itemId]));

    // Auto-edit the new record
    setTimeout(() => {
      setEditingIndex(records.length);
      setEditingRecord({ ...newRecord });
    }, 50);
  };

  const formatValue = (value: any): string => {
    if (!value) return "—";

    switch (attribute.type) {
      case "entity-reference-array":
        return String(value);

      case "translatable-text-array":
        if (typeof value === "object" && "fr" in value) {
          return (value as any).fr || (value as any).en || "—";
        }
        return String(value);

      default:
        return String(value);
    }
  };

  const truncate = (text: string, maxLength: number = 30): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  const renderEditCell = (field: "value" | "chapter" | "episode" | "validUntil" | "validity") => {
    if (!editingRecord) return null;

    switch (field) {
      case "value":
        if (attribute.type === "translatable-text-array") {
          return (
            <div className="flex gap-1 items-center">
              <Select
                value={currentLang}
                onValueChange={(v) => setCurrentLang(v as "fr" | "en")}
              >
                <SelectTrigger className="w-16 h-7">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fr">FR</SelectItem>
                  <SelectItem value="en">EN</SelectItem>
                </SelectContent>
              </Select>
              <Input
                ref={valueInputRef}
                value={
                  typeof editingRecord.value === "object" && editingRecord.value !== null
                    ? ((editingRecord.value as Record<string, string>)[currentLang] || "")
                    : ""
                }
                onChange={(e) => {
                  const currentValue =
                    (typeof editingRecord.value === "object" && editingRecord.value !== null)
                      ? (editingRecord.value as Record<string, string>)
                      : {};
                  const newValue = { ...currentValue };

                  if (e.target.value) {
                    newValue[currentLang] = e.target.value;
                  } else {
                    delete newValue[currentLang];
                  }

                  setEditingRecord({
                    ...editingRecord,
                    value: newValue,
                  });
                }}
                className="h-7"
              />
            </div>
          );
        }

        // entity-reference-array
        if (attribute.targetType) {
          return (
            <EntitySelect
              targetType={attribute.targetType}
              value={editingRecord.value as string || ""}
              onChange={(v) => setEditingRecord({ ...editingRecord, value: v })}
            />
          );
        }

        return (
          <Input
            ref={valueInputRef}
            type="text"
            value={editingRecord.value || ""}
            onChange={(e) => {
              setEditingRecord({ ...editingRecord, value: e.target.value });
            }}
            className="h-7"
          />
        );

      case "chapter":
      case "episode":
        return (
          <Input
            type="number"
            min="1"
            placeholder="-"
            value={editingRecord[field] ?? ""}
            onChange={(e) => {
              const num = parseInt(e.target.value);
              setEditingRecord({
                ...editingRecord,
                [field]: isNaN(num) || e.target.value === "" ? undefined : num,
              });
            }}
            className="h-7 w-20"
          />
        );

      case "validUntil":
        return (
          <div className="flex gap-1">
            <Input
              type="number"
              min="1"
              placeholder="Ch"
              value={editingRecord.validUntil?.chapter ?? ""}
              onChange={(e) => {
                const num = parseInt(e.target.value);
                const validUntil = editingRecord.validUntil || {};
                if (isNaN(num) || e.target.value === "") {
                  delete validUntil.chapter;
                } else {
                  validUntil.chapter = num;
                }
                setEditingRecord({
                  ...editingRecord,
                  validUntil: Object.keys(validUntil).length > 0 ? validUntil : undefined,
                });
              }}
              className="h-7 w-16"
            />
            <Input
              type="number"
              min="1"
              placeholder="Ep"
              value={editingRecord.validUntil?.episode ?? ""}
              onChange={(e) => {
                const num = parseInt(e.target.value);
                const validUntil = editingRecord.validUntil || {};
                if (isNaN(num) || e.target.value === "") {
                  delete validUntil.episode;
                } else {
                  validUntil.episode = num;
                }
                setEditingRecord({
                  ...editingRecord,
                  validUntil: Object.keys(validUntil).length > 0 ? validUntil : undefined,
                });
              }}
              className="h-7 w-16"
            />
          </div>
        );

      case "validity":
        return (
          <Select
            value={editingRecord.validity || "current"}
            onValueChange={(value) =>
              setEditingRecord({ ...editingRecord, validity: value as ValidityStatus })
            }
          >
            <SelectTrigger className="h-7 w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current">Actuel</SelectItem>
              <SelectItem value="superseded">Remplacé</SelectItem>
              <SelectItem value="retconned">Retcon</SelectItem>
              <SelectItem value="believed">Croyance</SelectItem>
            </SelectContent>
          </Select>
        );

      default:
        return null;
    }
  };

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <Button size="sm" variant="outline" onClick={handleAddNewItem}>
          <Plus className="h-3 w-3 mr-1" />
          Ajouter un nouvel item
        </Button>

        {itemGroups.map((group) => {
          const isExpanded = expandedItems.has(group.itemId);
          const valueText = formatValue(group.latestValue);

          return (
            <div key={group.itemId} className="border rounded-lg overflow-hidden">
              {/* Item Header */}
              <div className="flex items-center justify-between p-3 bg-muted/30 border-b">
                <div className="flex items-center gap-2 flex-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => toggleExpanded(group.itemId)}
                    className="h-6 w-6"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </Button>
                  {attribute.type === "entity-reference-array" && attribute.targetType && group.latestValue ? (
                    <EntityDisplay
                      entityId={group.latestValue as string}
                      entityType={attribute.targetType}
                    />
                  ) : (
                    <span className="font-medium text-sm">{truncate(valueText, 50)}</span>
                  )}
                  <Badge variant="secondary" className="text-xs">
                    {group.versions.length} version{group.versions.length > 1 ? "s" : ""}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAddVersionToItem(group.itemId)}
                  className="h-7"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Ajouter une version
                </Button>
              </div>

              {/* Versions Table */}
              {isExpanded && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">Chapitre</TableHead>
                      <TableHead className="w-24">Épisode</TableHead>
                      <TableHead>Valeur</TableHead>
                      <TableHead className="w-32">Valide jusqu'à</TableHead>
                      <TableHead className="w-28">Statut</TableHead>
                      <TableHead className="w-20"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.versions.map(({ record, originalIndex }) => {
                      const isEditing = editingIndex === originalIndex;
                      const valueText = formatValue(record.value);
                      const isCurrent = record.validity === "current" || !record.validity;

                      return (
                        <TableRow key={originalIndex} className={isEditing ? "bg-muted/50" : ""}>
                          {/* Chapter */}
                          <TableCell>
                            {isEditing ? (
                              renderEditCell("chapter")
                            ) : record.chapter ? (
                              <Badge variant="secondary" className="text-xs">
                                {record.chapter}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>

                          {/* Episode */}
                          <TableCell>
                            {isEditing ? (
                              renderEditCell("episode")
                            ) : record.episode ? (
                              <Badge variant="secondary" className="text-xs">
                                {record.episode}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>

                          {/* Value */}
                          <TableCell>
                            {isEditing ? (
                              renderEditCell("value")
                            ) : attribute.type === "entity-reference-array" && attribute.targetType && record.value ? (
                              <div
                                className={
                                  !isCurrent && record.validity === "retconned"
                                    ? "line-through text-destructive"
                                    : !isCurrent && record.validity === "superseded"
                                    ? "line-through text-muted-foreground"
                                    : record.validity === "believed"
                                    ? "text-accent-foreground"
                                    : ""
                                }
                              >
                                <EntityDisplay
                                  entityId={record.value as string}
                                  entityType={attribute.targetType}
                                />
                              </div>
                            ) : (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span
                                    className={
                                      !isCurrent && record.validity === "retconned"
                                        ? "line-through text-destructive"
                                        : !isCurrent && record.validity === "superseded"
                                        ? "line-through text-muted-foreground"
                                        : record.validity === "believed"
                                        ? "text-accent-foreground"
                                        : ""
                                    }
                                  >
                                    {truncate(valueText, 40)}
                                  </span>
                                </TooltipTrigger>
                                {valueText.length > 40 && (
                                  <TooltipContent>
                                    <p className="max-w-xs">{valueText}</p>
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            )}
                          </TableCell>

                          {/* Valid Until */}
                          <TableCell>
                            {isEditing ? (
                              renderEditCell("validUntil")
                            ) : record.validUntil ? (
                              <div className="flex gap-1 text-xs text-muted-foreground">
                                {record.validUntil.chapter && (
                                  <Badge variant="outline" className="text-xs">
                                    Ch. {record.validUntil.chapter}
                                  </Badge>
                                )}
                                {record.validUntil.episode && (
                                  <Badge variant="outline" className="text-xs">
                                    Ep. {record.validUntil.episode}
                                  </Badge>
                                )}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>

                          {/* Validity */}
                          <TableCell>
                            {isEditing ? (
                              renderEditCell("validity")
                            ) : (
                              <Badge
                                variant={isCurrent ? "default" : "outline"}
                                className={
                                  record.validity === "retconned"
                                    ? "text-destructive"
                                    : record.validity === "superseded"
                                    ? "text-muted-foreground"
                                    : record.validity === "believed"
                                    ? "text-accent-foreground"
                                    : ""
                                }
                              >
                                {record.validity === "retconned"
                                  ? "Retcon"
                                  : record.validity === "superseded"
                                  ? "Remplacé"
                                  : record.validity === "believed"
                                  ? "Croyance"
                                  : "Actuel"}
                              </Badge>
                            )}
                          </TableCell>

                          {/* Actions */}
                          <TableCell>
                            {isEditing ? (
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={handleSaveEdit}
                                  className="h-7 w-7"
                                >
                                  <Check className="h-3 w-3 text-green-600" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={handleCancelEdit}
                                  className="h-7 w-7"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleStartEdit(record, originalIndex)}
                                  className="h-7 w-7"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleDelete(originalIndex)}
                                  className="h-7 w-7"
                                >
                                  <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>
          );
        })}

        {itemGroups.length === 0 && (
          <div className="text-center text-muted-foreground py-8 border rounded-lg">
            Aucun item. Cliquez sur "Ajouter un nouvel item" pour commencer.
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

function getDefaultValue(type: string): any {
  switch (type) {
    case "translatable-text-array":
      return { fr: "" }; // Only default language
    case "entity-reference-array":
      return "";
    default:
      return "";
  }
}
