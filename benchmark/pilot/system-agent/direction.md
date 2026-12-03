# Direction artistique — Atelier Fer & Encre

Variante système · spécimen d'imprimeur · 3 décembre 2026
Brief source : `benchmark/tasks/01-letterpress.md`.

---

## 0. Cadre (G0)

- **Utilisateur** : chargée de fabrication en maison d'édition, chargé de programmation en institution culturelle, particulier qui commande un faire-part. Il compare trois à cinq ateliers, souvent sur téléphone, sans lire tout.
- **Tâche** : comprendre que l'atelier compose et presse lui-même ; juger le niveau par des travaux nommés ; écrire un courriel avec un projet.
- **Contexte** : recherche de prestataire ; méfiance envers la page « moderne » qui masque l'absence de savoir-faire ; décision de confiance, pas d'achat impulsif.
- **Contraintes dures** : page statique, aucun asset, aucune police distante, aucun script, contenu imposé, lisible en niveaux de gris, 3 fichiers.
- **Succès observables** : catégorie identifiable en trois secondes ; parcours comprendre → travaux → contact sans détour ; aucun débordement à 390/768/1440 ; contrastes mesurés, pas supposés.
- **Hors périmètre** : devis en ligne, formulaire, blog, gestion de commande, mentions légales réelles.

**Plan de preuve de ce run** : contrastes calculés hors navigateur, inspection statique du HTML/CSS, vérification du contenu imposé. Aucune capture, aucun axe, aucune mesure d'overflow : le navigateur n'est pas autorisé sur cette variante (voir §8).

---

## 1. Thèse

> Pour une maison d'édition ou une institution qui doit confier un tirage, Atelier Fer & Encre est un **spécimen d'imprimeur** — la preuve du geste par la composition elle-même — dans un registre **calme et technique**, avec **une colonne d'apparat et deux encres**, sans carte flottante, sans dégradé ni accent décoratif.

Testable : si une capture montre un hero centré, une carte à coins arrondis, une ombre ou un troisième accent, la thèse est contredite.

---

## 2. Trois territoires

Références : la tradition typographique du livre et du spécimen de fonderie (page de titre, justification, filets, appareil de marges). **Aucune capture dans ce run** : ces références sont citées comme sources d'idées, pas comme preuves. Limite assumée.

### Territoire A — « Épreuve au fer »

Thèse : la page est une épreuve de presse annotée, avec son ticket de travail et ses repères.
Typographie : une famille, corps variés, chiffres tabulaires, annotations en petites capitales.
Couleur : encre noire sur papier, un repère de contrôle en rouge ; niveaux de gris seulement.
Composition : grille de contrôle, marges annotées, blocs de données alignés comme un bon de commande.
Matière : filets, croix de repérage, barre de contrôle des encres ; aucun arrondi, aucune ombre.
Mouvement : aucun.
Voix : carnet d'atelier, à la première personne du pluriel, vocabulaire de presse.
Pourquoi ça sert ce projet : signal « imprimé » immédiat, crédibilité technique auprès des éditeurs.
Risques : l'appareil de contrôle devient un jeu d'icônes décoratives — exactement ce que le brief interdit ; le client n'est pas imprimeur, il lit une épreuve de contrôle, pas une promesse.
Coût : moyen (beaucoup de petits éléments à régler).

### Territoire B — « La casse »

Thèse : la page est un casier de caractères — une grille de compartiments inégaux.
Typographie : corps mélangés remplissant les compartiments, casse comme principe de composition.
Couleur : bois et métal, deux valeurs.
Composition : grille asymétrique de cases de tailles différentes ; navigation par tiroirs.
Matière : bordures épaisses, compartiments.
Mouvement : déplacement de tiroirs (sans script, impossible : à abandonner).
Voix : vocabulaire de la casse et du rangement.
Pourquoi ça sert ce projet : mémorable, très éloigné du SaaS.
Risques : c'est une grille de cartes déguisée en bento ; la hiérarchie de lecture casse ; à 390 la signature meurt en pile de blocs. La différenciation repose sur un gadget de mise en page, pas sur un contenu.
Coût : élevé pour un résultat qui s'effondre au mobile.

### Territoire C — « Spécimen d'imprimeur »

Thèse : la page est le spécimen que l'atelier envoie pour se faire commander — un document de vente réel de l'imprimerie.
Typographie : une seule famille humaniste (Palatino et ses substituts système) ; la hiérarchie se fait par corps, casse, italique et blanc — jamais par la graisse.
Couleur : encre noire et vermillon ; le vermillon ne marque que l'appareil (foliotage) et le focus.
Composition : colonne d'apparat à gauche (folio, libellé, note), corps à droite sur une mesure fixe ; filets horizontaux à la place des cartes ; données techniques alignées à droite.
Matière : papier chaud, filets d'un pixel, double filet aux deux frontières de livraison, aucun arrondi, aucune ombre.
Mouvement : aucun, sauf la pression d'un pixel à l'appui sur l'action.
Voix : sobre, technique, matérielle ; des formats, des papiers, des passages d'encre, pas d'adjectifs de marque.
Pourquoi ça sert ce projet : le spécimen est exactement l'objet par lequel un atelier de letterpress obtient des commandes ; la page prouve le savoir-faire en le pratiquant. La colonne d'apparat donne une hiérarchie qui survit au niveau de gris et au mobile.
Risques : le spécimen peut devenir précieux et sans action — corrigé par un bloc de commande nu, une adresse courriel réelle et un chemin court.
Coût : faible (typographie système, aucun asset).

---

## 3. Choix

**Territoire C retenu.** Critères pondérés : adéquation à la tâche (le spécimen est l'objet de vente du métier), distinction dans la catégorie (aucune landing page ne se présente comme un document imprimé), faisabilité (zéro asset, polices système, CSS seul), accessibilité (hiérarchie par taille et filets, pas par couleur), cohérence dans le temps (une grammaire, pas une tendance).

- **A rejeté**, bien que son signal « imprimé » soit le plus fort : son appareil de contrôle est de la décoration déguisée en technique, et il parle à l'imprimeur, pas au commanditaire.
- **B rejeté**, bien que sa navigation soit la plus mémorable : c'est une grille de cartes inégales, la lecture séquentielle s'y perd, et la signature disparaît à 390 px.

---

## 4. Trois signatures

### S1 — La colonne d'apparat
Colonne étroite et persistante à gauche (≥ 56 rem) portant folio, libellé court et note ; au-dessous, elle devient une bande de titre au-dessus du contenu, jamais une pile de textes.
- Où : en tête de chacune des quatre bandes.
- Où pas : à l'intérieur des travaux et des étapes (pas de double rail), pas de rail à droite.
- Anti-surutilisation : trois lignes maximum par rail, aucune phrase longue, aucun doublon du titre de section.

### S2 — Le filet réglé
Aucune boîte : les séparations sont des filets d'un pixel, à la largeur du bloc ; le double filet de 3 px marque seulement les deux frontières de livraison (bas du bandeau, haut du colophon).
- Où : entre travaux et entre étapes, sous la fiche, sous la note de commande.
- Où pas : autour de l'action de contact (elle est un aplat, pas une boîte), entre le rail et le corps.
- Anti-surutilisation : un seul filet fort par bloc ; jamais plus de deux filets pour un même élément.

### S3 — Une famille, deux encres
Une seule famille humaniste (Palatino, substituts système) ; hiérarchie par corps, casse, italique et blanc. Deux encres : noire, et vermillon réservé au foliotage, au repère de colophon et au focus.
- Où : partout pour la famille ; vermillon sur 01–04, la croix de repérage, le contour de focus.
- Où pas : vermillon sur du texte courant, un titre, un bouton ; jamais de gras ; jamais de troisième couleur.
- Anti-surutilisation : un seul élément vermillon visible par bande ; le vermillon ne porte aucune hiérarchie.

---

## 5. Charte anti-slop (opposable)

1. Pas de hero centré : l'accroche est composée à gauche dans la colonne d'apparat. — Le centrage est le signal landing page.
2. Pas de trois cartes égales : les travaux sont trois lignes réglées, sans fond ni bordure de boîte. — Trois boîtes égales aplatissent un contenu de poids inégal.
3. Pas de dégradé, pas de flou, pas de verre. — Le papier est plat et l'encre pleine.
4. `border-radius: 0` partout : le papier est coupé au couteau.
5. Aucune ombre portée : rien ne flotte au-dessus de la feuille ; la seule profondeur est la pression d'un pixel à l'appui.
6. Aucune icône décorative : le seul signe non typographique est la croix de repérage du colophon, à 13 px, masquée aux lecteurs d'écran.
7. Aucune image, aucune texture bitmap, aucun emoji.
8. Aucune police distante, aucune graisse simulée : une famille, jamais de `font-weight: 700`.
9. Aucune copy creuse : ni « sur-mesure », ni « passion », ni « excellence » ; des formats, des papiers, des passages.
10. Aucune animation d'entrée, aucun compteur, aucune parallaxe ; la seule transition dure 140 ms et concerne la couleur de l'action.
11. Aucun texte justifié : sur écran, la justification crée des rivières ; composition au fer à gauche.
12. Aucun mode sombre inversé automatiquement : le papier reste le papier (`color-scheme: light` déclaré).
13. Aucun accent porteur de hiérarchie : si le vermillon disparaît, la page reste lisible et ordonnée.

---

## 6. Décisions de tokens

Une valeur n'existe que si elle a un rôle.

| Token | Valeur | Intention |
|---|---|---|
| `--papier` | `#f3eee3` | Papier bouffant chaud ; base unique de surface |
| `--noir` | `#1b1712` | Encre noire dense, jamais `#000` (le noir pur n'existe pas sur papier) |
| `--noir-dilue` | `#57503f` | Encre diluée pour l'appareil et les notes secondaires |
| `--vermillon` | `#9c2e1b` | Seconde passe : folios, repère, focus ; jamais sur du texte long |
| `--filet-clair` | `#b5aa95` | Filet de séparation d'items (1,98:1, décoratif) |
| `--rule-strong` | `--noir` | Filet de frontière de bande et de livraison |
| rayon | `0` | Aucune forme arrondie : papier coupé |
| ombre | aucune | Aucune élévation |
| `--fonte` | Palatino Linotype → Palatino → Book Antiqua → Iowan Old Style → Georgia → Times | Une famille humaniste, chaîne de repli explicite |
| `--display` | `clamp(2.5rem, 6vw, 4rem)` | Accroche : grand corps, interligne 1.02, approche −0.015em |
| `--h2` | `clamp(1.6rem, 3.2vw, 2.35rem)` | Titre de bande |
| `--h3` | `clamp(1.3rem, 2.1vw, 1.75rem)` | Titre de travail et verbe d'étape |
| `--body` | `clamp(1.0625rem, 0.35vw + 1rem, 1.125rem)` | Texte courant, interligne 1.65, mesure 62ch |
| `--lead` | `clamp(1.0625rem, 0.5vw + 0.95rem, 1.25rem)` | Chapeau, mesure 46ch |
| `--label` | `0.75rem`, capitales, approche 0.14em | Uniquement libellés courts (≤ 2 mots) |
| `--small` | `0.9375rem` | Données techniques, notes ; casse mixte |
| espace | 4/8/12/16/24/32/48/64/96 px | Une seule échelle, rôles `--pad-x`, `--gutter`, `--bande-y` |
| `--rail` | `clamp(8rem, 14vw, 13rem)` | Largeur de la colonne d'apparat |
| `--page-max` | `76rem` | Largeur de la feuille composée |
| mouvement | 140 ms, `cubic-bezier(.2,.7,.3,1)` | Uniquement couleur de l'action ; désactivé en `prefers-reduced-motion` |
| focus | 2 px vermillon, décalage 3 px | État de première classe, jamais supprimé |

Contrastes mesurés (calcul WCAG, ce run) : encre/papier **15,41:1** ; encre diluée/papier **6,92:1** ; vermillon/papier **6,44:1** ; papier sur aplat d'encre **15,41:1** ; filet clair/papier 1,98:1 (élément décoratif, jamais porteur d'information).

---

## 7. Tests de direction

| Test | Verdict | Preuve |
|---|---|---|
| Logo | Réussi si l'on retire le nom : la page reste un document imprimé (folios, filets, marge). | Inspection statique |
| Trois secondes | Catégorie « imprimé » lisible dès le bandeau (nom, lieu, accroche, fiche technique). | Inspection statique |
| Substitution | Avec le contenu d'un concurrent, la composition tient : la grammaire est indépendante des textes. | Inspection statique |
| Cohérence | Les trois signatures apparaissent dans les quatre bandes. | Inspection statique |
| Accessibilité | Contrastes calculés ; focus défini ; cibles ≥ 44 px ; hiérarchie de titres continue. | §6 + `implementation.md` |
| Contenu | Les textes réels (longueurs du brief) ne cassent pas la composition. | Inspection statique |
| Niveaux de gris | Papier clair, encre foncée, vermillon de luminance basse : la page reste lisible. | Calcul de luminance |

---

## 8. Limites de ce run

- Aucun navigateur, aucune capture, aucun axe : le rendu réel n'est pas prouvé, seulement calculé et inspecté.
- Aucune référence capturée (`slop_study` non exécuté) : les territoires s'appuient sur la tradition typographique, pas sur des artefacts.
- Aucune mesure d'overflow, de zoom 200 %, de reflow à 320 px ni de temps de chargement : déclarés non vérifiés dans `implementation.md`.
- Les données d'atelier (formats, papiers, délais, nombre de passages) sont inventées mais plausibles ; elles sont signalées dans `implementation.md`.
