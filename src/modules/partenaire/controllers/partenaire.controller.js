import { sendSuccess } from '../../../shared/utils/response.js';
import { logActivity } from '../../../shared/services/logActivity.service.js';
import { PARTENAIRE_MESSAGES } from '../constants/partenaire.constants.js';
import * as partenaireService from '../services/partenaire.service.js';
import { productInclude, shapeProduct } from '../../product/services/product.service.js';
import { syncZonePollJobs } from '../../../shared/services/zoneSync.service.js';

const safeRollback = async (t) => {
  if (t && !t.finished) {
    await t.rollback();
  }
};

// Partenaires

export const listPartenaires = async (req, reply) => {
  const db = req.server.db;
  const partenaires = await partenaireService.listPartenaires(db);
  return sendSuccess(reply, partenaires, 'Liste des partenaires');
};

export const getPartenaire = async (req, reply) => {
  const db = req.server.db;
  const partenaire = await partenaireService.getPartenaireById(db, req.params.partenaireId);
  return sendSuccess(reply, { partenaire }, 'Partenaire trouvé');
};

export const createPartenaire = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const partenaire = await partenaireService.createPartenaire(db, req.body, t);
    await logActivity(req, { action: 'create', entity: 'partenaire', entityId: partenaire.id, description: 'Création partenaire' }, t);
    await t.commit();
    return sendSuccess(reply, { partenaire }, PARTENAIRE_MESSAGES.P_CREATED, 201);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const updatePartenaire = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const partenaire = await partenaireService.updatePartenaire(db, req.params.partenaireId, req.body, t);
    await logActivity(req, { action: 'update', entity: 'partenaire', entityId: partenaire.id, description: 'Mise à jour partenaire' }, t);
    await t.commit();
    return sendSuccess(reply, { partenaire }, PARTENAIRE_MESSAGES.P_UPDATED);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const togglePartenaire = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const partenaire = await partenaireService.togglePartenaireActive(db, req.params.partenaireId, t);
    await logActivity(req, { action: 'status_change', entity: 'partenaire', entityId: partenaire.id, description: 'Statut partenaire basculé' }, t);
    await t.commit();
    return sendSuccess(reply, { partenaire }, PARTENAIRE_MESSAGES.P_TOGGLED);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const deletePartenaire = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const partenaire = await partenaireService.deletePartenaire(db, req.params.partenaireId, t);
    await logActivity(req, { action: 'delete', entity: 'partenaire', entityId: partenaire.id, description: 'Suppression partenaire' }, t);
    await t.commit();
    return reply.code(204).send();
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

// Villes

export const listVilles = async (req, reply) => {
  const db = req.server.db;
  const villes = await partenaireService.listVilles(db, req.params.partenaireId);
  return sendSuccess(reply, villes, 'Liste des villes');
};

export const getVille = async (req, reply) => {
  const db = req.server.db;
  const ville = await partenaireService.getVilleById(db, req.params.partenaireId, req.params.villeId);
  return sendSuccess(reply, { ville }, 'Ville trouvée');
};

export const createVille = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const ville = await partenaireService.createVille(db, req.params.partenaireId, req.body, t);
    await logActivity(req, { action: 'create', entity: 'ville', entityId: ville.id, description: 'Création ville' }, t);
    await t.commit();
    return sendSuccess(reply, { ville }, PARTENAIRE_MESSAGES.V_CREATED, 201);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const updateVille = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const ville = await partenaireService.updateVille(db, req.params.partenaireId, req.params.villeId, req.body, t);
    await logActivity(req, { action: 'update', entity: 'ville', entityId: ville.id, description: 'Mise à jour ville' }, t);
    await t.commit();
    return sendSuccess(reply, { ville }, PARTENAIRE_MESSAGES.V_UPDATED);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const toggleVille = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const ville = await partenaireService.toggleVilleActive(db, req.params.partenaireId, req.params.villeId, t);
    await logActivity(req, { action: 'status_change', entity: 'ville', entityId: ville.id, description: 'Statut ville basculé' }, t);
    await t.commit();
    return sendSuccess(reply, { ville }, PARTENAIRE_MESSAGES.V_TOGGLED);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const deleteVille = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const ville = await partenaireService.deleteVille(db, req.params.partenaireId, req.params.villeId, t);
    await logActivity(req, { action: 'delete', entity: 'ville', entityId: ville.id, description: 'Suppression ville' }, t);
    await t.commit();
    return reply.code(204).send();
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

// Zones

export const listZones = async (req, reply) => {
  const db = req.server.db;
  const zones = await partenaireService.listZones(db, req.params.partenaireId, req.params.villeId);
  return sendSuccess(reply, zones, 'Liste des zones');
};

export const getZone = async (req, reply) => {
  const db = req.server.db;
  const zone = await partenaireService.getZoneById(db, req.params.partenaireId, req.params.villeId, req.params.zoneId);
  return sendSuccess(reply, { zone }, 'Zone trouvée');
};

export const createZone = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const zone = await partenaireService.createZone(db, req.params.partenaireId, req.params.villeId, req.body, t);
    await logActivity(req, { action: 'create', entity: 'zone', entityId: zone.id, description: 'Création zone' }, t);
    await t.commit();
    await syncZonePollJobs(db); 
    return sendSuccess(reply, { zone }, PARTENAIRE_MESSAGES.Z_CREATED, 201);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const updateZone = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const zone = await partenaireService.updateZone(db, req.params.partenaireId, req.params.villeId, req.params.zoneId, req.body, t);
    await logActivity(req, { action: 'update', entity: 'zone', entityId: zone.id, description: 'Mise à jour zone' }, t);
    await t.commit();
    await syncZonePollJobs(db); 
    return sendSuccess(reply, { zone }, PARTENAIRE_MESSAGES.Z_UPDATED);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const toggleZone = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const zone = await partenaireService.toggleZoneActive(db, req.params.partenaireId, req.params.villeId, req.params.zoneId, t);
    await logActivity(req, { action: 'status_change', entity: 'zone', entityId: zone.id, description: 'Statut zone basculé' }, t);
    await t.commit();
    await syncZonePollJobs(db);
    return sendSuccess(reply, { zone }, PARTENAIRE_MESSAGES.Z_TOGGLED);
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const deleteZone = async (req, reply) => {
  const db = req.server.db;
  const t = await db.sequelize.transaction();
  try {
    const zone = await partenaireService.deleteZone(db, req.params.partenaireId, req.params.villeId, req.params.zoneId, t);
    await logActivity(req, { action: 'delete', entity: 'zone', entityId: zone.id, description: 'Suppression zone' }, t);
    await t.commit();
    await syncZonePollJobs(db);
    return reply.code(204).send();
  } catch (error) {
    await safeRollback(t);
    throw error;
  }
};

export const listProductsByZone = async (req, reply) => {
  const db = req.server.db;
  const products = await partenaireService.listProductsByZone(
    db,
    req.params.partenaireId,
    req.params.villeId,
    req.params.zoneId,
    productInclude,
  );
  return sendSuccess(reply, products.map((p) => shapeProduct(p, req.query.locale)), 'Produits disponibles pour cette zone');
};

export default {
  // Partenaires
  listPartenaires,
  getPartenaire,
  createPartenaire,
  updatePartenaire,
  togglePartenaire,
  deletePartenaire,
  // Villes
  listVilles,
  getVille,
  createVille,
  updateVille,
  toggleVille,
  deleteVille,
  // Zones
  listZones,
  getZone,
  createZone,
  updateZone,
  toggleZone,
  deleteZone,
  listProductsByZone,
};