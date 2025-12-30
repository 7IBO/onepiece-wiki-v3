import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X } from "lucide-react";
import type { AttributeDefinition } from "meta";

interface ArrayItem {
  fr?: string;
  en?: string;
}

interface ArrayAttributeEditorProps {
  attribute: AttributeDefinition;
  value: any[];
  onChange: (value: any[]) => void;
}

export function ArrayAttributeEditor({
  attribute,
  value,
  onChange,
}: ArrayAttributeEditorProps) {
  const [currentLang, setCurrentLang] = React.useState<"fr" | "en">("fr");

  const handleAdd = () => {
    if (attribute.type === "translatable-text-array") {
      onChange([...value, { fr: "", en: "" }]);
    } else {
      onChange([...value, ""]);
    }
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleChange = (index: number, newValue: string | ArrayItem) => {
    const updated = [...value];
    updated[index] = newValue;
    onChange(updated);
  };

  const handleTranslatableChange = (index: number, langValue: string) => {
    const updated = [...value];
    const currentValue = updated[index] || { fr: "", en: "" };
    updated[index] = {
      ...currentValue,
      [currentLang]: langValue,
    };
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Éléments ({value.length})</Label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleAdd}
          className="h-7"
        >
          <Plus className="h-3 w-3 mr-1" />
          Ajouter
        </Button>
      </div>

      {value.length === 0 && (
        <div className="text-center py-4 text-muted-foreground text-sm">
          Aucun élément
        </div>
      )}

      <div className="space-y-2">
        {value.map((item, idx) => (
          <div key={idx} className="flex gap-2 items-start p-2 bg-muted/30 rounded border">
            <Badge variant="outline" className="shrink-0 mt-1.5">
              {idx + 1}
            </Badge>

            {attribute.type === "translatable-text-array" ? (
              <div className="flex-1 flex gap-2">
                <Select
                  value={currentLang}
                  onValueChange={(v) => setCurrentLang(v as "fr" | "en")}
                >
                  <SelectTrigger className="w-20 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fr">FR</SelectItem>
                    <SelectItem value="en">EN</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  value={
                    typeof item === "object" ? item[currentLang] || "" : ""
                  }
                  onChange={(e) =>
                    handleTranslatableChange(idx, e.target.value)
                  }
                  placeholder={currentLang === "fr" ? "Français" : "English"}
                  className="h-8 flex-1"
                />
              </div>
            ) : attribute.type === "entity-reference-array" ? (
              <Input
                value={item || ""}
                onChange={(e) => handleChange(idx, e.target.value)}
                placeholder={`${attribute.targetType}_...`}
                className="h-8 flex-1"
              />
            ) : (
              <Input
                value={item || ""}
                onChange={(e) => handleChange(idx, e.target.value)}
                placeholder="Valeur..."
                className="h-8 flex-1"
              />
            )}

            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => handleRemove(idx)}
              className="h-8 w-8 shrink-0"
            >
              <X className="h-3 w-3 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
