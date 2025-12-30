import { useState, useEffect } from 'react'
import type { Entity } from 'meta'
import { loadEntitiesByType, getEntityDisplayName } from '@/lib/entityLoader'

/**
 * Hook to load all entities of a specific type
 * @param type - Entity type (e.g., 'character', 'crew')
 * @returns { entities, loading, error, refresh }
 */
export function useEntitiesByType(type: string) {
  const [entities, setEntities] = useState<Entity[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const refresh = () => {
    setRefreshKey((prev) => prev + 1)
  }

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const loadedEntities = await loadEntitiesByType(type)
        if (!cancelled) {
          setEntities(loadedEntities)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to load entities'))
          console.error(`Error loading entities of type ${type}:`, err)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [type, refreshKey])

  return { entities, loading, error, refresh }
}

/**
 * Hook to get display name for an entity
 * @param entityId - Full entity ID
 * @param entityType - Entity type
 * @returns { name, loading }
 */
export function useEntityName(entityId: string, entityType: string) {
  const [name, setName] = useState<string>(entityId)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!entityId) {
        setName('')
        return
      }

      setLoading(true)

      try {
        const displayName = await getEntityDisplayName(entityId, entityType)
        if (!cancelled) {
          setName(displayName)
        }
      } catch (err) {
        console.error(`Error loading display name for ${entityId}:`, err)
        if (!cancelled) {
          // Keep the entity ID as fallback
          setName(entityId)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [entityId, entityType])

  return { name, loading }
}
