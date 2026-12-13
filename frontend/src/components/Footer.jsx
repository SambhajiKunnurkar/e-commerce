import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#141311] text-[#FAF8F5] mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-baseline gap-1.5">
            <span className="font-editorial text-3xl font-bold tracking-tight">KANSO</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#C85A32]" />
          </div>
          <p className="text-sm text-[#FAF8F5]/70 max-w-md leading-relaxed">
            Thoughtfully engineered acoustic gear, architectural carry, and workspace objects designed to outlast seasonal trends.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#FAF8F5]/50 font-semibold">Collection</h4>
          <ul className="space-y-2 text-sm text-[#FAF8F5]/80">
            <li><Link to="/products" className="hover:text-[#C85A32] transition">All Objects</Link></li>
            <li><Link to="/products?category=audio-acoustics" className="hover:text-[#C85A32] transition">Audio & Acoustics</Link></li>
            <li><Link to="/products?category=minimalist-carry" className="hover:text-[#C85A32] transition">Minimalist Carry</Link></li>
            <li><Link to="/products?category=workspace-desk" className="hover:text-[#C85A32] transition">Workspace & Desk</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#FAF8F5]/50 font-semibold">Atelier</h4>
          <ul className="space-y-2 text-sm text-[#FAF8F5]/80">
            <li><Link to="/about" className="hover:text-[#C85A32] transition">Our Design Philosophy</Link></li>
            <li><Link to="/contact" className="hover:text-[#C85A32] transition">Contact & Support</Link></li>
            <li><Link to="/orders" className="hover:text-[#C85A32] transition">Track Order</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 px-4 text-center text-xs text-[#FAF8F5]/50">
        © {new Date().getFullYear()} KANSO Storefront. Crafted with precision.
      </div>
    </footer>
  );
}