// src/pages/Landing.jsx
import { 
  Navbar, 
  Hero, 
  Problem, 
  Features, 
  WhyVirasat, 
  CTA, 
  Footer 
} from '../components/landing';

export default function Landing() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] font-['Inter'] selection:bg-[#0F766E]/20">
      <Navbar />
      <Hero />
      <Problem />
      <Features />
      <WhyVirasat />
      <CTA />
      <Footer />
    </main>
  );
}