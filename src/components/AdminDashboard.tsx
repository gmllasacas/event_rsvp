import React, { useState, useEffect, useCallback } from 'react';
import { 
  Shield, 
  Users, 
  Music, 
  Download, 
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  LogOut, 
  ArrowLeft, 
  RefreshCw, 
  Copy, 
  Check, 
  KeyRound, 
  Loader2, 
  Eye,
  X
} from 'lucide-react';
import { 
  adminLogin, 
  fetchAdminStats, 
  fetchAdminGuests, 
  saveGuest, 
  deleteGuest, 
  fetchAdminSongs, 
  getCsvExportUrl, 
  AdminGuest, 
  AdminStats, 
  SongEntry 
} from '../services/adminApi';
import logoBrand from '../assets/logo-trimmed.png';
import fallbackLogo from '../assets/logo.png';
import { bellsImg, wreathImg } from './ChristmasDecorations';
import { useLanguage } from '../locales/LanguageContext';

interface AdminDashboardProps {
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const { t } = useLanguage();
  // Authentication State
  const [token, setToken] = useState<string>(() => sessionStorage.getItem('admin_token') || '');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard Data State
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [guests, setGuests] = useState<AdminGuest[]>([]);
  const [songs, setSongs] = useState<SongEntry[]>([]);

  // Filter & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'pending' | 'declined'>('all');

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Partial<AdminGuest> | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Guest Details Modal State (shows guest details + music)
  const [selectedGuestForDetails, setSelectedGuestForDetails] = useState<AdminGuest | null>(null);

  // Global Playlist Modal State (shows aggregated DJ suggestions)
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);

  // Copy Feedback
  const [copiedSongs, setCopiedSongs] = useState(false);

  // Load all dashboard data
  const loadDashboardData = useCallback(async (authToken: string) => {
    setLoading(true);
    try {
      const [statsRes, guestsRes, songsRes] = await Promise.all([
        fetchAdminStats(authToken),
        fetchAdminGuests(authToken, searchTerm, statusFilter),
        fetchAdminSongs(authToken),
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (guestsRes.success) setGuests(guestsRes.guests);
      if (songsRes.success) setSongs(songsRes.songs);
    } catch {
      // Graceful error handle
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    if (token) {
      loadDashboardData(token);
    }
  }, [token, loadDashboardData]);

  // Handle Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setLoginError('Por favor ingrese la clave de administrador.');
      return;
    }

    setLoginLoading(true);
    setLoginError(null);

    const res = await adminLogin(password.trim());
    setLoginLoading(false);

    if (res.success && res.token) {
      setToken(res.token);
      sessionStorage.setItem('admin_token', res.token);
    } else {
      setLoginError(res.message || 'Contraseña incorrecta.');
    }
  };

  const handleLogout = () => {
    setToken('');
    sessionStorage.removeItem('admin_token');
  };

  // Delete Guest with confirmation
  const handleDeleteGuest = async (guest: AdminGuest) => {
    if (window.confirm(`¿Está seguro de eliminar al invitado "${guest.name}" (DNI: ${guest.dni})?`)) {
      const res = await deleteGuest(token, guest.id);
      if (res.success) {
        if (selectedGuestForDetails?.id === guest.id) {
          setSelectedGuestForDetails(null);
        }
        loadDashboardData(token);
      }
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (guest: AdminGuest) => {
    setEditingGuest({ ...guest });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingGuest({
      dni: '',
      name: '',
      passes: 0,
      rsvpStatus: 'pending',
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Save Modal Form
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuest) return;

    let cleanDni = editingGuest.dni?.trim() || '';
    if (cleanDni.length === 7 && /^\d{7}$/.test(cleanDni)) {
      cleanDni = '0' + cleanDni;
    }

    if (!cleanDni || !/^\d{8,9}$/.test(cleanDni)) {
      setModalError('El DNI debe contener 8 dígitos numéricos.');
      return;
    }

    if (!editingGuest.name?.trim()) {
      setModalError('El nombre completo es obligatorio.');
      return;
    }

    if (editingGuest.passes === undefined || editingGuest.passes === null || editingGuest.passes < 1) {
      setModalError('El número de invitados debe ser como mínimo 1.');
      return;
    }

    setModalLoading(true);
    setModalError(null);

    const res = await saveGuest(token, { ...editingGuest, dni: cleanDni });
    setModalLoading(false);

    if (res.success) {
      setIsModalOpen(false);
      setEditingGuest(null);
      loadDashboardData(token);
    } else {
      setModalError(res.message || 'Error al guardar invitado.');
    }
  };

  // Copy all songs for the DJ
  const handleCopyAllSongs = () => {
    if (songs.length === 0) return;
    const text = songs
      .map((s, idx) => `[${idx + 1}] ${s.guestName}:\n${s.requests}`)
      .join('\n\n---\n\n');

    navigator.clipboard.writeText(text).then(() => {
      setCopiedSongs(true);
      setTimeout(() => setCopiedSongs(false), 2500);
    });
  };

  // ---------------------------------------------------------------------------
  // SCREEN 1: LOGIN GATE (If not authenticated)
  // ---------------------------------------------------------------------------
  if (!token) {
    return (
      <div className="fixed inset-0 overflow-y-auto bg-[#FEF8ED] flex items-center justify-center p-4 select-none z-50">
        <div className="relative w-full max-w-md bg-white border-2 border-[#AE3738]/30 rounded-3xl p-6 sm:p-8 shadow-xl text-[#18181B] my-auto">
          {/* Brand Accents */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#AE3738] rounded-tl-sm pointer-events-none" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#AE3738] rounded-tr-sm pointer-events-none" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#AE3738] rounded-bl-sm pointer-events-none" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#AE3738] rounded-br-sm pointer-events-none" />

          {/* Header with Holiday Decor */}
          <div className="relative z-10 flex flex-col items-center text-center mb-6">
            <div className="relative mb-2 flex items-center justify-center gap-2.5">
              <div className="w-8 h-8 shrink-0 -rotate-12 filter drop-shadow-sm">
                <img src={bellsImg} alt="" className="w-full h-full object-contain" />
              </div>
              <img 
                src={logoBrand} 
                alt={t.common.brandName} 
                onError={(e) => { e.currentTarget.src = fallbackLogo; }}
                className="h-10 w-auto object-contain"
              />
              <div className="w-8 h-8 shrink-0 rotate-12 filter drop-shadow-sm">
                <img src={wreathImg} alt="" className="w-full h-full object-contain" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#AE3738]/10 text-[#AE3738] text-[10px] font-black uppercase tracking-widest mb-1">
              <Shield className="w-3 h-3" />
              <span>Acceso Administrativo</span>
            </div>
            <h2 className="text-xl font-black text-[#18181B] tracking-tight">
              PANEL DE CONTROL - COMPARTIR NAVIDEÑO
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              Ingrese la clave maestra de organizador para gestionar los invitados.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Clave Maestra de Administrador
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#AE3738]">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese clave..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border-2 border-[#AE3738]/30 focus:border-[#AE3738] text-sm font-bold text-[#18181B] focus:outline-none transition-all shadow-inner"
                />
              </div>
            </div>

            {loginError && (
              <div className="p-2.5 rounded-xl bg-red-100 border border-red-300 text-[#AE3738] text-xs font-bold text-center">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] font-black text-xs uppercase tracking-wider shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando clave...</span>
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span>Ingresar al Panel</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Back Button */}
          <div className="mt-5 pt-4 border-t border-[#AE3738]/15 flex items-center justify-between text-xs">
            <span className="text-[10px] text-zinc-400">Acceso exclusivo de organización</span>
            <button
              type="button"
              onClick={onClose}
              className="font-bold text-[#AE3738] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver a la Invitación</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // SCREEN 2: AUTHENTICATED ADMIN DASHBOARD
  // ---------------------------------------------------------------------------
  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#FEF8ED] text-[#18181B] select-none flex flex-col font-sans z-50">
      
      {/* Top Navbar */}
      <header className="bg-white/95 border-b-2 border-[#AE3738]/20 sticky top-0 z-20 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <img 
            src={logoBrand} 
            alt={t.common.brandName} 
            onError={(e) => { e.currentTarget.src = fallbackLogo; }}
            className="h-6 sm:h-8 w-auto object-contain"
          />
          <div className="hidden sm:block w-px h-6 bg-zinc-300" />
          <div className="flex flex-col">
            <span className="text-[9px] font-black uppercase tracking-widest text-[#AE3738]">
              ADMINISTRACIÓN CENTRAL
            </span>
            <h1 className="text-sm sm:text-base font-black text-[#18181B] tracking-tight">
              {t.common.holidayGathering} • {t.common.brandShort.toUpperCase()}
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => loadDashboardData(token)}
            disabled={loading}
            className="p-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors cursor-pointer"
            title="Actualizar datos"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#AE3738]' : ''}`} />
          </button>

          {/* Export CSV */}
          <a
            href={getCsvExportUrl(token)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl bg-white border border-[#AE3738]/30 hover:bg-[#FEF8ED] text-[#AE3738] font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </a>

          {/* Return to 3D View */}
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ver Invitación 3D</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-[#AE3738] transition-colors cursor-pointer"
            title="Cerrar sesión de administrador"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 pb-16 flex flex-col gap-6">

        {/* 
          KPI SUMMARY CARDS
        */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {/* Total Invited */}
            <div className="p-4 rounded-2xl bg-white border border-[#AE3738]/20 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Invitados</span>
                <Users className="w-4 h-4 text-zinc-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#18181B]">{stats.totalGuests}</div>
              <span className="text-[11px] text-zinc-500 mt-1 font-medium">{stats.totalPasses} pases totales</span>
            </div>

            {/* Confirmed */}
            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-300 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Confirmados</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-900">{stats.confirmedGuests}</div>
              <div className="mt-1">
                <div className="w-full bg-emerald-200 h-1.5 rounded-full overflow-hidden mb-1">
                  <div 
                    className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${stats.confirmationRate}%` }}
                  />
                </div>
                <span className="text-[10px] text-emerald-700 font-bold">{stats.confirmationRate}% ({stats.confirmedPasses} pases)</span>
              </div>
            </div>

            {/* Pending */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-300 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Pendientes</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-amber-900">{stats.pendingGuests}</div>
              <span className="text-[11px] text-amber-700 mt-1 font-medium">Por confirmar</span>
            </div>

            {/* Declined */}
            <div className="p-4 rounded-2xl bg-zinc-100 border border-zinc-300 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600">No Asistirán</span>
                <XCircle className="w-4 h-4 text-zinc-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-zinc-800">{stats.declinedGuests}</div>
              <span className="text-[11px] text-zinc-500 mt-1 font-medium">Declinaron pase</span>
            </div>

            {/* DJ Songs Count: Clickable to view playlist modal */}
            <div 
              onClick={() => setIsPlaylistModalOpen(true)}
              className="p-4 rounded-2xl bg-[#AE3738]/10 hover:bg-[#AE3738]/15 border border-[#AE3738]/30 shadow-xs flex flex-col justify-between col-span-2 sm:col-span-1 cursor-pointer transition-all hover:scale-[1.02]"
              title="Click para ver la lista completa de canciones"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#AE3738]">Playlist DJ</span>
                <Music className="w-4 h-4 text-[#AE3738]" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-[#AE3738]">{stats.songsCount}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[11px] text-[#AE3738]/80 font-bold">Listas enviadas</span>
                <span className="text-[10px] font-bold text-[#AE3738] underline">Ver canciones →</span>
              </div>
            </div>
          </div>
        )}

        {/* 
          MANAGEMENT TOOLBAR
        */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-[#AE3738]/15 shadow-xs">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre o DNI..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#FEF8ED]/50 border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#AE3738] transition-all"
            />
          </div>

          {/* Status Pill Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-zinc-800 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              Todos ({stats?.totalGuests || guests.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('confirmed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                statusFilter === 'confirmed'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              Confirmados
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                statusFilter === 'pending'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              Pendientes
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('declined')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                statusFilter === 'declined'
                  ? 'bg-zinc-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              No Asistirán
            </button>
          </div>

          {/* Action Buttons: Playlist DJ Modal & New Guest */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => setIsPlaylistModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-[#AE3738]/10 hover:bg-[#AE3738]/20 text-[#AE3738] font-bold text-xs flex items-center gap-1.5 border border-[#AE3738]/30 transition-all cursor-pointer"
              title="Abrir ventana de Playlist DJ"
            >
              <Music className="w-3.5 h-3.5 text-[#AE3738]" />
              <span>Ver Playlist DJ ({songs.length})</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="px-3.5 py-2 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Invitado</span>
            </button>
          </div>
        </div>

        {/* 
          GUESTS TABLE
        */}
        <div className="relative bg-white rounded-2xl border border-[#AE3738]/20 shadow-xs overflow-hidden">
          {/* Active Loading Overlay when refreshing existing data */}
          {loading && guests.length > 0 && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-2xs z-10 flex items-center justify-center gap-2 animate-fade-in">
              <Loader2 className="w-5 h-5 animate-spin text-[#AE3738]" />
              <span className="text-xs font-bold text-[#AE3738] uppercase tracking-wider">
                Actualizando invitados...
              </span>
            </div>
          )}

          <div className="overflow-x-auto max-h-[62vh] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 z-[2] shadow-xs">
                <tr className="border-b border-[#AE3738]/15 text-zinc-600 uppercase font-black tracking-wider text-[10px]">
                  <th className="py-3 px-4 bg-[#FEF8ED]">DNI</th>
                  <th className="py-3 px-4 bg-[#FEF8ED]">Nombre del Invitado</th>
                  <th className="py-3 px-4 bg-[#FEF8ED] text-center">Total Asistentes</th>
                  <th className="py-3 px-4 bg-[#FEF8ED] text-center">Estado RSVP</th>
                  <th className="py-3 px-4 bg-[#FEF8ED] text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {loading && guests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center">
                      <div className="flex flex-col items-center justify-center gap-2 text-[#AE3738]">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                          Cargando lista de invitados...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : guests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-zinc-400 font-bold">
                      No se encontraron invitados con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  guests.map((g) => {
                    const hasSongs = Boolean(g.songRequests && g.songRequests.trim().length > 0);

                    return (
                      <tr key={g.id} className="hover:bg-[#FEF8ED]/40 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#AE3738] whitespace-nowrap">
                          {g.dni}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-extrabold text-[#18181B] block">{g.name}</span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {(() => {
                            const total = Math.max(1, g.passes || 1);
                            const invitados = Math.max(0, total - 1);
                            return (
                              <div className="inline-flex flex-col items-center justify-center">
                                <span className="px-2.5 py-0.5 rounded-full bg-[#AE3738]/10 text-[#AE3738] font-mono font-black text-xs border border-[#AE3738]/20">
                                  {total} {total === 1 ? 'asistente' : 'asistentes'}
                                </span>
                                <span className="text-[10px] text-zinc-600 font-bold mt-0.5 whitespace-nowrap">
                                  1 titular + {invitados} {invitados === 1 ? 'invitado' : 'invitados'}
                                </span>
                              </div>
                            );
                          })()}
                        </td>
                        {/* Estado RSVP: Static Label without action as requested */}
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          {g.rsvpStatus === 'confirmed' && (
                            <span className="inline-block px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px] border border-emerald-300">
                              CONFIRMADO
                            </span>
                          )}
                          {g.rsvpStatus === 'declined' && (
                            <span className="inline-block px-2.5 py-1 rounded-full bg-zinc-200 text-zinc-700 font-bold text-[10px] border border-zinc-300">
                              NO ASISTIRÁ
                            </span>
                          )}
                          {g.rsvpStatus === 'pending' && (
                            <span className="inline-block px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] border border-amber-300">
                              PENDIENTE
                            </span>
                          )}
                        </td>
                        {/* Actions column: Details modal button, Edit, Delete */}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View Details / Music Button */}
                            <button
                              type="button"
                              onClick={() => setSelectedGuestForDetails(g)}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                                hasSongs
                                  ? 'bg-[#AE3738]/10 border-[#AE3738]/30 text-[#AE3738] hover:bg-[#AE3738]/20'
                                  : 'bg-zinc-100 border-zinc-200 hover:bg-zinc-200 text-zinc-700'
                              }`}
                              title={hasSongs ? 'Ver detalles y canciones sugeridas' : 'Ver detalles del invitado'}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {hasSongs && (
                                <Music className="w-3 h-3 text-[#AE3738]" />
                              )}
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(g)}
                              className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors cursor-pointer border border-zinc-200"
                              title="Editar datos"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteGuest(g)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#AE3738] transition-colors cursor-pointer border border-red-200"
                              title="Eliminar invitado"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Table Count Footer */}
          <div className="px-4 py-2.5 bg-[#FEF8ED]/60 border-t border-[#AE3738]/15 flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px] text-zinc-500 font-medium">
            <span>
              Mostrando <strong className="text-[#AE3738] font-bold">{guests.length}</strong> {guests.length === 1 ? 'invitado' : 'invitados'}
              {statusFilter !== 'all' && ` (filtro: ${statusFilter})`}
            </span>
            <span className="text-[10px] text-zinc-400">
              Despliegue vertical para revisar la lista completa
            </span>
          </div>
        </div>

      </main>

      {/* 
        ========================================================================
        MODAL 1: GUEST DETAILS & MUSIC MODAL
        ========================================================================
      */}
      {selectedGuestForDetails && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs select-none animate-fade-in"
          onClick={() => setSelectedGuestForDetails(null)}
        >
          <div 
            className="relative w-full max-w-lg bg-[#FEF8ED] border-2 border-[#AE3738]/40 rounded-3xl p-6 sm:p-7 shadow-2xl text-[#18181B] max-h-[90vh] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Corner Accents */}
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#AE3738] rounded-tl-sm pointer-events-none" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#AE3738] rounded-tr-sm pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#AE3738] rounded-bl-sm pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#AE3738] rounded-br-sm pointer-events-none" />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedGuestForDetails(null)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-[#AE3738] rounded-full hover:bg-[#AE3738]/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="mb-4 pb-3 border-b border-[#AE3738]/15">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#AE3738]">
                DETALLES DEL INVITADO
              </span>
              <h3 className="text-xl font-black text-[#18181B] tracking-tight mt-0.5">
                {selectedGuestForDetails.name}
              </h3>
            </div>

            {/* Content Body: Scrollable */}
            <div className="overflow-y-auto space-y-4 pr-1">
              {/* Info Badges Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-white border border-[#AE3738]/15">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase block">DNI</span>
                  <span className="font-mono font-bold text-xs text-[#AE3738]">{selectedGuestForDetails.dni}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#AE3738]/15">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase block">Total Asistentes</span>
                  {(() => {
                    const total = Math.max(1, selectedGuestForDetails.passes || 1);
                    const invitados = Math.max(0, total - 1);
                    return (
                      <span className="font-bold text-xs text-[#18181B] block mt-0.5">
                        {total} {total === 1 ? 'asistente' : 'asistentes'}{' '}
                        <span className="text-zinc-500 font-semibold">
                          (1 titular + {invitados} {invitados === 1 ? 'invitado' : 'invitados'})
                        </span>
                      </span>
                    );
                  })()}
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#AE3738]/15">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase block">Estado RSVP</span>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black mt-0.5 ${
                    selectedGuestForDetails.rsvpStatus === 'confirmed'
                      ? 'bg-emerald-100 text-emerald-800'
                      : selectedGuestForDetails.rsvpStatus === 'declined'
                      ? 'bg-zinc-200 text-zinc-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {selectedGuestForDetails.rsvpStatus === 'confirmed' ? 'CONFIRMADO' : selectedGuestForDetails.rsvpStatus === 'declined' ? 'NO ASISTIRÁ' : 'PENDIENTE'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-[#AE3738]/15">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase block">Fecha de Confirmación</span>
                  <span className="font-medium text-xs text-zinc-700">
                    {selectedGuestForDetails.confirmedAt ? selectedGuestForDetails.confirmedAt : 'Aún no confirmada'}
                  </span>
                </div>
              </div>

              {/* Music / Song Suggestions Section */}
              <div className="bg-white p-3.5 rounded-2xl border border-[#AE3738]/20 shadow-xs">
                <div className="flex items-center gap-1.5 mb-2 text-[#AE3738]">
                  <Music className="w-4 h-4" />
                  <span className="text-xs font-black uppercase tracking-wider">
                    Sugerencias Musicales para el DJ
                  </span>
                </div>
                {selectedGuestForDetails.songRequests && selectedGuestForDetails.songRequests.trim().length > 0 ? (
                  <pre className="p-3 rounded-xl bg-[#FEF8ED]/70 border border-[#AE3738]/15 text-xs text-zinc-800 font-sans whitespace-pre-wrap leading-relaxed">
                    {selectedGuestForDetails.songRequests}
                  </pre>
                ) : (
                  <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-400 italic text-center">
                    El invitado no ha registrado canciones aún.
                  </div>
                )}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-[#AE3738]/15">
              <button
                type="button"
                onClick={() => {
                  const g = selectedGuestForDetails;
                  setSelectedGuestForDetails(null);
                  handleOpenEdit(g);
                }}
                className="px-3.5 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar Invitado</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedGuestForDetails(null)}
                className="px-4 py-2 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 
        ========================================================================
        MODAL 2: GLOBAL PLAYLIST DJ MODAL (Replaces separate music tab)
        ========================================================================
      */}
      {isPlaylistModalOpen && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs select-none animate-fade-in"
          onClick={() => setIsPlaylistModalOpen(false)}
        >
          <div 
            className="relative w-full max-w-2xl bg-[#FEF8ED] border-2 border-[#AE3738]/40 rounded-3xl p-6 sm:p-7 shadow-2xl text-[#18181B] max-h-[90vh] flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Corner Accents */}
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#AE3738] rounded-tl-sm pointer-events-none" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#AE3738] rounded-tr-sm pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#AE3738] rounded-bl-sm pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#AE3738] rounded-br-sm pointer-events-none" />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setIsPlaylistModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-[#AE3738] rounded-full hover:bg-[#AE3738]/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#AE3738]/15 pr-8">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[#AE3738] flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5" />
                  <span>PLAYLIST DJ - COMPARTIR NAVIDEÑO</span>
                </span>
                <h3 className="text-xl font-black text-[#18181B] tracking-tight mt-0.5">
                  Sugerencias Musicales de Invitados
                </h3>
                <p className="text-xs text-zinc-500 font-medium">
                  {songs.length} listas de canciones recopiladas para el DJ.
                </p>
              </div>

              {songs.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyAllSongs}
                  className="px-3.5 py-2 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all cursor-pointer shrink-0"
                >
                  {copiedSongs ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSongs ? '¡Copiado!' : 'Copiar Playlist DJ'}</span>
                </button>
              )}
            </div>

            {/* Songs Grid / List: Scrollable */}
            <div className="overflow-y-auto space-y-3 pr-1 flex-1">
              {songs.length === 0 ? (
                <div className="p-10 text-center bg-white rounded-2xl border border-zinc-200 text-zinc-400 font-bold">
                  Aún no hay sugerencias musicales registradas por los invitados.
                </div>
              ) : (
                songs.map((entry) => (
                  <div key={entry.id} className="p-4 rounded-2xl bg-white border border-[#AE3738]/20 shadow-xs">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-100">
                      <div>
                        <span className="font-black text-sm text-[#18181B] block">{entry.guestName}</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-[#AE3738] px-2 py-0.5 rounded-md bg-[#AE3738]/10">
                        DNI: {entry.dni}
                      </span>
                    </div>
                    <pre className="text-xs text-zinc-700 font-sans whitespace-pre-wrap leading-relaxed bg-[#FEF8ED]/60 p-3 rounded-xl border border-[#AE3738]/15">
                      {entry.requests}
                    </pre>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end mt-4 pt-3 border-t border-[#AE3738]/15">
              <button
                type="button"
                onClick={() => setIsPlaylistModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 
        ========================================================================
        MODAL 3: CREATE / EDIT GUEST MODAL
        ========================================================================
      */}
      {isModalOpen && editingGuest && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs select-none animate-fade-in overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="relative w-full max-w-lg bg-[#FEF8ED] border-2 border-[#AE3738]/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#18181B] max-h-[90vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Corner Accents */}
            <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#AE3738] rounded-tl-sm pointer-events-none" />
            <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#AE3738] rounded-tr-sm pointer-events-none" />
            <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#AE3738] rounded-bl-sm pointer-events-none" />
            <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#AE3738] rounded-br-sm pointer-events-none" />

            <h3 className="text-lg font-black text-[#18181B] mb-1">
              {editingGuest.id ? 'Editar Datos de Invitado' : 'Registrar Nuevo Invitado'}
            </h3>
            <p className="text-xs text-zinc-500 mb-4">
              Complete los campos para actualizar la base de datos oficial del Compartir Navideño.
            </p>

            <form onSubmit={handleSaveModal} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-700 mb-1">
                    DNI (8 Dígitos)
                  </label>
                  <input
                    type="text"
                    maxLength={8}
                    value={editingGuest.dni || ''}
                    onChange={(e) => setEditingGuest({ ...editingGuest, dni: e.target.value.replace(/\D/g, '') })}
                    className="w-full p-2 rounded-xl bg-white border border-zinc-300 font-mono font-bold text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-700 mb-1">
                    Asistentes (1 tit. + n invit.)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={editingGuest.passes ?? 1}
                    onChange={(e) => setEditingGuest({ ...editingGuest, passes: parseInt(e.target.value, 10) || 1 })}
                    className="w-full p-2 rounded-xl bg-white border border-zinc-300 font-bold text-sm"
                    required
                  />
                  <span className="text-[10px] text-zinc-500 font-medium block mt-1">
                    Desglose: 1 titular + {Math.max(0, (editingGuest.passes ?? 1) - 1)} {Math.max(0, (editingGuest.passes ?? 1) - 1) === 1 ? 'invitado' : 'invitados'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-700 mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  value={editingGuest.name || ''}
                  onChange={(e) => setEditingGuest({ ...editingGuest, name: e.target.value })}
                  className="w-full p-2 rounded-xl bg-white border border-zinc-300 font-bold text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-700 mb-1">
                  Estado Asistencia (RSVP)
                </label>
                <select
                  value={editingGuest.rsvpStatus || 'pending'}
                  onChange={(e) => setEditingGuest({ ...editingGuest, rsvpStatus: e.target.value as any })}
                  className="w-full p-2 rounded-xl bg-white border border-zinc-300 text-xs font-bold"
                >
                  <option value="pending">Pendiente</option>
                  <option value="confirmed">Confirmado</option>
                  <option value="declined">No Asistirá</option>
                </select>
              </div>

              {modalError && (
                <div className="p-2 rounded-lg bg-red-100 text-[#AE3738] text-xs font-bold text-center">
                  {modalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-4 py-2 rounded-xl bg-[#AE3738] hover:bg-[#8E2829] text-[#FEF8ED] text-xs font-black uppercase tracking-wider transition-all shadow-sm cursor-pointer"
                >
                  {modalLoading ? 'Guardando...' : 'Guardar Invitado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
