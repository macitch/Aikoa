'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  User,
  TaskSquare,
  Folder,
  Notification,
  Chart,
  Setting2,
  Activity
} from 'iconsax-reactjs';

const navItems = [
  { icon: Home, path: '/dashboard', label: 'Dashboard' },
  { icon: User, path: '/dashboard/agents', label: 'Agents' },
  { icon: Folder, path: '/dashboard/projects', label: 'Projects' },
  { icon: TaskSquare, path: '/dashboard/tasks', label: 'Tasks' },
  { icon: Notification, path: '/dashboard/notifications', label: 'Notifications' },
  { icon: Chart, path: '/dashboard/analytics', label: 'Analytics' },
  { icon: Setting2, path: '/dashboard/settings', label: 'Settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="w-20 flex flex-col items-center justify-center fixed top-0 left-2 h-full pointer-events-none">
      <aside className="backdrop-blur-3xl bg-[#eaeaea] dark:bg-white/10 rounded-full p-4 shadow-md space-y-6 pointer-events-auto">
        {navItems.map((item, idx) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;

          return (
            <div
              key={idx}
              onClick={() => router.push(item.path)}
              title={item.label}
              className={`p-3 rounded-full cursor-pointer hover:bg-[#3640FD] transition ${
                isActive ? 'bg-[#3640FD]' : ''
              }`}
            >
              <Icon size={20} color={isActive ? '#ffffff' : '#000000'} />
            </div>
          );
        })}
      </aside>
    </div>
  );
}