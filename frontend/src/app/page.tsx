// src/app/page.tsx
'use client';
import { motion } from 'framer-motion';
import { TaskSquare, Chart, User } from 'iconsax-reactjs';
import HeroSection from '@/components/Homepage/HeroSection';
import AgentProfiles from '@/components/Homepage/AgentProfiles';
import PowerUps from '@/components/Homepage/PowerUps';
import HowItWorks from '@/components/Homepage/HowItWorks';
import Footer from '@/components/Homepage/Footer';

export default function HomePage() {
  return (
    <main className="font-sans">
      <HeroSection />
      <AgentProfiles />
      <PowerUps />
      <HowItWorks />
      <Footer />
    </main>
  );
}