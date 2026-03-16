// src/app/components/HowItWorks.tsx
'use client';
import { ArrowRight } from 'iconsax-reactjs';
import { motion } from 'framer-motion';

const steps = [
  {
    title: 'Create Your Project',
    desc: 'Start by defining your goal or initiative within Aioka.',
    number: '1',
  },
  {
    title: 'Assign Smart Agents',
    desc: 'Select or auto-assign agents based on the needs of your project.',
    number: '2',
  },
  {
    title: 'Monitor & Scale',
    desc: 'Track progress, get insights, and scale effortlessly.',
    number: '3',
  },
];

const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.15,
      duration: 0.8,
      ease: 'easeOut',
    },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

export default function HowItWorks() {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
      className="relative w-full bg-white text-black py-24 px-6 overflow-hidden"
    >
      {/* blurred animated glow */}
      <div className="absolute -top-40 -left-40 w-[400px] h-[400px] bg-[#ECB6F0] rounded-full blur-[120px] opacity-30 z-0 animate-pulse" />
      <div className="absolute -bottom-40 -right-40 w-[400px] h-[400px] bg-[#FFF97B] rounded-full blur-[100px] opacity-20 z-0 animate-pulse" />

      <motion.div variants={fadeInUp} className="relative z-10 max-w-7xl mx-auto text-center mb-20">
        <h2 className="text-4xl md:text-5xl font-bold font-lufga">How Aioka Works</h2>
        <p className="text-[#555] font-be-vietnam-pro mt-4 text-lg max-w-3xl mx-auto">
          From setup to execution, Aioka keeps you in control.
        </p>
      </motion.div>

      <div className="relative z-10 max-w-6xl mx-auto grid gap-10 md:grid-cols-3">
        {steps.map((step, index) => (
          <motion.div
            key={step.number}
            variants={fadeInUp}
            custom={index}
            whileHover={{ scale: 1.05, rotate: '-0.5deg' }}
            className="p-6 bg-white border border-[#f0f0f0] rounded-2xl hover:shadow-xl transition-all"
          >
            <div className="w-10 h-10 rounded-full bg-[#3640FD] text-white font-bold flex items-center justify-center mb-4">
              {step.number}
            </div>
            <h3 className="text-xl font-semibold font-lufga mb-2">{step.title}</h3>
            <p className="text-[#666] font-be-vietnam-pro text-sm leading-relaxed">{step.desc}</p>
          </motion.div>
        ))}
      </div>

      <motion.div variants={fadeInUp} className="relative z-10 mt-16 text-center">
        <button className="bg-[#3640FD] text-white px-6 py-3 rounded-full font-semibold font-be-vietnam-pro hover:bg-[#2b2eef] transition">
          Get Started Now <ArrowRight size="18" className="inline ml-2" />
        </button>
      </motion.div>
    </motion.section>
  );
}