# Cyberviolences — comprendre, dialoguer, agir

Site de sensibilisation pour les parents d’élèves et les équipes du programme **pHARe**,
construit autour de deux objets :

1. **un diaporama de 17 écrans**, projectable en salle (navigation clavier, plein écran,
   sommaire, impression) ;
2. **un dictionnaire de 50 mots**, qui s’ouvre sur un nuage de mots cliquable en trois
   couleurs — rouge pour le cyberharcèlement, bleu pour les pratiques numériques, violet
   pour les usages et plateformes — avec une recherche classique et des fiches détaillées.

**En ligne :** <https://all-inclusives.github.io/cyber-violences/>

Le site est **statique** : pas de serveur, pas de base de données, pas de cookie, pas de
traceur, aucun appel réseau externe. Poids total : **environ 2 Mo** (dont 1,5 Mo d’affiches et 330 Ko de police
Marianne).

---

## Structure du dépôt

```
.
├── index.html            Accueil : le constat, la thèse, les deux portes d’entrée
├── presentation.html     Diaporama (17 écrans)
├── dictionnaire.html     Nuage de mots + recherche + liste des 50 fiches
├── fiche.html            Gabarit d’une fiche, alimenté par ?t=<identifiant>
├── ressources.html       Contacts, cadre légal, sources des chiffres
├── memo.html             Fiche-mémo A4 imprimable (recueil de la preuve)
├── algospeak.html        Dictionnaire des emojis détournés
├── 404.html              Page d’erreur
├── .nojekyll             Empêche GitHub de retraiter les fichiers avec Jekyll
├── assets/
│   ├── css/style.css     Tout le design (jetons de couleur, composants, responsive, impression)
│   ├── js/app.js         Menu, apparitions au défilement, compteurs
│   ├── js/deck.js        Diaporama : rendu, clavier, plein écran, sommaire
│   ├── js/dico.js        Nuage de mots, recherche, filtres
│   ├── js/fiche.js       Rendu d’une fiche
│   ├── js/algospeak.js   Rendu, recherche et filtres des emojis
│   ├── fonts/            Marianne (Regular, Italic, Medium, Bold, ExtraBold)
│   └── img/              Marque, QR code et affiches
|   -- logo/             Logo de la collection All Inclusive
├── data/
│   ├── slides.json       Contenu des 17 écrans
│   └── dictionnaire.json Contenu des 50 fiches
    └── emojis.json       Contenu des 103 emojis
├── CORRECTIONS.md        Journal des corrections factuelles et juridiques, avec sources
└── README.md
```

**Tout le contenu éditorial est dans `data/`.** Les pages HTML ne contiennent que la
structure ; modifier un texte ne demande donc pas de toucher au code.

---

## Modifier le contenu

### Une fiche du dictionnaire

Dans `data/dictionnaire.json` :

```json
{
  "id": "vpn",
  "categorie": "pratique",
  "terme": "VPN",
  "termeSource": "VPN (Virtual Private Network)",
  "alias": "Virtual Private Network",
  "mot": "VPN",
  "trad": "Réseau privé virtuel",
  "definition": "…",
  "exemple": "…",
  "conseils": "…",
  "reflexes": "…",
  "recherche": "…"
}
```

- `categorie` : `harcelement` (rouge), `pratique` (bleu) ou `plateforme` (violet).
- `mot` : le libellé court affiché dans le nuage.
- `recherche` : version du texte sans accents, en minuscules — c’est sur ce champ que
  porte la recherche.
- Pour les plateformes, les champs sont différents : `atouts`, `vigilance`, `chiffre`,
  `conseils`.

Pour ajouter une fiche : dupliquez un bloc, donnez-lui un `id` unique (sans accent ni
espace) et mettez à jour les compteurs affichés dans `dictionnaire.html` (50, 20, 21, 9).

### Un écran du diaporama

Dans `data/slides.json`, chaque écran a un `type` qui détermine sa mise en page :
`cover`, `cards2`, `cards3`, `statement`, `compare`, `split`, `steps`, `capture`,
`levels`, `toolbox`, `bilan`, `final`.

### Les affiches et le QR code

`assets/img/affiches/` contient les trois affiches du programme, converties en PNG haute
résolution (elles étaient des objets vectoriels dans le PowerPoint) et proposées au
téléchargement sur la page Ressources.

`assets/img/qr-site.png` — et sa version vectorielle `qr-site.svg` — est le QR code qui
pointe vers <https://all-inclusives.github.io/cyber-violences/>. Il est utilisé sur le
dernier écran du diaporama et sur la page Ressources. Si l’adresse change, régénérez-le et
remplacez les deux fichiers :

---

## Publier / mettre à jour

Le dépôt est publié par GitHub Pages depuis la branche `main`, dossier racine.

```bash
git add .
git commit -m "Mise à jour du contenu"
git push
```

Le site est reconstruit automatiquement en une à deux minutes.

### Tester en local

Ouvrir `index.html` par double-clic **ne fonctionne pas** : les navigateurs bloquent la
lecture des fichiers JSON en `file://`. Il faut un petit serveur :

```bash
python -m http.server 8000
# puis http://localhost:8000
```

---

## Charte et accessibilité

- **Typographie** : Marianne, police de l’État français, embarquée dans `assets/fonts/`.
- **Couleurs** : bleu Marianne `#000091`, rouge `#b3141c`, violet `#63419b`, jaune
  `#f9c846` en accent, encre `#161616`.
- **Clavier** : navigation complète, lien « Aller au contenu », libellés ARIA. Le
  diaporama répond à `←` `→` `Espace` `Page↑` `Page↓` `Début` `Fin` `F` (plein écran)
  et `O` (sommaire).
- **Mouvement** : les animations respectent `prefers-reduced-motion` ; le contenu reste
  visible si JavaScript est désactivé.
- **Impression** : chaque fiche a un bouton Imprimer ; la feuille de style d’impression
  masque la navigation et conserve le texte intégral.

---

## Sources et avertissement

Les chiffres du bilan australien et les références juridiques ont été vérifiés en
décembre 2026. Le détail des corrections figure dans [CORRECTIONS.md](CORRECTIONS.md).
Les études citées sont des travaux publiés : elles ne constituent pas une position
officielle de l’Éducation nationale.

Le contenu n’est pas un avis juridique. En cas de situation réelle, le réflexe reste le
**3018** (gratuit, anonyme, 7j/7 de 9 h à 23 h) et, pour les contenus illicites,
**Pharos** (internet-signalement.gouv.fr).
