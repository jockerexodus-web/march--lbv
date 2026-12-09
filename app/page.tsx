'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  ShoppingCart, Store, User, Search, MapPin, Plus, Trash2,
  CheckCircle2, X, Package, TrendingUp, LogOut, Minus
} from 'lucide-react';

// ---------- TYPES ----------
type Role = 'client' | 'vendeur' | 'admin';
type Categorie = 'poisson' | 'legumes' | 'fruits' | 'epicerie' | 'autre';
type Statut = 'en_attente' | 'confirmee' | 'livree';

interface Profile { id: string; email: string; name: string; role: Role; valide: boolean; boutique?: string; }
interface Produit { id: string; vendeur_id: string; nom: string; prix: number; categorie: Categorie; quartier: string; photo: string; stock: number; }
interface LigneCommande { produit: Produit; qte: number; }
interface Commande { id: string; client_id: string; lignes: LigneCommande[]; total: number; statut: Statut; paiement: 'airtel' | 'moov' | 'cash'; adresse: string; date: string; }

// ---------- SEED ----------
const QUARTIERS = ['Akanda', 'Mont-Bouët', 'Louis', 'Glass', 'Nombakélé', 'Owendo', 'Nzeng-Ayong', 'Lalala'];
const CATEGORIES: { key: Categorie; label: string; emoji: string }[] = [
  { key: 'poisson', label: 'Poisson', emoji: '🐟' },
  { key: 'legumes', label: 'Légumes', emoji: '🥬' },
  { key: 'fruits', label: 'Fruits', emoji: '🥭' },
  { key: 'epicerie', label: 'Épicerie', emoji: '🌾' },
  { key: 'autre', label: 'Autre', emoji: '📦' },
];

const SEED_PRODUITS: Produit[] = [
  { id: 'p1', vendeur_id: 'v1', nom: 'Bar frais du jour', prix: 4500, categorie: 'poisson', quartier: 'Mont-Bouët', photo: 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=500', stock: 20 },
  { id: 'p2', vendeur_id: 'v1', nom: 'Capitaine entier', prix: 7000, categorie: 'poisson', quartier: 'Mont-Bouët', photo: 'https://images.unsplash.com/photo-1544943910-4c1dc44aab44?w=500', stock: 12 },
  { id: 'p3', vendeur_id: 'v2', nom: 'Manioc frais (5kg)', prix: 3000, categorie: 'legumes', quartier: 'Nzeng-Ayong', photo: 'https://images.unsplash.com/photo-1596097635121-14b63b7a0c19?w=500', stock: 30 },
  { id: 'p4', vendeur_id: 'v2', nom: 'Feuilles de manioc', prix: 1500, categorie: 'legumes', quartier: 'Nzeng-Ayong', photo: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500', stock: 50 },
  { id: 'p5', vendeur_id: 'v3', nom: 'Mangues mûres (1kg)', prix: 2000, categorie: 'fruits', quartier: 'Akanda', photo: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=500', stock: 40 },
  { id: 'p6', vendeur_id: 'v3', nom: 'Ananas pain de sucre', prix: 2500, categorie: 'fruits', quartier: 'Akanda', photo: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=500', stock: 25 },
  { id: 'p7', vendeur_id: 'v1', nom: 'Crevettes roses (500g)', prix: 6000, categorie: 'poisson', quartier: 'Mont-Bouët', photo: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=500', stock: 15 },
  { id: 'p8', vendeur_id: 'v2', nom: 'Riz local (2kg)', prix: 3500, categorie: 'epicerie', quartier: 'Nzeng-Ayong', photo: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500', stock: 60 },
];

// ---------- STORAGE HELPERS ----------
const load = <T,>(k: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const save = (k: string, v: any) => { if (typeof window !== 'undefined') localStorage.setItem(k, JSON.stringify(v)); };

// ---------- APP ----------
export default function App() {
  const [mounted, setMounted] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [cart, setCart] = useState<LigneCommande[]>([]);
  const [route, setRoute] = useState<'home' | 'produits' | 'login' | 'register' | 'vendeur' | 'panier' | 'commandes' | 'admin'>('home');

  useEffect(() => {
    setProfiles(load('lbv_profiles', [
      { id: 'v1', email: 'vendeur1@lbv.ga', name: 'Poissonnerie Nzamba', role: 'vendeur', valide: true, boutique: 'Poissonnerie Nzamba' },
      { id: 'v2', email: 'vendeur2@lbv.ga', name: 'Maraîcher Akanda', role: 'vendeur', valide: true, boutique: 'Frais du Jardin' },
      { id: 'v3', email: 'vendeur3@lbv.ga', name: 'Fruits du Nord', role: 'vendeur', valide: false, boutique: 'Fruits du Nord' },
      { id: 'admin1', email: 'admin@lbv.ga', name: 'Admin LBV', role: 'admin', valide: true },
    ]));
    setProduits(load('lbv_produits', SEED_PRODUITS));
    setCommandes(load('lbv_commandes', []));
    setCart(load('lbv_cart', []));
    const uid = load<string | null>('lbv_session', null);
    if (uid) {
      const all = load<Profile[]>('lbv_profiles', []);
      setCurrentUser(all.find(p => p.id === uid) || null);
    }
    setMounted(true);
  }, []);

  useEffect(() => { if (mounted) { save('lbv_profiles', profiles); save('lbv_produits', produits); save('lbv_commandes', commandes); save('lbv_cart', cart); save('lbv_session', currentUser?.id || null); } }, [profiles, produits, commandes, cart, currentUser, mounted]);

  if (!mounted) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;

  // ---------- ACTIONS ----------
  const login = (email: string) => {
    const p = profiles.find(x => x.email === email);
    if (p) { setCurrentUser(p); setRoute(p.role === 'vendeur' ? 'vendeur' : p.role === 'admin' ? 'admin' : 'produits'); return true; }
    return false;
  };
  const register = (email: string, name: string, role: Role) => {
    if (profiles.some(p => p.email === email)) return false;
    const newP: Profile = { id: 'u' + Date.now(), email, name, role, valide: role === 'client', boutique: role === 'vendeur' ? name : undefined };
    setProfiles([...profiles, newP]); setCurrentUser(newP); setRoute(role === 'vendeur' ? 'vendeur' : 'produits'); return true;
  };
  const logout = () => { setCurrentUser(null); setRoute('home'); };
  const addToCart = (p: Produit) => {
    setCart(prev => { const ex = prev.find(l => l.produit.id === p.id); return ex ? prev.map(l => l.produit.id === p.id ? { ...l, qte: l.qte + 1 } : l) : [...prev, { produit: p, qte: 1 }]; });
  };
  const passCommande = (adresse: string, paiement: 'airtel' | 'moov' | 'cash') => {
    if (!currentUser || cart.length === 0) return;
    const total = cart.reduce((s, l) => s + l.produit.prix * l.qte, 0);
    const newC: Commande = { id: 'c' + Date.now(), client_id: currentUser.id, lignes: cart, total, statut: 'en_attente', paiement, adresse, date: new Date().toISOString() };
    setCommandes([newC, ...commandes]); setCart([]); setRoute('commandes');
  };

  const cartCount = cart.reduce((s, l) => s + l.qte, 0);

  // ---------- NAV ----------
  return (
    <div>
      <Navbar user={currentUser} cartCount={cartCount} onNav={setRoute} onLogout={logout} />
      <main className="min-h-[70vh]">
        {route === 'home' && <Home onNav={setRoute} produits={produits} onAdd={addToCart} />}
        {route === 'produits' && <ProduitsPage produits={produits} onAdd={addToCart} />}
        {route === 'login' && <LoginPage onLogin={login} onNav={setRoute} />}
        {route === 'register' && <RegisterPage onRegister={register} onNav={setRoute} />}
        {route === 'vendeur' && currentUser?.role === 'vendeur' && <VendeurDash user={currentUser} produits={produits} setProduits={setProduits} commandes={commandes} setCommandes={setCommandes} />}
        {route === 'panier' && currentUser?.role === 'client' && <PanierPage cart={cart} setCart={setCart} onPasser={passCommande} />}
        {route === 'commandes' && currentUser && <CommandesPage commandes={commandes.filter(c => c.client_id === currentUser.id)} />}
        {route === 'admin' && currentUser?.role === 'admin' && <AdminDash profiles={profiles} setProfiles={setProfiles} commandes={commandes} produits={produits} />}
        {(route === 'panier' && currentUser?.role !== 'client') && <div className="max-w-md mx-auto p-8 text-center">Connectez-vous en tant que client.</div>}
        {(route === 'vendeur' && currentUser?.role !== 'vendeur') && <div className="max-w-md mx-auto p-8 text-center">Accès réservé aux vendeurs.</div>}
        {(route === 'admin' && currentUser?.role !== 'admin') && <div className="max-w-md mx-auto p-8 text-center">Accès réservé à l'admin.</div>}
      </main>
      <Footer />
    </div>
  );
}

// ---------- NAVBAR ----------
function Navbar({ user, cartCount, onNav, onLogout }: any) {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <button onClick={() => onNav('home')} className="flex items-center gap-2">
          <div className="w-10 h-10 bg-emerald-700 rounded-lg flex items-center justify-center text-white font-bold">M</div>
          <div className="text-left">
            <h1 className="font-bold text-lg leading-none">Marché LBV</h1>
            <p className="text-xs text-gray-500">Produits locaux · Libreville</p>
          </div>
        </button>
        <nav className="flex items-center gap-2 flex-wrap">
          <button onClick={() => onNav('produits')} className="btn-ghost">Produits</button>
          {!user ? (
            <>
              <button onClick={() => onNav('login')} className="btn-ghost">Connexion</button>
              <button onClick={() => onNav('register')} className="btn-primary">S'inscrire</button>
            </>
          ) : (
            <>
              <span className="hidden sm:inline text-xs text-gray-500 px-2">👤 {user.name}</span>
              {user.role === 'vendeur' && <button onClick={() => onNav('vendeur')} className="btn-ghost"><Store className="w-4 h-4 inline mr-1" />Dashboard</button>}
              {user.role === 'admin' && <button onClick={() => onNav('admin')} className="btn-ghost">Admin</button>}
              {user.role === 'client' && <button onClick={() => onNav('commandes')} className="btn-ghost">Mes commandes</button>}
              {user.role === 'client' && (
                <button onClick={() => onNav('panier')} className="btn-ghost relative">
                  <ShoppingCart className="w-4 h-4 inline" />
                  {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{cartCount}</span>}
                </button>
              )}
              <button onClick={onLogout} className="btn-ghost text-red-600"><LogOut className="w-4 h-4 inline" /></button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

// ---------- HOME ----------
function Home({ onNav, produits, onAdd }: any) {
  return (
    <div>
      <section className="bg-gradient-to-br from-emerald-700 to-emerald-900 text-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4">Les produits locaux de Libreville,<br /><span className="text-orange-300">livrés chez vous.</span></h2>
          <p className="text-lg text-emerald-100 mb-8 max-w-2xl mx-auto">Poissons frais du Mont-Bouët, légumes de Nzeng-Ayong, fruits d'Akanda — soutenez les vendeurs gabonais.</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={() => onNav('produits')} className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-3 rounded-lg">Découvrir les produits</button>
            <button onClick={() => onNav('register')} className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold px-8 py-3 rounded-lg">Devenir vendeur</button>
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h3 className="text-2xl font-bold mb-6">Produits populaires</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {produits.slice(0, 4).map((p: Produit) => <ProductCard key={p.id} produit={p} onAdd={onAdd} />)}
        </div>
      </section>
      <section className="bg-white py-12 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 text-center">
          <div><div className="text-4xl mb-2">🐟</div><h4 className="font-bold mb-1">Frais du jour</h4><p className="text-sm text-gray-600">Pêche directe des vendeurs du Mont-Bouët</p></div>
          <div><div className="text-4xl mb-2">🚚</div><h4 className="font-bold mb-1">Livraison Libreville</h4><p className="text-sm text-gray-600">Tous les quartiers de la capitale</p></div>
          <div><div className="text-4xl mb-2">📱</div><h4 className="font-bold mb-1">Airtel & Moov Money</h4><p className="text-sm text-gray-600">Paiement mobile simulé pour la démo</p></div>
        </div>
      </section>
    </div>
  );
}

// ---------- PRODUITS PAGE ----------
function ProduitsPage({ produits, onAdd }: any) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('');
  const [quartier, setQuartier] = useState('');
  const [maxPrix, setMaxPrix] = useState(10000);

  const filtered = useMemo(() => produits.filter((p: Produit) =>
    (!q || p.nom.toLowerCase().includes(q.toLowerCase())) &&
    (!cat || p.categorie === cat) &&
    (!quartier || p.quartier === quartier) &&
    p.prix <= maxPrix
  ), [produits, q, cat, quartier, maxPrix]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold mb-6">Tous les produits</h2>
      <div className="grid md:grid-cols-[250px_1fr] gap-6">
        <aside className="space-y-4 bg-white p-4 rounded-xl h-fit">
          <div>
            <label className="text-sm font-semibold block mb-1">Recherche</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Bar, manioc..." className="input pl-8" />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Catégorie</label>
            <select value={cat} onChange={e => setCat(e.target.value)} className="input">
              <option value="">Toutes</option>
              {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Quartier</label>
            <select value={quartier} onChange={e => setQuartier(e.target.value)} className="input">
              <option value="">Tous</option>
              {QUARTIERS.map(q => <option key={q}>{q}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Prix max : {maxPrix.toLocaleString()} FCFA</label>
            <input type="range" min={500} max={10000} step={500} value={maxPrix} onChange={e => setMaxPrix(+e.target.value)} className="w-full" />
          </div>
        </aside>
        <div>
          <p className="text-sm text-gray-500 mb-4">{filtered.length} produit(s) trouvé(s)</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((p: Produit) => <ProductCard key={p.id} produit={p} onAdd={onAdd} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- PRODUCT CARD ----------
function ProductCard({ produit, onAdd }: any) {
  const cat = CATEGORIES.find(c => c.key === produit.categorie);
  return (
    <div className="card group">
      <div className="aspect-square bg-gray-100 overflow-hidden relative">
        <img src={produit.photo} alt={produit.nom} className="w-full h-full object-cover group-hover:scale-105 transition" />
        <span className="absolute top-2 left-2 bg-white/90 text-xs px-2 py-1 rounded-full">{cat?.emoji} {cat?.label}</span>
      </div>
      <div className="p-3">
        <h4 className="font-semibold text-sm truncate">{produit.nom}</h4>
        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{produit.quartier}</p>
        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-emerald-700">{produit.prix.toLocaleString()} F</span>
          <button onClick={() => onAdd(produit)} className="btn-primary !px-2 !py-1.5"><Plus className="w-4 h-4" /></button>
        </div>
      </div>
    </div>
  );
}

// ---------- LOGIN ----------
function LoginPage({ onLogin, onNav }: any) {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const accounts = [
    { e: 'admin@lbv.ga', l: 'Admin' },
    { e: 'vendeur1@lbv.ga', l: 'Vendeur (Poissonnerie)' },
    { e: 'vendeur2@lbv.ga', l: 'Vendeur (Maraîcher)' },
    { e: 'client@lbv.ga', l: 'Client démo' },
  ];
  return (
    <div className="max-w-md mx-auto p-8">
      <h2 className="text-2xl font-bold mb-1">Connexion</h2>
      <p className="text-sm text-gray-500 mb-6">Accédez à votre compte Marché LBV</p>
      <div className="space-y-3">
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="input" />
        <input type="password" placeholder="Mot de passe (démo : libre)" className="input" />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button onClick={() => { if (!onLogin(email)) setErr('Compte inexistant. Inscrivez-vous.'); }} className="btn-primary w-full">Se connecter</button>
      </div>
      <div className="mt-6 p-3 bg-blue-50 rounded-lg text-sm">
        <p className="font-semibold mb-2">Comptes démo (cliquez pour remplir) :</p>
        {accounts.map(a => <button key={a.e} onClick={() => setEmail(a.e)} className="block text-xs text-blue-700 hover:underline">{a.e} — {a.l}</button>)}
      </div>
      <p className="text-sm text-center mt-4">Pas de compte ? <button onClick={() => onNav('register')} className="text-emerald-700 font-semibold">S'inscrire</button></p>
    </div>
  );
}

// ---------- REGISTER ----------
function RegisterPage({ onRegister, onNav }: any) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<Role>('client');
  const [err, setErr] = useState('');
  return (
    <div className="max-w-md mx-auto p-8">
      <h2 className="text-2xl font-bold mb-1">Créer un compte</h2>
      <p className="text-sm text-gray-500 mb-6">Rejoignez Marché LBV</p>
      <div className="space-y-3">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Nom / Boutique" className="input" />
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="input" />
        <input type="password" placeholder="Mot de passe" className="input" />
        <div>
          <label className="text-sm font-semibold block mb-1">Je suis</label>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setRole('client')} className={`p-3 border-2 rounded-lg text-sm font-semibold ${role === 'client' ? 'border-emerald-700 bg-emerald-50' : 'border-gray-200'}`}>🛒 Client</button>
            <button onClick={() => setRole('vendeur')} className={`p-3 border-2 rounded-lg text-sm font-semibold ${role === 'vendeur' ? 'border-emerald-700 bg-emerald-50' : 'border-gray-200'}`}>🏪 Vendeur</button>
          </div>
        </div>
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button onClick={() => { if (!email || !name) return setErr('Remplissez tous les champs'); if (!onRegister(email, name, role)) setErr('Email déjà utilisé'); }} className="btn-primary w-full">S'inscrire</button>
        {role === 'vendeur' && <p className="text-xs text-orange-600">ℹ️ Votre compte vendeur devra être validé par l'admin.</p>}
      </div>
      <p className="text-sm text-center mt-4">Déjà inscrit ? <button onClick={() => onNav('login')} className="text-emerald-700 font-semibold">Connexion</button></p>
    </div>
  );
}

// ---------- VENDEUR DASHBOARD ----------
function VendeurDash({ user, produits, setProduits, commandes }: any) {
  const [tab, setTab] = useState<'produits' | 'commandes'>('produits');
  const [form, setForm] = useState({ nom: '', prix: 0, categorie: 'poisson' as Categorie, quartier: QUARTIERS[0], photo: '', stock: 10 });
  const mesProduits = produits.filter((p: Produit) => p.vendeur_id === user.id);
  const mesCommandes = commandes.filter((c: Commande) => c.lignes.some(l => l.produit.vendeur_id === user.id));

  const addProduct = () => {
    if (!form.nom || !form.prix) return alert('Nom et prix requis');
    const newP: Produit = { id: 'p' + Date.now(), vendeur_id: user.id, nom: form.nom, prix: +form.prix, categorie: form.categorie, quartier: form.quartier, photo: form.photo || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500', stock: +form.stock };
    setProduits([newP, ...produits]);
    setForm({ nom: '', prix: 0, categorie: 'poisson', quartier: QUARTIERS[0], photo: '', stock: 10 });
  };
  const delProduct = (id: string) => { if (confirm('Supprimer ce produit ?')) setProduits(produits.filter((p: Produit) => p.id !== id)); };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-1">Dashboard Vendeur</h2>
      <p className="text-sm text-gray-500 mb-6">Boutique : {user.boutique}</p>
      {!user.valide && <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg mb-4 text-sm">⏳ Compte en attente de validation par l'admin.</div>}

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('produits')} className={tab === 'produits' ? 'btn-primary' : 'btn-ghost'}>Mes produits ({mesProduits.length})</button>
        <button onClick={() => setTab('commandes')} className={tab === 'commandes' ? 'btn-primary' : 'btn-ghost'}>Commandes ({mesCommandes.length})</button>
      </div>

      {tab === 'produits' && (
        <>
          <div className="bg-white p-4 rounded-xl mb-6">
            <h3 className="font-bold mb-3">Ajouter un produit</h3>
            <div className="grid md:grid-cols-3 gap-2">
              <input placeholder="Nom du produit" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} className="input" />
              <input type="number" placeholder="Prix FCFA" value={form.prix || ''} onChange={e => setForm({ ...form, prix: +e.target.value })} className="input" />
              <select value={form.categorie} onChange={e => setForm({ ...form, categorie: e.target.value as Categorie })} className="input">
                {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
              <select value={form.quartier} onChange={e => setForm({ ...form, quartier: e.target.value })} className="input">
                {QUARTIERS.map(q => <option key={q}>{q}</option>)}
              </select>
              <input placeholder="URL photo (optionnel)" value={form.photo} onChange={e => setForm({ ...form, photo: e.target.value })} className="input" />
              <input type="number" placeholder="Stock" value={form.stock} onChange={e => setForm({ ...form, stock: +e.target.value })} className="input" />
            </div>
            <button onClick={addProduct} className="btn-primary mt-3"><Plus className="w-4 h-4 inline mr-1" />Ajouter</button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {mesProduits.map((p: Produit) => (
              <div key={p.id} className="card p-3">
                <img src={p.photo} alt={p.nom} className="w-full h-32 object-cover rounded-lg mb-2" />
                <h4 className="font-semibold text-sm">{p.nom}</h4>
                <p className="text-emerald-700 font-bold text-sm">{p.prix.toLocaleString()} F · stock {p.stock}</p>
                <button onClick={() => delProduct(p.id)} className="text-red-600 text-xs mt-2 flex items-center gap-1"><Trash2 className="w-3 h-3" />Supprimer</button>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'commandes' && (
        <div className="space-y-3">
          {mesCommandes.length === 0 && <p className="text-gray-500 text-center py-8">Aucune commande pour le moment.</p>}
          {mesCommandes.map((c: Commande) => (
            <div key={c.id} className="bg-white p-4 rounded-lg">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-mono text-gray-500">#{c.id.slice(-6)}</span>
                <StatutBadge statut={c.statut} />
              </div>
              <ul className="text-sm">
                {c.lignes.filter(l => l.produit.vendeur_id === user.id).map((l, i) => (
                  <li key={i}>{l.qte}× {l.produit.nom} — {(l.produit.prix * l.qte).toLocaleString()} F</li>
                ))}
              </ul>
              <p className="text-xs text-gray-500 mt-2">📍 {c.adresse} · Paiement : {c.paiement}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- PANIER ----------
function PanierPage({ cart, setCart, onPasser }: any) {
  const [adresse, setAdresse] = useState('');
  const [paiement, setPaiement] = useState<'airtel' | 'moov' | 'cash'>('airtel');
  const total = cart.reduce((s: number, l: LigneCommande) => s + l.produit.prix * l.qte, 0);
  const updateQte = (id: string, delta: number) => setCart(cart.map((l: LigneCommande) => l.produit.id === id ? { ...l, qte: Math.max(0, l.qte + delta) } : l).filter((l: LigneCommande) => l.qte > 0));
  const remove = (id: string) => setCart(cart.filter((l: LigneCommande) => l.produit.id !== id));

  if (cart.length === 0) return <div className="max-w-md mx-auto p-8 text-center"><ShoppingCart className="w-16 h-16 mx-auto text-gray-300 mb-4" /><h2 className="text-xl font-bold mb-2">Panier vide</h2><p className="text-gray-500">Ajoutez des produits depuis le catalogue.</p></div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Mon panier</h2>
      <div className="grid md:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-3">
          {cart.map((l: LigneCommande) => (
            <div key={l.produit.id} className="bg-white p-3 rounded-lg flex items-center gap-3">
              <img src={l.produit.photo} alt="" className="w-16 h-16 object-cover rounded-lg" />
              <div className="flex-1">
                <h4 className="font-semibold text-sm">{l.produit.nom}</h4>
                <p className="text-xs text-gray-500">{l.produit.prix.toLocaleString()} F × {l.qte}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => updateQte(l.produit.id, -1)} className="p-1 bg-gray-100 rounded"><Minus className="w-3 h-3" /></button>
                <span className="w-6 text-center text-sm">{l.qte}</span>
                <button onClick={() => updateQte(l.produit.id, 1)} className="p-1 bg-gray-100 rounded"><Plus className="w-3 h-3" /></button>
                <button onClick={() => remove(l.produit.id)} className="ml-2 p-1 text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white p-4 rounded-xl h-fit space-y-3">
          <h3 className="font-bold">Récapitulatif</h3>
          <div className="flex justify-between text-sm"><span>Total</span><span className="font-bold text-emerald-700">{total.toLocaleString()} FCFA</span></div>
          <div>
            <label className="text-sm font-semibold block mb-1">Adresse de livraison</label>
            <input value={adresse} onChange={e => setAdresse(e.target.value)} placeholder="Ex : Nzeng-Ayong, rue 12" className="input" />
          </div>
          <div>
            <label className="text-sm font-semibold block mb-1">Paiement</label>
            <select value={paiement} onChange={e => setPaiement(e.target.value as any)} className="input">
              <option value="airtel">📱 Airtel Money (simulé)</option>
              <option value="moov">📱 Moov Money (simulé)</option>
              <option value="cash">💵 Cash à la livraison</option>
            </select>
          </div>
          <button onClick={() => { if (!adresse) return alert('Entrez une adresse'); onPasser(adresse, paiement); }} className="btn-primary w-full">Valider la commande</button>
        </div>
      </div>
    </div>
  );
}

// ---------- MES COMMANDES ----------
function CommandesPage({ commandes }: any) {
  if (commandes.length === 0) return <div className="max-w-md mx-auto p-8 text-center"><Package className="w-16 h-16 mx-auto text-gray-300 mb-4" /><h2 className="text-xl font-bold mb-2">Aucune commande</h2></div>;
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Mes commandes</h2>
      <div className="space-y-3">
        {commandes.map((c: Commande) => (
          <div key={c.id} className="bg-white p-4 rounded-lg">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-mono text-gray-500">#{c.id.slice(-6)} · {new Date(c.date).toLocaleDateString('fr-FR')}</span>
              <StatutBadge statut={c.statut} />
            </div>
            <ul className="text-sm mb-2">
              {c.lignes.map((l, i) => <li key={i}>{l.qte}× {l.produit.nom}</li>)}
            </ul>
            <div className="flex justify-between text-sm border-t pt-2">
              <span className="text-gray-500">📍 {c.adresse}</span>
              <span className="font-bold text-emerald-700">{c.total.toLocaleString()} FCFA</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- ADMIN ----------
function AdminDash({ profiles, setProfiles, commandes, produits }: any) {
  const enAttente = profiles.filter((p: Profile) => p.role === 'vendeur' && !p.valide);
  const ventesJour = commandes.filter((c: Commande) => new Date(c.date).toDateString() === new Date().toDateString()).reduce((s: number, c: Commande) => s + c.total, 0);

  const topProduits = useMemo(() => {
    const compt: Record<string, { nom: string; qte: number }> = {};
    commandes.forEach((c: Commande) => c.lignes.forEach(l => {
      if (!compt[l.produit.id]) compt[l.produit.id] = { nom: l.produit.nom, qte: 0 };
      compt[l.produit.id].qte += l.qte;
    }));
    return Object.values(compt).sort((a, b) => b.qte - a.qte).slice(0, 5);
  }, [commandes]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Admin — Marché LBV</h2>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <StatCard icon={<TrendingUp />} label="Ventes du jour" value={ventesJour.toLocaleString() + ' FCFA'} />
        <StatCard icon={<Package />} label="Commandes totales" value={commandes.length.toString()} />
        <StatCard icon={<Store />} label="Vendeurs validés" value={profiles.filter((p: Profile) => p.role === 'vendeur' && p.valide).length.toString()} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-xl">
          <h3 className="font-bold mb-3">Vendeurs en attente ({enAttente.length})</h3>
          {enAttente.length === 0 && <p className="text-sm text-gray-500">Aucune demande.</p>}
          {enAttente.map((v: Profile) => (
            <div key={v.id} className="flex items-center justify-between border-b py-2 last:border-0">
              <div>
                <p className="font-semibold text-sm">{v.boutique || v.name}</p>
                <p className="text-xs text-gray-500">{v.email}</p>
              </div>
              <button onClick={() => setProfiles(profiles.map((p: Profile) => p.id === v.id ? { ...p, valide: true } : p))} className="btn-primary !py-1 !px-3 text-xs"><CheckCircle2 className="w-3 h-3 inline mr-1" />Valider</button>
            </div>
          ))}
        </div>

        <div className="bg-white p-4 rounded-xl">
          <h3 className="font-bold mb-3">Top 5 produits vendus</h3>
          {topProduits.length === 0 && <p className="text-sm text-gray-500">Pas encore de ventes.</p>}
          {topProduits.map((p, i) => (
            <div key={i} className="flex justify-between py-2 border-b last:border-0 text-sm">
              <span>{i + 1}. {p.nom}</span><span className="font-bold">{p.qte} vendus</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl mt-6">
        <h3 className="font-bold mb-3">Toutes les commandes ({commandes.length})</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {commandes.map((c: Commande) => (
            <div key={c.id} className="flex justify-between items-center border-b py-2 text-sm">
              <span className="font-mono text-gray-500">#{c.id.slice(-6)}</span>
              <span>{c.total.toLocaleString()} FCFA</span>
              <StatutBadge statut={c.statut} />
              <select value={c.statut} onChange={e => {
                // NOTE: mutation pour démo (normalement il faut un setCommandes)
                c.statut = e.target.value as Statut;
                window.location.reload();
              }} className="text-xs border rounded px-1">
                <option value="en_attente">En attente</option>
                <option value="confirmee">Confirmée</option>
                <option value="livree">Livrée</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- UI BITS ----------
function StatutBadge({ statut }: { statut: Statut }) {
  const map = { en_attente: 'bg-yellow-100 text-yellow-800', confirmee: 'bg-blue-100 text-blue-800', livree: 'bg-emerald-100 text-emerald-800' };
  const labels = { en_attente: 'En attente', confirmee: 'Confirmée', livree: 'Livrée' };
  return <span className={`text-xs px-2 py-1 rounded-full font-semibold ${map[statut]}`}>{labels[statut]}</span>;
}

function StatCard({ icon, label, value }: any) {
  return (
    <div className="bg-white p-4 rounded-xl flex items-center gap-3">
      <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-lg flex items-center justify-center">{icon}</div>
      <div><p className="text-xs text-gray-500">{label}</p><p className="font-bold text-lg">{value}</p></div>
    </div>
  );
}

// ---------- FOOTER ----------
function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-16 py-8 px-4">
      <div className="max-w-6xl mx-auto text-center text-sm text-gray-400">
        <p className="mb-2">🐟 Marché LBV — Produits locaux de Libreville, Gabon</p>
        <p>© 2026/2027 — Créé par <span className="text-orange-400 font-semibold">Tchatchibara Dev</span></p>
      </div>
    </footer>
  );
}
