# Architecture — Application de Collection de Recettes

## 1. Vue d'ensemble

L'application suit une architecture **client-serveur en 3 couches** :

- **Frontend** : interface utilisateur (navigateur web)
- **Backend** : serveur d'API qui traite les requêtes
- **Database** : stockage persistant des recettes

```
┌──────────────┐        HTTP/JSON         ┌──────────────┐        SQL        ┌──────────────┐
│   Frontend   │ ◄──────────────────────► │    Backend   │ ◄──────────────► │  Database    │
│ (React/Vue/  │      REST API            │ (Node/Flask/ │                  │ (Postgres /  │
│  HTML+JS)    │      GET POST PUT DELETE │  Spring...)  │                  │  SQLite)     │
└──────────────┘                          └──────────────┘                  └──────────────┘
```

## 2. Composants

| Composant | Rôle |
|---|---|
| **User (Utilisateur)** | Utilise le navigateur pour créer, lire, modifier et supprimer des recettes. |
| **Frontend** | Affiche les écrans et formulaires. Envoie des requêtes HTTP à l'API REST du backend. |
| **Backend (API REST)** | Expose des endpoints (`/recipes`). Valide les données reçues, exécute la logique métier et communique avec la base de données. |
| **Database** | Stocke les recettes de façon permanente (tables `recipes` avec `id`, `title`, `ingredients`, `instructions`, `created_at`, etc.). |

### Réponses aux questions

- **Où sont stockées les données ?** Dans une base de données relationnelle (ex. PostgreSQL ou SQLite), accessible uniquement par le backend.
- **Comment le frontend communique avec le backend ?** Via une API REST : le frontend envoie des requêtes HTTP avec des méthodes GET, POST, PUT, DELETE et des données au format JSON.
- **Que se passe-t-il quand un utilisateur ajoute une recette ?** Voir le diagramme de séquence ci-dessous.

## 3. Endpoints de l'API

| Méthode | Endpoint | Action |
|---|---|---|
| POST | `/recipes` | Créer une recette |
| GET | `/recipes` | Lister toutes les recettes |
| GET | `/recipes/:id` | Voir une recette |
| PUT | `/recipes/:id` | Modifier une recette |
| DELETE | `/recipes/:id` | Supprimer une recette |

## 4. Diagrammes de séquence

### a) Ajouter une nouvelle recette

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Clique sur "Add Recipe" et remplit le formulaire
    F->>B: POST /recipes (JSON : title, ingredients, instructions)
    B->>B: Valide les données
    B->>D: INSERT INTO recipes (...)
    D-->>B: Nouvelle recette créée (id = 42)
    B-->>F: 201 Created + recette
    F->>U: Affiche confirmation / met à jour la liste
```

### b) Voir une recette précise

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Clique sur une recette (id = 42)
    F->>B: GET /recipes/42
    B->>D: SELECT * FROM recipes WHERE id = 42
    D-->>B: Recette trouvée
    B-->>F: 200 OK + JSON recette
    F->>U: Affiche les détails (titre, ingrédients, instructions)
```

### c) Modifier une recette existante

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Clique "Edit" et modifie le formulaire
    F->>B: PUT /recipes/42 (JSON modifié)
    B->>B: Valide les données
    B->>D: UPDATE recipes SET ... WHERE id = 42
    D-->>B: 1 ligne mise à jour
    B-->>F: 200 OK + recette mise à jour
    F->>U: Affiche la recette modifiée
```

### d) Supprimer une recette

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Clique sur "Delete" (bouton poubelle)
    F->>U: Demande de confirmation ?
    U->>F: Confirme la suppression
    F->>B: DELETE /recipes/42
    B->>D: DELETE FROM recipes WHERE id = 42
    D-->>B: 1 ligne supprimée
    B-->>F: 204 No Content
    F->>U: Retire la recette de la liste affichée
```

### e) Voir toutes les recettes (bonus)

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Ouvre la page d'accueil
    F->>B: GET /recipes
    B->>D: SELECT * FROM recipes ORDER BY created_at DESC
    D-->>B: Liste de toutes les recettes
    B-->>F: 200 OK + JSON [recettes]
    F->>U: Affiche la liste (cartes / titres cliquables)
```

**Complément — cas d'erreur** (ex. voir une recette inexistante) :

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Clique sur une recette
    F->>B: GET /recipes/999 (n'existe pas)
    B->>D: SELECT * FROM recipes WHERE id = 999
    D-->>B: Aucun résultat
    B-->>F: 404 Not Found
    F->>U: Affiche "Recette introuvable"
```

## 5. Résumé

- Le frontend ne touche **jamais** la base de données directement — tout passe par le backend.
- Le backend sert de couche de sécurité et de logique : validation, erreurs HTTP (400/404/500), accès à la DB.
- La communication frontend ↔ backend utilise HTTP + JSON, le standard des API REST.
