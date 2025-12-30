import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AlertCircle, X } from 'lucide-react'

export interface ValidationError {
  key: string
  message: string
}

interface ValidationErrorSummaryProps {
  errors: ValidationError[]
  onDismiss?: () => void
}

export function ValidationErrorSummary({ errors, onDismiss }: ValidationErrorSummaryProps) {
  if (errors.length === 0) return null

  return (
    <Alert variant="destructive" className="relative">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Erreurs de validation</AlertTitle>
      <AlertDescription>
        <ul className="list-disc list-inside space-y-1 mt-2">
          {errors.map((error, index) => (
            <li key={index}>
              <span className="font-medium">{error.key} :</span> {error.message}
            </li>
          ))}
        </ul>
      </AlertDescription>
      {onDismiss && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 h-6 w-6"
          onClick={onDismiss}
          title="Fermer"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </Alert>
  )
}
