import { ENTITY_TYPES, type EntityTypeId } from "meta";

interface EntityTypeSidebarProps {
  selectedType: EntityTypeId;
  onSelectType: (type: EntityTypeId) => void;
}

export function EntityTypeSidebar({
  selectedType,
  onSelectType,
}: EntityTypeSidebarProps) {
  return (
    <div className="space-y-1">
      {/* sort by label */}
      {[...ENTITY_TYPES]
        .sort((a, b) => a.label.fr.localeCompare(b.label.fr))
        .map((type) => {
          const isSelected = selectedType === type.id;

          return (
            <button
              key={type.id}
              onClick={() => onSelectType(type.id)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors flex items-center justify-between ${
                isSelected ? "bg-slate-900 text-white" : "hover:bg-slate-100"
              }`}
            >
              <span>{type.label.fr}</span>
            </button>
          );
        })}
    </div>
  );
}
