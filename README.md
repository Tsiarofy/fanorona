## Fanorona 

Fanorona est une application mobile inspiré du jeu traditionnel Malagasy (fanorona).

Les règles du Fanorona et la disposition initiale des pions sont déjà implémentés dans cette version mobile
Avec une programme utilisant l'algorithme ***Minimax avec élagage alpha-bêta*** pour la partie humain VS robot.

## Les règles

- On ne déplace qu'un pion à chaque trait
- Chaque pion se déplace en suivant les lignes tracées et ne peut se déplacer que d'une seule case à chaque pas
- on élimine des points(pions) en avançant ou en reculant linéairement suivant une ligne  
- Tous les points(pions) adverses alignés successivement sur cette ligne sont éliminés(capturés)
- le joueur peut déplacer successivement un pion tant qu'il capture, sinon il ne peut le déplacer qu'une seule fois
- le jeu est terminé lorsque l'un des deux joueurs a perdu tous ces pions

Pour plus de détails sur le jeu, veillez consulter : https://www.youtube.com/watch?v=Bojf-k5JZU8

## Développement

### Prérequis

- Node.js dans une version compatible avec Expo SDK 54
- npm

### Installation et lancement

```bash
git clone https://github.com/Tsiarofy/fanorona.git
cd fanorona
npm ci
npm start
```

Le serveur de développement Expo démarre. Suivez les instructions affichées dans le terminal pour ouvrir l’application sur un appareil ou un simulateur.

Vous pouvez aussi lancer directement une cible :

```bash
npm run android  # Android
npm run ios      # iOS (macOS et Xcode requis)
npm run web      # Navigateur web
```

Pour vérifier le code avec ESLint :

```bash
npm run lint
```

> Le dépôt ne définit actuellement pas de scripts dédiés aux tests automatisés ou à la compilation de production.

## Utilisation

Depuis le menu, choisissez un mode :

- **Joueur vs Joueur** pour jouer à deux sur le même appareil ;
- **Joueur vs IA** pour jouer contre l’ordinateur.

Touchez l’une de vos pièces, puis une destination proposée pour effectuer un déplacement. Selon la capture, le jeu peut demander de choisir une direction ou de poursuivre une capture. En mode multijoueur, le bouton de passage permet de terminer un tour lorsqu’une capture multiple est en cours.

Le score est affiché dans le menu et pendant la partie. Depuis le menu, vous pouvez le remettre à zéro.

  
