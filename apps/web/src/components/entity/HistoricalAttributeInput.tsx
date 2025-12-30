import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Plus, Trash2 } from 'lucide-react'
import type { AttributeRecord } from 'meta'

interface HistoricalAttributeInputProps {
  label: string
  attributeKey: string
  records: AttributeRecord[]
  onRecordsChange: (records: AttributeRecord[]) => void
  renderInput: (
    value: unknown,
    onChange: (value: unknown) => void,
    record?: AttributeRecord
  ) => React.ReactNode
  required?: boolean
}

export function HistoricalAttributeInput({
  label,
  attributeKey,
  records,
  onRecordsChange,
  renderInput,
  required,
}: HistoricalAttributeInputProps) {
  const [tempChapter, setTempChapter] = useState<string>('')
  const [tempEpisode, setTempEpisode] = useState<string>('')

  // Sort records chronologically (most recent first)
  const sortedRecords = [...records].sort((a, b) => {
    const aVal = a.chapter || a.episode || 0
    const bVal = b.chapter || b.episode || 0
    return bVal - aVal
  })

  const mostRecentRecord = sortedRecords[0]

  // Add new record
  const handleAdd = () => {
    const newRecord: AttributeRecord = {
      key: attributeKey,
      value: '' as never, // Will be set by the input
      chapter: tempChapter ? Number(tempChapter) : undefined,
      episode: tempEpisode ? Number(tempEpisode) : undefined,
      validity: "current",
    }
    onRecordsChange([...records, newRecord])
    setTempChapter('')
    setTempEpisode('')
  }

  // Update existing record
  const handleUpdate = (index: number, updates: Partial<AttributeRecord>) => {
    const updated = [...records]
    const recordIndex = records.indexOf(sortedRecords[index])
    updated[recordIndex] = { ...updated[recordIndex], ...updates } as AttributeRecord
    onRecordsChange(updated)
  }

  // Delete record
  const handleDelete = (index: number) => {
    const recordIndex = records.indexOf(sortedRecords[index])
    onRecordsChange(records.filter((_, i) => i !== recordIndex))
  }

  // Format badge text
  const formatBadge = (record: AttributeRecord) => {
    const parts: string[] = []
    if (record.chapter) parts.push(`Ch. ${record.chapter}`)
    if (record.episode) parts.push(`Ep. ${record.episode}`)
    return parts.join(' · ')
  }

  return (
    <div className="space-y-3">
      <Label>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>

      {/* Current value display */}
      {mostRecentRecord ? (
        <div className="space-y-2">
          <div className="text-sm text-slate-600">
            Valeur actuelle{' '}
            {formatBadge(mostRecentRecord) && (
              <Badge variant="secondary" className="ml-2 text-xs">
                {formatBadge(mostRecentRecord)}
              </Badge>
            )}
          </div>
          <div className="border rounded-md p-3 bg-slate-50">
            {renderInput(
              mostRecentRecord.value,
              (value) => handleUpdate(0, { value: value as never }),
              mostRecentRecord
            )}
          </div>
        </div>
      ) : (
        <div className="text-sm text-slate-500 italic">Aucune valeur définie</div>
      )}

      {/* Historical values (accordion) */}
      {sortedRecords.length > 1 && (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="history">
            <AccordionTrigger className="text-sm">
              Historique ({sortedRecords.length} valeur{sortedRecords.length > 1 ? 's' : ''})
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-2">
                {sortedRecords.map((record, index) => (
                  <div
                    key={index}
                    className="flex gap-2 items-start border rounded-md p-3 bg-white"
                  >
                    <div className="flex-1">
                      {renderInput(
                        record.value,
                        (value) => handleUpdate(index, { value: value as never }),
                        record
                      )}
                      {formatBadge(record) && (
                        <div className="mt-2">
                          <Badge variant="secondary" className="text-xs">
                            {formatBadge(record)}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(index)}
                      className="mt-1 h-8 w-8"
                      title="Supprimer cette valeur"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {/* Add new value section */}
      <div className="border-t pt-3 space-y-2">
        <div className="text-xs text-slate-600 font-medium">Ajouter une nouvelle valeur</div>
        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              type="number"
              placeholder="Chapitre"
              value={tempChapter}
              onChange={(e) => setTempChapter(e.target.value)}
              className="h-9"
            />
          </div>
          <div className="flex-1">
            <Input
              type="number"
              placeholder="Épisode"
              value={tempEpisode}
              onChange={(e) => setTempEpisode(e.target.value)}
              className="h-9"
            />
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAdd}
          className="w-full"
          type="button"
        >
          <Plus className="mr-2 h-4 w-4" />
          Ajouter une valeur historique
        </Button>
      </div>
    </div>
  )
}
