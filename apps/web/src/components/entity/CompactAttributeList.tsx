import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit2 } from "lucide-react";
import type { AttributeDefinition, AttributeRecord } from "meta";

interface CompactAttributeListProps {
  attributes: AttributeDefinition[];
  values: Record<string, AttributeRecord[]>;
  onEditAttribute: (attribute: AttributeDefinition) => void;
}

export function CompactAttributeList({
  attributes,
  values,
  onEditAttribute,
}: CompactAttributeListProps) {
  const formatValue = (
    attribute: AttributeDefinition,
    records: AttributeRecord[]
  ): string => {
    if (!records || records.length === 0) {
      return "Non défini";
    }

    // Get the most recent value
    const latest = records[records.length - 1];
    if (!latest || !latest.value) {
      return "Non défini";
    }

    const value = latest.value;

    switch (attribute.type) {
      case "translatable-text":
        if (typeof value === "object" && "fr" in value) {
          return (value as Record<string, string>).fr || (value as Record<string, string>).en || "Non défini";
        }
        return String(value);

      case "translatable-text-array":
        if (Array.isArray(value)) {
          return `${value.length} élément(s)`;
        }
        return "Non défini";

      case "number":
        return String(value);

      case "boolean":
        return value ? "Oui" : "Non";

      case "date":
        return String(value);

      case "url":
        return String(value).substring(0, 40) + (String(value).length > 40 ? "..." : "");

      case "entity-reference":
        return String(value);

      case "entity-reference-array":
        if (Array.isArray(value)) {
          return `${value.length} référence(s)`;
        }
        return "Non défini";

      default:
        if (typeof value === "object") {
          return JSON.stringify(value).substring(0, 50) + "...";
        }
        return String(value);
    }
  };

  const getValueClass = (records: AttributeRecord[]): string => {
    if (!records || records.length === 0) {
      return "text-slate-400 italic";
    }
    return "text-slate-900 dark:text-slate-100";
  };

  return (
    <div className="space-y-1">
      {attributes.map((attr) => {
        const records = values[attr.key] || [];
        const hasValue = records.length > 0;

        return (
          <div
            key={attr.key}
            className="flex items-center justify-between py-2 px-3 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-md transition-colors group"
          >
            <div className="flex-1 min-w-0 mr-3">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {attr.label.fr}
                  {attr.required && <span className="text-red-500 ml-1">*</span>}
                </span>
                <Badge variant="outline" className="text-xs">
                  {attr.type}
                </Badge>
              </div>
              <p className={`text-sm truncate ${getValueClass(records)}`}>
                {formatValue(attr, records)}
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEditAttribute(attr)}
              className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            >
              <Edit2 className="h-3 w-3" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
