import * as React from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, X } from "lucide-react";
import type { AttributeDefinition, AttributeRecord } from "meta";
import { AttributeTableEditor } from "./AttributeTableEditor";

interface AttributeEditorProps {
  attribute: AttributeDefinition | null;
  history: AttributeRecord[];
  onSave: (records: AttributeRecord[]) => void;
  onClose: () => void;
}

export function AttributeEditor({
  attribute,
  history,
  onSave,
  onClose,
}: AttributeEditorProps) {
  const [records, setRecords] = React.useState<AttributeRecord[]>(history);
  const [isSaving, setIsSaving] = React.useState(false);
  const recordsRef = React.useRef<AttributeRecord[]>(records);

  // Keep ref in sync with state
  React.useEffect(() => {
    recordsRef.current = records;
  }, [records]);

  // Only initialize once when attribute changes, don't reset when history changes
  React.useEffect(() => {
    if (attribute) {
      const initialRecords = history.length > 0 ? history : [];
      setRecords(initialRecords);
      recordsRef.current = initialRecords;
    }
  }, [attribute?.key]); // Only depend on attribute.key, not history

  if (!attribute) return null;

  const createEmptyRecord = (): AttributeRecord => ({
    key: attribute.key,
    value: getDefaultValue(attribute.type),
    validity: "current",
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Use ref to get latest value, not closure
      const currentRecords = recordsRef.current;
      const validRecords = currentRecords.filter((r) => hasValue(r.value));
      console.log("[AttributeEditor] Saving records:", validRecords);
      console.log("[AttributeEditor] Total records before filter:", currentRecords.length);
      await onSave(validRecords);
      console.log("[AttributeEditor] Save successful");
      onClose();
    } catch (error) {
      console.error("[AttributeEditor] Error saving attribute:", error);
      alert("Erreur lors de la sauvegarde");
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = async () => {
    // Save before closing
    setIsSaving(true);
    try {
      // Use ref to get latest value, not closure
      const currentRecords = recordsRef.current;
      const validRecords = currentRecords.filter((r) => hasValue(r.value));
      console.log("[AttributeEditor] Saving on close, records:", validRecords.length);
      await onSave(validRecords);
    } catch (error) {
      console.error("Error saving on close:", error);
    } finally {
      setIsSaving(false);
      onClose();
    }
  };

  const handleAddRecord = () => {
    const newRecord = createEmptyRecord();
    setRecords([...records, newRecord]);
  };

  return (
    <div className="w-[800px] border-l flex flex-col bg-background">
      {/* Header */}
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">{attribute.label.fr}</h3>
          <span className="text-xs text-muted-foreground">({attribute.type})</span>
        </div>
        <Button size="icon" variant="ghost" onClick={handleClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto p-4">
        <AttributeTableEditor
          records={records}
          attribute={attribute}
          onChange={setRecords}
        />
      </div>

      {/* Footer */}
      <div className="p-4 border-t flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddRecord}
          className="flex-1"
        >
          <Plus className="h-3 w-3 mr-1" />
          Ajouter version
        </Button>
        <Button onClick={handleSave} disabled={isSaving} className="flex-1">
          {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {isSaving ? "Enregistrement..." : "Terminer"}
        </Button>
      </div>
    </div>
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

function hasValue(value: any): boolean {
  if (value === undefined || value === null || value === "") return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") {
    // For translatable objects, check if at least one language has content
    if ("fr" in value || "en" in value) {
      return !!(value.fr || value.en);
    }
    // For other objects, check if they have any keys
    return Object.keys(value).length > 0;
  }
  return true;
}
