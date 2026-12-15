# Flow Focus

[![English](https://img.shields.io/badge/README--English-1f6feb?style=flat-square)](../README.md)
[![Русский](https://img.shields.io/badge/README--%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B8%D0%B9-1f6feb?style=flat-square)](README.ru.md)
[![中文](https://img.shields.io/badge/README--%E4%B8%AD%E6%96%87-1f6feb?style=flat-square)](README.zh.md)
[![Español](https://img.shields.io/badge/README--Espa%C3%B1ol-1f6feb?style=flat-square)](README.es.md)
[![हिन्दी](https://img.shields.io/badge/README--%E0%A4%B9%E0%A4%BF%E0%A4%A8%E0%A5%8D%E0%A4%A6%E0%A5%80-1f6feb?style=flat-square)](README.hi.md)
[![العربية](https://img.shields.io/badge/README--%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9-1f6feb?style=flat-square)](README.ar.md)
[![Português](https://img.shields.io/badge/README--Portugu%C3%AAs-1f6feb?style=flat-square)](README.pt.md)
[![Français](https://img.shields.io/badge/README--Fran%C3%A7ais-1f6feb?style=flat-square)](README.fr.md)

[![Soutenir le projet — CloudTips](https://img.shields.io/badge/Soutenir%20le%20projet-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Chaîne Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/Cha%C3%AEne%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Un minuteur pour celles et ceux qui ont du mal à se mettre au travail. Son rôle est d’aider à entrer dans un état de flux, de donner un temps de départ pour commencer à travailler, puis de continuer jusqu’à la fatigue.

## Pourquoi pas Pomodoro ?

Pomodoro est conçu pour les personnes qui supportent facilement le travail lui-même comme la pause obligatoire. Si une personne est inattentive ou a une faible concentration, 25 minutes peuvent suffire à peine pour entrer dans le rythme de travail, et la pause peut aussitôt la faire décrocher, la distraire et l’empêcher de s’y remettre.

Flow Focus fonctionne autrement. Après une session, l’application ne décide rien d’elle-même : tu as le choix — continuer si tu as réussi à trouver ton rythme, prendre du repos ou terminer. Rien ne démarre automatiquement. « Continuer » ajoute une session de plus, et tu peux ainsi avancer jusqu’à décider de te reposer.

Se lancer est généralement plus difficile que le travail lui-même. C’est pourquoi la session par défaut est courte, 15 minutes : un tel intervalle est facile à commencer, tout en étant suffisant pour se plonger dans la tâche.

## Fonctionnalités

- **Session de focus.** 15 minutes par défaut, des préréglages de 5 à 45 minutes et une durée personnalisée de 15 secondes à 3 heures.
- **Choix après la session.** Continuer, prendre du repos ou terminer. Rien ne se lance tout seul.
- **Pause.** Sans limite ou avec un minuteur de 1, 3, 5, 10 ou 15 minutes ; le temps de la session ne s’écoule pas.
- **Repos.** Des préréglages de 5 à 45 minutes et une durée personnalisée, 30 minutes par défaut. Il s’active en haut avec l’onglet « Repos », comme dans Pomofocus, et se termine quand tu veux.
- **Son.** Un signal de fin au choix (réveil, cloche, bol, bois, signal), un bruit de fond (pluie, café, brun, blanc) avec un volume séparé et de brefs sons de clic. Par défaut, un bref double tintement de cloche (CC0, ~2 s), et non une synthèse. Le signal ne se perd pas dans un onglet en arrière-plan : le moment de la fin est programmé directement dans le moteur audio et doublé par un minuteur dans un web worker ; si le navigateur a figé le son, la sonnerie se rattrape au retour dans l’onglet. Tout se trouve dans `assets/audio` et fonctionne hors ligne ; l’origine et les licences sont indiquées dans `assets/audio/CREDITS.md`.
- **Tâches.** Une liste avec des minutes de travail. La tâche active se choisit d’un clic et les minutes de focus lui sont comptabilisées. Les tâches sont numérotées par priorité (1 en haut) et se réordonnent en glissant la poignée ; le temps passé peut être réinitialisé pour une tâche ou pour toutes.
- **Statistiques.** Sessions et minutes du jour, graphique des sept derniers jours, meilleure série, série de jours, totaux et export CSV. Les données sont stockées dans localStorage et ne sont envoyées nulle part.
- **Récupération.** L’état survit à un rechargement : tu peux fermer l’onglet au milieu d’une session ou d’une pause.
- **Apparence et langue.** Huit thèmes et huit langues d’interface, changés avec le bouton « Design ».

## Soutenir le projet

Flow Focus est gratuit : sans inscription, sans publicité et sans version payante. Si le minuteur t’aide, tu peux soutenir l’auteur du montant de ton choix via CloudTips :

[![Soutenir le projet — CloudTips](https://img.shields.io/badge/Soutenir%20le%20projet-CloudTips-eab543?style=for-the-badge&labelColor=1a1408&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHZpZXdCb3g9JzAgMCAyNCAyNCc%2BPHBhdGggZmlsbD0nJTIzMDAwJyBkPSdNMTIgMjFzLTgtNS4zLTgtMTFhNC42IDQuNiAwIDAgMSA4LTMgNC42IDQuNiAwIDAgMSA4IDNjMCA1LjctOCAxMS04IDExeicvPjwvc3ZnPg%3D%3D)](https://pay.cloudtips.ru/p/314e7969)
[![Chaîne Telegram — @X3aBapkaTriangle](https://img.shields.io/badge/Cha%C3%AEne%20Telegram-%40X3aBapkaTriangle-26A5E4?style=for-the-badge&labelColor=0d1a12&logo=telegram&logoColor=white)](https://t.me/X3aBapkaTriangle)

Site du projet : **https://portalT4.github.io/Flow-Focus/**. Actualités du projet et notes de développement sur la [chaîne Telegram](https://t.me/X3aBapkaTriangle).

## Licence

Le code est distribué sous licence MIT — voir `LICENSE`. Les sons de `assets/audio` sont CC0/domaine public ; les détails figurent dans `assets/audio/CREDITS.md`.
