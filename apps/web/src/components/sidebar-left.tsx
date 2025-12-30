import * as React from "react";
import { ENTITY_TYPES, type EntityTypeId } from "meta";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

interface SidebarLeftProps extends React.ComponentProps<typeof Sidebar> {
  selectedType: EntityTypeId;
  onSelectType: (type: EntityTypeId) => void;
}

export function SidebarLeft({
  selectedType,
  onSelectType,
  ...props
}: SidebarLeftProps) {
  const sortedEntityTypes = React.useMemo(
    () =>
      [...ENTITY_TYPES].sort((a, b) => a.label.fr.localeCompare(b.label.fr)),
    []
  );

  return (
    <Sidebar collapsible="none" {...props}>
      <SidebarHeader>
        <div className="flex flex-col gap-0.5 px-2 py-2">
          <span className="text-sm font-semibold">One Piece Wiki</span>
          <span className="text-xs text-muted-foreground">
            Gestionnaire d'entités
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Types d'entités</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sortedEntityTypes.map((type) => (
                <SidebarMenuItem key={type.id}>
                  <SidebarMenuButton
                    isActive={selectedType === type.id}
                    onClick={() => onSelectType(type.id)}
                  >
                    <span>{type.label.fr}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
