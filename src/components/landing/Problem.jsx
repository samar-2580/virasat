// src/components/landing/Problem.jsx
import { SectionTitle } from '../ui/SectionTitle';

export const Problem = () => {
  const risks = [
    { title: "Knowledge Trapped", desc: "Critical business insights remain exclusively with the owner." },
    { title: "Scattered Records", desc: "Data is fragmented across notebooks, messages, and files." },
    { title: "Payment Delays", desc: "Operational friction leads to missed collection deadlines." },
    { title: "Nominee Confusion", desc: "Families struggle to maintain operations during an emergency." }
  ];

  return (
    <section className="p-4 sm:p-6 lg:p-8 bg-white">
      <SectionTitle 
        title="Every Business Has One Hidden Risk" 
        subtitle="Unpreparedness is the silent partner of every small business owner." 
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
        {risks.map((risk, idx) => (
          <div key={idx} className="p-6 border border-gray-100 rounded-2xl bg-gray-50/50">
            <h3 className="font-bold text-gray-900 mb-2">{risk.title}</h3>
            <p className="text-sm text-gray-500">{risk.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};