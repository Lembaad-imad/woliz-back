# Module `partenaire`

Hiérarchie **Partenaire → Ville → Zone**, utilisée pour router les flux
produits vers les intégrations partenaires (`/product` par zone) et pour
gérer la disponibilité géographique du catalogue.

## Endpoints

Toutes les routes sont publiques dans la spec d'origine (`security: []`).

| Ressource   | Routes                                                                 |
|-------------|-------------------------------------------------------------------------|
| Partenaires | `GET,POST /partenaires` · `GET,PUT,DELETE /partenaires/:id` · `PATCH .../toggle` |
| Villes      | `GET,POST /partenaires/:id/villes` · `GET,PUT,DELETE .../villes/:id` · `PATCH .../toggle` |
| Zones       | `GET,POST .../villes/:id/zones` · `GET,PUT,DELETE .../zones/:id` · `PATCH .../toggle` |
| Produits    | `GET .../zones/:id/product` — produits actifs assignés à cette zone     |

## Notes

- `toggle` bascule `actif` ↔ `inactif`.
- La suppression est un soft-delete (`paranoid: true`).
- `GET .../zones/:zoneId/product` réutilise `productInclude`/`shapeProduct`
  du module `product` pour renvoyer un format identique à `/products`.
