# Base de données — migrations

Ce dossier contient la configuration Sequelize CLI (`config/config.cjs`) et
toutes les migrations (`migrations/*.cjs`) de l'API Stock.

## Commandes

```bash
npm run migrate         # applique toutes les migrations en attente
npm run migrate:undo    # annule la dernière migration
npm run seed            # exécute les seeders (database/seeders/)
```

## Ordre des migrations

1. `users` — comptes utilisateurs (auth)
2. `partenaires` — partenaires de distribution
3. `villes` — villes rattachées à un partenaire
4. `zones` — zones rattachées à une ville, point de routage des flux produit
5. `products` — catalogue produit (identité stable)
6. `product_translations` — traductions produit (i18n, `ar-ma` obligatoire)
7. `product_variants` — variantes temporelles (prix/taille/packaging/SKU)
8. `product_variant_translations` — traductions de variante
9. `sku_history` — journal d'audit append-only des changements de SKU
10. `activity_logs` — journal d'audit applicatif générique (`logActivity`)

## Règles

- Toutes les migrations sont en `.cjs` et exposent `up()` / `down()`
  fonctionnels (le `down()` supprime la table créée).
- Chaque table démarre sa séquence d'auto-incrément à `1000` via
  `setval(...)` en fin de `up()`. La plage `0-999` est réservée aux données
  seed système.
- Aucune colonne à valeurs contraintes n'utilise `ENUM` PostgreSQL : ce sont
  des `VARCHAR` documentés dans les `constants/*.constants.js` de chaque
  module (Guide de Structure Woliz §1.5).
- Les montants financiers sont en `DECIMAL(12, 2)`.
- Ne jamais modifier une migration déjà exécutée en production : créer une
  nouvelle migration pour toute évolution de schéma.
