// src/components/landing/CTA.jsx
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

export const CTA = () => (
  <section id="contact" className="p-4 sm:p-6 lg:p-8 bg-white text-center">
    <div className="max-w-3xl mx-auto bg-[#FAFAFA] border border-gray-100 rounded-[32px] p-6 sm:p-12 lg:p-16">
      <h2 className="text-4xl font-bold text-[#111827] mb-8">Protect What You've Built.</h2>
      <Link to="/login" className="inline-block">
        <Button>Get Started with Virasat</Button>
      </Link>
    </div>
  </section>
);