import { createAppError } from '../../../shared/utils/response.js';
import { PARTENAIRE_MESSAGES } from '../constants/partenaire.constants.js';

function toggleStatus(status) {
  return status === 'actif' ? 'inactif' : 'actif';
}

// Partenaires

export const listPartenaires = async (db) => {
  return db.Partenaire.findAll({
    include: [
      {
        model: db.Ville,
        as: 'villes',
        include: [{ model: db.Zone, as: 'zones' }],
      },
    ],
    order: [['id', 'ASC']],
  });
};

export const getPartenaireById = async (db, partenaireId, options = {}) => {
  const partenaire = await db.Partenaire.findByPk(partenaireId, {
    include: [
      {
        model: db.Ville,
        as: 'villes',
        include: [{ model: db.Zone, as: 'zones' }],
      },
    ],
    ...options,
  });
  if (!partenaire) {
    throw createAppError('NOT_FOUND', { customMessage: PARTENAIRE_MESSAGES.P_NOT_FOUND });
  }
  return partenaire;
};

export const createPartenaire = async (db, data, transaction) => {
  const { name, contact, email, phone, status } = data;
  return db.Partenaire.create({ name, contact, email, phone, status: status || 'actif' }, { transaction });
};

export const updatePartenaire = async (db, partenaireId, data, transaction) => {
  const partenaire = await getPartenaireById(db, partenaireId, { transaction });
  const { name, contact, email, phone, status } = data;
  return partenaire.update({ name, contact, email, phone, status }, { transaction });
};

export const togglePartenaireActive = async (db, partenaireId, transaction) => {
  const partenaire = await getPartenaireById(db, partenaireId, { transaction });
  return partenaire.update({ status: toggleStatus(partenaire.status) }, { transaction });
};

export const deletePartenaire = async (db, partenaireId, transaction) => {
  const partenaire = await getPartenaireById(db, partenaireId, { transaction });
  await partenaire.destroy({ transaction });
  return partenaire;
};

// Villes

export const listVilles = async (db, partenaireId) => {
  await getPartenaireById(db, partenaireId);
  return db.Ville.findAll({
    where: { partenaireId },
    include: [{ model: db.Zone, as: 'zones' }],
    order: [['id', 'ASC']],
  });
};

export const getVilleById = async (db, partenaireId, villeId, options = {}) => {
  const ville = await db.Ville.findOne({
    where: { id: villeId, partenaireId },
    include: [{ model: db.Zone, as: 'zones' }],
    ...options,
  });
  if (!ville) {
    throw createAppError('NOT_FOUND', { customMessage: PARTENAIRE_MESSAGES.V_NOT_FOUND });
  }
  return ville;
};

export const createVille = async (db, partenaireId, data, transaction) => {
  const partenaire = await getPartenaireById(db, partenaireId, { transaction });
  const { name, status } = data;
  return db.Ville.create({ name, status: status || 'actif', partenaireId: partenaire.id }, { transaction });
};

export const updateVille = async (db, partenaireId, villeId, data, transaction) => {
  const ville = await getVilleById(db, partenaireId, villeId, { transaction });
  const { name, status } = data;
  return ville.update({ name, status }, { transaction });
};

export const toggleVilleActive = async (db, partenaireId, villeId, transaction) => {
  const ville = await getVilleById(db, partenaireId, villeId, { transaction });
  return ville.update({ status: toggleStatus(ville.status) }, { transaction });
};

export const deleteVille = async (db, partenaireId, villeId, transaction) => {
  const ville = await getVilleById(db, partenaireId, villeId, { transaction });
  await ville.destroy({ transaction }); 
  return ville;
};

// Zones

export const listZones = async (db, partenaireId, villeId) => {
  await getVilleById(db, partenaireId, villeId);
  return db.Zone.findAll({ where: { villeId }, order: [['id', 'ASC']] });
};

export const getZoneById = async (db, partenaireId, villeId, zoneId, options = {}) => {
  const zone = await db.Zone.findOne({
    where: { id: zoneId, villeId },
    include: [{ model: db.Ville, as: 'ville', where: { partenaireId }, attributes: [] }],
    ...options,
  });
  if (!zone) {
    throw createAppError('NOT_FOUND', { customMessage: PARTENAIRE_MESSAGES.Z_NOT_FOUND });
  }
  return zone;
};

export const createZone = async (db, partenaireId, villeId, data, transaction) => {
  const ville = await getVilleById(db, partenaireId, villeId, { transaction });
  const { name, endpoint, status } = data;
  return db.Zone.create({ name, endpoint, status: status || 'actif', villeId: ville.id }, { transaction });
};

export const updateZone = async (db, partenaireId, villeId, zoneId, data, transaction) => {
  const zone = await getZoneById(db, partenaireId, villeId, zoneId, { transaction });
  const { name, endpoint, status } = data;
  return zone.update({ name, endpoint, status }, { transaction });
};

export const toggleZoneActive = async (db, partenaireId, villeId, zoneId, transaction) => {
  const zone = await getZoneById(db, partenaireId, villeId, zoneId, { transaction });
  return zone.update({ status: toggleStatus(zone.status) }, { transaction });
};

export const deleteZone = async (db, partenaireId, villeId, zoneId, transaction) => {
  const zone = await getZoneById(db, partenaireId, villeId, zoneId, { transaction });
  await zone.destroy({ transaction }); 
  return zone;
};


export const listProductsByZone = async (db, partenaireId, villeId, zoneId, productInclude) => {
  const zone = await getZoneById(db, partenaireId, villeId, zoneId);
  return db.Product.findAll({
    where: { zoneId: zone.id, status: true },
    include: productInclude(db),
    order: [['id', 'ASC']],
  });
};