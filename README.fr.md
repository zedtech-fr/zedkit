# ZedKit

[English](README.md) · [Français](README.fr.md)

*Votre IA connaît votre activité, votre marque, votre code.*  
*Et même votre dernier déjeuner.*

*Mais sait-elle ce qui se passe de l'autre côté de l'écran ?*

Sur votre fiche produit, vous avez écrit « Expédition sous 48 h ».

De l'autre côté de l'écran, quelqu'un se demande s'il recevra sa commande avant samedi.

Vous dites quand le colis part. Lui veut savoir quand il arrive.

ZedKit, ce sont des années de notes, des Post-it, et de checklists qui traînaient un peu partout. Désormais rangés dans un format que votre IA sait lire.

Elle y trouvera quelques bases en psychologie utilisateur, en UX et en copywriting. De quoi réduire ce genre d'erreur, difficile à voir dans le feu de l'action.



<!-- zedkit:inventory:start -->
5 skills · 51 fichiers de connaissances · 153 fiches pratiques · 614 exemples et contre-exemples · 5 petits scripts
<!-- zedkit:inventory:end -->



Pour les boutiques, les indépendants et les développeurs qui travaillent avec une IA.  
Claude, Claude Code, ChatGPT, Codex, Cursor · Open source, licence MIT · Fichiers rédigés en anglais

[Démarrer](#démarrer) · [Exemples](#exemples) · [Quoi demander](#quoi-demander) · [Ce qu'il y a dedans](#ce-quil-y-a-dedans) · [Ce que ZedKit ne sait pas](#ce-que-zedkit-ne-sait-pas) · [Contribuer](#contribuer)

## Démarrer

**Essayer sans rien installer.** Si votre assistant sait ouvrir une page web, copiez cette phrase et ajoutez votre demande :

```
Lis https://raw.githubusercontent.com/zedtech-fr/zedkit/main/TRY.md, puis utilise ZedKit pour :
```

**Installer.** Dans Claude Code, Codex ou Cursor, copiez cette phrase :

```
Installe les skills de https://github.com/zedtech-fr/zedkit : clone le dépôt, lance node scripts/install.mjs --help et choisis la cible de ton outil.
```

Les autres façons d'installer

Il faut Node.js 18 ou plus. L'installateur n'écrase rien : si un skill du même nom existe déjà, il s'arrête.

| Assistant | Depuis les sources | Depuis une release |
|---|---|---|
| Claude Code (plugin) | `/plugin marketplace add zedtech-fr/zedkit`, puis `/plugin install zedkit@zedkit` | inutile |
| Claude | dans un clone, `node scripts/build.mjs` écrit `dist/ZedKit-Claude-<version>.zip` ; importez-le dans Personnaliser, Plugins | téléchargez le même ZIP sur la [page des versions](https://github.com/zedtech-fr/zedkit/releases) |
| ChatGPT | dans un clone, `node scripts/build.mjs` écrit `dist/ZedKit-ChatGPT-<version>.zip` ; ajoutez-le comme ZIP de plugin dans ChatGPT sur le web, là où l'option existe | téléchargez le même ZIP |
| Codex | `node scripts/install.mjs --target codex` copie les skills dans `~/.agents/skills` | décompressez `ZedKit-Skills-<version>.zip` à cet endroit |
| Cursor | `node scripts/install.mjs --target cursor` (`~/.cursor/skills`), ou ajoutez `--project` pour ce projet seulement | décompressez `ZedKit-Skills-<version>.zip` dans `~/.cursor/skills` |
| Autres agents à skills | `node scripts/install.mjs --dir <son dossier de skills>` | décompressez `ZedKit-Skills-<version>.zip` dedans |

```bash
git clone https://github.com/zedtech-fr/zedkit.git
node zedkit/scripts/install.mjs                       # ~/.claude/skills
node zedkit/scripts/install.mjs --target codex        # ~/.agents/skills
node zedkit/scripts/install.mjs --only zedkit-copy,zedkit-find --dry-run
```

- Le plugin Claude Code lit la branche `main` de ce dépôt. Ce n'est ni un annuaire officiel ni un référencement approuvé.
- Un ZIP importé à la main est une copie : il ne se met pas à jour tout seul.
- Les versions et leurs ZIP : [GitHub Releases](https://github.com/zedtech-fr/zedkit/releases).
- Cursor lit aussi `~/.agents/skills` : une installation pour Codex y est donc visible. Le dépôt contient un manifeste de plugin Cursor (`.cursor-plugin/plugin.json`), soumis à aucune place de marché.

Mettre à jour, retirer, retrouver un skill absent : [docs/installation.md](docs/installation.md) (en anglais).



<a id="exemple"></a>

## Exemples

Deux conversations ChatGPT distinctes par exercice. Même brief, une seule avec ZedKit. Choisissez avant d’ouvrir la réponse.

### Quelle annonce vous donnerait envie de cliquer ?

Un atelier de poterie fictif propose aux débutants de façonner un bol samedi. Le lien ouvre le calendrier.

**A**

> Envie de créer de vos mains ? Découvrez la poterie lors d’un atelier débutant pour adultes, chaque samedi de 10 h à 12 h. Façonnez votre propre bol, cuisson sur place incluse. 38 € tout compris. Votre création sera à récupérer deux semaines plus tard !
>
> Réservez votre date
>
> **Voir les dates**

**B**

> Envie de créer votre premier bol ? Lors de notre atelier pour adultes débutants, façonnez-le à la main samedi, de 10 h à midi. Cuisson sur place après la séance, puis retrait deux semaines plus tard. 38 €, tout compris.
>
> **Voir les dates**

<details>
<summary>Quelle annonce utilise ZedKit ?</summary>

**B.** Elle commence par le bol et précise que la cuisson a lieu après la séance. A annonce « chaque samedi », une fréquence que le brief ne précisait pas.

[Lire le brief et les réponses originales](examples/ad.md) · [Explorer les motivations](skills/zedkit-copy/knowledges/psychology/motives.md)

</details>

### La boulangerie ouvre dans dix minutes. Par quoi commencez-vous ?

| A | B |
| :---: | :---: |
| ![Ouverture du jour, 6 h 50. Sur les cinq retraits de 7 h, deux commandes restent à préparer.](examples/bakery-fr-a.svg) | ![Bonjour, il est 6 h 50. Ouverture dans dix minutes. Deux commandes restent à préparer.](examples/bakery-fr-b.svg) |

<details>
<summary>Quel écran utilise ZedKit ?</summary>

**A.** Les deux indiquent ce qu’il reste à préparer. B donne aussi le temps disponible. Les textes viennent des deux conversations. La mise en page est commune.

[Lire les deux réponses](examples/dashboard.md) · [Essayer les deux écrans en local](examples/bakery.html) · [Explorer le parcours](skills/zedkit-copy/knowledges/psychology/journey.md)

</details>

[Comparer deux fiches produit](examples/product.md) · [Reproduire les essais](examples/README.md)

Aucun effet sur les clics, les ventes ou le temps de préparation n’a été mesuré.

À chaque demande, ZedKit essaie de :

1. Comprendre à quoi sert le travail.
2. Poser une question seulement si la réponse change le résultat.
3. Faire le travail, puis le vérifier par rapport à votre demande.
4. Vous dire ce qu'il a supposé et ce qu'il n'a pas pu vérifier.

## Quoi demander

Décrivez la tâche comme à un collègue. Vous n'avez pas besoin de choisir un skill.

| Vous êtes... | Vous pouvez demander |
|---|---|
| Gérant de boutique | @ZedKit Améliore cette fiche produit. Mes visiteurs arrivent d'Instagram, sur téléphone. Ne touche ni aux prix ni aux noms. |
| Indépendant | @ZedKit Réécris cette annonce en gardant le ton de la marque. Explique ce que tu as changé et pourquoi. |
| Développeur | @ZedKit Voici les specs de ma prochaine fonctionnalité. Qu'est-ce que j'ai oublié du côté de l'utilisateur ? |

Commencez court : ZedKit vous posera une question si elle compte. Pour régler la réponse, dites-le avec vos mots : « Donne-moi uniquement le texte final », « Relis sans réécrire », « Donne-moi trois variantes », « Remets mes hypothèses en question ».

Vous pouvez lui donner un problème, un texte, une spec ou un parcours. Une capture d'écran ou une adresse web, seulement si votre assistant sait lire les images ou naviguer.

Comment l'appeler selon votre assistant

`@ZedKit` est une façon d'écrire. Le point d'entrée s'appelle `zedkit-oodal`, et chaque client a sa syntaxe :

| Client | Comment l'appeler |
|---|---|
| Claude Code | `/zedkit:zedkit-oodal` (plugin) ou `/zedkit-oodal` (dossier de skills) |
| Claude | tapez `/` ou utilisez le bouton `+` |
| ChatGPT | tapez `@` et choisissez le skill |
| Codex | tapez `$`, ou lancez `/skills` |
| Cursor | tapez `/` dans le chat de l'Agent et cherchez `zedkit-oodal` |

Si l'assistant ne réagit pas à votre demande, appelez ZedKit par son nom.



## Ce qu'il y a dedans

- 🧠 **[Quelques bases en psychologie utilisateur](skills/zedkit-copy/knowledges/psychology)** : ce qui fait commencer, poursuivre, hésiter ou abandonner. Motivation, attention, confiance, risque perçu, limites éthiques.
- 🧭 **[Quelques bases en expérience utilisateur](skills/zedkit-ux/knowledges)** : les étapes entre une intention et sa réalisation. Première utilisation, charge cognitive, erreurs, reprise, accessibilité.
- ✍️ **[Quelques bases en copywriting](skills/zedkit-copy/knowledges/techniques)** : titres, structure, lisibilité, arguments, offres, appels à l'action, voix de marque, messages d'erreur.

Qui lit, et ce qu'il lui faut avant toute technique : [who](skills/zedkit-copy/knowledges/who) et [zedkit-www](skills/zedkit-www/knowledges).

L'essentiel tient en fiches : une technique, deux exemples, deux contre-exemples, quand l'utiliser et quand s'en passer. Savoir laisser une technique de côté compte autant que la technique.

Une fiche n'est pas un résultat scientifique. La plupart viennent de la pratique, quelques-unes citent des recherches, et les exemples sont inventés. Je n'ajoute une source que si je l'ai ouverte.

### Les skills

| Skill | Ce qu'il fait |
|---|---|
| [zedkit-oodal](skills/zedkit-oodal/SKILL.md) | le point d'entrée : demande à quoi sert le travail, le déroule par étapes, vérifie le résultat |
| [zedkit-www](skills/zedkit-www/SKILL.md) | demande qui lit ou agit, puis quoi, quand et pourquoi |
| [zedkit-copy](skills/zedkit-copy/SKILL.md) | écrit, réécrit et relit ce qui sera lu |
| [zedkit-ux](skills/zedkit-ux/SKILL.md) | conçoit et relit ce qu'un utilisateur peut faire, de son arrivée à son retour |
| [zedkit-find](skills/zedkit-find/SKILL.md) | facultatif : retrouve le bon passage à partir d'un problème décrit avec vos mots |

Ce sont de simples fichiers Markdown. Vous pouvez tout lire sans installer d'assistant.

### Pour les développeurs

Cinq petits scripts en Node.js, sans dépendance, livrés dans les skills :

| Outil | Ce qu'il fait | Ce qu'il ne fait pas |
|---|---|---|
| [measure.mjs](skills/zedkit-copy/scripts/measure.mjs) | mesure un brouillon : « vous » contre « je/nous », longueur des phrases, lisibilité, mots creux | prévoir une performance |
| [analyse.mjs](skills/zedkit-copy/scripts/analyse.mjs) | la logique de calcul de `measure.mjs` | — |
| [ab-verdict.mjs](skills/zedkit-copy/scripts/ab-verdict.mjs) | dit si les résultats d'un A/B test mené ailleurs suffisent pour conclure | lancer un test |
| [check-review.mjs](skills/zedkit-ux/scripts/check-review.mjs) | vérifie qu'un contrat de revue UX est complet et cohérent | prouver que l'interface est utilisable |
| [find.mjs](skills/zedkit-find/scripts/find.mjs) | cherche dans les connaissances à partir de vos mots, en local | comprendre le sens : c'est une recherche de mots, pas un LLM |

```bash
node zedkit/skills/zedkit-find/scripts/find.mjs search --query "le tableau est vide après un filtre" --limit 3
node zedkit/skills/zedkit-copy/scripts/measure.mjs draft.md
```

Le dossier `scripts/` à la racine sert au développement du dépôt (tests, vérifications, construction). Il n'est pas empaqueté.

Pour aller plus loin (en anglais) :

- les méthodes OODA(L) et WWW : [docs/architecture.md](docs/architecture.md)
- chaque outil, ses limites et une commande à lancer : [docs/tools.md](docs/tools.md)
- l'évaluation : [docs/evaluation.md](docs/evaluation.md)
- un exemple chiffré : [CycleCare, un atelier de vélos inventé](docs/examples/cyclecare.md)

## Ce que ZedKit ne sait pas

Pourquoi votre client a-t-il abandonné son panier hier à 22 h 37 ?

Je n'en sais rien. Votre IA non plus.

Pour le voir, il vous faut un outil de mesure, pas des skills. [Microsoft Clarity](https://clarity.microsoft.com) (gratuit) ou [PostHog](https://posthog.com) (open source, avec une offre gratuite) enregistrent les sessions et montrent où vos visiteurs bloquent.

En Europe, vous devrez recueillir le consentement de vos visiteurs : sans lui, Clarity ne fonctionne qu'en partie.

Votre IA peut ensuite relever une incohérence, identifier un obstacle potentiel, formuler une hypothèse et proposer une manière de la vérifier.

Pour connaître l'effet réel d'une modification, il faudra encore observer, interroger et mesurer.

## Contribuer

Une technique manque ? Un contre-exemple vous semble discutable ? Vous avez obtenu un résultat qui contredit une fiche ?

Les contributions sont les bienvenues, y compris si vous n'écrivez pas une ligne de code. Chaque projet devrait profiter de ce qu'on a appris sur les précédents. Les miens comme les vôtres.

[Ouvrir une issue](https://github.com/zedtech-fr/zedkit/issues) · [Guide de contribution](CONTRIBUTING.md)

## Licence

[MIT](LICENSE)