import axios from "axios";

// Adjust to match your partners' actual response shape (pagination params/keys differ per API —
// if partners are inconsistent, add a per-zone `apiType` field to the Zone model to branch here)
export async function fetchZoneSnapshot(endpoint) {
  const pageSize = 500;
  let page = 1;
  const snapshot = new Map();

  while (true) {
    const { data } = await axios.get(endpoint, {
      params: { page, pageSize },
      timeout: 8000,
    });

    const items = data.items ?? data.data ?? data ?? [];
    if (!Array.isArray(items) || items.length === 0) break;

    for (const item of items) snapshot.set(item.sku, item);

    const totalPages = data.totalPages ?? Math.ceil((data.total ?? items.length) / pageSize);
    if (page >= totalPages || items.length < pageSize) break;
    page++;
  }

  return snapshot;
}