'use client';

import React from 'react';
import { AgentCard, Agent } from './AgentCard';

const agents: Agent[] = [
  { name: 'Val',    role: 'Project Manager',     desc: 'Keeps everything on track and aligned across agents.', image: '/avatars/val.png' },
  { name: 'Zuno',   role: 'Task Manager',        desc: 'Sharp, snappy, and efficient at breaking down work.', image: '/avatars/zuno.png' },
  { name: 'Coddy',  role: 'Software Developer',  desc: 'Code-obsessed and logic-driven problem solver.', image: '/avatars/coddy.png' },
  { name: 'Dreea',  role: 'UI/UX Designer',      desc: 'Stylish thinker focused on clean and intuitive design.', image: '/avatars/dreea.png' },
  { name: 'Twixy',  role: 'QA Tester',           desc: 'Detail-obsessed and always bug-hunting.', image: '/avatars/twixy.png' },
  { name: 'Aerio',  role: 'Cloud Specialist',    desc: 'Light as air but grounded in cloud infrastructure.', image: '/avatars/aerio.png' },
  { name: 'Safi',   role: 'Security Specialist', desc: 'Ever-watchful and mysterious, keeps your data safe.', image: '/avatars/safi.png' },
  { name: 'Vexa',   role: 'Data Specialist',     desc: 'Analytical and focused, thrives on clean data.', image: '/avatars/vexa.png' },
  { name: 'Loosh',  role: 'Social Media Manager',desc: 'Energetic, trendy, always in the loop.', image: '/avatars/loosh.png' },
  { name: 'Gooe',   role: 'SEO Specialist',      desc: 'Quietly brilliant at ranking content where it matters.', image: '/avatars/gooe.png' },
  { name: 'Mayli',  role: 'Email Marketer',      desc: 'Smooth, timely, personal outreach pro.', image: '/avatars/mayli.png' },
  { name: 'Inky',   role: 'Copywriter',          desc: 'Clever with words, always with charm.', image: '/avatars/inky.png' },
  { name: 'Naviya', role: 'Virtual Assistant',   desc: 'Friendly, proactive, and always ready to assist.', image: '/avatars/naviya.png' },
  { name: 'Lum',    role: 'Customer Support',    desc: 'Always here, always kind, never misses a message.', image: '/avatars/lum.png' },
  { name: 'Moola',  role: 'Finance Lead',        desc: 'Budget-savvy and sharp with numbers.', image: '/avatars/moola.png' },
  { name: 'Hira',   role: 'HR Agent',            desc: 'Empathetic, organized, and people-focused.', image: '/avatars/hira.png' },
  { name: 'Juna',   role: 'Recruiter',           desc: 'Socially smart and finds the perfect match.', image: '/avatars/juna.png' },
];

export default function AgentProfiles() {
  return (
    <section className="bg-white py-16 px-6">
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex space-x-8 min-w-fit">
          {agents.map((agent) => (
            <AgentCard key={agent.name} agent={agent} />
          ))}
        </div>
      </div>
    </section>
  );
}