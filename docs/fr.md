# Neo Smart Blinds

Volets roulants et stores Neo Smart Blinds : ouvrir, fermer, position

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **Neo Smart Blinds** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

L'intégration dialogue avec votre **Neo Smart Controller** sur votre réseau local (API HTTP locale, sans cloud ni compte). Ouvrez l'onglet **Configuration** et renseignez :

- **Adresse du contrôleur** : l'adresse IP ou le nom d'hôte du contrôleur (donnez-lui une IP fixe dans votre box).
- **Port du contrôleur** : 8838 par défaut.
- **Volets** : un volet par ligne (ou séparés par `;`), au format `Nom=code`, par ex. `Salon=123456.1`. Le code est l'identifiant du contrôleur, un point, puis le canal du volet. Renommer un volet ne change pas son appareil Gladys, car c'est le code qui l'identifie.

Enregistrez, puis utilisez **Tester la connexion** pour vérifier que le contrôleur répond.

## Utilisation

Ouvrez l'onglet **Découverte** : chaque volet configuré apparaît comme un appareil à deux caractéristiques, l'**état** (ouvrir / arrêter / fermer) et la **position** (0 % fermé, 100 % ouvert). Ajoutez-les à vos pièces et tableaux de bord.

Le contrôleur Neo ne sait pas où se trouve réellement un volet : Gladys affiche la dernière position **commandée**. Un volet déplacé avec sa télécommande n'est pas répercuté.

## Scènes et tableaux de bord

- **Déclencheur** _Connexion du contrôleur modifiée_ : se déclenche quand le contrôleur ne répond plus ou répond à nouveau (filtre sur l'état ; variables `status` et `host`). Le contrôleur est vérifié chaque minute.
- **Action** _Ouvrir, fermer ou arrêter un volet_, et **action** _Régler la position d'un volet_ (0 à 100). Toutes deux renvoient `sent`.
- **Widget** _Volets_ : position en direct des volets (jusqu'à 4), connexion du contrôleur, boutons _Tout ouvrir_ / _Tout arrêter_ / _Tout fermer_.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-neo-smart-blinds/issues).
