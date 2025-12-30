import { type AttributeDefinition, type Language, type AttributeRecord } from 'meta'
import { Input } from '@/components/ui/input'
import { HistoricalAttributeInput } from './HistoricalAttributeInput'
import { TranslatableTextDialog } from './TranslatableTextDialog'
import { ComboboxEntityReference } from './ComboboxEntityReference'
import {
  TranslatableTextArrayDialog,
  EntityReferenceArrayDialog,
} from './ArrayDialog'

interface AttributeInputProps {
  attribute: AttributeDefinition
  records: AttributeRecord[]
  onChange: (records: AttributeRecord[]) => void
}

export function AttributeInput({ attribute, records, onChange }: AttributeInputProps) {
  const label = attribute.label.fr || attribute.key

  // Wrapper function to render input based on attribute type
  const renderHistoricalInput = (
    renderInput: (value: unknown, onChange: (value: unknown) => void) => React.ReactNode
  ) => {
    return (
      <HistoricalAttributeInput
        label={label}
        attributeKey={attribute.key}
        records={records}
        onRecordsChange={onChange}
        renderInput={renderInput}
        required={attribute.required}
      />
    )
  }

  switch (attribute.type) {
    case 'translatable-text':
      return renderHistoricalInput((value, onValueChange) => (
        <TranslatableTextDialog
          label={label}
          value={(value as Record<Language, string>) || { fr: '', en: '' }}
          onChange={onValueChange}
        />
      ))

    case 'number':
      return renderHistoricalInput((value, onValueChange) => (
        <Input
          type="number"
          value={(value as number) || ''}
          onChange={(e) => onValueChange(e.target.value ? Number(e.target.value) : null)}
        />
      ))

    case 'boolean':
      return renderHistoricalInput((value, onValueChange) => (
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={(value as boolean) || false}
            onChange={(e) => onValueChange(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300"
          />
          <span className="text-sm">{(value as boolean) ? 'Oui' : 'Non'}</span>
        </div>
      ))

    case 'date':
      return renderHistoricalInput((value, onValueChange) => (
        <Input
          type="date"
          value={(value as string) || ''}
          onChange={(e) => onValueChange(e.target.value)}
        />
      ))

    case 'entity-reference':
      return renderHistoricalInput((value, onValueChange) => (
        <ComboboxEntityReference
          value={(value as string) || ''}
          onChange={onValueChange}
          targetType={attribute.targetType || 'unknown'}
        />
      ))

    case 'url':
      return renderHistoricalInput((value, onValueChange) => (
        <Input
          type="url"
          value={(value as string) || ''}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder="https://..."
        />
      ))

    case 'translatable-text-array':
      return renderHistoricalInput((value, onValueChange) => (
        <TranslatableTextArrayDialog
          label={label}
          value={(value as Record<Language, string>[]) || []}
          onChange={onValueChange}
        />
      ))

    case 'entity-reference-array':
      return renderHistoricalInput((value, onValueChange) => (
        <EntityReferenceArrayDialog
          label={label}
          value={(value as string[]) || []}
          onChange={onValueChange}
          targetType={attribute.targetType || 'unknown'}
        />
      ))

    default:
      // Default to text input
      return renderHistoricalInput((value, onValueChange) => (
        <Input
          value={(value as string) || ''}
          onChange={(e) => onValueChange(e.target.value)}
        />
      ))
  }
}
