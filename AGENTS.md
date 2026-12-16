# Instructions de développement

- Français, sans tiret cadratin dans les textes visibles.
- Préserver les deux parcours complémentaires et la sauvegarde locale. Pas de compte, serveur ou dépendance obligatoire pour la V1.
- Ne pas révéler les solutions à Vincent dans les messages ou rapports. Ne pas placer de bible secrète de scénario dans le dépôt public.
- Le prototype P00 est indépendant du dossier 001. Préserver les identifiants de sauvegarde ou prévoir une migration.
- Vérifier les deux parcours, les erreurs, le mobile, le clavier et la reprise avant publication. Ne pas affirmer qu’un test ou déploiement a réussi sans vérification.
- Les références géographiques réelles sont publiques et vérifiées, les affaires et personnages fictifs. Respecter les licences et prévoir un secours pour les recherches externes.
- Maintenir un journal des décisions et des commits dans la documentation de projet privée. Ne pas exposer les liens privés ou informations personnelles dans ce dépôt.

## PWA
- Concevoir mobile-first : iPhone/Android, affichage standalone, safe areas, zones tactiles 44 px, formulaires lisibles, clavier et accessibilité.
- Préserver manifest.webmanifest et les icônes PNG locales. Garder les chemins relatifs pour GitHub Pages.
- Pour chaque version, actualiser la liste de précache et la version de CACHE dans sw.js. Ne jamais effacer les sauvegardes localStorage lors d’une mise à jour du service worker. Ne mettre en cache que les ressources du jeu.
- Prévoir le jeu hors ligne après chargement complet, l’aide à l’installation et la migration manuelle des sauvegardes Safari vers l’app iOS. Ne pas garantir une conservation permanente.
- Tester installation iOS/Android, mise à jour, hors ligne et reprise après fermeture sur appareils réels.

## Affectation du personnage
- Un seul personnage par espace de stockage du jeu. Demander une confirmation explicite avant la première affectation, puis conserver le rôle dans la clé globale indice-de-lautre:character:v1. À chaque ouverture, reprendre directement son terminal. Aucun changement de personnage dans l’interface.
- Migrer les joueurs du prototype qui disposent déjà d’un rôle enregistré (clé P00 last) sans perdre leur progression. La réinitialisation de la progression ne supprime pas l’affectation. Le verrou est local, non une authentification ; ne pas promettre qu’il résiste à l’effacement des données du navigateur.

## États des étapes
- Coche verte : étape terminée. Sablier : étape accessible et en cours. Verrou : étape indisponible, non cliquable. Les étapes terminées restent consultables ; carte, carnet et sauvegarde restent libres.
- P00 : dossier 000 sur le commissariat, identifiant de sauvegarde P00 inchangé ; briefing séparé de la carte d’accueil et validé par le bouton de consultation ; pièces validées par le constat individuel ; transmission validée par le rapport commun. Le dossier 001 reste visible et verrouillé tant qu’il n’est pas publié.

- Les services permanents utilisent des pictogrammes neutres avant le titre : carte pliée, carnet avec stylo, disquette. Aucun indicateur de progression sur ces outils.

## Visuels des dossiers
- Sur l’accueil du commissariat, toutes les couvertures d’enquête utilisent la classe commune case-card et le même format responsive, indépendamment de leur état de verrouillage. Conserver les photographies d’ambiance propres à chaque affaire.
- Privilégier des documents visuels locaux, accessibles et légers sur téléphone : SVG/HTML pour les pièces, photos compressées lorsque nécessaires. Réutiliser les portraits existants ; éviter les polices et images externes obligatoires.
- Distinguer visuels d’ambiance et pièces exploitables ; vérifier la cohérence avec les faits, le rôle et les étapes déverrouillées. Conserver un texte lisible de chaque pièce, offrir un agrandissement tactile. Les SVG intégrés à index.html sont inclus dans le précache sans requête additionnelle.

## Clarté des missions
- Chaque écran annonce l’objectif actuel, les actions concrètes et le prochain écran. Après échange des codes, afficher un briefing de Jack avec les pièces précises à confronter et des raccourcis vers son propre dossier. Distinguer code technique et indice narratif ; ne pas révéler la déduction. Réafficher les consignes lors de la reprise, conserver les sauvegardes. Une étape validée affiche un bouton explicite pour poursuivre.

## Dossier 001
- Le dossier 001 s’ouvre après P00 (ou reprend une sauvegarde 001 existante). Les deux progressions restent séparées. La clé d’affectation du rôle ne change pas. Le moteur et les données de l’affaire résident dans cases/ ; les scripts sont précachés. La bible secrète et les corrigés éditoriaux restent dans le Drive privé. Le code public est inspectable, ne pas prétendre à une confidentialité technique.
- Cinq chapitres, deux parcours de quatre pièces chacun, constat individuel, code du partenaire, deux déductions communes, bilan final. Déverrouiller séquentiellement, garder les anciennes pièces consultables et les outils permanents disponibles. Toute recherche externe a un secours interne. Réponse et code normalisés ; valider les parcours et les sauvegardes avant chaque livraison. Conserver le cache cohérent avec les fichiers HTML/JS.

## Dossier 002
- Troisième aventure après P00 et 001. Branche de préparation dossier-002. Sauvegarde 002 séparée, retour et reprise sans modifier le rôle. Ouvrir depuis le bilan 001 ou le commissariat lorsque 001 est terminé. Cinq chapitres avec scènes, transitions et cliffhangers ; visuels vectoriels locaux et plans de secours. Douze photographies générées originales (six portraits, six ambiances) compressées en WebP et précachées ; reconstitutions SVG pour preuves et plans exacts ; trois indices gradués par question. Recette Chromium en émulation mobile avec ressources locales injectées et stockage simulé : parcours, indices gradués, zoom de 100 à 250 %, import/export et reprise contrôlés. Cache et réseau simulés pour le service worker. Tests sur appareils physiques, installation PWA réelle et Google Earth/Street View interactifs à confirmer. Aucun corrigé éditorial dans GitHub.
