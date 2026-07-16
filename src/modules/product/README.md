# Module `product`

Catalogue produit temporel : un `Product` garde une identité stable, ses
caractéristiques commerciales évoluent via des `ProductVariant`
(prix/taille/packaging/SKU), chaque changement étant tracé dans
`sku_history`.

## Endpoints

| Méthode | Route                                  | Auth |
|---------|-----------------------------------------|------|
| GET     | `/products`                             | Non  |
| POST    | `/products`                             | Oui  |
| POST    | `/products/bulk`                        | Oui  |
| GET     | `/products/:id`                         | Non  |
| PATCH   | `/products/:id`                         | Oui  |
| GET     | `/products/:id/translations`            | Non  |
| PUT     | `/products/:id/translations`            | Oui  |
| GET     | `/products/:id/variants`                | Non  |
| POST    | `/products/:id/variants`                | Oui  |
| GET     | `/variants/:variantId/translations`     | Non  |
| PUT     | `/variants/:variantId/translations`     | Oui  |
| GET     | `/products/:id/history`                 | Non  |

## Règles métier clés

- `POST /products` exige au moins une traduction `ar-ma`, sinon `400
  VALIDATION_ERROR`.
- `PATCH /products/:id` ne touche qu'aux champs stables (brand, category,
  image, stock mini, statut, zone). Pour changer prix/taille/packaging,
  utiliser `POST /products/:id/variants`.
- `POST /products/:id/variants` réactive une variante existante identique
  (même prix/taille/packaging) au lieu d'en créer une nouvelle ; sinon la
  variante active courante est expirée et une nouvelle est créée. Chaque
  opération écrit une entrée `sku_history`.
- Conflit SKU/barcode → `409 DUPLICATE_ENTRY`.
