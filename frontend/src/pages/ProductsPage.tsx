import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import ProductCard from '../pages/ProductCard';

interface Product {
  _id: string;
  id?: string;
  name: string;
  image_url: string;
  price: number;
  description: string;
  rating: number;
  review_count: number;
  is_featured?: boolean;
  is_active?: boolean;
  category_id?: string;
  created_at?: string;
}

interface Category {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  image_url: string;
}

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const categorySlug = searchParams.get('category') || '';
  const featuredOnly = searchParams.get('featured') === 'true';
  const sort = searchParams.get('sort') || 'featured';
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await fetch('http://localhost:5000/api/categories');
        const data = await response.json();
        setCategories(data || []);
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    }
    loadCategories();
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      // Build query parameters
      const params = new URLSearchParams();
      
      if (search) params.append('search', search);
      if (featuredOnly) params.append('featured', 'true');
      params.append('minPrice', priceRange[0].toString());
      params.append('maxPrice', priceRange[1].toString());
      params.append('sort', sort);

      const response = await fetch(`http://localhost:5000/api/products?${params.toString()}`);
      const results = await response.json();

      // Filter by category if selected
      let filtered = results || [];
      if (categorySlug) {
        const cat = categories.find(c => c.slug === categorySlug);
        if (cat) {
          filtered = filtered.filter(p => p.category_id === cat._id || p.category_id === cat.id);
        }
      }

      setProducts(filtered);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    }
    setLoading(false);
  }, [search, categorySlug, featuredOnly, sort, priceRange, categories]);

  useEffect(() => {
    if (categories.length > 0 || !categorySlug) fetchProducts();
  }, [fetchProducts, categories.length, categorySlug]);

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  return (
    <main className="pt-24 pb-16 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {search ? `Search: "${search}"` : categorySlug ? categories.find(c => c.slug === categorySlug)?.name || 'Products' : featuredOnly ? 'Featured Products' : 'All Products'}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">{loading ? 'Loading...' : `${products.length} product${products.length !== 1 ? 's' : ''} found`}</p>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className={`${filtersOpen ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden'} lg:block lg:static lg:z-auto lg:w-56 lg:bg-transparent lg:p-0 lg:overflow-visible shrink-0`}>
            {filtersOpen && (
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <h2 className="font-bold text-lg">Filters</h2>
                <button onClick={() => setFiltersOpen(false)}><X size={20} /></button>
              </div>
            )}

            {/* Category Filter */}
            <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
              <h3 className="font-semibold text-gray-800 mb-3 flex items-center justify-between">
                Category <ChevronDown size={14} />
              </h3>
              <div className="space-y-1">
                <button
                  onClick={() => setParam('category', '')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!categorySlug ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  All Categories
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setParam('category', cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${categorySlug === cat.slug ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div className="bg-white rounded-2xl p-5 shadow-sm mb-4">
              <h3 className="font-semibold text-gray-800 mb-3">Price Range</h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>${priceRange[0]}</span>
                  <span>${priceRange[1]}</span>
                </div>
                <input type="range" min={0} max={1000} step={10} value={priceRange[1]}
                  onChange={e => setPriceRange([priceRange[0], +e.target.value])}
                  className="w-full accent-blue-600"
                />
              </div>
            </div>

            {/* Featured Toggle */}
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setParam('featured', featuredOnly ? '' : 'true')}
                  className={`w-10 h-6 rounded-full transition-colors relative ${featuredOnly ? 'bg-blue-600' : 'bg-gray-200'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${featuredOnly ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm font-medium text-gray-700">Featured only</span>
              </label>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              {/* Search */}
              <div className="relative flex-1 min-w-[200px]">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  defaultValue={search}
                  placeholder="Search products..."
                  onKeyDown={e => { if (e.key === 'Enter') setParam('search', (e.target as HTMLInputElement).value); }}
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                />
              </div>

              {/* Sort */}
              <select
                value={sort}
                onChange={e => setParam('sort', e.target.value)}
                className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>

              {/* Mobile filter toggle */}
              <button
                onClick={() => setFiltersOpen(true)}
                className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700"
              >
                <SlidersHorizontal size={15} /> Filters
              </button>
            </div>

            {/* Active Filters */}
            {(search || categorySlug || featuredOnly) && (
              <div className="flex flex-wrap gap-2 mb-4">
                {search && (
                  <span className="flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full">
                    Search: {search}
                    <button onClick={() => setParam('search', '')}><X size={12} /></button>
                  </span>
                )}
                {categorySlug && (
                  <span className="flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full">
                    {categories.find(c => c.slug === categorySlug)?.name}
                    <button onClick={() => setParam('category', '')}><X size={12} /></button>
                  </span>
                )}
                {featuredOnly && (
                  <span className="flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-full">
                    Featured
                    <button onClick={() => setParam('featured', '')}><X size={12} /></button>
                  </span>
                )}
              </div>
            )}

            {/* Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200" />
                    <div className="p-4 space-y-3">
                      <div className="h-3 bg-gray-200 rounded w-1/3" />
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="flex justify-between"><div className="h-5 bg-gray-200 rounded w-20" /><div className="h-8 bg-gray-200 rounded w-16" /></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search size={28} className="text-gray-300" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700">No products found</h3>
                <p className="text-gray-400 mt-1 text-sm">Try adjusting your filters or search terms</p>
                <button
                  onClick={() => setSearchParams(new URLSearchParams())}
                  className="mt-4 px-5 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
