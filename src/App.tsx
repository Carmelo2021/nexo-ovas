import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Crown,
  Database,
  Lock,
  LogOut,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { InstructorLoginModal } from './components/InstructorLoginModal';
import { MinimalLandingPage } from './components/MinimalLandingPage';
import {
  blocksToMarkdown,
  ensureLessonBlocks,
  ensureNodeBlocks,
} from './components/NotionLessonBlocks';
import {
  DEFAULT_INSTRUCTOR,
  INITIAL_EDGES,
  INITIAL_NODES,
  INITIAL_OVAS,
  INITIAL_REGIONS,
  INITIAL_USERS,
} from './data/initialData';
import {
  GraphEdge,
  GraphNode,
  GraphRegion,
  Lesson,
  OVA,
  UserDocument,
} from './types/ova';
import {
  canUserAccessDocument,
  fetchBootstrapFromMongoAtlas,
  MongoAtlasConnectionStatus,
  NOSQL_COLLECTION_KEYS,
  resetSeedInMongoAtlas,
  syncCollectionsToMongoAtlas,
} from './utils/noSqlDocumentStore';

const KarpathyBrainStudio = lazy(() =>
  import('./components/KarpathyBrainStudio').then((m) => ({
    default: m.KarpathyBrainStudio,
  }))
);
const KnowledgeGraphCanvas = lazy(() =>
  import('./components/KnowledgeGraphCanvas').then((m) => ({
    default: m.KnowledgeGraphCanvas,
  }))
);
const MobileAppShell = lazy(() =>
  import('./components/MobileAppShell').then((m) => ({
    default: m.MobileAppShell,
  }))
);
const OvaBuilderView = lazy(() =>
  import('./components/OvaBuilderView').then((m) => ({
    default: m.OvaBuilderView,
  }))
);
const PrintableStudyGuideModal = lazy(() =>
  import('./components/PrintableStudyGuideModal').then((m) => ({
    default: m.PrintableStudyGuideModal,
  }))
);
const PublicLearnerPortal = lazy(() =>
  import('./components/PublicLearnerPortal').then((m) => ({
    default: m.PublicLearnerPortal,
  }))
);
const UserManagementView = lazy(() =>
  import('./components/UserManagementView').then((m) => ({
    default: m.UserManagementView,
  }))
);

type InstructorTab = 'graph' | 'ovas' | 'brain' | 'users';

const STORAGE_KEYS = {
  USERS: NOSQL_COLLECTION_KEYS.USERS,
  ACTIVE_USER_ID: NOSQL_COLLECTION_KEYS.ACTIVE_USER_ID,
  NODES: NOSQL_COLLECTION_KEYS.GRAPH_NODES,
  EDGES: NOSQL_COLLECTION_KEYS.GRAPH_EDGES,
  REGIONS: NOSQL_COLLECTION_KEYS.GRAPH_REGIONS,
  OVAS: NOSQL_COLLECTION_KEYS.OVAS,
};

function mergeMissingSeedById<T extends { id: string }>(
  loaded: T[],
  seed: T[]
): T[] {
  const existingIds = new Set(loaded.map((item) => item.id));
  const missing = seed.filter((item) => !existingIds.has(item.id));
  return missing.length > 0 ? [...loaded, ...missing] : loaded;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  // NoSQL `users` Collection (SysAdmin + Instructors)
  const [users, setUsers] = useState<UserDocument[]>(() =>
    loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS)
  );

  const [activeUserId, setActiveUserId] = useState<string | null>(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.ACTIVE_USER_ID, null)
  );

  const currentUser = useMemo(
    () =>
      users.find((u) => u.id === activeUserId && u.isActive) ?? null,
    [users, activeUserId]
  );

  const isInstructorAuth = Boolean(currentUser);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);

  const [workspaceMode, setWorkspaceMode] = useState<
    'instructor' | 'public_learner'
  >(() =>
    loadFromStorage<string | null>(STORAGE_KEYS.ACTIVE_USER_ID, null)
      ? 'instructor'
      : 'public_learner'
  );

  const [instructorTab, setInstructorTab] = useState<InstructorTab>('graph');

  // Minimalist Landing Page state & deep-linking
  const [showLandingPage, setShowLandingPage] = useState<boolean>(true);
  const [deepLinkOvaId, setDeepLinkOvaId] = useState<string | null>(null);
  const [deepLinkLessonId, setDeepLinkLessonId] = useState<string | null>(null);

  // Mobile App Version State
  const [isMobileAppMode, setIsMobileAppMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'mobile') return true;
    return window.innerWidth < 768 || navigator.userAgent.includes('wv');
  });

  // Core Reactive Persistent NoSQL Collections
  const [nodes, setNodes] = useState<GraphNode[]>(() => {
    const loaded = mergeMissingSeedById(
      loadFromStorage(STORAGE_KEYS.NODES, INITIAL_NODES),
      INITIAL_NODES
    );
    return loaded.map((node) => {
      if (node.blocks && node.blocks.length > 0) return node;
      const seedNode = INITIAL_NODES.find((sn) => sn.id === node.id);
      if (seedNode?.blocks && seedNode.blocks.length > 0) {
        return {
          ...node,
          type: seedNode.type,
          codeLanguage: node.codeLanguage ?? seedNode.codeLanguage,
          mediaComment: node.mediaComment ?? seedNode.mediaComment,
          blocks: seedNode.blocks,
        };
      }
      return {
        ...node,
        blocks: ensureNodeBlocks(node),
      };
    });
  });

  const [edges, setEdges] = useState<GraphEdge[]>(() =>
    mergeMissingSeedById(
      loadFromStorage(STORAGE_KEYS.EDGES, INITIAL_EDGES),
      INITIAL_EDGES
    )
  );
  const [regions, setRegions] = useState<GraphRegion[]>(() =>
    mergeMissingSeedById(
      loadFromStorage(STORAGE_KEYS.REGIONS, INITIAL_REGIONS),
      INITIAL_REGIONS
    )
  );
  const [ovas, setOvas] = useState<OVA[]>(() => {
    const loaded = mergeMissingSeedById(
      loadFromStorage(STORAGE_KEYS.OVAS, INITIAL_OVAS),
      INITIAL_OVAS
    );
    return loaded.map((ova) => {
      const seedOva = INITIAL_OVAS.find((s) => s.id === ova.id);
      return {
        ...ova,
        ownerId: ova.ownerId ?? seedOva?.ownerId ?? 'usr-inst-1',
        authorName:
          ova.authorName ?? seedOva?.authorName ?? 'Ing. Carlos Andrés Mendoza',
        lessons: ova.lessons.map((lesson) => {
          if (lesson.blocks && lesson.blocks.length > 0) return lesson;
          const seedLesson = seedOva?.lessons.find((sl) => sl.id === lesson.id);
          if (seedLesson?.blocks && seedLesson.blocks.length > 0) {
            return {
              ...lesson,
              blocks: seedLesson.blocks,
              mediaComment: lesson.mediaComment ?? seedLesson.mediaComment,
            };
          }
          return {
            ...lesson,
            blocks: ensureLessonBlocks(lesson),
          };
        }),
      };
    });
  });

  // Printable PDF Study Guide Modal state
  const [printGuideOvaId, setPrintGuideOvaId] = useState<string | null>(null);

  // MongoDB Atlas Cloud Persistence Status
  const [mongoStatus, setMongoStatus] = useState<MongoAtlasConnectionStatus>({
    connected: false,
  });
  const isMongoHydratedRef = useRef<boolean>(false);

  // Initial Bootstrap from MongoDB Atlas
  useEffect(() => {
    let cancelled = false;
    fetchBootstrapFromMongoAtlas().then((boot) => {
      if (cancelled) return;
      if (boot.connected) {
        if (boot.users && boot.users.length > 0) setUsers(boot.users);
        if (boot.ovas && boot.ovas.length > 0) {
          setOvas(mergeMissingSeedById(boot.ovas, INITIAL_OVAS));
        }
        if (boot.regions && boot.regions.length > 0) {
          setRegions(mergeMissingSeedById(boot.regions, INITIAL_REGIONS));
        }
        if (boot.nodes && boot.nodes.length > 0) {
          setNodes(mergeMissingSeedById(boot.nodes, INITIAL_NODES));
        }
        if (boot.edges && boot.edges.length > 0) {
          setEdges(mergeMissingSeedById(boot.edges, INITIAL_EDGES));
        }
        if (boot.brainZones && boot.brainZones.length > 0) {
          try {
            localStorage.setItem(
              NOSQL_COLLECTION_KEYS.BRAIN_ZONES,
              JSON.stringify(boot.brainZones)
            );
          } catch {
            // ignore
          }
        }
        if (boot.brainNodes && boot.brainNodes.length > 0) {
          try {
            localStorage.setItem(
              NOSQL_COLLECTION_KEYS.BRAIN_NODES,
              JSON.stringify(boot.brainNodes)
            );
          } catch {
            // ignore
          }
        }
        if (boot.brainEdges && boot.brainEdges.length > 0) {
          try {
            localStorage.setItem(
              NOSQL_COLLECTION_KEYS.BRAIN_EDGES,
              JSON.stringify(boot.brainEdges)
            );
          } catch {
            // ignore
          }
        }
        setMongoStatus({
          connected: true,
          database: boot.database,
          maskedCluster: boot.maskedCluster,
          lastSyncedAt: new Date().toISOString(),
        });
      } else {
        setMongoStatus({
          connected: false,
          error: boot.error,
        });
      }
      isMongoHydratedRef.current = true;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleForceMongoSync = useCallback(async () => {
    setMongoStatus((prev) => ({ ...prev, syncing: true }));
    const res = await syncCollectionsToMongoAtlas({
      users,
      ovas,
      regions,
      nodes,
      edges,
    });
    setMongoStatus({ ...res, syncing: false });
  }, [users, ovas, regions, nodes, edges]);

  // Automatic debounced sync to MongoDB Atlas (700ms) whenever users, ovas, regions, nodes, or edges change
  useEffect(() => {
    if (!isMongoHydratedRef.current) return;
    const timer = window.setTimeout(() => {
      syncCollectionsToMongoAtlas({
        users,
        ovas,
        regions,
        nodes,
        edges,
      }).then((res) => {
        if (res.connected) {
          setMongoStatus(res);
        }
      });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [users, ovas, regions, nodes, edges]);

  // Debounced localStorage persistence (350ms)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.ACTIVE_USER_ID,
        JSON.stringify(activeUserId)
      );
    } catch {
      // ignore
    }
  }, [activeUserId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.NODES, JSON.stringify(nodes));
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [nodes]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.EDGES, JSON.stringify(edges));
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [edges]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.REGIONS, JSON.stringify(regions));
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [regions]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.OVAS, JSON.stringify(ovas));
      } catch {
        // ignore
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [ovas]);

  const effectiveMode = isInstructorAuth ? workspaceMode : 'public_learner';

  // Scoped Documents for Authenticated User:
  // - `sysadmin` accesses all OVAs, Nodes, Regions, Edges across all instructors.
  // - `instructor` accesses their own OVAs, Nodes, Regions, Edges (`ownerId === currentUser.id`).
  const scopedOvas = useMemo(() => {
    if (!currentUser || currentUser.role === 'sysadmin') return ovas;
    return ovas.filter((o) =>
      canUserAccessDocument(currentUser, o.ownerId || 'usr-inst-1')
    );
  }, [ovas, currentUser]);

  const scopedRegions = useMemo(() => {
    if (!currentUser || currentUser.role === 'sysadmin') return regions;
    return regions.filter((r) =>
      canUserAccessDocument(currentUser, r.ownerId || 'usr-inst-1')
    );
  }, [regions, currentUser]);

  const scopedNodes = useMemo(() => {
    if (!currentUser || currentUser.role === 'sysadmin') return nodes;
    return nodes.filter((n) =>
      canUserAccessDocument(currentUser, n.ownerId || 'usr-inst-1')
    );
  }, [nodes, currentUser]);

  const scopedEdges = useMemo(() => {
    if (!currentUser || currentUser.role === 'sysadmin') return edges;
    const nodeIds = new Set(scopedNodes.map((n) => n.id));
    return edges.filter(
      (e) => nodeIds.has(e.sourceId) && nodeIds.has(e.targetId)
    );
  }, [edges, scopedNodes, currentUser]);

  // Scoped updaters so an instructor modifying their scoped slice merges cleanly into global state
  const handleUpdateScopedOvas: React.Dispatch<React.SetStateAction<OVA[]>> = (
    updater
  ) => {
    setOvas((prevAll) => {
      if (!currentUser || currentUser.role === 'sysadmin') {
        return typeof updater === 'function' ? updater(prevAll) : updater;
      }
      const prevMine = prevAll.filter((o) =>
        canUserAccessDocument(currentUser, o.ownerId || 'usr-inst-1')
      );
      const prevOthers = prevAll.filter(
        (o) => !canUserAccessDocument(currentUser, o.ownerId || 'usr-inst-1')
      );
      const nextMine = (
        typeof updater === 'function' ? updater(prevMine) : updater
      ).map((o) => ({
        ...o,
        ownerId: o.ownerId ?? currentUser.id,
        authorName: o.authorName ?? currentUser.instructorName,
      }));
      return [...nextMine, ...prevOthers];
    });
  };

  const handleUpdateScopedNodes: React.Dispatch<
    React.SetStateAction<GraphNode[]>
  > = (updater) => {
    setNodes((prevAll) => {
      if (!currentUser || currentUser.role === 'sysadmin') {
        return typeof updater === 'function' ? updater(prevAll) : updater;
      }
      const prevMine = prevAll.filter((n) =>
        canUserAccessDocument(currentUser, n.ownerId || 'usr-inst-1')
      );
      const prevOthers = prevAll.filter(
        (n) => !canUserAccessDocument(currentUser, n.ownerId || 'usr-inst-1')
      );
      const nextMine = (
        typeof updater === 'function' ? updater(prevMine) : updater
      ).map((n) => ({
        ...n,
        ownerId: n.ownerId ?? currentUser.id,
      }));
      return [...nextMine, ...prevOthers];
    });
  };

  const handleUpdateScopedRegions: React.Dispatch<
    React.SetStateAction<GraphRegion[]>
  > = (updater) => {
    setRegions((prevAll) => {
      if (!currentUser || currentUser.role === 'sysadmin') {
        return typeof updater === 'function' ? updater(prevAll) : updater;
      }
      const prevMine = prevAll.filter((r) =>
        canUserAccessDocument(currentUser, r.ownerId || 'usr-inst-1')
      );
      const prevOthers = prevAll.filter(
        (r) => !canUserAccessDocument(currentUser, r.ownerId || 'usr-inst-1')
      );
      const nextMine = (
        typeof updater === 'function' ? updater(prevMine) : updater
      ).map((r) => ({
        ...r,
        ownerId: r.ownerId ?? currentUser.id,
      }));
      return [...nextMine, ...prevOthers];
    });
  };

  const handleUpdateScopedEdges: React.Dispatch<
    React.SetStateAction<GraphEdge[]>
  > = (updater) => {
    setEdges((prevAll) => {
      if (!currentUser || currentUser.role === 'sysadmin') {
        return typeof updater === 'function' ? updater(prevAll) : updater;
      }
      const nodeIds = new Set(scopedNodes.map((n) => n.id));
      const prevMine = prevAll.filter(
        (e) => nodeIds.has(e.sourceId) && nodeIds.has(e.targetId)
      );
      const prevOthers = prevAll.filter(
        (e) => !(nodeIds.has(e.sourceId) && nodeIds.has(e.targetId))
      );
      const nextMine = (
        typeof updater === 'function' ? updater(prevMine) : updater
      ).map((e) => ({
        ...e,
        ownerId: e.ownerId ?? currentUser.id,
      }));
      return [...nextMine, ...prevOthers];
    });
  };

  // Handler: Promote or Sync a Node from the Graph Canvas into an OVA Lesson
  const handlePromoteNodeToOva = (
    nodeId: string,
    ovaId: string,
    mode: 'new_lesson' | 'append_first' | 'sync_lesson',
    targetSpecificLessonId?: string
  ) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) return;

    const nodeBlocks = ensureNodeBlocks(node);
    let resolvedLessonId = targetSpecificLessonId || '';

    setOvas((prev) =>
      prev.map((ova) => {
        if (ova.id !== ovaId) return ova;

        if (mode === 'new_lesson' || ova.lessons.length === 0) {
          const newOrder = ova.lessons.length + 1;
          const newLessonId = `les-${Date.now()}`;
          resolvedLessonId = newLessonId;
          const createdLesson: Lesson = {
            id: newLessonId,
            order: newOrder,
            title: node.title,
            durationMinutes: 45,
            summary: `Lección construida desde el Lienzo en Grafo (${node.tags.join(', ')}).`,
            contentMarkdown: blocksToMarkdown(nodeBlocks),
            blocks: nodeBlocks,
            mediaUrl: node.mediaUrl,
            mediaTitle: node.type === 'media' ? node.title : undefined,
            mediaComment: node.mediaComment ?? node.content,
            linkedNodeIds: [node.id],
            quiz: node.quizQuestions ? [...node.quizQuestions] : [],
          };

          return {
            ...ova,
            updatedAt: new Date().toISOString().slice(0, 10),
            lessons: [...ova.lessons, createdLesson],
          };
        }

        const targetLesson =
          ova.lessons.find((l) => l.id === targetSpecificLessonId) ??
          ova.lessons[0];
        resolvedLessonId = targetLesson.id;

        const existingBlocks = ensureLessonBlocks(targetLesson);
        const hasBlocksFromThisNode = existingBlocks.some(
          (b) => b.sourceNodeId === node.id
        );

        let nextBlocks;
        if (mode === 'sync_lesson' && hasBlocksFromThisNode) {
          const firstIdx = existingBlocks.findIndex(
            (b) => b.sourceNodeId === node.id
          );
          const withoutThisNode = existingBlocks.filter(
            (b) => b.sourceNodeId !== node.id
          );
          nextBlocks = [...withoutThisNode];
          nextBlocks.splice(firstIdx, 0, ...nodeBlocks);
        } else if (
          mode === 'sync_lesson' &&
          targetLesson.linkedNodeIds.length === 1 &&
          targetLesson.linkedNodeIds[0] === node.id
        ) {
          nextBlocks = [...nodeBlocks];
        } else {
          const withoutOldFromNode = existingBlocks.filter(
            (b) => b.sourceNodeId !== node.id
          );
          nextBlocks = [
            ...withoutOldFromNode,
            {
              id: `blk-prom-h-${node.id}`,
              type: 'heading' as const,
              title: node.title,
              content: '',
              sourceNodeId: node.id,
            },
            ...nodeBlocks,
          ];
        }

        const updatedLesson: Lesson = {
          ...targetLesson,
          blocks: nextBlocks,
          contentMarkdown: blocksToMarkdown(nextBlocks),
          linkedNodeIds: Array.from(
            new Set([...targetLesson.linkedNodeIds, node.id])
          ),
          quiz: node.quizQuestions
            ? Array.from(
                new Map(
                  [...targetLesson.quiz, ...node.quizQuestions].map((q) => [
                    q.id,
                    q,
                  ])
                ).values()
              )
            : targetLesson.quiz,
        };

        return {
          ...ova,
          updatedAt: new Date().toISOString().slice(0, 10),
          lessons: ova.lessons.map((l) =>
            l.id === targetLesson.id ? updatedLesson : l
          ),
        };
      })
    );

    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              researchStatus: 'in_ova',
              linkedOvaId: ovaId,
              linkedLessonId: resolvedLessonId,
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : n
      )
    );
  };

  const handleResetDemoData = () => {
    setUsers(INITIAL_USERS);
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setRegions(INITIAL_REGIONS);
    setOvas(INITIAL_OVAS);
    resetSeedInMongoAtlas();
  };

  const printableOva =
    ovas.find((o) => o.id === printGuideOvaId) ?? ovas[0];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-slate-50 text-slate-900">
      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header
        className={`no-print items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 py-3.5 bg-white border-b border-slate-200 sticky top-0 z-30 ${
          isMobileAppMode ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setShowLandingPage(true);
          }}
          className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
        >
          NexoOVA Studio
        </a>

        {/* Zone 2: Navigation links */}
        {effectiveMode === 'instructor' && !showLandingPage ? (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#portada"
              onClick={(e) => {
                e.preventDefault();
                setShowLandingPage(true);
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Portada
            </a>
            <a
              href="#lienzo-grafo"
              onClick={(e) => {
                e.preventDefault();
                setShowLandingPage(false);
                setInstructorTab('graph');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                !showLandingPage && instructorTab === 'graph'
                  ? 'text-indigo-600 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Lienzo en Grafo
            </a>
            <a
              href="#gestion-ovas"
              onClick={(e) => {
                e.preventDefault();
                setShowLandingPage(false);
                setInstructorTab('ovas');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                !showLandingPage && instructorTab === 'ovas'
                  ? 'text-indigo-600 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              OVAs y Quices
            </a>
            <a
              href="#brain-karpathy"
              onClick={(e) => {
                e.preventDefault();
                setShowLandingPage(false);
                setInstructorTab('brain');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                !showLandingPage && instructorTab === 'brain'
                  ? 'text-cyan-600 font-bold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Brain Karpathy 3D
            </a>
            <a
              href="#usuarios-nosql"
              onClick={(e) => {
                e.preventDefault();
                setShowLandingPage(false);
                setInstructorTab('users');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                !showLandingPage && instructorTab === 'users'
                  ? 'text-indigo-600 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              {currentUser?.role === 'sysadmin'
                ? 'Usuarios y Base NoSQL'
                : 'Mi Cuenta y NoSQL'}
            </a>
            <a
              href="#version-movil"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileAppMode((v) => !v);
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                isMobileAppMode
                  ? 'text-[#d94e34] font-semibold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Versión Móvil
            </a>
          </nav>
        ) : (
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#portada"
              onClick={(e) => {
                e.preventDefault();
                setShowLandingPage(true);
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                showLandingPage
                  ? 'text-[#d94e34] font-semibold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Portada
            </a>
            <a
              href="#catalogo-ovas"
              onClick={(e) => {
                e.preventDefault();
                setWorkspaceMode('public_learner');
                setShowLandingPage(false);
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                !showLandingPage
                  ? 'text-indigo-600 underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Catálogo de OVAs y Quices
            </a>
            <a
              href="#version-movil"
              onClick={(e) => {
                e.preventDefault();
                setIsMobileAppMode((v) => !v);
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                isMobileAppMode
                  ? 'text-[#d94e34] font-semibold underline underline-offset-8 decoration-2'
                  : ''
              }`}
            >
              Versión Móvil
            </a>
            <a
              href="#guia-pdf"
              onClick={(e) => {
                e.preventDefault();
                setPrintGuideOvaId(ovas[0]?.id ?? null);
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Guía de Estudio PDF
            </a>
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {!isInstructorAuth ? (
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              Acceso Instructor / SysAdmin
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPrintGuideOvaId(ovas[0]?.id ?? null)}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
            >
              Exportar Guía PDF
            </button>
          )}
        </div>
      </header>

      {/* Workspace Mode & SENA Context Bar */}
      <div
        className={`no-print bg-slate-100/80 border-b border-slate-200 px-4 sm:px-6 py-2.5 flex-wrap items-center justify-between gap-4 text-xs ${
          isMobileAppMode ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 text-slate-600">
          <span className="font-semibold text-slate-900">
            Formación Profesional Integral SENA
          </span>
          <span aria-hidden="true">·</span>
          {currentUser ? (
            <span className="inline-flex items-center gap-1.5 font-mono">
              {currentUser.role === 'sysadmin' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-900 text-amber-300 rounded font-bold">
                  <Crown className="w-3 h-3" />
                  SYSADMIN
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded font-bold">
                  <UserCheck className="w-3 h-3" />
                  INSTRUCTOR
                </span>
              )}
              <span>
                {currentUser.instructorName} ({currentUser.username})
              </span>
            </span>
          ) : (
            <span>Catálogo General Abierto (Sin Cuentas de Estudiante)</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isInstructorAuth ? (
            <>
              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
                <button
                  type="button"
                  onClick={() => setShowLandingPage(true)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                    showLandingPage
                      ? 'bg-stone-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Portada Minimalista
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLandingPage(false);
                    setWorkspaceMode('instructor');
                    if (instructorTab === 'brain') {
                      setInstructorTab('ovas');
                    }
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                    !showLandingPage &&
                    workspaceMode === 'instructor' &&
                    instructorTab !== 'brain'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Estudio Docente (Grafo, OVAs y Quices)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLandingPage(false);
                    setWorkspaceMode('instructor');
                    setInstructorTab('brain');
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                    !showLandingPage &&
                    workspaceMode === 'instructor' &&
                    instructorTab === 'brain'
                      ? 'bg-slate-900 text-cyan-300'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Brain Karpathy 2.5D/3D
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLandingPage(false);
                    setWorkspaceMode('public_learner');
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                    !showLandingPage && workspaceMode === 'public_learner'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Vista Pública General
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetDemoData}
                title="Restaurar datos de ejemplo SENA"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar Semilla
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveUserId(null);
                  setWorkspaceMode('public_learner');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 bg-white border border-slate-200 rounded-lg whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cerrar Sesión
              </button>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-slate-500">
                Modo actual: <strong>Vista Pública General</strong> (Acceso
                abierto sin cuenta)
              </span>
              <button
                type="button"
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1 text-indigo-700 font-semibold hover:underline"
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>¿Eres Instructor o SysAdmin? Inicia sesión aquí</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Secondary Mobile Navigation Bar */}
      {!isMobileAppMode && (
        <div className="no-print md:hidden bg-white border-b border-slate-200 px-4 py-2 flex flex-wrap items-center gap-1.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setShowLandingPage(true)}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
              showLandingPage
                ? 'bg-stone-900 text-white'
                : 'text-slate-600 bg-slate-100'
            }`}
          >
            Portada
          </button>
          {effectiveMode === 'instructor' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setShowLandingPage(false);
                  setInstructorTab('graph');
                }}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
                  !showLandingPage && instructorTab === 'graph'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 bg-slate-100'
                }`}
              >
                Lienzo en Grafo
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLandingPage(false);
                  setInstructorTab('ovas');
                }}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
                  !showLandingPage && instructorTab === 'ovas'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 bg-slate-100'
                }`}
              >
                OVAs y Quices
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLandingPage(false);
                  setInstructorTab('brain');
                }}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
                  !showLandingPage && instructorTab === 'brain'
                    ? 'bg-slate-900 text-cyan-300'
                    : 'text-slate-600 bg-slate-100'
                }`}
              >
                Brain Karpathy 3D
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLandingPage(false);
                  setInstructorTab('users');
                }}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
                  !showLandingPage && instructorTab === 'users'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 bg-slate-100'
                }`}
              >
                Usuarios / NoSQL
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowLandingPage(false);
              }}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap ${
                !showLandingPage
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 bg-slate-100'
              }`}
            >
              Catálogo de OVAs y Quices
            </button>
          )}
        </div>
      )}

      {/* Main Workspace Viewport */}
      <main
        className={`no-print flex-1 w-full max-w-full overflow-x-hidden mx-auto ${
          isMobileAppMode
            ? 'p-0 md:max-w-[1440px] md:px-6 md:py-6'
            : 'max-w-[1440px] px-4 sm:px-6 py-6'
        }`}
      >
        <Suspense
          fallback={
            <div className="w-full py-16 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs font-mono">
              <div className="w-6 h-6 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
              <span>Cargando módulo interactivo NexoOVA...</span>
            </div>
          }
        >
          {isMobileAppMode ? (
            <MobileAppShell
              ovas={effectiveMode === 'instructor' ? scopedOvas : ovas}
              currentUser={currentUser}
              isInstructorAuth={isInstructorAuth}
              onUpdateOvas={handleUpdateScopedOvas}
              onRequestInstructorLogin={() => setShowLoginModal(true)}
              onExitMobilePreview={() => setIsMobileAppMode(false)}
            />
          ) : showLandingPage ? (
            <MinimalLandingPage
              ovas={ovas}
              nodes={nodes}
              isInstructorAuth={isInstructorAuth}
              onEnterOvaLesson={(ovaId, lessonId) => {
                setDeepLinkOvaId(ovaId);
                setDeepLinkLessonId(lessonId ?? null);
                setWorkspaceMode('public_learner');
                setShowLandingPage(false);
              }}
              onEnterInstructorStudio={() => {
                if (isInstructorAuth) {
                  setWorkspaceMode('instructor');
                  setShowLandingPage(false);
                } else {
                  setShowLoginModal(true);
                }
              }}
              onOpenPrintGuide={(id) => setPrintGuideOvaId(id)}
            />
          ) : effectiveMode === 'instructor' && currentUser ? (
            <>
              {instructorTab === 'graph' && (
                <KnowledgeGraphCanvas
                  nodes={scopedNodes}
                  edges={scopedEdges}
                  regions={scopedRegions}
                  ovas={scopedOvas}
                  currentUser={currentUser}
                  onUpdateNodes={handleUpdateScopedNodes}
                  onUpdateEdges={handleUpdateScopedEdges}
                  onUpdateRegions={handleUpdateScopedRegions}
                  onUpdateOvas={handleUpdateScopedOvas}
                  onPromoteNodeToOva={handlePromoteNodeToOva}
                  onNavigateToOva={() => setInstructorTab('ovas')}
                />
              )}

              {instructorTab === 'ovas' && (
                <OvaBuilderView
                  ovas={scopedOvas}
                  nodes={scopedNodes}
                  currentUser={currentUser}
                  onUpdateOvas={handleUpdateScopedOvas}
                  onUpdateNodes={handleUpdateScopedNodes}
                  onOpenPrintGuide={(id) => setPrintGuideOvaId(id)}
                  onNavigateToGraph={() => setInstructorTab('graph')}
                  onNavigateToBrain={() => setInstructorTab('brain')}
                />
              )}

              {instructorTab === 'brain' && (
                <KarpathyBrainStudio
                  ovas={scopedOvas}
                  currentUser={currentUser}
                  onUpdateOvas={handleUpdateScopedOvas}
                />
              )}

              {instructorTab === 'users' && (
                <UserManagementView
                  currentUser={currentUser}
                  users={users}
                  ovas={ovas}
                  regions={regions}
                  nodes={nodes}
                  edges={edges}
                  mongoStatus={mongoStatus}
                  onForceMongoSync={handleForceMongoSync}
                  onUpdateUsers={setUsers}
                  onSwitchActiveUser={(user) => {
                    setActiveUserId(user.id);
                    setWorkspaceMode('instructor');
                  }}
                />
              )}
            </>
          ) : (
            <PublicLearnerPortal
              ovas={ovas}
              onOpenPrintGuide={(id) => setPrintGuideOvaId(id)}
              initialOvaId={deepLinkOvaId}
              initialLessonId={deepLinkLessonId}
            />
          )}
        </Suspense>
      </main>

      {/* Quiet Footer */}
      <footer
        className={`no-print border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500 flex-wrap items-center justify-between gap-4 ${
          isMobileAppMode ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div>
          NexoOVA Studio · Plataforma NoSQL Multi-Instructor de Autoría de OVAs,
          Quices y Cerebros Karpathy
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setPrintGuideOvaId(ovas[0]?.id ?? null)}
            className="hover:text-slate-900 transition-colors"
          >
            Exportar Guía de Estudio PDF
          </button>
          <span aria-hidden="true">·</span>
          {!isInstructorAuth ? (
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Acceso Instructor / SysAdmin
            </button>
          ) : (
            <span className="inline-flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-indigo-600" />
              Sesión: {currentUser?.instructorName} ({currentUser?.role})
            </span>
          )}
        </div>
      </footer>

      {/* Multi-User Login & Instructor Registration Modal */}
      {showLoginModal && (
        <InstructorLoginModal
          users={users}
          onSuccessLogin={(user) => {
            setActiveUserId(user.id);
            setWorkspaceMode('instructor');
            setShowLandingPage(false);
            setShowLoginModal(false);
          }}
          onRegisterInstructor={(newUser) => {
            setUsers((prev) => [...prev, newUser]);
          }}
          onClose={() => setShowLoginModal(false)}
        />
      )}

      {/* Printable Study Guide & PDF Export Modal */}
      {printGuideOvaId && printableOva && (
        <Suspense fallback={null}>
          <PrintableStudyGuideModal
            ova={printableOva}
            ovas={ovas}
            nodes={nodes}
            edges={edges}
            instructor={currentUser ?? DEFAULT_INSTRUCTOR}
            isInstructorSession={isInstructorAuth}
            onSelectOva={(id) => setPrintGuideOvaId(id)}
            onClose={() => setPrintGuideOvaId(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
