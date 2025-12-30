import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, Plus } from "lucide-react";
import type { AppearanceRecord, AppearanceType } from "meta";

interface AppearancesTableProps {
  appearances: AppearanceRecord[];
  onChange: (appearances: AppearanceRecord[]) => void;
  disabled?: boolean;
}

const APPEARANCE_TYPES: { value: AppearanceType; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "flashback", label: "Flashback" },
  { value: "ombre", label: "Ombre" },
  { value: "mention", label: "Mention" },
  { value: "cover-story", label: "Cover Story" },
  { value: "silhouette", label: "Silhouette" },
];

export function AppearancesTable({
  appearances,
  onChange,
  disabled = false,
}: AppearancesTableProps) {
  const handleAdd = () => {
    const newAppearance: AppearanceRecord = {
      type: "normal",
    };
    onChange([...appearances, newAppearance]);
  };

  const handleDelete = (index: number) => {
    const updated = appearances.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleChapterChange = (index: number, value: string) => {
    const updated = [...appearances];
    const num = parseInt(value);
    updated[index] = {
      ...updated[index],
      chapter: isNaN(num) || value === "" ? undefined : num,
    };
    onChange(updated);
  };

  const handleEpisodeChange = (index: number, value: string) => {
    const updated = [...appearances];
    const num = parseInt(value);
    updated[index] = {
      ...updated[index],
      episode: isNaN(num) || value === "" ? undefined : num,
    };
    onChange(updated);
  };

  const handleTypeChange = (index: number, type: AppearanceType) => {
    const updated = [...appearances];
    updated[index] = {
      ...updated[index],
      type,
    };
    onChange(updated);
  };

  // Sort appearances chronologically
  const sortedAppearances = React.useMemo(() => {
    return appearances.map((app, idx) => ({ app, idx })).sort((a, b) => {
      // Sort by chapter first, then episode
      const chapterA = a.app.chapter ?? Infinity;
      const chapterB = b.app.chapter ?? Infinity;
      if (chapterA !== chapterB) {
        return chapterA - chapterB;
      }
      const episodeA = a.app.episode ?? Infinity;
      const episodeB = b.app.episode ?? Infinity;
      return episodeA - episodeB;
    });
  }, [appearances]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Apparitions</h4>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleAdd}
          disabled={disabled}
        >
          <Plus className="h-3 w-3 mr-1" />
          Ajouter
        </Button>
      </div>

      {appearances.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">
          Aucune apparition enregistrée
        </p>
      ) : (
        <div className="border rounded-md">
          <div className="grid grid-cols-[100px_100px_1fr_40px] gap-2 p-2 border-b bg-slate-50 text-xs font-medium text-slate-600">
            <div>Chapitre</div>
            <div>Épisode</div>
            <div>Type</div>
            <div></div>
          </div>

          {sortedAppearances.map(({ app, idx }) => {
            const hasError = !app.chapter && !app.episode;

            return (
              <div
                key={idx}
                className={`grid grid-cols-[100px_100px_1fr_40px] gap-2 p-2 border-b last:border-b-0 ${
                  hasError ? "bg-red-50" : ""
                }`}
              >
                <Input
                  type="number"
                  min="1"
                  placeholder="-"
                  value={app.chapter ?? ""}
                  onChange={(e) => handleChapterChange(idx, e.target.value)}
                  disabled={disabled}
                  className="h-8 text-sm"
                />

                <Input
                  type="number"
                  min="1"
                  placeholder="-"
                  value={app.episode ?? ""}
                  onChange={(e) => handleEpisodeChange(idx, e.target.value)}
                  disabled={disabled}
                  className="h-8 text-sm"
                />

                <Select
                  value={app.type}
                  onValueChange={(value) =>
                    handleTypeChange(idx, value as AppearanceType)
                  }
                  disabled={disabled}
                >
                  <SelectTrigger className="h-8 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {APPEARANCE_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => handleDelete(idx)}
                  disabled={disabled}
                  className="h-8 w-8"
                >
                  <Trash2 className="h-3 w-3 text-red-600" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {appearances.some((app) => !app.chapter && !app.episode) && (
        <p className="text-xs text-red-600">
          Au moins un chapitre ou un épisode doit être spécifié pour chaque
          apparition
        </p>
      )}
    </div>
  );
}
