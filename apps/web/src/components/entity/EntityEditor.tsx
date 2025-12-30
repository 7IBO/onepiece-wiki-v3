import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { X, Loader2 } from 'lucide-react'
import { getAttributesForType, type EntityTypeId, type AttributeRecord, type AppearanceRecord, supportsAppearances } from 'meta'
import { generateEntityId } from '@/lib/slug'
import { createEntity } from '@/lib/entityLoader'
import { AttributeList } from './AttributeList'
import { AttributeInput } from './AttributeInput'
import { ValidationErrorSummary, type ValidationError } from './ValidationErrorSummary'
import { FirstAppearanceFields } from './FirstAppearanceFields'
import { AppearancesTable } from './AppearancesTable'

interface EntityEditorProps {
  entityType: EntityTypeId
  entityTypeLabel: string
  onCancel: () => void
  onSaved: (entityId: string) => void
}

export function EntityEditor({
  entityType,
  entityTypeLabel,
  onCancel,
  onSaved,
}: EntityEditorProps) {
  const [formValues, setFormValues] = useState<Record<string, AttributeRecord[]>>({})
  const [selectedAttributeKey, setSelectedAttributeKey] = useState<string | null>(null)
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([])
  const [isSaving, setIsSaving] = useState(false)

  // Appearance fields state
  const [entityFields, setEntityFields] = useState<{
    firstAppearanceChapter?: number
    firstAppearanceEpisode?: number
    appearances: AppearanceRecord[]
  }>({
    appearances: [],
  })

  const allAttributes = getAttributesForType(entityType)
  const requiredAttributes = allAttributes.filter((attr) => attr.required)

  const generatedId = useMemo(() => {
    const nameRecords = formValues['name'] || []
    if (nameRecords.length === 0) return ''
    const latestName = nameRecords[nameRecords.length - 1]
    if (!latestName || !latestName.value) return ''
    const nameValue = latestName.value as Record<string, string>
    const nameFr = nameValue?.fr || ''
    return nameFr ? generateEntityId(entityType, nameFr) : ''
  }, [entityType, formValues])

  const handleAttributeChange = (key: string, records: AttributeRecord[]) => {
    setFormValues((prev) => ({ ...prev, [key]: records }))
    setValidationErrors((prev) => prev.filter((err) => err.key !== key))
  }

  const handleSave = async () => {
    const errors: ValidationError[] = []
    const nameRecords = formValues['name'] || []
    if (nameRecords.length === 0 || !nameRecords[nameRecords.length - 1]?.value) {
      errors.push({ key: 'name', message: 'Le nom (FR) est obligatoire' })
    }
    for (const attr of requiredAttributes) {
      const records = formValues[attr.key] || []
      if (records.length === 0 || records.every((r) => !r.value)) {
        errors.push({ key: attr.key, message: `${attr.label.fr || attr.key} est obligatoire` })
      }
    }
    if (errors.length > 0) {
      setValidationErrors(errors)
      return
    }

    setIsSaving(true)
    const allRecords: AttributeRecord[] = Object.values(formValues).flat()

    // Build entity object with appearance fields
    const entity: any = {
      id: generatedId,
      type: entityType,
    }

    if (supportsAppearances(entityType)) {
      if (entityFields.firstAppearanceChapter) {
        entity.firstAppearanceChapter = entityFields.firstAppearanceChapter
      }
      if (entityFields.firstAppearanceEpisode) {
        entity.firstAppearanceEpisode = entityFields.firstAppearanceEpisode
      }
      if (entityFields.appearances.length > 0) {
        entity.appearances = entityFields.appearances
      }
    }

    const result = await createEntity(entity, allRecords)

    setIsSaving(false)

    if (!result.success) {
      setValidationErrors([{ key: 'general', message: result.error || 'Erreur lors de la création' }])
      return
    }

    console.log('Entity created successfully:', result.entityId)
    onSaved(generatedId)
  }

  const selectedAttribute = requiredAttributes.find((attr) => attr.key === selectedAttributeKey)

  return (
    <div className="h-full flex gap-4">
      <div className="w-80 flex-shrink-0">
        <Card className="h-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Champs obligatoires</CardTitle>
              <Button variant="ghost" size="sm" onClick={onCancel}><X className="h-4 w-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="overflow-y-auto max-h-[calc(100vh-16rem)]">
            <AttributeList attributes={requiredAttributes} formValues={formValues} selectedKey={selectedAttributeKey} onSelectAttribute={setSelectedAttributeKey} />
          </CardContent>
        </Card>
      </div>
      <div className="flex-1 overflow-y-auto">
        <Card className="h-full">
          <CardHeader>
            <CardTitle>Créer un nouveau {entityTypeLabel}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {validationErrors.length > 0 && <ValidationErrorSummary errors={validationErrors} onDismiss={() => setValidationErrors([])} />}
            {generatedId && <div className="bg-slate-50 p-3 rounded border"><Label className="text-xs text-slate-500">ID généré</Label><p className="font-mono text-sm font-medium">{generatedId}</p></div>}

            {supportsAppearances(entityType) && (
              <div className="border rounded-lg p-4 space-y-4">
                <h3 className="font-semibold text-base">Apparitions</h3>
                <FirstAppearanceFields
                  firstAppearanceChapter={entityFields.firstAppearanceChapter}
                  firstAppearanceEpisode={entityFields.firstAppearanceEpisode}
                  onChange={(data) =>
                    setEntityFields((prev) => ({
                      ...prev,
                      firstAppearanceChapter: data.chapter,
                      firstAppearanceEpisode: data.episode,
                    }))
                  }
                />
                <Separator />
                <AppearancesTable
                  appearances={entityFields.appearances}
                  onChange={(appearances) =>
                    setEntityFields((prev) => ({ ...prev, appearances }))
                  }
                />
              </div>
            )}

            {selectedAttribute ? (
              <div className="space-y-4 border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-base">{selectedAttribute.label.fr}{selectedAttribute.required && <span className="text-red-500 ml-1">*</span>}</h4>
                  <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">{selectedAttribute.type}</span>
                </div>
                {selectedAttribute.description?.fr && <p className="text-sm text-slate-600">{selectedAttribute.description.fr}</p>}
                <AttributeInput attribute={selectedAttribute} records={formValues[selectedAttribute.key] || []} onChange={(records) => handleAttributeChange(selectedAttribute.key, records)} />
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 border-2 border-dashed rounded-lg"><p>Sélectionnez un champ dans la liste</p><p className="text-sm mt-2">{requiredAttributes.length} champ{requiredAttributes.length > 1 ? 's' : ''} obligatoire{requiredAttributes.length > 1 ? 's' : ''}</p></div>
            )}
            <div className="flex gap-2 pt-4 border-t">
              <Button onClick={handleSave} disabled={!generatedId || isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {isSaving ? 'Création...' : 'Créer l\'entité'}
              </Button>
              <Button variant="outline" onClick={onCancel} disabled={isSaving}>Annuler</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
