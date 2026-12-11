import { useCallback, useMemo, useState } from 'react';
import { ALL_EFFECTS, ALL_SFX_PRESETS, JUICE_PRESETS } from '@vfx-vault/core';
import type { VFXCategory, VFXEffectDef, VFXGenre, VFXParamValues, VFXRenderer } from '@vfx-vault/core';
import { CatalogSidebar } from './components/CatalogSidebar';
import { GalleryView } from './components/GalleryView';
import { GuideModal } from './components/GuideModal';
import { Header } from './components/Header';
import type { StudioView } from './components/Header';
import { InspectorPanel } from './components/InspectorPanel';
import { JuiceStudioView } from './components/JuiceStudioView';
import { LiveStage } from './components/LiveStage';
import { SFXStudioView } from './components/SFXStudioView';

function buildDefaultParams(effect: VFXEffectDef): VFXParamValues {
  const out: VFXParamValues = {};
  for (const p of effect.params) out[p.key] = p.default;
  return out;
}

export default function App() {
  const [view, setView] = useState<StudioView>('studio');
  const [selectedId, setSelectedId] = useState<string>(ALL_EFFECTS[0].id);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<VFXCategory | 'all'>('all');
  const [genre, setGenre] = useState<VFXGenre | 'all'>('all');
  const [rendererFilter, setRendererFilter] = useState<VFXRenderer | 'all'>('all');
  const [guideOpen, setGuideOpen] = useState(false);

  const [paramsMap, setParamsMap] = useState<Record<string, VFXParamValues>>(() =>
    Object.fromEntries(ALL_EFFECTS.map((e) => [e.id, buildDefaultParams(e)])),
  );
  const [triggerNonce, setTriggerNonce] = useState(0);

  const selectedEffect = useMemo(
    () => ALL_EFFECTS.find((e) => e.id === selectedId) ?? ALL_EFFECTS[0],
    [selectedId],
  );

  const currentParams = paramsMap[selectedEffect.id] ?? buildDefaultParams(selectedEffect);

  const filteredEffects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_EFFECTS.filter((fx) => {
      if (category !== 'all' && fx.category !== category) return false;
      if (rendererFilter !== 'all' && fx.renderer !== rendererFilter) return false;
      if (genre !== 'all' && !fx.genres.includes(genre)) return false;
      if (q) {
        const hay = `${fx.id} ${fx.name} ${fx.nameVi} ${fx.description} ${fx.genres.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, category, genre, rendererFilter]);

  const handleSelect = useCallback((effect: VFXEffectDef) => {
    setSelectedId(effect.id);
    setTriggerNonce((n) => n + 1);
  }, []);

  const handleOpenInStudio = useCallback((effect: VFXEffectDef) => {
    setSelectedId(effect.id);
    setView('studio');
    setTriggerNonce((n) => n + 1);
  }, []);

  const handleChangeParam = useCallback(
    (key: string, value: number | string | boolean) => {
      setParamsMap((prev) => ({
        ...prev,
        [selectedEffect.id]: {
          ...(prev[selectedEffect.id] ?? buildDefaultParams(selectedEffect)),
          [key]: value,
        },
      }));
    },
    [selectedEffect],
  );

  const handleApplyVariant = useCallback(
    (variantParams: VFXParamValues) => {
      setParamsMap((prev) => ({
        ...prev,
        [selectedEffect.id]: {
          ...buildDefaultParams(selectedEffect),
          ...variantParams,
        },
      }));
      setTriggerNonce((n) => n + 1);
    },
    [selectedEffect],
  );

  const handleReset = useCallback(() => {
    setParamsMap((prev) => ({
      ...prev,
      [selectedEffect.id]: buildDefaultParams(selectedEffect),
    }));
    setTriggerNonce((n) => n + 1);
  }, [selectedEffect]);

  return (
    <div className="h-screen w-screen flex flex-col bg-studio-bg text-zinc-100 overflow-hidden">
      <Header
        view={view}
        onViewChange={setView}
        vfxCount={ALL_EFFECTS.length}
        sfxCount={ALL_SFX_PRESETS.length}
        juiceCount={JUICE_PRESETS.length}
        onOpenGuide={() => setGuideOpen(true)}
      />

      {view === 'studio' && (
        <div className="flex-1 flex min-h-0 overflow-hidden">
          <CatalogSidebar
            effects={filteredEffects}
            allEffectsCount={ALL_EFFECTS.length}
            selectedId={selectedEffect.id}
            onSelect={handleSelect}
            search={search}
            onSearchChange={setSearch}
            category={category}
            onCategoryChange={setCategory}
            genre={genre}
            onGenreChange={setGenre}
            rendererFilter={rendererFilter}
            onRendererFilterChange={setRendererFilter}
          />

          <LiveStage
            effect={selectedEffect}
            params={currentParams}
            triggerNonce={triggerNonce}
          />

          <InspectorPanel
            effect={selectedEffect}
            params={currentParams}
            onChangeParam={handleChangeParam}
            onApplyVariant={handleApplyVariant}
            onReset={handleReset}
          />
        </div>
      )}

      {view === 'sfx' && <SFXStudioView />}

      {view === 'juice' && <JuiceStudioView />}

      {view === 'gallery' && (
        <GalleryView
          effects={filteredEffects}
          allEffectsCount={ALL_EFFECTS.length}
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          genre={genre}
          onGenreChange={setGenre}
          rendererFilter={rendererFilter}
          onRendererFilterChange={setRendererFilter}
          onOpenInStudio={handleOpenInStudio}
        />
      )}

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
