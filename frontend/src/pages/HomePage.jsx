import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products/featured/'),
          api.get('/categories/'),
        ]);
        setFeaturedProducts(prodRes.data);
        setCategories(catRes.data.results || catRes.data);
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div>
      {/* Editorial Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F1ECE4] border border-[#E2DBD0] text-xs font-medium tracking-wide text-[#141311]/80">
              <Sparkles size={13} className="text-[#C85A32]" />
              <span>Autumn / Winter Objects — Edition 04</span>
            </div>

            <h1 className="font-editorial text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.04] text-[#141311]">
              Quiet design for <span className="italic font-normal text-[#C85A32]">deliberate</span> living.
            </h1>

            <p className="text-base text-[#141311]/70 max-w-lg leading-relaxed">
              We partner with independent industrial designers to craft acoustic instruments, architectural carry, and tactile desk tools built to age with grace.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/products"
                className="px-7 py-3.5 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-medium flex items-center gap-2 hover:bg-[#C85A32] transition-colors"
              >
                Explore Collection <ArrowRight size={16} />
              </Link>
              <Link
                to="/about"
                className="px-7 py-3.5 rounded-full border border-[#141311]/25 text-sm font-medium hover:border-[#141311] transition"
              >
                Our Philosophy
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/4.3] rounded-3xl overflow-hidden bg-[#F1ECE4] border border-[#E2DBD0]">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85"
                alt="Aether Studio Headphones"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-5 left-5 right-5 sm:right-auto bg-[#FAF8F5]/95 backdrop-blur-md p-4 rounded-2xl border border-[#E2DBD0] shadow-lg max-w-xs">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
                  Featured Object
                </p>
                <p className="font-editorial text-xl font-semibold mt-0.5">
                  Aether ANC Studio Headphones
                </p>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold mt-2 underline underline-offset-4 hover:text-[#C85A32]"
                >
                  Shop Acoustics <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Explorer Strip */}
      {categories.length > 0 && (
        <section className="border-y border-[#E2DBD0] bg-[#F1ECE4]/50 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-7">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#141311]/50 font-semibold">
                  Departments
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-1">
                  Browse by Discipline
                </h2>
              </div>
              <Link
                to="/products"
                className="text-xs font-semibold uppercase tracking-wider hover:text-[#C85A32] transition"
              >
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.slug}`}
                  className="group p-6 rounded-2xl bg-[#FAF8F5] border border-[#E2DBD0] hover:border-[#141311] transition-all flex flex-col justify-between min-h-[140px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#C85A32] font-semibold">
                      {cat.product_count} {cat.product_count === 1 ? 'Object' : 'Objects'}
                    </span>
                    <ArrowRight
                      size={16}
                      className="text-[#141311]/40 group-hover:text-[#141311] group-hover:translate-x-1 transition-all"
                    />
                  </div>
                  <div>
                    <h3 className="font-editorial text-2xl font-semibold">{cat.name}</h3>
                    <p className="text-xs text-[#141311]/60 line-clamp-1 mt-1">{cat.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
              Curated Selection
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">
              Signature Pieces
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold hover:text-[#C85A32] transition"
          >
            Shop Full Catalog <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="space-y-3 animate-pulse">
                <div className="aspect-[4/5] rounded-2xl bg-[#E2DBD0]/60" />
                <div className="h-4 bg-[#E2DBD0]/60 rounded w-2/3" />
                <div className="h-4 bg-[#E2DBD0]/60 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Value Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#F1ECE4] border border-[#E2DBD0] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <Truck size={22} className="text-[#C85A32]" />
            <h3 className="font-editorial text-2xl font-semibold">Insured Express Dispatch</h3>
            <p className="text-xs text-[#141311]/70 leading-relaxed">
              Every order is dispatched within 24 hours in plastic-free molded pulp packaging. Free over ₹999.
            </p>
          </div>
          <div className="space-y-2">
            <ShieldCheck size={22} className="text-[#C85A32]" />
            <h3 className="font-editorial text-2xl font-semibold">2-Year Studio Warranty</h3>
            <p className="text-xs text-[#141311]/70 leading-relaxed">
              Direct hardware replacement and lifetime repair support on every mechanical and acoustic piece.
            </p>
          </div>
          <div className="space-y-2">
            <Sparkles size={22} className="text-[#C85A32]" />
            <h3 className="font-editorial text-2xl font-semibold">Authentic Materials</h3>
            <p className="text-xs text-[#141311]/70 leading-relaxed">
              CNC anodized aluminum, vegetable-tanned full-grain hides, and sapphire crystal—zero faux finishes.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
