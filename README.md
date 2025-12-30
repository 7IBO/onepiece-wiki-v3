# One Piece Wiki v3

Une encyclopédie communautaire One Piece avec un système de gestion des données qui respecte la chronologie du manga et de l'animé.

## Qu'est-ce que c'est ?

Ce projet permet de créer et gérer une base de données One Piece complète avec :

- **Historique complet** : Chaque information peut évoluer au fil des chapitres/épisodes (exemple : la prime de Luffy qui augmente)
- **Sans spoilers** : Le système peut afficher uniquement les informations jusqu'à un chapitre/épisode donné
- **Données ouvertes** : Toutes les données sont dans des fichiers JSON lisibles et versionnés avec Git
- **Multi-langues** : Support du français et anglais

### Types de données gérées

- Personnages (characters)
- Équipages (crews)
- Arcs narratifs et sagas
- Chapitres et épisodes
- Lieux (locations)
- Techniques de combat
- Fruits du démon
- Navires et armes
- Alliances et organisations

## Pour les utilisateurs

### Accéder à l'application

1. Assurez-vous d'avoir [Bun](https://bun.sh) installé sur votre ordinateur
2. Téléchargez ce projet
3. Ouvrez un terminal dans le dossier du projet
4. Tapez `bun install` et appuyez sur Entrée
5. Tapez `bun run dev` et appuyez sur Entrée
6. Ouvrez votre navigateur à l'adresse : http://localhost:5173

### Utiliser l'interface

L'application web vous permet de :

- **Voir la liste** des personnages, équipages, etc.
- **Rechercher** par nom
- **Créer de nouvelles entités** (personnages, lieux...)
- **Modifier les informations** existantes
- **Gérer l'historique** : ajouter comment une information change au fil du temps

#### Exemple : Ajouter un personnage

1. Cliquez sur "Personnages" dans le menu de gauche
2. Cliquez sur "Créer"
3. Entrez le nom (l'identifiant sera généré automatiquement)
4. Remplissez les informations :
   - Nom (en français et anglais)
   - Prime
   - Équipage
   - Fruit du démon (si applicable)
   - Etc.
5. Indiquez à partir de quel chapitre/épisode l'information apparaît
6. Cliquez sur "Enregistrer"

#### Exemple : Gérer l'évolution d'une prime

Pour Luffy, vous pouvez enregistrer :
- 30 millions de berrys (chapitre 96)
- 100 millions de berrys (chapitre 234)
- 300 millions de berrys (chapitre 601)
- etc.

Le système affichera automatiquement la bonne valeur selon le chapitre sélectionné !

## Pour les développeurs

### Structure du projet (monorepo)

```
onepiece-wiki-v3/
├── apps/                    # Applications
│   ├── web/                # Interface utilisateur (React)
│   └── api/                # Serveur API (Bun)
├── packages/               # Packages partagés
│   ├── meta/               # Définitions TypeScript des types et schémas
│   └── data/               # Données JSON et scripts de validation
└── package.json            # Configuration du monorepo
```

### Technologies utilisées

- **Bun** : Runtime JavaScript rapide (remplace Node.js)
- **Turborepo** : Gestionnaire de monorepo pour builds optimisés
- **React 19** : Interface utilisateur
- **Vite** : Bundler rapide pour le développement
- **Tailwind CSS** : Styles
- **TypeScript** : Typage strict
- **Zod** : Validation des données

### Installation

Depuis la racine du projet :

```bash
# Installer toutes les dépendances (root + tous les packages)
bun install
```

Cela installe automatiquement les dépendances de :
- `apps/web`
- `apps/api`
- `packages/meta`
- `packages/data`

### Développement

#### Lancer l'application complète

```bash
# Depuis la racine : lance l'API + le front-end en parallèle
bun run dev
```

Cela démarre :
- **API** : http://localhost:3001
- **Application web** : http://localhost:5173

#### Lancer uniquement l'API

```bash
bun run dev:api
```

#### Lancer uniquement le front-end

```bash
bun run dev:web
```

#### Scripts utiles

```bash
# Valider toutes les données JSON
bun run validate

# Vérifier les types TypeScript
bun run type-check

# Build pour production
bun run build

# Vérifier le code (linting)
bun run lint

# Nettoyer tous les fichiers générés
bun run clean
```

### Organisation des données

#### Localisation des fichiers

Les données sont stockées dans `packages/data/` :

```
packages/data/
├── entities/              # Fichiers d'entités
│   ├── character/        # Un fichier .json par personnage
│   │   ├── luffy.json
│   │   ├── zoro.json
│   │   └── ...
│   ├── crew/             # Un fichier .json par équipage
│   ├── devil-fruit/
│   └── ...
├── attributes/           # Fichiers d'attributs (historique)
│   ├── character/        # Un fichier .json par personnage
│   │   ├── luffy.json    # Historique de tous les attributs de Luffy
│   │   └── ...
│   └── ...
├── indexes/              # Index générés (pour la recherche)
│   └── entity-names.json
└── scripts/              # Scripts de validation et génération
    ├── validate.ts
    └── build-entity-names-index.ts
```

#### Structure d'un fichier entité

Exemple : `packages/data/entities/character/luffy.json`

```json
{
  "id": "character_luffy",
  "type": "character",
  "firstAppearanceChapter": 1,
  "firstAppearanceEpisode": 1,
  "appearances": [
    { "chapter": 1, "type": "normal" },
    { "chapter": 2, "type": "normal" }
  ]
}
```

#### Structure d'un fichier attributs

Exemple : `packages/data/attributes/character/luffy.json`

```json
{
  "entityId": "character_luffy",
  "attributes": [
    {
      "key": "name",
      "value": { "fr": "Monkey D. Luffy", "en": "Monkey D. Luffy" },
      "chapter": 1
    },
    {
      "key": "bounty",
      "value": 30000000,
      "chapter": 96
    },
    {
      "key": "bounty",
      "value": 100000000,
      "chapter": 234
    },
    {
      "key": "bounty",
      "value": 3000000000,
      "chapter": 1058
    }
  ]
}
```

### Architecture de l'application web

L'application React se trouve dans `apps/web/` :

```
apps/web/
├── src/
│   ├── components/
│   │   ├── entity/          # Composants pour gérer les entités
│   │   │   ├── EntityList.tsx
│   │   │   ├── EntityEditor.tsx
│   │   │   ├── EntityDetails.tsx
│   │   │   ├── AttributeEditor.tsx
│   │   │   └── ...
│   │   ├── layout/          # Layout et navigation
│   │   └── ui/              # Composants UI réutilisables
│   ├── lib/                 # Utilitaires
│   ├── hooks/               # React hooks personnalisés
│   └── App.tsx              # Point d'entrée
├── package.json
└── vite.config.ts
```

### API Endpoints

L'API se trouve dans `apps/api/` :

#### Entités

- `GET /api/entities/:type` - Liste avec pagination et recherche
  - Exemple : `/api/entities/character?page=1&limit=50&search=luffy`
- `GET /api/entities/:type/:id` - Récupérer une entité
  - Exemple : `/api/entities/character/luffy`
- `POST /api/entities/:type` - Créer une entité
- `PUT /api/entities/:type/:id` - Mettre à jour une entité

#### Attributs

- `GET /api/attributes/:type/:id` - Récupérer les attributs
  - Exemple : `/api/attributes/character/luffy`
- `PUT /api/attributes/:type/:id` - Mettre à jour les attributs

#### Fonctionnalités de l'API

- **CORS** configuré pour le développement local
- **Hot Reload** : l'API redémarre automatiquement quand vous modifiez le code
- **Index de recherche** : fichier `entity-names.json` pour recherche rapide
- **Tri automatique** : les attributs sont triés par ordre logique dans les fichiers JSON

### Définitions des types

Les schémas TypeScript sont dans `packages/meta/` :

```
packages/meta/
├── schemas.ts              # Schémas Zod (validation)
├── entity-types.ts         # Types d'entités
├── attributes/            # Définitions des attributs par type
│   ├── character.ts
│   ├── crew.ts
│   └── common.ts          # Attributs communs
└── package.json
```

### Concepts clés

#### Système de validité temporelle

Chaque attribut peut avoir :
- `chapter` / `episode` : Moment où la valeur apparaît
- `validity` : État de la valeur
  - `current` : Valeur actuelle (par défaut)
  - `retconned` : Retcon (information annulée/changée)
  - `superseded` : Remplacée par une autre valeur
  - `believed` : Information qu'un personnage croit (peut être fausse)

#### Tableaux itemisés (Itemized Arrays)

Pour les attributs qui sont des listes (exemple : les membres d'un équipage) :
- Chaque élément a son propre `itemId` unique
- Permet de tracker quand chaque élément est ajouté/retiré
- Historique indépendant par élément

#### Types d'apparitions

Pour les personnages, lieux, etc. :
- `normal` : Apparition normale
- `flashback` : Flashback
- `ombre` : Silhouette/ombre
- `mention` : Seulement mentionné
- `silhouette` : En silhouette
- `cover-story` : Dans une cover story

### Configuration

#### Variables d'environnement

Créez un fichier `.env` dans `apps/api/` :

```bash
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

Créez un fichier `.env` dans `apps/web/` :

```bash
VITE_API_URL=http://localhost:3001
```

#### Turborepo

Le fichier `turbo.json` à la racine configure :
- Cache intelligent des builds
- Exécution parallèle des tâches
- Mode watch pour le développement

### Scripts de données

#### Générer l'index de recherche

```bash
cd packages/data
bun run scripts/build-entity-names-index.ts
```

Génère `packages/data/indexes/entity-names.json` utilisé pour la recherche rapide.

#### Valider les données

```bash
# Depuis la racine
bun run validate

# Ou directement
cd packages/data
bun run validate
```

Valide tous les fichiers JSON contre les schémas Zod.

## Contribuer à la base de données

### Comment ça fonctionne ?

Ce projet est **open-source** : tout le monde peut voir les données et proposer des modifications. Cependant :

- ✅ **Lecture** : Tout le monde peut voir le code et les données
- ✅ **Fork** : Tout le monde peut créer une copie du projet
- ✅ **Pull Request** : Tout le monde peut proposer des modifications
- ❌ **Push direct** : Seuls les mainteneurs peuvent modifier directement le repo principal

**Workflow** : Vous travaillez sur **votre copie** (fork) et proposez vos changements via une **Pull Request**. Les mainteneurs vérifient et approuvent.

```
┌─────────────────────────────────────────────────────────────┐
│                    Repo Principal (main)                    │
│              [organisation]/onepiece-wiki-v3                │
│                  ❌ Push interdit                           │
└─────────────────────────────────────────────────────────────┘
                            ▲
                            │ Pull Request
                            │ (mainteneurs approuvent)
                            │
┌─────────────────────────────────────────────────────────────┐
│                    Votre Fork                               │
│              [votre-username]/onepiece-wiki-v3              │
│          ✅  Vous pouvez push librement ici                 │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ Branche 1    │  │ Branche 2    │  │ Branche 3    │       │
│  │ ajout-luffy  │  │ ajout-zoro   │  │ fix-prime    │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                            ▲
                            │ git push origin
                            │
                  ┌─────────────────────┐
                  │  Votre ordinateur   │
                  │  (clone du fork)    │
                  └─────────────────────┘
```

### Pour ajouter ou modifier des données

Vous pouvez contribuer en ajoutant de nouveaux personnages, lieux, équipages, etc. ou en complétant les informations existantes.

#### Méthode 1 : Via l'interface web (recommandé)

1. Lancez l'application : `bun run dev`
2. Ajoutez ou modifiez les données via l'interface
3. Les fichiers JSON sont automatiquement mis à jour dans `packages/data/`

#### Méthode 2 : En éditant directement les JSON

Si vous préférez éditer les fichiers directement :

1. Éditez les fichiers dans `packages/data/entities/` et `packages/data/attributes/`
2. Validez vos modifications : `bun run validate`
3. Si tout est OK, passez aux étapes git ci-dessous

### Envoyer vos modifications

Une fois que vous avez ajouté ou modifié des données :

#### 0. Fork du projet (première fois uniquement)

Si c'est votre première contribution :

1. Allez sur https://github.com/[organisation]/onepiece-wiki-v3
2. Cliquez sur le bouton **Fork** en haut à droite
3. GitHub crée une copie du projet dans votre compte
4. Clonez **votre fork** sur votre ordinateur :

```bash
# Remplacez [votre-username] par votre nom d'utilisateur GitHub
git clone https://github.com/[votre-username]/onepiece-wiki-v3.git
cd onepiece-wiki-v3

# Ajoutez le repo original comme "upstream" pour rester à jour
git remote add upstream https://github.com/[organisation]/onepiece-wiki-v3.git
```

#### 1. Synchroniser avec le repo principal (si déjà forké)

Avant de commencer à travailler, récupérez les dernières modifications :

```bash
# Récupérer les dernières modifications du repo principal
git fetch upstream

# Mettre à jour votre branche main locale
git checkout main
git merge upstream/main

# Mettre à jour votre fork sur GitHub
git push origin main
```

#### 2. Créer une branche pour vos modifications

```bash
# Créer et basculer sur une nouvelle branche
git checkout -b ajout-mugiwara
```

#### 3. Faire vos modifications

Ajoutez ou modifiez les données via l'interface web ou directement dans les fichiers JSON.

#### 4. Vérifier les modifications

```bash
# Voir les fichiers modifiés
git status

# Voir les changements en détail
git diff
```

#### 5. Valider les données

```bash
# S'assurer que les données sont valides
bun run validate
```

#### 6. Préparer le commit

```bash
# Ajouter tous les fichiers de données modifiés
git add packages/data/

# Ou ajouter des fichiers spécifiques
git add packages/data/entities/character/luffy.json
git add packages/data/attributes/character/luffy.json
```

#### 7. Créer le commit

```bash
# Format recommandé : [type] Description
git commit -m "data: ajout de Monkey D. Luffy"
git commit -m "data: mise à jour des primes de l'équipage du Chapeau de Paille"
git commit -m "data: ajout des fruits du démon de Wano"
```

**Types de commits recommandés** :
- `data: ...` - Ajout/modification de données
- `feat: ...` - Nouvelle fonctionnalité
- `fix: ...` - Correction de bug
- `docs: ...` - Documentation

#### 8. Envoyer vers VOTRE fork

```bash
# Envoyer la branche vers VOTRE fork GitHub
git push origin ajout-mugiwara
```

⚠️ **Important** : Vous ne pouvez pas push directement sur le repo principal. Vous poussez vers **votre fork**.

#### 9. Créer une Pull Request

1. Allez sur **votre fork** sur GitHub : `https://github.com/[votre-username]/onepiece-wiki-v3`
2. GitHub affiche un bandeau "Compare & pull request" → cliquez dessus
3. Vérifiez que la PR va de `[votre-username]/onepiece-wiki-v3:ajout-mugiwara` vers `[organisation]/onepiece-wiki-v3:main`
4. Donnez un titre clair à votre PR
5. Décrivez vos modifications dans la description :
   ```
   ## Description
   Ajout de Monkey D. Luffy avec ses informations de base

   ## Chapitres couverts
   Chapitres 1-100

   ## Checklist
   - [x] Données validées avec `bun run validate`
   - [x] Messages de commit clairs
   - [x] Pas de données sensibles ou incorrectes
   ```
6. Cliquez sur **Create pull request**
7. Attendez la revue d'un mainteneur qui :
   - Vérifiera vos données
   - Demandera éventuellement des modifications
   - Mergera votre PR une fois approuvée ✅

### Bonnes pratiques

#### Commits atomiques

Faites des commits séparés pour chaque entité ou groupe logique :

```bash
# ✅ Bon
git add packages/data/entities/character/luffy.json packages/data/attributes/character/luffy.json
git commit -m "data: ajout de Luffy"

git add packages/data/entities/character/zoro.json packages/data/attributes/character/zoro.json
git commit -m "data: ajout de Zoro"

# ❌ À éviter
git add packages/data/
git commit -m "ajout de personnages"
```

#### Messages de commit clairs

```bash
# ✅ Bon
git commit -m "data: ajout des membres de l'équipage du Chapeau de Paille (chapitres 1-100)"
git commit -m "data: mise à jour prime de Luffy à 3 milliards (chapitre 1058)"
git commit -m "data: ajout du fruit Gomu Gomu no Mi et relation avec Luffy"

# ❌ À éviter
git commit -m "modifs"
git commit -m "update"
git commit -m "fix"
```

#### Vérification avant commit

```bash
# 1. Valider les données
bun run validate

# 2. Vérifier les types TypeScript
bun run type-check

# 3. Voir ce qui va être commité
git diff --staged

# 4. Puis commiter
git commit -m "data: votre message"
```

### Workflow complet (exemple)

```bash
# 0. Fork du projet sur GitHub (première fois uniquement)
# Puis cloner VOTRE fork :
git clone https://github.com/[votre-username]/onepiece-wiki-v3.git
cd onepiece-wiki-v3
git remote add upstream https://github.com/[organisation]/onepiece-wiki-v3.git

# 1. Synchroniser avec le repo principal
git fetch upstream
git checkout main
git merge upstream/main
git push origin main

# 2. Créer une branche
git checkout -b ajout-equipage-barbe-blanche

# 3. Installer les dépendances (si pas déjà fait)
bun install

# 4. Lancer l'app et ajouter les données
bun run dev
# ... ajoutez vos données via l'interface ...

# 5. Vérifier les modifications
git status
git diff

# 6. Valider
bun run validate

# 7. Commit
git add packages/data/
git commit -m "data: ajout de l'équipage de Barbe Blanche (18 membres)"

# 8. Push vers VOTRE fork
git push origin ajout-equipage-barbe-blanche

# 9. Créer la Pull Request sur GitHub
# Allez sur votre fork, cliquez sur "Compare & pull request"
```

### Résoudre les conflits

Si quelqu'un a modifié les mêmes fichiers entre temps :

```bash
# 1. Récupérer les dernières modifications du repo principal
git fetch upstream

# 2. Synchroniser votre branche avec main
git checkout ajout-mugiwara
git merge upstream/main

# 3. Si conflit, Git vous indique les fichiers
# Ouvrez les fichiers en conflit avec votre éditeur
# Les conflits sont marqués avec <<<<<<, ======, >>>>>>
# Gardez les bonnes versions et supprimez les marqueurs

# 4. Marquer comme résolu
git add packages/data/entities/character/luffy.json
git add packages/data/attributes/character/luffy.json

# 5. Terminer le merge
git commit -m "merge: résolution conflits données Luffy"

# 6. Push vers votre fork
git push origin ajout-mugiwara

# 7. La Pull Request sera automatiquement mise à jour
```

### Mettre à jour une Pull Request existante

Si un mainteneur demande des modifications sur votre PR :

```bash
# 1. Faire les modifications demandées
# (via l'interface web ou en éditant les fichiers)

# 2. Commit et push sur la même branche
git add packages/data/
git commit -m "fix: correction des données selon review"
git push origin ajout-mugiwara

# 3. La Pull Request sera automatiquement mise à jour ✨
# Pas besoin de créer une nouvelle PR !
```

## Pour les développeurs

### Contribuer au code

Les contributions de code sont bienvenues ! Le projet est conçu pour être :

- **Type-safe** : TypeScript strict, aucun `any`
- **Git-friendly** : Les JSON sont formatés de manière déterministe
- **Scalable** : Peut gérer des milliers d'entités
- **No-spoil ready** : Système de filtrage temporel intégré

Suivez le même workflow git que pour les données, mais avec des types de commits appropriés (`feat:`, `fix:`, `refactor:`, etc.).

## Ressources

- [Documentation Bun](https://bun.sh/docs)
- [Documentation React](https://react.dev)
- [Documentation Tailwind CSS](https://tailwindcss.com)
- [Documentation Turborepo](https://turbo.build/repo/docs)

## License

MIT
