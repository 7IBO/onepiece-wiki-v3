import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import { LANGUAGES, type Language } from "meta";
import { ComboboxEntityReference } from "./ComboboxEntityReference";

interface ArrayDialogProps<T> {
  value: T[];
  onChange: (value: T[]) => void;
  label: string;
  renderItem: (item: T, onChange: (item: T) => void) => React.ReactNode;
  createEmptyItem: () => T;
  getItemLabel?: (item: T) => string;
}

function ArrayDialog<T>({
  value,
  onChange,
  label,
  renderItem,
  createEmptyItem,
}: ArrayDialogProps<T>) {
  const [open, setOpen] = useState(false);
  const [tempValue, setTempValue] = useState<T[]>(value);

  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setTempValue(value);
    }
    setOpen(newOpen);
  };

  const handleSave = () => {
    onChange(tempValue);
    setOpen(false);
  };

  const handleCancel = () => {
    setTempValue(value);
    setOpen(false);
  };

  const handleAdd = () => {
    setTempValue([...tempValue, createEmptyItem()]);
  };

  const handleUpdate = (index: number, item: T) => {
    const updated = [...tempValue];
    updated[index] = item;
    setTempValue(updated);
  };

  const handleDelete = (index: number) => {
    setTempValue(tempValue.filter((_, i) => i !== index));
  };

  const displayText =
    value.length > 0 ? `${value.length} élément(s)` : "Aucun élément";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start text-left font-normal"
        >
          {displayText}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-156.25 max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>
            Gérez les éléments de cette liste.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-4">
          {tempValue.map((item, index) => (
            <div
              key={index}
              className="flex gap-2 items-start border rounded-md p-3"
            >
              <div className="flex-1">
                {renderItem(item, (updated) => handleUpdate(index, updated))}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(index)}
                type="button"
                title="Supprimer cet élément"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={handleAdd}
            className="w-full"
            type="button"
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un élément
          </Button>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} type="button">
            Annuler
          </Button>
          <Button onClick={handleSave} type="button">
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ========================================
// Specialized wrappers
// ========================================

interface TranslatableTextArrayDialogProps {
  value: Record<Language, string>[];
  onChange: (value: Record<Language, string>[]) => void;
  label: string;
}

export function TranslatableTextArrayDialog({
  value,
  onChange,
  label,
}: TranslatableTextArrayDialogProps) {
  return (
    <ArrayDialog
      value={value}
      onChange={onChange}
      label={label}
      createEmptyItem={() => ({ fr: "", en: "" })}
      getItemLabel={(item) => item.fr || item.en || "Vide"}
      renderItem={(item, onItemChange) => (
        <div className="space-y-2">
          {LANGUAGES.map((lang) => (
            <div key={lang} className="space-y-1">
              <Label className="text-xs text-slate-600">
                {lang.toUpperCase()}
              </Label>
              <Input
                value={item[lang] || ""}
                onChange={(e) =>
                  onItemChange({
                    ...item,
                    [lang]: e.target.value,
                  })
                }
                placeholder={`Texte en ${lang.toUpperCase()}`}
              />
            </div>
          ))}
        </div>
      )}
    />
  );
}

interface EntityReferenceArrayDialogProps {
  value: string[];
  onChange: (value: string[]) => void;
  label: string;
  targetType: string;
}

export function EntityReferenceArrayDialog({
  value,
  onChange,
  label,
  targetType,
}: EntityReferenceArrayDialogProps) {
  return (
    <ArrayDialog
      value={value}
      onChange={onChange}
      label={label}
      createEmptyItem={() => ""}
      getItemLabel={(item) => item || "Non défini"}
      renderItem={(item, onItemChange) => (
        <ComboboxEntityReference
          value={item}
          onChange={onItemChange}
          targetType={targetType}
        />
      )}
    />
  );
}

export { ArrayDialog };
