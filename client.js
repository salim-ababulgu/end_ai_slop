window.__ModuleLoader__.load({
  id: '@salim-ababulgu/end-ai-slop',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'end-ai-slop'
    // @catalog:start
    const CATALOG = {"name":"End AI Slop","version":"0.1.0","updated":"2026-12-03","tagline":"Un système de compétences pour concevoir avec des preuves, une direction et une vérification réelle.","principles":[{"title":"La preuve avant l'opinion","body":"Une capture, un DOM, une mesure calculée ou un artefact daté. Sans preuve, une affirmation est une hypothèse et doit être étiquetée comme telle."},{"title":"La direction avant les composants","body":"Une thèse, trois territoires, une décision, une charte anti-slop. Les tokens et les cartes viennent après l'intention, jamais avant."},{"title":"Vérifier avant de livrer","body":"Le rendu réel, les parcours, le responsive et l'accessibilité se prouvent dans un navigateur. Un fichier de skill chargé n'est pas une preuve."}],"phases":[{"id":"frame","index":"01","title":"Cadrer","intent":"Problème, utilisateur, contraintes, plan de preuves."},{"id":"analyse","index":"02","title":"Analyser","intent":"Chaque référence séparément, avec des artefacts."},{"id":"synthesize","index":"03","title":"Synthétiser","intent":"Comparer, trianguler, trancher sans moyenner."},{"id":"direction","index":"04","title":"Diriger","intent":"Une direction spécifique et une voix."},{"id":"system","index":"05","title":"Systématiser","intent":"Tokens, composants, états et gouvernance."},{"id":"build","index":"06","title":"Implémenter","intent":"Construire fidèlement, avec des états réels."},{"id":"verify","index":"07","title":"Vérifier","intent":"Captures, accessibilité, critique, corrections."},{"id":"learn","index":"08","title":"Apprendre","intent":"Versionner les connaissances et prouver l'intégrité."}],"modules":[{"name":"end-ai-slop","title":"Orchestrateur","phase":"frame","summary":"Route la tâche, impose les preuves et les portes de sortie.","loadWhen":"Toujours, au début d'une tâche de conception, de refonte ou d'audit.","tools":[],"status":"core","description":"Orchestrateur du système de conception web End AI Slop. À charger au début de toute tâche de design, refonte, audit, design system ou étude de références. Route la tâche vers les modules spécialisés, impose la preuve avant l'affirmation, la direction avant les composants et la vérification navigateur avant livraison.","whenToUse":"Toute demande de conception, refonte, analyse de référence, audit UX/accessibilité, design system ou vérification visuelle."},{"name":"reference-forensics","title":"Forensique des références","phase":"analyse","summary":"Transforme des URLs en captures, DOM, faits calculés et fiches vérifiables.","loadWhen":"Dès qu'une page doit être étudiée, citée ou comparée.","tools":["slop_study","slop_knowledge"],"status":"core","description":"Transformer des pages web en preuves inspectables plutôt qu'en impressions. Capture reproductible, lecture du DOM et des faits calculés, parcours, limites explicites, fiche d'évidence par référence. À charger dès qu'une URL doit être étudiée, citée ou comparée.","whenToUse":"Étude d'une ou plusieurs références web, audit d'une page existante, constitution d'un portfolio de références avant une direction artistique."},{"name":"visual-design-analysis","title":"Analyse visuelle","phase":"analyse","summary":"Décompose typographie, couleur, composition, espace, forme et mouvement.","loadWhen":"Après capture, pour interpréter les faits visuels d'une référence.","tools":["slop_study"],"status":"core","description":"Analyser la grammaire visuelle d'une interface à partir de faits calculés et de captures, sans jugement décoratif vague. Typographie, couleur, composition, espace, forme, imagerie, matière et mouvement, avec mesures, contrastes et vocabulaire partageable. À charger après une capture de référence ou avant une décision de tokens.","whenToUse":"Interpréter des captures et faits visuels, diagnostiquer un rendu générique, préparer une direction artistique ou un design system."},{"name":"ux-journey-forensics","title":"Forensique des parcours","phase":"analyse","summary":"Reconstruit tâches, états, feedback, friction et parcours clavier.","loadWhen":"Quand la référence est un produit, un flux ou une interface interactive.","tools":["slop_study"],"status":"core","description":"Reconstruire les parcours et interactions réels d'une interface, pas seulement son apparence. Cartographie des tâches, inventaire des états, captures d'étapes, feedback, erreurs, charge cognitive, clavier et responsive. À charger pour toute référence ou interface interactive, avant une refonte de flux ou un audit UX.","whenToUse":"Analyser un produit ou un flux, préparer une refonte, vérifier un parcours utilisateur, documenter les états d'une interface."},{"name":"cross-reference-synthesis","title":"Synthèse croisée","phase":"synthesize","summary":"Compare plusieurs références, distingue conventions et signatures, tranche les tensions.","loadWhen":"Dès qu'il y a au moins deux références ou plusieurs observations.","tools":["slop_knowledge"],"status":"core","description":"Comparer plusieurs références sans les moyenner. Matrice de comparaison, invariants, signatures, tensions, triangulation des preuves et décision argumentée avec alternatives rejetées. À charger dès qu'il y a au moins deux références ou plusieurs observations à synthétiser.","whenToUse":"Synthèse de plusieurs références, choix entre plusieurs directions, arbitrage de patterns contradictoires, revue d'un moodboard."},{"name":"art-direction","title":"Direction artistique","phase":"direction","summary":"Définit la thèse, trois territoires, les signes distinctifs et les interdits.","loadWhen":"Avant toute décision de tokens, de composants ou de layout.","tools":["slop_knowledge"],"status":"core","description":"Choisir et tenir une direction artistique spécifique au lieu d'assembler des tendances. Thèse, trois territoires distincts, signes signature, charte anti-slop, interdits et critères de dérive. À charger avant toute décision de tokens, de composants ou de mise en page.","whenToUse":"Nouveau projet, refonte, création d'une identité d'interface, choix entre plusieurs pistes visuelles, correction d'un rendu générique."},{"name":"content-and-microcopy","title":"Contenu et microcopy","phase":"direction","summary":"Aligne hiérarchie de message, voix, CTA et états sur la direction.","loadWhen":"Quand le texte porte l'interface ou que le rendu sent le remplissage générique.","tools":[],"status":"support","description":"Aligner le contenu et la microcopy sur la direction et l'usage. Hiérarchie de message, voix, titres, CTA, erreurs, états vides, chargement et localisation, avec chasse aux formules génériques. À charger pendant la direction et avant d'implémenter des écrans textuels.","whenToUse":"Rédiger ou réviser une interface, corriger un ton générique, concevoir des états d'erreur ou vides, préparer une localisation."},{"name":"design-system-engineering","title":"Ingénierie du design system","phase":"system","summary":"Traduit la direction en tokens, composants, états et règles de cohérence.","loadWhen":"Après validation de la direction, avant l'implémentation.","tools":[],"status":"core","description":"Traduire une direction artistique en système cohérent et implémentable. Tokens primitifs et sémantiques, échelle typographique fluide, espace, couleur, formes, motion, composants, états, thèmes et gouvernance. À charger après validation de la direction et avant l'implémentation.","whenToUse":"Créer ou refondre un design system, définir des tokens, harmoniser des composants, préparer un thème clair/sombre, corriger une incohérence d'interface."},{"name":"frontend-implementation","title":"Implémentation frontend","phase":"build","summary":"Implémente fidèlement avec HTML sémantique, responsive, états et performance.","loadWhen":"Dès qu'on écrit ou modifie l'interface réelle.","tools":["slop_visual_diff","slop_study"],"status":"core","description":"Implémenter fidèlement une direction et un design system dans la stack réelle du projet. Découverte de la stack, HTML sémantique, responsive, états, performance, accessibilité et traçabilité des écarts. À charger dès qu'on écrit ou modifie l'interface.","whenToUse":"Coder un écran, intégrer une maquette, corriger un rendu, refondre un composant, brancher un design system."},{"name":"visual-regression-lab","title":"Régression visuelle","phase":"verify","summary":"Capture des matrices viewports/états, compare les pixels et documente les écarts.","loadWhen":"Après une implémentation ou avant une refonte visuelle.","tools":["slop_visual_diff","slop_study"],"status":"core","description":"Prouver qu'une interface n'a pas régressé et qu'elle tient à tous les formats. Matrice viewports/états/thèmes, captures reproductibles, comparaison pixel, seuils explicites, revue des diffs et gestion des baselines. À charger après une implémentation ou avant/après une refonte.","whenToUse":"Vérifier un rendu, comparer avant/après, valider responsive et thèmes, mettre en place des tests visuels."},{"name":"ux-accessibility-audit","title":"Audit UX et accessibilité","phase":"verify","summary":"Vérifie WCAG 2.2 AA, clavier, contrastes, cibles, mouvement et parcours.","loadWhen":"Avant livraison ou après tout changement d'interaction.","tools":["slop_study"],"status":"core","description":"Auditer l'ergonomie et l'accessibilité réelles d'une interface, avec WCAG 2.2 AA comme plancher. Analyse automatique, clavier, focus, contrastes, cibles, zoom, mouvement, lecteur d'écran, erreurs et parcours, classés par sévérité avec preuves. À charger avant livraison ou après tout changement d'interaction.","whenToUse":"Audit accessibilité, revue UX avant mise en production, vérification clavier/contraste/mobile, correction d'un bloqueur d'usage."},{"name":"design-critique","title":"Critique de design","phase":"verify","summary":"Revue adversariale notée : intention, distinction, craft, usage, résilience.","loadWhen":"Aux jalons de direction et avant livraison.","tools":["slop_study","slop_visual_diff"],"status":"core","description":"Revue adversariale d'une interface contre son intention, ses références et ses preuves. Grille notée, détecteur de slop, tests logo/substitution/grayscale/mobile/clavier, findings P0–P3 et porte de livraison. À charger aux jalons de direction et avant toute livraison.","whenToUse":"Revue de design avant livraison, arbitrage d'une direction, diagnostic d'un rendu générique, validation d'une refonte."},{"name":"design-knowledge-engine","title":"Moteur de connaissances","phase":"learn","summary":"Distille, versionne, relie et maintient les connaissances réutilisables.","loadWhen":"Avant une nouvelle tâche (lecture) et après une étude (écriture).","tools":["slop_knowledge"],"status":"core","description":"Faire croître une connaissance de design réutilisable, versionnée et reliée à des preuves. Lecture avant conception, distillation observation-pattern-principe, niveaux de confiance, portée, révisions, contradictions et maintenance. À charger avant une nouvelle tâche et après chaque étude.","whenToUse":"Capitaliser après une étude, préparer une nouvelle conception, arbitrer des connaissances contradictoires, maintenir la base de connaissances."},{"name":"skill-integrity","title":"Intégrité des skills","phase":"learn","summary":"Prouve ce qui est chargé, exécuté, appliqué et vérifié ; expose les limites.","loadWhen":"Au démarrage, après installation et avant de conclure une tâche.","tools":["slop_doctor","slop_gate"],"status":"core","description":"Vérifier qu'un skill est réellement installé, chargé, utilisé et appliqué, au lieu de le supposer. Chaîne de preuves, détection des étapes sautées, capacités indisponibles, rapports honnêtes et procédure de réparation. À charger au démarrage, après installation et avant de conclure une tâche.","whenToUse":"Vérifier l'installation du système End AI Slop, auditer une session, diagnostiquer un skill qui ne se déclenche pas, préparer un rapport de livraison."}],"tools":[{"name":"slop_study","label":"Étude navigateur","purpose":"Captures, DOM, ARIA, faits typo/couleur/layout, axe, parcours.","requires":"playwright-core + Edge/Chrome + axe-core","status":"verified-local"},{"name":"slop_knowledge","label":"Base de connaissances","purpose":"Fiches versionnées, requêtes, révisions, preuves liées.","requires":"aucune dépendance","status":"verified-local"},{"name":"slop_visual_diff","label":"Comparaison visuelle","purpose":"Captures reproductibles et diff pixel avec image de diff.","requires":"playwright-core + pngjs + pixelmatch","status":"verified-local"},{"name":"slop_gate","label":"Porte de qualité","purpose":"Vérifie qu'un rapport de qualité ne déclare pas un travail sans preuve.","requires":"aucune dépendance","status":"verified-local"},{"name":"slop_doctor","label":"Intégrité","purpose":"Skills, outils, dépendances, navigateur, base de connaissances.","requires":"aucune dépendance","status":"verified-local"}],"capabilities":[{"id":"C01","label":"Recevoir plusieurs URLs","how":"slop_study accepte 1 à 5 URLs, avec artefacts séparés.","status":"outillé"},{"id":"C02","label":"Examiner pages et interactions","how":"Playwright + Edge headless, DOM, ARIA, étapes scriptées.","status":"outillé"},{"id":"C03","label":"Enregistrer des observations vérifiables","how":"study.json, captures, hash, fiches reliées à des preuves.","status":"outillé"},{"id":"C04","label":"Analyser chaque référence séparément","how":"Une fiche par URL, pas de fusion prématurée.","status":"outillé"},{"id":"C05","label":"Produire une synthèse argumentée","how":"Matrice, tensions, décision, rejets explicites.","status":"outillé"},{"id":"C06","label":"Conserver les connaissances","how":"slop_knowledge : JSON versionné, confiance, preuves.","status":"outillé"},{"id":"C07","label":"Réutiliser les connaissances","how":"Query avant conception ; skills chargés à la demande.","status":"outillé"},{"id":"C08","label":"Vérifier les résultats réels","how":"Captures, axe, diff pixel, parcours ; jugement humain requis.","status":"partiel"},{"id":"C09","label":"Détecter les étapes non exécutées","how":"slop_gate exige une preuve par étape déclarée terminée.","status":"outillé"},{"id":"C10","label":"Signaler honnêtement les limites","how":"Statuts pass/warn/fail, limites stockées et rapport d'intégrité.","status":"outillé"}],"sources":[{"name":"Playwright","url":"https://github.com/microsoft/playwright","license":"Apache-2.0","decision":"Intégré via playwright-core + Edge système pour les captures et parcours.","commit":"be480cb5"},{"name":"taste-skill","url":"https://github.com/Leonxlnx/taste-skill","license":"MIT","decision":"Méthode adaptée : classification, plan écran par écran, porte multi-largeurs, copy-lint.","commit":"952435f"},{"name":"impeccable","url":"https://github.com/pbakaus/impeccable","license":"Apache-2.0","decision":"Outil seulement : revue notée 0–4 et P0–P3 transposées, CLI non intégrée.","commit":"85c3eeb"},{"name":"UI/UX Pro Max","url":"https://github.com/nextlevelbuilder/ui-ux-pro-max-skill","license":"MIT","decision":"Méthode et taxonomie adaptées ; données non vendorisées.","commit":"9ef93c0"},{"name":"Better Web UI","url":"https://github.com/aladicf/better-web-ui","license":"NOASSERTION","decision":"Rejeté : licence custom, maintenance, aucune capacité exécutable.","commit":"af21dcf"},{"name":"Vercel Agent Skills","url":"https://github.com/vercel-labs/agent-skills","license":"aucune SPDX","decision":"Aucune copie ; structure de règles seulement, via l'amont MIT.","commit":"5a37a63"},{"name":"RCS Frontend Skill","url":"https://github.com/RitvikChunamari/rcs-frontend-skill","license":"MIT","decision":"Méthode adaptée : porte preuve/not_run, contrat d'interaction.","commit":"18663cf"},{"name":"REA","url":"https://github.com/morluto/rea","license":"MIT","decision":"Outil seulement : vocabulaire evidence/couverture/limites réutilisé.","commit":"4630d8a"},{"name":"API Anything","url":"https://github.com/goodnight000/api-anything","license":"MIT","decision":"Outil seulement : hors périmètre d'audit visuel.","commit":"5787947"},{"name":"Web Interface Guidelines","url":"https://github.com/vercel-labs/web-interface-guidelines","license":"MIT","decision":"Grille de revue adaptée, avec attribution.","commit":"434b7f9"},{"name":"Anthropic frontend-design","url":"https://github.com/anthropics/skills","license":"Apache-2.0","decision":"Taxonomie anti-slop et « une seule audace » adaptées, avec attribution.","commit":"6e83444"},{"name":"Digital Accessibility Skill","url":"https://github.com/Gabriel-Dalton/digital-accessibility-skill","license":"MIT","decision":"Méthode WCAG 2.2 et format de constat adaptés.","commit":"8e40300"},{"name":"Design System Skills","url":"https://github.com/dylantarre/design-system-skills","license":"MIT","decision":"Conventions primitive → sémantique → composant adaptées.","commit":"45bddad"},{"name":"Unprompted","url":"https://github.com/mocasus/unprompted","license":"MIT","decision":"Pilote : taxonomie de règles et gate de livraison, non intégré.","commit":"10cd954"}]}
    // @catalog:end

    const LOCALES = {
      en: {
        panel: 'End AI Slop',
        kicker: 'Design intelligence system',
        headA: 'The end of',
        headB: 'generic design.',
        lede: 'A skill system that studies references as evidence, chooses a direction, engineers the system, implements it faithfully, and proves the result in a real browser.',
        contract: 'The contract',
        sequence: 'Sequence',
        modules: 'Modules',
        modulesNote: 'Load the orchestrator first. Load only the modules the task needs.',
        capabilities: 'Mission capabilities',
        sources: 'Audited sources',
        actions: 'Start a run',
        actionStudy: 'Study references',
        actionStudyDesc: 'Capture pages, interactions and visual facts, then distill reusable knowledge.',
        actionAudit: 'Audit an interface',
        actionAuditDesc: 'Check journeys, responsiveness, accessibility and visual fidelity against evidence.',
        actionLearn: 'Build a direction',
        actionLearnDesc: 'Turn a brief and references into an art direction and design system.',
        actionDoctor: 'Verify the system',
        actionDoctorDesc: 'Check what is actually installed, loaded, executable and unavailable.',
        copied: 'Prompt copied to the clipboard.',
        copyFailed: 'Could not open a session or copy the prompt.',
        loadWhen: 'Load when',
        tools: 'Tools',
        phase: 'Phase',
        status: 'Status',
        core: 'Core',
        support: 'Support',
        open: 'Open',
        footer: 'This panel is an operational index, not proof of execution. The truth comes from slop_doctor and from slop_study artifacts.',
        verified: 'Verified locally',
        partial: 'Partial',
        manual: 'Manual',
        modulesCount: 'modules',
        sourcesCount: 'sources',
        toolsCount: 'tools',
      },
      fr: {
        panel: 'End AI Slop',
        kicker: 'Système d’intelligence de conception',
        headA: 'La fin du',
        headB: 'design générique.',
        lede: 'Un système de compétences qui étudie les références comme des preuves, choisit une direction, construit le système, implémente fidèlement et vérifie le résultat dans un vrai navigateur.',
        contract: 'Le contrat',
        sequence: 'Séquence',
        modules: 'Modules',
        modulesNote: 'Chargez l’orchestrateur d’abord. Ne chargez que les modules dont la tâche a besoin.',
        capabilities: 'Capacités de la mission',
        sources: 'Sources auditées',
        actions: 'Lancer une session',
        actionStudy: 'Étudier des références',
        actionStudyDesc: 'Capturer pages, interactions et faits visuels, puis distiller des connaissances réutilisables.',
        actionAudit: 'Auditer une interface',
        actionAuditDesc: 'Vérifier parcours, responsive, accessibilité et fidélité visuelle avec des preuves.',
        actionLearn: 'Construire une direction',
        actionLearnDesc: 'Transformer un brief et des références en direction artistique et design system.',
        actionDoctor: 'Vérifier le système',
        actionDoctorDesc: 'Contrôler ce qui est réellement installé, chargé, exécutable et indisponible.',
        copied: 'Prompt copié dans le presse-papiers.',
        copyFailed: 'Impossible d’ouvrir une session ou de copier le prompt.',
        loadWhen: 'Charger quand',
        tools: 'Outils',
        phase: 'Phase',
        status: 'Statut',
        core: 'Cœur',
        support: 'Support',
        open: 'Ouvrir',
        footer: 'Ce panneau est un index opérationnel, pas une preuve d’exécution. La vérité vient de slop_doctor et des artefacts de slop_study.',
        verified: 'Vérifié localement',
        partial: 'Partiel',
        manual: 'Manuel',
        modulesCount: 'modules',
        sourcesCount: 'sources',
        toolsCount: 'outils',
      },
      de: {}, es: {}, ja: {}, pt: {}, ru: {}, zh: {},
    }
    for (const id of Object.keys(LOCALES)) {
      if (id !== 'en' && id !== 'fr') LOCALES[id] = { ...LOCALES.en, ...LOCALES[id] }
    }

    const CSS = `
.eas-root{--eas-ink:var(--dsw-alias-label-primary);--eas-muted:var(--dsw-alias-label-secondary);--eas-line:var(--dsw-alias-border-l1);--eas-strong:var(--dsw-alias-border-l2);--eas-surface:var(--dsw-alias-bg-layer-1);--eas-base:var(--dsw-alias-bg-base);--eas-accent:var(--dsw-alias-brand-primary);--eas-warm:var(--dsw-alias-state-warn-primary);--eas-mono:ui-monospace,"Cascadia Code","SFMono-Regular",Consolas,monospace;--eas-serif:ui-serif,"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;--eas-sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;height:100%;overflow:auto;background:var(--eas-base);color:var(--eas-ink);font-family:var(--eas-sans);-webkit-font-smoothing:antialiased}
.eas-root *{box-sizing:border-box}
.eas-shell{max-width:1180px;margin:0 auto;padding:44px 40px 72px;animation:eas-rise .45s cubic-bezier(.2,.7,.2,1) both}
@keyframes eas-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.eas-shell{animation:none}.eas-root *{transition:none!important}}
.eas-hero{position:relative;padding:0 0 30px;border-bottom:1px solid var(--eas-strong)}
.eas-hero:before{content:"";position:absolute;left:0;top:-44px;width:1px;height:26px;background:var(--eas-accent)}
.eas-hero-top{display:flex;justify-content:space-between;gap:24px;align-items:baseline;font-family:var(--eas-mono);font-size:10.5px;letter-spacing:.13em;text-transform:uppercase;color:var(--eas-muted)}
.eas-kicker{display:inline-flex;align-items:center;gap:10px}
.eas-kicker:before{content:"";width:7px;height:7px;background:var(--eas-accent);display:inline-block}
.eas-version{font-variant-numeric:tabular-nums;white-space:nowrap}
.eas-h1{margin:34px 0 0;font-family:var(--eas-serif);font-weight:400;font-size:clamp(42px,7.4vw,86px);line-height:.93;letter-spacing:-.035em;max-width:980px}
.eas-h1 span{display:block}
.eas-h1 .eas-italic{font-style:italic;letter-spacing:-.045em;margin-left:.06em;color:var(--eas-accent)}
.eas-lede{margin:28px 0 0;max-width:620px;font-size:15px;line-height:1.65;color:var(--eas-muted)}
.eas-hero-meta{display:flex;flex-wrap:wrap;gap:8px 24px;margin-top:26px;font-family:var(--eas-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--eas-muted)}
.eas-hero-meta b{color:var(--eas-ink);font-weight:500}
.eas-section{margin-top:46px}
.eas-section-head{display:grid;grid-template-columns:44px 1fr auto;gap:14px;align-items:baseline;padding-bottom:10px;border-bottom:1px solid var(--eas-strong);margin-bottom:20px}
.eas-section-num{font-family:var(--eas-mono);font-size:10.5px;letter-spacing:.1em;color:var(--eas-accent);padding-top:4px}
.eas-section-title{margin:0;font-family:var(--eas-serif);font-size:25px;font-weight:400;letter-spacing:-.02em}
.eas-section-note{margin:0;font-size:12px;color:var(--eas-muted);text-align:right;max-width:360px;line-height:1.45}
.eas-contract{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;border-bottom:1px solid var(--eas-line)}
.eas-contract-item{padding:18px 22px 22px;border-left:1px solid var(--eas-line)}
.eas-contract-item:first-child{border-left:0;padding-left:0}
.eas-contract-num{display:block;font-family:var(--eas-serif);font-style:italic;font-size:30px;color:var(--eas-warm);line-height:1;margin-bottom:12px}
.eas-contract strong{display:block;font-size:13px;font-weight:600;letter-spacing:.01em;margin-bottom:6px}
.eas-contract p{margin:0;font-size:12.5px;line-height:1.55;color:var(--eas-muted)}
.eas-phases{display:flex;flex-wrap:wrap;gap:0;border-top:1px solid var(--eas-line);border-bottom:1px solid var(--eas-line)}
.eas-phase{flex:1 1 130px;padding:14px 16px;border-left:1px solid var(--eas-line);min-width:130px}
.eas-phase:first-child{border-left:0;padding-left:0}
.eas-phase-index{display:block;font-family:var(--eas-mono);font-size:10px;color:var(--eas-accent);letter-spacing:.08em;margin-bottom:7px}
.eas-phase-title{font-size:12.5px;font-weight:600;line-height:1.25;display:block}
.eas-phase-intent{display:block;margin-top:4px;font-size:11px;line-height:1.4;color:var(--eas-muted)}
.eas-modules{border-bottom:1px solid var(--eas-strong)}
.eas-module-block{border-top:1px solid var(--eas-line)}
.eas-module-block:first-child{border-top:0}
.eas-module{display:grid;grid-template-columns:40px minmax(0,1fr) 190px 22px;gap:14px;width:100%;align-items:center;padding:15px 2px;background:none;border:0;color:inherit;text-align:left;cursor:pointer;font:inherit;transition:background .16s ease,padding .16s ease}
.eas-module:hover{background:color-mix(in srgb,var(--eas-ink) 4%,transparent);padding-left:8px;padding-right:8px}
.eas-module:focus-visible{outline:2px solid var(--eas-accent);outline-offset:-2px}
.eas-module-index{font-family:var(--eas-mono);font-size:10.5px;color:var(--eas-muted);letter-spacing:.04em}
.eas-module-main{min-width:0}
.eas-module-title{display:block;font-size:13.5px;font-weight:600;letter-spacing:.005em;line-height:1.3}
.eas-module-summary{display:block;margin-top:3px;font-size:12px;line-height:1.45;color:var(--eas-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.eas-module-meta{font-family:var(--eas-mono);font-size:9.5px;line-height:1.5;letter-spacing:.05em;text-transform:uppercase;color:var(--eas-muted);text-align:right}
.eas-plus{font-family:var(--eas-mono);font-size:16px;line-height:1;color:var(--eas-accent);text-align:center;transition:transform .18s ease}
.eas-module[aria-expanded="true"] .eas-plus{transform:rotate(45deg)}
.eas-module-detail{padding:0 2px 18px 54px;display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:24px;font-size:12px;line-height:1.6;color:var(--eas-muted)}
.eas-detail-label{display:block;font-family:var(--eas-mono);font-size:9.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--eas-muted);margin-bottom:5px}
.eas-detail-tools{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.eas-tool{font-family:var(--eas-mono);font-size:9.5px;letter-spacing:.02em;padding:3px 6px;border:1px solid var(--eas-line);border-radius:2px;color:var(--eas-ink);white-space:nowrap}
.eas-capabilities{display:grid;grid-template-columns:1fr;border-top:1px solid var(--eas-line)}
.eas-capability{display:grid;grid-template-columns:26px minmax(0,1.1fr) minmax(0,1.4fr) 92px;gap:14px;align-items:start;padding:11px 2px;border-bottom:1px solid var(--eas-line);font-size:12px;line-height:1.5}
.eas-capability-id{font-family:var(--eas-mono);font-size:9.5px;color:var(--eas-accent);padding-top:2px}
.eas-capability-label{font-weight:600}
.eas-capability-how{color:var(--eas-muted)}
.eas-status{font-family:var(--eas-mono);font-size:9px;letter-spacing:.06em;text-transform:uppercase;padding:3px 6px;border:1px solid var(--eas-line);border-radius:2px;text-align:center;white-space:nowrap}
.eas-status[data-status="outillé"]{border-color:color-mix(in srgb,var(--eas-accent) 45%,var(--eas-line));color:var(--eas-accent)}
.eas-status[data-status="partiel"]{border-color:color-mix(in srgb,var(--eas-warm) 55%,var(--eas-line));color:var(--eas-warm)}
.eas-sources{width:100%;border-collapse:collapse;font-size:12px}
.eas-sources th{font-family:var(--eas-mono);font-size:9.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--eas-muted);font-weight:400;text-align:left;padding:0 10px 8px 0;border-bottom:1px solid var(--eas-strong)}
.eas-sources td{padding:9px 10px 9px 0;border-bottom:1px solid var(--eas-line);vertical-align:top;line-height:1.45}
.eas-sources a{color:var(--eas-ink);text-decoration:none;border-bottom:1px solid var(--eas-line)}
.eas-sources a:hover{border-bottom-color:var(--eas-accent);color:var(--eas-accent)}
.eas-sources .eas-license{font-family:var(--eas-mono);font-size:10px;color:var(--eas-muted);white-space:nowrap}
.eas-sources .eas-verdict{color:var(--eas-muted);font-size:11.5px}
.eas-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:4px}
.eas-action{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:9px;padding:18px 20px 16px;background:var(--eas-surface);border:1px solid var(--eas-line);border-radius:2px;color:inherit;text-align:left;font:inherit;cursor:pointer;transition:border-color .16s ease,transform .16s ease}
.eas-action:hover{border-color:var(--eas-strong);transform:translateY(-1px)}
.eas-action:focus-visible{outline:2px solid var(--eas-accent);outline-offset:2px}
.eas-action-index{font-family:var(--eas-mono);font-size:9.5px;letter-spacing:.08em;color:var(--eas-accent)}
.eas-action-title{font-family:var(--eas-serif);font-size:20px;font-weight:400;letter-spacing:-.01em;line-height:1.1}
.eas-action-desc{font-size:12px;line-height:1.55;color:var(--eas-muted);max-width:420px}
.eas-action-arrow{position:absolute;right:18px;top:16px;font-family:var(--eas-mono);font-size:14px;color:var(--eas-accent);opacity:.7}
.eas-notice{margin-top:14px;font-size:12px;color:var(--eas-accent);font-family:var(--eas-mono);letter-spacing:.02em}
.eas-footer{margin-top:42px;padding-top:14px;border-top:1px solid var(--eas-strong);display:flex;justify-content:space-between;gap:20px;font-size:11px;line-height:1.55;color:var(--eas-muted)}
.eas-footer code{font-family:var(--eas-mono);font-size:10.5px;color:var(--eas-ink)}
@media(max-width:860px){.eas-shell{padding:28px 20px 56px}.eas-h1{font-size:clamp(38px,12vw,64px)}.eas-section-head{grid-template-columns:34px 1fr}.eas-section-note{display:none}.eas-contract{grid-template-columns:1fr}.eas-contract-item{border-left:0;border-top:1px solid var(--eas-line);padding:16px 0}.eas-contract-item:first-child{border-top:0}.eas-module{grid-template-columns:30px minmax(0,1fr) 22px}.eas-module-meta{display:none}.eas-module-detail{grid-template-columns:1fr;padding-left:44px}.eas-capability{grid-template-columns:22px minmax(0,1fr) 84px}.eas-capability-how{grid-column:2 / -1}.eas-actions{grid-template-columns:1fr}.eas-sources .eas-verdict{display:none}.eas-footer{flex-direction:column}}
`

    function Label({ children, className }) {
      return h('span', { className }, children)
    }

    function SectionHead({ number, title, note }) {
      return h('div', { className: 'eas-section-head' },
        h('span', { className: 'eas-section-num' }, number),
        h('h2', { className: 'eas-section-title' }, title),
        note ? h('p', { className: 'eas-section-note' }, note) : null,
      )
    }

    function ModuleRow({ module, index, t }) {
      const [open, setOpen] = React.useState(false)
      const detailId = `eas-module-${module.name}`
      const tools = module.tools || []
      return h('div', { className: 'eas-module-block' },
        h('button', {
          type: 'button',
          className: 'eas-module',
          'aria-expanded': open ? 'true' : 'false',
          'aria-controls': detailId,
          onClick: () => setOpen((value) => !value),
        },
          h('span', { className: 'eas-module-index' }, String(index).padStart(2, '0')),
          h('span', { className: 'eas-module-main' },
            h('span', { className: 'eas-module-title' }, module.title),
            h('span', { className: 'eas-module-summary' }, module.summary),
          ),
          h('span', { className: 'eas-module-meta' }, `${module.phaseLabel || module.phase}${tools.length ? ` · ${tools.length} ${t('tools')}` : ''}`),
          h('span', { className: 'eas-plus', 'aria-hidden': 'true' }, '+'),
        ),
        open ? h('div', { className: 'eas-module-detail', id: detailId },
          h('div', null,
            h('span', { className: 'eas-detail-label' }, t('loadWhen')),
            h('span', null, module.loadWhen || module.summary),
          ),
          h('div', null,
            h('span', { className: 'eas-detail-label' }, t('tools')),
            h('div', { className: 'eas-detail-tools' },
              tools.length ? tools.map((tool) => h('span', { className: 'eas-tool', key: tool }, tool)) : h('span', { className: 'eas-tool' }, 'raisonnement seul'),
            ),
          ),
        ) : null,
      )
    }

    function Panel({ startSession, t }) {
      const [notice, setNotice] = React.useState('')
      const catalog = CATALOG || { version: '0.1.0', updated: '', principles: [], phases: [], modules: [], capabilities: [], sources: [], tools: [] }
      const modules = catalog.modules || []
      const phases = catalog.phases || []
      const phaseById = new Map(phases.map((phase) => [phase.id, phase]))
      const phaseLabel = (id) => phaseById.get(id)?.title || id
      const modulesByPhase = phases.map((phase) => ({ phase, modules: modules.filter((module) => module.phase === phase.id) })).filter((group) => group.modules.length)
      const prompts = {
        study: "Étudie des références avec le système end-ai-slop. Charge le skill end-ai-slop, puis reference-forensics, visual-design-analysis et ux-journey-forensics. Demande-moi les URLs si je ne les ai pas fournies. Utilise slop_study (mode reference ou journey) pour capturer des preuves vérifiables, analyse chaque référence séparément, puis distille les principes avec slop_knowledge. Ne construis pas de site dans cette session.",
        audit: "Audite l'interface du projet courant avec le système end-ai-slop. Charge end-ai-slop, design-critique, ux-accessibility-audit et visual-regression-lab. Utilise slop_study en mode audit, vérifie les parcours clavier, les contrastes, les viewports et les états; utilise slop_visual_diff si des captures de référence existent. Rends un rapport avec preuves, corrections et limites honnêtes.",
        learn: "Construis une direction artistique et un design system pour ce projet avec le système end-ai-slop. Charge end-ai-slop, art-direction, design-system-engineering et frontend-implementation. Commence par interroger slop_knowledge, explicite trois territoires, choisis-en un avec des raisons, puis produis tokens, composants et règles d'implémentation. Aucune moyenne générique entre références.",
        doctor: "Vérifie l'installation end-ai-slop. Appelle slop_doctor avec action launch, puis liste les skills réellement présents dans le registre, les outils visibles et les capacités indisponibles. Ne présente aucune capacité comme acquise sans preuve; signale précisément ce qui reste non vérifié.",
      }
      const run = async (kind) => {
        const prompt = prompts[kind]
        let opened = false
        try {
          opened = startSession ? startSession(prompt) === true : false
        } catch {
          opened = false
        }
        if (opened) return
        try {
          await navigator.clipboard.writeText(prompt)
          setNotice(t('copied'))
        } catch {
          setNotice(t('copyFailed'))
        }
      }
      const principles = catalog.principles || []
      return h('div', { className: 'eas-root' },
        h('style', null, CSS),
        h('div', { className: 'eas-shell' },
          h('header', { className: 'eas-hero' },
            h('div', { className: 'eas-hero-top' },
              h('span', { className: 'eas-kicker' }, t('kicker')),
              h('span', { className: 'eas-version' }, `v${catalog.version || '0.1.0'}${catalog.updated ? ` · ${catalog.updated}` : ''}`),
            ),
            h('h1', { className: 'eas-h1' },
              h('span', null, t('headA')),
              h('span', { className: 'eas-italic' }, t('headB')),
            ),
            h('p', { className: 'eas-lede' }, t('lede')),
            h('div', { className: 'eas-hero-meta' },
              h('span', null, h('b', null, String(modules.length)), ` ${t('modulesCount')}`),
              h('span', null, h('b', null, String((catalog.sources || []).length)), ` ${t('sourcesCount')}`),
              h('span', null, h('b', null, String((catalog.tools || []).length)), ` ${t('toolsCount')}`),
            ),
          ),

          h('section', { className: 'eas-section', 'aria-labelledby': 'eas-contract' },
            h('div', { className: 'eas-section-head' },
              h('span', { className: 'eas-section-num' }, '01'),
              h('h2', { className: 'eas-section-title', id: 'eas-contract' }, t('contract')),
              h('p', { className: 'eas-section-note' }, 'Aucune affirmation visuelle sans artefact. Aucune moyenne entre références.'),
            ),
            h('div', { className: 'eas-contract' },
              principles.map((principle, index) => h('div', { className: 'eas-contract-item', key: principle.title },
                h('span', { className: 'eas-contract-num' }, `0${index + 1}`),
                h('strong', null, principle.title),
                h('p', null, principle.body),
              )),
            ),
          ),

          h('section', { className: 'eas-section', 'aria-labelledby': 'eas-sequence' },
            h('div', { className: 'eas-section-head' },
              h('span', { className: 'eas-section-num' }, '02'),
              h('h2', { className: 'eas-section-title', id: 'eas-sequence' }, t('sequence')),
              h('p', { className: 'eas-section-note' }, 'La direction précède les composants. La vérification précède la livraison.'),
            ),
            h('div', { className: 'eas-phases' },
              phases.map((phase) => h('div', { className: 'eas-phase', key: phase.id },
                h('span', { className: 'eas-phase-index' }, phase.index),
                h('span', { className: 'eas-phase-title' }, phase.title),
                h('span', { className: 'eas-phase-intent' }, phase.intent),
              )),
            ),
          ),

          h('section', { className: 'eas-section', 'aria-labelledby': 'eas-modules' },
            h('div', { className: 'eas-section-head' },
              h('span', { className: 'eas-section-num' }, '03'),
              h('h2', { className: 'eas-section-title', id: 'eas-modules' }, t('modules')),
              h('p', { className: 'eas-section-note' }, t('modulesNote')),
            ),
            h('div', { className: 'eas-modules' },
              modulesByPhase.map((group) => h('div', { key: group.phase.id },
                group.modules.map((module, index) => h(ModuleRow, {
                  key: module.name,
                  module: { ...module, phaseLabel: group.phase.title },
                  index: modules.indexOf(module) + 1,
                  t,
                })),
              )),
            ),
          ),

          h('section', { className: 'eas-section', 'aria-labelledby': 'eas-capabilities' },
            h('div', { className: 'eas-section-head' },
              h('span', { className: 'eas-section-num' }, '04'),
              h('h2', { className: 'eas-section-title', id: 'eas-capabilities' }, t('capabilities')),
              h('p', { className: 'eas-section-note' }, 'Ce que le système peut prouver, pas ce qu’il promet.'),
            ),
            h('div', { className: 'eas-capabilities' },
              (catalog.capabilities || []).map((capability) => h('div', { className: 'eas-capability', key: capability.id },
                h('span', { className: 'eas-capability-id' }, capability.id),
                h('span', { className: 'eas-capability-label' }, capability.label),
                h('span', { className: 'eas-capability-how' }, capability.how),
                h('span', { className: 'eas-status', 'data-status': capability.status }, capability.status),
              )),
            ),
          ),

          h('section', { className: 'eas-section', 'aria-labelledby': 'eas-sources' },
            h('div', { className: 'eas-section-head' },
              h('span', { className: 'eas-section-num' }, '05'),
              h('h2', { className: 'eas-section-title', id: 'eas-sources' }, t('sources')),
              h('p', { className: 'eas-section-note' }, 'Méthodes adaptées, pas des dépôts copiés. Licences et verdicts dans docs/SOURCES.md.'),
            ),
            h('table', { className: 'eas-sources' },
              h('thead', null, h('tr', null,
                h('th', null, 'Source'),
                h('th', null, 'Licence'),
                h('th', null, 'Décision'),
              )),
              h('tbody', null,
                (catalog.sources || []).map((source) => h('tr', { key: source.url || source.name },
                  h('td', null, h('a', { href: source.url, target: '_blank', rel: 'noreferrer' }, source.name)),
                  h('td', { className: 'eas-license' }, source.license),
                  h('td', { className: 'eas-verdict' }, source.decision),
                )),
              ),
            ),
          ),

          h('section', { className: 'eas-section', 'aria-labelledby': 'eas-actions' },
            h('div', { className: 'eas-section-head' },
              h('span', { className: 'eas-section-num' }, '06'),
              h('h2', { className: 'eas-section-title', id: 'eas-actions' }, t('actions')),
              h('p', { className: 'eas-section-note' }, 'Chaque action ouvre une session avec le prompt opérationnel.'),
            ),
            h('div', { className: 'eas-actions' },
              [['study', '01', t('actionStudy'), t('actionStudyDesc')], ['audit', '02', t('actionAudit'), t('actionAuditDesc')], ['learn', '03', t('actionLearn'), t('actionLearnDesc')], ['doctor', '04', t('actionDoctor'), t('actionDoctorDesc')]].map(([kind, number, title, description]) =>
                h('button', { type: 'button', className: 'eas-action', key: kind, onClick: () => run(kind) },
                  h('span', { className: 'eas-action-index' }, number),
                  h('span', { className: 'eas-action-title' }, title),
                  h('span', { className: 'eas-action-desc' }, description),
                  h('span', { className: 'eas-action-arrow', 'aria-hidden': 'true' }, '↗'),
                ),
              ),
            ),
            notice ? h('p', { className: 'eas-notice', role: 'status' }, notice) : null,
          ),

          h('footer', { className: 'eas-footer' },
            h('span', null, t('footer')),
            h('span', null, h('code', null, 'slop_doctor'), ' · ', h('code', null, 'slop_study'), ' · ', h('code', null, 'slop_visual_diff')),
          ),
        ),
      )
    }

    function PanelIcon(props) {
      const size = Number(props.size) || 18
      const active = Boolean(props.active)
      return h('svg', {
        viewBox: '0 0 36 36',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
        style: { display: 'block', opacity: active ? 1 : 0.82 },
      },
        h('path', { d: 'M7 9h15M7 18h22M7 27h10', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'square' }),
        h('rect', { x: '25', y: '22', width: '7', height: '7', fill: 'currentColor' }),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, LOCALES), 'end-ai-slop: locales')
        const t = ctx.locale.bind(NS)
        const startSession = (prompt) => {
          const workspace = ctx.get ? ctx.get('uiWorkspace') : ctx.uiWorkspace
          if (!workspace || typeof workspace.startSession !== 'function') return false
          workspace.startSession(undefined, { prompt })
          return true
        }
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'end-ai-slop',
          locale: NS,
          inject: () => ({ startSession, t }),
        }, Panel))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'end-ai-slop',
          order: 20,
          locale: NS,
          label: () => t('panel'),
        }, PanelIcon))
      },
    }
  },
})
