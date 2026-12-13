# AJOUTER-UN-PROJET.md — Guide d'ajout de contenu

> **À qui ce fichier s'adresse.** À un agent (ou un humain) qui ne connaît pas le projet et qui
> doit ajouter un projet, une catégorie, une famille ou une série sur le portfolio de Ian
> Bossut‑Gandou, **même longtemps après la fin du site**. Il est autonome : tout ce qu'il faut
> pour ne rien casser est ici. `AGENTS.md` reste le manuel général (histoire des choix, dettes,
> conventions) ; ce guide-ci est le mode d'emploi opérationnel.
>
> **État du document.** Les mises en page des projets ne sont pas terminées (lot typographie et
> réglages de mise en page encore à faire). Les recettes de données, d'images et de structure
> sont stables ; les sections « mises en page » (§2.2, §3.3, §4.2) devront être relues et
> complétées quand ce travail sera fini. Voir §7.

---

## 1. Les trois systèmes de contenu (à comprendre avant d'écrire)

Il n'y a **ni build, ni base de données, ni CMS**. Chaque page de domaine a son propre système,
sans abstraction commune. Ajouter un projet ne se fait donc pas de la même façon partout :

| Page | Système | Où est le contenu | Ce qu'on ajoute |
|---|---|---|---|
| `numerique.html` | **Tableau JS** + rendu dynamique | `var CATS = [` dans le `<script>` de la page | un objet dans `projets`, ou une catégorie dans `CATS` |
| `photographie.html` | **HTML en dur** + moteur `app.js` | directement dans le `<main class="domain-content">` de chaque axe | un `<article class="pr-card">` ou une `<section class="pe-section">` |
| `plastique.html` | **Tableau JS** + rendu dynamique | `var CATS = [` dans le `<script>` de la page | un objet dans `projets`, ou une famille dans `CATS` |
| `index.html` | **Bulles en dur** + timeline GSAP | trois `<a class="bubble-card">` | rien de « données » : voir §5 |

Deux conséquences pratiques :

- Sur Numérique et Plastique, on **ne touche jamais au HTML des projets** : le rendu est construit
  par le script de la page. Une faute de virgule dans `CATS` casse tout le rayon.
- Sur Photographie, il n'y a **aucun tableau** : le contenu, c'est le HTML. `app.js` découvre
  automatiquement les cartes et les sections ; il n'y a aucune liste à tenir à jour.

Repères de recherche (les numéros de ligne bougent, les chaînes non) :

| Besoin | Chercher |
|---|---|
| Données Numérique | `var CATS = [` dans `numerique.html` |
| Données Plastique | `var CATS = [` et `var IMG = 'images/plastique/'` dans `plastique.html` |
| Axe photo Pro | `id="domaine-pro"` puis `<div class="pr-ref">` |
| Axe photo Expressive | `id="domaine-exp"` puis `<div class="pe">` |
| Phrase « quatre familles » | `Quatre familles de travail` dans `plastique.html` |

---

## 2. Numérique — `numerique.html`

### 2.1 Le modèle de données

Un rayonnage : trois catégories à gauche, un aperçu à droite. Un clic sur une catégorie ouvre un
**rayon** (bande de vignettes), un clic sur une vignette ouvre la **page projet** en plein écran.

```js
var CATS = [
  {
    num: '01',                       // deux chiffres, affiché tel quel
    nom: 'Animation',
    note: 'Texte d’aperçu…',          // HTML autorisé
    projets: [ /* … */ ]
  }
];
```

Champs d'un projet :

| Champ | Requis | Rôle |
|---|---|---|
| `id` | oui | slug unique, jamais réutilisé, jamais renommé une fois publié |
| `nom` | oui | vignette, hero, lecteur, découpage du grand titre |
| `discipline` | non | ligne meta « discipline · année » |
| `annee` | non | idem |
| `texte` | non | HTML autorisé, affiché en `.lead` ; vide → « Texte de présentation à venir. » |
| `media` | oui sauf jeu | `[{ t:'image'\|'video', src:'images/…', alt:'…' }]` |
| `layout` | non | voir §2.2 |
| `lineTests` | non | booléen, **uniquement** avec `layout:'galerie'` |
| `sousTitre` | non | `layout:'lecteur'` seulement |
| `videos` | si lecteur | `[{ titre, src, poster, duree }]` (`src:null` → « Extrait à venir ») |
| `game` | non | `'desktop'` ou `'mobile'` (mini-jeu) |
| `sections` | non | mini-projets d'une même page : `[{ nom, sous, texte, legende, lapse, media:[{src, alt, w, h}] }]`. Voir §2.9. |

**La première entrée de `media` sert trois fois** : vignette du rayon, image d'ouverture de la
page projet, et aperçu de la catégorie si c'est la première image trouvée. C'est donc l'image la
plus représentative qui doit être en position 0.

`p.catNum` et `p.catNom` sont ajoutés **au moment du clic** : ne jamais les écrire dans les
données.

### 2.2 Les mises en page disponibles

| `layout` | Rendu | Images utilisées | CSS |
|---|---|---|---|
| *(absent)* | hero + texte + collage `.gal` des images restantes | `media[0]` en hero, `media[1…]` en collage | `<style>` de la page |
| `'moches'` | collage éditorial affiches (titre, palette, flèche) | `media[0]`, `[1]`, `[3]` | `.moches*` |
| `'sections'` | texte de présentation puis une `<section class="sec">` par mini-projet | les images des `sections` | `.sec*` |
| `'retouches'` | collage magazine (duo, texte, tirage large) | `media[0]`, `[1]`, `[3]`, `[4]` | `.mr*` |
| `'galerie'` | bandeau « model sheets » + grille cliquable + visionneuse | **toutes** les `media` | `.galerie*` |
| `'lecteur'` | faux lecteur vidéo (média + recommandations) | `videos`, pas `media` | `.yt*`, `.lt*` |
| `'chris'` | page documentaire (logline, lune / soleil, recherches, entités, actes, état) | toutes les `media`, **par index** | `.cs-*` |

Le choix se fait dans une chaîne `if / else if` du script (chercher `p.layout === 'moches'`), et
les CSS correspondants sont dans le `<style>` de `numerique.html`, pas dans `styles.css`.

### 2.3 Recette — ajouter un projet simple

1. Trouver le `CATS` de la bonne catégorie.
2. Ajouter l'objet **à la fin** du tableau `projets` (l'ordre du tableau = ordre dans le rayon) :

```js
{
  id:'nouveau-projet', nom:'Nouveau projet',
  discipline:'Catégorie · Technique', annee:'2026',
  texte:"Deux ou trois phrases sur la démarche, le médium, l'intention.",
  media:[
    { t:'image', src:'images/numerique/XX_nom.webp', alt:'Description de l’image principale' },
    { t:'image', src:'images/numerique/XX_nom2.webp', alt:'Description de la deuxième vue' }
  ]
}
```

Ne pas mettre `layout` pour ce cas : c'est le rendu par défaut.

### 2.4 Recette — projet « à venir » (emplacement réservé)

Un projet sans média ni jeu affiche automatiquement trois emplacements (« Images / Vidéos /
Texte ») et la mention « à venir » dans le rayon :

```js
{ id:'titre-a-venir', nom:'Titre à venir', discipline:'', annee:'', texte:'', media:[] }
```

Ne pas mettre `layout` ni `game` dans ce cas.

### 2.5 Recette — ajouter un lecteur vidéo

Copier `2d-en-vrac` : `layout:'lecteur'`, `sousTitre`, `texte`, `videos:[…]`, `media:[]`.
Tant que `src` vaut `null`, la carte affiche « Extrait à venir » ; dès qu'un fichier existe
(`videos/…mp4`), le lecteur le joue et la vignette utilise `poster`.

### 2.6 Recette — ajouter un mini-jeu

```js
{ …, media:[], game:'desktop' }   // ou 'mobile'
```

La page masque le hero, affiche le texte puis un hôte `.jeu-hote` rempli par
`window.MiniJeux.monter(hote, type)`. Un **nouveau type** de jeu exige du code dans `jeux.js`,
pas seulement une entrée de données.

### 2.7 Recette — ajouter une catégorie (rayon)

```js
{
  num:'04', nom:'Nouvelle catégorie',
  note:'Une phrase qui résume ce qu’on trouve dans ce rayon.',
  projets:[ /* au moins un projet */ ]
}
```

- `num` suit la numérotation (`'04'`) et s'affiche tel quel.
- Le compteur de projets est **calculé** (`cat.projets.length`) : rien à tenir à la main.
- Si la catégorie n'a **aucune image**, l'aperçu affiche « visuels à venir » : état prévu, pas
  un bug.

### 2.8 Pièges spécifiques

- **`sectionModelSheets()` est codée en dur pour O.K.O.** Dès qu'un projet utilise
  `layout:'galerie'`, cette section (avec ses images `16_…`, `15_…`, `17_…`) est injectée en
  haut de page. Pour un autre projet en galerie : dupliquer la fonction avec les bonnes images et
  brancher un `layout:'galerie-XXX'`, ou rendre la fonction paramétrable. Ne jamais laisser un
  autre projet hériter des planches d'O.K.O.
- **L'ordre de `media` compte** pour `moches` (index 3) et `retouches` (3/4) :
  ce ne sont pas des collages génériques.
- **`layout:'chris'` lit les visuels par index** : 0 = hero et vignette, 1 = planche de rotation,
  2–5 = les quatre carnations, 6 = Soleil au crayon, 7–9 = les entités. Réordonner `media` casse
  les légendes ; ajouter une image **à la fin** ne pose aucun problème. Les neuf `.cs-slot` sont
  des emplacements réservés.
- Un projet avec **une seule** image n'affiche ni collage ni emplacements.
- `titreHtml()` découpe le nom : les mots de plus de 9 lettres sont coupés, les symboles `&`,
  `/`, `·`, `—` sont ignorés, et seuls les 6 premiers morceaux sont gardés. Éviter les noms très
  longs ou purement ponctuels.

### 2.9 Recette — un time-lapse dans une section

Un mini-projet (`sections`, ci-dessus) peut prendre la forme d'un **time-lapse** : la pièce
finie tient la place de l'image principale, et une barre sous elle la fait reculer étape par
étape. On arrive sur la dernière image (le rendu final) ; le curseur est à droite, on le tire
vers la gauche pour revenir au début. Pas de bouton Lecture. C'est le champ `lapse`.

```js
lapse: {
  note:'Glisse sur l’affiche ou sur la barre pour reculer jusqu’à la première étape du montage.',
  etapes: Array.from({ length:21 }, function (_, i) {
    return 'images/numerique/pub_timelapse/' + String(i + 1).padStart(2, '0') + '.webp';
  }).concat(['images/numerique/pub_kombucha.webp'])
}
```

La **dernière entrée** de `etapes` est la pièce finie : c'est le fichier déjà utilisé ailleurs
sur la page (ou un export dédié). Ne pas importer en plus une étape qui doublerait ce rendu.

Préparer les images :

1. Un dossier, fichiers numérotés sur deux chiffres (`01.webp` … `22.webp`), **même ratio** et
   **même taille** d'un fichier à l'autre (sinon l'image saute pendant le glissement).
2. WebP, hauteur maximale 1400 px suffit : l'étape est affichée dans la colonne des visuels.
3. Graver le filigrane sur le dossier (`outils/filigrane.mjs`, §6.1).
4. Écrire `etapes` dans l'ordre du déroulé, la pièce finie en dernier ; le compteur se calcule
   tout seul.

Rien d'autre à brancher : `monterLapse()` pose la barre et le glissement au doigt comme à la
souris (pointer events, `touch-action: pan-y` pour laisser la page défiler verticalement).
Les étapes se préchargent au premier geste, pour ne pas alourdir l'ouverture. Sur mobile,
`mobile.css` porte la barre à 44 px (penser à incrémenter `mobile.css?v=`).

### 2.10 Vérifier

Survol de la catégorie (aperçu + annonce `#apercuLive`), clic → rayon, vignette, clic → projet,
bouton « ← Rayon », `Échap`, retour au rayon. Pour un time-lapse : glisser sur l'image, sur la
barre, puis Lecture ; le compteur doit suivre et s'arrêter à la dernière étape.

### 2.11 La règle d'étapes, à droite d'une fiche

Chaque fiche projet porte, au bord droit, une **règle de progression en ruban** : une grande
graduation par section nommée, de petites graduations entre elles, espacées selon la longueur
réelle de la fiche. La graduation qui passe au milieu de la règle devient magenta : il n'y a pas
d'élément d'indicateur séparé, ce sont les graduations qui défilent. Sur une grande graduation,
elle s'allume en magenta plein et le ruban **s'arrête** une cinquantaine de pixels de
défilement (l'aimant qui marque l'étape) ; sur une petite, elle reste magenta translucide et le
ruban glisse. Une étape est calée sur le **milieu de son titre** : quand sa graduation est au
milieu de la règle, le titre est sur la même ligne, au milieu de l'écran. Entre deux étapes, le
ruban avance donc plus lentement que le défilement. Autour de l'indicateur, les traits gardent leur
taille classique et ne s'allongent que **très légèrement** (6 → 9 px pour une petite, 16 → 22 px
pour une grande) à l'approche du milieu, puis reviennent à leur taille. La règle n'apparaît qu'une
fois l'image d'ouverture dépassée, et
s'efface si l'on remonte dessus. Un clic sur un repère défile doucement jusqu'à l'étape ; son nom
s'affiche au survol et au focus clavier. La règle est masquée sous 768 px.

Elle se construit **toute seule** à partir du HTML rendu : rien à déclarer dans `CATS`. Les titres
lus sont, dans l'ordre :

| Mise en page | Bloc | Étiquette |
|---|---|---|
| `sections`, `retouches` | `section.sec` | `.sec-titre` |
| `chris` | `section.cs-bloc` | `.cs-kick`, sans son numéro |
| `galerie` | `section.ms`, `.galerie`, `section.lt` | `.ms-titre`, `.galerie-titre`, `.lt-tag` |
| autre (simple, jeu, à venir) | — | une seule graduation, nommée par le projet |

Donc **ajouter une section à une fiche existante ajoute sa graduation**, sans autre geste. Deux
règles gardent la règle juste :

1. une étape doit avoir **son titre** (`.sec-titre`, `.cs-kick`…) ; un bloc sans titre n'apparaît
   pas sur la règle ;
2. une nouvelle mise en page qui découpe la fiche en chapitres doit exposer un bloc et un titre,
   puis être ajoutée à `REGLE_SOURCES` dans le `<script>` de `numerique.html`.

Les images différées et le redimensionnement remesurent la règle (`ResizeObserver`) : un visuel qui
arrive ne décale pas les repères.

---

## 3. Photographie — `photographie.html`

### 3.1 Structure

La page s'ouvre sur un écran coupé en deux. Chaque moitié ouvre un **axe** :

```html
<div class="photo-domaine-bloc" id="domaine-pro" hidden
     data-domaine="pro"
     data-teinte="rgba(156, 29, 189, 0.12)"
     data-fond="images/photographie/pro/10_….webp">
  <header class="domain-hero-section"> … </header>
  <main class="domain-content">
    <div class="pr-ref">
      <article class="pr-card project-bubble" id="architecture"> … </article>
      …
    </div>
  </main>
  <footer> … </footer>
</div>
```

L'axe Expressive suit le même modèle, avec `<div class="pe">` et des
`<section class="pe-section" id="exp-…">` dans son `<main class="domain-content">`.

Attributs à connaître :

| Attribut | Où | Effet |
|---|---|---|
| `data-domaine` | bloc d'axe | `pro` / `exp` ; sert au routage `#domaine-pro` |
| `data-teinte` | bloc d'axe | voile `rgba(...)` au-dessus du fond photo |
| `data-fond` | bloc d'axe | photo de fond à l'ouverture de l'axe |
| `data-diapo` | carte ou section | force l'image de fond / diapo (sinon : première `<img>`) |
| `data-caption` | chaque `<img>` | légende de la visionneuse (sinon `alt`) |
| `data-bascule` | lien | passe à l'autre axe |
| `data-retour` | lien | revient au choix d'axe |

Le moteur (`app.js`) découvre **automatiquement** toutes les `.pr-card` et `.pe-section` :
lightbox par carte, fond photographique, diaporama au défilement. **Il suffit d'ajouter une carte
pour qu'elle soit prise en compte** : aucune liste à mettre à jour ailleurs.

Tout le CSS des mises en page photo est dans `styles.css` (`.pr-*`, `.pe-*`), pas dans la page.

### 3.2 Recette — ajouter un projet à l'axe Studio & Pro

**Copier l'article existant le plus proche en structure** : les mises en page ne sont pas
génériques, c'est le choix de la classe de conteneur qui décide du rendu.

```html
<article class="pr-card project-bubble" id="mon-slug">
  <h2 class="bubble-main-title blur-reveal">Titre du projet</h2>
  <div class="pr-pair">
    <div class="editorial-img-frame">
      <img width="1600" height="2400" loading="lazy" decoding="async"
           src="images/photographie/pro/XX_nom.webp" alt="Description"
           data-caption="Lieu • Sujet et intention">
    </div>
    <div class="editorial-img-frame">
      <img width="1600" height="2400" loading="lazy" decoding="async"
           src="images/photographie/pro/YY_nom.webp" alt="Description"
           data-caption="Lieu • Sujet et intention">
    </div>
  </div>
  <p class="pr-text fade-in">Texte de présentation, une ou deux phrases.</p>
</article>
```

Mises en page disponibles (prendre celle qui ressemble au besoin, en copiant un projet qui
l'utilise déjà) :

| Conteneur | Allure | Projet de référence |
|---|---|---|
| `pr-archi` (+ `pr-archi__text`) | texte + diptyque + légende, titre à gauche | Architecture |
| `pr-couple` (+ `pr-head--spread`, `pr-caption`) | titre et texte en tête, grande image, image pleine largeur | Couple Lifestyle |
| `pr-studio` (+ `pr-studio__mid`, `pr-subtitle`, `pr-frame--mid`) | trois colonnes, série studio | Studio - Polaroïd |
| `pr-packshot` (+ `pr-packshot__mid`, `pr-packshot__text`) | packshot, colonne centrale | Packshot |
| `pr-portrait` (+ `pr-portrait__text`, `pr-stack`, `pr-list`) | portrait vertical + texte en liste | Portrait |
| `pr-sepia` (+ `pr-sepia__right`, `pr-pair`, `pr-caption--center`) | diptyque sépia + texte | bloc à l'intérieur de la carte Portrait |
| `pr-video` (+ `pr-video-note`) | emplacement vidéo | bloc à l'intérieur de la carte Portrait |

`pr-sepia` et `pr-video` ne sont pas des cartes indépendantes : ce sont des blocs placés dans un
`<article class="pr-card">` (aujourd'hui celui de Portrait), après la mise en page principale.

Règles :

- Remplacer `width` et `height` par les **dimensions réelles** du fichier : les valeurs de
  l'exemple ne valent que pour une photo verticale 1600 × 2400.
- `id` unique, en minuscules, sans accent, **ne commençant pas par `exp-`**.
- Ajouter `data-diapo="…"` sur l'article si la photo de fond doit être différente de la première
  image.
- Placer l'article **dans `.pr-ref`** : c'est la portée du moteur.
- Toujours au moins un `.editorial-img-frame` : une carte sans image donne un fond et une
  visionneuse vides.
- Variantes de titre : `pr-title--right`, `pr-caption--center`.

### 3.3 Recette — ajouter une série à l'axe Expressive

```html
<section class="pe-section" id="exp-mon-slug">
  <h2 class="pe-title">Titre de la série</h2>
  <div class="pe-grid pe-archi">
    <div class="editorial-img-frame">
      <img width="1600" height="2400" loading="lazy" decoding="async"
           src="images/photographie/expressive/XX_nom.webp" alt="Description"
           data-caption="Lieu • Sujet">
    </div>
    <!-- 2 à 4 autres images -->
  </div>
</section>
```

Grilles disponibles : `pe-archi` (4 colonnes, sûre pour 3–5 images), `pe-4`, `pe-3`,
`pe-vibrantes`, `pe-montagne`, `pe-lumiere`, `pe-obscurite`, `pe-rue` (prévue pour beaucoup
d'images). Variantes de titre : `pe-title--right`, `pe-title--center`.

Règles : `id` **commençant par `exp-`**, section à l'intérieur de `.pe`, dimensions réelles,
`loading="lazy"` et `decoding="async"` sur chaque image.

### 3.4 Pièges spécifiques

- **L'ordre est celui du DOM**, jamais celui du nom de fichier.
- Le fond photographique est global : dès qu'une page contient `.pr-card` ou `.pe-section`,
  `app.js` ajoute `body.photo-fond-actif` et retire le fond vert. C'est normal.
- **Cases penchées et clic** : la visionneuse écoute le clic en phase de capture et retrouve la
  photo sous le curseur avec `elementsFromPoint`. Ne pas « simplifier » en `e.target`.
- `#choix` n'existe pas comme ancre : le retour se fait par `data-retour`.
- Le hero épinglé est rogné par `majerHero()` (`clip-path` calculé sur la première case). Ne pas
  toucher à ce calcul pour ajouter un projet ; il découvre la première carte tout seul.
- `photo-pro.html` et `photo-expressive.html` sont d'anciennes pages : ne rien y ajouter.

### 3.5 Un troisième axe

Opération lourde, **à ne pas faire sans demande explicite de Ian** : moitié dans
`.photo-split`, nouveau `.photo-domaine-bloc` (`data-teinte`, `data-fond`, `hidden`), routage par
hash dans le script de la page, liens `data-bascule` des deux autres axes, teintes CSS. L'écran
de choix est conçu pour deux axes.

---

## 4. Projets plastiques — `plastique.html`

### 4.1 Le modèle de données

Un rail de **boosters** : une famille = un paquet de cartes à déchirer. Déchirer ouvre une
grille ; une carte se retourne au clic, s'ouvre au double-clic dans une fiche plein écran.
Avec le doigt (moins de 768 px), la même page devient un **carrousel** : un sachet debout par
écran, qu'on fait défiler du doigt, et qu'un simple appui déchire ; les cartes défilent elles
aussi dans un carrousel horizontal. Rien à ajouter dans les données pour cela.

```js
var IMG = 'images/plastique/';

var CATS = [
  {
    id: 'sceno',                   // clé d'état (mémorise les paquets ouverts)
    num: '01',                     // affiché « Série 01 »
    nom: 'Conceptions scénographiques',
    def: "Une phrase qui définit la famille.",   // REQUIS, affiché sous le booster
    projets: [ /* … */ ]
  }
];
```

Champs d'un projet :

| Champ | Requis | Rôle |
|---|---|---|
| `id` | oui | slug |
| `nom` | oui | carte + fiche |
| `meta` | oui | sous-titre technique (carte et fiche) |
| `court` | oui | texte du dos de la carte |
| `texte` | oui | texte long de la fiche, **texte brut** (échappé par `ech()`) |
| `img` | oui | **chemin complet** : `IMG + 'fichier'` |
| `gal` | non | tableau de **noms de fichiers seuls** |
| `notes` | non | `[{ t:'libellé', c:'' \| 'magenta' \| 'verte' }]` |
| `mise` | non | `'planche'` (défaut) ou `'serie'` |
| `tech` / `theme` | non | sous-titre « techniques / thème » |
| `large` | non | `true` si la photo de la pièce est horizontale |
| `fiche` | non | `[['Techniques', '…'], ['Matériaux', '…'], …]` |
| `leg` | non | légendes des `gal`, **alignées par index** |
| `appels` | non | `{ indexDeNote: [x%, y%, tailleRem] }` : cible cerclée sur la photo |
| `tags` | non | `'serie'` : pastilles de techniques sous le texte |

### 4.2 Les deux mises en page

- **`planche`** — pièce unique : bandeau de titre entre deux filets pointillés, sous-titre
  `tech / theme`, pièce à gauche dans une case `#151517`, texte justifié + `fiche` à droite,
  `notes` en étiquettes, `gal` en collage de vues légendées (`leg`), `appels` qui cerclent un
  détail. Avec `large: true`, la pièce prend toute la largeur.
- **`serie`** — collection : planche-contact en cases `4/5` `#151517` où chaque image est
  **entière** (`object-fit:contain`, jamais rognée), `tags` en pastilles. C'est la mise en page
  adaptée aux dessins : un cadrage `cover` les couperait.

Les deux rendus sont dans le `<style>` de `plastique.html` (`.pm-pl*`). Le choix se fait sur
`mise` dans `ouvrirProjet` ; `large` ne vaut que pour `planche`.

### 4.3 Recette — ajouter un projet

```js
{
  id:'mon-projet', nom:'Mon projet', meta:'Matériau · technique · dimensions',
  court:"Une phrase pour le dos de la carte.",
  texte:"Le texte long de la fiche : matériaux, procédé, intention. Pas de HTML.",
  img: IMG + 'XX_nom.webp',
  gal: ['YY_nom.webp', 'ZZ_nom.webp'],
  notes: [{ t:'Détail technique', c:'verte' }, { t:'Contrainte ou intention', c:'' }],
  mise: 'planche', tech: 'soudure, moulage', theme: 'nature & hybridation',
  fiche: [['Techniques', 'soudure à l’arc, moulage'], ['Matériaux', 'acier, résine, papier de soie']],
  leg: ['Vue de face', 'Détail'],
  appels: { 0: [50, 45, 4.6] }
}
```

Puis vérifier : déchirer le paquet, compter les cartes, retourner la carte (clic), double-clic →
fiche, `Échap` pour fermer.

### 4.4 Recette — ajouter une famille

Ajouter un objet dans `CATS` (`id`, `num` suivant, `nom`, `def`, `projets`), puis :

1. mettre à jour la phrase statique de la page : « Quatre familles de travail, quatre
   boosters. » (chercher `Quatre familles de travail`, vers la ligne 400). Le chiffre en lettres
   est écrit à la main, il ne suit pas `CATS.length` ;
2. ne rien faire pour le compteur : il est calculé (`01 / 05`) ;
3. ne rien faire pour la roue : les positions viennent de `CATS.length` (rayon borné entre 300 et
   520 px), aucune retouche CSS nécessaire pour 5 ou 6 familles.

### 4.5 Pièges spécifiques

- **Une famille sans projet fait planter la construction du rail** : le paquet empile
  `cat.projets[0].img`. Toujours au moins un projet par famille.
- `notes[].c` est injecté dans l'attribut `class` : seules les valeurs `''`, `'magenta'`,
  `'verte'` ont un style.
- `gal` ne contient **que** des noms de fichiers ; `img` contient le chemin complet. C'est la
  seule incohérence du projet : la respecter.
- `texte` est du texte brut : les apostrophes typographiques sont bienvenues, le HTML ne sera pas
  interprété.
- `appels` se cale sur l'index de `notes` : `{ 0: [50, 45, 4.6] }` cercle la **première** note.
  Une note sans appel reste une étiquette simple, sans numéro.
- Ne pas remettre `object-fit:cover` sur les pièces des séries.
- `fiche` : deux colonnes seulement, le libellé est mis en capitales par le CSS.
- La barre de navigation passe devant les écrans : ne pas retirer les marges hautes existantes
  (`.pm-cartes-nom`, `.pm-retour-focus`).

---

## 5. Accueil — `index.html`

L'accueil n'a **pas de système de contenu** : trois bulles `.bubble-card` en dur, positionnées
par une timeline GSAP `tlSpiral` dans `app.js` (section « SCROLLTRIGGER : SPIRALE DES BULLES »,
un `gsap.matchMedia()` avec une branche `isDesktop` et une branche `isMobile`), et la section
`#choix-domaines` où dérivent les étoiles. Il n'y a donc pas de « projet » à y ajouter.

Ajouter un **quatrième domaine** n'est pas une opération de données. Il faut :

1. une nouvelle page de domaine (voir `AGENTS.md` §9) ;
2. un `<a class="bubble-card bubble-XXX hover-target">` avec son image et son
   `<span class="handwritten-label">` ;
3. une règle `z-index` (`.bubble-XXX`) et une rotation du label dans `styles.css` ;
4. **une tween de position dans `tlSpiral`** (branche desktop **et** branche mobile) ;
5. le lien dans la barre de navigation de **tous** les fichiers (`index`, `numerique`,
   `photographie`, `plastique`, `contact`, `404`) ;
6. son favicon étoile dans `images/favicons/`.

---

## 6. Après l'ajout : vérifier et livrer

### 6.1 Images

- Dossier du domaine : `images/numerique/`, `images/photographie/pro/`,
  `images/photographie/expressive/`, `images/plastique/`, `images/accueil/`.
- Format **WebP**, chemin depuis la racine du site (`images/…`), espaces encodés en `%20`.
- `alt` obligatoire et descriptif (il sert aussi de légende de secours).
- `width` et `height` = **dimensions réelles du fichier**, jamais devinées. Le CSS décide de
  l'affichage ; les attributs ne servent qu'à réserver la place.
- `loading="lazy"` et `decoding="async"` sous le premier écran, rien sur le premier écran.
- Ne pas réutiliser une image d'un autre projet « pour tester » : un chemin cassé est la
  première cause de page vide.
- Pas de `srcset` : les variantes redimensionnées n'existent pas (dette documentée).
- **Filigrane obligatoire** sur tout nouveau média (voir ci-dessous).

#### Le ratio d'origine ne se change pas

Une image importée garde **son ratio d'origine** à l'écran. Ian y tient : une affiche 3:4 ne
doit pas s'afficher dans un cadre 16:9, et l'inverse non plus. La **taille** d'affichage est
libre, le **ratio** ne l'est pas.

Règles à suivre quand on pose un visuel :

- Le cadre suit l'image : `width: 100%` + `height: auto` (ou une largeur maximale). Jamais une
  hauteur fixe sur une image importée.
- Si la mise en page impose une hauteur, l'image passe en `object-fit: contain`, jamais en
  `cover`. `cover` rogne : c'est une décision de cadrage, pas un détail de CSS.
- Ne pas écrire `aspect-ratio` sur le cadre d'un visuel importé, sauf si l'image est réellement
  à ce ratio (le vérifier dans son en-tête).
- Les attributs `width` et `height` de la balise sont les dimensions réelles du fichier : ils
  disent aussi le ratio, et le CSS ne doit pas les contredire à l'écran.
- Un recadrage volontaire se demande à Ian avant, projet par projet. Les exceptions déjà en
  place, à **ne pas étendre** : l'image d'ouverture du projet (`.hero`, plein écran en `cover` :
  l'ouverture en volet depuis la vignette s'y raccorde, et un `contain` la dézoomait à l'arrivée),
  les vignettes du rayon et l'aperçu de catégorie (petites cases de navigation), le collage
  « Les moches sont de sortie », les cases de Chris & Soleil, les posters du faux lecteur vidéo.

```css
/* correct : le cadre prend le ratio du fichier */
.mon-bloc img { width: 100%; height: auto; display: block; }

/* correct : hauteur imposée, image entière, bandes noires tolérées */
.mon-bloc { height: 70vh; }
.mon-bloc img { width: 100%; height: 100%; object-fit: contain; }

/* faux : la case décide du ratio et rogne l'image */
.mon-bloc img { width: 100%; height: 280px; object-fit: cover; }
```

#### Le filigrane

Chaque image porte « © Ian Bossut-Gandou » gravé dans le pixel, en bas à droite : 1 % de la
largeur, blanc à 20 % avec un liseré d'ombre. À la taille d'affichage du site on ne le voit
pas ; à taille réelle, si. C'est ce qui attribue l'image à son auteur même quand elle a été
récupérée — ou photographiée sur un écran.

`outils/filigrane.mjs` le pose. Il a besoin de **sharp**, qui n'est pas une dépendance du
site : on l'installe dans un dossier jetable, et le script va le chercher là.

```bash
mkdir -p "$TEMP/filigrane" && cd "$TEMP/filigrane" && npm init -y && npm i sharp
cd <dossier du projet>

# un dossier de médias (le cas normal quand on ajoute un projet)
SHARP_ROOT="$TEMP/filigrane" node outils/filigrane.mjs images/plastique

# tout le site (seulement si des images ont échappé au filigrane)
SHARP_ROOT="$TEMP/filigrane" node outils/filigrane.mjs images

# regarder avant d'écrire : les aperçus vont dans un dossier, le site n'est pas touché
SHARP_ROOT="$TEMP/filigrane" node outils/filigrane.mjs --apercu "$TEMP/apercu" images/numerique
```

Règles :

- **Ne jamais repasser un fichier déjà gravé** : le WebP serait ré-encodé une deuxième fois pour
  rien (légère perte, ~10 % de poids en plus). Les images du dépôt sont déjà toutes filigranées
  (5/12/2026) : on ne rejoue le script que sur les fichiers **nouveaux**.
- Le script ignore de lui-même `images/favicons/`, `images/logiciels/`, `images/cv/` et les six
  logos de logiciels rangés dans `images/accueil/` : ce sont des marques tierces, on ne signe
  pas le travail des autres.
- Il écrit par un `.tmp` renommé, et tout en synchrone : sur Windows, réécrire directement un
  fichier que sharp vient d'ouvrir échoue parfois (`UNKNOWN`, errno -4094).
- Le filigrane est **visible** : c'est assumé, et c'est le seul signal qui survit à une capture
  d'écran. Il ne remplace pas la licence (`LICENSE`).

### 6.2 Contrôles

1. Servir le site en local : `node "$TEMP/srv-kozu.mjs"` sur `127.0.0.1:8900` (le dossier projet
   comme racine ; sinon 403 sous Windows). Ouvrir la page concernée, pas un fichier en `file://`.
2. Sur Numérique : survol de la catégorie, rayon, vignette, projet, « ← Rayon », `Échap`.
3. Sur Photographie : choix d'axe, fond et teinte, carte suivante, clic sur une photo
   (visionneuse + légende), retour au choix d'axe.
4. Sur Plastique : déchirer le paquet, compter les cartes, retourner, double-clic → fiche,
   `Échap`.
5. Regarder la console : aucune erreur, GSAP chargé (les empreintes SRI bloquent silencieusement
   un script dont l'empreinte ne correspond plus).
6. Sur un nouveau média : l'ouvrir à taille réelle et vérifier le filigrane en bas à droite.

Aucun numéro de version n'est à incrémenter pour un ajout de contenu. **`styles.css?v=`**
(aujourd'hui `?v=20` dans les six pages) ne bouge **que** si `styles.css` a été modifié.

### 6.3 Livraison

Un commit par ajout, message en français, descriptif, puis `git push origin master`. Ne jamais
committer `review/`, `.agents/`, `skills-lock.json`, ni la suppression de
`images/cv/01_e2ef6f55063f58e5bae7df72daffd8f5.jpg`.

---

## 7. Ce qui n'est pas encore figé (à relire plus tard)

Les **mises en page** des projets ne sont pas terminées. Le lot typographie et mise en page
(`text-wrap: balance` / `pretty`, sous-ensembles des polices du titre, `@container`, réduction
des sept paliers de rupture) n'est pas appliqué. Tant que ce travail n'est pas fait :

- les classes de mise en page listées en §2.2, §3.3 et §4.2 sont **celles d'aujourd'hui** : elles
  peuvent changer de nom, de contenu ou de rendu ;
- ne pas en déduire une règle générale (« toutes les pages utilisent X ») : chaque page garde son
  système ;
- quand le lot sortira, **relire ce document dans le code**, pas de mémoire : vérifier les
  sélecteurs réellement présents (`grep` des `.pr-`, `.pe-`, `.pm-pl`, `.galerie`), puis mettre à
  jour les trois sections de mises en page et ce paragraphe. Retirer aussi la mention « en cours »
  en tête du document.

Dettes connues qui peuvent changer les recettes : `srcset` absent (pas de variantes d'images),
`sectionModelSheets()` non paramétrable, `layout:'chris'` lié à l'ordre des `media`, phrase
« quatre familles » écrite à la main.

---

## 8. Journal de ce document

| Date | Changement |
|---|---|
| 2026-12-05 | Création : recettes Numérique, Photographie, Plastique, Accueil, contrôles et livraison. Mises en page signalées comme non figées. |
| 2026-12-05 | Filigrane : §6.1 explique comment le poser sur un nouveau média (`outils/filigrane.mjs`), et le passage en revue des images avant livraison. |
| 2026-12-13 | §2.11 : la règle d'étapes du bord droit des fiches Numérique, construite d'après les titres des sections. |
