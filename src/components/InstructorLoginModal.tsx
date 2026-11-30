import React, { useState } from 'react';
import {
  Crown,
  LogIn,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { UserDocument } from '../types/ova';

interface InstructorLoginModalProps {
  users: UserDocument[];
  onSuccessLogin: (user: UserDocument) => void;
  onRegisterInstructor?: (newUser: UserDocument) => void;
  onClose: () => void;
}

export const InstructorLoginModal: React.FC<InstructorLoginModalProps> = ({
  users,
  onSuccessLogin,
  onRegisterInstructor,
  onClose,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  // Registration state for new instructors
  const [regName, setRegName] = useState<string>('');
  const [regUsername, setRegUsername] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');
  const [regCenter, setRegCenter] = useState<string>(
    'Centro de Formación Profesional Integral — SENA'
  );
  const [regSpecialty, setRegSpecialty] = useState<string>(
    'Desarrollo de Software y OVAs Interactivas'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase();
    const matched = users.find(
      (u) =>
        (u.username.toLowerCase() === cleanUser ||
          u.email.toLowerCase() === cleanUser) &&
        u.password === password
    );

    if (!matched) {
      setError(
        'Credenciales inválidas. Verifica tu usuario/contraseña o usa los botones de acceso rápido.'
      );
      return;
    }

    if (!matched.isActive) {
      setError(
        'Esta cuenta de usuario se encuentra desactivada por el SysAdmin.'
      );
      return;
    }

    setError(null);
    onSuccessLogin(matched);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = regUsername.trim().toLowerCase();
    if (!cleanUsername || !regName.trim() || !regPassword.trim()) {
      setError('Por favor completa nombre, usuario y contraseña.');
      return;
    }

    const exists = users.some(
      (u) =>
        u.username.toLowerCase() === cleanUsername ||
        (regEmail.trim() &&
          u.email.toLowerCase() === regEmail.trim().toLowerCase())
    );
    if (exists) {
      setError('Ya existe un usuario registrado con ese nombre de usuario o correo.');
      return;
    }

    const newInstructor: UserDocument = {
      id: `usr-inst-${Date.now()}`,
      username: cleanUsername,
      password: regPassword,
      role: 'instructor',
      isActive: true,
      instructorName: regName.trim(),
      email: regEmail.trim() || `${cleanUsername}@sena.edu.co`,
      centerName: regCenter.trim() || 'Centro de Formación SENA',
      regionalName: 'Regional SENA',
      specialty: regSpecialty.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    if (onRegisterInstructor) {
      onRegisterInstructor(newInstructor);
    }
    setError(null);
    onSuccessLogin(newInstructor);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-indigo-600 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Autenticación Multi-Usuario (SysAdmin e Instructores)</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {mode === 'login'
                ? 'Iniciar Sesión en NexoOVA Studio'
                : 'Registrar Nueva Cuenta de Instructor'}
            </h3>
            <p className="text-xs text-slate-500">
              Los estudiantes acceden libremente sin cuenta a todos los contenidos y quices.
              Inicia sesión como <strong>SysAdmin</strong> (acceso global) o como{' '}
              <strong>Instructor</strong> (tus propias OVAs, Quices y Brain privado).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Iniciar Sesión</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Nuevo Instructor</span>
          </button>
        </div>

        {mode === 'login' ? (
          <>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Usuario o Correo Electrónico
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="sysadmin o instructor.sena"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Ingresar al Estudio
              </button>
            </form>

            {/* Quick 1-Click Login Profiles from NoSQL `users` Collection */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs">
              <div className="font-semibold text-slate-800">
                Acceso Rápido en 1 Clic (Colección NoSQL <code className="font-mono text-indigo-700">users</code>):
              </div>
              <div className="space-y-1.5">
                {users
                  .filter((u) => u.isActive)
                  .map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setError(null);
                        onSuccessLogin(u);
                      }}
                      className={`w-full py-2 px-3 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors ${
                        u.role === 'sysadmin'
                          ? 'bg-slate-900 hover:bg-slate-800 text-white border-slate-900'
                          : 'bg-white hover:bg-indigo-50 text-slate-800 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {u.role === 'sysadmin' ? (
                          <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                        )}
                        <div className="truncate">
                          <div className="font-bold truncate">
                            {u.instructorName}
                          </div>
                          <div
                            className={`text-[10px] font-mono ${
                              u.role === 'sysadmin'
                                ? 'text-slate-300'
                                : 'text-slate-500'
                            }`}
                          >
                            {u.username} / {u.password}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono uppercase rounded font-bold shrink-0 ${
                          u.role === 'sysadmin'
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                      >
                        {u.role === 'sysadmin' ? 'SYSADMIN' : 'INSTRUCTOR'}
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nombre Completo del Instructor
              </label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Ej. Ing. Camilo Vargas"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Usuario de Acceso
                </label>
                <input
                  type="text"
                  required
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="camilo.vargas"
                  className="w-full px-3 py-2 font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Correo Institucional
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="cvargas@sena.edu.co"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Especialidad / Área
                </label>
                <input
                  type="text"
                  value={regSpecialty}
                  onChange={(e) => setRegSpecialty(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Centro de Formación / Institución
              </label>
              <input
                type="text"
                value={regCenter}
                onChange={(e) => setRegCenter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Crear Cuenta de Instructor y Entrar a Mi Estudio
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
