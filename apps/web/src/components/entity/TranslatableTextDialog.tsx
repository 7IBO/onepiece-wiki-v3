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
import { LANGUAGES, type Language } from "meta";

interface TranslatableTextDialogProps {
  value: Record<Language, string>;
  onChange: (value: Record<Language, string>) => void;
  label: string;
}

export function TranslatableTextDialog({
  value,
  onChange,
  label,
}: TranslatableTextDialogProps) {
  const [open, setOpen] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      // When opening, sync temp value with current value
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

  const displayValue = value.fr || value.en || "Non défini";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start text-left font-normal"
        >
          <span className="truncate">{displayValue}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-131.25">
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>
            Entrez les traductions pour ce champ.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {LANGUAGES.map((lang) => (
            <div key={lang} className="grid gap-2">
              <Label htmlFor={`lang-${lang}`} className="font-medium">
                {lang.toUpperCase()}
                {lang === "fr" && <span className="text-red-500 ml-1">*</span>}
              </Label>
              <Input
                id={`lang-${lang}`}
                value={tempValue[lang] || ""}
                onChange={(e) =>
                  setTempValue({
                    ...tempValue,
                    [lang]: e.target.value,
                  })
                }
                placeholder={`Texte en ${lang.toUpperCase()}`}
              />
            </div>
          ))}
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
