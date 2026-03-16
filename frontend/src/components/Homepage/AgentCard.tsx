'use client';

import React from 'react';

export interface Agent {
  name: string;
  role: string;
  desc?: string;
  image: string;
}

export const AgentCard = ({ agent }: { agent: Agent }) => {
  return (
    <div className="flex flex-col items-center text-center min-w-[200px] max-w-[240px]">
      <img
        src={agent.image}
        alt={agent.name}
        className="w-full h-[280px] object-cover grayscale"
      />
      <div className="mt-3">
        <h4 className="text-lg font-semibold text-black">{agent.name}</h4>
        <p className="text-gray-500 text-sm">{agent.role}</p>
      </div>
    </div>
  );
};