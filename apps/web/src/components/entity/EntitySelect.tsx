import * as React from "react";
import { useEntityName } from "@/hooks/useEntityData";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import type { Entity } from "meta";

interface EntitySelectProps {
  targetType: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export function EntitySelect({
  targetType,
  value,
  onChange,
  className,
}: EntitySelectProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [entities, setEntities] = React.useState<Entity[]>([]);
  const [entityNames, setEntityNames] = React.useState<Record<string, string>>({});
  const [loading, setLoading] = React.useState(false);
  const searchTimeoutRef = React.useRef<ReturnType<typeof setTimeout>>();

  // Search entities via API
  React.useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const url = new URL(`${API_URL}/api/entities/${targetType}`);
        if (searchQuery.trim()) {
          url.searchParams.set("search", searchQuery);
        }
        url.searchParams.set("limit", "50"); // Limit results for performance

        const response = await fetch(url.toString());
        const data = await response.json();

        if (data.data) {
          setEntities(data.data);

          // Load entity names
          const names: Record<string, string> = {};
          for (const entity of data.data) {
            try {
              const { getEntityDisplayName } = await import("@/lib/entityLoader");
              const name = await getEntityDisplayName(entity.id, entity.type);
              names[entity.id] = name;
            } catch (err) {
              names[entity.id] = entity.id;
            }
          }
          setEntityNames(names);
        }
      } catch (error) {
        console.error("Error searching entities:", error);
      } finally {
        setLoading(false);
      }
    }, 300); // Debounce 300ms

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [targetType, searchQuery]);

  return (
    <div className={className}>
      <Input
        type="text"
        placeholder="Rechercher..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="mb-2 h-7"
      />
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-7">
          <SelectValue placeholder="Sélectionner...">
            {value ? entityNames[value] || value : "Sélectionner..."}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <div className="max-h-[300px] overflow-y-auto">
            {loading && (
              <div className="p-4 text-center text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin mx-auto mb-1" />
                Recherche...
              </div>
            )}
            {!loading && entities.length === 0 && (
              <div className="p-2 text-sm text-muted-foreground text-center">
                {searchQuery ? "Aucune entité trouvée" : "Tapez pour rechercher"}
              </div>
            )}
            {!loading && entities.map((entity) => (
              <SelectItem key={entity.id} value={entity.id}>
                <div className="flex flex-col">
                  <span className="font-medium">{entityNames[entity.id] || entity.id}</span>
                  <span className="text-xs text-muted-foreground font-mono">{entity.id}</span>
                </div>
              </SelectItem>
            ))}
          </div>
        </SelectContent>
      </Select>
    </div>
  );
}

interface EntityDisplayProps {
  entityId: string;
  entityType: string;
}

export function EntityDisplay({ entityId, entityType }: EntityDisplayProps) {
  const { name, loading } = useEntityName(entityId, entityType);

  if (loading) {
    return <Loader2 className="h-3 w-3 animate-spin inline" />;
  }

  return (
    <div className="flex flex-col">
      <span className="font-medium">{name}</span>
      <span className="text-xs text-muted-foreground font-mono">{entityId}</span>
    </div>
  );
}
