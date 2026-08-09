// src/components/landing/WhyVirasat.jsx
import { SectionTitle } from '../ui/SectionTitle';

export const WhyVirasat = () => {
  const comparisons = [
    { trad: "Paper Records", vir: "AI Memory" },
    { trad: "Manual Tracking", vir: "Real-time Dashboard" },
    { trad: "Owner Dependency", vir: "Seamless Continuity" },
    { trad: "No Succession Plan", vir: "Nominee Access Portal" }
  ];

  return (
    <section id="about" className="p-4 sm:p-6 lg:p-8 bg-white">
      <SectionTitle title="Virasat vs. Traditional Methods" />
      <div className="max-w-3xl mx-auto border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-2 bg-gray-50 p-4 font-bold text-sm text-gray-600">
          <div>TRADITIONAL</div>
          <div className="text-[#0F766E]">VIRASAT</div>
        </div>
        {comparisons.map((item, idx) => (
          <div key={idx} className="grid grid-cols-2 p-6 border-t border-gray-100 text-sm">
            <div className="text-gray-500">{item.trad}</div>
            <div className="font-semibold text-gray-900">{item.vir}</div>
          </div>
        ))}
      </div>
      <p className="text-center mt-12 text-gray-600 font-medium italic">
        Virasat doesn't just manage businesses—it preserves them.
      </p>
    </section>
  );
};