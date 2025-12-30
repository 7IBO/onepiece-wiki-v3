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
import { Trash2, Check, X, Edit, Plus } from "lucide-react";
import type { AppearanceType } from "meta";

interface AppearanceRecord {
  id: string; // Temporary ID for React keys
  medium: "chapter" | "episode";
  number: number;
  type: AppearanceType;
}

interface AppearancesTableEditorProps {
  chapterAppearances: Array<{ number: number; type: AppearanceType }>;
  episodeAppearances: Array<{ number: number; type: AppearanceType }>;
  onChange: (
    chapters: Array<{ number: number; type: AppearanceType }>,
    episodes: Array<{ number: number; type: AppearanceType }>
  ) => void;
}

const APPEARANCE_TYPES: { value: AppearanceType; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "flashback", label: "Flashback" },
  { value: "ombre", label: "Ombre" },
  { value: "mention", label: "Mention" },
  { value: "cover-story", label: "Cover Story" },
  { value: "silhouette", label: "Silhouette" },
];

export function AppearancesTableEditor({
  chapterAppearances,
  episodeAppearances,
  onChange,
}: AppearancesTableEditorProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editingRecord, setEditingRecord] = React.useState<AppearanceRecord | null>(null);

  // Combine and convert to unified format
  const allAppearances = React.useMemo(() => {
    const combined: AppearanceRecord[] = [
      ...chapterAppearances.map((a, idx) => ({
        id: `ch-${idx}`,
        medium: "chapter" as const,
        number: a.number,
        type: a.type,
      })),
      ...episodeAppearances.map((a, idx) => ({
        id: `ep-${idx}`,
        medium: "episode" as const,
        number: a.number,
        type: a.type,
      })),
    ];

    // Sort by medium (chapters first) then by number
    return combined.sort((a, b) => {
      if (a.medium !== b.medium) {
        return a.medium === "chapter" ? -1 : 1;
      }
      return a.number - b.number;
    });
  }, [chapterAppearances, episodeAppearances]);

  const handleStartEdit = (record: AppearanceRecord) => {
    setEditingId(record.id);
    setEditingRecord({ ...record });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingRecord(null);
  };

  const handleSaveEdit = () => {
    if (!editingRecord) return;

    // Split back into chapters and episodes
    const updatedAppearances = allAppearances.map((a) =>
      a.id === editingId ? editingRecord : a
    );

    const newChapters = updatedAppearances
      .filter((a) => a.medium === "chapter")
      .map((a) => ({ number: a.number, type: a.type }));

    const newEpisodes = updatedAppearances
      .filter((a) => a.medium === "episode")
      .map((a) => ({ number: a.number, type: a.type }));

    onChange(newChapters, newEpisodes);
    setEditingId(null);
    setEditingRecord(null);
  };

  const handleDelete = (id: string) => {
    const updatedAppearances = allAppearances.filter((a) => a.id !== id);

    const newChapters = updatedAppearances
      .filter((a) => a.medium === "chapter")
      .map((a) => ({ number: a.number, type: a.type }));

    const newEpisodes = updatedAppearances
      .filter((a) => a.medium === "episode")
      .map((a) => ({ number: a.number, type: a.type }));

    onChange(newChapters, newEpisodes);
  };

  const handleAdd = (medium: "chapter" | "episode") => {
    const newAppearance = {
      number: 1,
      type: "normal" as AppearanceType,
    };

    if (medium === "chapter") {
      onChange([...chapterAppearances, newAppearance], episodeAppearances);
    } else {
      onChange(chapterAppearances, [...episodeAppearances, newAppearance]);
    }
  };

  const renderEditCell = (field: "medium" | "number" | "type") => {
    if (!editingRecord) return null;

    switch (field) {
      case "medium":
        return (
          <Select
            value={editingRecord.medium}
            onValueChange={(value) =>
              setEditingRecord({
                ...editingRecord,
                medium: value as "chapter" | "episode",
              })
            }
          >
            <SelectTrigger className="h-7 w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="chapter">Chapitre</SelectItem>
              <SelectItem value="episode">Épisode</SelectItem>
            </SelectContent>
          </Select>
        );

      case "number":
        return (
          <Input
            type="number"
            min="1"
            value={editingRecord.number || ""}
            onChange={(e) => {
              const num = parseInt(e.target.value);
              setEditingRecord({
                ...editingRecord,
                number: isNaN(num) ? 1 : num,
              });
            }}
            className="h-7 w-24"
          />
        );

      case "type":
        return (
          <Select
            value={editingRecord.type}
            onValueChange={(value) =>
              setEditingRecord({
                ...editingRecord,
                type: value as AppearanceType,
              })
            }
          >
            <SelectTrigger className="h-7">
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
        );

      default:
        return null;
    }
  };

  const getTypeLabel = (type: AppearanceType): string => {
    return APPEARANCE_TYPES.find((t) => t.value === type)?.label || type;
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => handleAdd("chapter")}>
          <Plus className="h-3 w-3 mr-1" />
          Ajouter chapitre
        </Button>
        <Button size="sm" variant="outline" onClick={() => handleAdd("episode")}>
          <Plus className="h-3 w-3 mr-1" />
          Ajouter épisode
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-32">Type</TableHead>
            <TableHead className="w-24">Numéro</TableHead>
            <TableHead>Apparition</TableHead>
            <TableHead className="w-20"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allAppearances.map((record) => {
            const isEditing = editingId === record.id;

            return (
              <TableRow key={record.id} className={isEditing ? "bg-muted/50" : ""}>
                {/* Medium Type */}
                <TableCell>
                  {isEditing ? (
                    renderEditCell("medium")
                  ) : (
                    <Badge variant="secondary" className="text-xs">
                      {record.medium === "chapter" ? "Chapitre" : "Épisode"}
                    </Badge>
                  )}
                </TableCell>

                {/* Number */}
                <TableCell>
                  {isEditing ? (
                    renderEditCell("number")
                  ) : (
                    <span className="font-mono font-medium">{record.number}</span>
                  )}
                </TableCell>

                {/* Appearance Type */}
                <TableCell>
                  {isEditing ? (
                    renderEditCell("type")
                  ) : (
                    <Badge
                      variant={record.type === "normal" ? "default" : "outline"}
                      className="text-xs"
                    >
                      {getTypeLabel(record.type)}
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
                        onClick={() => handleStartEdit(record)}
                        className="h-7 w-7"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(record.id)}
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

          {allAppearances.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                Aucune apparition
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="text-xs text-muted-foreground">
        Total: {chapterAppearances.length} chapitres, {episodeAppearances.length} épisodes
      </div>
    </div>
  );
}
