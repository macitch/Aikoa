// src/app/components/Footer.tsx
'use client';
import { Facebook, Instagram } from 'iconsax-reactjs';
import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      viewport={{ once: true }}
      className="relative w-full bg-white text-black py-20 px-6 border-t border-gray-100 overflow-hidden"
    >
      {/* Blurred Background Glow */}
      <div className="absolute -top-40 left-0 w-[400px] h-[400px] bg-[#7AFFA3] rounded-full blur-[140px] opacity-30 z-0" />
      <div className="absolute -bottom-40 right-0 w-[400px] h-[400px] bg-[#ECB6F0] rounded-full blur-[120px] opacity-30 z-0" />

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Logo & About */}
        <div>
          <h2 className="text-2xl font-bold font-lufga mb-4">Aioka</h2>
          <p className="text-[#555] text-sm font-be-vietnam-pro">
            Aioka is your intelligent assistant platform — designed to empower your business with multi-agent automation.
          </p>
        </div>

        {/* Links */}
        <div>
          <h3 className="text-lg font-semibold mb-3 font-lufga">Product</h3>
          <ul className="space-y-2 text-sm text-[#777] font-be-vietnam-pro">
            <li><a href="#" className="hover:text-black transition">Features</a></li>
            <li><a href="#" className="hover:text-black transition">Pricing</a></li>
            <li><a href="#" className="hover:text-black transition">Integrations</a></li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="text-lg font-semibold mb-3 font-lufga">Company</h3>
          <ul className="space-y-2 text-sm text-[#777] font-be-vietnam-pro">
            <li><a href="#" className="hover:text-black transition">About</a></li>
            <li><a href="#" className="hover:text-black transition">Careers</a></li>
            <li><a href="#" className="hover:text-black transition">Blog</a></li>
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <h3 className="text-lg font-semibold mb-3 font-lufga">Follow Us</h3>
          <div className="flex space-x-4">
            <a href="#" className="text-[#777] hover:text-[#3640FD] transition"><Facebook size="20" /></a>
            <a href="#" className="text-[#777] hover:text-[#3640FD] transition"><Instagram size="20" /></a>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-12 text-center text-[#999] text-xs font-be-vietnam-pro">
        © {new Date().getFullYear()} Aioka Inc. All rights reserved.
      </div>
    </motion.footer>
  );
}


