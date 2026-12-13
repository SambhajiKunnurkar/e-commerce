import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const ordering = searchParams.get('ordering') || '-created_at';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const inStock = searchParams.get('in_stock') || '';
  const page = Number(searchParams.get('page') || 1);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  useEffect(() => {
    api.get('/categories/').then((res) => setCategories(res.data.results || res.data));
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          ordering,
          ...(selectedCategory && { category: selectedCategory }),
          ...(searchQuery && { search: searchQuery }),
          ...(minPrice && { min_price: minPrice }),
          ...(maxPrice && { max_price: maxPrice }),
          ...(inStock && { in_stock: inStock }),
        };
        const { data } = await api.get('/products/', { params });
        setProducts(data.results || data);
        setCount(data.count ?? (data.results || data).length);
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedCategory, searchQuery, ordering, minPrice, maxPrice, inStock, page]);

  const totalPages = Math.ceil(count / 12);

  const FilterPanel = () => (
    <div className="space-y-7">
      {/* Categories */}
      <div>
        <h3 className="text-xs uppercase tracking-[0.2em] text-[#141311]/50 font-semibold mb-3">
          Categories
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam('category', '')}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition cursor-pointer ${
              selectedCategory === ''
                ? 'bg-[#141311] text-[#FAF8F5] font-medium'
                : 'hover:bg-[#F1ECE4] text-[#141311]/80'
            }`}
          >
            All Objects
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateParam('category', cat.slug)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition flex justify-between items-center cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-[#141311] text-[#FAF8F5] font-medium'
                  : 'hover:bg-[#F1ECE4] text-[#141311]/80'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-60">{cat.product_count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs uppercase tracking-[0.2em] text-[#141311]/50 font-semibold mb-3">
          Price Range (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => updateParam('min_price', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2DBD0] text-xs focus:outline-none focus:border-[#141311]"
          />
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => updateParam('max_price', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2DBD0] text-xs focus:outline-none focus:border-[#141311]"
          />
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={inStock === 'true'}
            onChange={(e) => updateParam('in_stock', e.target.checked ? 'true' : '')}
            className="rounded accent-[#141311] w-4 h-4"
          />
          <span>In Stock Only</span>
        </label>
      </div>

      {(selectedCategory || searchQuery || minPrice || maxPrice || inStock) && (
        <button
          onClick={clearAllFilters}
          className="w-full py-2.5 rounded-full border border-[#141311]/30 text-xs font-semibold hover:bg-[#141311] hover:text-white transition cursor-pointer"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2DBD0]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            The Archive
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">
            Curated Objects
          </h1>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-white border border-[#E2DBD0] rounded-full px-4 py-2 w-full sm:w-64">
            <Search size={15} className="text-[#141311]/40 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => updateParam('search', e.target.value)}
              placeholder="Search name, brand..."
              className="bg-transparent text-xs w-full focus:outline-none"
            />
            {searchQuery && (
              <button onClick={() => updateParam('search', '')} className="cursor-pointer">
                <X size={14} className="text-[#141311]/40" />
              </button>
            )}
          </div>

          <select
            value={ordering}
            onChange={(e) => updateParam('ordering', e.target.value)}
            className="px-4 py-2 rounded-full bg-white border border-[#E2DBD0] text-xs font-medium focus:outline-none cursor-pointer"
          >
            <option value="-created_at">Sort: Newest Arrivals</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="name">Alphabetical (A–Z)</option>
          </select>

          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="lg:hidden flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-medium"
          >
            <SlidersHorizontal size={14} /> Filters
          </button>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="lg:hidden mt-6 p-6 rounded-2xl bg-[#F1ECE4] border border-[#E2DBD0]">
          <FilterPanel />
        </div>
      )}

      {/* Main Content */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <FilterPanel />
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <p className="text-xs text-[#141311]/60 mb-6">
            Showing {products.length} of {count} objects
          </p>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, idx) => (
                <div key={idx} className="space-y-3 animate-pulse">
                  <div className="aspect-[4/5] rounded-2xl bg-[#E2DBD0]/60" />
                  <div className="h-4 bg-[#E2DBD0]/60 rounded w-3/4" />
                  <div className="h-4 bg-[#E2DBD0]/60 rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 rounded-3xl bg-[#F1ECE4]/60 border border-[#E2DBD0]">
              <h3 className="font-editorial text-3xl font-semibold mb-2">No matching objects</h3>
              <p className="text-xs text-[#141311]/60 mb-6">
                Try adjusting your price range, search term, or category filter.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-6 py-2.5 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-medium cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
                className="p-2.5 rounded-full border border-[#E2DBD0] disabled:opacity-40 hover:bg-[#141311] hover:text-white transition cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-medium px-3">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => updateParam('page', String(page + 1))}
                className="p-2.5 rounded-full border border-[#E2DBD0] disabled:opacity-40 hover:bg-[#141311] hover:text-white transition cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}