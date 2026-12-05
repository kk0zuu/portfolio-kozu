#!/usr/bin/env node
/* ---------------------------------------------------------------------------
   FILIGRANE — grave « © Ian Bossut-Gandou » dans le coin bas-droit des images.

   Le site est public : aucune balise ne peut empêcher quelqu'un de récupérer
   un fichier. Le filigrane ne l'empêche pas non plus, mais il rend la reprise
   visible et attribue l'image à son auteur, y compris sur une capture d'écran.

   Il est volontairement très discret : 1,5 % de la largeur de l'image, blanc
   à 30 % avec un liseré d'ombre, collé à la marge. À la taille d'affichage du
   site on ne le voit pas ; à taille réelle, si.

   Utilisation (sharp n'est pas une dépendance du site : on l'installe à part,
   dans un dossier jetable, et le script va le chercher là) :

       mkdir -p "$TEMP/filigrane" && cd "$TEMP/filigrane"
       npm init -y && npm i sharp
       cd <projet>
       SHARP_ROOT="$TEMP/filigrane" node outils/filigrane.mjs images

   Options :
       --apercu <dossier>   n'écrit rien dans le site : dépose les aperçus dans
                            <dossier> pour les regarder avant de valider.
       --fichier <un.webp>  traite un seul fichier (test).

   Dossiers volontairement ignorés : images/favicons (les étoiles du site),
   images/logiciels (marques tierces), images/cv (PDF).
   --------------------------------------------------------------------------- */

import { createRequire } from 'node:module';
/* tout en synchrone : sous Windows, l'écriture asynchrone d'une image déjà
   lue par un autre programme (navigateur, antivirus, OneDrive) échoue par
   moments avec un UV_UNKNOWN que l'écriture synchrone ne produit pas. */
import { readdirSync, statSync, readFileSync, writeFileSync, renameSync, mkdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';

/* sharp vit hors du projet : SHARP_ROOT dit où le chercher */
const requiert = createRequire(
    process.env.SHARP_ROOT
        ? path.join(process.env.SHARP_ROOT, 'package.json')
        : import.meta.url
);
const sharp = requiert('sharp');

const MARQUE = '© Ian Bossut-Gandou';
const OPACITE = 0.3;
const IGNORES = ['images/favicons', 'images/logiciels', 'images/cv'];
/* les logos des logiciels du bandeau vivent dans images/accueil : ce sont des
   marques tierces, on ne signe pas les logos des autres */
const FICHIERS_IGNORES = [
    'images/accueil/Affinity-Symbol.webp',
    'images/accueil/Krita-logo-150x150.webp',
    'images/accueil/da vinci resolve.webp',
    'images/accueil/darktable_104513.webp',
    'images/accueil/filmora_logo.webp',
    'images/accueil/logo solidworks.webp'
];

const args = process.argv.slice(2);
const option = (nom) => {
    const i = args.indexOf(nom);
    return i >= 0 ? args.splice(i, 2)[1] : null;
};
const apercu = option('--apercu');
const seul = option('--fichier');
const racines = args.length ? args : ['images'];

/* l'autocollant, à l'échelle de l'image : 1,5 % de la largeur, jamais moins
   de 11 px (en dessous, le texte devient une bouillie de pixels) */
function svgMarque(largeur, hauteur) {
    const taille = Math.max(11, Math.round(largeur * 0.015));
    const marge = Math.max(10, Math.round(Math.min(largeur, hauteur) * 0.02));
    const ombre = (taille * 0.09).toFixed(2);
    return Buffer.from(
        '<svg width="' + largeur + '" height="' + hauteur + '" xmlns="http://www.w3.org/2000/svg">' +
        '<text x="' + (largeur - marge) + '" y="' + (hauteur - marge) + '"' +
        ' text-anchor="end" dominant-baseline="alphabetic"' +
        ' font-family="Arial, Helvetica, sans-serif" font-size="' + taille + '"' +
        ' letter-spacing="' + (taille * 0.06).toFixed(2) + '"' +
        ' fill="rgba(255,255,255,' + OPACITE + ')"' +
        ' stroke="rgba(0,0,0,' + (OPACITE * 0.6).toFixed(2) + ')" stroke-width="' + ombre + '"' +
        ' paint-order="stroke">' + MARQUE + '</text></svg>'
    );
}

function lister(racine, sortie) {
    const info = statSync(racine);
    if (!info.isDirectory()) {
        if (/\.webp$/i.test(racine)) sortie.push(racine);
        return;
    }
    const ignoree = IGNORES.some((d) => path.resolve(racine).startsWith(path.resolve(d)));
    if (ignoree) return;
    if (FICHIERS_IGNORES.some((f) => path.resolve(f) === path.resolve(racine))) return;
    for (const nom of readdirSync(racine)) {
        lister(path.join(racine, nom), sortie);
    }
}

const fichiers = [];
if (seul) {
    fichiers.push(seul);
} else {
    for (const r of racines) lister(r, fichiers);
}

if (!fichiers.length) {
    console.error('Aucune image .webp trouvée.');
    process.exit(1);
}

let octetsAvant = 0;
let octetsApres = 0;

for (const f of fichiers) {
    /* on lit l'image une fois, puis on travaille en mémoire : sur ce poste,
       réécrire un fichier que sharp vient d'ouvrir échoue par moments ; un
       passage par un .tmp renommé ne pose jamais de problème. */
    const source = sharp(readFileSync(f));
    const meta = await source.metadata();
    if (!meta.width || !meta.height) {
        console.warn('ignoré (dimensions illisibles) : ' + f);
        continue;
    }
    const tampon = await source
        .composite([{ input: svgMarque(meta.width, meta.height) }])
        .webp({ quality: 88, effort: 6 })
        .toBuffer();

    octetsAvant += statSync(f).size;
    octetsApres += tampon.length;

    if (apercu) {
        mkdirSync(apercu, { recursive: true });
        writeFileSync(path.join(apercu, path.basename(f)), tampon);
    } else {
        const temporaire = f + '.tmp';
        try {
            writeFileSync(temporaire, tampon);
            renameSync(temporaire, f);
        } catch (err) {
            try { unlinkSync(temporaire); } catch (e) { /* rien à nettoyer */ }
            throw err;
        }
    }
    console.log((apercu ? 'aperçu  ' : 'gravé   ') + f);
}

console.log('\n' + fichiers.length + ' image(s) · ' +
    (octetsAvant / 1048576).toFixed(1) + ' Mo → ' + (octetsApres / 1048576).toFixed(1) + ' Mo');
