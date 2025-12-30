# Instructions Claude Code - One Piece Wiki v3

## 📋 Description du projet

**One Piece Wiki v3** est un wiki communautaire open-source dédié à One Piece, basé sur des données JSON versionnées avec Git et modifiables uniquement via une interface utilisateur.

### Objectifs clés

1. **Wiki extensible** : personnages, chapitres, épisodes, équipages, bateaux, armes, fruits du démon, techniques, arcs, lieux, musiques, alliances, etc.
2. **Données multi-langues** : support natif de plusieurs langues (fr, en, etc.)
3. **Gestion no-spoil** : chaque attribut peut avoir un `chapter` et/ou `episode` d'apparition
4. **Données dans le repo** : stockées directement dans `data/`, versionnées avec Git
5. **Collaboration communautaire** : éditions via UI → JSON → GitHub Pull Requests
6. **Aucune édition manuelle de JSON** : tout passe par l'UI ou des scripts Bun

---

## 🏗️ Architecture

### Stack technique

- **Runtime** : Bun (scripts, FS, tooling)
- **Language** : TypeScript strict (aucun `any` toléré)
- **UI** : React 19 + Vite
- **Styles** : Tailwind CSS v4 (pas v3 !)
  - Configuration via `@import "tailwindcss"` et `@theme`
  - PAS de fichier `tailwind.config.js`
- **Composants** : shadcn/ui (compatible Tailwind v4)
- **Icônes** : lucide-react
- **Validation** : Zod pour tous les schémas

### Structure des données

```
data/
├─ entities/         # 1 fichier JSON par entité (ID + type uniquement)
│  ├─ character/
│  ├─ crew/
│  ├─ episode/
│  └─ ...
└─ attributes/       # Modèle EAV : 1 fichier par entité
   ├─ character/
   ├─ crew/
   └─ ...

meta/                # Pilotage dynamique de l'UI (TypeScript)
├─ entity-types.ts        # Définition des types d'entités
├─ languages.ts           # Langues supportées
├─ schemas.ts             # Schémas Zod + types TypeScript
├─ attributes/            # Définition des attributs
│  ├─ common.ts
│  ├─ character.ts
│  ├─ crew.ts
│  └─ ... (un fichier par type d'entité)
└─ index.ts               # Point d'entrée principal

scripts/             # Scripts Bun (index, validation, write)
generated/           # Index générés (NON versionnés dans Git)
ui/                  # Application React
```

### Modèle de données (EAV)

**Entité** (`data/entities/{type}/{id}.json`) :
```json
{
  "id": "character_luffy",
  "type": "character"
}
```

**Attributs** (`data/attributes/{type}/{id}.json`) :
```json
{
  "entityId": "character_luffy",
  "attributes": [
    {
      "key": "name",
      "value": {
        "fr": "Monkey D. Luffy",
        "en": "Monkey D. Luffy"
      },
      "chapter": 1
    },
    {
      "key": "bounty",
      "value": 3000000000,
      "chapter": 903
    }
  ]
}
```

**Types d'attributs** :
- `translatable-text` : `{ "fr": "...", "en": "..." }`
- `translatable-text-array` : `[{ "fr": "...", "en": "..." }]`
- `number` : nombre simple
- `entity-reference` : référence vers une autre entité par ID

---

## 🚫 Contraintes strictes

### TypeScript

✅ **TOUJOURS** :
- TypeScript **strict mode** activé
- **Aucun `any`** toléré (utiliser `unknown` si nécessaire)
- Types explicites pour tous les paramètres de fonction
- Interfaces ou types pour toutes les structures de données
- Schémas Zod pour toute validation de données externes

❌ **JAMAIS** :
- `any`
- `@ts-ignore` ou `@ts-expect-error` (sauf cas absolument exceptionnel avec justification)
- Types implicites dans les fonctions
- Casts `as` sans validation

### Modifications de données

✅ **TOUJOURS** :
- Modifications **ciblées** des fichiers JSON (ne pas réécrire le fichier entier)
- **Tri stable** et formatage **déterministe** pour diffs Git propres
- Passer par des **scripts Bun** pour toute modification de données
- Validation Zod avant toute écriture

❌ **JAMAIS** :
- Réécrire un fichier JSON complet pour une modification partielle
- Modifier plusieurs entités inutilement
- Éditer manuellement des fichiers JSON dans `data/`
- Sauvegarder des données non validées

### Recherche et performances

✅ **TOUJOURS** :
- Utiliser les **index générés** dans `generated/` pour la recherche
- Générer les index via `bun run build:index`
- Optimiser pour des centaines/milliers d'entités

❌ **JAMAIS** :
- Scanner tous les fichiers JSON à chaque recherche
- Charger toutes les entités en mémoire côté UI
- Recherche brute sans index

### Code et logique métier

✅ **TOUJOURS** :
- Code **100% fonctionnel** (pas de placeholders/TODO dans le code livré)
- Logique **dynamique** basée sur `meta/`
- Composants React **atomiques** et réutilisables
- Gestion d'erreur appropriée
- Code documenté (JSDoc pour les fonctions publiques)

❌ **JAMAIS** :
- Logique en dur pour un type d'entité spécifique
- Hardcoder des langues (tout via `meta/languages.ts`)
- Hardcoder des attributs (tout via `meta/attributes/`)
- Laisser des `console.log` de debug
- Laisser des `TODO` ou placeholders dans le code

### Tailwind CSS v4

✅ **TOUJOURS** :
- Utiliser `@import "tailwindcss"` dans le CSS
- Configuration via `@theme` inline dans le CSS
- Classes utilitaires Tailwind v4

❌ **JAMAIS** :
- Créer un fichier `tailwind.config.js` ou `tailwind.config.ts`
- Utiliser la syntaxe Tailwind v3
- Styles inline React (sauf cas exceptionnel)

---

## 📐 Principes de développement

### 1. Dynamisme total

L'UI doit être **100% dynamique** :
- Types d'entités définis dans `meta/entity-types.ts`
- Attributs définis dans `meta/attributes/`
- Pas de composant spécifique à "character" ou "crew"
- Formulaires générés automatiquement à partir de `meta/`

**Import depuis l'UI** :
```typescript
import { ENTITY_TYPES, LANGUAGES, getAttributesForType } from 'meta'
```

L'alias `meta` pointe vers `../meta` depuis l'UI grâce à la configuration Vite et TypeScript.

### 2. Diffs Git propres

Chaque modification de données doit générer un diff minimal et lisible :
- Tri alphabétique stable des clés JSON
- Indentation 2 espaces
- Pas de changements de formatage non nécessaires

### 3. Validation systématique

Toute donnée entrante/sortante doit être validée :
- Schémas Zod pour `meta/`, `data/entities/`, `data/attributes/`
- Validation avant écriture
- Messages d'erreur clairs et exploitables

### 4. Performance

- Index précalculés pour la recherche
- Chargement lazy/pagination côté UI
- Pas de chargement complet de tous les fichiers

---

## 🎯 Checklist avant commit

Avant de proposer du code, vérifier :

- [ ] TypeScript strict, aucun `any`
- [ ] Code 100% fonctionnel (pas de TODO/placeholders)
- [ ] Validation Zod pour toute donnée externe
- [ ] Logique dynamique (pas de hardcode)
- [ ] Diffs Git propres (modifications ciblées)
- [ ] Tests de base effectués
- [ ] Documentation JSDoc pour fonctions publiques
- [ ] Gestion d'erreur appropriée

---

## 🔄 Workflow de développement

1. **Modification de schéma** : commencer par `meta/`
2. **Création de types** : générer types TypeScript depuis schémas Zod
3. **Scripts Bun** : implémenter logique de lecture/écriture/validation
4. **Composants UI** : créer composants dynamiques React
5. **Index** : mettre à jour génération d'index si nécessaire
6. **Validation** : tester avec `bun run validate`
7. **UI** : tester avec `bun run dev`

---

## 📦 Exemples de tâches typiques

### Ajouter un nouveau type d'entité

1. Modifier `meta/entityTypes.json`
2. Ajouter attributs dans `meta/attributeKeys.json`
3. Créer dossiers `data/entities/{type}/` et `data/attributes/{type}/`
4. Mettre à jour schémas Zod si nécessaire
5. L'UI s'adapte automatiquement

### Ajouter une nouvelle entité

1. Utiliser script `scripts/write.ts` (à créer)
2. Valider avec Zod
3. Écrire dans `data/entities/{type}/{id}.json`
4. Écrire dans `data/attributes/{type}/{id}.json`
5. Regénérer index : `bun run build:index`

### Modifier un attribut existant

1. Script de modification ciblée
2. Lire le fichier attributes
3. Modifier uniquement l'attribut concerné
4. Valider avec Zod
5. Réécrire avec tri stable

---

## 🤖 Guidelines pour Claude Code

Quand tu travailles sur ce projet :

1. **Lire avant d'écrire** : toujours lire les fichiers existants avant de les modifier
2. **Code complet** : ne jamais laisser de `// TODO` ou placeholders
3. **TypeScript strict** : aucun `any`, types explicites partout
4. **Validation Zod** : créer/utiliser des schémas Zod pour toute donnée
5. **Logique dynamique** : jamais de hardcode pour un type spécifique
6. **Diffs propres** : modifications ciblées, tri stable
7. **Documentation** : JSDoc pour fonctions publiques
8. **Tests mentaux** : vérifier que le code compile et fonctionne

Si tu dois faire un choix d'architecture, privilégier :
- Simplicité > complexité
- Dynamisme > hardcode
- Types stricts > flexibilité
- Performance > commodité

---

**Version** : 0.1.0
**Dernière mise à jour** : 2025-12-27
