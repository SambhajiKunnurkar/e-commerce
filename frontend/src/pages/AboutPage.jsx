import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="space-y-5 max-w-3xl">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
          Our Manifesto
        </p>
        <h1 className="font-editorial text-5xl sm:text-6xl font-semibold leading-tight">
          Less noise, better objects.
        </h1>
        <p className="text-base text-[#141311]/75 leading-relaxed">
          KANSO was founded on a simple conviction: the tools you touch every day—your headphones, your desk lamp, your carry pack—should feel calm, repairable, and honest in their materials.
        </p>
      </div>

      <div className="aspect-[16/8] rounded-3xl overflow-hidden bg-[#F1ECE4] border border-[#E2DBD0]">
        <img
          src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85"
          alt="KANSO Industrial Design Studio"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
        <div className="p-6 rounded-2xl bg-[#F1ECE4] border border-[#E2DBD0] space-y-2">
          <span className="font-editorial text-3xl font-bold text-[#C85A32]">01</span>
          <h3 className="font-editorial text-2xl font-semibold">Honest Materials</h3>
          <p className="text-xs text-[#141311]/70 leading-relaxed">
            Bead-blasted aluminum, solid brass, and vegetable-tanned leather that develop character rather than wearing out.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-[#F1ECE4] border border-[#E2DBD0] space-y-2">
          <span className="font-editorial text-3xl font-bold text-[#C85A32]">02</span>
          <h3 className="font-editorial text-2xl font-semibold">Small-Batch Precision</h3>
          <p className="text-xs text-[#141311]/70 leading-relaxed">
            Every production run is individually inspected and serialized before leaving our studio.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-[#F1ECE4] border border-[#E2DBD0] space-y-2">
          <span className="font-editorial text-3xl font-bold text-[#C85A32]">03</span>
          <h3 className="font-editorial text-2xl font-semibold">Built to Service</h3>
          <p className="text-xs text-[#141311]/70 leading-relaxed">
            Modular screws instead of glue—so batteries, ear cushions, and straps can be refreshed for years.
          </p>
        </div>
      </div>

      <div className="pt-4">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#141311] text-[#FAF8F5] text-sm font-semibold hover:bg-[#C85A32] transition"
        >
          Explore the Collection <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}