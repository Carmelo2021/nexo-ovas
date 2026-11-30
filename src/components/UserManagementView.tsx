import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Database,
  Download,
  FileJson,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  GraphEdge,
  GraphNode,
  GraphRegion,
  OVA,
  UserDocument,
  UserRole,
} from '../types/ova';
import {
  buildNoSqlDatabaseSnapshot,
  MongoAtlasConnectionStatus,
} from '../utils/noSqlDocumentStore';

interface UserManagementViewProps {
  currentUser: UserDocument;
  users: UserDocument[];
  ovas: OVA[];
  regions: GraphRegion[];
  nodes: GraphNode[];
  edges: GraphEdge[];
  mongoStatus?: MongoAtlasConnectionStatus;
  onForceMongoSync?: () => void;
  onUpdateUsers: React.Dispatch<React.SetStateAction<UserDocument[]>>;
  onSwitchActiveUser: (user: UserDocument) => void;
}

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  currentUser,
  users,
  ovas,
  regions,
  nodes,
  edges,
  mongoStatus,
  onForceMongoSync,
  onUpdateUsers,
  onSwitchActiveUser,
}) => {
  const isSysAdmin = currentUser.role === 'sysadmin';

  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [newUsername, setNewUsername] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('sena2026');
  const [newRole, setNewRole] = useState<UserRole>('instructor');
  const [newName, setNewName] = useState<string>('');
  const [newEmail, setNewEmail] = useState<string>('');
  const [newCenter, setNewCenter] = useState<string>(
    'Centro de Electricidad, Electrónica y Telecomunicaciones (CEET)'
  );
  const [newRegional, setNewRegional] = useState<string>(
    'Regional Distrito Capital — SENA'
  );
  const [newSpecialty, setNewSpecialty] = useState<string>(
    'Autoría de OVAs, Quices y Brain Karpathy'
  );
  const [selectedCollectionPreview, setSelectedCollectionPreview] = useState<
    'users' | 'ovas' | 'knowledge_graphs' | 'karpathy_brains'
  >('users');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const noSqlSnapshot = useMemo(
    () =>
      buildNoSqlDatabaseSnapshot({
        users,
        ovas,
        regions,
        nodes,
        edges,
      }),
    [users, ovas, regions, nodes, edges]
  );

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSysAdmin) return;
    const cleanUsername = newUsername.trim().toLowerCase();
    if (!cleanUsername || !newName.trim() || !newPassword.trim()) return;

    if (users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      setFeedbackMsg('Ya existe un usuario con ese username en la colección users.');
      return;
    }

    const created: UserDocument = {
      id: `usr-${newRole}-${Date.now()}`,
      username: cleanUsername,
      password: newPassword.trim(),
      role: newRole,
      isActive: true,
      instructorName: newName.trim(),
      email: newEmail.trim() || `${cleanUsername}@sena.edu.co`,
      centerName: newCenter.trim(),
      regionalName: newRegional.trim(),
      specialty: newSpecialty.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    onUpdateUsers((prev) => [...prev, created]);
    setNewUsername('');
    setNewName('');
    setNewEmail('');
    setShowCreateForm(false);
    setFeedbackMsg(
      `Documento de usuario "${created.instructorName}" (${created.role}) insertado en la colección NoSQL users.`
    );
    window.setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleToggleUserActive = (targetId: string) => {
    if (!isSysAdmin || targetId === currentUser.id) return;
    onUpdateUsers((prev) =>
      prev.map((u) =>
        u.id === targetId ? { ...u, isActive: !u.isActive } : u
      )
    );
  };

  const handleChangeUserRole = (targetId: string, role: UserRole) => {
    if (!isSysAdmin || targetId === currentUser.id) return;
    onUpdateUsers((prev) =>
      prev.map((u) => (u.id === targetId ? { ...u, role } : u))
    );
  };

  const handleDeleteUser = (targetId: string) => {
    if (!isSysAdmin || targetId === currentUser.id) return;
    onUpdateUsers((prev) => prev.filter((u) => u.id !== targetId));
  };

  const handleDownloadNoSqlJson = () => {
    const jsonString = JSON.stringify(noSqlSnapshot, null, 2);
    const blob = new Blob([jsonString], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexoova_nosql_collections_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedbackMsg(
      'Snapshot documental NoSQL (4 colecciones: users, ovas, knowledge_graphs, karpathy_brains) exportado.'
    );
    window.setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const totalQuizQuestions = useMemo(
    () =>
      ovas.reduce(
        (acc, ova) =>
          acc + ova.lessons.reduce((lAcc, l) => lAcc + l.quiz.length, 0),
        0
      ),
    [ovas]
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600">
            <Database className="w-4 h-4" />
            <span>
              Arquitectura Documental No Relacional (MongoDB Atlas · 4 Colecciones)
            </span>
            {mongoStatus && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono ${
                  mongoStatus.connected
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    mongoStatus.connected
                      ? 'bg-emerald-500 animate-pulse'
                      : 'bg-amber-500'
                  }`}
                />
                {mongoStatus.connected
                  ? `MongoDB Atlas Conectado (${mongoStatus.maskedCluster} · DB: ${mongoStatus.database})`
                  : `Caché Offline Activo (${mongoStatus.error || 'Local-First'})`}
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {isSysAdmin
              ? 'Gestión Global de Usuarios (SysAdmin + Instructores) y Colecciones MongoDB Atlas'
              : `Perfil de Instructor y Mis Documentos NoSQL — ${currentUser.instructorName}`}
          </h2>
          <p className="text-xs text-slate-500">
            La URI de conexión se lee exclusivamente en el servidor desde{' '}
            <code className="font-mono text-slate-700">.env</code> (protegido en{' '}
            <code className="font-mono text-slate-700">.gitignore</code> y nunca
            expuesto al navegador).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onForceMongoSync && (
            <button
              type="button"
              onClick={onForceMongoSync}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
            >
              <Database className="w-4 h-4 text-emerald-600" />
              <span>
                {mongoStatus?.syncing
                  ? 'Sincronizando Atlas...'
                  : 'Sincronizar con MongoDB Atlas'}
              </span>
            </button>
          )}
          {isSysAdmin && (
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>{showCreateForm ? 'Cancelar' : '+ Nuevo Usuario / Instructor'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadNoSqlJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Base NoSQL (.json)</span>
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-medium text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Summary KPI Cards of the 4 NoSQL Collections */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-500">
            1. Colección: <strong className="text-indigo-700">users</strong>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {users.length}
            </span>
            <span className="text-xs text-slate-600">
              {users.filter((u) => u.role === 'sysadmin').length} SysAdmin ·{' '}
              {users.filter((u) => u.role === 'instructor').length} Instructores
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-500">
            2. Colección: <strong className="text-emerald-700">ovas</strong>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {ovas.length}
            </span>
            <span className="text-xs text-emerald-700 font-medium">
              {totalQuizQuestions} preguntas de quiz con respuesta
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-500">
            3. Colección:{' '}
            <strong className="text-cyan-700">karpathy_brains</strong>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {noSqlSnapshot.collections.karpathy_brains.length}
            </span>
            <span className="text-xs text-cyan-700 font-medium">
              Brains privados 2.5D/3D por OVA
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-mono text-slate-500">
            4. Colección:{' '}
            <strong className="text-amber-700">knowledge_graphs</strong>
          </div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-slate-900">
              {noSqlSnapshot.collections.knowledge_graphs.length}
            </span>
            <span className="text-xs text-amber-700 font-medium">
              {nodes.length} nodos · {edges.length} aristas
            </span>
          </div>
        </div>
      </div>

      {/* SysAdmin Create New User Form */}
      {isSysAdmin && showCreateForm && (
        <form
          onSubmit={handleCreateUser}
          className="bg-white border border-indigo-200 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-indigo-600" />
              <span>
                Insertar Nuevo Documento en la Colección <code className="font-mono">users</code>
              </span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="md:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Nombre Completo
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. Ing. Laura Gómez"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Rol en el Sistema
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-semibold"
              >
                <option value="instructor">
                  instructor (Crea sus OVAs, Quices y Brain)
                </option>
                <option value="sysadmin">
                  sysadmin (Acceso total al sistema)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Usuario (username)
              </label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="laura.gomez"
                className="w-full px-3 py-2 font-mono bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Contraseña
              </label>
              <input
                type="text"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 font-mono bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="lgomez@sena.edu.co"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Centro de Formación
              </label>
              <input
                type="text"
                value={newCenter}
                onChange={(e) => setNewCenter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Especialidad
              </label>
              <input
                type="text"
                value={newSpecialty}
                onChange={(e) => setNewSpecialty(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
            >
              Guardar Documento de Usuario
            </button>
          </div>
        </form>
      )}

      {/* Users Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Usuarios Registrados en la Colección <code className="font-mono text-indigo-700">users</code>
            </h3>
            <p className="text-xs text-slate-500">
              {isSysAdmin
                ? 'Como SysAdmin puedes cambiar de cuenta activa en 1 clic, asignar roles o activar/desactivar instructores.'
                : 'Vista de tu cuenta de Instructor y autores registrados.'}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-600">
                <th className="py-3 px-4">Usuario / Nombre</th>
                <th className="py-3 px-4">Rol y Permisos</th>
                <th className="py-3 px-4">Centro / Especialidad</th>
                <th className="py-3 px-4 text-center">OVAs Propias</th>
                <th className="py-3 px-4 text-center">Quices Creados</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {users.map((u) => {
                const isCurrent = u.id === currentUser.id;
                const userOvas = ovas.filter(
                  (o) => (o.ownerId || 'usr-inst-1') === u.id
                );
                const userQuizzes = userOvas.reduce(
                  (acc, o) =>
                    acc + o.lessons.reduce((lAcc, l) => lAcc + l.quiz.length, 0),
                  0
                );

                return (
                  <tr
                    key={u.id}
                    className={`${
                      isCurrent ? 'bg-indigo-50/40' : 'hover:bg-slate-50/80'
                    } transition-colors`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">
                          {u.instructorName}
                        </span>
                        {isCurrent && (
                          <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 rounded">
                            Sesión Activa
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        ID: {u.id} · user: {u.username} · {u.email}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      {isSysAdmin && !isCurrent ? (
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleChangeUserRole(
                              u.id,
                              e.target.value as UserRole
                            )
                          }
                          className="px-2.5 py-1 text-xs font-mono font-semibold bg-white border border-slate-200 rounded-lg"
                        >
                          <option value="instructor">instructor</option>
                          <option value="sysadmin">sysadmin</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold ${
                            u.role === 'sysadmin'
                              ? 'bg-slate-900 text-amber-300'
                              : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                          }`}
                        >
                          {u.role === 'sysadmin' ? (
                            <Crown className="w-3 h-3" />
                          ) : (
                            <UserCheck className="w-3 h-3" />
                          )}
                          {u.role === 'sysadmin'
                            ? 'SYSADMIN (Acceso Total)'
                            : 'INSTRUCTOR (Autor)'}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="text-slate-800 font-medium">
                        {u.centerName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {u.specialty || u.regionalName}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900">
                      {u.role === 'sysadmin'
                        ? `${ovas.length} (Todas)`
                        : userOvas.length}
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono font-bold text-indigo-700">
                      {u.role === 'sysadmin'
                        ? `${totalQuizQuestions} (Todos)`
                        : userQuizzes}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => onSwitchActiveUser(u)}
                            className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg"
                          >
                            Cambiar a esta cuenta
                          </button>
                        )}
                        {isSysAdmin && !isCurrent && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleUserActive(u.id)}
                              className={`px-2.5 py-1 text-xs font-semibold rounded-lg ${
                                u.isActive
                                  ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                              }`}
                            >
                              {u.isActive ? 'Desactivar' : 'Activar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                              title="Eliminar usuario"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live NoSQL Document Collections Inspector */}
      <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileJson className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold">
              Inspector en Vivo de Colecciones Documentales NoSQL (JSON)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'users', label: `users (${noSqlSnapshot.collections.users.length})` },
                { id: 'ovas', label: `ovas (${noSqlSnapshot.collections.ovas.length})` },
                {
                  id: 'karpathy_brains',
                  label: `karpathy_brains (${noSqlSnapshot.collections.karpathy_brains.length})`,
                },
                {
                  id: 'knowledge_graphs',
                  label: `knowledge_graphs (${noSqlSnapshot.collections.knowledge_graphs.length})`,
                },
              ] as const
            ).map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedCollectionPreview(col.id)}
                className={`px-3 py-1 text-xs font-mono rounded-lg transition-colors ${
                  selectedCollectionPreview === col.id
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {col.label}
              </button>
            ))}
          </div>
        </div>

        <pre className="p-4 text-[11px] font-mono text-cyan-100/90 overflow-x-auto max-h-96 leading-relaxed">
          {JSON.stringify(
            noSqlSnapshot.collections[selectedCollectionPreview],
            null,
            2
          )}
        </pre>
      </div>
    </div>
  );
};
