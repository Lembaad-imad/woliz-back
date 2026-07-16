/**
 * Enregistre une entrée de traçabilité (audit trail) pour une action
 * métier. `action` doit rester dans l'ENUM strict défini au niveau DB
 * (create, update, delete, login, logout, status_change, custom).
 * Pour tout évènement hors de cet ENUM, utiliser action: 'custom' et
 * préciser le nom réel dans metadata.event.
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {{action:string, entity:string, entityId?:number|null, description?:string|null, metadata?:object|null}} payload
 * @param {import('sequelize').Transaction} [transaction]
 */
export async function logActivity(req, payload, transaction) {
  const db = req.server.db;
  const { action, entity, entityId = null, description = null, metadata = null } = payload;

  return db.ActivityLog.create(
    {
      userId: req.user?.id ?? null,
      action,
      entity,
      entityId,
      description,
      metadata,
      ipAddress: req.ip ?? null,
      userAgent: req.headers?.['user-agent'] ?? null,
    },
    { transaction },
  );
}
