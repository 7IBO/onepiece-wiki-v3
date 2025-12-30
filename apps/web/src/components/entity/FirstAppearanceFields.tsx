import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FirstAppearanceFieldsProps {
  firstAppearanceChapter?: number;
  firstAppearanceEpisode?: number;
  onChange: (data: { chapter?: number; episode?: number }) => void;
  disabled?: boolean;
}

export function FirstAppearanceFields({
  firstAppearanceChapter,
  firstAppearanceEpisode,
  onChange,
  disabled = false,
}: FirstAppearanceFieldsProps) {
  const handleChapterChange = (value: string) => {
    const num = parseInt(value);
    onChange({
      chapter: isNaN(num) || value === "" ? undefined : num,
      episode: firstAppearanceEpisode,
    });
  };

  const handleEpisodeChange = (value: string) => {
    const num = parseInt(value);
    onChange({
      chapter: firstAppearanceChapter,
      episode: isNaN(num) || value === "" ? undefined : num,
    });
  };

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium">Première apparition</h4>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="first-chapter" className="text-xs">
            Chapitre
          </Label>
          <Input
            id="first-chapter"
            type="number"
            min="1"
            placeholder="Numéro de chapitre"
            value={firstAppearanceChapter ?? ""}
            onChange={(e) => handleChapterChange(e.target.value)}
            disabled={disabled}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="first-episode" className="text-xs">
            Épisode
          </Label>
          <Input
            id="first-episode"
            type="number"
            min="1"
            placeholder="Numéro d'épisode"
            value={firstAppearanceEpisode ?? ""}
            onChange={(e) => handleEpisodeChange(e.target.value)}
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}
