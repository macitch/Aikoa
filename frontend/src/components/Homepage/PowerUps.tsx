// src/app/components/PowerUps.tsx
'use client';
import { Code, Message, Magicpen } from 'iconsax-reactjs';
import { motion } from 'framer-motion';

const powerUps = [
  {
    title: 'Auto-Task Assignment',
    desc: 'Distribute work intelligently across your AI agents based on role and availability.',
    icon: <Code size="32" variant="Bold" className="text-[#3640FD] mb-4" />,
  },
  {
    title: 'Smart Email Drafts',
    desc: 'Let Aioka write personalized, context-aware email responses for you.',
    icon: <Message size="32" variant="Bold" className="text-[#3640FD] mb-4" />,
  },
  {
    title: 'Dynamic Reports',
    desc: 'Generate beautiful, real-time insights into your projects and performance.',
    icon: <Magicpen size="32" variant="Bold" className="text-[#3640FD] mb-4" />,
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

export default function PowerUps() {
  return (
    <motion.section
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={staggerContainer}
      className="relative w-full bg-white text-black py-24 px-6 overflow-hidden"
    >
      {/* animated background glow */}
      <div className="absolute -top-40 -left-40 w-[400px] h-[400px] bg-[#FFF97B] rounded-full blur-[120px] opacity-30 z-0 animate-pulse" />
      <div className="absolute -bottom-40 -right-40 w-[400px] h-[400px] bg-[#F77273] rounded-full blur-[100px] opacity-20 z-0 animate-pulse" />

      <motion.div variants={fadeInUp} className="relative z-10 max-w-7xl mx-auto text-center mb-20">
        <h2 className="text-4xl md:text-5xl font-bold font-lufga">Power Up Your Workflow</h2>
        <p className="text-[#555] font-be-vietnam-pro mt-4 text-lg max-w-3xl mx-auto">
          Aioka delivers intelligent capabilities that supercharge how you work.
        </p>
      </motion.div>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 max-w-6xl mx-auto text-left">
        {powerUps.map((power, index) => (
          <motion.div
            key={power.title}
            variants={fadeInUp}
            custom={index}
            whileHover={{ scale: 1.05, rotate: '-0.5deg' }}
            className="p-6 bg-white border border-[#f0f0f0] rounded-2xl hover:shadow-2xl transition-all duration-300"
          >
            {power.icon}
            <h3 className="text-xl font-semibold font-lufga mb-2">{power.title}</h3>
            <p className="text-[#666] font-be-vietnam-pro text-sm leading-relaxed">{power.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}