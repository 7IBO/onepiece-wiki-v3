import * as React from "react";
import { useEntityName } from "@/hooks/useEntityData";
import { Loader2 } from "lucide-react";
import type { AttributeRecord } from "meta";

interface EntityReferenceArrayDisplayProps {
  records: AttributeRecord[];
  targetType: string;
}

function EntityNameItem({ entityId, entityType }: { entityId: string; entityType: string }) {
  const { name, loading } = useEntityName(entityId, entityType);

  if (loading) {
    return <Loader2 className="h-3 w-3 animate-spin inline" />;
  }

  return <span>{name}</span>;
}

export function EntityReferenceArrayDisplay({
  records,
  targetType,
}: EntityReferenceArrayDisplayProps) {
  // Get all current values (not superseded/retconned)
  const currentRecords = records.filter(
    (r) => r.value && (!r.validity || r.validity === "current")
  );

  if (currentRecords.length === 0) {
    return <span className="text-muted-foreground italic">Non défini</span>;
  }

  // Each record has one entity ID as value
  const entityIds = currentRecords
    .map((r) => r.value as string)
    .filter(Boolean);

  if (entityIds.length === 0) {
    return <span className="text-muted-foreground italic">Non défini</span>;
  }

  return (
    <>
      {entityIds.map((entityId, index) => (
        <React.Fragment key={entityId}>
          {index > 0 && ", "}
          <EntityNameItem entityId={entityId} entityType={targetType} />
        </React.Fragment>
      ))}
    </>
  );
}
