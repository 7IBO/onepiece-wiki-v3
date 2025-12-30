import { useState, useEffect } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { useEntitiesByType } from '@/hooks/useEntityData'
import { getEntityDisplayName } from '@/lib/entityLoader'

interface ComboboxEntityReferenceProps {
  value: string
  onChange: (value: string) => void
  targetType: string
  placeholder?: string
}

export function ComboboxEntityReference({
  value,
  onChange,
  targetType,
  placeholder = 'Sélectionner...',
}: ComboboxEntityReferenceProps) {
  const [open, setOpen] = useState(false)
  const [displayNames, setDisplayNames] = useState<Record<string, string>>({})
  const { entities, loading } = useEntitiesByType(targetType)

  // Load display names for all entities
  useEffect(() => {
    async function loadNames() {
      const names: Record<string, string> = {}
      for (const entity of entities) {
        names[entity.id] = await getEntityDisplayName(entity.id, entity.type)
      }
      setDisplayNames(names)
    }

    if (entities.length > 0) {
      loadNames()
    }
  }, [entities])

  const displayValue = value && displayNames[value] ? displayNames[value] : value

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <span className="truncate">{value ? displayValue : placeholder}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder={`Rechercher ${targetType}...`} />
          <CommandList>
            <CommandEmpty>
              {loading ? 'Chargement...' : 'Aucun résultat.'}
            </CommandEmpty>
            <CommandGroup className="max-h-64 overflow-y-auto">
              {entities.map((entity) => (
                <CommandItem
                  key={entity.id}
                  value={entity.id}
                  onSelect={() => {
                    onChange(entity.id)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === entity.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <div className="flex flex-col">
                    <span>{displayNames[entity.id] || entity.id}</span>
                    <span className="text-xs text-slate-500">({entity.id})</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
