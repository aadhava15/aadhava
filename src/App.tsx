import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Tags, 
  Truck, 
  BarChart3, 
  LogOut, 
  Menu, 
  X, 
  Search, 
  Plus, 
  Printer, 
  Download,
  ScanLine,
  ChevronRight,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  Trash2,
  ShieldCheck,
  UserPlus,
  Zap,
  Check
} from 'lucide-react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useLocation, 
  Navigate, 
  useNavigate 
} from 'react-router-dom';
import JsBarcode from 'jsbarcode';
import Quagga from '@ericblade/quagga2';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'motion/react';

// --- Utils ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface User {
  id: number;
  username: string;
  role: string;
}

interface Vendor {
  id: number;
  name: string;
  contact: string;
  address: string;
}

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  item_code: string;
  item_name: string;
  category_id: number;
  category_name?: string;
  barcode_number: string;
  quantity: number;
  rate: number;
  unit: string;
}

// --- Components ---

const Sidebar = ({ user, onLogout }: { user: User; onLogout: () => void }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Purchase Entry', path: '/purchase', icon: ShoppingCart },
    { name: 'Stock Reports', path: '/stock', icon: Package },
    { name: 'Vendors', path: '/vendors', icon: Truck },
    { name: 'Categories', path: '/categories', icon: Tags },
    { name: 'Users', path: '/users', icon: Users, adminOnly: true },
  ];

  return (
    <motion.div 
      initial={false}
      animate={{ width: isOpen ? 256 : 80 }}
      className={cn("flex flex-col h-screen bg-slate-50/50 backdrop-blur-xl border-r border-slate-200/50 transition-all duration-300 relative z-20")}
    >
      <div className="p-6 flex items-center justify-between">
        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.h1 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent"
            >
              StockMaster
            </motion.h1>
          )}
        </AnimatePresence>
        <button onClick={() => setIsOpen(!isOpen)} className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all">
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1.5">
        {menuItems.filter(item => !item.adminOnly || user.role === 'admin').map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "sidebar-item",
              location.pathname === item.path && "active",
              !isOpen && "justify-center px-0"
            )}
          >
            <item.icon size={20} strokeWidth={location.pathname === item.path ? 2.5 : 2} />
            {isOpen && <span className="font-medium">{item.name}</span>}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200/50">
        <div className={cn("flex items-center gap-3 p-2 bg-white/50 rounded-2xl border border-white/50", !isOpen && "justify-center")}>
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-100">
            {user.username[0].toUpperCase()}
          </div>
          {isOpen && (
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold truncate">{user.username}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">{user.role}</p>
            </div>
          )}
        </div>
        <button 
          onClick={onLogout}
          className={cn("w-full mt-3 flex items-center gap-3 px-4 py-2.5 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all font-medium", !isOpen && "justify-center px-0")}
        >
          <LogOut size={18} />
          {isOpen && <span>Logout</span>}
        </button>
      </div>
    </motion.div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState({ totalProducts: 0, totalStock: 0, totalSales: 0 });

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 space-y-10"
    >
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard Overview</h2>
          <p className="text-slate-500 mt-1">Real-time insights into your inventory performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2.5 bg-white border border-slate-200 rounded-xl hover:shadow-sm transition-all relative">
            <Bell size={20} className="text-slate-600" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
          <button className="btn-primary flex items-center gap-2">
            <Plus size={20} />
            <span>Quick Action</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <motion.div 
          whileHover={{ y: -5 }}
          className="card-stat relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Package size={80} />
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl">
              <Package size={24} />
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <ArrowUpRight size={14} />
              <span>12%</span>
            </div>
          </div>
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Total Products</p>
          <h3 className="text-4xl font-bold mt-2">{stats.totalProducts}</h3>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <TrendingUp size={14} className="text-emerald-500" />
            <span>Increased by 4 today</span>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="card-stat relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <BarChart3 size={80} />
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl">
              <BarChart3 size={24} />
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full">
              <span>Stable</span>
            </div>
          </div>
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Total Stock</p>
          <h3 className="text-4xl font-bold mt-2">{stats.totalStock}</h3>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <TrendingUp size={14} className="text-emerald-500" />
            <span>Optimal levels maintained</span>
          </div>
        </motion.div>

        <motion.div 
          whileHover={{ y: -5 }}
          className="card-stat relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <ShoppingCart size={80} />
          </div>
          <div className="flex items-center justify-between mb-6">
            <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl">
              <ShoppingCart size={24} />
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-red-500 bg-red-50 px-2.5 py-1 rounded-full">
              <ArrowDownRight size={14} />
              <span>2.4%</span>
            </div>
          </div>
          <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">Total Sales</p>
          <h3 className="text-4xl font-bold mt-2">${stats.totalSales}</h3>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <TrendingUp size={14} className="text-amber-500" />
            <span>Pending reconciliation</span>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-xl font-bold">Quick Actions</h4>
            <button className="text-sm font-semibold text-indigo-600 hover:underline">View All</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Link to="/purchase" className="group p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all flex items-center gap-5">
              <div className="p-4 bg-white rounded-2xl shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Plus size={24} />
              </div>
              <div>
                <span className="block text-lg font-bold">New Purchase</span>
                <span className="text-sm text-slate-500">Record inventory intake</span>
              </div>
            </Link>
            <Link to="/stock" className="group p-6 bg-slate-50 border border-slate-100 rounded-3xl hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all flex items-center gap-5">
              <div className="p-4 bg-white rounded-2xl shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Search size={24} />
              </div>
              <div>
                <span className="block text-lg font-bold">Check Stock</span>
                <span className="text-sm text-slate-500">View current availability</span>
              </div>
            </Link>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[32px] text-white shadow-xl shadow-indigo-200 relative overflow-hidden">
          <div className="relative z-10">
            <h4 className="text-xl font-bold mb-2">Pro Tip</h4>
            <p className="text-indigo-100 text-sm leading-relaxed mb-6">
              Use the barcode scanner on your mobile device to quickly find products and update stock levels on the go.
            </p>
            <button className="px-5 py-2.5 bg-white/20 backdrop-blur-md border border-white/30 rounded-xl text-sm font-bold hover:bg-white/30 transition-all">
              Learn More
            </button>
          </div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl"></div>
        </div>
      </div>
    </motion.div>
  );
};

const PurchaseEntry = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    vendor_id: '',
    purchase_date: new Date().toISOString().split('T')[0],
    item_code: `ITM-${Math.floor(1000 + Math.random() * 9000)}`,
    item_name: '',
    category_id: '',
    unit: 'Pcs',
    weight: '',
    quantity: '',
    rate: '',
    pn: '',
    kn: '',
    per_kg_rate: '',
    barcode_number: `BAR${new Date().getFullYear()}${Math.floor(100000 + Math.random() * 900000)}`
  });
  const [showBarcode, setShowBarcode] = useState(false);
  const barcodeRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    fetch('/api/vendors').then(res => res.json()).then(setVendors);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  useEffect(() => {
    if (showBarcode && barcodeRef.current) {
      JsBarcode(barcodeRef.current, formData.barcode_number, {
        format: "CODE128",
        width: 2,
        height: 50,
        displayValue: true
      });
    }
  }, [showBarcode, formData.barcode_number]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      if (name === 'weight' || name === 'rate') {
        const w = parseFloat(name === 'weight' ? value : prev.weight);
        const r = parseFloat(name === 'rate' ? value : prev.rate);
        if (w && r) {
          newData.per_kg_rate = (r / w).toFixed(2);
        }
      }
      return newData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/purchase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (res.ok) {
      setShowBarcode(true);
      alert('Purchase saved successfully!');
    }
  };

  const downloadBarcode = () => {
    if (!barcodeRef.current) return;
    const svg = barcodeRef.current;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `barcode-${formData.barcode_number}.png`;
      downloadLink.href = `${pngFile}`;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 max-w-5xl mx-auto"
    >
      <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/50">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100">
            <ShoppingCart size={28} />
          </div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Purchase Entry</h2>
            <p className="text-slate-500">Record new stock arrivals and generate barcodes.</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Vendor</label>
            <select 
              name="vendor_id" 
              value={formData.vendor_id} 
              onChange={handleChange}
              required
              className="input-field appearance-none"
            >
              <option value="">Select Vendor</option>
              {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Date</label>
            <input 
              type="date" 
              name="purchase_date" 
              value={formData.purchase_date} 
              onChange={handleChange}
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Item Code</label>
            <input 
              type="text" 
              name="item_code" 
              value={formData.item_code} 
              readOnly
              className="input-field bg-slate-50/50 cursor-not-allowed font-mono text-indigo-600"
            />
          </div>

          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Item Name</label>
            <input 
              type="text" 
              name="item_name" 
              value={formData.item_name} 
              onChange={handleChange}
              required
              placeholder="e.g. Premium Cotton Fabric"
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Category</label>
            <select 
              name="category_id" 
              value={formData.category_id} 
              onChange={handleChange}
              required
              className="input-field appearance-none"
            >
              <option value="">Select Category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Unit</label>
            <select 
              name="unit" 
              value={formData.unit} 
              onChange={handleChange}
              className="input-field appearance-none"
            >
              <option value="Pcs">Pcs</option>
              <option value="Kg">Kg</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Weight (if Kg)</label>
            <input 
              type="number" 
              name="weight" 
              value={formData.weight} 
              onChange={handleChange}
              placeholder="0.00"
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Quantity</label>
            <input 
              type="number" 
              name="quantity" 
              value={formData.quantity} 
              onChange={handleChange}
              required
              placeholder="0"
              className="input-field"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Rate</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">$</span>
              <input 
                type="number" 
                name="rate" 
                value={formData.rate} 
                onChange={handleChange}
                required
                placeholder="0.00"
                className="input-field pl-8"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 ml-1">Per Kg Rate</label>
            <input 
              type="text" 
              name="per_kg_rate" 
              value={formData.per_kg_rate} 
              readOnly
              className="input-field bg-slate-50/50 cursor-not-allowed"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3 pt-6">
            <button 
              type="submit" 
              className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-3"
            >
              <Plus size={20} />
              <span>Save Purchase & Generate Barcode</span>
            </button>
          </div>
        </form>

        <AnimatePresence>
          {showBarcode && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-12 p-8 bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200 flex flex-col items-center"
            >
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">Generated Barcode</h3>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <svg ref={barcodeRef}></svg>
              </div>
              <div className="flex gap-4 mt-8">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm"
                >
                  <Printer size={18} /> Print Label
                </button>
                <button 
                  onClick={downloadBarcode}
                  className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm"
                >
                  <Download size={18} /> Download PNG
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const StockReports = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/products').then(res => res.json()).then(setProducts);
  }, []);

  const startScanner = () => {
    setIsScanning(true);
    Quagga.init({
      inputStream: {
        type: "LiveStream",
        target: scannerRef.current!,
        constraints: {
          width: 640,
          height: 480,
          facingMode: "environment"
        },
      },
      decoder: {
        readers: ["code_128_reader", "ean_reader", "ean_8_reader", "code_39_reader"]
      }
    }, (err) => {
      if (err) {
        console.error(err);
        return;
      }
      Quagga.start();
    });

    Quagga.onDetected((data) => {
      setSearch(data.codeResult.code || '');
      stopScanner();
    });
  };

  const stopScanner = () => {
    Quagga.stop();
    setIsScanning(false);
  };

  const filteredProducts = products.filter(p => 
    p.item_name.toLowerCase().includes(search.toLowerCase()) || 
    p.barcode_number.includes(search)
  );

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Stock Reports</h2>
          <p className="text-slate-500 mt-1">Manage and track your current inventory levels.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 pr-4 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none w-full md:w-80 bg-white/50 backdrop-blur-sm transition-all"
            />
          </div>
          <button 
            onClick={startScanner}
            className="p-3.5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            title="Scan Barcode"
          >
            <ScanLine size={22} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] overflow-hidden max-w-lg w-full shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold">Scan Barcode</h3>
                <button onClick={stopScanner} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                  <X size={24} />
                </button>
              </div>
              <div className="relative aspect-video bg-black">
                <div ref={scannerRef} className="w-full h-full"></div>
                <div className="absolute inset-0 border-[40px] border-black/20 pointer-events-none">
                  <div className="w-full h-full border-2 border-indigo-500 rounded-lg animate-pulse"></div>
                </div>
              </div>
              <div className="p-6 text-center">
                <p className="text-slate-500 font-medium">Point your camera at the barcode to scan automatically</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">Item Details</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">Category</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">Barcode</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">Stock Level</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">Unit Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredProducts.map(product => (
                <motion.tr 
                  layout
                  key={product.id} 
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  <td className="px-8 py-5">
                    <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{product.item_name}</div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">{product.item_code}</div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {product.category_name}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 font-mono text-sm text-slate-500">
                      <ScanLine size={14} className="text-slate-300" />
                      {product.barcode_number}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            product.quantity < 10 ? "bg-red-500" : "bg-emerald-500"
                          )}
                          style={{ width: `${Math.min(100, (product.quantity / 50) * 100)}%` }}
                        ></div>
                      </div>
                      <span className={cn(
                        "font-bold text-sm",
                        product.quantity < 10 ? "text-red-500" : "text-slate-700"
                      )}>
                        {product.quantity} {product.unit}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="font-bold text-slate-900">${product.rate}</span>
                  </td>
                </motion.tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <Package size={48} strokeWidth={1} />
                      <p className="font-medium">No products found matching your search</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

const VendorsPage = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [newVendor, setNewVendor] = useState({ name: '', contact: '', address: '' });

  useEffect(() => {
    fetch('/api/vendors').then(res => res.json()).then(setVendors);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVendor)
    });
    if (res.ok) {
      const data = await res.json();
      setVendors([...vendors, { ...newVendor, id: data.id }]);
      setNewVendor({ name: '', contact: '', address: '' });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-10"
    >
      <div className="lg:col-span-1">
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/50 sticky top-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Truck size={20} />
            </div>
            <h3 className="text-xl font-bold">Add Vendor</h3>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 ml-1">Vendor Name</label>
              <input 
                type="text" 
                value={newVendor.name}
                onChange={e => setNewVendor({...newVendor, name: e.target.value})}
                className="input-field"
                placeholder="e.g. Global Textiles Ltd."
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 ml-1">Contact Details</label>
              <input 
                type="text" 
                value={newVendor.contact}
                onChange={e => setNewVendor({...newVendor, contact: e.target.value})}
                className="input-field"
                placeholder="Email or Phone"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 ml-1">Address</label>
              <textarea 
                value={newVendor.address}
                onChange={e => setNewVendor({...newVendor, address: e.target.value})}
                className="input-field min-h-[100px] resize-none"
                placeholder="Full business address..."
              />
            </div>
            <button className="w-full btn-primary py-3.5">
              Save Vendor
            </button>
          </form>
        </div>
      </div>
      <div className="lg:col-span-2">
        <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/50">
          <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Registered Vendors</h3>
            <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {vendors.length} Total
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50">
                  <th className="px-8 py-5 font-bold text-slate-400 text-xs uppercase tracking-wider">Name</th>
                  <th className="px-8 py-5 font-bold text-slate-400 text-xs uppercase tracking-wider">Contact</th>
                  <th className="px-8 py-5 font-bold text-slate-400 text-xs uppercase tracking-wider">Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {vendors.map(v => (
                  <tr key={v.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5 font-bold text-slate-900">{v.name}</td>
                    <td className="px-8 py-5 text-sm text-slate-600">{v.contact || '—'}</td>
                    <td className="px-8 py-5 text-sm text-slate-500 leading-relaxed">{v.address || '—'}</td>
                  </tr>
                ))}
                {vendors.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-8 py-20 text-center text-slate-400 font-medium">
                      No vendors registered yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const CategoriesPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName })
    });
    if (res.ok) {
      const data = await res.json();
      setCategories([...categories, { id: data.id, name: newName }]);
      setNewName('');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 max-w-2xl mx-auto space-y-10"
    >
      <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/50">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Tags size={20} />
          </div>
          <h3 className="text-xl font-bold">Manage Categories</h3>
        </div>
        <form onSubmit={handleSubmit} className="flex gap-4">
          <input 
            type="text" 
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="e.g. Textiles, Electronics..."
            className="input-field"
            required
          />
          <button className="btn-primary whitespace-nowrap">
            Add Category
          </button>
        </form>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/50">
        <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">Available Categories</h3>
          <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {categories.length} Total
          </span>
        </div>
        <div className="divide-y divide-slate-50">
          {categories.map(c => (
            <motion.div 
              layout
              key={c.id} 
              className="px-8 py-5 flex items-center justify-between hover:bg-slate-50/50 transition-all group"
            >
              <span className="font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">{c.name}</span>
              <div className="p-1.5 bg-slate-50 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
                <ChevronRight size={16} />
              </div>
            </motion.div>
          ))}
          {categories.length === 0 && (
            <div className="px-8 py-12 text-center text-slate-400 font-medium">
              No categories defined yet.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const UsersPage = ({ currentUser }: { currentUser: User }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user' });
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/users').then(res => res.json()).then(setUsers);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });
    if (res.ok) {
      const data = await res.json();
      setUsers([...users, { ...newUser, id: data.id }]);
      setNewUser({ username: '', password: '', role: 'user' });
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to add user');
    }
  };

  const deleteUser = async (id: number) => {
    if (id === currentUser.id) {
      alert("You cannot delete your own account.");
      return;
    }
    if (!confirm("Are you sure you want to delete this user?")) return;

    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const toggleRole = async (user: User) => {
    if (user.id === currentUser.id) {
      alert("You cannot change your own role.");
      return;
    }
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const res = await fetch(`/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole })
    });
    if (res.ok) {
      setUsers(users.map(u => u.id === user.id ? { ...u, role: newRole } : u));
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-10"
    >
      <div className="lg:col-span-1">
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/50 sticky top-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <UserPlus size={20} />
            </div>
            <h3 className="text-xl font-bold">New User</h3>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="p-3 bg-red-50 text-red-600 text-xs rounded-xl border border-red-100">{error}</div>}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 ml-1">Username</label>
              <input 
                type="text" 
                value={newUser.username}
                onChange={e => setNewUser({...newUser, username: e.target.value})}
                className="input-field"
                placeholder="e.g. john_doe"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
              <input 
                type="password" 
                value={newUser.password}
                onChange={e => setNewUser({...newUser, password: e.target.value})}
                className="input-field"
                placeholder="••••••••"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700 ml-1">Role</label>
              <select 
                value={newUser.role}
                onChange={e => setNewUser({...newUser, role: e.target.value})}
                className="input-field appearance-none"
              >
                <option value="user">Standard User</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <button className="w-full btn-primary py-3.5">
              Create Account
            </button>
          </form>
        </div>
      </div>
      <div className="lg:col-span-2">
        <div className="bg-white rounded-[32px] border border-slate-100 overflow-hidden shadow-xl shadow-slate-200/50">
          <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">System Users</h3>
            <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              {users.length} Total
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-50">
                  <th className="px-8 py-5 font-bold text-slate-400 text-xs uppercase tracking-wider">User</th>
                  <th className="px-8 py-5 font-bold text-slate-400 text-xs uppercase tracking-wider">Role</th>
                  <th className="px-8 py-5 font-bold text-slate-400 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
                          {u.username[0].toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900">{u.username}</span>
                        {u.id === currentUser.id && (
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[10px] font-bold uppercase">You</span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <button 
                        onClick={() => toggleRole(u)}
                        disabled={u.id === currentUser.id}
                        className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all",
                          u.role === 'admin' 
                            ? "bg-indigo-50 text-indigo-600 border border-indigo-100" 
                            : "bg-slate-50 text-slate-500 border border-slate-100",
                          u.id !== currentUser.id && "hover:scale-105"
                        )}
                      >
                        {u.role}
                      </button>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => deleteUser(u.id)}
                        disabled={u.id === currentUser.id}
                        className={cn(
                          "p-2 rounded-xl transition-all",
                          u.id === currentUser.id 
                            ? "text-slate-200 cursor-not-allowed" 
                            : "text-slate-400 hover:bg-red-50 hover:text-red-500"
                        )}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('remembered_creds');
    if (saved) {
      try {
        const { u, p } = JSON.parse(saved);
        setUsername(u);
        setPassword(p);
      } catch (e) {
        localStorage.removeItem('remembered_creds');
      }
    }
  }, []);

  const handleSubmit = async (e?: React.FormEvent, customCreds?: { u: string, p: string }) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');

    const u = customCreds ? customCreds.u : username;
    const p = customCreds ? customCreds.p : password;

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p })
      });

      if (res.ok) {
        const data = await res.json();
        if (rememberMe || customCreds) {
          localStorage.setItem('remembered_creds', JSON.stringify({ u, p }));
        } else {
          localStorage.removeItem('remembered_creds');
        }
        onLogin(data.user);
      } else {
        setError('Invalid username or password');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = () => {
    handleSubmit(undefined, { u: 'admin', p: 'password123' });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-slate-950">
      {/* Background Blobs */}
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      <div className="bg-blob bg-blob-3" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-panel p-10 rounded-[40px] relative z-10"
      >
        <div className="text-center mb-10">
          <motion.div 
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-200"
          >
            <ShieldCheck className="text-white" size={40} />
          </motion.div>
          <h1 className="text-3xl font-bold text-white tracking-tight">StockMaster Pro</h1>
          <p className="text-slate-400 mt-2">Sign in to manage your inventory</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-medium flex items-center gap-2"
            >
              <X size={16} />
              <span>{error}</span>
            </motion.div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 ml-1">Username</label>
            <input 
              type="text" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
              placeholder="admin"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300 ml-1">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="flex items-center justify-between px-1">
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative flex items-center">
                <input 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={e => setRememberMe(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="w-5 h-5 border-2 border-slate-700 rounded-md peer-checked:bg-indigo-600 peer-checked:border-indigo-600 transition-all" />
                <Check size={14} className="absolute left-0.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
              </div>
              <span className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">Remember Me</span>
            </label>
          </div>

          <button 
            disabled={loading}
            className="w-full btn-primary py-4 text-lg mt-4 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
          <button 
            onClick={quickLogin}
            className="w-full py-3 bg-white/5 border border-white/10 text-slate-300 rounded-xl text-sm font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
          >
            <Zap size={16} className="text-amber-400 fill-amber-400" />
            Quick Login (Admin)
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <Router>
      <div className="relative min-h-screen overflow-hidden bg-[#f8fafc]">
        {/* Background Blobs */}
        <div className="bg-blob bg-blob-1"></div>
        <div className="bg-blob bg-blob-2"></div>
        <div className="bg-blob bg-blob-3"></div>

        <Routes>
          <Route 
            path="/login" 
            element={!user ? <LoginPage onLogin={handleLogin} /> : <Navigate to="/" />} 
          />
          <Route
            path="/*"
            element={
              user ? (
                <div className="flex h-screen overflow-hidden">
                  <Sidebar user={user} onLogout={handleLogout} />
                  <main className="flex-1 overflow-y-auto relative z-10">
                    <AnimatePresence mode="wait">
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/purchase" element={<PurchaseEntry />} />
                        <Route path="/stock" element={<StockReports />} />
                        <Route path="/vendors" element={<VendorsPage />} />
                        <Route path="/categories" element={<CategoriesPage />} />
                        <Route path="/users" element={user.role === 'admin' ? <UsersPage currentUser={user} /> : <Navigate to="/" />} />
                        <Route path="*" element={<Navigate to="/" />} />
                      </Routes>
                    </AnimatePresence>
                  </main>
                </div>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
        </Routes>
      </div>
    </Router>
  );
}
