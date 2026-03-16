'use client';

import { useAuth } from '@/context/AuthProvider';
import { logout } from '@/lib/auth';
import { Notification, ArrowDown2, SearchNormal1 } from 'iconsax-reactjs';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { NotificationModel } from '@/models/NotificationModel';
import { Timestamp } from 'firebase/firestore';

const MOCK_NOTIFICATIONS: NotificationModel[] = Array.from({ length: 12 }, (_, i) => ({
  id: (i + 1).toString(),
  title: `Notification #${i + 1}`,
  message: `This is a mock message for notification ${i + 1}.`,
  read: i % 3 === 0,
  createdAt: Timestamp.fromDate(new Date()),
}));

export default function NavBar() {
  const { userData } = useAuth();
  const router = useRouter();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationModel[]>(MOCK_NOTIFICATIONS);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!dropdownRef.current?.contains(target)) setDropdownOpen(false);
      if (!notifRef.current?.contains(target)) setNotifDropdownOpen(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setNotifDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const totalPages = Math.ceil(notifications.length / itemsPerPage);
  const visibleNotifications = notifications.slice(
    0,
    currentPage * itemsPerPage
  );

  return (
    <header className="flex items-center justify-between w-full h-20 px-6">
      <div className="h-20" />

      {/* Center: Search Bar */}
      <div className="flex-1 flex justify-center">
        <div className="relative w-[400px]">
          <span className="absolute inset-y-0 left-3 flex items-center">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-[#fafafa] shadow z-100">
              <SearchNormal1 size={20} className="text-[#3640FD]" />
            </div>
          </span>
          <input
            type="text"
            placeholder="Search..."
            className="w-full h-16 pl-18 pr-4 text-sm rounded-full backdrop-blur-3xl bg-[#eaeaea] shadow-md text-gray-800"
          />
        </div>
      </div>

      {/* Right side: Notifications + Profile */}
      <div className="flex items-center gap-4">
        {/* 🔔 Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="w-16 h-16 flex items-center justify-center backdrop-blur-3xl bg-[#eaeaea] rounded-full shadow-md transition relative"
          >
            <Notification size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 max-h-80 overflow-y-auto bg-white dark:bg-[#1A1B1E] rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 z-50 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-white mb-2">
                Notifications
              </h3>
              {visibleNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => markAsRead(notif.id)}
                  className={`p-3 rounded-lg text-sm cursor-pointer transition ${
                    notif.read
                      ? 'bg-gray-100 dark:bg-gray-800'
                      : 'bg-blue-100 dark:bg-blue-900'
                  }`}
                >
                  <p className="font-medium">{notif.title}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {notif.message}
                  </p>
                </div>
              ))}
              {currentPage < totalPages && (
                <button
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="text-sm w-full mt-2 text-center text-blue-600 dark:text-blue-300 hover:underline"
                >
                  Load more
                </button>
              )}
            </div>
          )}
        </div>

        {/* 👤 User Info */}
        {userData && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 w-48 h-16 px-5 rounded-full backdrop-blur-3xl bg-[#eaeaea] shadow-md transition text-sm"
            >
              {userData.photoURL ? (
                <Image
                  src={userData.photoURL}
                  alt="User avatar"
                  width={48}
                  height={48}
                  className="rounded-full"
                />
              ) : (
                <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center text-white text-sm">
                  {userData.firstName?.charAt(0) ?? 'U'}
                </div>
              )}
              <span className="text-sm font-medium text-gray-800 dark:text-white whitespace-nowrap">
                {userData.firstName} {userData.lastName}
              </span>
              <ArrowDown2 size={18} className="text-gray-600 dark:text-gray-300" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1A1B1E] rounded-3xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
                <button
                  className="w-full h-14 text-left px-5 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm text-gray-800 dark:text-gray-100"
                  onClick={() => {
                    setDropdownOpen(false);
                    router.push('/dashboard/settings');
                  }}
                >
                  Account Settings
                </button>
                <button
                  className="w-full h-14 text-left px-5 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm text-red-500"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}