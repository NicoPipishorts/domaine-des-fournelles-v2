import { winesByBottle } from './content/wines/index.js';

// eslint-disable-next-line import/no-anonymous-default-export
export default {
  navBar: {
    label: { fr: "Menu principal", en: "Main menu" },
    domaine: { fr: "Domaine", en: "Estate" },
    wines: { fr: "Nos vins", en: "Our wines" },
    store: { fr: "Boutique", en: "Shop" },
    visits: { fr: "Visites", en: "Visits" },
    contact: { fr: "Contact", en: "Contact" },
  },
  winesPage: {
    intro: { fr: "Sept cuvées de Gamay, vinifiées à Saint-Lager.", en: "Seven Gamay wines, made in Saint-Lager." },
    others: { fr: "Les autres cuvées", en: "Our other wines" },
    more: {
      fr: 'Voir la fiche du vin',
      en: 'See the details of the wine',
    },
    bottleAlt: {
      fr: (name) => `Bouteille de ${name} du Domaine des Fournelles`,
      en: (name) => `Bottle of ${name} by Domaine des Fournelles`,
    },
    order: { fr: "Commander cette cuvée", en: "Order this wine" },
    previous: { fr: "Vin précédent", en: "Previous wine" },
    next: { fr: "Vin suivant", en: "Next wine" },
    comment: {
      fr: "commentaire de dégustation",
      en: "tasting comments",
    },
    accord: {
      fr: "accord mets et vins",
      en: "food and wine pairing",
    },
    info: {
      title: {
        fr: "Information sur le vin",
        en: "Information about the wine",
      },
      domaine: {
        fr: "Domaine",
        en: "Domaine",
      },
      region: {
        fr: "Région",
        en: "Region",
      },
      appell: {
        fr: "Appellation",
        en: "Appellation",
      },
      cepage: {
        fr: "Cépage",
        en: "Grape variety",
      },
      condition: {
        fr: "Conditionnement",
        en: "Bottle size",
      },
      temp: {
        fr: "Température de service",
        en: "Best served at",
      },
      garde: {
        fr: "Garde",
        en: "Aging",
      },
      details: {
        fr: "Caractéristiques du vin",
        en: "Wine characteristics",
      },
      fruite: {
        fr: "Fruité",
        en: "Fruit",
      },
      mineral: {
        fr: "Minéral",
        en: "Mineral",
      },
      epice: {
        fr: "épice",
        en: "spices",
      } ,
      puissance: {
        fr: "puissance",
        en: "body",
      },
      floral: {
        fr: "floral",
        en: "floral",
      },
      boise: {
        fr: "boisé",
        en: "oak",
      } ,
      acidite: {
        fr: "acidité",
        en: "acidity",
      },
    },
    Elixir: winesByBottle.Elixir,
    Godefroy: winesByBottle.Godefroy,
    Brouilly: winesByBottle.Brouilly,
    CDB: winesByBottle.CDB,
    BlancDeGamay: winesByBottle.BlancDeGamay,
    Passion: winesByBottle.Passion,
    SansArtifice: winesByBottle.SansArtifice,
  },
};
