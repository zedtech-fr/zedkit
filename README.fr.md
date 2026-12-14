# ZedKit

[English](README.md) · [Français](README.fr.md)

**Pour aider votre IA à comprendre ce qui fait agir vos visiteurs.**

*Votre IA connaît votre activité, votre marque, votre code.*\
*Et même votre dernier déjeuner.*

*Mais sait-elle ce qui se passe de l'autre côté de l'écran ?*

ZedKit est une collection open source de compétences, de connaissances et d'outils pour enrichir vos assistants IA en psychologie utilisateur, UX et copywriting.

<!-- zedkit:inventory:start -->
5 skills · 47 fichiers de connaissances · 132 fiches pratiques · 528 exemples et contre-exemples · 5 petits scripts
<!-- zedkit:inventory:end -->

[Pourquoi](#pourquoi-zedkit-) · [Installation](#installation) · [Utilisation](#utilisation) · [Connaissances](#connaissances) · [Fonctionnement](#fonctionnement) · [Ce que ZedKit ne sait pas](#ce-que-zedkit-ne-sait-pas) · [Contribuer](#contribuer)

## Pourquoi ZedKit ?

Sur votre fiche produit, vous avez écrit « Expédition sous 48 h ».

De l'autre côté de l'écran, quelqu'un se demande s'il recevra sa commande avant samedi.

Vous avez donné une information exacte.\
Il n'a toujours pas sa réponse.

Vous dites quand le colis part. Lui veut savoir quand il arrive.

C'est à ce genre de détails que je m'intéresse avec ZedKit. (La situation est inventée, pour montrer le genre de détail dont je parle. Ce n'est ni un cas client ni un résultat mesuré.)

Aujourd'hui, on peut développer une application, monter une boutique en ligne ou rédiger une campagne publicitaire en quelques heures.

On peut aussi passer ces quelques heures à construire quelque chose que personne n'utilisera.

Alors, avant votre prochain prompt :

- Qu'est-ce qui va retenir l'attention de votre visiteur ?
- Que cherche-t-il réellement à accomplir ?
- Qu'est-ce qui pourrait le faire hésiter ?
- Qu'est-ce qui lui donnera envie de poursuivre ?
- Et une fois parti, pourquoi reviendrait-il ?

ZedKit donne à votre IA des méthodes et des connaissances pour aborder ces questions, les intégrer à son travail et identifier ce qui reste à vérifier.

## Installation

Choisissez votre assistant. ZedKit, ce sont des instructions en Markdown et quelques petits scripts. Le Markdown est ce que lisent les assistants à skills. Les scripts demandent un environnement Node.js (version 18 ou plus) et sont facultatifs.

Aucune version n'a encore été publiée : il n'y a donc rien à télécharger aujourd'hui. Chaque ligne ci-dessous propose une méthode qui marche depuis les sources, et la colonne de droite dit ce qui sera disponible une fois une version publiée.

| Assistant | Depuis les sources, aujourd'hui | Depuis une version publiée |
|---|---|---|
| Claude Code | `/plugin marketplace add zedtech-fr/zedkit`, puis `/plugin install zedkit@zedkit` | inutile |
| Claude | dans un clone, `node scripts/build-plugins.mjs` écrit `dist/ZedKit-Claude-<version>.zip` ; importez-le dans Personnaliser, Plugins | téléchargez le même ZIP sur la [page des versions](https://github.com/zedtech-fr/zedkit/releases) |
| ChatGPT | dans un clone, `node scripts/build-plugins.mjs` écrit `dist/ZedKit-ChatGPT-<version>.zip` ; ajoutez-le comme ZIP de plugin dans ChatGPT sur le web, là où l'option existe | téléchargez le même ZIP sur la page des versions |
| Codex | `node scripts/install.mjs --target codex`, qui copie les skills dans `~/.agents/skills` | décompressez `ZedKit-Skills-<version>.zip` à cet endroit |
| Cursor | `node scripts/install.mjs --target cursor` (tous les projets, `~/.cursor/skills`), ou ajoutez `--project` pour ce projet seulement (`.cursor/skills`) | décompressez `ZedKit-Skills-<version>.zip` dans `~/.cursor/skills` |
| Autres agents à skills | `node scripts/install.mjs --dir <son dossier de skills>` | décompressez `ZedKit-Skills-<version>.zip` dedans |

Depuis un clone :

```bash
git clone https://github.com/zedtech-fr/zedkit.git
node zedkit/scripts/install.mjs                       # dossier de skills de Claude Code, ~/.claude/skills
node zedkit/scripts/install.mjs --target codex        # ~/.agents/skills
node zedkit/scripts/install.mjs --only zedkit-copy,zedkit-find --dry-run
```

Pour n'installer que certains skills, utilisez `--only` comme ci-dessus. L'installateur n'écrase jamais : si un dossier de skill existe déjà, il s'arrête et n'installe rien.

- La commande `/plugin marketplace add` lit la branche `main` de ce dépôt. Ce n'est ni un annuaire officiel ni un référencement approuvé.
- Cursor lit aussi `~/.agents/skills` : une installation pour Codex est donc visible dans Cursor. Le dépôt contient un manifeste de plugin Cursor natif, `.cursor-plugin/plugin.json`, au-dessus du même dossier `skills/`. Il n'a été soumis à aucune place de marché, et je ne l'ai pas chargé dans Cursor.
- Un ZIP de plugin importé à la main est une copie. Il ne se met pas à jour tout seul.
- J'ai écrit les étapes pour Claude, ChatGPT et Codex d'après l'aide de chaque produit. Je n'ai pas encore essayé ces paquets dans ces clients.

Mettre à jour, retirer, vérifier un téléchargement, retrouver un skill absent : [docs/installation.md](docs/installation.md) (en anglais).

## Utilisation

Décrivez la tâche comme vous le feriez à un collègue. Inutile de choisir un skill, ni de savoir ce que c'est.

### Premiers pas

Installer un skill ne suffit pas pour que tous les assistants l'utilisent. Dites ce que vous voulez, et s'il ne réagit pas, appelez ZedKit par son nom. La syntaxe dépend du client :

| Client | Comment l'appeler | Source |
|---|---|---|
| Claude Code | `/zedkit:zedkit-oodal` suivi de votre demande si installé comme plugin, `/zedkit-oodal` s'il est dans le dossier de skills | l'installateur et le plugin de ce dépôt |
| Claude | tapez `/` ou utilisez le bouton `+` pour lister les skills de vos plugins | centre d'aide de Claude, non essayé ici |
| ChatGPT | tapez `@` et choisissez le skill | aide d'OpenAI, non essayé ici |
| Codex | tapez `$` et choisissez-le, ou lancez `/skills` | documentation de Codex, non essayé ici |
| Cursor | tapez `/` dans le chat de l'Agent et cherchez `zedkit-oodal` ; les skills installés sont listés sous Customize, Skills | documentation de Cursor, non essayé ici |

Quel que soit le client, le point d'entrée est un skill nommé `zedkit-oodal`. Les exemples ci-dessous écrivent `@ZedKit`, et votre client peut attendre une autre forme.

### Que puis-je lui donner ?

| Vous donnez | À quoi s'attendre |
|---|---|
| Un problème décrit avec vos mots | ZedKit part de votre description et peut poser une question |
| Un texte, un brouillon, un document | il lit et relit ce que vous collez ou joignez |
| Une spécification de produit | il la lit, puis l'examine du côté de l'utilisateur |
| Un parcours utilisateur, décrit ou listé étape par étape | il examine les étapes que vous donnez |
| Une capture d'écran | il ne peut la regarder que si votre assistant sait lire les images |
| L'adresse d'un site | il ne peut l'ouvrir que si votre assistant sait naviguer. Sinon, collez le texte ou décrivez la page |

ZedKit, ce sont des instructions et des connaissances. Ce que l'assistant peut lire, ouvrir ou voir dépend de l'assistant qui l'exécute, pas de ZedKit. Il n'a accès ni à vos statistiques, ni à vos clients, ni à vos comptes, sauf si vous donnez vous-même cet accès à l'assistant.

### Que puis-je demander ?

| Je veux... | Ce que je peux demander |
|---|---|
| Améliorer une fiche produit | @ZedKit Qu'est-ce qui pourrait faire hésiter un visiteur sur cette fiche produit ? Voici le texte. |
| Passer en revue un paiement | @ZedKit Analyse mon tunnel de paiement sur mobile. Qu'est-ce qui pourrait décourager un nouveau client ? |
| Concevoir une fonctionnalité | @ZedKit Voici les spécifications de ma prochaine fonctionnalité. Qu'est-ce que j'ai oublié du point de vue utilisateur ? |
| Réécrire une publicité | @ZedKit Réécris cette annonce en conservant le ton de ma marque. Explique-moi ce que tu as changé et pourquoi. |
| Améliorer un article | @ZedKit À quel moment mon lecteur risque-t-il de décrocher dans cet article ? |
| Comprendre un principe psychologique | @ZedKit Dans quelles situations une barre de progression risque-t-elle de décourager un utilisateur ? |
| Relire une interface existante | @ZedKit Regarde cet écran comme quelqu'un qui ne l'a jamais vu. |
| Obtenir seulement le texte final | @ZedKit Réécris ce titre. Donne-moi uniquement le texte final. |

### Quel niveau de contexte ?

Commencez court. Vous pourrez préciser ensuite.

> @ZedKit Améliore cette fiche produit.

Cela fonctionne, et ZedKit peut demander à quoi sert la page. Avec plus de contexte, la réponse devient plus précise :

> @ZedKit Améliore cette fiche produit pour ma boutique de savons artisanaux. Les visiteurs sont surtout des nouveaux clients qui arrivent d'Instagram, sur téléphone. Je voudrais qu'ils soient plus nombreux à ajouter au panier. Ne touche ni aux prix ni aux noms de produits.

ZedKit ne pose une question que si la réponse changerait le résultat, par exemple quand « analyse mon tunnel de paiement » peut vouloir dire chercher ce qui décourage les acheteurs ou préparer un rapport pour un développeur. Sinon, il avance et dit ce qu'il a supposé.

### Et ensuite ?

En coulisses, ZedKit essaie de :

1. Comprendre à quoi sert le travail.
2. Ne poser une question que si elle est nécessaire.
3. Choisir les connaissances et la méthode utiles.
4. Faire le travail demandé.
5. Vérifier le résultat par rapport à votre demande.
6. Vous dire ses hypothèses et ce qu'il n'a pas pu vérifier.

Vous n'avez pas à comprendre ni à choisir les méthodes internes (OODA(L), WWW) ni les skills (copy, UX, find).

### Maîtriser le résultat

Dites-le avec vos mots :

- « Donne-moi uniquement le texte final. »
- « Explique chaque changement. »
- « Garde mon style d'écriture. »
- « Remets mes hypothèses en question. »
- « Relis ceci sans le réécrire. »
- « Donne-moi trois variantes. »
- « Concentre-toi uniquement sur le paiement. »
- « Ne modifie encore rien. »

### Usage avancé

Pour les lecteurs techniques : appeler un skill directement (`zedkit-copy`, `zedkit-ux`, `zedkit-find`) là où votre client liste les skills par nom ; lire les [connaissances](skills) comme de simples fichiers, sans assistant ; les chercher en ligne de commande ; mesurer un brouillon ; lire un résultat d'A/B test que vous avez déjà ; vérifier un contrat de revue UX.

```bash
node zedkit/skills/zedkit-find/scripts/find.mjs search --query "le tableau est vide après un filtre" --limit 3
node zedkit/skills/zedkit-copy/scripts/measure.mjs draft.md
```

Chaque outil, ses limites et une commande à lancer : [docs/tools.md](docs/tools.md) (en anglais). Un exemple chiffré : [CycleCare, un atelier de vélos inventé](docs/examples/cyclecare.md) (en anglais).

## Connaissances

ZedKit s'enrichit progressivement autour de trois disciplines complémentaires. L'essentiel relève de la pratique professionnelle, quelques fiches citent des recherches, et les exemples sont inventés. Je n'ajoute une ligne de preuve à une fiche que pour une source que j'ai ouverte.

### 🧠 Quelques bases en psychologie utilisateur

Comprendre ce qui motive une personne à commencer, à poursuivre, à hésiter ou à abandonner.

- Besoins, motivations et freins
- Attention et curiosité
- Émotions et parcours de lecture
- Confiance et perception du risque
- Mécanismes de persuasion et de décision
- Limites éthiques

[Explorer les connaissances en psychologie](skills/zedkit-copy/knowledges/psychology)

### 🧭 Quelques bases en expérience utilisateur

Concevoir les étapes qui séparent une intention de sa réalisation.

- Découverte et première utilisation
- Charge cognitive et compréhension
- Progression et retour d'information
- Autonomie et contrôle
- Erreurs, interruptions et reprise
- Accessibilité et mesure de l'expérience

[Explorer les connaissances UX](skills/zedkit-ux/knowledges)

### ✍️ Quelques bases en copywriting

Choisir les mots en fonction de la personne qui les lira, du contexte et de ce qu'elle cherche à accomplir.

- Titres et accroches
- Structure et rythme
- Lisibilité et clarté
- Argumentation et crédibilité
- Construction d'offres
- Appels à l'action
- Voix et identité de marque
- Microcopy et messages d'erreur

[Explorer les techniques de rédaction](skills/zedkit-copy/knowledges/techniques)

Qui lit, et ce qu'il lui faut avant la technique, se trouve dans [who](skills/zedkit-copy/knowledges/who) et dans [zedkit-www](skills/zedkit-www/knowledges).

---

Ces connaissances sont accessibles librement, avec ou sans IA. Si vous connaissez un sujet mieux que moi, vos contributions sont les bienvenues. Les fichiers eux-mêmes sont écrits en anglais.

### Qu'est-ce qu'une fiche ?

L'essentiel est écrit sous forme de fiches pratiques : une technique, deux exemples et deux contre-exemples dans des contextes différents, quand l'utiliser, et quand ne pas le faire. Savoir laisser une technique de côté compte autant que la technique. Les chiffres plus haut ne sont pas une estimation : ils sont comptés dans les fichiers à chaque mise à jour du README. Tous les fichiers de connaissances ne sont pas des fiches, et une fiche n'est pas un résultat scientifique.

## Fonctionnement

J'ai séparé ce que l'IA doit savoir, ce qu'elle doit savoir faire et ce qu'elle peut vérifier.

### Skills : les méthodes

Quoi faire, quand, comment aborder une tâche et comment juger le résultat. Vous n'avez jamais à en choisir un. Ce sont de simples fichiers Markdown.

| Skill | Ce qu'il fait |
|---|---|
| [zedkit-oodal](skills/zedkit-oodal/SKILL.md) | le point d'entrée : demande à quoi sert le travail, le déroule par étapes, vérifie le résultat |
| [zedkit-www](skills/zedkit-www/SKILL.md) | demande qui lit ou agit, puis quoi, quand et pourquoi |
| [zedkit-copy](skills/zedkit-copy/SKILL.md) | écrit, réécrit et relit ce qui sera lu |
| [zedkit-ux](skills/zedkit-ux/SKILL.md) | conçoit et relit ce qu'un utilisateur peut faire, de son arrivée à son départ et à son retour |
| [zedkit-find](skills/zedkit-find/SKILL.md) | facultatif : retrouve le bon passage des autres à partir d'un problème décrit avec vos mots |

OODA(L) et WWW sont des méthodes de travail internes à `zedkit-oodal` et `zedkit-www`. Elles sont décrites pour les contributeurs dans [docs/architecture.md](docs/architecture.md) (en anglais) ; utiliser ZedKit ne les demande pas.

### Connaissances : ce qu'on sait d'un sujet

Les dossiers `knowledges/` contiennent ce qu'on sait d'un sujet, à part de la méthode. On peut les consulter seuls et les réutiliser pour des tâches différentes. Le principe est progressif : l'hôte lit une courte description de chaque skill, ouvre les instructions complètes quand la tâche correspond, et n'ouvre un fichier de connaissances que si une décision en a besoin. Je ne peux pas promettre que tous les hôtes font exactement cela. Et comme c'est du Markdown, vous pouvez tout lire sans installer d'assistant.

### Outils : des vérifications qui s'exécutent

De petits scripts livrés dans les skills, en Node.js simple, sans dépendance.

| Outil | Ce qu'il fait |
|---|---|
| [measure.mjs](skills/zedkit-copy/scripts/measure.mjs) | mesure un brouillon : « vous » contre « je/nous », longueur des phrases, lisibilité, mots creux et d'emphase. Ce sont des indicateurs, pas une prévision de performance |
| [analyse.mjs](skills/zedkit-copy/scripts/analyse.mjs) | la logique de calcul derrière `measure.mjs` |
| [ab-verdict.mjs](skills/zedkit-copy/scripts/ab-verdict.mjs) | lit les résultats d'un A/B test mené ailleurs et dit s'ils suffisent pour conclure à un écart. Il ne lance aucun test |
| [check-review.mjs](skills/zedkit-ux/scripts/check-review.mjs) | vérifie qu'un contrat de revue UX est complet et cohérent. Il ne prouve pas que l'interface est utilisable |
| [find.mjs](skills/zedkit-find/scripts/find.mjs) | cherche dans les fichiers de connaissances à partir de vos mots, en local. C'est une recherche de mots, pas un LLM, un service d'embeddings ou un agent de recherche |

Ce sont les outils livrés dans les paquets. Le dossier `scripts/` à la racine du dépôt est de l'outillage de développement (vérifications, tests, construction) : il n'est pas empaqueté. Plus de détails dans [docs/architecture.md](docs/architecture.md) et [docs/evaluation.md](docs/evaluation.md) (en anglais).

## Ce que ZedKit ne sait pas

Pourquoi votre client a-t-il abandonné son panier hier à 22 h 37 ?

Je n'en sais rien. Votre IA non plus.

Elle peut relever une incohérence, identifier un obstacle potentiel, formuler une hypothèse et proposer une manière de la vérifier.

Pour connaître l'effet réel d'une modification, il faudra encore observer, interroger et mesurer.

| Niveau | Question |
|---|---|
| Conformité | Le travail demandé a-t-il été réalisé ? |
| Qualité | Les choix effectués sont-ils pertinents et justifiables ? |
| Effet réel | Le comportement des utilisateurs a-t-il changé ? |

Les vérifications de ZedKit se situent surtout au premier niveau. Son effet sur de vrais lecteurs ou utilisateurs n'a pas été mesuré, et suivre une méthode ne garantit aucun résultat commercial. La recherche est une simple correspondance de mots : une demande en français trouve moins qu'une demande en anglais. Les exemples sont inventés. Détails : [docs/evaluation.md](docs/evaluation.md) (en anglais).

## Contribuer

Une technique manque ? Un contre-exemple vous semble discutable ? Une référence mérite d'être ajoutée ? Vous avez obtenu un résultat qui contredit une recommandation du dépôt ?

Les contributions sont les bienvenues, y compris si vous n'écrivez pas une ligne de code.

Chaque nouveau projet devrait pouvoir bénéficier de ce qu'on a appris sur les précédents. Les miens comme les vôtres.

[Ouvrir une issue](https://github.com/zedtech-fr/zedkit/issues) · [Guide de contribution](CONTRIBUTING.md)

## Licence

[MIT](LICENSE)
