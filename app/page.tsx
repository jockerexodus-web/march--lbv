'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Home, Search, ShoppingBag, User, Store, Plus, Minus, Trash2,
  MapPin, ChevronRight, ArrowLeft, Star, Clock, TrendingUp,
  CheckCircle2, Package, LogOut, X, Wallet, Bell, Filter, ArrowRight
} from 'lucide-react';

// ---------- TYPES ----------
type Role = 'client' | 'vendeur' | 'admin';
type Categorie = 'poisson' | 'legumes' | 'fruits' | 'epicerie' | 'autre';
type Statut = 'en_attente' | 'confirmee' | 'livree';
type Tab = 'home' | 'recherche' | 'panier' | 'commandes' | 'profil';

interface Profile { id: string; email: string; name: string; role: Role; valide: boolean; boutique?: string; quartier?: string; }
interface Produit { id: string; vendeur_id: string; nom: string; prix: number; categorie: Categorie; quartier: string; photo: string; stock: number; note: number; }
interface LigneCommande { produit: Produit; qte: number; }
interface Commande { id: string; client_id: string; lignes: LigneCommande[]; total: number; statut: Statut; paiement: string; adresse: string; date: string; }

const QUARTIERS = ['Akanda', 'Mont-Bouët', 'Louis', 'Glass', 'Nombakélé', 'Owendo', 'Nzeng-Ayong', 'Lalala'];
const CATEGORIES: { key: Categorie; label: string; emoji: string; color: string }[] = [
  { key: 'poisson', label: 'Poisson', emoji: '🐟', color: 'bg-blue-100 text-blue-700' },
  { key: 'legumes', label: 'Légumes', emoji: '🥬', color: 'bg-emerald-100 text-emerald-700' },
  { key: 'fruits', label: 'Fruits', emoji: '🥭', color: 'bg-orange-100 text-orange-700' },
  { key: 'epicerie', label: 'Épicerie', emoji: '🌾', color: 'bg-amber-100 text-amber-700' },
  { key: 'autre', label: 'Autre', emoji: '📦', color: 'bg-slate-100 text-slate-700' },
];

const SEED_PRODUITS: Produit[] = [
  { id: 'p1', vendeur_id: 'v1', nom: 'Bar frais du jour', prix: 4500, categorie: 'poisson', quartier: 'Mont-Bouët', photo: 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=600', stock: 20, note: 4.8 },
  { id: 'p2', vendeur_id: 'v1', nom: 'Capitaine entier', prix: 7000, categorie: 'poisson', quartier: 'Mont-Bouët', photo: 'https://images.unsplash.com/photo-1544943910-4c1dc44aab44?w=600', stock: 12, note: 4.6 },
  { id: 'p3', vendeur_id: 'v2', nom: 'Manioc frais 5kg', prix: 3000, categorie: 'legumes', quartier: 'Nzeng-Ayong', photo: 'https://images.unsplash.com/photo-1596097635121-14b63b7a0c19?w=600', stock: 30, note: 4.9 },
  { id: 'p4', vendeur_id: 'v2', nom: 'Feuilles de manioc', prix: 1500, categorie: 'legumes', quartier: 'Nzeng-Ayong', photo: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600', stock: 50, note: 4.7 },
  { id: 'p5', vendeur_id: 'v3', nom: 'Mangues mûres 1kg', prix: 2000, categorie: 'fruits', quartier: 'Akanda', photo: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600', stock: 40, note: 4.5 },
  { id: 'p6', vendeur_id: 'v3', nom: 'Ananas pain de sucre', prix: 2500, categorie: 'fruits', quartier: 'Akanda', photo: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600', stock: 25, note: 4.8 },
  { id: 'p7', vendeur_id: 'v1', nom: 'Crevettes roses 500g', prix: 6000, categorie: 'poisson', quartier: 'Mont-Bouët', photo: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=600', stock: 15, note: 5.0 },
  { id: 'p8', vendeur_id: 'v2', nom: 'Riz local 2kg', prix: 3500, categorie: 'epicerie', quartier: 'Nzeng-Ayong', photo: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600', stock: 60, note: 4.4 },
];

const load = <T,>(k: string, fb: T): T => {
  if (typeof window === 'undefined') return fb;
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; }
};
const save = (k: string, v: any) => { if (typeof window !== 'undefined') localStorage.setItem(k, JSON.stringify(v)); };

export default function App() {
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [user, setUser] = useState<Profile | null>(null);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [cart, setCart] = useState<LigneCommande[]>([]);
  const [authScreen, setAuthScreen] = useState<null | 'login' | 'register'>(null);

  useEffect(() => {
    setProfiles(load('lbv_profiles', [
      { id: 'v1', email: 'vendeur1@lbv.ga', name: 'Poissonnerie Nzamba', role: 'vendeur', valide: true, boutique: 'Poissonnerie Nzamba', quartier: 'Mont-Bouët' },
      { id: 'v2', email: 'vendeur2@lbv.ga', name: 'Frais du Jardin', role: 'vendeur', valide: true, boutique: 'Frais du Jardin', quartier: 'Nzeng-Ayong' },
      { id: 'v3', email: 'vendeur3@lbv.ga', name: 'Fruits du Nord', role: 'vendeur', valide: false, boutique: 'Fruits du Nord', quartier: 'Akanda' },
      { id: 'admin1', email: 'admin@lbv.ga', name: 'Admin LBV', role: 'admin', valide: true },
      { id: 'c1', email: 'client@lbv.ga', name: 'Jean Mba', role: 'client', valide: true, quartier: 'Nzeng-Ayong' },
    ]));
    setProduits(load('lbv_produits', SEED_PRODUITS));
    setCommandes(load('lbv_commandes', []));
    setCart(load('lbv_cart', []));
    const uid = load<string | null>('lbv_session', null);
    if (uid) {
      const all = load<Profile[]>('lbv_profiles', []);
      setUser(all.find(p => p.id === uid) || null);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      save('lbv_profiles', profiles); save('lbv_produits', produits);
      save('lbv_commandes', commandes); save('lbv_cart', cart);
      save('lbv_session', user?.id || null);
    }
  }, [profiles, produits, commandes, cart, user, mounted]);

  if (!mounted) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="w-16 h-16 bg-[#0E7C66] rounded-2xl flex items-center justify-center text-white text-2xl font-bold animate-pop">M</div>
    </div>
  );

  const login = (email: string) => {
    const p = profiles.find(x => x.email === email);
    if (p) { setUser(p); setAuthScreen(null); setTab(p.role === 'vendeur' ? 'profil' : 'home'); return true; }
    return false;
  };
  const register = (email: string, name: string, role: Role) => {
    if (profiles.some(p => p.email === email)) return false;
    const newP: Profile = { id: 'u' + Date.now(), email, name, role, valide: role === 'client', boutique: role === 'vendeur' ? name : undefined };
    setProfiles([...profiles, newP]); setUser(newP); setAuthScreen(null); setTab(role === 'vendeur' ? 'profil' : 'home'); return true;
  };
  const logout = () => { setUser(null); setTab('home'); };
  const addToCart = (p: Produit) => {
    setCart(prev => { const ex = prev.find(l => l.produit.id === p.id); return ex ? prev.map(l => l.produit.id === p.id ? { ...l, qte: l.qte + 1 } : l) : [...prev, { produit: p, qte: 1 }]; });
  };
  const passCommande = (adresse: string, paiement: string) => {
    if (!user || cart.length === 0) return;
    const total = cart.reduce((s, l) => s + l.produit.prix * l.qte, 0);
    const newC: Commande = { id: 'c' + Date.now(), client_id: user.id, lignes: cart, total, statut: 'en_attente', paiement, adresse, date: new Date().toISOString() };
    setCommandes([newC, ...commandes]); setCart([]); setTab('commandes');
  };

  const cartCount = cart.reduce((s, l) => s + l.qte, 0);

  if (authScreen) {
    return <AuthScreen mode={authScreen} onLogin={login} onRegister={register} onClose={() => setAuthScreen(null)} onSwitch={setAuthScreen} />;
  }

  return (
    <div className="min-h-screen bg-[#F7F7F9] pb-24">
      {tab === 'home' && <HomeScreen produits={produits} onAdd={addToCart} onOpenAuth={() => setAuthScreen('login')} user={user} />}
      {tab === 'recherche' && <SearchScreen produits={produits} onAdd={addToCart} />}
      {tab === 'panier' && <PanierScreen cart={cart} setCart={setCart} onPasser={passCommande} user={user} onOpenAuth={() => setAuthScreen('login')} />}
      {tab === 'commandes' && <CommandesScreen commandes={user ? commandes.filter(c => c.client_id === user.id) : []} user={user} onOpenAuth={() => setAuthScreen('login')} />}
      {tab === 'profil' && <ProfilScreen user={user} onLogout={logout} onOpenAuth={() => setAuthScreen('login')} produits={produits} setProduits={setProduits} commandes={commandes} profiles={profiles} setProfiles={setProfiles} />}

      <BottomNav tab={tab} setTab={setTab} cartCount={cartCount} user={user} />
    </div>
  );
}

// ---------- BOTTOM NAV ----------
function BottomNav({ tab, setTab, cartCount, user }: any) {
  const items = [
    { key: 'home', icon: Home, label: 'Accueil' },
    { key: 'recherche', icon: Search, label: 'Recherche' },
    { key: 'panier', icon: ShoppingBag, label: 'Panier', badge: cartCount },
    { key: 'commandes', icon: Package, label: 'Commandes' },
    { key: 'profil', icon: User, label: user ? user.name.split(' ')[0] : 'Profil' },
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 max-w-md mx-auto">
      <div className="flex justify-around items-center py-2 px-2">
        {items.map(it => {
          const Icon = it.icon;
          const active = tab === it.key;
          return (
            <button key={it.key} onClick={() => setTab(it.key)} className="flex flex-col items-center gap-0.5 flex-1 py-1.5 relative">
              <div className={`relative p-1.5 rounded-xl transition ${active ? 'bg-emerald-50' : ''}`}>
                <Icon className={`w-5 h-5 transition ${active ? 'text-[#0E7C66]' : 'text-slate-400'}`} strokeWidth={active ? 2.5 : 2} />
                {it.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#FF6B35] text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-pop">{it.badge}</span>
                )}
              </div>
              <span className={`text-[10px] font-semibold ${active ? 'text-[#0E7C66]' : 'text-slate-400'}`}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// ---------- HOME ----------
function HomeScreen({ produits, onAdd, onOpenAuth, user }: any) {
  const [cat, setCat] = useState<string>('');
  const filtered = cat ? produits.filter((p: Produit) => p.categorie === cat) : produits;
  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-white px-5 pt-4 pb-4 sticky top-0 z-30 border-b border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-[#0E7C66] rounded-2xl flex items-center justify-center text-white font-extrabold shadow-lg shadow-emerald-600/30">M</div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Livraison · Libreville</p>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1"><MapPin className="w-3 h-3 text-[#FF6B35]" />{user?.quartier || 'Nzeng-Ayong'}<ChevronRight className="w-3 h-3" /></p>
            </div>
          </div>
          <button onClick={onOpenAuth} className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center"><Bell className="w-5 h-5 text-slate-600" /></button>
        </div>

        {/* Search bar */}
        <button className="w-full flex items-center gap-2.5 px-4 py-3 bg-slate-100 rounded-2xl text-left">
          <Search className="w-4 h-4 text-slate-400" />
          <span className="text-sm text-slate-400 font-medium">Chercher un poisson, un légume...</span>
        </button>
      </div>

      {/* Hero banner */}
      <div className="px-5 pt-5">
        <div className="rounded-3xl overflow-hidden relative bg-gradient-to-br from-[#0E7C66] via-[#0E7C66] to-emerald-800 p-6 shadow-xl shadow-emerald-600/20">
          <div className="relative z-10">
            <span className="chip bg-white/20 text-white mb-3">🔥 Nouveau</span>
            <h2 className="text-white font-extrabold text-xl leading-tight mb-1">Poisson frais<br />du Mont-Bouët</h2>
            <p className="text-emerald-100 text-xs mb-4">Livré en 2h partout à Libreville</p>
            <button className="bg-white text-[#0E7C66] font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1 shadow-lg">Commander <ArrowRight className="w-3 h-3" /></button>
          </div>
          <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full"></div>
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full"></div>
          <div className="absolute right-6 top-8 text-5xl">🐟</div>
        </div>
      </div>

      {/* Categories */}
      <div className="px-5 pt-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base">Catégories</h3>
          <button className="text-xs font-semibold text-[#0E7C66]">Tout voir</button>
        </div>
        <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-5 px-5">
          <button onClick={() => setCat('')} className={`chip ${cat === '' ? 'bg-[#0E7C66] text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
            ✨ Tout
          </button>
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setCat(c.key)} className={`chip ${cat === c.key ? 'bg-[#0E7C66] text-white' : c.color}`}>
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Produits */}
      <div className="px-5 pt-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-bold text-slate-900 text-base">Populaires près de vous</h3>
          <TrendingUp className="w-4 h-4 text-[#FF6B35]" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((p: Produit) => (
            <div key={p.id} className="card animate-slide-up">
              <div className="relative aspect-square">
                <img src={p.photo} alt={p.nom} className="w-full h-full object-cover" />
                <div className="absolute top-2 right-2 bg-white/95 backdrop-blur rounded-full px-2 py-1 flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-[10px] font-bold text-slate-800">{p.note}</span>
                </div>
              </div>
              <div className="p-3">
                <h4 className="font-bold text-sm text-slate-900 truncate">{p.nom}</h4>
                <p className="text-[10px] text-slate-500 flex items-center gap-0.5 mt-0.5 mb-2"><MapPin className="w-2.5 h-2.5" />{p.quartier}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-extrabold text-[#0E7C66] text-sm">{p.prix.toLocaleString()} <span className="text-[10px]">F</span></p>
                  </div>
                  <button onClick={() => onAdd(p)} className="w-8 h-8 bg-[#0E7C66] text-white rounded-xl flex items-center justify-center active:scale-90 transition shadow-md shadow-emerald-600/30">
                    <Plus className="w-4 h-4" strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bandeau vendeurs */}
      <div className="px-5 pt-6 pb-4">
        <div className="rounded-3xl bg-slate-900 p-5 relative overflow-hidden">
          <div className="relative z-10">
            <Store className="w-6 h-6 text-[#FF6B35] mb-2" />
            <h3 className="text-white font-extrabold text-lg leading-tight">Vous êtes vendeur ?</h3>
            <p className="text-slate-400 text-xs mb-3 mt-1">Rejoignez Marché LBV et vendez en ligne.</p>
            <button onClick={onOpenAuth} className="bg-[#FF6B35] text-white text-xs font-bold px-4 py-2 rounded-xl">Devenir vendeur</button>
          </div>
          <div className="absolute -right-6 -bottom-6 text-7xl opacity-20">🏪</div>
        </div>
      </div>
    </div>
  );
}

// ---------- SEARCH ----------
function SearchScreen({ produits, onAdd }: any) {
  const [q, setQ] = useState('');
  const [quartier, setQuartier] = useState('');
  const [maxPrix, setMaxPrix] = useState(10000);
  const [showFilter, setShowFilter] = useState(false);

  const filtered = useMemo(() => produits.filter((p: Produit) =>
    (!q || p.nom.toLowerCase().includes(q.toLowerCase())) &&
    (!quartier || p.quartier === quartier) &&
    p.prix <= maxPrix
  ), [produits, q, quartier, maxPrix]);

  return (
    <div className="animate-fade-in">
      <div className="bg-white px-5 pt-4 pb-4 sticky top-0 z-30 border-b border-slate-100">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher..." className="input pl-11" />
          </div>
          <button onClick={() => setShowFilter(!showFilter)} className={`w-12 h-12 rounded-2xl flex items-center justify-center ${showFilter ? 'bg-[#0E7C66] text-white' : 'bg-slate-100 text-slate-700'}`}>
            <Filter className="w-5 h-5" />
          </button>
        </div>
        {showFilter && (
          <div className="space-y-3 pt-2 animate-slide-up">
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1.5 block">Quartier</label>
              <select value={quartier} onChange={e => setQuartier(e.target.value)} className="input">
                <option value="">Tous les quartiers</option>
                {QUARTIERS.map(q => <option key={q}>{q}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1.5 block">Prix max : {maxPrix.toLocaleString()} FCFA</label>
              <input type="range" min={500} max={10000} step={500} value={maxPrix} onChange={e => setMaxPrix(+e.target.value)} className="w-full accent-[#0E7C66]" />
            </div>
          </div>
        )}
      </div>

      <div className="px-5 py-4">
        <p className="text-xs text-slate-500 font-semibold mb-3">{filtered.length} résultat(s)</p>
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((p: Produit) => (
            <div key={p.id} className="card animate-slide-up">
              <img src={p.photo} alt={p.nom} className="w-full aspect-square object-cover" />
              <div className="p-3">
                <h4 className="font-bold text-sm text-slate-900 truncate">{p.nom}</h4>
                <p className="text-[10px] text-slate-500 flex items-center gap-0.5 mb-2"><MapPin className="w-2.5 h-2.5" />{p.quartier}</p>
                <div className="flex items-center justify-between">
                  <p className="font-extrabold text-[#0E7C66] text-sm">{p.prix.toLocaleString()} F</p>
                  <button onClick={() => onAdd(p)} className="w-7 h-7 bg-[#0E7C66] text-white rounded-lg flex items-center justify-center active:scale-90 transition">
                    <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- PANIER ----------
function PanierScreen({ cart, setCart, onPasser, user, onOpenAuth }: any) {
  const [adresse, setAdresse] = useState('');
  const [paiement, setPaiement] = useState('airtel');
  const [checkout, setCheckout] = useState(false);
  const total = cart.reduce((s: number, l: LigneCommande) => s + l.produit.prix * l.qte, 0);
  const frais = cart.length > 0 ? 500 : 0;
  const updateQte = (id: string, d: number) => setCart(cart.map((l: LigneCommande) => l.produit.id === id ? { ...l, qte: Math.max(0, l.qte + d) } : l).filter((l: LigneCommande) => l.qte > 0));

  if (!user) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-8 text-center">
      <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mb-4"><ShoppingBag className="w-10 h-10 text-[#0E7C66]" /></div>
      <h2 className="text-lg font-extrabold text-slate-900 mb-1">Connectez-vous</h2>
      <p className="text-sm text-slate-500 mb-6">Pour voir votre panier et commander</p>
      <button onClick={onOpenAuth} className="btn-primary w-full max-w-xs">Se connecter</button>
    </div>
  );

  if (cart.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-8 text-center">
      <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-4"><ShoppingBag className="w-10 h-10 text-slate-400" /></div>
      <h2 className="text-lg font-extrabold text-slate-900 mb-1">Panier vide</h2>
      <p className="text-sm text-slate-500">Ajoutez des produits pour commencer</p>
    </div>
  );

  if (checkout) return (
    <div className="animate-slide-up pb-4">
      <div className="bg-white px-5 pt-4 pb-4 sticky top-0 z-30 border-b border-slate-100 flex items-center gap-3">
        <button onClick={() => setCheckout(false)} className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></button>
        <h2 className="font-extrabold text-slate-900">Finaliser</h2>
      </div>
      <div className="p-5 space-y-4">
        <div className="bg-white rounded-3xl p-4 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2"><MapPin className="w-4 h-4 text-[#FF6B35]" />Livraison</h3>
          <input value={adresse} onChange={e => setAdresse(e.target.value)} placeholder="Ex : Nzeng-Ayong, rue 12" className="input" />
        </div>
        <div className="bg-white rounded-3xl p-4 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2"><Wallet className="w-4 h-4 text-[#0E7C66]" />Paiement</h3>
          {[
            { k: 'airtel', l: 'Airtel Money', c: 'bg-red-500', e: '📱' },
            { k: 'moov', l: 'Moov Money', c: 'bg-blue-500', e: '📱' },
            { k: 'cash', l: 'Cash à la livraison', c: 'bg-emerald-500', e: '💵' },
          ].map(o => (
            <button key={o.k} onClick={() => setPaiement(o.k)} className={`w-full flex items-center gap-3 p-3 rounded-2xl border-2 transition ${paiement === o.k ? 'border-[#0E7C66] bg-emerald-50' : 'border-slate-200'}`}>
              <div className={`w-10 h-10 ${o.c} rounded-xl flex items-center justify-center text-xl`}>{o.e}</div>
              <span className="font-bold text-sm text-slate-900 flex-1 text-left">{o.l}</span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paiement === o.k ? 'border-[#0E7C66] bg-[#0E7C66]' : 'border-slate-300'}`}>
                {paiement === o.k && <CheckCircle2 className="w-4 h-4 text-white" />}
              </div>
            </button>
          ))}
        </div>
        <div className="bg-white rounded-3xl p-4 space-y-2">
          <div className="flex justify-between text-sm"><span className="text-slate-500">Sous-total</span><span className="font-semibold">{total.toLocaleString()} F</span></div>
          <div className="flex justify-between text-sm"><span className="text-slate-500">Livraison</span><span className="font-semibold">{frais} F</span></div>
          <div className="flex justify-between text-base font-extrabold pt-2 border-t border-slate-100"><span>Total</span><span className="text-[#0E7C66]">{(total + frais).toLocaleString()} F</span></div>
        </div>
        <button onClick={() => { if (!adresse) return alert('Adresse requise'); onPasser(adresse, paiement); }} className="btn-primary w-full">Confirmer la commande</button>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in pb-4">
      <div className="bg-white px-5 pt-4 pb-4 sticky top-0 z-30 border-b border-slate-100">
        <h2 className="font-extrabold text-slate-900 text-lg">Mon panier ({cart.length})</h2>
      </div>
      <div className="p-5 space-y-3">
        {cart.map((l: LigneCommande) => (
          <div key={l.produit.id} className="bg-white rounded-2xl p-3 flex gap-3 items-center animate-slide-up">
            <img src={l.produit.photo} alt="" className="w-16 h-16 rounded-xl object-cover" />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-sm text-slate-900 truncate">{l.produit.nom}</h4>
              <p className="text-xs text-[#0E7C66] font-bold mt-0.5">{l.produit.prix.toLocaleString()} F</p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => updateQte(l.produit.id, -1)} className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center active:scale-90"><Minus className="w-3 h-3" /></button>
              <span className="w-6 text-center text-sm font-bold">{l.qte}</span>
              <button onClick={() => updateQte(l.produit.id, 1)} className="w-7 h-7 bg-[#0E7C66] text-white rounded-lg flex items-center justify-center active:scale-90"><Plus className="w-3 h-3" /></button>
            </div>
          </div>
        ))}
      </div>
      <div className="fixed bottom-20 left-0 right-0 max-w-md mx-auto px-5">
        <div className="bg-white rounded-3xl p-4 shadow-2xl shadow-slate-900/10 border border-slate-100">
          <div className="flex justify-between mb-3">
            <span className="text-sm text-slate-500 font-semibold">Total</span>
            <span className="text-lg font-extrabold text-[#0E7C66]">{(total + frais).toLocaleString()} F</span>
          </div>
          <button onClick={() => setCheckout(true)} className="btn-primary w-full">Commander</button>
        </div>
      </div>
    </div>
  );
}

// ---------- COMMANDES ----------
function CommandesScreen({ commandes, user, onOpenAuth }: any) {
  if (!user) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-8 text-center">
      <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-4"><Package className="w-10 h-10 text-slate-400" /></div>
      <p className="text-sm text-slate-500 mb-6">Connectez-vous pour voir vos commandes</p>
      <button onClick={onOpenAuth} className="btn-primary w-full max-w-xs">Se connecter</button>
    </div>
  );

  if (commandes.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-8 text-center">
      <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mb-4"><Package className="w-10 h-10 text-slate-400" /></div>
      <h2 className="text-lg font-extrabold text-slate-900 mb-1">Aucune commande</h2>
      <p className="text-sm text-slate-500">Vos commandes apparaîtront ici</p>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <div className="bg-white px-5 pt-4 pb-4 sticky top-0 z-30 border-b border-slate-100">
        <h2 className="font-extrabold text-slate-900 text-lg">Mes commandes</h2>
      </div>
      <div className="p-5 space-y-3">
        {commandes.map((c: Commande) => (
          <div key={c.id} className="bg-white rounded-2xl p-4 animate-slide-up">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Commande</p>
                <p className="text-sm font-extrabold text-slate-900">#{c.id.slice(-6)}</p>
                <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5"><Clock className="w-2.5 h-2.5" />{new Date(c.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <StatutBadge statut={c.statut} />
            </div>
            <div className="space-y-1.5 mb-3">
              {c.lignes.map((l, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-slate-600">{l.qte}× {l.produit.nom}</span>
                  <span className="font-semibold text-slate-900">{(l.produit.prix * l.qte).toLocaleString()} F</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{c.adresse}</span>
              <span className="font-extrabold text-[#0E7C66] text-sm">{c.total.toLocaleString()} F</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- PROFIL (dashboards intégrés) ----------
function ProfilScreen({ user, onLogout, onOpenAuth, produits, setProduits, commandes, profiles, setProfiles }: any) {
  if (!user) return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-8 text-center">
      <div className="w-24 h-24 bg-emerald-50 rounded-3xl flex items-center justify-center mb-5"><User className="w-12 h-12 text-[#0E7C66]" /></div>
      <h2 className="text-xl font-extrabold text-slate-900 mb-1">Bienvenue</h2>
      <p className="text-sm text-slate-500 mb-6">Connectez-vous pour accéder à votre compte</p>
      <button onClick={onOpenAuth} className="btn-primary w-full max-w-xs">Se connecter / S'inscrire</button>
      <div className="mt-8 text-xs text-slate-400">Marché LBV · 2026/2027 · Tchatchibara Dev</div>
    </div>
  );

  if (user.role === 'client') return <ClientProfile user={user} onLogout={onLogout} commandes={commandes.filter((c: Commande) => c.client_id === user.id)} />;
  if (user.role === 'vendeur') return <VendeurProfile user={user} onLogout={onLogout} produits={produits} setProduits={setProduits} commandes={commandes} />;
  return <AdminProfile user={user} onLogout={onLogout} profiles={profiles} setProfiles={setProfiles} commandes={commandes} produits={produits} />;
}

function ClientProfile({ user, onLogout, commandes }: any) {
  const total = commandes.reduce((s: number, c: Commande) => s + c.total, 0);
  return (
    <div className="animate-fade-in pb-4">
      <div className="bg-gradient-to-br from-[#0E7C66] to-emerald-800 px-5 pt-6 pb-8 text-white">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-xl font-extrabold">{user.name[0]}</div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">Client</p>
            <h2 className="text-lg font-extrabold">{user.name}</h2>
            <p className="text-xs text-emerald-200">{user.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 backdrop-blur rounded-2xl p-3">
            <p className="text-[10px] text-emerald-200 uppercase font-bold">Commandes</p>
            <p className="text-xl font-extrabold">{commandes.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur rounded-2xl p-3">
            <p className="text-[10px] text-emerald-200 uppercase font-bold">Total dépensé</p>
            <p className="text-xl font-extrabold">{total.toLocaleString()} F</p>
          </div>
        </div>
      </div>
      <div className="p-5 space-y-3">
        <ProfileMenuItem icon={Package} label="Mes commandes" value={`${commandes.length}`} />
        <ProfileMenuItem icon={MapPin} label="Adresse de livraison" value={user.quartier || 'Non définie'} />
        <button onClick={onLogout} className="w-full bg-red-50 text-red-600 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.97] transition">
          <LogOut className="w-4 h-4" />Se déconnecter
        </button>
      </div>
    </div>
  );
}

function VendeurProfile({ user, onLogout, produits, setProduits, commandes }: any) {
  const mesProduits = produits.filter((p: Produit) => p.vendeur_id === user.id);
  const mesCommandes = commandes.filter((c: Commande) => c.lignes.some(l => l.produit.vendeur_id === user.id));
  const revenus = mesCommandes.reduce((s: number, c: Commande) => s + c.lignes.filter(l => l.produit.vendeur_id === user.id).reduce((a, l) => a + l.produit.prix * l.qte, 0), 0);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ nom: '', prix: 0, categorie: 'poisson' as Categorie, quartier: QUARTIERS[0], photo: '', stock: 10 });

  const add = () => {
    if (!form.nom || !form.prix) return;
    const np: Produit = { id: 'p' + Date.now(), vendeur_id: user.id, nom: form.nom, prix: +form.prix, categorie: form.categorie, quartier: form.quartier, photo: form.photo || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600', stock: +form.stock, note: 4.5 };
    setProduits([np, ...produits]); setModal(false);
    setForm({ nom: '', prix: 0, categorie: 'poisson', quartier: QUARTIERS[0], photo: '', stock: 10 });
  };

  return (
    <div className="animate-fade-in pb-4">
      <div className="bg-gradient-to-br from-[#FF6B35] to-orange-600 px-5 pt-6 pb-8 text-white">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-xl font-extrabold">🏪</div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-orange-100 font-bold">Vendeur</p>
            <h2 className="text-lg font-extrabold">{user.boutique || user.name}</h2>
            <p className="text-xs text-orange-100 flex items-center gap-1">{user.valide ? <><CheckCircle2 className="w-3 h-3" />Validé</> : <>⏳ En attente</>}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white/10 backdrop-blur rounded-2xl p-2.5 text-center"><p className="text-[9px] text-orange-100 uppercase font-bold">Produits</p><p className="text-lg font-extrabold">{mesProduits.length}</p></div>
          <div className="bg-white/10 backdrop-blur rounded-2xl p-2.5 text-center"><p className="text-[9px] text-orange-100 uppercase font-bold">Commandes</p><p className="text-lg font-extrabold">{mesCommandes.length}</p></div>
          <div className="bg-white/10 backdrop-blur rounded-2xl p-2.5 text-center"><p className="text-[9px] text-orange-100 uppercase font-bold">Revenus</p><p className="text-[11px] font-extrabold mt-1">{revenus.toLocaleString()} F</p></div>
        </div>
      </div>
      <div className="p-5 space-y-3">
        <button onClick={() => setModal(true)} className="btn-secondary w-full flex items-center justify-center gap-2"><Plus className="w-4 h-4" />Ajouter un produit</button>
        <h3 className="font-bold text-sm text-slate-900 pt-2">Mes produits ({mesProduits.length})</h3>
        <div className="space-y-2">
          {mesProduits.map((p: Produit) => (
            <div key={p.id} className="bg-white rounded-2xl p-3 flex gap-3 items-center">
              <img src={p.photo} alt="" className="w-14 h-14 rounded-xl object-cover" />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-slate-900 truncate">{p.nom}</h4>
                <p className="text-xs text-[#0E7C66] font-bold">{p.prix.toLocaleString()} F · stock {p.stock}</p>
              </div>
              <button onClick={() => { if (confirm('Supprimer ?')) setProduits(produits.filter((x: Produit) => x.id !== p.id)); }} className="w-9 h-9 bg-red-50 text-red-600 rounded-xl flex items-center justify-center active:scale-90"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <h3 className="font-bold text-sm text-slate-900 pt-2">Commandes reçues</h3>
        {mesCommandes.length === 0 && <p className="text-xs text-slate-500">Aucune commande.</p>}
        {mesCommandes.map((c: Commande) => (
          <div key={c.id} className="bg-white rounded-2xl p-3">
            <div className="flex justify-between mb-1.5"><span className="text-xs font-mono text-slate-400">#{c.id.slice(-6)}</span><StatutBadge statut={c.statut} /></div>
            {c.lignes.filter(l => l.produit.vendeur_id === user.id).map((l, i) => <p key={i} className="text-xs text-slate-600">{l.qte}× {l.produit.nom} — {(l.produit.prix * l.qte).toLocaleString()} F</p>)}
          </div>
        ))}
        <button onClick={onLogout} className="w-full bg-red-50 text-red-600 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 mt-4 active:scale-[0.97] transition"><LogOut className="w-4 h-4" />Se déconnecter</button>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end justify-center max-w-md mx-auto" onClick={() => setModal(false)}>
          <div className="bg-white w-full rounded-t-3xl p-5 animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4"><h3 className="font-extrabold text-lg">Nouveau produit</h3><button onClick={() => setModal(false)}><X className="w-5 h-5 text-slate-400" /></button></div>
            <div className="space-y-2.5">
              <input placeholder="Nom du produit" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} className="input" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="Prix FCFA" value={form.prix || ''} onChange={e => setForm({ ...form, prix: +e.target.value })} className="input" />
                <input type="number" placeholder="Stock" value={form.stock} onChange={e => setForm({ ...form, stock: +e.target.value })} className="input" />
              </div>
              <select value={form.categorie} onChange={e => setForm({ ...form, categorie: e.target.value as Categorie })} className="input">
                {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
              </select>
              <select value={form.quartier} onChange={e => setForm({ ...form, quartier: e.target.value })} className="input">
                {QUARTIERS.map(q => <option key={q}>{q}</option>)}
              </select>
              <input placeholder="URL photo (optionnel)" value={form.photo} onChange={e => setForm({ ...form, photo: e.target.value })} className="input" />
              <button onClick={add} className="btn-secondary w-full mt-2">Ajouter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminProfile({ user, onLogout, profiles, setProfiles, commandes, produits }: any) {
  const enAttente = profiles.filter((p: Profile) => p.role === 'vendeur' && !p.valide);
  const ventesJour = commandes.filter((c: Commande) => new Date(c.date).toDateString() === new Date().toDateString()).reduce((s: number, c: Commande) => s + c.total, 0);
  const topProduits = useMemo(() => {
    const m: Record<string, { nom: string; qte: number }> = {};
    commandes.forEach((c: Commande) => c.lignes.forEach(l => { if (!m[l.produit.id]) m[l.produit.id] = { nom: l.produit.nom, qte: 0 }; m[l.produit.id].qte += l.qte; }));
    return Object.values(m).sort((a, b) => b.qte - a.qte).slice(0, 5);
  }, [commandes]);

  return (
    <div className="animate-fade-in pb-4">
      <div className="bg-gradient-to-br from-slate-900 to-slate-700 px-5 pt-6 pb-8 text-white">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-xl font-extrabold">⚡</div>
          <div><p className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">Administrateur</p><h2 className="text-lg font-extrabold">{user.name}</h2></div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white/10 backdrop-blur rounded-2xl p-2.5 text-center"><p className="text-[9px] text-slate-300 uppercase font-bold">Ventes jour</p><p className="text-[11px] font-extrabold mt-1">{ventesJour.toLocaleString()} F</p></div>
          <div className="bg-white/10 backdrop-blur rounded-2xl p-2.5 text-center"><p className="text-[9px] text-slate-300 uppercase font-bold">Commandes</p><p className="text-lg font-extrabold">{commandes.length}</p></div>
          <div className="bg-white/10 backdrop-blur rounded-2xl p-2.5 text-center"><p className="text-[9px] text-slate-300 uppercase font-bold">En attente</p><p className="text-lg font-extrabold">{enAttente.length}</p></div>
        </div>
      </div>
      <div className="p-5 space-y-3">
        <div className="bg-white rounded-2xl p-4">
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Store className="w-4 h-4 text-[#FF6B35]" />Vendeurs en attente ({enAttente.length})</h3>
          {enAttente.length === 0 && <p className="text-xs text-slate-500">Aucune demande.</p>}
          {enAttente.map((v: Profile) => (
            <div key={v.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
              <div><p className="text-xs font-bold text-slate-900">{v.boutique}</p><p className="text-[10px] text-slate-500">{v.email}</p></div>
              <button onClick={() => setProfiles(profiles.map((p: Profile) => p.id === v.id ? { ...p, valide: true } : p))} className="bg-[#0E7C66] text-white text-[10px] font-bold px-3 py-1.5 rounded-lg active:scale-95">Valider</button>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl p-4">
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-[#0E7C66]" />Top 5 produits</h3>
          {topProduits.length === 0 && <p className="text-xs text-slate-500">Pas encore de ventes.</p>}
          {topProduits.map((p, i) => (
            <div key={i} className="flex justify-between py-2 border-b border-slate-100 last:border-0 text-xs">
              <span className="font-semibold text-slate-900">{i + 1}. {p.nom}</span>
              <span className="font-bold text-[#0E7C66]">{p.qte} vendus</span>
            </div>
          ))}
        </div>
        <button onClick={onLogout} className="w-full bg-red-50 text-red-600 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-[0.97] transition"><LogOut className="w-4 h-4" />Se déconnecter</button>
      </div>
    </div>
  );
}

// ---------- AUTH ----------
function AuthScreen({ mode, onLogin, onRegister, onClose, onSwitch }: any) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('client');
  const [err, setErr] = useState('');

  const demoAccounts = [
    { e: 'client@lbv.ga', l: 'Client', c: 'bg-emerald-100 text-emerald-700' },
    { e: 'vendeur1@lbv.ga', l: 'Vendeur', c: 'bg-orange-100 text-orange-700' },
    { e: 'admin@lbv.ga', l: 'Admin', c: 'bg-slate-200 text-slate-700' },
  ];

  return (
    <div className="min-h-screen bg-white animate-fade-in">
      <div className="max-w-md mx-auto">
        <div className="px-5 pt-4">
          <button onClick={onClose} className="w-10 h-10 bg-slate-100 rounded-2xl flex items-center justify-center"><X className="w-5 h-5" /></button>
        </div>
        <div className="px-6 pt-8">
          <div className="w-16 h-16 bg-[#0E7C66] rounded-3xl flex items-center justify-center text-white font-extrabold text-2xl mb-5 shadow-lg shadow-emerald-600/30">M</div>
          <h1 className="text-2xl font-extrabold text-slate-900 mb-1">{mode === 'login' ? 'Bon retour 👋' : 'Bienvenue !'}</h1>
          <p className="text-sm text-slate-500 mb-7">{mode === 'login' ? 'Connectez-vous pour continuer' : 'Créez votre compte Marché LBV'}</p>

          <div className="space-y-2.5">
            {mode === 'register' && <input value={name} onChange={e => setName(e.target.value)} placeholder="Nom / Boutique" className="input" />}
            <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="input" />
            <input type="password" placeholder="Mot de passe" className="input" />

            {mode === 'register' && (
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1.5 block">Je suis</label>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setRole('client')} className={`p-3 rounded-2xl border-2 text-sm font-bold transition ${role === 'client' ? 'border-[#0E7C66] bg-emerald-50 text-[#0E7C66]' : 'border-slate-200 text-slate-600'}`}>🛒 Client</button>
                  <button onClick={() => setRole('vendeur')} className={`p-3 rounded-2xl border-2 text-sm font-bold transition ${role === 'vendeur' ? 'border-[#0E7C66] bg-emerald-50 text-[#0E7C66]' : 'border-slate-200 text-slate-600'}`}>🏪 Vendeur</button>
                </div>
              </div>
            )}

            {err && <p className="text-red-600 text-xs font-semibold">{err}</p>}

            <button
              onClick={() => {
                if (mode === 'login') { if (!onLogin(email)) setErr('Compte introuvable. Essayez un compte démo.'); }
                else { if (!email || !name) return setErr('Remplissez tous les champs'); if (!onRegister(email, name, role)) setErr('Email déjà utilisé'); }
              }}
              className="btn-primary w-full"
            >
              {mode === 'login' ? 'Se connecter' : "S'inscrire"}
            </button>
          </div>

          {mode === 'login' && (
            <div className="mt-6">
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2">Comptes démo</p>
              <div className="grid grid-cols-3 gap-2">
                {demoAccounts.map(a => (
                  <button key={a.e} onClick={() => setEmail(a.e)} className={`${a.c} rounded-2xl p-2.5 text-[10px] font-bold active:scale-95 transition`}>{a.l}</button>
                ))}
              </div>
            </div>
          )}

          <p className="text-center text-xs text-slate-500 mt-6">
            {mode === 'login' ? 'Pas de compte ? ' : 'Déjà inscrit ? '}
            <button onClick={() => onSwitch(mode === 'login' ? 'register' : 'login')} className="text-[#0E7C66] font-bold">
              {mode === 'login' ? "S'inscrire" : 'Se connecter'}
            </button>
          </p>

          <div className="text-center text-[10px] text-slate-400 mt-10 pb-8">Marché LBV · Tchatchibara Dev · 2026/2027</div>
        </div>
      </div>
    </div>
  );
}

// ---------- UI BITS ----------
function StatutBadge({ statut }: { statut: Statut }) {
  const map = {
    en_attente: { bg: 'bg-amber-100 text-amber-700', l: 'En attente' },
    confirmee: { bg: 'bg-blue-100 text-blue-700', l: 'Confirmée' },
    livree: { bg: 'bg-emerald-100 text-emerald-700', l: 'Livrée' },
  };
  return <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${map[statut].bg}`}>{map[statut].l}</span>;
}

function ProfileMenuItem({ icon: Icon, label, value }: any) {
  return (
    <div className="bg-white rounded-2xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center"><Icon className="w-5 h-5 text-slate-600" /></div>
      <span className="flex-1 text-sm font-semibold text-slate-900">{label}</span>
      <span className="text-xs text-slate-500">{value}</span>
      <ChevronRight className="w-4 h-4 text-slate-300" />
    </div>
  );
}
