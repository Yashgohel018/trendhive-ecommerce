// src/pages/admin/AdminProducts.jsx
import { useState, useMemo, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { useShop } from '../../context/ShopContext';
import { useAdminAuth, getTokens } from '../../context/AdminAuthContext';
import { Plus, Pencil, Trash2, X, ShoppingBag, CheckCircle, XCircle, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CATEGORIES = ['Men', 'Women', 'Kids', 'Footwear', 'Accessories', 'Sports'];
const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '6', '7', '8', '9', '10', '11'];
const COLOR_OPTIONS = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ec4899', '#f59e0b', '#8b5cf6', '#6b7280', '#f97316'];
const EMPTY_FORM = { name: '', brand: '', category: 'Men', price: '', salePrice: '', image: '', description: '', sizes: [], colors: [], inStock: true };

const AdminProducts = () => {
  const { productsList = [], addProduct, updateProduct, deleteProduct, loadCatalogData } = useShop();
  const { theme } = useAdminAuth();

  useEffect(() => {
    if (loadCatalogData) loadCatalogData();
  }, []);
  const t = getTokens(theme);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Bulk Upload states
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [bulkData, setBulkData] = useState([]);
  const [bulkErrors, setBulkErrors] = useState([]);
  const [uploadedFileName, setUploadedFileName] = useState('');

  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));

    return lines.slice(1).map(line => {
      const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
      const values = matches.map(v => v.trim().replace(/^["']|["']$/g, ''));

      const obj = {};
      headers.forEach((header, index) => {
        let val = values[index] || '';
        if (header === 'sizes' || header === 'colors') {
          val = val.replace(/[\[\]]/g, '').split('|').map(s => s.trim()).filter(Boolean);
        }
        obj[header] = val;
      });
      return obj;
    });
  };

  const validateAndSetBulkProducts = (productsArray) => {
    const validated = [];
    const errors = [];

    productsArray.forEach((p, index) => {
      const rowNum = index + 1;
      const rowErrors = [];

      if (!p.name || !p.name.trim()) rowErrors.push('Missing product name');
      if (!p.brand || !p.brand.trim()) rowErrors.push('Missing brand');

      const priceVal = Number(p.price);
      if (isNaN(priceVal) || priceVal <= 0) {
        rowErrors.push('Price must be a number greater than 0');
      }

      if (p.salePrice) {
        const saleVal = Number(p.salePrice);
        if (isNaN(saleVal) || saleVal <= 0) {
          rowErrors.push('Sale price must be a number greater than 0');
        }
      }

      if (!p.category || !CATEGORIES.includes(p.category)) {
        rowErrors.push(`Category must be one of: ${CATEGORIES.join(', ')}`);
      }

      const sizesArray = Array.isArray(p.sizes) ? p.sizes : [];
      const colorsArray = Array.isArray(p.colors) ? p.colors : [];

      const cleanProduct = {
        name: p.name || '',
        brand: p.brand || '',
        category: p.category || 'Men',
        price: priceVal,
        salePrice: p.salePrice ? Number(p.salePrice) : priceVal,
        image: p.image || '',
        description: p.description || '',
        sizes: sizesArray,
        colors: colorsArray,
        inStock: p.inStock !== false && p.inStock !== 'false'
      };

      if (rowErrors.length > 0) {
        errors.push({ row: rowNum, name: p.name || `Row ${rowNum}`, errors: rowErrors });
      } else {
        validated.push(cleanProduct);
      }
    });

    setBulkData(validated);
    setBulkErrors(errors);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          const productsArray = Array.isArray(parsed) ? parsed : [parsed];
          validateAndSetBulkProducts(productsArray);
        } else if (file.name.endsWith('.csv')) {
          const parsed = parseCSV(text);
          validateAndSetBulkProducts(parsed);
        } else {
          toast.error('Unsupported file format. Please upload a .csv or .json file.');
        }
      } catch (err) {
        toast.error('Failed to parse file. Ensure it is a valid format.');
      }
    };
    reader.readAsText(file);
  };

  const downloadTemplate = (type) => {
    const csvContent = "name,brand,category,price,salePrice,image,description,sizes,colors\nCotton Slim Suit,Zara,Men,3999,2999,https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500,Premium fit slim suit,M|L|XL,#000000|#ffffff";
    const jsonContent = JSON.stringify([{
      name: "Cotton Slim Suit",
      brand: "Zara",
      category: "Men",
      price: 3999,
      salePrice: 2999,
      image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500",
      description: "Premium fit slim suit",
      sizes: ["M", "L", "XL"],
      colors: ["#000000", "#ffffff"]
    }], null, 2);

    const blob = new Blob([type === 'csv' ? csvContent : jsonContent], { type: type === 'csv' ? 'text/csv' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `product_upload_template.${type}`);
    link.click();
  };

  const handleConfirmBulkImport = () => {
    if (bulkData.length === 0) return;
    bulkData.forEach(p => addProduct(p));
    toast.success(`Successfully imported ${bulkData.length} products!`);
    setBulkUploadOpen(false);
    setBulkData([]);
    setBulkErrors([]);
    setUploadedFileName('');
  };

  // Refactored to use standard CSS classes and variables

  const filtered = useMemo(() => productsList.filter(p => {
    const ms = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.brand?.toLowerCase().includes(search.toLowerCase());
    const mc = filterCat === 'All' || p.category === filterCat;
    return ms && mc;
  }), [productsList, search, filterCat]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal({ mode: 'add' }); };
  const openEdit = (p) => {
    setForm({ name: p.name || '', brand: p.brand || '', category: p.category || 'Men', price: p.price || '', salePrice: p.salePrice || '', image: p.image || '', description: p.description || '', sizes: p.sizes || [], colors: p.colors || [], inStock: p.inStock !== false });
    setModal({ mode: 'edit', product: p });
  };
  const handleFormChange = (e) => { const { name, value, type, checked } = e.target; setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value })); };
  const toggleSize = s => setForm(prev => ({ ...prev, sizes: prev.sizes.includes(s) ? prev.sizes.filter(x => x !== s) : [...prev.sizes, s] }));
  const toggleColor = c => setForm(prev => ({ ...prev, colors: prev.colors.includes(c) ? prev.colors.filter(x => x !== c) : [...prev.colors, c] }));
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!modal) return; // guard against stale closure / fast-refresh edge case
    const payload = { ...form, price: Number(form.price), salePrice: Number(form.salePrice) || Number(form.price) };
    if (modal.mode === 'add') addProduct(payload);
    else updateProduct(modal.product?.id, payload);
    setModal(null);
  };

  return (
    <AdminLayout>
      <div className="admin-container">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <div className="admin-header-row">
              <div className="admin-header-indicator" />
              <h1 className="admin-header-title">Products</h1>
            </div>
            <p className="admin-header-subtitle">Manage your store catalog — {productsList.length} total</p>
          </div>
          <div className="flex gap-2.5 w-full sm:w-auto">
            <button onClick={() => setBulkUploadOpen(true)} className="flex-1 sm:flex-none admin-btn admin-btn-secondary !py-2.5 !px-5 font-bold">
              Bulk Upload
            </button>
            <button onClick={openAdd} className="flex-1 sm:flex-none admin-btn admin-btn-primary !py-2.5 !px-5 font-bold">
              <Plus size={16} strokeWidth={2.5} /> Add Product
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="admin-card py-4 px-5 mb-5 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-muted)] pointer-events-none" />
            <input type="text" placeholder="Search by name or brand..." value={search} onChange={e => setSearch(e.target.value)}
              className="admin-input pl-9" />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['All', ...CATEGORIES].map(cat => (
              <button key={cat} onClick={() => setFilterCat(cat)} className={`admin-btn-pill ${filterCat === cat ? 'active' : ''}`}>{cat}</button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4">
          {filtered.map(p => (
            <div key={p.id} className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-2xl overflow-hidden shadow-[var(--admin-shadow-card)] hover:border-[var(--admin-accent)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-200"
            >
              <div className="relative h-44 bg-[var(--admin-bg-elevated)] overflow-hidden">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none' }} />
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <ShoppingBag size={44} className="text-[var(--admin-text-muted)]" strokeWidth={1} />
                  </div>
                )}
                <div className={`absolute top-2.5 right-2.5 flex items-center gap-1 py-0.5 px-2.25 rounded-full text-[10px] font-semibold backdrop-blur-md ${p.inStock ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                  {p.inStock ? <CheckCircle size={10} strokeWidth={2.5} /> : <XCircle size={10} strokeWidth={2.5} />}
                  {p.inStock ? 'In Stock' : 'Out of Stock'}
                </div>
              </div>
              <div className="p-3.5 pb-3">
                <div className="text-[var(--admin-text-muted)] text-[10px] font-semibold tracking-wider mb-1 uppercase">{p.brand} · {p.category}</div>
                <div className="text-[var(--admin-text)] text-[13.5px] font-bold mb-2.5 overflow-hidden text-ellipsis whitespace-nowrap">{p.name}</div>
                <div className="flex items-baseline gap-1.75 mb-3.5">
                  <span className="text-[var(--admin-accent)] font-extrabold text-base">₹{p.salePrice?.toLocaleString('en-IN')}</span>
                  {p.price !== p.salePrice && <span className="text-[var(--admin-text-muted)] text-[11px] line-through">₹{p.price?.toLocaleString('en-IN')}</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(p)} className="flex-1 p-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-elevated)] text-[var(--admin-text-sub)] hover:border-[var(--admin-accent-blue)] hover:text-[var(--admin-accent-blue)] text-[11px] cursor-pointer font-semibold flex items-center justify-center gap-1.25 transition-all duration-200">
                    <Pencil size={11} strokeWidth={2} /> Edit
                  </button>
                  <button onClick={() => setConfirmDelete(p)} className="flex-1 p-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg-elevated)] text-[var(--admin-accent-red)] hover:bg-[var(--admin-accent-red)]/10 hover:border-[var(--admin-accent-red)] text-[11px] cursor-pointer font-semibold flex items-center justify-center gap-1.25 transition-all duration-200">
                    <Trash2 size={11} strokeWidth={2} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center text-[var(--admin-text-muted)] py-20 text-sm">
              <ShoppingBag size={48} className="border-[var(--admin-border)] mb-3 mx-auto" strokeWidth={1} />
              <div>No products match your filters.</div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="admin-overlay admin-modal-container overflow-y-auto !items-start !py-10 !px-4"
          onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="admin-modal max-w-[560px] p-5 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[var(--admin-text)] text-xl font-extrabold tracking-tight m-0">{modal?.mode === 'add' ? 'Add New Product' : 'Edit Product'}</h2>
              <button onClick={() => setModal(null)} className="admin-btn-secondary w-8 h-8 p-0 flex items-center justify-center"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Product Name *</label><input name="name" value={form.name} onChange={handleFormChange} required className="admin-input" placeholder="e.g. Cotton Slim Shirt" /></div>
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Brand *</label><input name="brand" value={form.brand} onChange={handleFormChange} required className="admin-input" placeholder="e.g. Arrow" /></div>
              </div>
              <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Category</label>
                <select name="category" value={form.category} onChange={handleFormChange} className="admin-select w-full">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Original Price (₹) *</label><input name="price" type="number" value={form.price} onChange={handleFormChange} required className="admin-input" placeholder="2499" /></div>
                <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Sale Price (₹)</label><input name="salePrice" type="number" value={form.salePrice} onChange={handleFormChange} className="admin-input" placeholder="Blank = same as price" /></div>
              </div>
              <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Image URL</label><input name="image" value={form.image} onChange={handleFormChange} className="admin-input" placeholder="https://..." /></div>
              <div><label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Description</label><textarea name="description" value={form.description} onChange={handleFormChange} rows={3} className="admin-input resize-vertical" placeholder="Short product description..." /></div>
              <div>
                <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Available Sizes</label>
                <div className="flex flex-wrap gap-1.5">
                  {SIZE_OPTIONS.map(s => (
                    <button key={s} type="button" onClick={() => toggleSize(s)} className={`py-3 px-3 rounded-md border text-[11px] cursor-pointer transition-all ${form.sizes.includes(s) ? 'border-[var(--admin-accent)] bg-[var(--admin-accent)]/10 text-[var(--admin-accent)] font-semibold' : 'border-[var(--admin-border)] bg-[var(--admin-bg-elevated)] text-[var(--admin-text-muted)]'}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[var(--admin-text-muted)] text-[12px] font-medium block mb-1.5">Available Colors</label>
                <div className="flex gap-2 flex-wrap">
                  {COLOR_OPTIONS.map(c => (
                    <button key={c} type="button" onClick={() => toggleColor(c)} style={{ backgroundColor: c }} className={`w-7 h-7 rounded-full cursor-pointer outline outline-2 outline-[var(--admin-border)] border-[3px] transition-all ${form.colors.includes(c) ? 'border-[var(--admin-accent)]' : 'border-transparent'}`} />
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleFormChange} className="w-4 h-4" style={{ accentColor: 'var(--admin-accent)' }} />
                <span className="text-[var(--admin-text-sub)] text-sm">In Stock</span>
              </label>
              <div className="flex gap-2.5 mt-2">
                <button type="button" onClick={() => setModal(null)} className="admin-btn admin-btn-secondary flex-1 py-3 text-sm font-semibold">Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary flex-[2] py-3 text-sm font-bold">
                  {modal?.mode === 'add' ? 'Add Product' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {bulkUploadOpen && (
        <div className="admin-overlay admin-modal-container overflow-y-auto !items-start !py-10 !px-4"
          onClick={e => { if (e.target === e.currentTarget) { setBulkUploadOpen(false); setBulkData([]); setBulkErrors([]); setUploadedFileName(''); } }}>
          <div className="admin-modal max-w-[640px] p-5 sm:p-8 shadow-[0_24px_64px_rgba(0,0,0,0.4)]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[var(--admin-text)] text-xl font-extrabold tracking-tight m-0">Bulk Product Upload</h2>
              <button onClick={() => { setBulkUploadOpen(false); setBulkData([]); setBulkErrors([]); setUploadedFileName(''); }} className="admin-btn-secondary w-8 h-8 p-0 flex items-center justify-center"><X size={16} /></button>
            </div>

            {/* Template downloader */}
            <div className="flex items-center gap-2.5 mb-5 text-xs text-[var(--admin-text-sub)]">
              <span>Download sample template:</span>
              <button onClick={() => downloadTemplate('csv')} className="bg-transparent border-none text-[var(--admin-accent)] underline cursor-pointer font-semibold">CSV Template</button>
              <span>|</span>
              <button onClick={() => downloadTemplate('json')} className="bg-transparent border-none text-[var(--admin-accent)] underline cursor-pointer font-semibold">JSON Template</button>
            </div>

            {/* Drag & Drop selector */}
            <div className="border-2 border-dashed border-[var(--admin-border)] rounded-xl py-7.5 px-5 text-center bg-[var(--admin-bg-elevated)] mb-5 relative">
              <input
                type="file"
                accept=".csv,.json"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <ShoppingBag size={36} className="mb-2.5 opacity-80 mx-auto text-[var(--admin-text-muted)]" />
              <div className="text-[var(--admin-text)] text-sm font-bold">{uploadedFileName || 'Drag & Drop CSV / JSON here'}</div>
              <p className="text-[var(--admin-text-muted)] text-[11px] mt-1">or click to select file from device</p>
            </div>

            {/* Validation Checklist status */}
            {(bulkData.length > 0 || bulkErrors.length > 0) && (
              <div className="flex gap-3.5 mb-5 p-3.5 rounded-xl bg-[var(--admin-bg-base)] border border-[var(--admin-border)] text-xs">
                <div className="flex items-center gap-1.5 text-green-500 font-bold">
                  <CheckCircle size={14} /> {bulkData.length} Valid Product{bulkData.length !== 1 && 's'}
                </div>
                <div className={`flex items-center gap-1.5 font-bold ${bulkErrors.length > 0 ? 'text-red-500' : 'text-[var(--admin-text-muted)]'}`}>
                  <XCircle size={14} /> {bulkErrors.length} Issue{bulkErrors.length !== 1 && 's'}
                </div>
              </div>
            )}

            {/* Interactive Preview Tables */}
            {bulkErrors.length > 0 && (
              <div className="mb-5">
                <div className="text-red-500 font-bold text-xs mb-2">Issues Found:</div>
                <div className="max-h-[150px] overflow-y-auto border border-[var(--admin-border)] rounded-xl bg-[var(--admin-bg-base)]">
                  <table className="w-full border-collapse text-[11px] text-left">
                    <thead>
                      <tr className="bg-[var(--admin-bg-elevated)] text-[var(--admin-text-muted)]">
                        <th className="py-1.5 px-2.5">Row</th>
                        <th className="py-1.5 px-2.5">Product Identifier</th>
                        <th className="py-1.5 px-2.5">Validation Failures</th>
                      </tr>
                    </thead>
                    <tbody className="text-[var(--admin-text-sub)]">
                      {bulkErrors.map((err, i) => (
                        <tr key={i} className="border-b border-[var(--admin-border)]">
                          <td className="py-1.5 px-2.5 font-bold">{err.row}</td>
                          <td className="py-1.5 px-2.5 font-semibold">{err.name}</td>
                          <td className="py-1.5 px-2.5 text-red-500">{err.errors.join(', ')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {bulkData.length > 0 && (
              <div className="mb-5">
                <div className="text-green-500 font-bold text-xs mb-2">Valid Products Preview:</div>
                <div className="max-h-[180px] overflow-y-auto border border-[var(--admin-border)] rounded-xl bg-[var(--admin-bg-base)]">
                  <table className="w-full border-collapse text-[11px] text-left">
                    <thead>
                      <tr className="bg-[var(--admin-bg-elevated)] text-[var(--admin-text-muted)]">
                        <th className="py-1.5 px-2.5">Name</th>
                        <th className="py-1.5 px-2.5">Brand</th>
                        <th className="py-1.5 px-2.5">Category</th>
                        <th className="py-1.5 px-2.5 text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody className="text-[var(--admin-text-sub)]">
                      {bulkData.map((item, i) => (
                        <tr key={i} className="border-b border-[var(--admin-border)]">
                          <td className="py-1.5 px-2.5 font-semibold">{item.name}</td>
                          <td className="py-1.5 px-2.5">{item.brand}</td>
                          <td className="py-1.5 px-2.5">{item.category}</td>
                          <td className="py-1.5 px-2.5 text-right font-bold">₹{item.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => { setBulkUploadOpen(false); setBulkData([]); setBulkErrors([]); setUploadedFileName(''); }}
                className="admin-btn admin-btn-secondary flex-1 py-3 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkImport}
                disabled={bulkData.length === 0}
                className={`admin-btn flex-[2] py-3 text-sm font-bold ${bulkData.length > 0 ? 'admin-btn-primary' : 'bg-[var(--admin-border)] text-[var(--admin-text-muted)] cursor-not-allowed border-none'}`}
              >
                Import {bulkData.length} Product{bulkData.length !== 1 && 's'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="admin-overlay admin-modal-container !items-center !p-4">
          <div className="admin-modal max-w-[380px] p-6 sm:p-8 text-center shadow-[0_24px_64px_rgba(0,0,0,0.4)]">
            <div className="w-14 h-14 rounded-2xl bg-[var(--admin-accent-red)]/10 border border-[var(--admin-accent-red)]/20 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-[var(--admin-accent-red)]" strokeWidth={1.75} />
            </div>
            <h3 className="text-[var(--admin-text)] text-lg font-extrabold m-0 mb-2">Delete Product?</h3>
            <p className="text-[var(--admin-text-sub)] text-xs m-0 mb-6 leading-relaxed">
              Are you sure you want to delete <strong className="text-[var(--admin-text)]">{confirmDelete.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-2.5">
              <button onClick={() => setConfirmDelete(null)} className="admin-btn admin-btn-secondary flex-1 py-3 font-semibold">Cancel</button>
              <button onClick={() => { deleteProduct(confirmDelete.id); setConfirmDelete(null); }} className="admin-btn bg-[var(--admin-accent-red)] text-white hover:bg-[var(--admin-accent-red)]/90 border-none flex-1 py-3 font-bold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProducts;
