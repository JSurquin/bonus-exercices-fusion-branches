# Bonus – Fusion de branches avancée

> **Niveau** : Avancé  
> **Prérequis** : Maîtriser `git merge`, `git rebase`, les branches feature/release/hotfix  
> **Durée estimée** : 2h

Ce dépôt simule un projet d'API REST en cours de développement. Tu vas pratiquer les stratégies de fusion avancées : fast-forward vs no-ff, squash merge, rebase avant merge, gestion des branches release et hotfix selon Git Flow.

---

## Contexte

Tu es lead dev sur un projet API. Plusieurs features sont en cours, une release doit sortir, et un hotfix critique arrive en urgence. Tu dois tout intégrer proprement.

---

## Exercice 1 – Fast-forward vs No-fast-forward : comprendre la différence

### Ce que tu dois faire

**Étape 1 – Fast-forward (défaut) :**

```bash
git clone https://github.com/JSurquin/bonus-exercices-fusion-branches.git
cd bonus-exercices-fusion-branches

git switch -c feature/delete-user
```

Dans `src/api.js`, ajoute cette route **avant** `module.exports` :

```js
// DELETE /users/:id
router.delete("/:id", (req, res) => {
  res.json({ message: `User ${req.params.id} deleted` });
});
```

Commite : `feat(api): add DELETE /users/:id route`

```bash
git switch main
git merge feature/delete-user
git log --oneline --graph
# → Pas de commit de merge, historique linéaire (fast-forward)
```

**Étape 2 – No-fast-forward (--no-ff) :**

```bash
git switch -c feature/patch-user
```

Dans `src/api.js`, ajoute cette route **avant** `module.exports` :

```js
// PATCH /users/:id
router.patch("/:id", (req, res) => {
  const { name, email } = req.body;
  res.json({ id: req.params.id, name, email, updated: true });
});
```

Commite : `feat(api): add PATCH /users/:id route`

```bash
git switch main
git merge --no-ff feature/patch-user -m "feat(api): merge patch user feature"
git log --oneline --graph
# → Commit de merge explicite, historique non-linéaire
```

**Question** : Dans quel cas préfères-tu `--no-ff` ? Quand préfères-tu le fast-forward ?

---

## Exercice 2 – Squash merge : feature bruyante → 1 commit propre

### Ce que tu dois faire

```bash
git switch -c feature/auth-refactor
```

Fais **4 commits progressifs** sur `src/auth.js` :

```bash
# Commit 1 : améliore hashPassword
# Remplace sha256 par sha512 dans hashPassword
git commit -m "WIP: try sha512"

# Commit 2 : améliore generateToken (ajoute expiry)
# Dans generateToken, ajoute expiry = Date.now() + 3600000 dans le payload
git commit -m "WIP: add expiry to token"

# Commit 3 : améliore verifyToken (vérifie expiry)
# Dans verifyToken, extrait et vérifie que expiry > Date.now()
git commit -m "WIP: check token expiry"

# Commit 4 : nettoyage commentaires
git commit -m "fix: cleanup"
```

Maintenant merge avec squash :

```bash
git switch main
git merge --squash feature/auth-refactor
git status
# → Les modifications sont en staging mais PAS encore commitées

git commit -m "feat(auth): improve hashing and add token expiry"
git log --oneline
# → 1 seul commit propre dans main ✅
```

**Résultat attendu** : `src/auth.js` contient toutes les améliorations mais l'historique de `main` ne montre qu'un seul commit propre.

---

## Exercice 3 – Rebase avant merge : historique linéaire propre

### Ce que tu dois faire

**Étape 1** – Simuler des commits sur `main` pendant qu'une feature est en cours :

```bash
git switch -c feature/posts-api
```

Dans `src/api.js`, crée un nouveau fichier `src/posts.js` :

```js
const express = require("express");
const router = express.Router();
const db = require("./db");

router.get("/", (req, res) => {
  res.json({ posts: db.posts.findAll() });
});

router.post("/", (req, res) => {
  const { title, content, userId } = req.body;
  if (!title || !userId) {
    return res.status(400).json({ error: "title and userId required" });
  }
  const post = db.posts.create({ title, content, userId });
  res.status(201).json(post);
});

module.exports = router;
```

Commite : `feat(posts): add posts API`

**Étape 2** – Pendant ce temps, quelqu'un pousse sur `main` :

```bash
git switch main
echo "# API Documentation" > API.md
echo "" >> API.md
echo "## Endpoints" >> API.md
echo "- GET /users" >> API.md
echo "- POST /users" >> API.md
git add API.md && git commit -m "docs: add API documentation"
```

**Étape 3** – Rebase la feature sur le nouveau `main` :

```bash
git switch feature/posts-api
git rebase main
# → Rejoue le commit de la feature par-dessus le commit de doc

git log --oneline --graph
# → Historique linéaire : doc commit + posts commit ✅

git switch main
git merge feature/posts-api
# → Fast-forward automatique car rebase fait déjà le travail ✅
```

**Compare** l'historique obtenu avec un merge direct (sans rebase).

---

## Exercice 4 – Git Flow complet : feature + release + hotfix

### Ce que tu dois faire

**Feature :**

```bash
git switch -c feature/user-pagination
```

Dans `src/api.js`, modifie la route `GET /` pour supporter la pagination :

```js
router.get("/", (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const users = db.users.findAll();
  const start = (page - 1) * limit;
  res.json({
    users: users.slice(start, start + limit),
    total: users.length,
    page,
    totalPages: Math.ceil(users.length / limit),
  });
});
```

Commite : `feat(users): add pagination support`

```bash
git switch main
git merge --no-ff feature/user-pagination -m "feat: merge user pagination"
git branch -d feature/user-pagination
```

**Release :**

```bash
git switch -c release/2.0.0
```

Mets à jour `CHANGELOG.md` :

```markdown
## [2.0.0] – 2026-03-01
### Added
- DELETE /users/:id
- PATCH /users/:id
- Pagination sur GET /users
- API Posts
### Changed
- Authentification améliorée (sha512, token expiry)
```

Commite : `chore(release): prepare v2.0.0`

```bash
git switch main
git merge --no-ff release/2.0.0 -m "chore: release v2.0.0"
git tag -a v2.0.0 -m "Release v2.0.0 – Pagination + Posts API"
git branch -d release/2.0.0
```

**Hotfix (urgent !)** :

```bash
git switch -c hotfix/fix-auth-crash main
```

Dans `src/auth.js`, corrige `verifyToken` pour ne pas crasher sur un token mal formé :

```js
function verifyToken(token) {
  if (!token || typeof token !== "string") return { valid: false };
  try {
    const decoded = Buffer.from(token, "base64").toString("utf8");
    const [userId] = decoded.split(":");
    if (!userId) return { valid: false };
    return { valid: true, userId: parseInt(userId) };
  } catch {
    return { valid: false };
  }
}
```

Commite : `fix(auth): prevent crash on malformed token`

```bash
git switch main
git merge --no-ff hotfix/fix-auth-crash -m "fix: merge auth crash hotfix"
git tag -a v2.0.1 -m "Hotfix v2.0.1 – Fix auth crash"
git branch -d hotfix/fix-auth-crash
```

**Résultat final :**

```bash
git log --graph --oneline --all
# → Historique propre avec commits de merge explicites, tags v2.0.0 et v2.0.1
```

---

## Exercice 5 – Nettoyage des branches obsolètes

```bash
# Lister toutes les branches déjà mergées dans main
git branch --merged main

# Supprimer toutes les branches mergées d'un coup (sauf main)
git branch --merged main | grep -v "^\* main" | xargs git branch -d

# Voir les branches NON mergées
git branch --no-merged main

# Vérifier que tout est propre
git branch -a
```

---

## Points de validation

- [ ] Exercice 1 : tu vois la différence dans `git log --graph` entre ff et no-ff
- [ ] Exercice 2 : `git log --oneline main` montre 1 commit propre pour la feature auth
- [ ] Exercice 3 : l'historique de `main` est linéaire après rebase + merge
- [ ] Exercice 4 : `git tag` affiche `v2.0.0` et `v2.0.1`, le log montre les commits de merge
- [ ] Exercice 5 : `git branch` n'affiche que `main`

## Commandes de référence

```bash
git merge --ff-only feature/X       # refuse si non fast-forward
git merge --no-ff feature/X         # force un commit de merge
git merge --squash feature/X        # écrase tous les commits en staging
git rebase main                     # rejoue les commits sur main
git branch --merged main            # branches déjà intégrées
git branch --no-merged main         # branches pas encore intégrées
```
