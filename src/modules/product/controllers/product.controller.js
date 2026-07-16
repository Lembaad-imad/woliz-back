import models from "../../../models/index.js";
import * as productService from "../services/product.service.js";
import { sendSuccess, createAppError } from "../../../shared/utils/response.js";
import { logActivity } from "../../../shared/services/logActivity.service.js"

const { sequelize } = models;

export default {
  async listProducts(request, reply) {
    const nanostoreId = request.query.nanostoreId ?? null;
    const locale = request.query.locale;
    const products = await productService.getAllProducts({ nanostoreId, locale });
    return sendSuccess(reply, products, "Liste des produits", 200);
  },

  async getProduct(request, reply) {
    const locale = request.query.locale;
    const product = await productService.getProductById(request.params.id, { locale });
    if (!product) {
      throw createAppError("NOT_FOUND", { customMessage: "Produit introuvable." });
    }
    return sendSuccess(reply, { product }, "Produit récupéré", 200);
  },

  async createProduct(request, reply) {
    const { translations, initialVariant, ...productData } = request.body;

    if (!initialVariant) {
      throw createAppError("MISSING_FIELDS", { customMessage: "initialVariant est requis." });
    }
    if (!Array.isArray(translations) || !translations.some((tr) => tr.locale === "ar-ma")) {
      throw createAppError("VALIDATION_ERROR", { customMessage: "Une traduction ar-ma est obligatoire." });
    }

    const t = await sequelize.transaction();
    try {
      const product = await productService.createProduct(
        {
          productData,
          translations,
          initialVariant,
          actor: {
           createdBy: request.user.id,
           createdByType: request.user?.type ?? "admin",
           changeSource: "bulk_import",
},
        },
        t
      );

      await logActivity(
        request,
        {
          action: "create",
          entity: "product",
          entityId: product.id,
          description: `Création du produit ${product.sku}`,
        },
        t
      );

      await t.commit();
      return sendSuccess(reply, { product }, "Produit créé", 201);
    } catch (error) {
      await t.rollback();
      if (error.name === "SequelizeUniqueConstraintError") {
        throw createAppError("CONFLICT", { customMessage: "SKU ou code-barres déjà utilisé." });
      }
      throw error;
    }
  },


  async createProductsBulk(request, reply) {
    const items = request.body;

    if (!Array.isArray(items) || items.length === 0) {
      throw createAppError("BAD_REQUEST", { customMessage: "Le body doit être un tableau non vide." });
    }
    if (items.length > 500) {
      throw createAppError("BAD_REQUEST", { customMessage: "500 produits maximum par import." });
    }

    const t = await sequelize.transaction();
    try {
      const products = await productService.createProductsBatch(
        items,
        {
          createdBy: request.user.id,
          createdByType: request.user?.type ?? "admin",
          changeSource: "bulk_import",
        },
        t
      );

      await logActivity(
        request,
        {
          action: "custom",
          entity: "product",
          entityId: null,
          description: `Import en masse de ${products.length} produits`,
          metadata: { event: "bulk_import", count: products.length },
        },
        t
      );

      await t.commit();
      return sendSuccess(reply, products, "Produits créés", 201);
    } catch (error) {
      await t.rollback();
      if (error.name === "SequelizeUniqueConstraintError") {
        throw createAppError("CONFLICT", { customMessage: "Un ou plusieurs SKU existent déjà." });
      }
      throw error;
    }
  },

  
};