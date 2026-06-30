// src/components/landing/Features.jsx
import { SectionTitle } from '../ui/SectionTitle';
import { FeatureCard } from '../ui/FeatureCard';
import { features } from '../../constants/features';

export const Features = () => {
  return (
    <section id="features" className="py-24 px-8 bg-[#FAFAFA]">
      <SectionTitle 
        title="Everything You Need for Continuity" 
        subtitle="A comprehensive suite of tools built to preserve your business legacy." 
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {features.map((feature, idx) => (
          <FeatureCard key={idx} {...feature} />
        ))}
      </div>
    </section>
  );
};