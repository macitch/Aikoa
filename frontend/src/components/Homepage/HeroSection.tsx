'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Typewriter } from 'react-simple-typewriter';
import { ArrowRight } from 'iconsax-reactjs';

export default function HeroSection() {
  const containerRef = useRef(null);
  const headlineRef = useRef(null);
  const subheadingRef = useRef(null);
  const buttonRef = useRef(null);
  const bg1Ref = useRef(null);
  const bg2Ref = useRef(null);

  const [showTypewriter, setShowTypewriter] = useState(false);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo(headlineRef.current, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1 })
      .fromTo(subheadingRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 }, '-=0.6')
      .fromTo(buttonRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, '-=0.6')
      .add(() => setShowTypewriter(true)); // show typing only after transition
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 40;
    const y = (clientY / window.innerHeight - 0.5) * 40;

    gsap.to(bg1Ref.current, {
      x: x,
      y: y,
      duration: 1,
      ease: 'power3.out',
    });

    gsap.to(bg2Ref.current, {
      x: -x,
      y: -y,
      duration: 1,
      ease: 'power3.out',
    });
  };

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen bg-white text-black flex items-center justify-center px-6 md:px-20 py-24 overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Glowing background orbs */}
      <div className="absolute inset-0 z-0">
        <div
          ref={bg1Ref}
          className="absolute top-[-100px] left-[-100px] w-[300px] h-[300px] bg-[#ECB6F0] rounded-full filter blur-[100px] opacity-50"
        />
        <div
          ref={bg2Ref}
          className="absolute bottom-[-100px] right-[-100px] w-[300px] h-[300px] bg-[#7AFFA3] rounded-full filter blur-[100px] opacity-40"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl text-center space-y-10">
        <h1
          ref={headlineRef}
          className="text-5xl md:text-6xl font-bold font-lufga leading-tight"
        >
          Empower your{' '}
          <span className="text-[#3640FD]">
            {showTypewriter && (
              <Typewriter
                words={['workflow.', 'team.', 'automation.', 'future.']}
                loop={0}
                cursor
                cursorStyle="|"
                typeSpeed={70}
                deleteSpeed={40}
                delaySpeed={1000}
              />
            )}
          </span>
        </h1>

        <p
          ref={subheadingRef}
          className="text-lg md:text-xl text-gray-700 font-be-vietnam-pro max-w-2xl mx-auto"
        >
          Aioka lets you design intelligent agents that think, act, and collaborate — so your business can scale smarter.
        </p>

        <div
          ref={buttonRef}
          className="flex flex-wrap gap-4 justify-center"
        >
          <button className="bg-[#3640FD] text-white px-6 py-3 rounded-full font-semibold font-be-vietnam-pro hover:bg-[#2b2eef] transition">
            Get Started
          </button>
          <button className="border border-[#3640FD] text-[#3640FD] px-6 py-3 rounded-full font-semibold font-be-vietnam-pro hover:bg-[#3640FD] hover:text-white transition">
            Learn More <ArrowRight size={18} className="inline ml-2" />
          </button>
        </div>
      </div>
    </section>
  );
}