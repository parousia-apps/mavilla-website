# Hôtel Mavilla Cotonou

Site public et back office de l’Hôtel Mavilla Tourisme (Akpakpa, Cotonou).

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis renseigner ADMIN_PASSWORD et SESSION_SECRET
npm run dev                  # http://localhost:3100
```

La base SQLite (`data/mavilla.db`) se crée et se remplit toute seule au premier lancement : 4 chambres et 5 circuits.
Pour repartir de zéro, supprimer `data/mavilla.db` et relancer.

## Ce que fait le site

- Pages : accueil, chambres (+ fiche par chambre), restaurant, salles, tourisme, contact.
- Réservation de chambre en ligne : disponibilités en temps réel selon le stock de chaque catégorie, remise de 10 % dès 15 nuits, petit-déjeuner inclus, paiement à l’hôtel. La demande arrive « en attente » et la réception la confirme.
- Réservation de circuit : une ou plusieurs étapes, remise package de 10 % dès 2 étapes.
- Formulaire de contact et demande de devis pour les salles.
- E-mails : notification à l’hôtel et récapitulatif au client dès que les variables `SMTP_*` sont renseignées (sinon, rien n’est envoyé et le serveur l’écrit dans ses logs).

## Back office

`/admin` (lien « Espace hôtel » en pied de page), protégé par `ADMIN_PASSWORD`.

- Tableau de bord : demandes à traiter, arrivées du jour, occupation, chiffre du mois.
- Réservations : filtrer, rechercher, confirmer, refuser, annuler, terminer, note interne, saisie manuelle (téléphone, comptoir).
- Planning : occupation par catégorie sur 21 jours.
- Circuits, messages et devis.
- Chambres et tarifs : prix, nombre de chambres, textes, visibilité.

## Mise en ligne

Le site a besoin d’un serveur Node (pas d’hébergement statique). Deux options :

1. VPS ou hébergeur Node (Render, Railway, Fly.io…) avec un disque persistant : garder `DATABASE_URL=file:data/mavilla.db`.
2. Vercel : créer une base Turso et renseigner `DATABASE_URL=libsql://…` et `DATABASE_AUTH_TOKEN`.

```bash
npm run build && npm start
```

## Contenus à confirmer avec l’hôtel

- Nombre réel de chambres par catégorie (4, 4, 4 et 3 par défaut, modifiable dans le back office).
- Prix des circuits : par personne ou par groupe ? Le site affiche « par personne ».
- Capacités et tarifs des salles Prestige et Royale.
- Horaires du restaurant et du bar, tarif de la navette aéroport.
