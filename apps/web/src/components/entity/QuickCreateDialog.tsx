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
import { Loader2 } from "lucide-react";
import { generateEntityId } from "@/lib/slug";
import { createEntity } from "@/lib/entityLoader";
import type { EntityTypeId } from "meta";

interface QuickCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: EntityTypeId;
  entityTypeLabel: string;
  onSuccess: (entityId: string) => void;
}

export function QuickCreateDialog({
  open,
  onOpenChange,
  entityType,
  entityTypeLabel,
  onSuccess,
}: QuickCreateDialogProps) {
  const [name, setName] = React.useState("");
  const [isCreating, setIsCreating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleCreate = async () => {
    if (!name.trim()) {
      setError("Le nom est obligatoire");
      return;
    }

    setIsCreating(true);
    setError(null);

    const entityId = generateEntityId(entityType, name);

    // Create entity with just the name attribute
    const entity = {
      id: entityId,
      type: entityType,
    };

    const nameAttribute = {
      key: "name",
      value: {
        fr: name,
        en: "", // Empty English name by default
      },
      validity: "current" as const,
    };

    const result = await createEntity(entity, [nameAttribute]);

    setIsCreating(false);

    if (!result.success) {
      setError(result.error || "Erreur lors de la création");
      return;
    }

    // Reset and close
    setName("");
    setError(null);
    onOpenChange(false);
    onSuccess(entityId);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isCreating) {
      handleCreate();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Créer un nouveau {entityTypeLabel}</DialogTitle>
          <DialogDescription>
            Entrez le nom en français. Vous pourrez ajouter plus de détails
            après la création.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom (français)</Label>
            <Input
              id="name"
              placeholder={`Ex: Monkey D. Luffy`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              disabled={isCreating}
            />
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {error}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isCreating}
          >
            Annuler
          </Button>
          <Button onClick={handleCreate} disabled={isCreating || !name.trim()}>
            {isCreating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isCreating ? "Création..." : "Créer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
