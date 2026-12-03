# Implémentation — Atelier Fer & Encre

Variante système · `benchmark/pilot/system-agent/` · 3 décembre 2026
Direction : `direction.md` (thèse « Spécimen d'imprimeur »).

---

## 1. Fichiers

| Fichier | Rôle | Poids |
|---|---|---|
| `index.html` | Structure sémantique, contenu français du brief, `mailto:` | 7 906 octets |
| `styles.css` | Tokens, layout, états ; aucune dépendance | 14 241 octets |
| `direction.md` | Thèse, territoires, signatures, interdits, tokens | — |
| `implementation.md` | Ce mapping | — |

Aucun script, aucune image, aucune police distante, aucune requête réseau. La page s'ouvre par double-clic (`file://`) sans serveur.

---

## 2. Mapping décisions → HTML/CSS

| Décision (direction.md) | Implémentation | Écart |
|---|---|---|
| Thèse « spécimen » | Quatre bandes foliotées 01–04, fiche technique, colophon | non |
| S1 — Colonne d'apparat | `.rail` (folio, libellé, note) ; `position: sticky` ≥ 56 rem ; bande de titre < 56 rem | non |
| S2 — Filet réglé | `border-top: 1px solid var(--rule-strong)` sur `.bande` ; `border-bottom` sur chaque item ; `3px double` aux deux frontières (`.entete`, `.colophon`) ; `border-top: 0` sur la première bande | non |
| S3 — Une famille, deux encres | `--fonte` unique ; `--accent` sur `.rail__folio`, `.repere`, `:focus-visible` uniquement | non |
| Accroche composée à gauche | `.intro .corps` en grille dès 80 rem (titre / chapeau) ; aucun centrage | non |
| Deux passes d'encre | Aplat d'encre pour l'action, vermillon pour l'appareil | non |
| Hiérarchie par corps, jamais par graisse | `font-weight: 400` sur `h1,h2,h3` ; aucun `font-weight` > 400 dans la feuille | non |
| Vocabulaire d'atelier | Colonne, casse, forme, mobilier, bon à tirer, gâche non utilisée | non |
| Contenu imposé | Reproduit verbatim (vérifié §7) | non |
| Sans JS obligatoire | Aucun `<script>` ; liens natifs (`#`, `mailto:`) | non |

### Structure sémantique

- `header` (banner implicite) → `nav aria-label="Sommaire de la page"` (3 liens).
- `main#contenu[tabindex="-1"]` → 4 `section[aria-labelledby]`.
- Titres : **1 `h1`**, **3 `h2`**, **6 `h3`** — hiérarchie continue, aucun saut.
- Travaux et étapes : `<ol role="list">` (ordre réel), `list-style: none` compensé par `role="list"` (VoiceOver/Safari).
- Fiche technique : `<dl>` avec `<div>` d'encombrement — données, pas décoration.
- `footer` (contentinfo) avec colophon et mention.
- Les libellés de rail sont des `<p>`, pas des titres : ils ne polluent pas le plan de titres.

---

## 3. Tokens (source unique : `:root`)

| Sémantique | Primitif | Rôle |
|---|---|---|
| `--surface` | `--papier #f3eee3` | Fond unique, papier |
| `--text` | `--noir #1b1712` | Texte, aplats, filets forts |
| `--text-muted` | `--noir-dilue #57503f` | Appareil, clients, données |
| `--accent` | `--vermillon #9c2e1b` | Folios, repère de colophon, focus |
| `--rule` | `--filet-clair #b5aa95` | Filet d'item |
| `--rule-strong` | `--noir` | Frontière de bande, double filet |
| `--focus` | `--vermillon` | Contour `:focus-visible` |
| `--surface-press` | `#2a241b` | Aplat enfoncé au survol de l'action |

Types : `--display clamp(2.5rem,6vw,4rem)` · `--h2 clamp(1.6rem,3.2vw,2.35rem)` · `--h3 clamp(1.3rem,2.1vw,1.75rem)` · `--body clamp(1.0625rem,0.35vw+1rem,1.125rem)` · `--lead` · `--label 0.75rem/0.14em` · `--small 0.9375rem`.
Espace : `--es-1…--es-7` (4→48 px) + rôles `--pad-x`, `--gutter`, `--bande-y`, `--rail`, `--page-max`.
Forme : `border-radius` n'apparaît **nulle part** ; `box-shadow`, `text-shadow`, `filter` : zéro occurrence.
Mouvement : `--dur 140ms`, `--ease cubic-bezier(.2,.7,.3,1)`.

**Couverture vérifiée** : 41 variables définies, 41 utilisées, 0 non définie, 0 orpheline.

---

## 4. Composants et états

| Composant | Anatomie | États implémentés | Accessibilité |
|---|---|---|---|
| `.entete` | marque (`&` italique), lieu, sommaire | repos | `header`, `nav` étiqueté |
| `.sommaire a` | 3 liens courts | repos, hover (soulignement), focus-visible (contour) | cible 44 px, ordre de tabulation = ordre visuel |
| `.saut` | lien d'évitement | hors écran au repos, visible au focus (contour papier) | premier élément focalisable |
| `.rail` | folio + libellé + note | repos, sticky ≥ 56 rem | lecture linéaire, pas de titre |
| `.fiche` | `dl` 4 items | repos | `dt`/`dd` natifs |
| `.travail` | numéro, titre, client, phrase, données | repos | `ol`, `h3` par item |
| `.etape` | numéro, verbe, explication | repos | `ol`, `h3` par étape |
| `.action` | aplat d'encre, courriel | repos, hover (fond `--surface-press` + soulignement), focus-visible, active (pression 1 px) | nom accessible = courriel précédé de « Écrire à l'atelier : » (`.sr-only`) |
| `.lien` | renvoi « Voir les travaux » | repos, hover (soulignement épaissi), focus-visible | cible 44 px |
| `.repere` | croix CSS 13 px | — | `aria-hidden="true"` |

États **non applicables** et assumés : chargement, erreur, succès, vide, désactivé — la page ne contient ni formulaire ni action asynchrone. Aucun état n'est simulé.

---

## 5. Contrastes mesurés

Calcul WCAG 2.x sur les valeurs réellement lues dans `styles.css` :

| Paire | Ratio | Usage | Exigence |
|---|---|---|---|
| encre `#1b1712` / papier `#f3eee3` | **15,41:1** | texte courant, titres | AA/AAA texte ✓ |
| encre diluée `#57503f` / papier | **6,92:1** | appareil, clients, données | AA texte ✓ |
| vermillon `#9c2e1b` / papier | **6,44:1** | folios, contour de focus | AA texte ✓ ; 1.4.11 (3:1) ✓ |
| papier / aplat d'encre | **15,41:1** | action | AA texte ✓ |
| papier / aplat enfoncé `#2a241b` | **13,28:1** | survol de l'action | AA texte ✓ |
| filet clair `#b5aa95` / papier | 1,98:1 | séparation décorative | aucun texte, aucune frontière de contrôle — **jamais porteur d'information** |

Aucun état n'abaisse un contraste : le survol ne modifie pas la couleur du texte, le focus ajoute un contour, le gris reste au-dessus de 4,5:1.

---

## 6. Responsive

| Format | Grille | Accroche | h2 | Texte | Colonne | Rail |
|---|---|---|---|---|---|---|
| 390 | 1 colonne, rail en bande | 40 px | 25,6 px | 17 px | 350 px | bande de titre |
| 768 | 1 colonne, rail en bande | 46,1 px | 25,6 px | 18 px | 692 px | bande de titre |
| 1440 | rail 202 px + colonne 830 px | 64 px | 37,6 px | 18 px | 830 px | colonne + sticky |

Ruptures : `56rem` (896 px, rail en colonne), `64rem` (1 024 px, travaux et étapes en trois colonnes), `80rem` (1 280 px, accroche et chapeau côte à côte). Les trois formats exigés sont couverts ; **320 px n'est pas un format testé**, seulement argumenté (voir §8).

Garde-fous anti-débordement, vérifiés dans la feuille : aucune largeur fixe au-delà de 13 px ; `min-width: 0` sur `.corps` et `.travail__bloc` ; `max-width: 100%` sur l'action ; `overflow-wrap: break-word` sur le courriel ; aucun `100vw`, aucune marge négative, aucun `position: absolute` hors lien d'évitement.

---

## 7. Vérifications exécutées (hors navigateur)

Commandes PowerShell exécutées dans ce run ; résultats consignés.

1. **Structure** : `h1` = 1, `h2` = 3, `h3` = 6, `lang="fr"`, `doctype`, `main#contenu` — conformes.
2. **Interdits** — occurrences nulles : `<script`, `<img`, `<iframe`, `<object`, `<embed`, `<video`, `<audio`, `<picture`, `@import`, `url(`, `http://`, `https://`, `font-weight: bold|500-900`, `box-shadow`, `text-shadow`, `border-radius` non nul, `100vw`, `filter:`.
3. **Liens** : `#contenu`, `#travaux` ×2, `#methode`, `#contact`, `mailto:atelier@fer-encre.example`, `styles.css`. Toutes les ancres résolvent vers un `id` existant. Aucune référence externe.
4. **Contenu imposé** — chaînes présentes : « Atelier Fer & Encre », « La lettre », « comme matière. », les trois titres, « Éditions du Rhône », « Musée de l'Imprimerie », « Maison Verne », « composer, presser, relire », « atelier@fer-encre.example », « atelier fictif pour un benchmark », « Lyon ».
5. **Plan de titres extrait** : La lettre comme matière. / Trois tirages / Cartographie des plis / Le silence des presses / Papier de service / Composer, presser, relire. / Composer / Presser / Relire / Prendre commande.
6. **`aria-labelledby`** : les 4 cibles existent.
7. **Tokens** : 0 utilisée non définie, 0 orpheline ; 41/41.
8. **Équilibre des balises** : `section` 4, `div` 24, `p` 42, `a` 6, `li` 9, `ol` 2, `ul` 1, `span` 7, `h1/h2/h3` 1/3/6 — ouvrantes = fermantes.
9. **Classes** : les 24 classes du HTML ont une règle CSS (seule fausse alerte du script : `.intro__suite`, déclarée via `.intro__texte .intro__suite`).
10. **Contrastes** : six paires calculées (§5).
11. **Poids** : 22 147 octets au total, aucune requête.

Aucun test de rendu, de débordement réel, d'axe, de zoom ou de clavier automatisé n'a été exécuté : voir §8. Ces vérifications statiques ne valent pas preuve de rendu.

---

## 8. Écarts assumés et limites

| Écart / limite | Raison | Impact sur la thèse |
|---|---|---|
| Aucune capture, aucun axe, aucun test 390/768/1440 réel | Navigateur interdit sur cette variante | Le rendu est **calculé, pas prouvé** ; un défaut visuel reste possible |
| Texte non justifié | Sur écran, la justification crée des rivières sans césure fine | La composition reste au fer à gauche — geste d'atelier, pas défaut |
| Accroche en deux lignes manuelles ≥ 56 rem | Composition voulue « La lettre / comme matière. » | Signature conservée ; en dessous, retour à un flux naturel |
| Colonne d'apparat repliée en bande à 768 | Rail de 128 px trop étroit pour la fiche et la note | Direction conservée par la bande, les filets et le folio |
| Mode sombre non fourni | Interdit n° 12 : le papier reste le papier | Aucune inversion ; `color-scheme: light` déclaré |
| 320 px non testé | Trois formats imposés seulement ; garde-fous statiques | Risque résiduel de débordement du courriel à 320 en zoom 200 % |
| Données d'atelier inventées | Aucun contenu réel fourni au-delà du brief | Formats, papiers, gravures et délais sont plausibles et signalés ici |
| Croix de repérage | Seul signe non typographique, 13 px, décoratif et masqué | Justifiée par le colophon d'imprimerie ; à retirer si jugée ornementale |

### Contenu ajouté (non imposé par le brief)

Tout le reste du texte est rédigé pour ce run et **clairement séparable du contenu imposé** : paragraphe de présentation, paragraphe d'approche, phrases des trois travaux, textes des trois étapes, fiche technique (plomb et bois, presse à plat, 50 à 1 200, bouffant et vélin), données par travail (10/14, 12/16, 9/11 ; grammages ; passages), délai de trois jours ouvrés, colophon. Aucune donnée personnelle réelle, aucune adresse, aucun téléphone.

---

## 9. Journal de build

- Fichiers : `index.html`, `styles.css`, `direction.md`, `implementation.md` — aucun autre fichier modifié.
- Décisions : colonne d'apparat sticky, filets en place de cartes, une famille, vermillon réservé à l'appareil, action en aplat d'encre.
- Reste à faire : capture 390/768/1440, audit axe, test clavier réel, zoom 200 %, mesure d'overflow, décision sur la croix de repérage.
