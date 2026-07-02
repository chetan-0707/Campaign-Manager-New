import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CampaignList from './components/CampaignList';
import CampaignWizard from './components/CampaignWizard';
import CampaignStats from './components/CampaignStats';
import AdminLogin from './components/AdminLogin';
import { INITIAL_CAMPAIGNS } from './mockData';
import { Campaign } from './types';
import { Sparkles, Camera, UploadCloud, X, Image as ImageIcon } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces', // Female Tech Lead
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces', // Male Founder
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces', // Female Director
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces', // Male Executive
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=faces', // Professional Female
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=faces'  // Friendly Tech Lead Male
];
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Authentication State
  const [user, setUser] = useState<{ name: string; email: string; avatar: string } | null>(() => {
    const saved = localStorage.getItem('admin_session');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {
        return null;
      }
    }
    return null;
  });

  // Application view states: 'campaigns' (list), 'create' (wizard creator), 'stats' (analytics dashboard)
  const [currentView, setCurrentView] = useState<'campaigns' | 'create' | 'stats'>('campaigns');
  
  // Database state
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [campaignToEdit, setCampaignToEdit] = useState<Campaign | null>(null);

  // Profile Picture state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [avatarUploadError, setAvatarUploadError] = useState<string | null>(null);

  // Layout responsiveness & visual theme toggler
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'sunset' | 'ocean'>(() => {
    return (localStorage.getItem('themeMode') as 'light' | 'dark' | 'sunset' | 'ocean') || 'light';
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isDark = themeMode === 'dark' || themeMode === 'ocean';

  // Apply appropriate classes to document element dynamically and persist theme choice
  useEffect(() => {
    document.documentElement.classList.remove('dark', 'theme-sunset', 'theme-ocean');
    
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (themeMode === 'ocean') {
      document.documentElement.classList.add('dark', 'theme-ocean');
    } else if (themeMode === 'sunset') {
      document.documentElement.classList.add('theme-sunset');
    }
    
    localStorage.setItem('themeMode', themeMode);
  }, [themeMode]);

  // Adjust sidebar state on mobile view ports on initial mount
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    handleResize(); // trigger once on start
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Flash toast message helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Actions
  const handleSelectCampaign = (id: string) => {
    setSelectedCampaignId(id);
    setCurrentView('stats');
  };

  const handleSyncCRM = (id: string) => {
    setCampaigns(
      campaigns.map((c) =>
        c.id === id ? { ...c, crmStatus: 'Synced', crmLastSynced: 'Just now' } : c
      )
    );
    showToast('Campaign successfully synchronized with your CRM pipeline.');
  };

  const handleToggleStatus = (id: string) => {
    setCampaigns(
      campaigns.map((c) => {
        if (c.id === id) {
          const nextStatus = c.status === 'Running' ? 'Paused' : 'Running';
          showToast(`Campaign status updated to ${nextStatus}.`);
          return { ...c, status: nextStatus };
        }
        return c;
      })
    );
  };

  const handleDuplicate = (id: string) => {
    const original = campaigns.find((c) => c.id === id);
    if (original) {
      const copy: Campaign = {
        ...original,
        id: Math.random().toString(36).substr(2, 9),
        name: `${original.name} (Copy)`,
        createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        crmStatus: 'Not Synced'
      };
      setCampaigns([...campaigns, copy]);
      showToast(`Duplicated campaign: "${original.name}" successfully.`);
    }
  };

  const handleDelete = (id: string) => {
    const toDelete = campaigns.find((c) => c.id === id);
    if (toDelete) {
      if (confirm(`Are you sure you want to delete campaign: "${toDelete.name}"?`)) {
        setCampaigns(campaigns.filter((c) => c.id !== id));
        showToast('Campaign deleted successfully.');
        if (selectedCampaignId === id) {
          setSelectedCampaignId(null);
          setCurrentView('campaigns');
        }
      }
    }
  };

  const handleEditCampaign = (id: string) => {
    const camp = campaigns.find((c) => c.id === id);
    if (camp) {
      setCampaignToEdit(camp);
      setCurrentView('create');
    }
  };

  const handleLaunchCampaign = (newCampaign: Campaign) => {
    if (campaignToEdit) {
      setCampaigns(campaigns.map((c) => c.id === campaignToEdit.id ? newCampaign : c));
      setSelectedCampaignId(newCampaign.id);
      setCurrentView('stats');
      showToast(`Campaign "${newCampaign.name}" updated successfully!`);
      setCampaignToEdit(null);
    } else {
      setCampaigns([newCampaign, ...campaigns]);
      setSelectedCampaignId(newCampaign.id);
      setCurrentView('stats');
      showToast(`"${newCampaign.name}" launched successfully with active sender Edgar Jones!`);
    }
  };

  const handleUpdateAvatar = (newAvatarUrl: string) => {
    if (user) {
      const updatedUser = { ...user, avatar: newAvatarUrl };
      setUser(updatedUser);
      localStorage.setItem('admin_session', JSON.stringify(updatedUser));
      showToast('Profile picture updated successfully!');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setAvatarUploadError('Image size exceeds 2MB limit.');
        return;
      }
      setAvatarUploadError(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (base64) {
          handleUpdateAvatar(base64);
          setShowProfileModal(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setAvatarUploadError('Image size exceeds 2MB limit.');
        return;
      }
      setAvatarUploadError(null);
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (base64) {
          handleUpdateAvatar(base64);
          setShowProfileModal(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Dynamically calculate breadcrumbs
  const getBreadcrumbs = () => {
    const crumbs: { label: string; active?: boolean; action?: () => void }[] = [
      { label: 'Campaign', action: () => setCurrentView('campaigns') }
    ];
    
    if (currentView === 'create') {
      crumbs.push({ label: 'Advance Campaign', active: true });
    } else if (currentView === 'stats' && selectedCampaignId) {
      const activeCamp = campaigns.find((c) => c.id === selectedCampaignId);
      crumbs.push({ label: activeCamp ? activeCamp.name : 'Tech Founder', active: true });
    } else {
      // Lister is active
      crumbs[0] = { label: 'Campaign', active: true };
    }
    return crumbs;
  };

  const activeCampaign = campaigns.find((c) => c.id === selectedCampaignId) || campaigns[0];

  const handleLoginSuccess = (loggedInUser: { name: string; email: string; avatar: string }) => {
    setUser(loggedInUser);
    localStorage.setItem('admin_session', JSON.stringify(loggedInUser));
    showToast(`Welcome back, ${loggedInUser.name}! Successfully signed in.`);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('admin_session');
    showToast('Successfully signed out of secure console.');
  };

  if (!user) {
    return (
      <AdminLogin
        onLoginSuccess={handleLoginSuccess}
        themeMode={themeMode}
        onSelectTheme={setThemeMode}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 flex transition-colors duration-200">
      
      {/* Sidebar Component */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'campaigns') {
            setCurrentView('campaigns');
          }
        }}
        themeMode={themeMode}
        onSelectTheme={setThemeMode}
        isOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        user={user}
        onLogout={handleLogout}
        onUpdateAvatar={() => {
          setCustomAvatarUrl('');
          setAvatarUploadError(null);
          setShowProfileModal(true);
        }}
      />

      {/* Overlay for closing sidebar on mobile viewports */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/20 backdrop-blur-xs md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Dynamic View Content Container */}
      <div
        className={`flex-1 flex flex-col min-w-0 p-4 md:p-6 transition-all duration-300 ${
          sidebarOpen ? 'md:ml-64' : 'md:ml-20'
        }`}
      >
        
        {/* Floating Custom Breadcrumbs Header */}
        <Header
          breadcrumbs={getBreadcrumbs()}
          onToggleMobileSidebar={() => setSidebarOpen(!sidebarOpen)}
          user={user}
        />

        {/* Dynamic Views Router */}
        <main className="flex-1 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full"
            >
              {currentView === 'campaigns' && (
                <CampaignList
                  campaigns={campaigns}
                  onSelectCampaign={handleSelectCampaign}
                  onNewCampaign={() => {
                    setCampaignToEdit(null);
                    setCurrentView('create');
                  }}
                  onSyncCRM={handleSyncCRM}
                  onToggleStatus={handleToggleStatus}
                  onDuplicate={handleDuplicate}
                  onDelete={handleDelete}
                  onEditCampaign={handleEditCampaign}
                />
              )}

              {currentView === 'create' && (
                <CampaignWizard
                  onCancel={() => {
                    setCampaignToEdit(null);
                    setCurrentView('campaigns');
                  }}
                  onLaunch={handleLaunchCampaign}
                  campaignToEdit={campaignToEdit}
                />
              )}

              {currentView === 'stats' && activeCampaign && (
                <CampaignStats
                  campaign={activeCampaign}
                  onBack={() => setCurrentView('campaigns')}
                  onToggleStatus={handleToggleStatus}
                  onEditCampaignSettings={() => {
                    setCampaignToEdit(activeCampaign);
                    setCurrentView('create');
                  }}
                  onDeleteCampaign={(id) => {
                    handleDelete(id);
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Dynamic Slide-in Toast Notification banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 350 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl bg-slate-900 px-5 py-3.5 text-xs font-bold text-white shadow-2xl dark:bg-slate-800"
          >
            <Sparkles className="h-4 w-4 text-yellow-300 animate-pulse shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Profile Picture Modal Overlay */}
      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b pb-4 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Camera className="h-4.5 w-4.5 text-campaign-blue" />
                    Update Profile Picture
                  </h3>
                  <p className="text-[11px] text-slate-400">Choose a preset avatar or upload your custom picture</p>
                </div>
                <button
                  onClick={() => setShowProfileModal(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="mt-5 space-y-5">
                {/* Drag and Drop Zone */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                    Option 1: Upload Image File
                  </label>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-campaign-blue dark:border-slate-700 dark:hover:border-campaign-blue/80 rounded-xl p-5 bg-slate-50 dark:bg-slate-950/40 text-center cursor-pointer transition-colors group relative"
                    onClick={() => document.getElementById('avatar-file-input')?.click()}
                  >
                    <input
                      id="avatar-file-input"
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <UploadCloud className="h-7 w-7 text-slate-400 group-hover:text-campaign-blue transition-colors mb-2" />
                    <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      Drag & drop your picture, or <span className="text-campaign-blue group-hover:underline">browse</span>
                    </p>
                    <p className="text-[9px] text-slate-400 mt-0.5">PNG, JPG, or WEBP up to 2MB</p>
                    {avatarUploadError && (
                      <p className="text-[10px] text-red-500 font-bold mt-1.5">{avatarUploadError}</p>
                    )}
                  </div>
                </div>

                {/* Preset Avatars */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                    Option 2: Select Curated Preset
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {AVATAR_PRESETS.map((p, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          handleUpdateAvatar(p);
                          setShowProfileModal(false);
                        }}
                        className={`relative rounded-full overflow-hidden aspect-square border-2 hover:scale-105 active:scale-95 transition-all ${
                          user?.avatar === p ? 'border-campaign-blue ring-2 ring-blue-500/20' : 'border-transparent'
                        }`}
                      >
                        <img src={p} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                        {user?.avatar === p && (
                          <div className="absolute inset-0 bg-campaign-blue/20 flex items-center justify-center">
                            <span className="text-white text-[9px] font-bold">✓</span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Image URL */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                    Option 3: Paste Image URL
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="url"
                        placeholder="https://example.com/avatar.jpg"
                        value={customAvatarUrl}
                        onChange={(e) => setCustomAvatarUrl(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-[11px] text-slate-800 focus:border-campaign-blue focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (customAvatarUrl.trim()) {
                          handleUpdateAvatar(customAvatarUrl.trim());
                          setShowProfileModal(false);
                        } else {
                          alert('Please enter a valid Image URL first.');
                        }
                      }}
                      className="rounded-xl bg-campaign-blue hover:bg-campaign-blue-hover text-white px-3 py-2 text-xs font-bold transition-all shadow-sm active:scale-95 shrink-0"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
