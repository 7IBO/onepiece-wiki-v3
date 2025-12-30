import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Trash2 } from "lucide-react";
import type { AttributeDefinition, AttributeRecord } from "meta";

interface AttributeValueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attribute: AttributeDefinition;
  currentValue?: AttributeRecord;
  onSave: (value: AttributeRecord | null) => void;
}

export function AttributeValueModal({
  open,
  onOpenChange,
  attribute,
  currentValue,
  onSave,
}: AttributeValueModalProps) {
  const [value, setValue] = React.useState<any>(currentValue?.value || getDefaultValue(attribute.type));
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setValue(currentValue?.value || getDefaultValue(attribute.type));
    }
  }, [open, currentValue, attribute.type]);

  const handleSave = () => {
    setIsSaving(true);

    const record: AttributeRecord = {
      key: attribute.key,
      value,
      validity: "current",
    };

    onSave(record);
    setIsSaving(false);
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (confirm("Supprimer cette valeur ?")) {
      onSave(null);
      onOpenChange(false);
    }
  };

  const renderInput = () => {
    switch (attribute.type) {
      case "translatable-text":
        return (
          <div className="space-y-3">
            <div>
              <Label htmlFor="value-fr">Français</Label>
              <Input
                id="value-fr"
                value={(value?.fr as string) || ""}
                onChange={(e) => setValue({ ...value, fr: e.target.value })}
                placeholder="Texte en français"
              />
            </div>
            <div>
              <Label htmlFor="value-en">Anglais</Label>
              <Input
                id="value-en"
                value={(value?.en as string) || ""}
                onChange={(e) => setValue({ ...value, en: e.target.value })}
                placeholder="English text"
              />
            </div>
          </div>
        );

      case "number":
        return (
          <div>
            <Label htmlFor="value">Valeur</Label>
            <Input
              id="value"
              type="number"
              value={value || ""}
              onChange={(e) => setValue(e.target.value ? parseFloat(e.target.value) : undefined)}
            />
          </div>
        );

      case "boolean":
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id="value"
              checked={!!value}
              onCheckedChange={(checked) => setValue(checked)}
            />
            <Label htmlFor="value" className="cursor-pointer">
              {attribute.label.fr}
            </Label>
          </div>
        );

      case "date":
        return (
          <div>
            <Label htmlFor="value">Date</Label>
            <Input
              id="value"
              type="date"
              value={value || ""}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
        );

      case "url":
        return (
          <div>
            <Label htmlFor="value">URL</Label>
            <Input
              id="value"
              type="url"
              value={value || ""}
              onChange={(e) => setValue(e.target.value)}
              placeholder="https://..."
            />
          </div>
        );

      case "entity-reference":
        return (
          <div>
            <Label htmlFor="value">ID de l'entité</Label>
            <Input
              id="value"
              value={value || ""}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`${attribute.targetType}_...`}
            />
            <p className="text-xs text-slate-500 mt-1">
              Type attendu: {attribute.targetType}
            </p>
          </div>
        );

      default:
        return (
          <div>
            <Label htmlFor="value">Valeur (JSON)</Label>
            <Textarea
              id="value"
              value={typeof value === "string" ? value : JSON.stringify(value, null, 2)}
              onChange={(e) => {
                try {
                  setValue(JSON.parse(e.target.value));
                } catch {
                  setValue(e.target.value);
                }
              }}
              rows={4}
            />
          </div>
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{attribute.label.fr}</DialogTitle>
          {attribute.description?.fr && (
            <DialogDescription>{attribute.description.fr}</DialogDescription>
          )}
        </DialogHeader>

        <div className="space-y-4 py-4">
          {renderInput()}
        </div>

        <DialogFooter className="flex justify-between">
          <div>
            {currentValue && (
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={isSaving}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Supprimer
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isSaving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function getDefaultValue(type: string): any {
  switch (type) {
    case "translatable-text":
      return { fr: "", en: "" };
    case "translatable-text-array":
      return [];
    case "number":
      return undefined;
    case "boolean":
      return false;
    case "date":
      return "";
    case "url":
      return "";
    case "entity-reference":
      return "";
    case "entity-reference-array":
      return [];
    default:
      return "";
  }
}
