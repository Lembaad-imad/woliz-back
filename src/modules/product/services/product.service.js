import models from "../../../models/index.js";
import { createAppError } from "../../../shared/utils/response.js";

const {
  Product,
  ProductTranslation,
  ProductVariant,
  ProductVariantTranslation,
  SkuHistory,
  User,
  sequelize,
} = models;

const DEFAULT_LOCALE = "ar-ma";
const DEFAULT_CATEGORY_ID = 1; 
const SUPPLIER_CHANGE_SOURCE = "scheduled_job";

function todayDateOnly() {
  return new Date().toISOString().slice(0, 10);
}



export async function getAllProducts({ nanostoreId = null, locale } = {}) {
  return Product.findAll({
    where: { nanostoreId },
    include: [
      {
        model: ProductTranslation,
        as: "translations",   // <-- ADD THIS LINE
        ...(locale ? { where: { locale }, required: false } : {}),
      },
      {
        model: ProductVariant,
        as: "variants",
        where: { isActive: true },
        required: false,
      },
      { model: User, as: "creator", attributes: ["id", "name", "email"] },
    ],
  });
}

export async function getProductById(id, { locale } = {}) {
  return Product.findByPk(id, {
    include: [
      {
        model: ProductTranslation,
        as: "translations",   
        ...(locale ? { where: { locale }, required: false } : {}),
      },
      {
        model: ProductVariant,
        as: "variants",
        where: { isActive: true },
        required: false,
      },
      { model: User, as: "creator", attributes: ["id", "name", "email"] },
    ],
  });
}



export async function createProduct(
  { productData, translations, initialVariant, actor },
  externalTransaction = null
) {
  const run = async (t) => {
    const hasArMa = translations.some((tr) => tr.locale === "ar-ma");
    if (!hasArMa) {
      throw createAppError("VALIDATION_ERROR", {
        customMessage: "Une traduction ar-ma est obligatoire à la création du produit",
      });
    }
    if (!initialVariant) {
      throw createAppError("MISSING_FIELDS", {
        customMessage: "initialVariant est obligatoire à la création du produit",
      });
    }

    const product = await Product.create(
      {
        ...productData,
        stock: productData.stock ?? 0,
        minStock: productData.minStock ?? 0,
        createdBy: actor.createdBy,
        createdByType: actor.createdByType,
      },
      { transaction: t }
    );

    for (const tr of translations) {
      await ProductTranslation.create({ ...tr, productId: product.id }, { transaction: t });
    }

    const { translations: variantTranslations = [], ...variantData } = initialVariant;

    const variant = await ProductVariant.create(
      {
        ...variantData,
        productId: product.id,
        isActive: true,
        status: "active",
        createdBy: actor.createdBy,
      },
      { transaction: t }
    );

    for (const tr of variantTranslations) {
      await ProductVariantTranslation.create({ ...tr, variantId: variant.id }, { transaction: t });
    }

    await SkuHistory.create(
      {
        productId: product.id,
        variantId: variant.id,
        sku: product.sku,
        changeType: "creation",
        changeSource: actor.changeSource ?? "manual",
        changedBy: actor.createdBy,
      },
      { transaction: t }
    );

    product.setDataValue("activeVariant", variant);
    return product;
  };

  if (externalTransaction) return run(externalTransaction);
  return sequelize.transaction(run);
}

export async function createProductsBatch(batch, actor, externalTransaction = null) {
  const run = async (t) => {
    for (const item of batch) {
      const hasArMa = item.translations.some((tr) => tr.locale === "ar-ma");
      if (!hasArMa) {
        throw createAppError("VALIDATION_ERROR", { customMessage: `ar-ma manquant pour sku=${item.sku}` });
      }
      if (!item.initialVariant) {
        throw createAppError("MISSING_FIELDS", { customMessage: `initialVariant manquant pour sku=${item.sku}` });
      }
    }

    const productsToInsert = batch.map((item) => {
      const { translations, initialVariant, ...productData } = item;
      return {
        ...productData,
        stock: productData.stock ?? 0,
        minStock: productData.minStock ?? 0,
        createdBy: actor.createdBy,
        createdByType: actor.createdByType,
      };
    });

    const createdProducts = await Product.bulkCreate(productsToInsert, {
      transaction: t,
      returning: true,
    });

    const translationsToInsert = [];
    const variantsToInsert = [];

    createdProducts.forEach((product, i) => {
      const item = batch[i];
      for (const tr of item.translations) {
        translationsToInsert.push({ ...tr, productId: product.id });
      }
      variantsToInsert.push({
        ...item.initialVariant,
        productId: product.id,
        isActive: true,
        status: "active",
        createdBy: actor.createdBy,
      });
    });

    await ProductTranslation.bulkCreate(translationsToInsert, { transaction: t });

    const createdVariants = await ProductVariant.bulkCreate(variantsToInsert, {
      transaction: t,
      returning: true,
    });

    const variantTranslationsToInsert = [];
    const skuHistoryToInsert = [];

    createdVariants.forEach((variant, i) => {
      const item = batch[i];
      const product = createdProducts[i];
      for (const tr of item.initialVariant.translations ?? []) {
        variantTranslationsToInsert.push({ ...tr, variantId: variant.id });
      }
      skuHistoryToInsert.push({
        productId: product.id,
        variantId: variant.id,
        sku: product.sku,
        changeType: "creation",
        changeSource: actor.changeSource ?? "bulk_import",
        changedBy: actor.createdBy,
      });
    });

    if (variantTranslationsToInsert.length) {
      await ProductVariantTranslation.bulkCreate(variantTranslationsToInsert, { transaction: t });
    }

    await SkuHistory.bulkCreate(skuHistoryToInsert, { transaction: t });

    return createdProducts;
  };

  if (externalTransaction) return run(externalTransaction);
  return sequelize.transaction(run);
}



async function createProductFromSupplier(ext, { nanostoreId, supplierId ,zoneId}, t) {
  if (ext.price == null) {
    console.warn(`[ingest] skip ${ext.sku} — missing price, will retry next poll`);
    return null;
  }

  const categoryId = ext.categoryId ?? DEFAULT_CATEGORY_ID;
  if (ext.categoryId == null) {
    console.warn(`[ingest] ${ext.sku} — missing categoryId, using default (${DEFAULT_CATEGORY_ID})`);
  }

  const product = await Product.create({
    sku: ext.sku,
    barcode: ext.barcode ?? null,
    unit: ext.unit ?? null,
    price: ext.price,
    brandId: ext.brandId ?? null,
    categoryId,
    image: ext.image ?? null,
    images: ext.images ?? null,
    stock: ext.stock ?? 0,
    status: true,
    createdByType: "admin",
    nanostoreId: nanostoreId ?? null,
    zoneId: zoneId ?? null,
  }, { transaction: t });

  const variant = await ProductVariant.create({
    productId: product.id,
    sku: `${ext.sku}-V1`,
    price: ext.price,
    size: ext.size ?? null,
    packaging: ext.packaging ?? null,
    stock: ext.stock ?? 0,
    validFrom: todayDateOnly(),
    validUntil: null,
    isActive: true,
    status: "active",
  }, { transaction: t });

  await ProductTranslation.create({
    productId: product.id,
    locale: DEFAULT_LOCALE,
    name: ext.name ?? ext.sku,
    description: ext.description ?? null,
    size: ext.size ?? null,
    packaging: ext.packaging ?? null,
  }, { transaction: t });

  await SkuHistory.create({
    productId: product.id,
    variantId: variant.id,
    sku: ext.sku,
    changeType: "creation",
    changeData: { supplierId },
    changeSource: SUPPLIER_CHANGE_SOURCE,
  }, { transaction: t });

  console.log(`[ingest] created product ${ext.sku} (id: ${product.id})`);
  return product;
}

async function applyVariantChange(product, ext, { supplierId }, t) {
  const activeVariant = await ProductVariant.findOne({
    where: { productId: product.id, isActive: true },
    transaction: t,
  });

  const newPrice = ext.price ?? activeVariant?.price;
  const newSize = ext.size ?? activeVariant?.size ?? null;
  const newPackaging = ext.packaging ?? activeVariant?.packaging ?? null;

  const matching = await ProductVariant.findOne({
    where: { productId: product.id, price: newPrice, size: newSize, packaging: newPackaging },
    transaction: t,
  });

  if (activeVariant) {
    activeVariant.isActive = false;
    activeVariant.status = "expired";
    activeVariant.validUntil = todayDateOnly();
    await activeVariant.save({ transaction: t });
  }

  let variant;
  let changeType = "price_change";
  if (activeVariant && newSize !== activeVariant.size) changeType = "size_change";
  if (activeVariant && newPackaging !== activeVariant.packaging) changeType = "packaging_change";

  if (matching && matching.id !== activeVariant?.id) {
    matching.isActive = true;
    matching.status = "active";
    matching.validFrom = todayDateOnly();
    matching.validUntil = null;
    await matching.save({ transaction: t });
    variant = matching;
    changeType = "reactivation";
  } else {
    const variantCount = await ProductVariant.count({ where: { productId: product.id }, transaction: t });
    variant = await ProductVariant.create({
      productId: product.id,
      sku: `${ext.sku}-V${variantCount + 1}`,
      price: newPrice,
      size: newSize,
      packaging: newPackaging,
      stock: ext.stock ?? activeVariant?.stock ?? 0,
      validFrom: todayDateOnly(),
      validUntil: null,
      isActive: true,
      status: "active",
    }, { transaction: t });
  }

  await SkuHistory.create({
    productId: product.id,
    variantId: variant.id,
    sku: ext.sku,
    changeType,
    changeData: { supplierId, price: newPrice, size: newSize, packaging: newPackaging },
    changeSource: SUPPLIER_CHANGE_SOURCE,
  }, { transaction: t });

  console.log(`[ingest] ${ext.sku} — variant ${changeType} -> ${variant.sku}`);
  return variant;
}

async function applyProductFieldUpdates(product, ext, t) {
  const patch = {};
  if (ext.stock != null && ext.stock !== product.stock) patch.stock = ext.stock;
  if (ext.image != null && ext.image !== product.image) patch.image = ext.image;
  if (ext.images != null) patch.images = ext.images;
  if (ext.brandId != null && ext.brandId !== product.brandId) patch.brandId = ext.brandId;
  if (ext.categoryId != null && ext.categoryId !== product.categoryId) patch.categoryId = ext.categoryId;

  if (Object.keys(patch).length > 0) {
    await product.update(patch, { transaction: t });
  }

  if (ext.name || ext.description) {
    await ProductTranslation.upsert({
      productId: product.id,
      locale: DEFAULT_LOCALE,
      name: ext.name ?? product.sku,
      description: ext.description ?? null,
      size: ext.size ?? null,
      packaging: ext.packaging ?? null,
    }, { transaction: t });
  }
}

export async function ingestSupplierData({ supplierId, zoneId, nanostoreId = null, currentSnapshot, diff }) {
  const { added, changed, removed } = diff;
  const changedSkus = [...new Set(changed.map((c) => c.sku))];

  for (const sku of added) {
    const ext = currentSnapshot.get(sku);
    await sequelize.transaction((t) => createProductFromSupplier(ext, { nanostoreId, supplierId, zoneId }, t));
  }

  for (const sku of changedSkus) {
    const ext = currentSnapshot.get(sku);
    const fields = changed.filter((c) => c.sku === sku).map((c) => c.field);

    await sequelize.transaction(async (t) => {
      const product = await Product.findOne({ where: { sku, zoneId }, transaction: t }); // <-- was `nanostoreId`
      if (!product) {
        await createProductFromSupplier(ext, { nanostoreId, supplierId, zoneId }, t);
        return;
      }
      if (fields.some((f) => ["price", "size", "packaging"].includes(f))) {
        await applyVariantChange(product, ext, { supplierId }, t);
      }
      await applyProductFieldUpdates(product, ext, t);
    });
  }

  for (const sku of removed) {
    await Product.destroy({ where: { sku, zoneId } }); 
    console.log(`[ingest] zone ${zoneId} — soft-deleted ${sku}`);
  }
}


export const productInclude = [
  { association: "translations" },
  { association: "variants", where: { isActive: true }, required: false },
  { association: "zone" },
  { association: "creator", attributes: ["id", "name", "email"] },
];

export function shapeProduct(product, locale) {
  const plain = product.toJSON ? product.toJSON() : product;
  const translations = plain.translations ?? [];

  const translation =
    translations.find((tr) => tr.locale === locale) ??
    translations.find((tr) => tr.locale === DEFAULT_LOCALE) ??
    translations[0] ??
    null;

  const activeVariant = (plain.variants ?? [])[0] ?? null;

  return {
    id: plain.id,
    sku: plain.sku,
    barcode: plain.barcode,
    price: plain.price,
    unitPrice: plain.unitPrice,
    stock: plain.stock,
    status: plain.status,
    zone: plain.zone ?? null,
    creator: plain.creator ?? null,
    name: translation?.name ?? null,
    description: translation?.description ?? null,
    size: translation?.size ?? activeVariant?.size ?? null,
    packaging: translation?.packaging ?? activeVariant?.packaging ?? null,
    activeVariant,
  };
}