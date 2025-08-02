import React from 'react';
import { 
  ChatBubbleLeftRightIcon, 
  UsersIcon, 
  DevicePhoneMobileIcon, 
  LockClosedIcon,
  SparklesIcon,
  HeartIcon
} from '@heroicons/react/24/outline';

const WelcomeScreen = () => {
  return (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-secondary-50/30 via-white to-success-50/30 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-success-200/20 to-secondary-200/20 rounded-full blur-3xl animate-pulse-subtle"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-secondary-200/20 to-success-200/20 rounded-full blur-3xl animate-pulse-subtle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-success-100/10 to-secondary-100/10 rounded-full blur-3xl animate-pulse-subtle" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="text-center relative z-10 animate-fade-in">
        {/* Main icon with animation */}
        <div className="relative mx-auto mb-8">
          <div className="h-32 w-32 bg-gradient-to-r from-success-500 to-success-600 rounded-3xl flex items-center justify-center mb-6 shadow-soft-lg mx-auto animate-bounce-subtle">
            <ChatBubbleLeftRightIcon className="h-16 w-16 text-white" />
          </div>
          <div className="absolute -top-2 -right-2 h-8 w-8 bg-gradient-to-r from-success-400 to-success-500 rounded-full flex items-center justify-center shadow-soft animate-bounce-subtle" style={{ animationDelay: '0.5s' }}>
            <HeartIcon className="h-5 w-5 text-white" />
          </div>
          <div className="absolute -bottom-2 -left-2 h-6 w-6 bg-gradient-to-r from-warning-400 to-warning-500 rounded-full flex items-center justify-center shadow-soft animate-bounce-subtle" style={{ animationDelay: '1s' }}>
            <SparklesIcon className="h-4 w-4 text-white" />
          </div>
        </div>

        {/* Title and description */}
        <div className="mb-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <h3 className="text-3xl font-bold bg-gradient-to-r from-secondary-800 via-primary-600 to-secondary-800 bg-clip-text text-transparent mb-4">
            Welcome to MERN Chat
          </h3>
          <p className="text-lg text-secondary-600 mb-2 max-w-md mx-auto leading-relaxed">
            Connect with friends and colleagues in real-time
          </p>
          <p className="text-sm text-secondary-500 max-w-sm mx-auto">
            Select a conversation to start messaging or create a new chat to get the conversation flowing.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto mb-8 animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <div className="group p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-secondary-200/50 hover:bg-white/80 hover:shadow-soft transition-all duration-300 hover:scale-105">
            <div className="h-10 w-10 bg-gradient-to-r from-success-500 to-success-600 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-200">
              <ChatBubbleLeftRightIcon className="h-5 w-5 text-white" />
            </div>
            <p className="text-xs font-medium text-secondary-700">Real-time messaging</p>
          </div>

          <div className="group p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-secondary-200/50 hover:bg-white/80 hover:shadow-soft transition-all duration-300 hover:scale-105">
            <div className="h-10 w-10 bg-gradient-to-r from-secondary-500 to-secondary-600 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-200">
              <UsersIcon className="h-5 w-5 text-white" />
            </div>
            <p className="text-xs font-medium text-secondary-700">Group conversations</p>
          </div>

          <div className="group p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-secondary-200/50 hover:bg-white/80 hover:shadow-soft transition-all duration-300 hover:scale-105">
            <div className="h-10 w-10 bg-gradient-to-r from-success-500 to-success-600 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-200">
              <DevicePhoneMobileIcon className="h-5 w-5 text-white" />
            </div>
            <p className="text-xs font-medium text-secondary-700">Mobile responsive</p>
          </div>

          <div className="group p-4 bg-white/60 backdrop-blur-sm rounded-2xl border border-secondary-200/50 hover:bg-white/80 hover:shadow-soft transition-all duration-300 hover:scale-105">
            <div className="h-10 w-10 bg-gradient-to-r from-error-500 to-error-600 rounded-xl flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform duration-200">
              <LockClosedIcon className="h-5 w-5 text-white" />
            </div>
            <p className="text-xs font-medium text-secondary-700">Secure & private</p>
          </div>
        </div>

        {/* Call to action */}
        <div className="animate-slide-up" style={{ animationDelay: '0.9s' }}>
          <p className="text-sm text-secondary-500 font-medium">
            Ready to start chatting? 
            <span className="block mt-1 text-success-600">
              Select a conversation or create a new one! 
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
