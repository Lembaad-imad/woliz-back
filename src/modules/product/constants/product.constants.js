export const LOCALES = ['en', 'fr', 'ar', 'ar-ma'];
export const REQUIRED_LOCALE = 'ar-ma';

export const CREATED_BY_TYPES = ['admin', 'user_brand'];

export const VARIANT_STATUSES = ['active', 'scheduled', 'expired', 'archived'];

export const CHANGE_TYPES = [
  'creation',
  'price_change',
  'size_change',
  'packaging_change',
  'reactivation',
  'expiration',
  'bulk_import',
  'manual_update',
  'scheduled_activation',
];

export const CHANGE_SOURCES = ['manual', 'bulk_import', 'scheduled_job', 'api', 'brand_portal'];

export const PRODUCT_MESSAGES = {
  CREATED: 'Produit créé avec succès.',
  UPDATED: 'Produit mis à jour avec succès.',
  NOT_FOUND: 'Produit introuvable.',
  MISSING_AR_MA: 'Une traduction en ar-ma est requise.',
  SKU_CONFLICT: 'Ce SKU ou ce code-barres existe déjà.',
  VARIANT_CREATED: 'Variante créée avec succès.',
  VARIANT_REACTIVATED: 'Variante existante réactivée.',
  TRANSLATION_UPSERTED: 'Traduction enregistrée avec succès.',
  BULK_MAX_ITEMS: 'Le lot ne peut pas contenir plus de 500 produits.',
};

export const MAX_BULK_PRODUCTS = 500;
