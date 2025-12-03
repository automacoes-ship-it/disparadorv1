import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, Send, AlertCircle, CheckCircle, Clock, Users, 
  MessageSquare, Settings, Pause, Play, X, Eye, Trash2, 
  Zap, RefreshCw, RotateCcw, Save, Info, Check, LogOut,
  User, Building2, Key, Mail, ArrowRight, BarChart3,
  Calendar, ChevronDown, CheckSquare, Square, Tag, Plus,
  FileText, Edit2, Filter
} from 'lucide-react';

const API_BASE = '/api';

// Cores para categorias
const CATEGORY_COLORS = [
  '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', 
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
];

// ============ COMPONENTE DE LOGIN ============
const LoginPage = ({ onLogin, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('company', JSON.stringify(data.company));
        onLogin(data.company, data.token);
      } else {
        setError(data.error || 'Erro ao fazer login');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-800 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <MessageSquare className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Bem-vindo de volta</h1>
            <p className="text-slate-500 mt-2">Faça login para acessar sua conta</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="seu@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Senha</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-800 to-emerald-600 hover:from-emerald-900 hover:to-emerald-700 text-white font-medium py-3 px-4 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <RefreshCw className="animate-spin" size={20} /> : <>Entrar <ArrowRight size={18} /></>}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-500">
              Não tem uma conta?{' '}
              <button onClick={onSwitchToRegister} className="text-emerald-700 hover:text-emerald-800 font-medium">
                Cadastre-se
              </button>
            </p>
          </div>
        </div>
        <p className="text-center text-slate-400 text-sm mt-6">2025 • Desenvolvido por Tokyo Tech</p>
      </div>
    </div>
  );
};

// ============ COMPONENTE DE REGISTRO ============
const RegisterPage = ({ onRegister, onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('company', JSON.stringify(data.company));
        onRegister(data.company, data.token);
      } else {
        setError(data.error || 'Erro ao cadastrar');
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-800 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Building2 className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">Criar conta</h1>
            <p className="text-slate-500 mt-2">Cadastre sua empresa para começar</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Nome da Empresa</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="Sua Empresa" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="seu@email.com" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Senha</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="••••••••" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Confirmar Senha</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  placeholder="••••••••" required />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-800 to-emerald-600 hover:from-emerald-900 hover:to-emerald-700 text-white font-medium py-3 px-4 rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <RefreshCw className="animate-spin" size={20} /> : <>Criar conta <ArrowRight size={18} /></>}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-500">
              Já tem uma conta?{' '}
              <button onClick={onSwitchToLogin} className="text-emerald-700 hover:text-emerald-800 font-medium">Fazer login</button>
            </p>
          </div>
        </div>
        <p className="text-center text-slate-400 text-sm mt-6">2025 • Desenvolvido por Tokyo Tech</p>
      </div>
    </div>
  );
};

// ============ MODAL DE PERFIL ============
const ProfileModal = ({ company, onClose, onSave }) => {
  const [name, setName] = useState(company?.name || '');
  const [logoUrl, setLogoUrl] = useState(company?.logo_url || '');
  const [apiToken, setApiToken] = useState(company?.api_token || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const result = await onSave({ name, logo_url: logoUrl, api_token: apiToken });
    setSaving(false);
    if (result) onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800">Configurações do Perfil</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Nome da Empresa</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} 
              className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">URL da Logo</label>
            <input type="url" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} 
              className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" placeholder="https://..." />
            {logoUrl && <img src={logoUrl} alt="Preview" className="mt-2 w-16 h-16 rounded-xl object-cover" onError={(e) => e.target.style.display = 'none'} />}
          </div>
          <hr className="border-slate-200" />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Token da API (MeuZapWeb)</label>
            <input type="text" value={apiToken} onChange={(e) => setApiToken(e.target.value)} 
              className="w-full p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-sm" placeholder="Seu token da MeuZapWeb" />
            <p className="text-xs text-slate-500 mt-2">Encontre seu token no painel da MeuZapWeb</p>
          </div>
        </div>
        <div className="p-6 border-t border-slate-200 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 px-4 border border-slate-300 rounded-xl text-slate-700 font-medium hover:bg-slate-50">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-800 to-emerald-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:from-emerald-900 hover:to-emerald-700 disabled:opacity-50">
            {saving ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />} Salvar
          </button>
        </div>
      </div>
    </div>
  );
};

// ============ MODAL DE GERENCIAR CATEGORIAS ============
const CategoriesModal = ({ categories, onClose, onSave, onDelete, authHeaders }) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState(CATEGORY_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!newCatName.trim()) return;
    setSaving(true);
    await onSave({ name: newCatName, color: newCatColor });
    setNewCatName('');
    setNewCatColor(CATEGORY_COLORS[Math.floor(Math.random() * CATEGORY_COLORS.length)]);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2"><Tag size={20} /> Gerenciar Categorias</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
        </div>
        <div className="p-6">
          <div className="flex gap-2 mb-4">
            <input type="text" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="Nova categoria..."
              className="flex-1 p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" 
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
            <input type="color" value={newCatColor} onChange={(e) => setNewCatColor(e.target.value)} className="w-12 h-12 rounded-xl cursor-pointer border-0" />
            <button onClick={handleCreate} disabled={saving || !newCatName.trim()}
              className="px-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50">
              <Plus size={20} />
            </button>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {categories.length === 0 ? (
              <p className="text-slate-400 text-center py-4">Nenhuma categoria criada</p>
            ) : (
              categories.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }}></span>
                    <span className="font-medium text-slate-700">{cat.name}</span>
                  </div>
                  <button onClick={() => onDelete(cat.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={16} /></button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ COMPONENTE PRINCIPAL ============
const MainApp = ({ company, token, onLogout }) => {
  const [contacts, setContacts] = useState([]);
  const [message, setMessage] = useState('');
  const [delay, setDelay] = useState(10);
  const [maxContacts, setMaxContacts] = useState(50);
  const [sending, setSending] = useState(false);
  const [paused, setPaused] = useState(false);
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState({ sent: 0, failed: 0, total: 0 });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({ total: 0, sent: 0, failed: 0, pending: 0, totalSentAllTime: 0, totalFailedAllTime: 0, totalCampaigns: 0 });
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategories, setFilterCategories] = useState([]);
  const [notification, setNotification] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState(new Set());
  const [companyData, setCompanyData] = useState(company || {});
  const [campaigns, setCampaigns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templateName, setTemplateName] = useState('');
  const [showTemplateInput, setShowTemplateInput] = useState(false);

  const fileInputRef = useRef(null);
  const messageInputRef = useRef(null);
  const pausedRef = useRef(false);
  const abortRef = useRef(false);

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  const showNotification = (msg, type = 'success') => {
    setNotification({ message: msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    await Promise.all([loadContacts(), loadStats(), loadSettings(), loadProfile(), loadCampaigns(), loadCategories(), loadTemplates()]);
    setLoading(false);
  };

  const loadProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders });
      const data = await res.json();
      if (data.success) { setCompanyData(data.company); localStorage.setItem('company', JSON.stringify(data.company)); }
    } catch (error) { console.error('Erro ao carregar perfil:', error); }
  };

  const loadContacts = async () => {
    try {
      const res = await fetch(`${API_BASE}/contacts`, { headers: authHeaders });
      const data = await res.json();
      if (data.success) setContacts(data.contacts);
    } catch (error) { console.error('Erro ao carregar contatos:', error); }
  };

  const loadStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/stats`, { headers: authHeaders });
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch (error) { console.error('Erro ao carregar estatísticas:', error); }
  };

  const loadSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/settings`, { headers: authHeaders });
      const data = await res.json();
      if (data.success && data.settings) {
        if (data.settings.delay) setDelay(Math.max(10, parseInt(data.settings.delay)));
        if (data.settings.message) setMessage(data.settings.message);
      }
    } catch (error) { console.error('Erro ao carregar configurações:', error); }
  };

  const loadCampaigns = async () => {
    try {
      const res = await fetch(`${API_BASE}/campaigns`, { headers: authHeaders });
      const data = await res.json();
      if (data.success) setCampaigns(data.campaigns);
    } catch (error) { console.error('Erro ao carregar campanhas:', error); }
  };

  const loadCategories = async () => {
    try {
      const res = await fetch(`${API_BASE}/categories`, { headers: authHeaders });
      const data = await res.json();
      if (data.success) setCategories(data.categories);
    } catch (error) { console.error('Erro ao carregar categorias:', error); }
  };

  const loadTemplates = async () => {
    try {
      const res = await fetch(`${API_BASE}/templates`, { headers: authHeaders });
      const data = await res.json();
      if (data.success) setTemplates(data.templates);
    } catch (error) { console.error('Erro ao carregar templates:', error); }
  };

  const saveSettings = async () => {
    try {
      await fetch(`${API_BASE}/settings`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ key: 'delay', value: delay.toString() }) });
      await fetch(`${API_BASE}/settings`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ key: 'message', value: message }) });
      showNotification('Configurações salvas!', 'success');
    } catch (error) { showNotification('Erro ao salvar', 'error'); }
  };

  const updateProfile = async (updates) => {
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, { method: 'PUT', headers: authHeaders, body: JSON.stringify(updates) });
      const data = await res.json();
      if (data.success) { setCompanyData(data.company); localStorage.setItem('company', JSON.stringify(data.company)); showNotification('Perfil atualizado!', 'success'); return data.company; }
      else { showNotification(data.error, 'error'); return null; }
    } catch (error) { showNotification('Erro ao atualizar perfil', 'error'); return null; }
  };

  const createCategory = async (catData) => {
    try {
      const res = await fetch(`${API_BASE}/categories`, { method: 'POST', headers: authHeaders, body: JSON.stringify(catData) });
      const data = await res.json();
      if (data.success) { await loadCategories(); showNotification('Categoria criada!', 'success'); }
      else showNotification(data.error, 'error');
    } catch (error) { showNotification('Erro ao criar categoria', 'error'); }
  };

  const deleteCategory = async (id) => {
    try {
      await fetch(`${API_BASE}/categories/${id}`, { method: 'DELETE', headers: authHeaders });
      await loadCategories();
      await loadContacts();
      showNotification('Categoria excluída!', 'success');
    } catch (error) { showNotification('Erro ao excluir', 'error'); }
  };

  const saveTemplate = async () => {
    if (!templateName.trim() || !message.trim()) {
      showNotification('Nome e mensagem são obrigatórios', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/templates`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ name: templateName, message }) });
      const data = await res.json();
      if (data.success) { await loadTemplates(); setTemplateName(''); setShowTemplateInput(false); showNotification('Template salvo!', 'success'); }
      else showNotification(data.error, 'error');
    } catch (error) { showNotification('Erro ao salvar template', 'error'); }
  };

  const updateTemplate = async () => {
    if (!selectedTemplate || !message.trim()) return;
    try {
      await fetch(`${API_BASE}/templates/${selectedTemplate.id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ name: selectedTemplate.name, message }) });
      await loadTemplates();
      showNotification('Template atualizado!', 'success');
    } catch (error) { showNotification('Erro ao atualizar', 'error'); }
  };

  const deleteTemplate = async (id) => {
    try {
      await fetch(`${API_BASE}/templates/${id}`, { method: 'DELETE', headers: authHeaders });
      await loadTemplates();
      setSelectedTemplate(null);
      showNotification('Template excluído!', 'success');
    } catch (error) { showNotification('Erro ao excluir', 'error'); }
  };

  const selectTemplate = (template) => {
    setSelectedTemplate(template);
    setMessage(template.message);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch(`${API_BASE}/contacts/upload`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData });
      const data = await res.json();
      if (data.success) { showNotification(data.message, 'success'); await loadContacts(); await loadStats(); await loadCategories(); setActiveTab('contacts'); }
      else showNotification(data.error, 'error');
    } catch (error) { showNotification('Erro ao importar', 'error'); }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const insertVariable = (variable) => {
    const textarea = messageInputRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newMessage = message.substring(0, start) + variable + message.substring(end);
    setMessage(newMessage);
    setTimeout(() => { textarea.focus(); textarea.setSelectionRange(start + variable.length, start + variable.length); }, 0);
  };

  const getPreviewMessage = () => {
    if (!message) return '';
    const sampleContact = contacts[0] || { name: 'João Silva' };
    return message.replace(/\{nome\}/gi, sampleContact.name);
  };

  const validateConfig = () => {
    if (!companyData?.api_token) { showNotification('Configure o token da API no perfil', 'error'); setShowProfileModal(true); return false; }
    if (!message.trim()) { showNotification('Configure uma mensagem', 'error'); return false; }
    return true;
  };

  const sendMessage = async (contact) => {
    const personalizedMessage = message.replace(/\{nome\}/gi, contact.name);
    try {
      const response = await fetch(`${API_BASE}/send`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ contactId: contact.id, number: contact.phone, text: personalizedMessage, delay: delay * 1000 }) });
      const data = await response.json();
      return { success: data.success, error: data.error };
    } catch (error) { return { success: false, error: error.message }; }
  };

  // Filtrar contatos
  const getFilteredContacts = () => {
    return contacts.filter(contact => {
      // Filtro por status
      const statusMatch = filterStatus === 'all' || contact.status === filterStatus;
      
      // Filtro por categorias
      const categoryMatch = filterCategories.length === 0 || 
        (contact.categories && contact.categories.some(cat => filterCategories.includes(cat.id)));
      
      return statusMatch && categoryMatch;
    });
  };

  const filteredContacts = getFilteredContacts();

  const startSending = async () => {
    if (!validateConfig()) return;
    await saveSettings();

    setSending(true);
    setPaused(false);
    pausedRef.current = false;
    abortRef.current = false;

    let contactsToSend;
    if (selectedContacts.size > 0) {
      contactsToSend = contacts.filter(c => selectedContacts.has(c.id));
    } else {
      contactsToSend = filteredContacts.filter(c => c.status !== 'sent');
    }
    contactsToSend = contactsToSend.slice(0, maxContacts);

    if (contactsToSend.length === 0) {
      showNotification('Nenhum contato para envio', 'error');
      setSending(false);
      return;
    }

    setProgress({ sent: 0, failed: 0, total: contactsToSend.length });
    setLogs([{ type: 'info', message: `Iniciando disparo para ${contactsToSend.length} contatos...`, timestamp: new Date().toLocaleTimeString() }]);

    let campaignId = null;
    try {
      const res = await fetch(`${API_BASE}/campaigns`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ name: `Disparo ${new Date().toLocaleString('pt-BR')}`, message, contactIds: contactsToSend.map(c => c.id) }) });
      const data = await res.json();
      if (data.success) campaignId = data.campaignId;
    } catch (e) {}

    let sentCount = 0, failedCount = 0;

    for (let i = 0; i < contactsToSend.length; i++) {
      if (abortRef.current) break;
      while (pausedRef.current && !abortRef.current) await new Promise(r => setTimeout(r, 100));
      if (abortRef.current) break;

      const contact = contactsToSend[i];
      setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, status: 'sending' } : c));
      setLogs(prev => [...prev, { type: 'info', message: `[${i + 1}/${contactsToSend.length}] Enviando para ${contact.name}...`, timestamp: new Date().toLocaleTimeString() }]);

      const result = await sendMessage(contact);
      if (result.success) {
        sentCount++;
        setProgress(p => ({ ...p, sent: sentCount }));
        setLogs(prev => [...prev, { type: 'success', message: `✓ Enviado para ${contact.name}`, timestamp: new Date().toLocaleTimeString() }]);
        setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, status: 'sent' } : c));
      } else {
        failedCount++;
        setProgress(p => ({ ...p, failed: failedCount }));
        setLogs(prev => [...prev, { type: 'error', message: `✗ Falha: ${contact.name} - ${result.error}`, timestamp: new Date().toLocaleTimeString() }]);
        setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, status: 'failed' } : c));
      }

      if (i < contactsToSend.length - 1 && !abortRef.current) {
        setLogs(prev => [...prev, { type: 'info', message: `⏱️ Aguardando ${delay}s...`, timestamp: new Date().toLocaleTimeString() }]);
        await new Promise(r => setTimeout(r, delay * 1000));
      }
    }

    if (campaignId) {
      try {
        await fetch(`${API_BASE}/campaigns/${campaignId}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ status: abortRef.current ? 'cancelled' : 'finished', sent_count: sentCount, failed_count: failedCount }) });
      } catch (e) {}
    }

    setSending(false);
    setSelectedContacts(new Set());
    await loadStats();
    await loadCampaigns();
    if (!abortRef.current) showNotification(`Disparo finalizado! ${sentCount} enviados`, 'success');
  };

  const togglePause = () => { pausedRef.current = !pausedRef.current; setPaused(!paused); };
  const stopSending = () => { abortRef.current = true; setSending(false); setPaused(false); };

  const clearContacts = async () => {
    if (!window.confirm('Limpar TODOS os contatos?')) return;
    try {
      await fetch(`${API_BASE}/contacts`, { method: 'DELETE', headers: authHeaders });
      setContacts([]); setSelectedContacts(new Set()); await loadStats();
      showNotification('Contatos removidos', 'success');
    } catch (error) { showNotification('Erro', 'error'); }
  };

  const resetStatus = async (ids = null) => {
    try {
      await fetch(`${API_BASE}/contacts/reset-status`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ contactIds: ids }) });
      await loadContacts(); await loadStats();
      showNotification('Status resetado!', 'success');
    } catch (error) { showNotification('Erro', 'error'); }
  };

  const deleteContact = async (id) => {
    try {
      await fetch(`${API_BASE}/contacts/${id}`, { method: 'DELETE', headers: authHeaders });
      setContacts(prev => prev.filter(c => c.id !== id));
      setSelectedContacts(prev => { const s = new Set(prev); s.delete(id); return s; });
      await loadStats();
    } catch (error) { showNotification('Erro', 'error'); }
  };

  const toggleContactSelection = (id) => {
    setSelectedContacts(prev => { const s = new Set(prev); if (s.has(id)) s.delete(id); else s.add(id); return s; });
  };

  const toggleAllContacts = () => {
    if (selectedContacts.size === filteredContacts.length) setSelectedContacts(new Set());
    else setSelectedContacts(new Set(filteredContacts.map(c => c.id)));
  };

  const toggleCategoryFilter = (catId) => {
    setFilterCategories(prev => prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]);
  };

  const formatPhone = (phone) => phone?.length === 13 ? `+${phone.slice(0,2)} (${phone.slice(2,4)}) ${phone.slice(4,9)}-${phone.slice(9)}` : phone;

  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('company'); onLogout(); };

  const pendingCount = contacts.filter(c => c.status === 'pending').length;
  const canSend = filteredContacts.filter(c => c.status !== 'sent').length > 0 || selectedContacts.size > 0;

  if (loading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><RefreshCw className="animate-spin text-emerald-700" size={32} /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 flex flex-col">
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-in ${notification.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-500 text-white'}`}>
          {notification.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
          {notification.message}
        </div>
      )}

      {showProfileModal && <ProfileModal company={companyData} onClose={() => setShowProfileModal(false)} onSave={updateProfile} />}
      {showCategoriesModal && <CategoriesModal categories={categories} onClose={() => setShowCategoriesModal(false)} onSave={createCategory} onDelete={deleteCategory} authHeaders={authHeaders} />}

      <div className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {companyData?.logo_url ? (
                <img src={companyData.logo_url} alt="Logo" className="w-14 h-14 rounded-2xl object-cover shadow-lg" />
              ) : (
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-800 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <MessageSquare className="text-white" size={28} />
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Disparos {companyData?.name || 'Empresa'}</h1>
                <p className="text-slate-500 text-sm">Sistema de disparo de mensagem em massa - MeuZapWeb</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-3">
                <div className="text-center bg-slate-50 rounded-xl px-4 py-2 border"><div className="text-xl font-bold text-slate-700">{stats.total}</div><div className="text-xs text-slate-500">Total</div></div>
                <div className="text-center bg-emerald-50 rounded-xl px-4 py-2 border border-emerald-200"><div className="text-xl font-bold text-emerald-700">{stats.sent}</div><div className="text-xs text-emerald-600">Enviados</div></div>
                <div className="text-center bg-amber-50 rounded-xl px-4 py-2 border border-amber-200"><div className="text-xl font-bold text-amber-600">{stats.pending}</div><div className="text-xs text-amber-600">Pendentes</div></div>
              </div>

              <div className="relative">
                <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors">
                  <User size={18} className="text-slate-600" />
                  <span className="text-slate-700 font-medium hidden sm:inline">{companyData?.name || 'Perfil'}</span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border py-2 z-50">
                    <button onClick={() => { setShowProfileModal(true); setShowProfileMenu(false); }} className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"><User size={16} /> Meu Perfil</button>
                    <button onClick={() => { setShowCategoriesModal(true); setShowProfileMenu(false); }} className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"><Tag size={16} /> Categorias</button>
                    <hr className="my-2" />
                    <button onClick={handleLogout} className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"><LogOut size={16} /> Sair</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden mb-6">
          <div className="flex border-b overflow-x-auto">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'upload', label: 'Importar', icon: Upload },
              { id: 'contacts', label: 'Contatos', icon: Users },
              { id: 'config', label: 'Configurar', icon: Settings },
              { id: 'sending', label: 'Enviar', icon: Send }
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-4 px-4 font-medium transition-all flex items-center justify-center gap-2 text-sm whitespace-nowrap ${activeTab === tab.id ? 'bg-emerald-50 text-emerald-800 border-b-2 border-emerald-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}>
                <tab.icon size={18} /><span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Dashboard */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2"><BarChart3 className="text-emerald-700" /> Dashboard</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-emerald-800 to-emerald-600 rounded-2xl p-5 text-white">
                    <div className="flex items-center justify-between"><div><p className="text-emerald-100 text-sm">Total Enviados</p><p className="text-3xl font-bold mt-1">{stats.totalSentAllTime}</p></div><Send className="text-emerald-200" size={32} /></div>
                  </div>
                  <div className="bg-gradient-to-br from-red-500 to-red-400 rounded-2xl p-5 text-white">
                    <div className="flex items-center justify-between"><div><p className="text-red-100 text-sm">Total Falhas</p><p className="text-3xl font-bold mt-1">{stats.totalFailedAllTime}</p></div><AlertCircle className="text-red-200" size={32} /></div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-500 to-blue-400 rounded-2xl p-5 text-white">
                    <div className="flex items-center justify-between"><div><p className="text-blue-100 text-sm">Campanhas</p><p className="text-3xl font-bold mt-1">{stats.totalCampaigns}</p></div><Calendar className="text-blue-200" size={32} /></div>
                  </div>
                  <div className="bg-gradient-to-br from-amber-500 to-amber-400 rounded-2xl p-5 text-white">
                    <div className="flex items-center justify-between"><div><p className="text-amber-100 text-sm">Contatos</p><p className="text-3xl font-bold mt-1">{stats.total}</p></div><Users className="text-amber-200" size={32} /></div>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <button onClick={() => setActiveTab('upload')} className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl p-6 text-left transition-colors group">
                    <Upload className="text-emerald-700 mb-3 group-hover:scale-110 transition-transform" size={32} />
                    <h4 className="font-semibold text-slate-700">Importar Contatos</h4>
                    <p className="text-slate-500 text-sm mt-1">Upload de planilha com contatos</p>
                  </button>
                  <button onClick={() => setActiveTab('sending')} className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-2xl p-6 text-left transition-colors group">
                    <Send className="text-emerald-700 mb-3 group-hover:scale-110 transition-transform" size={32} />
                    <h4 className="font-semibold text-slate-700">Iniciar Disparo</h4>
                    <p className="text-slate-500 text-sm mt-1">Enviar mensagens para contatos</p>
                  </button>
                </div>
              </div>
            )}

            {/* Upload */}
            {activeTab === 'upload' && (
              <div className="space-y-6">
                <div className="text-center">
                  <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-slate-300 rounded-2xl p-12 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all cursor-pointer group">
                    <div className="w-20 h-20 bg-gradient-to-br from-emerald-800 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                      <Upload className="text-white" size={32} />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-700 mb-2">Clique para fazer upload</h3>
                    <p className="text-slate-500 mb-4">CSV, XLSX ou XLS</p>
                    <div className="inline-flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full text-sm text-slate-600">
                      <Info size={16} /> Colunas: Nome, Telefone, Categoria (opcional)
                    </div>
                  </div>
                  <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" onChange={handleFileUpload} className="hidden" />
                </div>
                {contacts.length > 0 && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
                    <CheckCircle className="mx-auto text-emerald-600 mb-3" size={48} />
                    <h3 className="text-xl font-semibold text-slate-700 mb-2">{contacts.length} contatos</h3>
                    <button onClick={() => setActiveTab('contacts')} className="bg-gradient-to-r from-emerald-800 to-emerald-600 text-white font-medium py-3 px-8 rounded-xl mt-4">Ver Contatos</button>
                  </div>
                )}
              </div>
            )}

            {/* Contacts */}
            {activeTab === 'contacts' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <h3 className="font-semibold text-xl text-slate-700 flex items-center gap-2">
                    <Users className="text-emerald-700" /> Contatos ({filteredContacts.length})
                    {selectedContacts.size > 0 && <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-sm">{selectedContacts.size} selecionados</span>}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-white border rounded-lg px-3 py-2 text-sm">
                      <option value="all">Todos</option>
                      <option value="pending">Pendentes</option>
                      <option value="sent">Enviados</option>
                      <option value="failed">Falhas</option>
                    </select>
                    <button onClick={() => resetStatus()} className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 px-3 py-2 rounded-lg text-sm font-medium border border-amber-200"><RotateCcw size={16} /></button>
                    <button onClick={() => loadContacts()} className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-2 rounded-lg text-sm border"><RefreshCw size={16} /></button>
                    <button onClick={clearContacts} className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-3 py-2 rounded-lg text-sm border border-red-200"><Trash2 size={16} /></button>
                  </div>
                </div>

                {/* Filtro por categorias */}
                {categories.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-4 border">
                    <p className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2"><Filter size={16} /> Filtrar por categoria:</p>
                    <div className="flex flex-wrap gap-2">
                      {categories.map(cat => (
                        <button key={cat.id} onClick={() => toggleCategoryFilter(cat.id)}
                          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${filterCategories.includes(cat.id) ? 'text-white' : 'bg-white border'}`}
                          style={filterCategories.includes(cat.id) ? { backgroundColor: cat.color } : { borderColor: cat.color, color: cat.color }}>
                          {cat.name}
                        </button>
                      ))}
                      {filterCategories.length > 0 && (
                        <button onClick={() => setFilterCategories([])} className="px-3 py-1 rounded-full text-sm text-slate-500 hover:bg-slate-200">Limpar filtros</button>
                      )}
                    </div>
                  </div>
                )}

                <div className="bg-slate-50 rounded-xl border overflow-hidden">
                  <div className="max-h-[400px] overflow-y-auto">
                    <table className="w-full">
                      <thead className="bg-slate-100 sticky top-0">
                        <tr>
                          <th className="p-4 text-left"><button onClick={toggleAllContacts} className="text-slate-600 hover:text-emerald-700">{selectedContacts.size === filteredContacts.length && filteredContacts.length > 0 ? <CheckSquare size={20} /> : <Square size={20} />}</button></th>
                          <th className="text-left p-4 font-semibold text-slate-600 text-sm">Nome</th>
                          <th className="text-left p-4 font-semibold text-slate-600 text-sm">Telefone</th>
                          <th className="text-left p-4 font-semibold text-slate-600 text-sm">Categorias</th>
                          <th className="text-left p-4 font-semibold text-slate-600 text-sm">Status</th>
                          <th className="text-left p-4 font-semibold text-slate-600 text-sm">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        {filteredContacts.length === 0 ? (
                          <tr><td colSpan={6} className="p-8 text-center text-slate-400">Nenhum contato</td></tr>
                        ) : (
                          filteredContacts.map(contact => (
                            <tr key={contact.id} className={`border-b hover:bg-slate-50 ${selectedContacts.has(contact.id) ? 'bg-emerald-50' : ''}`}>
                              <td className="p-4"><button onClick={() => toggleContactSelection(contact.id)}>{selectedContacts.has(contact.id) ? <CheckSquare size={20} className="text-emerald-700" /> : <Square size={20} className="text-slate-400" />}</button></td>
                              <td className="p-4 text-slate-700 font-medium">{contact.name}</td>
                              <td className="p-4 text-slate-500 font-mono text-sm">{formatPhone(contact.phone)}</td>
                              <td className="p-4">
                                <div className="flex flex-wrap gap-1">
                                  {contact.categories?.map(cat => (
                                    <span key={cat.id} className="px-2 py-0.5 rounded-full text-xs text-white" style={{ backgroundColor: cat.color }}>{cat.name}</span>
                                  ))}
                                </div>
                              </td>
                              <td className="p-4">
                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                                  contact.status === 'sent' ? 'bg-emerald-100 text-emerald-700' :
                                  contact.status === 'failed' ? 'bg-red-100 text-red-600' :
                                  contact.status === 'sending' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                                  {contact.status === 'sent' ? <CheckCircle size={12} /> : contact.status === 'failed' ? <AlertCircle size={12} /> : <Clock size={12} />}
                                  {contact.status === 'sent' ? 'Enviada' : contact.status === 'failed' ? 'Falhou' : contact.status === 'sending' ? 'Enviando' : 'Pendente'}
                                </span>
                              </td>
                              <td className="p-4">
                                <div className="flex gap-1">
                                  {contact.status !== 'pending' && <button onClick={() => resetStatus([contact.id])} className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-600 rounded-lg"><RotateCcw size={14} /></button>}
                                  <button onClick={() => deleteContact(contact.id)} className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg"><Trash2 size={14} /></button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <button onClick={() => setActiveTab('config')} className="w-full bg-gradient-to-r from-emerald-800 to-emerald-600 text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2">
                  Continuar para Configuração <ArrowRight size={20} />
                </button>
              </div>
            )}

            {/* Config */}
            {activeTab === 'config' && (
              <div className="space-y-6">
                {!companyData?.api_token && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
                    <div>
                      <p className="text-amber-800 font-medium">Token da API não configurado</p>
                      <button onClick={() => setShowProfileModal(true)} className="text-amber-800 font-medium text-sm mt-1 hover:underline">Configurar agora →</button>
                    </div>
                  </div>
                )}

                {/* Templates */}
                <div className="bg-slate-50 rounded-2xl p-6 border">
                  <h3 className="font-semibold text-lg mb-4 text-slate-700 flex items-center gap-2"><FileText className="text-emerald-700" /> Templates de Mensagem</h3>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {templates.map(t => (
                      <button key={t.id} onClick={() => selectTemplate(t)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedTemplate?.id === t.id ? 'bg-emerald-600 text-white' : 'bg-white border hover:border-emerald-500'}`}>
                        {t.name}
                      </button>
                    ))}
                    <button onClick={() => setShowTemplateInput(!showTemplateInput)} className="px-4 py-2 rounded-xl text-sm font-medium bg-white border hover:border-emerald-500 flex items-center gap-1">
                      <Plus size={16} /> Novo
                    </button>
                  </div>

                  {showTemplateInput && (
                    <div className="flex gap-2 mb-4">
                      <input type="text" value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="Nome do template..." className="flex-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-emerald-500" />
                      <button onClick={saveTemplate} className="px-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700"><Save size={18} /></button>
                      <button onClick={() => { setShowTemplateInput(false); setTemplateName(''); }} className="px-4 bg-slate-200 rounded-xl hover:bg-slate-300"><X size={18} /></button>
                    </div>
                  )}

                  {selectedTemplate && (
                    <div className="flex gap-2 mb-4">
                      <button onClick={updateTemplate} className="px-4 py-2 bg-blue-100 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-200 flex items-center gap-1"><Edit2 size={14} /> Atualizar "{selectedTemplate.name}"</button>
                      <button onClick={() => deleteTemplate(selectedTemplate.id)} className="px-4 py-2 bg-red-100 text-red-600 rounded-xl text-sm font-medium hover:bg-red-200 flex items-center gap-1"><Trash2 size={14} /> Excluir</button>
                      <button onClick={() => { setSelectedTemplate(null); setMessage(''); }} className="px-4 py-2 bg-slate-200 rounded-xl text-sm hover:bg-slate-300">Limpar</button>
                    </div>
                  )}
                </div>

                {/* Mensagem */}
                <div className="bg-slate-50 rounded-2xl p-6 border">
                  <h3 className="font-semibold text-lg mb-4 text-slate-700 flex items-center gap-2"><MessageSquare className="text-emerald-700" /> Mensagem</h3>
                  <div className="mb-3">
                    <p className="text-sm text-slate-600 mb-2">Inserir variável:</p>
                    <button onClick={() => insertVariable('{nome}')} className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-800 to-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:scale-105 active:scale-95 transition-transform shadow-md">
                      <Users size={16} /> {'{nome}'}
                    </button>
                  </div>
                  <textarea ref={messageInputRef} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full p-4 bg-white border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-700" rows={5} placeholder="Digite sua mensagem..." />
                  {message && (
                    <div className="mt-4 bg-white border border-emerald-200 rounded-xl p-4">
                      <p className="text-sm font-semibold text-slate-600 mb-2 flex items-center gap-2"><Eye size={16} className="text-emerald-700" /> Preview:</p>
                      <p className="text-slate-700 whitespace-pre-wrap bg-slate-50 p-3 rounded-lg">{getPreviewMessage()}</p>
                    </div>
                  )}
                </div>

                {/* Configurações de envio */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-slate-50 rounded-2xl p-6 border">
                    <label className="block text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><Clock className="text-emerald-700" size={18} /> Intervalo (segundos)</label>
                    <input type="number" min="10" max="120" value={delay} onChange={(e) => setDelay(Math.max(10, parseInt(e.target.value) || 10))} className="w-full p-3 bg-white border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
                    <p className="text-xs text-amber-600 mt-2">Mínimo 10 segundos</p>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-6 border">
                    <label className="block text-sm font-medium text-slate-700 mb-3 flex items-center gap-2"><Users className="text-emerald-700" size={18} /> Máximo de contatos</label>
                    <input type="number" min="1" max="50" value={maxContacts} onChange={(e) => setMaxContacts(Math.min(Math.max(parseInt(e.target.value) || 1, 1), 50))} className="w-full p-3 bg-white border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
                    <p className="text-xs text-slate-500 mt-2">Limite de 50 por disparo</p>
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div><h4 className="font-medium text-slate-700 flex items-center gap-2"><Save className="text-emerald-700" size={18} /> Salvar Configurações</h4><p className="text-sm text-slate-500 mt-1">Salva mensagem e configurações de envio</p></div>
                    <button onClick={saveSettings} className="bg-gradient-to-r from-emerald-800 to-emerald-600 text-white font-medium py-3 px-6 rounded-xl shadow-lg flex items-center gap-2"><Save size={18} /> Salvar</button>
                  </div>
                </div>

                <button onClick={() => setActiveTab('sending')} className="w-full bg-gradient-to-r from-emerald-800 to-emerald-600 text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg"><Send size={20} /> Ir para Envio</button>
              </div>
            )}

            {/* Sending */}
            {activeTab === 'sending' && (
              <div className="space-y-6">
                {!canSend && !sending && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-8 text-center">
                    <AlertCircle className="mx-auto text-amber-500 mb-4" size={48} />
                    <h3 className="text-xl font-semibold text-slate-700 mb-2">Nenhum contato disponível</h3>
                    <p className="text-slate-500 mb-4">Todos já foram enviados. Resete o status na aba Contatos.</p>
                    <button onClick={() => setActiveTab('contacts')} className="bg-gradient-to-r from-emerald-800 to-emerald-600 text-white font-medium py-3 px-6 rounded-xl">Ver Contatos</button>
                  </div>
                )}

                {(canSend || sending) && (
                  <>
                    <div className="bg-gradient-to-r from-emerald-800 to-emerald-600 rounded-2xl p-6 text-white shadow-xl">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">Progresso</h3>
                        <div className="text-3xl font-bold">{progress.sent + progress.failed} / {progress.total || (selectedContacts.size > 0 ? selectedContacts.size : filteredContacts.filter(c => c.status !== 'sent').length)}</div>
                      </div>
                      <div className="bg-white/30 rounded-full h-3 mb-4 overflow-hidden">
                        <div className="bg-white rounded-full h-3 transition-all" style={{ width: `${progress.total > 0 ? ((progress.sent + progress.failed) / progress.total) * 100 : 0}%` }} />
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="bg-white/20 rounded-xl p-3 text-center"><div className="text-2xl font-bold">{progress.total || filteredContacts.filter(c => c.status !== 'sent').length}</div><div className="text-xs opacity-90">A enviar</div></div>
                        <div className="bg-white/20 rounded-xl p-3 text-center"><div className="text-2xl font-bold">{progress.sent}</div><div className="text-xs opacity-90">Enviados</div></div>
                        <div className="bg-white/20 rounded-xl p-3 text-center"><div className="text-2xl font-bold">{progress.failed}</div><div className="text-xs opacity-90">Falhas</div></div>
                      </div>
                    </div>

                    {selectedContacts.size > 0 && !sending && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                        <p className="text-emerald-800"><strong>{selectedContacts.size}</strong> contatos selecionados</p>
                        <button onClick={() => setSelectedContacts(new Set())} className="text-emerald-700 hover:text-emerald-800 font-medium text-sm">Limpar seleção</button>
                      </div>
                    )}

                    {filterCategories.length > 0 && !sending && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-blue-800 text-sm">Filtro ativo: {categories.filter(c => filterCategories.includes(c.id)).map(c => c.name).join(', ')}</p>
                      </div>
                    )}

                    <div className="flex gap-4">
                      {!sending ? (
                        <button onClick={startSending} disabled={!message.trim()}
                          className="flex-1 bg-gradient-to-r from-emerald-800 to-emerald-600 hover:from-emerald-900 hover:to-emerald-700 disabled:from-slate-400 disabled:to-slate-500 text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg">
                          <Send size={20} /> Iniciar ({selectedContacts.size > 0 ? selectedContacts.size : filteredContacts.filter(c => c.status !== 'sent').length})
                        </button>
                      ) : (
                        <>
                          <button onClick={togglePause} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2">{paused ? <Play size={20} /> : <Pause size={20} />} {paused ? 'Retomar' : 'Pausar'}</button>
                          <button onClick={stopSending} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-4 rounded-xl flex items-center justify-center gap-2"><X size={20} /> Cancelar</button>
                        </>
                      )}
                    </div>
                  </>
                )}

                <div className="bg-slate-900 rounded-2xl p-6 text-white">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><Zap className="text-amber-400" /> Logs</h3>
                  <div className="space-y-2 max-h-80 overflow-y-auto font-mono text-sm">
                    {logs.length === 0 ? <p className="text-slate-400">Aguardando...</p> : (
                      [...logs].reverse().map((log, i) => (
                        <div key={i} className="flex items-start gap-3 pb-2 border-b border-slate-700">
                          <span className="text-slate-500 text-xs">{log.timestamp}</span>
                          <span className={log.type === 'success' ? 'text-emerald-400' : log.type === 'error' ? 'text-red-400' : log.type === 'warning' ? 'text-amber-400' : 'text-blue-400'}>{log.message}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="bg-white border-t py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">2025 • Desenvolvido por <span className="font-medium text-slate-700">Tokyo Tech</span></p>
        </div>
      </footer>

      <style>{`
        @keyframes slide-in { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .animate-slide-in { animation: slide-in 0.3s ease-out; }
      `}</style>
    </div>
  );
};

// ============ APP PRINCIPAL ============
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [company, setCompany] = useState(null);
  const [token, setToken] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedCompany = localStorage.getItem('company');
    if (savedToken && savedCompany) {
      setToken(savedToken);
      setCompany(JSON.parse(savedCompany));
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleLogin = (company, token) => { setCompany(company); setToken(token); setIsAuthenticated(true); };
  const handleLogout = () => { setIsAuthenticated(false); setCompany(null); setToken(null); };

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><RefreshCw className="animate-spin text-emerald-700" size={32} /></div>;

  if (!isAuthenticated) {
    return showRegister ? <RegisterPage onRegister={handleLogin} onSwitchToLogin={() => setShowRegister(false)} /> : <LoginPage onLogin={handleLogin} onSwitchToRegister={() => setShowRegister(true)} />;
  }

  return <MainApp company={company} token={token} onLogout={handleLogout} />;
};

export default App;
