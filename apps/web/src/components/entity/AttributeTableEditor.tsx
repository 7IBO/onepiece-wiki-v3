import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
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
import { Trash2, Check, X, Edit } from "lucide-react";
import type { AttributeRecord, AttributeDefinition, ValidityStatus } from "meta";
import { ItemizedArrayEditor } from "./ItemizedArrayEditor";
import { EntitySelect, EntityDisplay } from "./EntitySelect";

interface AttributeTableEditorProps {
  records: AttributeRecord[];
  attribute: AttributeDefinition;
  onChange: (records: AttributeRecord[]) => void;
}

export function AttributeTableEditor({
  records,
  attribute,
  onChange,
}: AttributeTableEditorProps) {
  // Use ItemizedArrayEditor for array types
  const isArrayType = attribute.type === "entity-reference-array" ||
                      attribute.type === "translatable-text-array";

  if (isArrayType) {
    return (
      <ItemizedArrayEditor
        records={records}
        attribute={attribute}
        onChange={onChange}
      />
    );
  }

  // Regular table editor for non-array types
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [editingRecord, setEditingRecord] = React.useState<AttributeRecord | null>(null);
  const [currentLang, setCurrentLang] = React.useState<"fr" | "en">("fr");
  const [initialized, setInitialized] = React.useState(false);
  const [previousLength, setPreviousLength] = React.useState(records.length);
  const valueInputRef = React.useRef<HTMLInputElement>(null);
  const lastEditingIndex = React.useRef<number | null>(null);

  // Auto-create first record if empty on mount
  React.useEffect(() => {
    if (!initialized && records.length === 0) {
      setInitialized(true);
      const newRecord: AttributeRecord = {
        key: attribute.key,
        value: getDefaultValue(attribute.type),
        validity: "current",
      };

      // Add to local records
      const newRecords = [newRecord];
      onChange(newRecords);

      // Set to edit mode
      setEditingIndex(0);
      setEditingRecord({ ...newRecord });
      setPreviousLength(1);
    } else if (records.length > 0) {
      setInitialized(true);
    }
  }, [initialized, records.length, attribute.key, attribute.type, onChange]);

  // Auto-edit when a new record is added
  React.useEffect(() => {
    if (initialized && records.length > previousLength) {
      // A new record was added, edit the last one
      const lastIndex = records.length - 1;
      setEditingIndex(lastIndex);
      setEditingRecord({ ...records[lastIndex] });
      setPreviousLength(records.length);
    } else if (records.length < previousLength) {
      setPreviousLength(records.length);
    }
  }, [records.length, previousLength, initialized, records]);

  // Focus value input when editing starts (only when transitioning to edit mode)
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
  }, [editingIndex]); // Only depend on editingIndex, NOT editingRecord

  // Sort records chronologically
  const sortedRecords = React.useMemo(() => {
    return [...records]
      .map((r, idx) => ({ record: r, originalIndex: idx }))
      .sort((a, b) => {
        const aNum = a.record.chapter || a.record.episode || 0;
        const bNum = b.record.chapter || b.record.episode || 0;
        return aNum - bNum;
      });
  }, [records]);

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

    // Clean up translatable-text: remove empty language properties
    let cleanedRecord = { ...editingRecord };
    if (attribute.type === "translatable-text" && typeof cleanedRecord.value === "object") {
      const cleaned: Record<string, string> = {};
      for (const [lang, text] of Object.entries(cleanedRecord.value as Record<string, string>)) {
        if (text && text.trim()) {
          cleaned[lang] = text;
        }
      }
      cleanedRecord.value = cleaned;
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

  const formatValue = (value: any): string => {
    if (!value) return "—";

    switch (attribute.type) {
      case "translatable-text":
        if (typeof value === "object" && "fr" in value) {
          return (value as any).fr || (value as any).en || "—";
        }
        return String(value);

      case "translatable-text-array":
        if (Array.isArray(value)) {
          return value
            .map((v: any) => (typeof v === "object" ? v.fr || v.en : v))
            .filter(Boolean)
            .join(", ");
        }
        return "—";

      case "entity-reference-array":
        if (Array.isArray(value)) {
          return value.join(", ");
        }
        return "—";

      case "boolean":
        return value ? "Oui" : "Non";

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
        if (attribute.type === "translatable-text") {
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
                value={(editingRecord.value?.[currentLang] as string) || ""}
                onChange={(e) => {
                  const currentValue = (editingRecord.value || {}) as Record<string, string>;
                  const newValue = { ...currentValue };

                  if (e.target.value.trim()) {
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

        if (attribute.type === "boolean") {
          return (
            <Select
              value={editingRecord.value ? "true" : "false"}
              onValueChange={(v) =>
                setEditingRecord({ ...editingRecord, value: v === "true" })
              }
            >
              <SelectTrigger className="h-7">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">Oui</SelectItem>
                <SelectItem value="false">Non</SelectItem>
              </SelectContent>
            </Select>
          );
        }

        if (attribute.type === "entity-reference" && attribute.targetType) {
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
            type={attribute.type === "number" ? "number" : "text"}
            value={editingRecord.value || ""}
            onChange={(e) => {
              const newValue =
                attribute.type === "number"
                  ? e.target.value
                    ? parseFloat(e.target.value)
                    : undefined
                  : e.target.value;
              setEditingRecord({ ...editingRecord, value: newValue });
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
          {sortedRecords.map(({ record, originalIndex }, idx) => {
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
                  ) : attribute.type === "entity-reference" && attribute.targetType && record.value ? (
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

          {sortedRecords.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                Aucune version
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {editingRecord?.note && (
        <div className="mt-2 p-2 bg-muted/50 rounded border-l-2 border-muted-foreground/20">
          <Textarea
            placeholder="Note explicative..."
            value={editingRecord.note || ""}
            onChange={(e) =>
              setEditingRecord({ ...editingRecord, note: e.target.value.trim() || undefined })
            }
            className="min-h-[60px] text-xs"
          />
        </div>
      )}

      {editingRecord && !editingRecord.note && editingRecord.validity !== "current" && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setEditingRecord({ ...editingRecord, note: "" })}
          className="mt-2 text-xs"
        >
          + Ajouter une note
        </Button>
      )}
    </TooltipProvider>
  );
}

function getDefaultValue(type: string): any {
  switch (type) {
    case "translatable-text":
      return { fr: "" }; // Only default language
    case "translatable-text-array":
      return [];
    case "entity-reference-array":
      return [];
    case "number":
      return undefined;
    case "boolean":
      return false;
    case "date":
    case "url":
    case "entity-reference":
      return "";
    default:
      return "";
  }
}
