import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { NatureCategory } from '../../types/index.ts';
import {
  BookOpen,
  Plus,
  Trash2,
  MapPin,
  Search,
  Stamp,
} from 'lucide-react';

export const NatureJournalView: React.FC = () => {
  const { journalEntries, addJournalEntry, deleteJournalEntry, discoveries, greenZones, user } = useApp();
  const [viewTab, setViewTab] = useState<'scrapbook' | 'passport' | 'notes'>('scrapbook');
  const [selectedCategory, setSelectedCategory] = useState<NatureCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New note form state
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<NatureCategory>('plant');
  const [locationArea, setLocationArea] = useState('Sunny Meadow Glade');
  const [selectedDiscoveryId, setSelectedDiscoveryId] = useState<string>('');

  const filteredDiscoveries = discoveries.filter((disc) => {
    const matchesCat = selectedCategory === 'all' || disc.category === selectedCategory;
    const matchesSearch =
      disc.commonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (disc.scientificName && disc.scientificName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const getCategoryMeta = (cat?: NatureCategory) => {
    switch (cat) {
      case 'flower':
        return { icon: '🌸', label: 'Flower', color: 'bg-[#FFD6C2]/60 text-[#C2410C] border-[#FED7AA]', sticker: '🌺' };
      case 'animal':
        return { icon: '🐾', label: 'Animal', color: 'bg-[#BFEAF7]/60 text-[#0369A1] border-[#BAE6FD]', sticker: '🦋' };
      case 'plant':
      default:
        return { icon: '🌱', label: 'Plant', color: 'bg-[#DDF7EC]/60 text-[#087F5B] border-[#BEEBD6]', sticker: '🌿' };
    }
  };

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !note.trim()) return;

    let finalImageUrl = 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80';
    if (selectedDiscoveryId) {
      const disc = discoveries.find((d) => d.id === selectedDiscoveryId);
      if (disc) finalImageUrl = disc.capturedImage || disc.imageUrl;
    }

    await addJournalEntry({
      userId: user?.id || 'user-naturalist-01',
      discoveryId: selectedDiscoveryId || undefined,
      title: title.trim(),
      note: note.trim(),
      imageUrl: finalImageUrl,
      category,
      locationArea: locationArea.trim() || 'Neighborhood Sanctuary',
    });

    setTitle('');
    setNote('');
    setShowAddModal(false);
  };

  // Passport Stats counts
  const plantCount = discoveries.filter((d) => d.category === 'plant').length;
  const flowerCount = discoveries.filter((d) => d.category === 'flower').length;
  const animalCount = discoveries.filter((d) => d.category === 'animal').length;
  const totalCount = discoveries.length;

  return (
    <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-24 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="text-xs font-semibold text-[#18B981] dark:text-emerald-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Field Naturalist Keepsake</span>
          </div>
          <h1 className="text-xl font-bold text-[#19342F] dark:text-[#F1FAFC]">
            Nature Journal & Passport
          </h1>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="py-2 px-3.5 rounded-full bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs shadow-xs flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>New Note</span>
        </button>
      </div>

      {/* Mode Switcher: Scrapbook vs Nature Passport vs Field Notes */}
      <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/80 border border-[#E2F0EA] dark:border-slate-700/80 text-xs font-semibold">
        <button
          onClick={() => setViewTab('scrapbook')}
          className={`py-2 px-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
            viewTab === 'scrapbook'
              ? 'bg-[#FFFDF8] dark:bg-slate-900 text-[#087F5B] dark:text-emerald-400 shadow-xs'
              : 'text-[#60736E] dark:text-slate-400 hover:text-[#19342F]'
          }`}
        >
          <span>📸</span>
          <span>Scrapbook</span>
        </button>
        <button
          onClick={() => setViewTab('passport')}
          className={`py-2 px-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
            viewTab === 'passport'
              ? 'bg-[#FFFDF8] dark:bg-slate-900 text-[#087F5B] dark:text-emerald-400 shadow-xs'
              : 'text-[#60736E] dark:text-slate-400 hover:text-[#19342F]'
          }`}
        >
          <span>🌎</span>
          <span>Passport</span>
        </button>
        <button
          onClick={() => setViewTab('notes')}
          className={`py-2 px-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 ${
            viewTab === 'notes'
              ? 'bg-[#FFFDF8] dark:bg-slate-900 text-[#087F5B] dark:text-emerald-400 shadow-xs'
              : 'text-[#60736E] dark:text-slate-400 hover:text-[#19342F]'
          }`}
        >
          <span>📝</span>
          <span>Field Notes</span>
        </button>
      </div>

      {/* TAB 1: DIGITAL NATURE SCRAPBOOK */}
      {viewTab === 'scrapbook' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8A9A96] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your discoveries..."
                className="w-full pl-9 pr-3 py-2 rounded-2xl bg-[#FFFDF8] dark:bg-slate-800/90 border border-[#E2F0EA] dark:border-slate-700 text-xs text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-1 focus:ring-[#18B981]"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {[
              { id: 'all', label: 'All', icon: '✨' },
              { id: 'plant', label: 'Plants', icon: '🌱' },
              { id: 'flower', label: 'Flowers', icon: '🌸' },
              { id: 'animal', label: 'Animals', icon: '🐾' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id as any)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition flex items-center gap-1 cursor-pointer ${
                  selectedCategory === tab.id
                    ? 'bg-[#18B981] text-white shadow-xs'
                    : 'bg-[#FFFDF8] dark:bg-slate-800/80 text-[#60736E] dark:text-slate-300 border border-[#E2F0EA] dark:border-slate-700/80 hover:bg-[#F2FAF5]'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Polaroid Scrapbook Grid */}
          {filteredDiscoveries.length === 0 ? (
            <div className="bg-[#FFFDF8] dark:bg-slate-900/80 rounded-[24px] p-8 text-center border border-[#E2F0EA] dark:border-slate-800 text-[#60736E] dark:text-slate-400 space-y-2">
              <span className="text-3xl block">🌿</span>
              <h3 className="font-bold text-base text-[#19342F] dark:text-slate-200">
                Your nature journal is waiting.
              </h3>
              <p className="text-xs max-w-xs mx-auto">
                Scan something outdoors to start your personal collection!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredDiscoveries.map((disc) => {
                const meta = getCategoryMeta(disc.category);

                return (
                  <div
                    key={disc.id}
                    className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-4 shadow-sm border border-[#E2F0EA] dark:border-[#1e324d] space-y-3 relative group hover:shadow-md transition-shadow"
                  >
                    {/* Sticker Accent */}
                    <div className="absolute top-2.5 right-2.5 text-base z-10">
                      {meta.sticker}
                    </div>

                    {/* Photo Frame */}
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={disc.capturedImage || disc.imageUrl}
                        alt={disc.commonName}
                        className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-[10px] font-bold text-white">
                        {Math.round(disc.confidence * 100)}% match
                      </div>
                    </div>

                    {/* Scrapbook Label */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[#8A9A96]">
                        <span className="font-semibold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#18B981]" />
                          {disc.locationArea || 'Local Sanctuary'}
                        </span>
                        <span>
                          {disc.createdAt
                            ? new Date(disc.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                            : 'Recent'}
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-[#19342F] dark:text-white leading-tight">
                        {disc.commonName}
                      </h3>
                      {disc.scientificName && (
                        <p className="text-xs italic text-[#087F5B] dark:text-emerald-400">
                          {disc.scientificName}
                        </p>
                      )}

                      {disc.funFact && (
                        <p className="text-[11px] text-[#60736E] dark:text-slate-300 leading-relaxed line-clamp-2 pt-0.5 font-normal">
                          "{disc.funFact}"
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: NATURE PASSPORT */}
      {viewTab === 'passport' && (
        <div className="space-y-4 animate-in fade-in">
          {/* Official Passport Cover Card */}
          <div className="bg-gradient-to-br from-[#087F5B] via-[#0E5340] to-[#123E32] rounded-[26px] p-6 text-white shadow-xl border border-[#18B981]/40 relative overflow-hidden space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/20 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🌎</span>
                <div>
                  <h2 className="text-base font-bold tracking-wider uppercase text-[#FFF1B8]">
                    Nature Passport
                  </h2>
                  <span className="text-[11px] text-[#DDF7EC]">
                    Junior Explorer Credential
                  </span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/10 border border-[#FFF1B8]/40 flex items-center justify-center font-bold text-[#FFF1B8] text-xs">
                ★
              </div>
            </div>

            {/* Passport Holder Details */}
            <div className="flex items-center gap-3.5 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/15 text-xs">
              <div className="w-11 h-11 rounded-full bg-white/15 flex items-center justify-center text-2xl">
                {user?.avatar || '🦊'}
              </div>
              <div className="space-y-0.5 min-w-0">
                <span className="text-[10px] text-[#DDF7EC] uppercase font-semibold block">Naturalist</span>
                <h3 className="font-bold text-sm text-white truncate">{user?.name || 'Aarav'}</h3>
                <span className="text-[10px] text-[#FFF1B8] font-medium block">
                  Status: ACTIVE EXPLORER
                </span>
              </div>
            </div>

            {/* Discoveries Category Stamped Counters */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#FFF1B8] uppercase tracking-wider block">
                Total Discoveries: {totalCount}
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15">
                  <span className="text-xl block mb-0.5">🌱</span>
                  <span className="text-base font-bold text-white block">{plantCount}</span>
                  <span className="text-[9px] uppercase font-semibold text-[#DDF7EC]">Plants</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15">
                  <span className="text-xl block mb-0.5">🌸</span>
                  <span className="text-base font-bold text-white block">{flowerCount}</span>
                  <span className="text-[9px] uppercase font-semibold text-[#FFD6C2]">Flowers</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-white/10 border border-white/15">
                  <span className="text-xl block mb-0.5">🐾</span>
                  <span className="text-base font-bold text-white block">{animalCount}</span>
                  <span className="text-[9px] uppercase font-semibold text-[#BFEAF7]">Animals</span>
                </div>
              </div>
            </div>
          </div>

          {/* Green Zone Official Passport Visas & Stamps */}
          <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Stamp className="w-4 h-4 text-[#D97706]" />
                <h3 className="font-bold text-sm sm:text-base text-[#19342F] dark:text-white">
                  Sanctuary Stamps & Visas
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-[#087F5B] dark:text-emerald-400">
                {greenZones.length} Eco-Zones
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {greenZones.map((zone, idx) => (
                <div
                  key={zone.id}
                  className="p-3.5 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 space-y-1 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-lg">{idx % 2 === 0 ? '🌳' : '🌺'}</span>
                    <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#DDF7EC] text-[#087F5B] border border-[#BEEBD6]">
                      Visited
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-[#19342F] dark:text-white truncate">
                    {zone.name}
                  </h4>
                  <p className="text-[10px] text-[#60736E] dark:text-slate-400 line-clamp-1">
                    {zone.recommendedActivities[0] || 'Trail observation'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FIELD NOTES */}
      {viewTab === 'notes' && (
        <div className="space-y-3 animate-in fade-in">
          {journalEntries.length === 0 ? (
            <div className="p-8 text-center bg-[#FFFDF8] dark:bg-slate-900/90 rounded-[24px] border border-[#E2F0EA] dark:border-slate-800 text-[#60736E] space-y-2">
              <span className="text-3xl block">✏️</span>
              <h4 className="font-bold text-base text-[#19342F] dark:text-slate-200">No field notes yet</h4>
              <p className="text-xs">Tap "New Note" above to write down what you observed today outdoors!</p>
            </div>
          ) : (
            journalEntries.map((entry) => (
              <div
                key={entry.id}
                className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-4 rounded-2xl border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🌿</span>
                    <div>
                      <h4 className="font-bold text-sm text-[#19342F] dark:text-white">
                        {entry.title}
                      </h4>
                      <span className="text-[10px] text-[#8A9A96]">
                        {entry.locationArea} • {new Date(entry.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteJournalEntry(entry.id)}
                    className="p-1.5 text-[#8A9A96] hover:text-red-500 transition cursor-pointer"
                    title="Delete note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-[#60736E] dark:text-slate-300 leading-relaxed font-normal">
                  {entry.note}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create New Note Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="max-w-md w-full bg-[#FFFDF8] dark:bg-slate-900 rounded-[24px] p-6 shadow-2xl border border-[#E2F0EA] dark:border-slate-800 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#19342F] dark:text-white">
                Write Field Observation Note
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#8A9A96] hover:text-[#19342F] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEntry} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#19342F] dark:text-slate-300 block mb-1">
                  Note Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Yellow butterfly near the flowering bush"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-[#E2F0EA] dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#18B981] font-medium"
                />
              </div>

              <div>
                <label className="font-semibold text-[#19342F] dark:text-slate-300 block mb-1">
                  Observations
                </label>
                <textarea
                  required
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="What did you hear, see, or notice about this creature or plant?"
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-[#E2F0EA] dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#18B981] font-normal leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F2FAF5] dark:bg-slate-800 font-semibold text-[#60736E] dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#18B981] text-white font-bold hover:bg-[#087F5B] shadow-xs cursor-pointer"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
