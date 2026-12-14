import { useState } from 'react';
import { Mail, MapPin, Clock, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success('Message received. Our concierge will reply within 24 hours.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="pb-10 border-b border-[#E2DBD0]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">Concierge</p>
        <h1 className="font-editorial text-5xl font-semibold mt-1">Get in Touch</h1>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-sm text-[#141311]/75 leading-relaxed">
            Have a question about specifications, order dispatch, or studio commissions? Write to us directly.
          </p>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Mail size={18} className="text-[#C85A32] mt-0.5" />
              <div>
                <p className="font-semibold">Studio Support</p>
                <p className="text-xs text-[#141311]/65">concierge@kansostore.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#C85A32] mt-0.5" />
              <div>
                <p className="font-semibold">Flagship Atelier</p>
                <p className="text-xs text-[#141311]/65">12th Main, Indiranagar, Bengaluru 560038</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock size={18} className="text-[#C85A32] mt-0.5" />
              <div>
                <p className="font-semibold">Hours</p>
                <p className="text-xs text-[#141311]/65">Mon – Sat, 10:00 AM – 7:00 PM IST</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="p-10 rounded-3xl bg-[#F1ECE4] border border-[#E2DBD0] text-center space-y-3">
              <h2 className="font-editorial text-3xl font-semibold">Thank you for writing</h2>
              <p className="text-xs text-[#141311]/70">
                Our team has logged your inquiry and will respond shortly.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-8 rounded-3xl bg-white border border-[#E2DBD0] space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Subject (e.g., Order Inquiry, Warranty)"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="How can we assist you?"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
              />
              <button
                type="submit"
                className="px-7 py-3.5 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#C85A32] transition cursor-pointer"
              >
                <Send size={14} /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}