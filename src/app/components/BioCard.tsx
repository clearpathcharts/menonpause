'use client';
import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { CheckCircle, Link as LinkIcon, Mail, Phone, MapPin, Users, MessageSquare, Bell, MoreHorizontal, Settings, Pin, Layout, Video, Image as ImageIcon, Heart } from 'lucide-react';

const BioCard = () => {
  const [activeTab, setActiveTab] = React.useState('feed');
  const [mounted, setMounted] = React.useState(false);
  const fluorescentGreen = '#39FF14';
  const fluorescentPink = '#FF007F';

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative w-full rounded-2xl overflow-hidden bg-[#111] border border-white/10 shadow-2xl mb-6"
      style={{ boxShadow: `0 0 30px rgba(255, 0, 127, 0.1)` }}
    >
      {/* Cover Photo Placeholder */}
      <div className="relative h-48 w-full bg-gradient-to-br from-gray-800 to-gray-900">
        <div className="absolute inset-0 bg-gradient-to-t from-[#111] to-transparent opacity-60" />
      </div>

      {/* Profile Info Container */}
      <div className="px-6 pb-6 relative">
        {/* Profile Picture */}
        <div className="relative -mt-16 mb-4">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="relative w-32 h-32 rounded-full border-4 border-[#111] overflow-hidden shadow-xl"
            style={{ boxShadow: `0 0 20px ${fluorescentPink}44` }}
          >
            <div 
              className="w-full h-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl"
            >
              RF
            </div>
          </motion.div>
          {/* Verification Badge */}
          <div className="absolute bottom-2 right-2 bg-[#111] rounded-full p-1">
            <CheckCircle className="w-6 h-6 text-blue-500 fill-blue-500" />
          </div>
        </div>

        {/* Identity */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
              Rick Floyd
            </h1>
            <p className="text-lg font-mono" style={{ color: fluorescentPink }}>@RickFloyd</p>
          </div>
          <div className="flex gap-2">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-2 rounded-full font-bold text-black transition-all"
              style={{ backgroundColor: fluorescentGreen, boxShadow: `0 0 15px ${fluorescentGreen}66` }}
            >
              Follow
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-full border border-white/20 text-white hover:bg-white/10 transition-all"
            >
              <MessageSquare className="w-5 h-5" />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-full border border-white/20 text-white hover:bg-white/10 transition-all"
            >
              <Bell className="w-5 h-5" />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-full border border-white/20 text-white hover:bg-white/10 transition-all"
              title="Settings (Internal)"
            >
              <Settings className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* Biography */}
        <div className="mb-6">
          <p className="text-gray-300 text-lg leading-relaxed mb-4">
            Expert in <span style={{ color: fluorescentGreen }}>Trading Anarchy</span> and <span style={{ color: fluorescentPink }}>Clear Path Understanding</span>. 
            Mission: Navigating the Reverse Puberty with clarity, community, and professional pride.
          </p>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {['#TradingAnarchy', '#ClearPath', '#MenOnPause', '#InstitutionalTrading'].map((tag) => (
              <span key={tag} className="text-sm font-medium px-3 py-1 rounded-full bg-white/5 text-gray-400 border border-white/10">
                {tag}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-400">
            <a href="https://clearpathunderstanding.com" target="_blank" className="flex items-center gap-2 hover:text-white transition-colors">
              <LinkIcon className="w-4 h-4" />
              clearpathunderstanding.com
            </a>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              San Francisco, CA
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              rick@tradinganarchy.com
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              +1 (555) TRADING
            </div>
          </div>
        </div>

        {/* Content Feed Tabs */}
        <div className="flex items-center gap-8 mt-8 border-b border-white/10">
          {[
            { id: 'feed', label: 'Main Feed', icon: Layout },
            { id: 'pinned', label: 'Pinned', icon: Pin },
            { id: 'media', label: 'Media', icon: Video },
            { id: 'highlights', label: 'Highlights', icon: Heart },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex items-center gap-2 pb-4 px-2 relative transition-colors"
              style={{ color: activeTab === tab.id ? fluorescentGreen : '#666' }}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-bold text-sm uppercase tracking-widest">{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 rounded-full"
                  style={{ backgroundColor: fluorescentGreen }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Metrics (Moved below tabs for better layout) */}
        <div className="flex items-center gap-6 pt-6 mt-4">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-xl">12.5K</span>
            <span className="text-gray-500 text-sm">Followers</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-xl">842</span>
            <span className="text-gray-500 text-sm">Following</span>
          </div>
          <div className="flex -space-x-2 ml-auto items-center">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-[#111] bg-gray-700 flex items-center justify-center text-[8px] text-white">
                U{i}
              </div>
            ))}
            <span className="text-xs text-gray-500 ml-3 flex items-center gap-1">
              <Users className="w-3 h-3" />
              Followed by 12 mutuals
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BioCard;
