import { type AttributeDefinition, type AttributeRecord } from 'meta'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle2, AlertCircle, Circle } from 'lucide-react'

interface AttributeListProps {
  attributes: readonly AttributeDefinition[]
  formValues: Record<string, AttributeRecord[]>
  selectedKey: string | null
  onSelectAttribute: (key: string) => void
}

type AttributeStatus = 'filled' | 'required-empty' | 'optional-empty'

function getAttributeStatus(
  attribute: AttributeDefinition,
  records: AttributeRecord[]
): AttributeStatus {
  const hasValue = records.length > 0 && records.some((r) => r.value !== null && r.value !== undefined && r.value !== '')
  if (hasValue) return 'filled'
  if (attribute.required) return 'required-empty'
  return 'optional-empty'
}

function getStatusIcon(status: AttributeStatus) {
  switch (status) {
    case 'filled':
      return <CheckCircle2 className="h-4 w-4 text-green-600" />
    case 'required-empty':
      return <AlertCircle className="h-4 w-4 text-red-600" />
    case 'optional-empty':
      return <Circle className="h-4 w-4 text-slate-300" />
  }
}

function getTypeBadgeColor(type: string): 'default' | 'secondary' | 'outline' {
  switch (type) {
    case 'translatable-text':
    case 'translatable-text-array':
      return 'default'
    case 'entity-reference':
    case 'entity-reference-array':
      return 'secondary'
    default:
      return 'outline'
  }
}

export function AttributeList({ attributes, formValues, selectedKey, onSelectAttribute }: AttributeListProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">Attributs ({attributes.length})</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 max-h-[calc(100vh-12rem)] overflow-y-auto">
        {attributes.map((attribute) => {
          const records = formValues[attribute.key] || []
          const status = getAttributeStatus(attribute, records)
          const isSelected = selectedKey === attribute.key
          const valueCount = records.length

          return (
            <button
              key={attribute.key}
              onClick={() => onSelectAttribute(attribute.key)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center gap-2">
                {getStatusIcon(status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">
                      {attribute.label.fr}
                      {attribute.required && <span className="text-red-500 ml-1">*</span>}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge
                      variant={getTypeBadgeColor(attribute.type)}
                      className={`text-xs ${isSelected ? 'bg-slate-700 text-white' : ''}`}
                    >
                      {attribute.type}
                    </Badge>
                    {valueCount > 0 && (
                      <span className={`text-xs ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {valueCount} valeur{valueCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          )
        })}
      </CardContent>
    </Card>
  )
}
