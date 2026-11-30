import dotenv from 'dotenv';
import express, { Request, Response, Router } from 'express';
import { Db, MongoClient } from 'mongodb';
import {
  INITIAL_EDGES,
  INITIAL_NODES,
  INITIAL_OVAS,
  INITIAL_REGIONS,
  INITIAL_USERS,
} from '../data/initialData';
import {
  GraphEdge,
  GraphNode,
  GraphRegion,
  KarpathyBrainEdge,
  KarpathyBrainNode,
  KarpathyOrbitalZone,
  NoSqlKarpathyBrainDocument,
  NoSqlKnowledgeGraphDocument,
  OVA,
  UserDocument,
} from '../types/ova';
import { buildNoSqlDatabaseSnapshot } from '../utils/noSqlDocumentStore';

dotenv.config();

function getDbName(): string {
  return process.env.MONGODB_DB_NAME || 'nexo_ova_studio';
}

let clientPromise: Promise<MongoClient> | null = null;
let cachedDb: Db | null = null;
let isSeeded = false;
let lastConnectionError: string | null = null;

/**
 * Returns a masked representation of the MongoDB Atlas cluster host (never exposing username/password).
 */
export function getMaskedClusterHost(): string {
  dotenv.config({ override: true });
  const uri = process.env.MONGODB_URI || '';
  if (!uri) return 'No configurada';
  try {
    const afterAt = uri.includes('@') ? uri.split('@')[1] : uri;
    const hostPart = afterAt.split('/')[0].split('?')[0];
    return hostPart || 'MongoDB Atlas Cluster';
  } catch {
    return 'MongoDB Atlas Cluster';
  }
}

/**
 * Connects to MongoDB Atlas using MONGODB_URI from .env and initializes indexes & seed documents if empty.
 * Re-reads .env automatically if a previous connection attempt failed so credential fixes take effect immediately.
 */
export async function getMongoDatabase(): Promise<Db> {
  if (cachedDb && isSeeded) {
    return cachedDb;
  }

  // Re-read .env in case the user updated MONGODB_URI while the server is running
  dotenv.config({ override: true });
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'La variable de entorno MONGODB_URI no está definida en el archivo .env'
    );
  }

  if (!clientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    clientPromise = client.connect();
  }

  try {
    const connectedClient = await clientPromise;
    const db = connectedClient.db(getDbName());
    cachedDb = db;
    lastConnectionError = null;

    if (!isSeeded) {
      await ensureCollectionsAndSeed(db);
      isSeeded = true;
    }

    return db;
  } catch (err) {
    clientPromise = null;
    cachedDb = null;
    lastConnectionError =
      err instanceof Error ? err.message : 'Error de conexión a MongoDB Atlas';
    throw err;
  }
}

async function ensureCollectionsAndSeed(db: Db): Promise<void> {
  const usersCol = db.collection<UserDocument & { _id: string }>('users');
  const ovasCol = db.collection<OVA & { _id: string }>('ovas');
  const graphsCol =
    db.collection<NoSqlKnowledgeGraphDocument>('knowledge_graphs');
  const brainsCol =
    db.collection<NoSqlKarpathyBrainDocument>('karpathy_brains');

  // Create indexes for fast lookups
  await Promise.all([
    usersCol.createIndex({ username: 1 }, { unique: true }),
    usersCol.createIndex({ role: 1, isActive: 1 }),
    ovasCol.createIndex({ ownerId: 1, updatedAt: -1 }),
    ovasCol.createIndex({ status: 1 }),
    graphsCol.createIndex({ ownerId: 1 }),
    brainsCol.createIndex({ ownerId: 1, ovaId: 1 }),
  ]);

  // Seed initial documents if collections are empty
  const [usersCount, ovasCount] = await Promise.all([
    usersCol.countDocuments(),
    ovasCol.countDocuments(),
  ]);

  if (usersCount === 0 && ovasCount === 0) {
    await resetDatabaseToSeed(db);
  }
}

export async function resetDatabaseToSeed(db: Db): Promise<void> {
  const snapshot = buildNoSqlDatabaseSnapshot({
    users: INITIAL_USERS,
    ovas: INITIAL_OVAS,
    regions: INITIAL_REGIONS,
    nodes: INITIAL_NODES,
    edges: INITIAL_EDGES,
    brainZones: [],
    brainNodes: [],
    brainEdges: [],
  });

  const usersCol = db.collection<UserDocument & { _id: string }>('users');
  const ovasCol = db.collection<OVA & { _id: string }>('ovas');
  const graphsCol =
    db.collection<NoSqlKnowledgeGraphDocument>('knowledge_graphs');
  const brainsCol =
    db.collection<NoSqlKarpathyBrainDocument>('karpathy_brains');

  await Promise.all([
    usersCol.deleteMany({}),
    ovasCol.deleteMany({}),
    graphsCol.deleteMany({}),
    brainsCol.deleteMany({}),
  ]);

  if (snapshot.collections.users.length > 0) {
    await usersCol.insertMany(
      snapshot.collections.users.map((u) => ({ ...u, _id: u.id }))
    );
  }

  if (snapshot.collections.ovas.length > 0) {
    await ovasCol.insertMany(
      snapshot.collections.ovas.map((o) => ({ ...o, _id: o.id }))
    );
  }

  if (snapshot.collections.knowledge_graphs.length > 0) {
    await graphsCol.insertMany(snapshot.collections.knowledge_graphs);
  }

  if (snapshot.collections.karpathy_brains.length > 0) {
    await brainsCol.insertMany(snapshot.collections.karpathy_brains);
  }
}

/**
 * Syncs frontend collections to the 4 MongoDB Atlas collections.
 */
export async function syncStateToMongoAtlas(payload: {
  users?: UserDocument[];
  ovas?: OVA[];
  regions?: GraphRegion[];
  nodes?: GraphNode[];
  edges?: GraphEdge[];
  brainZones?: KarpathyOrbitalZone[];
  brainNodes?: KarpathyBrainNode[];
  brainEdges?: KarpathyBrainEdge[];
}): Promise<{ syncedAt: string }> {
  const db = await getMongoDatabase();
  const nowIso = new Date().toISOString();

  // 1. Sync `users` collection
  if (payload.users && payload.users.length > 0) {
    const usersCol = db.collection<UserDocument & { _id: string }>('users');
    const keepIds = payload.users.map((u) => u.id);
    await usersCol.deleteMany({ _id: { $nin: keepIds } });
    await usersCol.bulkWrite(
      payload.users.map((u) => ({
        replaceOne: {
          filter: { _id: u.id },
          replacement: { ...u, _id: u.id, updatedAt: nowIso },
          upsert: true,
        },
      }))
    );
  }

  // 2. Sync `ovas` collection
  if (payload.ovas && payload.ovas.length > 0) {
    const ovasCol = db.collection<OVA & { _id: string }>('ovas');
    const keepIds = payload.ovas.map((o) => o.id);
    await ovasCol.deleteMany({ _id: { $nin: keepIds } });
    await ovasCol.bulkWrite(
      payload.ovas.map((o) => ({
        replaceOne: {
          filter: { _id: o.id },
          replacement: { ...o, _id: o.id },
          upsert: true,
        },
      }))
    );
  }

  // 3. Sync `knowledge_graphs` collection if graph elements were provided
  if (payload.nodes || payload.regions || payload.edges) {
    const graphsCol =
      db.collection<NoSqlKnowledgeGraphDocument>('knowledge_graphs');
    const currentUsers =
      payload.users ??
      (await db
        .collection<UserDocument & { _id: string }>('users')
        .find({})
        .toArray());
    const currentOvas =
      payload.ovas ??
      (await db
        .collection<OVA & { _id: string }>('ovas')
        .find({})
        .toArray());

    const existingGraphs = await graphsCol.find({}).toArray();
    const allRegions =
      payload.regions ?? existingGraphs.flatMap((g) => g.regions);
    const allNodes = payload.nodes ?? existingGraphs.flatMap((g) => g.nodes);
    const allEdges = payload.edges ?? existingGraphs.flatMap((g) => g.edges);

    const snapshot = buildNoSqlDatabaseSnapshot({
      users: currentUsers,
      ovas: currentOvas,
      regions: allRegions,
      nodes: allNodes,
      edges: allEdges,
      brainZones: [],
      brainNodes: [],
      brainEdges: [],
    });

    if (snapshot.collections.knowledge_graphs.length > 0) {
      const keepGraphIds = snapshot.collections.knowledge_graphs.map(
        (g) => g._id
      );
      await graphsCol.deleteMany({ _id: { $nin: keepGraphIds } });
      await graphsCol.bulkWrite(
        snapshot.collections.knowledge_graphs.map((g) => ({
          replaceOne: {
            filter: { _id: g._id },
            replacement: g,
            upsert: true,
          },
        }))
      );
    }
  }

  // 4. Sync `karpathy_brains` collection if brain elements were provided
  if (payload.brainNodes || payload.brainZones || payload.brainEdges) {
    const brainsCol =
      db.collection<NoSqlKarpathyBrainDocument>('karpathy_brains');
    const currentOvas =
      payload.ovas ??
      (await db
        .collection<OVA & { _id: string }>('ovas')
        .find({})
        .toArray());
    const existingBrains = await brainsCol.find({}).toArray();

    const bZones =
      payload.brainZones ?? existingBrains.flatMap((b) => b.zones);
    const bNodes =
      payload.brainNodes ?? existingBrains.flatMap((b) => b.nodes);
    const bEdges =
      payload.brainEdges ?? existingBrains.flatMap((b) => b.edges);

    const brainDocs: NoSqlKarpathyBrainDocument[] = currentOvas.map((ova) => {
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

    if (brainDocs.length > 0) {
      const keepBrainIds = brainDocs.map((b) => b._id);
      await brainsCol.deleteMany({ _id: { $nin: keepBrainIds } });
      await brainsCol.bulkWrite(
        brainDocs.map((b) => ({
          replaceOne: {
            filter: { _id: b._id },
            replacement: b,
            upsert: true,
          },
        }))
      );
    }
  }

  return { syncedAt: nowIso };
}

/**
 * Creates the Express API router for `/api/nosql/*`.
 */
export function createMongoAtlasRouter(): Router {
  const router = express.Router();
  router.use(express.json({ limit: '15mb' }));

  // 1. Health & Collection Counts Status (Never exposes credentials)
  router.get('/status', async (_req: Request, res: Response) => {
    try {
      const db = await getMongoDatabase();
      const [usersCount, ovasCount, graphsCount, brainsCount] =
        await Promise.all([
          db.collection('users').countDocuments(),
          db.collection('ovas').countDocuments(),
          db.collection('knowledge_graphs').countDocuments(),
          db.collection('karpathy_brains').countDocuments(),
        ]);

      res.json({
        connected: true,
        database: getDbName(),
        maskedCluster: getMaskedClusterHost(),
        counts: {
          users: usersCount,
          ovas: ovasCount,
          knowledge_graphs: graphsCount,
          karpathy_brains: brainsCount,
        },
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        connected: false,
        database: getDbName(),
        maskedCluster: getMaskedClusterHost(),
        error:
          lastConnectionError ||
          (err instanceof Error ? err.message : 'Error de conexión'),
      });
    }
  });

  // 2. Bootstrap Full State from MongoDB Atlas
  router.get('/bootstrap', async (_req: Request, res: Response) => {
    try {
      const db = await getMongoDatabase();
      const [usersDocs, ovasDocs, graphDocs, brainDocs] = await Promise.all([
        db
          .collection<UserDocument & { _id: string }>('users')
          .find({})
          .toArray(),
        db
          .collection<OVA & { _id: string }>('ovas')
          .find({})
          .toArray(),
        db
          .collection<NoSqlKnowledgeGraphDocument>('knowledge_graphs')
          .find({})
          .toArray(),
        db
          .collection<NoSqlKarpathyBrainDocument>('karpathy_brains')
          .find({})
          .toArray(),
      ]);

      const users: UserDocument[] = usersDocs.map(({ _id, ...rest }) => ({
        ...rest,
        id: rest.id || _id,
      }));
      const ovas: OVA[] = ovasDocs.map(({ _id, ...rest }) => ({
        ...rest,
        id: rest.id || _id,
      }));
      const regions: GraphRegion[] = graphDocs.flatMap((g) => g.regions || []);
      const nodes: GraphNode[] = graphDocs.flatMap((g) => g.nodes || []);
      const edges: GraphEdge[] = graphDocs.flatMap((g) => g.edges || []);
      const brainZones: KarpathyOrbitalZone[] = brainDocs.flatMap(
        (b) => b.zones || []
      );
      const brainNodes: KarpathyBrainNode[] = brainDocs.flatMap(
        (b) => b.nodes || []
      );
      const brainEdges: KarpathyBrainEdge[] = brainDocs.flatMap(
        (b) => b.edges || []
      );

      res.json({
        connected: true,
        database: getDbName(),
        maskedCluster: getMaskedClusterHost(),
        users,
        ovas,
        regions,
        nodes,
        edges,
        brainZones,
        brainNodes,
        brainEdges,
      });
    } catch (err) {
      res.status(503).json({
        connected: false,
        maskedCluster: getMaskedClusterHost(),
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo cargar el estado desde MongoDB Atlas',
      });
    }
  });

  // 3. Synchronize Changes to MongoDB Atlas
  router.post('/sync', async (req: Request, res: Response) => {
    try {
      const result = await syncStateToMongoAtlas(req.body || {});
      res.json({
        ok: true,
        connected: true,
        database: getDbName(),
        maskedCluster: getMaskedClusterHost(),
        ...result,
      });
    } catch (err) {
      res.status(503).json({
        ok: false,
        connected: false,
        maskedCluster: getMaskedClusterHost(),
        error:
          err instanceof Error
            ? err.message
            : 'Error sincronizando con MongoDB Atlas',
      });
    }
  });

  // 4. Reset MongoDB Atlas Collections to Seed State
  router.post('/reset-seed', async (_req: Request, res: Response) => {
    try {
      const db = await getMongoDatabase();
      await resetDatabaseToSeed(db);
      res.json({
        ok: true,
        connected: true,
        resetAt: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'No se pudo restaurar la semilla en MongoDB Atlas',
      });
    }
  });

  return router;
}
