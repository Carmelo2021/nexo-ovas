import {
  GraphEdge,
  GraphNode,
  GraphRegion,
  KarpathyBrainEdge,
  KarpathyBrainNode,
  KarpathyOrbitalZone,
  NoSqlDatabaseSnapshot,
  NoSqlKarpathyBrainDocument,
  NoSqlKnowledgeGraphDocument,
  OVA,
  UserDocument,
} from '../types/ova';

export const NOSQL_COLLECTION_KEYS = {
  USERS: 'nexoova_nosql_users_v5_vanilla_js',
  OVAS: 'nexoova_nosql_ovas_v5_vanilla_js',
  GRAPH_NODES: 'nexoova_sena_nodes_v5_vanilla_js',
  GRAPH_EDGES: 'nexoova_sena_edges_v5_vanilla_js',
  GRAPH_REGIONS: 'nexoova_sena_regions_v5_vanilla_js',
  BRAIN_NODES: 'nexoova_karpathy_brain_nodes_v5_vanilla_js',
  BRAIN_EDGES: 'nexoova_karpathy_brain_edges_v5_vanilla_js',
  BRAIN_ZONES: 'nexoova_karpathy_brain_zones_v5_vanilla_js',
  ACTIVE_USER_ID: 'nexoova_nosql_active_user_id_v5_vanilla_js',
} as const;

export interface MongoAtlasConnectionStatus {
  connected: boolean;
  syncing?: boolean;
  database?: string;
  maskedCluster?: string;
  lastSyncedAt?: string;
  error?: string;
}

/**
 * Checks whether the authenticated user has write/read ownership over a document.
 * - `sysadmin` has full unrestricted access to every document in all collections.
 * - `instructor` has access to documents they own (`ownerId === user.id`).
 */
export function canUserAccessDocument(
  user: UserDocument | null,
  documentOwnerId?: string
): boolean {
  if (!user || !user.isActive) return false;
  if (user.role === 'sysadmin') return true;
  if (!documentOwnerId) return true;
  return documentOwnerId === user.id;
}

/**
 * Fetches the initial state of all 4 NoSQL collections from MongoDB Atlas (`/api/nosql/bootstrap`).
 */
export async function fetchBootstrapFromMongoAtlas(): Promise<{
  connected: boolean;
  database?: string;
  maskedCluster?: string;
  users?: UserDocument[];
  ovas?: OVA[];
  regions?: GraphRegion[];
  nodes?: GraphNode[];
  edges?: GraphEdge[];
  brainZones?: KarpathyOrbitalZone[];
  brainNodes?: KarpathyBrainNode[];
  brainEdges?: KarpathyBrainEdge[];
  error?: string;
}> {
  try {
    const res = await fetch('/api/nosql/bootstrap', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return {
        connected: false,
        error: errBody.error || `HTTP ${res.status}`,
      };
    }
    return await res.json();
  } catch (err) {
    return {
      connected: false,
      error: err instanceof Error ? err.message : 'Modo Offline / Local',
    };
  }
}

/**
 * Persists collection updates to MongoDB Atlas (`/api/nosql/sync`).
 */
export async function syncCollectionsToMongoAtlas(payload: {
  users?: UserDocument[];
  ovas?: OVA[];
  regions?: GraphRegion[];
  nodes?: GraphNode[];
  edges?: GraphEdge[];
  brainZones?: KarpathyOrbitalZone[];
  brainNodes?: KarpathyBrainNode[];
  brainEdges?: KarpathyBrainEdge[];
}): Promise<MongoAtlasConnectionStatus> {
  try {
    const res = await fetch('/api/nosql/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return {
        connected: false,
        error: data.error || `HTTP ${res.status}`,
      };
    }
    return {
      connected: true,
      database: data.database,
      maskedCluster: data.maskedCluster,
      lastSyncedAt: data.syncedAt,
    };
  } catch (err) {
    return {
      connected: false,
      error: err instanceof Error ? err.message : 'Error de red',
    };
  }
}

/**
 * Resets MongoDB Atlas collections back to the clean seed state (`/api/nosql/reset-seed`).
 */
export async function resetSeedInMongoAtlas(): Promise<boolean> {
  try {
    const res = await fetch('/api/nosql/reset-seed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Builds a complete NoSQL Document Database Snapshot grouped into the 4 collections:
 * `users`, `ovas`, `knowledge_graphs`, and `karpathy_brains`.
 */
export function buildNoSqlDatabaseSnapshot(params: {
  users: UserDocument[];
  ovas: OVA[];
  regions: GraphRegion[];
  nodes: GraphNode[];
  edges: GraphEdge[];
  brainZones?: KarpathyOrbitalZone[];
  brainNodes?: KarpathyBrainNode[];
  brainEdges?: KarpathyBrainEdge[];
}): NoSqlDatabaseSnapshot {
  const { users, ovas, regions, nodes, edges } = params;
  const nowIso = new Date().toISOString();

  const bZones: KarpathyOrbitalZone[] =
    params.brainZones ??
    readJsonFromLocalStorage(NOSQL_COLLECTION_KEYS.BRAIN_ZONES, []);
  const bNodes: KarpathyBrainNode[] =
    params.brainNodes ??
    readJsonFromLocalStorage(NOSQL_COLLECTION_KEYS.BRAIN_NODES, []);
  const bEdges: KarpathyBrainEdge[] =
    params.brainEdges ??
    readJsonFromLocalStorage(NOSQL_COLLECTION_KEYS.BRAIN_EDGES, []);

  // Group knowledge_graphs by instructor ownerId
  const ownerIds = Array.from(
    new Set([
      ...users.map((u) => u.id),
      ...ovas.map((o) => o.ownerId || 'usr-inst-1'),
      ...nodes.map((n) => n.ownerId || 'usr-inst-1'),
    ])
  );

  const knowledge_graphs: NoSqlKnowledgeGraphDocument[] = ownerIds
    .map((ownerId) => {
      const ownerRegions = regions.filter(
        (r) => (r.ownerId || 'usr-inst-1') === ownerId
      );
      const ownerNodes = nodes.filter(
        (n) => (n.ownerId || 'usr-inst-1') === ownerId
      );
      const ownerNodeIds = new Set(ownerNodes.map((n) => n.id));
      const ownerEdges = edges.filter(
        (e) =>
          (e.ownerId && e.ownerId === ownerId) ||
          ownerNodeIds.has(e.sourceId) ||
          ownerNodeIds.has(e.targetId)
      );
      return {
        _id: `graph_${ownerId}`,
        ownerId,
        updatedAt: nowIso,
        regions: ownerRegions,
        nodes: ownerNodes,
        edges: ownerEdges,
      };
    })
    .filter(
      (g) => g.nodes.length > 0 || g.regions.length > 0 || g.edges.length > 0
    );

  // Group karpathy_brains by ovaId + ownerId
  const karpathy_brains: NoSqlKarpathyBrainDocument[] = ovas.map((ova) => {
    const ownerId = ova.ownerId || 'usr-inst-1';
    return {
      _id: `brain_${ownerId}_${ova.id}`,
      ownerId,
      ovaId: ova.id,
      updatedAt: nowIso,
      zones: bZones.filter((z) => z.ovaId === ova.id),
      nodes: bNodes.filter((n) => n.ovaId === ova.id),
      edges: bEdges.filter((e) => e.ovaId === ova.id),
    };
  });

  return {
    schemaVersion: '2.0.0-nosql',
    exportedAt: nowIso,
    collections: {
      users,
      ovas,
      knowledge_graphs,
      karpathy_brains,
    },
  };
}

function readJsonFromLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
