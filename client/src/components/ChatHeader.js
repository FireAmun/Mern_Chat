import React from 'react';
import { UserIcon, UsersIcon, PhoneIcon, VideoCameraIcon, EllipsisVerticalIcon } from '@heroicons/react/24/outline';
import { Menu, Transition } from '@headlessui/react';

const ChatHeader = ({ chat, user }) => {
  const getChatName = () => {
    if (chat.type === 'direct') {
      const otherUser = chat.participants.find(p => p._id !== user.id);
      return otherUser?.username || 'Unknown User';
    }
    return chat.name || 'Group Chat';
  };

  const getChatAvatar = () => {
    if (chat.type === 'direct') {
      const otherUser = chat.participants.find(p => p._id !== user.id);
      return otherUser?.avatar;
    }
    return chat.avatar;
  };

  const getOnlineStatus = () => {
    if (chat.type === 'group') {
      const onlineCount = chat.participants.filter(p => p.isOnline && p._id !== user.id).length;
      return `${chat.participants.length} members${onlineCount > 0 ? `, ${onlineCount} online` : ''}`;
    } else {
      const otherUser = chat.participants.find(p => p._id !== user.id);
      if (otherUser?.isOnline) {
        return 'Online';
      } else {
        const lastSeen = otherUser?.lastSeen ? new Date(otherUser.lastSeen) : null;
        if (lastSeen) {
          const now = new Date();
          const diffInMinutes = Math.floor((now - lastSeen) / 60000);
          
          if (diffInMinutes < 1) {
            return 'Just now';
          } else if (diffInMinutes < 60) {
            return `Last seen ${diffInMinutes}m ago`;
          } else if (diffInMinutes < 1440) {
            const hours = Math.floor(diffInMinutes / 60);
            return `Last seen ${hours}h ago`;
          } else {
            return `Last seen ${lastSeen.toLocaleDateString()}`;
          }
        }
        return 'Offline';
      }
    }
  };

  const isOnline = () => {
    if (chat.type === 'group') return false;
    const otherUser = chat.participants.find(p => p._id !== user.id);
    return otherUser?.isOnline;
  };

  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
      {/* Chat Info */}
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {getChatAvatar() ? (
            <img
              src={getChatAvatar()}
              alt={getChatName()}
              className="h-10 w-10 rounded-full"
            />
          ) : (
            <div className="h-10 w-10 bg-gray-300 rounded-full flex items-center justify-center">
              {chat.type === 'direct' ? (
                <UserIcon className="h-5 w-5 text-gray-600" />
              ) : (
                <UsersIcon className="h-5 w-5 text-gray-600" />
              )}
            </div>
          )}
          {/* Online indicator */}
          {chat.type === 'direct' && isOnline() && (
            <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
          )}
        </div>

        {/* Name and Status */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {getChatName()}
          </h2>
          <p className="text-sm text-gray-500">
            {getOnlineStatus()}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-2">
        {/* Call buttons (placeholder) */}
        <button
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          title="Voice Call"
        >
          <PhoneIcon className="h-5 w-5" />
        </button>
        
        <button
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          title="Video Call"
        >
          <VideoCameraIcon className="h-5 w-5" />
        </button>

        {/* More options menu */}
        <Menu as="div" className="relative">
          <Menu.Button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors">
            <EllipsisVerticalIcon className="h-5 w-5" />
          </Menu.Button>
          
          <Transition
            as={React.Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
              <div className="py-1">
                <Menu.Item>
                  {({ active }) => (
                    <button
                      className={`${
                        active ? 'bg-gray-100' : ''
                      } block w-full text-left px-4 py-2 text-sm text-gray-700`}
                    >
                      Chat Info
                    </button>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <button
                      className={`${
                        active ? 'bg-gray-100' : ''
                      } block w-full text-left px-4 py-2 text-sm text-gray-700`}
                    >
                      Search Messages
                    </button>
                  )}
                </Menu.Item>
                {chat.type === 'group' && chat.admin === user.id && (
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={`${
                          active ? 'bg-gray-100' : ''
                        } block w-full text-left px-4 py-2 text-sm text-gray-700`}
                      >
                        Manage Group
                      </button>
                    )}
                  </Menu.Item>
                )}
                <Menu.Item>
                  {({ active }) => (
                    <button
                      className={`${
                        active ? 'bg-gray-100' : ''
                      } block w-full text-left px-4 py-2 text-sm text-red-600`}
                    >
                      Delete Chat
                    </button>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
      </div>
    </div>
  );
};

export default ChatHeader;
