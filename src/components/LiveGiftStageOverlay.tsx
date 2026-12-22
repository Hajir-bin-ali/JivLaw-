import React from 'react';
import {
  findMagicLexGift,
  getGiftMotionArchetype,
  getGiftTierInfo,
  type GiftCategory,
  type GiftMotionArchetype,
} from '../data/magicLexGifts';
import { useI18n } from '../i18n';
import type { LiveGiftEvent } from '../types/jivlaw';
import { isComboTapGiftCode } from '../utils/giftComboEngine';
import {
  resolveSenderNickname,
  resolveSenderUsername,
  resolveUniversalGiftPresentationMode,
} from '../utils/giftPresentation';
import { FutureOrganic3DStage } from './FutureOrganic3DStage';
import { GiftIconWithSenderIdentity } from './GiftIconWithSenderIdentity';
import { MagicLexGiftIcon } from './MagicLexGiftIcon';
import { sharedGiftEffectManager } from '../visualEngine';

const LazyLegendaryLionStage = React.lazy(() =>
  import('./LegendaryLionStage').then((m) => ({ default: m.LegendaryLionStage }))
);

const loadCrystalPalaceStage = () =>
  import('./CrystalPalaceStage').then((m) => ({ default: m.CrystalPalaceStage }));

const LazyCrystalPalaceStage = React.lazy(loadCrystalPalaceStage);

export function preloadCrystalPalaceStage(): void {
  void loadCrystalPalaceStage();
}

export { GiftIconWithSenderIdentity };

interface LiveGiftStageOverlayProps {
  gift: LiveGiftEvent | null;
  notifications?: LiveGiftEvent[];
  soundMuted?: boolean;
  lightweightMode?: boolean;
  giftDrawerOpen?: boolean;
  hideSlideNotifications?: boolean;
  onSelectSender?: (gift: LiveGiftEvent) => void;
}

interface LiveGiftNotificationStackProps {
  notifications: LiveGiftEvent[];
  onSelectSender?: (gift: LiveGiftEvent) => void;
}

export const LiveGiftNotificationStack: React.FC<LiveGiftNotificationStackProps> = ({
  notifications,
  onSelectSender,
}) => {
  const { translateGiftName } = useI18n();
  const visibleRows = React.useMemo(() => notifications.slice(-2), [notifications]);

  if (visibleRows.length === 0) return null;

  return (
    <div
      dir="ltr"
      data-testid="live-gift-notifications-stack"
      className="pointer-events-none w-full flex flex-col items-start gap-1.5 overflow-hidden"
    >
      {visibleRows.map((item) => {
        const cg = findMagicLexGift(item.giftCode) || findMagicLexGift(item.giftName);
        const inferred = inferGiftVisualAndCategory(item.giftCode, item.giftName, item.category);
        const visualKey = cg?.visualKey || inferred.visualKey;
        const resolvedGiftImageUrl = cg?.imageUrl || item.giftImageUrl;
        const localizedGiftName = translateGiftName(item.giftCode, item.giftName);
        const senderNickname = resolveSenderNickname(
          item.senderName,
          item.senderUsername,
          'Pengirim'
        );
        const senderHandle = resolveSenderUsername(item.senderUsername, senderNickname);
        const rowKey = item.comboInstanceId || item.id;
        const animClass = item.isComboExiting
          ? 'animate-live-gift-fade-out'
          : 'animate-live-gift-slide-enter-left';
        const displayCount = Math.max(1, item.comboCount ?? item.giftCount ?? 1);

        return (
          <div
            key={rowKey}
            data-testid="live-gift-notification-row"
            data-sender-id={item.senderId}
            data-gift-code={item.giftCode}
            data-combo-count={displayCount}
            data-exiting={item.isComboExiting ? 'true' : 'false'}
            className={`${animClass} will-change-transform max-w-full`}
          >
            <GiftIconWithSenderIdentity
              layout="horizontal"
              comboCount={displayCount}
              comboPulseSeq={item.comboPulseSeq}
              iconNode={
                <MagicLexGiftIcon
                  visualKey={visualKey}
                  imageUrl={resolvedGiftImageUrl}
                  alt={localizedGiftName}
                  size="md"
                  plain
                />
              }
              senderName={senderNickname}
              senderUsername={senderHandle}
              senderAvatar={item.senderAvatar}
              onSelectSender={onSelectSender ? () => onSelectSender(item) : undefined}
            />
          </div>
        );
      })}
    </div>
  );
};

const MOTION_CLASS: Record<GiftMotionArchetype, string> = {
  bloom: 'animate-gift-motion-bloom',
  heartbeat: 'animate-gift-motion-heartbeat',
  flutter: 'animate-gift-motion-flutter',
  comet: 'animate-gift-motion-comet',
  prism: 'animate-gift-motion-prism',
  levitate: 'animate-gift-motion-levitate',
  leap: 'animate-gift-motion-leap',
  dragon: 'animate-gift-motion-dragon',
  rocket: 'animate-gift-motion-rocket',
  cosmic: 'animate-gift-motion-cosmic',
};

export function inferGiftVisualAndCategory(
  giftCode: string,
  giftName: string,
  fallbackCategory?: string
): { visualKey: string; category: GiftCategory } {
  const byCatalog = findMagicLexGift(giftCode) || findMagicLexGift(giftName);
  if (byCatalog) {
    return { visualKey: byCatalog.visualKey, category: byCatalog.category };
  }
  const lower = `${giftCode} ${giftName}`.toLowerCase();
  if (lower.includes('crystal_star') || lower.includes('crystal star')) {
    return { visualKey: 'crystal_star', category: 'Basic Gift' };
  }
  if (giftName.includes('🍓') || lower.includes('crystal_strawberry_live')) {
    return { visualKey: 'crystal_strawberry_live', category: 'Futuristic Fruits' };
  }
  if (lower.includes('mawar_merah') || lower.includes('mawar merah')) {
    return { visualKey: 'mawar_merah', category: 'Futuristic Flowers' };
  }
  if (lower.includes('bunga_tulip') || lower.includes('tulip')) {
    return { visualKey: 'bunga_tulip', category: 'Futuristic Flowers' };
  }
  if (lower.includes('bunga_teratai') || lower.includes('teratai')) {
    return { visualKey: 'bunga_teratai', category: 'Futuristic Flowers' };
  }
  if (lower.includes('bunga_matahari') || lower.includes('matahari')) {
    return { visualKey: 'bunga_matahari', category: 'Futuristic Flowers' };
  }
  if (lower.includes('bunga_anggrek') || lower.includes('anggrek')) {
    return { visualKey: 'bunga_anggrek', category: 'Futuristic Flowers' };
  }
  if (lower.includes('bunga_melati') || lower.includes('melati')) {
    return { visualKey: 'bunga_melati', category: 'Futuristic Flowers' };
  }
  if (
    lower.includes('rose') ||
    lower.includes('mawar') ||
    lower.includes('bunga') ||
    lower.includes('flower') ||
    lower.includes('buket') ||
    lower.includes('bouquet')
  ) {
    return { visualKey: 'quantum_rose', category: 'Futuristic Flowers' };
  }
  if (lower.includes('coffee') || lower.includes('kopi') || lower.includes('boba') || lower.includes('drink')) {
    return { visualKey: 'aurora_coffee', category: 'Futuristic Drinks' };
  }
  if (lower.includes('burger') || lower.includes('pizza') || lower.includes('cake') || lower.includes('kue')) {
    return { visualKey: 'golden_hologram_burger', category: 'Futuristic Food' };
  }
  if (lower.includes('pisang')) {
    return { visualKey: 'pisang', category: 'Futuristic Fruits' };
  }
  if (lower.includes('mangga')) {
    return { visualKey: 'mangga', category: 'Futuristic Fruits' };
  }
  if (lower.includes('anggur')) {
    return { visualKey: 'anggur', category: 'Futuristic Fruits' };
  }
  if (lower.includes('ceri')) {
    return { visualKey: 'ceri', category: 'Futuristic Fruits' };
  }
  if (lower.includes('semangka')) {
    return { visualKey: 'semangka', category: 'Futuristic Fruits' };
  }
  if (lower.includes('alpukat')) {
    return { visualKey: 'alpukat', category: 'Futuristic Fruits' };
  }
  if (lower.includes('pink_dragon') || lower.includes('pink dragon')) {
    return { visualKey: 'pink_dragon', category: 'Futuristic Fruits' };
  }
  if (lower.includes('crystal_love') || lower.includes('crystal love')) {
    return { visualKey: 'crystal_love', category: 'Basic Gift' };
  }
  if (lower.includes('golden_orange') || lower.includes('golden orange')) {
    return { visualKey: 'golden_orange', category: 'Futuristic Fruits' };
  }
  if (lower.includes('royal_apple') || lower.includes('royal apple')) {
    return { visualKey: 'royal_apple', category: 'Futuristic Fruits' };
  }
  if (lower.includes('pizza_love') || lower.includes('pizza love')) {
    return { visualKey: 'pizza_love', category: 'Futuristic Food' };
  }
  if (lower.includes('pink_butterfly') || lower.includes('pink butterfly')) {
    return { visualKey: 'pink_butterfly', category: 'Animals' };
  }
  if (lower.includes('strawberry_ice') || lower.includes('strawberry ice')) {
    return { visualKey: 'strawberry_ice', category: 'Futuristic Food' };
  }
  if (lower.includes('royal_coffee') || lower.includes('royal coffee')) {
    return { visualKey: 'royal_coffee', category: 'Futuristic Drinks' };
  }
  if (
    lower.includes('crystal_palace') ||
    lower.includes('crystal palace') ||
    lower.includes('istana_kristal') ||
    lower.includes('istana kristal')
  ) {
    return { visualKey: 'crystal_palace', category: 'Fantasy & Magic' };
  }
  if (lower.includes('strawberry') || lower.includes('stroberi')) {
    return { visualKey: 'crystal_strawberry', category: 'Futuristic Fruits' };
  }
  if (lower.includes('watermelon')) {
    return { visualKey: 'galaxy_watermelon', category: 'Futuristic Fruits' };
  }
  if (lower.includes('pineapple') || lower.includes('nanas')) {
    return { visualKey: 'cosmic_pineapple', category: 'Futuristic Fruits' };
  }
  if (lower.includes('diamond') || lower.includes('berlian') || lower.includes('mahkota') || lower.includes('crown')) {
    return { visualKey: 'diamond_crown', category: 'Luxury & Jewelry' };
  }
  if (lower.includes('butterfly') || lower.includes('kupu') || lower.includes('cat') || lower.includes('kucing') || lower.includes('dolphin')) {
    return { visualKey: 'neon_butterfly', category: 'Animals' };
  }
  return {
    visualKey: 'crystal_star',
    category: (fallbackCategory as GiftCategory) || 'Basic Gift',
  };
}

/**
 * Universal Gift Animation System for ALL JIVLO LIVE Gifts:
 * - Preserves each gift's native animation path, position, and choreography without modification.
 * - Shows ONLY the gift name beside the gift icon, separated cleanly from the sender row below.
 * - Combo-enabled gifts (Crystal Star, Crystal Strawberry, future combo gifts) slide in once,
 *   stay anchored with live ×1/×2/×100 increments + Rapid Pulse, and align symmetrically on centerX.
 */
export const LiveGiftStageOverlay: React.FC<LiveGiftStageOverlayProps> = ({
  gift,
  notifications = [],
  soundMuted = false,
  lightweightMode = false,
  giftDrawerOpen = false,
  hideSlideNotifications = false,
  onSelectSender,
}) => {
  const { translateGiftName } = useI18n();

  const slideNotifications = React.useMemo(() => {
    if (notifications.length > 0) return notifications.slice(-2);
    if (!gift) return [];
    const cg = findMagicLexGift(gift.giftCode) || findMagicLexGift(gift.giftName);
    return resolveUniversalGiftPresentationMode(cg) === 'slide_sticker' ? [gift] : [];
  }, [notifications, gift]);

  const specialGift = React.useMemo(() => {
    if (!gift) return null;
    const cg = findMagicLexGift(gift.giftCode) || findMagicLexGift(gift.giftName);
    return resolveUniversalGiftPresentationMode(cg) !== 'slide_sticker' ? gift : null;
  }, [gift]);

  if (!specialGift && (hideSlideNotifications || slideNotifications.length === 0)) return null;

  const verticalSlotClass = giftDrawerOpen ? 'top-[19%]' : 'top-[40%]';

  const renderSlideNotificationStack = () => {
    if (hideSlideNotifications || slideNotifications.length === 0) return null;
    return (
      <div
        dir="ltr"
        className="pointer-events-none fixed inset-0 z-[36] overflow-hidden"
      >
        <div
          className={`absolute left-0 ${verticalSlotClass} flex flex-col items-start gap-2 pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-3 transition-[top] duration-200 ease-out max-w-[calc(100vw-68px)] sm:max-w-[440px]`}
        >
          <LiveGiftNotificationStack
            notifications={slideNotifications}
            onSelectSender={onSelectSender}
          />
        </div>
      </div>
    );
  };

  if (!specialGift) {
    return renderSlideNotificationStack();
  }

  const catalogGift = findMagicLexGift(specialGift.giftCode) || findMagicLexGift(specialGift.giftName);
  const inferred = inferGiftVisualAndCategory(
    specialGift.giftCode,
    specialGift.giftName,
    specialGift.category
  );
  const unitCoins = specialGift.unitCoins ?? catalogGift?.coins ?? specialGift.coinValue;
  const tierInfo = getGiftTierInfo(unitCoins);
  const resolvedCategory: GiftCategory = catalogGift?.category || inferred.category;
  const visualKey = catalogGift?.visualKey || inferred.visualKey;
  const motion = getGiftMotionArchetype(visualKey);
  const motionCls = MOTION_CLASS[motion];
  const gradient =
    catalogGift?.accentGradient || 'from-cyan-500/85 via-purple-500/85 to-pink-500/85';
  const senderNickname = resolveSenderNickname(
    specialGift.senderName,
    specialGift.senderUsername,
    'Pengirim'
  );
  const senderHandle = resolveSenderUsername(specialGift.senderUsername, senderNickname);
  const localizedGiftName = translateGiftName(specialGift.giftCode, specialGift.giftName);
  const isComboGift = isComboTapGiftCode(catalogGift?.code || specialGift.giftCode);
  const comboDisplayCount = isComboGift
    ? Math.max(1, specialGift.comboCount ?? specialGift.giftCount ?? 1)
    : undefined;
  const countLabel =
    !isComboGift && specialGift.giftCount && specialGift.giftCount > 1
      ? ` ×${specialGift.giftCount}`
      : '';
  const durationMs = catalogGift?.durationMs || tierInfo.durationMs || 3200;
  const resolvedGiftImageUrl = catalogGift?.imageUrl || specialGift.giftImageUrl;
  const effectConfig = sharedGiftEffectManager.resolveGiftConfig(
    catalogGift || specialGift.giftCode,
    resolvedCategory
  );
  const handleSelectSender = onSelectSender ? () => onSelectSender(specialGift) : undefined;

  // 0. JIVLO VISUAL ENGINE 1.0 FULLSCREEN CRYSTAL PALACE (25,000 Star, 5s 9:16, no text)
  if (visualKey === 'crystal_palace') {
    return (
      <>
        {renderSlideNotificationStack()}
        <div
          key={specialGift.id}
          data-visual-engine-level={effectConfig.level}
          data-testid="crystal-palace-stage"
          className="pointer-events-none fixed inset-0 z-[50]"
        >
          <React.Suspense
            fallback={
              <div className="pointer-events-none fixed inset-0 flex items-center justify-center bg-[#060918]/90 overflow-hidden select-none">
                <div
                  style={{
                    width: 'min(100vw, calc(100dvh * 9 / 16))',
                    height: 'min(100dvh, calc(100vw * 16 / 9))',
                  }}
                  className="relative overflow-hidden"
                >
                  <img
                    src="/assets/aistudio/Screenshot_20261212-192237_5a00d71f.png"
                    alt="Istana Kristal"
                    draggable={false}
                    className="w-full h-full object-contain select-none"
                  />
                </div>
              </div>
            }
          >
            <LazyCrystalPalaceStage
              muted={soundMuted}
              lightweightMode={lightweightMode}
            />
          </React.Suspense>
        </div>
      </>
    );
  }

  // 0b. JIVLO VISUAL ENGINE 1.0 LEGENDARY 3D LION SHOWCASE (explicitly requested via visualKey)
  if (visualKey === 'legendary_lion_demo') {
    return (
      <>
        {renderSlideNotificationStack()}
        <div
          key={specialGift.id}
          data-visual-engine-level={effectConfig.level}
          className="pointer-events-none fixed inset-0 z-[35]"
        >
          <React.Suspense fallback={null}>
            <LazyLegendaryLionStage
              className="w-full h-full"
              muted={soundMuted}
              autoplayAudio={!soundMuted}
            />
          </React.Suspense>
          <div className="pointer-events-auto absolute top-20 inset-x-0 flex justify-center px-3">
            <div className="rounded-3xl bg-[#07122a]/85 border border-amber-300/45 px-3.5 py-2 shadow-[0_0_32px_rgba(251,191,36,0.35)]">
              <GiftIconWithSenderIdentity
                iconNode={
                  <MagicLexGiftIcon
                    visualKey="crystal_star"
                    imageUrl={resolvedGiftImageUrl}
                    alt={localizedGiftName}
                    size="md"
                  />
                }
                giftIdentityNode={
                  <p className="text-xs sm:text-sm font-extrabold text-amber-200 truncate max-w-[200px]">
                    {localizedGiftName}
                    {countLabel}
                  </p>
                }
                senderName={senderNickname}
                senderUsername={senderHandle}
                senderAvatar={specialGift.senderAvatar}
                onSelectSender={handleSelectSender}
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  // 3. ALL 3D & ORGANIC / CUSTOM-MOTION GIFTS
  return (
    <>
      {renderSlideNotificationStack()}
      <div key={specialGift.id} className="pointer-events-none fixed inset-0 z-30">
        <FutureOrganic3DStage
          giftCode={catalogGift?.code || visualKey || 'crystal_star'}
          giftId={specialGift.id}
          category={resolvedCategory}
          durationMs={durationMs}
          unitCoins={unitCoins}
          soundMuted={soundMuted}
          lightweightMode={lightweightMode}
        />

        {/* Top-Perimeter Attribution Banner */}
        <div className="relative pt-20 px-3 flex justify-center animate-gift-3d will-change-transform">
          <div className="w-fit max-w-sm rounded-3xl holo-glass holo-border px-3.5 py-2 relative overflow-hidden shadow-[0_0_38px_rgba(34,211,238,0.45)]">
            <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-45 pointer-events-none`} />
            <div className="relative">
              <GiftIconWithSenderIdentity
                comboCount={comboDisplayCount}
                comboPulseSeq={isComboGift ? specialGift.comboPulseSeq : undefined}
                iconNode={
                  <div className={`${motionCls} will-change-transform`}>
                    <MagicLexGiftIcon
                      visualKey={visualKey}
                      imageUrl={resolvedGiftImageUrl}
                      alt={localizedGiftName}
                      size="md"
                    />
                  </div>
                }
                giftIdentityNode={
                  <p className="text-xs sm:text-sm font-extrabold text-white truncate max-w-[200px]">
                    {localizedGiftName}
                    {countLabel}
                  </p>
                }
                senderName={senderNickname}
                senderUsername={senderHandle}
                senderAvatar={specialGift.senderAvatar}
                onSelectSender={handleSelectSender}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
