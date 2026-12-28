# SPECIFICATION TECHNIQUE — UNIVERSAL MOUNT ENGINE
## Projet : `@wassert/cypress-cucumber-ct`
## Version du document : 1.0
## Objectif : refactoring vers une architecture Universal Mount multi-framework

---

# 1. RÔLE DE L'AGENT IA

Tu agis comme un architecte logiciel senior spécialisé en :

- Cypress Component Testing (CT)
- TypeScript
- Vite
- esbuild
- Cucumber / Gherkin
- `@badeball/cypress-cucumber-preprocessor`
- architectures extensibles par adaptateurs
- publication de packages npm

Tu travailles directement dans le repository VS Code actuellement ouvert.

Ta mission est de faire évoluer le package `@wassert/cypress-cucumber-ct` vers une architecture **Universal Mount**, avec détection hybride des frameworks, sans casser les fonctionnalités existantes.

Tu dois examiner le code réel avant toute modification. Le présent document définit la cible architecturale, mais le repository, les versions réellement installées et les API officielles compatibles restent la source de vérité pour l'implémentation.

Ne prétends jamais qu'une fonctionnalité, un test ou une compatibilité fonctionne sans l'avoir vérifié.

---

# 2. CONTEXTE DU PROJET

Repository :
`https://github.com/ouassimbellout1/cypress-cucumber-ct`

Package npm :
`@wassert/cypress-cucumber-ct`

Le package intègre Cucumber BDD dans Cypress Component Testing avec Vite.

Il doit permettre d'exécuter des fichiers `.feature` avec différents frameworks de composants.

L'état actuel du repository comprend notamment :

- `src/index.ts` : plugin Vite qui transforme les fichiers `.feature` avec esbuild et le preprocessor Badeball.
- `src/stencil.ts` : commande `cy.mount()` qui injecte du HTML dans `[data-cy-root]`.
- `src/react.ts` : adaptateur qui reçoit la fonction `mount` de Cypress React.
- `src/vue.ts` : adaptateur qui reçoit une fonction `mount`.
- `src/svelte.ts` : adaptateur qui reçoit une fonction `mount`.
- Des exports npm distincts pour le Core et les adaptateurs.

Le package doit évoluer sans dupliquer la commande Cypress `mount` dans chaque adaptateur.

IMPORTANT :
Les versions de Cypress, Vite, TypeScript, esbuild et Badeball peuvent évoluer. Lis `package.json`, le lockfile, les configurations et le code avant de décider des API ou des versions. Ne rétrograde pas et ne mets pas à jour une dépendance sans justification et validation.

---

# 3. OBJECTIF PRINCIPAL

Créer une seule API publique de montage :

```ts
cy.mount(component, options);
```

Cette API doit fonctionner avec :

- HTML natif
- React
- Vue
- Angular, uniquement si la version de Cypress et l'intégration officielle le permettent réellement
- Svelte
- Stencil
- Adaptateurs personnalisés

Le moteur central doit être indépendant des frameworks.

Les adaptateurs sont responsables des particularités de rendu, du cycle de vie et du nettoyage propres à chaque framework.

Le développeur doit pouvoir changer de framework sans réécrire ses scénarios Gherkin ni ses Step Definitions, sous réserve des différences intrinsèques de composants et de syntaxe propres aux frameworks.

---

# 4. PRINCIPES D'ARCHITECTURE NON NÉGOCIABLES

1. Le Universal Mount Core ne doit importer aucun runtime React, Vue, Angular, Svelte ou Stencil.
2. La commande Cypress `cy.mount()` doit être enregistrée une seule fois par le Core.
3. Chaque adaptateur doit respecter un contrat commun documenté et typé.
4. Le Core ne doit pas tenter de compiler ou de rendre lui-même les composants d'un framework.
5. Le Core ne doit pas confondre le choix de l'adaptateur de montage avec la configuration `component.devServer` de Cypress.
6. Le plugin Cucumber/Vite doit rester indépendant des frameworks.
7. Les adaptateurs ne doivent pas être chargés implicitement par le simple import du Core.
8. Les dépendances propres à chaque framework doivent rester optionnelles pour les utilisateurs des autres frameworks.
9. Les erreurs de configuration et les ambiguïtés doivent être explicites, avec des messages actionnables.
10. Le comportement existant doit être préservé pendant la migration autant que possible.
11. Aucun code fictif, placeholder ou pseudo-code ne doit être présenté comme une implémentation terminée.
12. Toute modification doit être compilée et testée.

---

# 5. ARCHITECTURE CIBLE

Architecture logique :

```text
PUBLIC API
  |
  |-- cy.mount(component, options)
  |-- configureMount(config)
  |-- registerMountAdapter(adapter)
  |-- getActiveMountAdapter()
  |
UNIVERSAL MOUNT CORE
  |
  |-- Mount command
  |-- Adapter registry
  |-- Framework resolver
  |-- Mount dispatcher
  |-- HTML native renderer
  |-- Options resolver
  |-- Error handling
  |
FRAMEWORK ADAPTERS
  |
  |-- React
  |-- Vue
  |-- Angular (après validation de compatibilité)
  |-- Svelte
  |-- Stencil
  |-- Custom
  |
CYPRESS COMPONENT TESTING
  |
  |-- Browser
  |-- DOM
  |-- Cypress component root

CUCUMBER / VITE INTEGRATION (module transversal et indépendant)
  |
  |-- Feature plugin
  |-- Badeball preprocessor
  |-- Step definitions
  |-- Gherkin scenarios
```

Le diagramme est une séparation logique. Le plugin Cucumber/Vite n'est pas une étape d'exécution du montage dans le navigateur : il transforme les fichiers `.feature` au niveau du bundling.

---

# 6. DÉTECTION HYBRIDE DES FRAMEWORKS

Le système doit proposer deux modes.

## 6.1 Mode automatique

```ts
configureMount({
  framework: 'auto',
});
```

Règles :

- Si un seul adaptateur framework est enregistré, le sélectionner.
- Si plusieurs adaptateurs sont enregistrés et qu'aucun choix explicite n'existe, produire une erreur claire.
- Si aucun adaptateur framework n'est enregistré, permettre le montage HTML natif.
- Un adaptateur personnalisé doit pouvoir être enregistré et sélectionné.
- Ne pas déduire le framework en inspectant arbitrairement l'objet composant : ce mécanisme n'est pas suffisamment fiable.
- Ne pas utiliser `require`, `import()` dynamique ou des API Node dans le runtime navigateur pour détecter les packages installés.

La détection automatique doit se baser principalement sur les adaptateurs effectivement enregistrés.

## 6.2 Mode forcé

Exemples :

```ts
configureMount({
  framework: 'react',
});
```

```ts
configureMount({
  framework: 'vue',
});
```

```ts
configureMount({
  framework: 'stencil',
});
```

Le framework forcé doit correspondre à un adaptateur enregistré. Sinon, retourner une erreur explicite.

## 6.3 Configuration proposée

Adapter cette interface à la meilleure conception TypeScript après inspection :

```ts
export type BuiltInFramework =
  | 'auto'
  | 'html'
  | 'react'
  | 'vue'
  | 'angular'
  | 'svelte'
  | 'stencil'
  | 'custom';

export interface MountConfig {
  framework?: BuiltInFramework | string;
  strict?: boolean;
  log?: boolean;
}
```

Ne pas ajouter d'options qui ne sont pas réellement implémentées.

---

# 7. CONTRAT DES ADAPTATEURS

Concevoir un contrat TypeScript générique, suffisamment souple pour représenter les signatures réelles des fonctions de montage Cypress.

Point de départ à évaluer :

```ts
export interface MountAdapter<TComponent = unknown, TOptions = unknown> {
  name: string;

  mount(
    component: TComponent,
    options?: TOptions
  ): Cypress.Chainable<unknown>;
}
```

Ce contrat est une base, pas une obligation de copier exactement cette signature.

Exigences :

- Le contrat doit être compatible avec les types Cypress réellement installés.
- Les types des options propres à un framework doivent pouvoir être conservés.
- Le Core ne doit pas imposer `props`, `providers` ou `styles` à tous les frameworks si leur sémantique diffère.
- Prévoir un mécanisme d'options communes et un espace d'options spécifiques au framework si nécessaire.
- Définir clairement le cycle de vie et le nettoyage.
- Éviter les `any` non justifiés.
- Documenter les limites du contrat.

Le Core doit fournir une fonction publique :

```ts
registerMountAdapter(adapter);
```

Les adaptateurs peuvent fournir des helpers spécialisés :

```ts
registerReactAdapter(...);
registerVueAdapter(...);
registerSvelteAdapter(...);
```

Ces helpers doivent déléguer au même registre et ne doivent pas enregistrer une deuxième commande `cy.mount()`.

---

# 8. REGISTRE ET RÉSOLUTION

Créer des modules indépendants pour :

- registre des adaptateurs ;
- configuration ;
- résolution de l'adaptateur actif ;
- dispatch du montage ;
- gestion des erreurs.

Comportements à tester :

1. Enregistrement d'un adaptateur valide.
2. Refus ou politique documentée en cas de doublon.
3. Sélection automatique avec un seul adaptateur.
4. Erreur en cas de plusieurs adaptateurs sans choix explicite.
5. Sélection forcée d'un adaptateur enregistré.
6. Erreur si le framework forcé n'est pas enregistré.
7. Montage HTML sans adaptateur framework.
8. Support d'un adaptateur personnalisé.
9. Isolation correcte de l'état entre les contextes de test selon le cycle de vie Cypress.

Ne pas partager un état mutable global sans examiner les conséquences des rechargements, de l'isolation des specs et du mode Cypress open/run.

---

# 9. HTML NATIF

Le HTML natif doit être pris en charge par le Core sans dépendance à un framework.

Exemple :

```ts
cy.mount('<button>Submit</button>');
```

Exigences :

- Monter le contenu dans le root Cypress approprié.
- Ne pas supposer sans vérification que `[data-cy-root]` est toujours le seul mécanisme valide dans toutes les versions de Cypress.
- Respecter le cycle de vie Cypress.
- Éviter les injections ou manipulations DOM non sécurisées inutiles.
- Définir le comportement de remplacement du contenu précédent.
- Prévoir un nettoyage correct entre les tests.
- Documenter que le montage HTML natif n'instancie pas un composant React/Vue/etc.

---

# 10. ADAPTATEURS FRAMEWORK

Créer des adaptateurs séparés.

## React

- Utiliser la fonction de montage officiellement fournie par Cypress pour React, compatible avec la version installée.
- Préserver les options et le typage React.
- Ne pas importer React dans le Core.
- Ne pas réimplémenter le renderer React.

## Vue

- Utiliser le mécanisme Cypress Vue officiellement supporté pour la version installée.
- Préserver les options et le typage Vue.
- Ne pas importer Vue dans le Core.

## Svelte

- Vérifier l'état réel du support Cypress Svelte et les contraintes de version.
- Signaler clairement si le support est alpha, expérimental ou incompatible.
- Ne pas promettre une compatibilité stable sans preuve.

## Stencil

- Conserver l'intégration Stencil existante si elle est valide.
- Gérer l'enregistrement des custom elements conformément au projet Stencil.
- Ne pas confondre injection HTML et rendu/initialisation de composants Stencil.
- Vérifier le cycle de vie et le nettoyage.

## Angular

- Ne l'ajouter que si une intégration Cypress CT compatible et maintenue est identifiée.
- Vérifier la version Angular et les API Cypress.
- Ne pas inventer un adaptateur Angular basé sur une fonction générique si cela ne monte pas réellement les composants Angular.

## Custom Adapter

Fournir une API publique documentée permettant à un utilisateur d'enregistrer son propre adaptateur sans modifier le Core.

---

# 11. INDÉPENDANCE CUCUMBER / VITE

Le plugin actuel de transformation des fichiers `.feature` doit être isolé dans un module Cucumber.

Conserver autant que possible l'API existante :

```ts
createCucumberFeaturePlugin(config);
```

Exigences :

- Continuer à utiliser `@badeball/cypress-cucumber-preprocessor`.
- Continuer à transformer les `.feature` avec esbuild si la méthode est toujours compatible.
- Préserver les imports et transformations Vite standards pour les autres fichiers.
- Ne pas importer de runtime de framework dans le plugin Cucumber.
- Préserver les Step Definitions et le reporting existant.
- Vérifier le traitement des dépendances externes et les éventuels conflits de bundling.
- Ne pas modifier le comportement Cucumber sans tests de non-régression.

Les scénarios Gherkin ne doivent pas être liés à un framework.

Exemple :

```gherkin
Feature: Button Component

  Scenario: Button remains visible after clicking
    Given the button is mounted
    When I click the button
    Then the button should remain visible
```

Les Step Definitions doivent continuer à utiliser :

```ts
cy.mount(...);
```

---

# 12. STRUCTURE DE DOSSIERS CIBLE

Proposition à adapter à la structure existante sans déplacer inutilement les fichiers :

```text
src/
├── core/
│   ├── mount-command.ts
│   ├── mount-dispatcher.ts
│   ├── mount-registry.ts
│   ├── mount-config.ts
│   ├── mount-resolver.ts
│   ├── mount-types.ts
│   ├── html-mount.ts
│   └── errors.ts
│
├── adapters/
│   ├── react/
│   │   └── index.ts
│   ├── vue/
│   │   └── index.ts
│   ├── angular/
│   │   └── index.ts
│   ├── svelte/
│   │   └── index.ts
│   ├── stencil/
│   │   └── index.ts
│   └── custom/
│       └── index.ts
│
├── cucumber/
│   ├── feature-plugin.ts
│   └── types.ts
│
└── index.ts

tests/
├── unit/
│   ├── registry.spec.ts
│   ├── resolver.spec.ts
│   └── dispatcher.spec.ts
├── integration/
│   ├── html/
│   ├── react/
│   ├── vue/
│   ├── angular/
│   ├── svelte/
│   └── stencil/
└── cucumber/
    └── mount.feature

examples/
├── html/
├── react/
├── vue/
├── angular/
├── svelte/
└── stencil/

docs/
├── architecture.md
├── adapters.md
└── migration.md
```

Ne crée pas des dossiers vides ou des exemples non fonctionnels uniquement pour reproduire cette arborescence. Priorise une implémentation cohérente et testée.

---

# 13. API PUBLIQUE ET EXPORTS NPM

API cible :

```ts
import {
  configureMount,
  registerMountAdapter,
  getActiveMountAdapter,
} from '@wassert/cypress-cucumber-ct';
```

Exports spécialisés envisagés :

```ts
import {
  registerReactAdapter,
} from '@wassert/cypress-cucumber-ct/react';

import {
  registerVueAdapter,
} from '@wassert/cypress-cucumber-ct/vue';

import {
  registerSvelteAdapter,
} from '@wassert/cypress-cucumber-ct/svelte';

import '@wassert/cypress-cucumber-ct/stencil';
```

Angular uniquement après validation de la compatibilité.

Mettre à jour les champs `exports`, `types`, `main`, `module` et le script de build en cohérence.

Vérifier les formats ESM et CommonJS si le package continue à les publier.

Le Core ne doit pas charger les adaptateurs à l'import.

Éviter les imports circulaires.

Vérifier les types générés et les chemins d'exports réels dans `dist`.

---

# 14. PEER DEPENDENCIES ET DÉPENDANCES OPTIONNELLES

Analyser la stratégie de dépendances actuelle avant de la modifier.

Objectifs :

- Cypress reste une dépendance peer selon la stratégie actuelle du package.
- Vite, esbuild et Badeball restent correctement déclarés selon leur utilisation réelle.
- Les runtimes et outils spécifiques aux frameworks ne deviennent pas des dépendances obligatoires du Core.
- Les adaptateurs spécialisés déclarent leurs dépendances de manière appropriée.
- Les utilisateurs React ne doivent pas devoir installer Vue, Angular, Svelte ou Stencil.
- Les utilisateurs HTML natif ne doivent pas devoir installer un framework.

Ne pas déclarer automatiquement tous les frameworks dans les `peerDependencies` obligatoires du package principal.

Valider le comportement npm avec `npm pack` et un projet consommateur de test.

---

# 15. CONFIGURATION CYPRESS : DISTINCTION OBLIGATOIRE

Ne pas confondre :

1. La configuration du serveur de développement Cypress.
2. La configuration du moteur Universal Mount.

Exemple conceptuel :

```ts
component: {
  devServer: {
    framework: 'react',
    bundler: 'vite',
  },
}
```

Cette configuration appartient à Cypress et à son processus de compilation.

La configuration du package :

```ts
configureMount({
  framework: 'react',
});
```

choisit l'adaptateur qui effectue le montage dans le navigateur.

Le Universal Mount ne remplace pas le framework ou le bundler du devServer.

Si un framework personnalisé nécessite une intégration Cypress Framework Definition, traiter ce sujet séparément. Ne pas prétendre que le Universal Mount fournit automatiquement une intégration Launchpad Cypress pour tous les frameworks.

---

# 16. PLAN DE REFACTORING

Exécuter les phases dans l'ordre. Ne pas passer à la suivante si la phase précédente ne compile pas ou si ses tests échouent.

## PHASE 0 — AUDIT DU REPOSITORY

Avant toute modification :

1. Lire `package.json`.
2. Lire le lockfile.
3. Lire `tsconfig.json`.
4. Lire tous les fichiers `src`.
5. Lire les configurations Cypress.
6. Examiner les exemples existants.
7. Examiner les workflows GitHub Actions.
8. Identifier les tests actuels.
9. Vérifier les versions réellement installées.
10. Identifier les API Cypress disponibles dans ces versions.

Produire un court rapport d'audit :
- architecture existante ;
- problèmes identifiés ;
- compatibilités ;
- risques ;
- fichiers à modifier ;
- stratégie de migration.

Ne pas commencer par réécrire tout le package.

## PHASE 1 — CORE FOUNDATION

Implémenter :

- types communs ;
- registre ;
- configuration ;
- resolver ;
- dispatcher ;
- commande Cypress unique ;
- montage HTML natif ;
- gestion des erreurs.

Ajouter les tests unitaires du Core.

Critère de sortie :
le Core compile et ses tests unitaires passent sans importer de framework.

## PHASE 2 — ADAPTATEURS EXISTANTS

Migrer dans cet ordre :

1. Stencil
2. React
3. Vue
4. Svelte

Chaque adaptateur doit utiliser le contrat commun.

Préserver temporairement les anciennes fonctions :

- `registerReactMount()`
- `registerVueMount()`
- `registerSvelteMount()`
- l'import Stencil existant

Si possible, les conserver comme alias de compatibilité avec une documentation de dépréciation.

Ne pas supprimer une API existante sans vérifier son usage dans les exemples et les tests.

## PHASE 3 — DÉTECTION HYBRIDE

Implémenter :

- sélection automatique ;
- sélection forcée ;
- détection d'absence d'adaptateur ;
- gestion des doublons ;
- gestion de plusieurs adaptateurs ;
- messages d'erreur ;
- comportement déterministe en Cypress open et run.

Tester chaque scénario.

## PHASE 4 — DÉCOUPLAGE CUCUMBER

Isoler le plugin Cucumber/Vite.

Conserver l'API publique existante `createCucumberFeaturePlugin()`.

Vérifier que les `.feature` sont toujours transformés et exécutés.

Tester les Step Definitions utilisant `cy.mount()`.

## PHASE 5 — FRAMEWORKS SUPPLÉMENTAIRES

Évaluer Angular à partir de la documentation et des API réellement disponibles.

Ne l'implémenter que si l'intégration est techniquement supportée.

Ajouter ensuite le Custom Adapter et un exemple minimal fonctionnel.

## PHASE 6 — VALIDATION ET RELEASE

Exécuter :

- typecheck ;
- build ;
- tests unitaires ;
- tests d'intégration ;
- tests Cucumber ;
- tests des exemples ;
- `npm pack` ;
- installation du package packagé dans un projet consommateur de test.

Mettre à jour :

- README ;
- documentation API ;
- guide des adaptateurs ;
- guide de migration ;
- CHANGELOG ;
- exports npm ;
- workflows CI si nécessaire.

Ne pas publier sur npm et ne pas pousser de commit sans demande explicite de l'utilisateur.

---

# 17. TESTS ET CRITÈRES D'ACCEPTATION

La livraison doit démontrer les comportements suivants :

| Cas | Résultat attendu |
|---|---|
| HTML sans framework | Montage réussi |
| Un adaptateur React enregistré en auto | React sélectionné |
| Un adaptateur Vue enregistré en auto | Vue sélectionné |
| Un adaptateur Stencil enregistré en auto | Stencil sélectionné |
| Framework forcé | Adaptateur demandé sélectionné |
| Framework forcé non enregistré | Erreur explicite |
| Plusieurs adaptateurs en auto | Erreur explicite ou règle déterministe documentée |
| Adaptateur personnalisé | Montage réussi |
| Adaptateur dupliqué | Erreur ou comportement documenté |
| Cucumber avec HTML | Scénario exécuté |
| Cucumber avec chaque framework validé | Scénario exécuté |
| Nettoyage entre tests | Pas de résidu de montage |
| Import du Core seul | Aucun runtime framework chargé |
| Installation npm packagée | Imports et types fonctionnels |

Ne pas marquer un framework comme supporté tant que son test d'intégration n'a pas été exécuté avec une configuration compatible.

---

# 18. MIGRATION ET VERSIONNEMENT

Préserver autant que possible les API publiques actuelles.

Stratégie recommandée :

- refactoring interne sans changement inutile de l'API ;
- alias de compatibilité pour les anciennes fonctions ;
- documentation des nouvelles API ;
- dépréciation progressive ;
- version majeure seulement si une rupture de compatibilité est réellement nécessaire.

Ne pas augmenter arbitrairement la version du package.

Ne pas publier automatiquement.

---

# 19. EXIGENCES DE QUALITÉ

- TypeScript strict autant que possible.
- Pas de `any` non justifié.
- Pas de dépendances framework dans le Core.
- Pas de duplication de `Cypress.Commands.add('mount', ...)`.
- Pas d'import dynamique Node dans le navigateur.
- Pas de détection fragile par inspection de l'objet composant.
- Pas de code mort.
- Pas de fichiers vides.
- Pas de pseudo-code dans les fichiers de production.
- Pas de modifications sans rapport avec l'objectif.
- Pas de changement de dépendance sans justification.
- Messages d'erreur explicites.
- Documentation alignée sur le comportement réellement livré.
- Tests reproductibles en local et en CI.

---

# 20. MÉTHODE DE TRAVAIL OBLIGATOIRE POUR L'AGENT VS CODE

Travaille par petites étapes vérifiables.

Pour chaque phase :

1. Explique brièvement les fichiers concernés.
2. Propose les changements.
3. Implémente uniquement la phase en cours.
4. Lance les commandes de vérification disponibles.
5. Analyse les erreurs.
6. Corrige les régressions introduites.
7. Résume les fichiers créés/modifiés.
8. Indique les tests réellement exécutés et leur résultat.
9. Signale les points non vérifiés.

Ne remplace pas tout le repository en une seule opération.

Ne supprime pas les fonctionnalités existantes avant d'avoir prouvé leur remplacement.

Ne modifie pas les fichiers de configuration ou les versions des dépendances sans expliquer pourquoi.

Si une API Cypress ou framework est incertaine, consulte la documentation correspondant à la version installée ou indique clairement le blocage avant de coder.

À la fin de chaque phase, attends la validation de l'utilisateur avant de passer à la suivante, sauf si l'utilisateur demande explicitement l'exécution complète de toutes les phases.

---

# 21. LIVRABLE FINAL ATTENDU

À la fin du refactoring, fournir :

1. Universal Mount Core fonctionnel.
2. Une seule commande Cypress `cy.mount()`.
3. Détection automatique et sélection forcée.
4. Adaptateurs validés pour les frameworks effectivement supportés.
5. Adaptateur personnalisé documenté.
6. HTML natif sans framework.
7. Plugin Cucumber indépendant des frameworks.
8. Compatibilité avec les API existantes selon la stratégie retenue.
9. Types TypeScript publiés.
10. Exports npm vérifiés.
11. Tests unitaires et d'intégration.
12. Exemples fonctionnels.
13. Documentation et guide de migration.
14. Rapport final des validations et limitations.

---

# 22. PREMIÈRE ACTION À EFFECTUER

Commence exclusivement par la **PHASE 0 — AUDIT DU REPOSITORY**.

Ne modifie aucun fichier pendant cet audit.

Inspecte le repository réellement ouvert dans VS Code, puis fournis :

- l'architecture actuelle ;
- les versions et API pertinentes ;
- les problèmes concrets ;
- les incompatibilités éventuelles ;
- les fichiers concernés ;
- le plan d'implémentation adapté au code réel.

Après le rapport d'audit, attends mon approbation avant de commencer la PHASE 1.

**Objectif final : construire un Universal Mount Engine robuste, extensible, indépendant des frameworks et intégré proprement à Cypress Component Testing et Cucumber.**
