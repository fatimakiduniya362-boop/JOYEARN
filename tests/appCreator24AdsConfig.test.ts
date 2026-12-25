import assert from 'node:assert/strict';

const store = new Map<string, string>();
const localStorageShim = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    store.set(k, String(v));
  },
  removeItem: (k: string) => {
    store.delete(k);
  },
  clear: () => store.clear(),
};

(globalThis as any).window = {
  localStorage: localStorageShim,
  addEventListener: () => {},
  removeEventListener: () => {},
  location: { origin: 'https://joyearn.fatimakiduniya362.workers.dev', hostname: 'joyearn.fatimakiduniya362.workers.dev', protocol: 'https:' },
};
(globalThis as any).localStorage = localStorageShim;

async function run() {
  const { getDynamicAdsConfig, saveDynamicAdsConfig } = await import('../src/config/adsConfig');
  const { adMobManager } = await import('../src/services/adMobService');

  // 1. Clamping & validation
  const saved = saveDynamicAdsConfig({
    bannerPosition: 'top',
    bannerSize: 'large',
    interstitialPageEveryN: 99, // clamps to 15
    interstitialGameEveryN: 1, // clamps to 2
    interstitialVideoEveryN: 25, // clamps to 20
    interstitialChatEnabled: false,
    interstitialChatEveryN: 1, // clamps to 2
    interstitialAppLaunchEveryN: 0,
    nativeProfileEnabled: false,
    nativeMenuEnabled: true,
    nativeSubmenuEnabled: false,
    rewardedInterval: '3d',
    rewardedCustomMessage: '  Non-cash perk only  ',
    appOpenShowOnFirstLaunch: false,
    appOpenLaunchFrequency: 2,
    interstitialCooldownSeconds: 0,
    gameInterstitialCooldownSeconds: 10,
    appOpenCooldownSeconds: 0,
  });

  assert.equal(saved.bannerPosition, 'top');
  assert.equal(saved.bannerSize, 'large');
  assert.equal(saved.interstitialPageEveryN, 15);
  assert.equal(saved.interstitialGameEveryN, 2);
  assert.equal(saved.interstitialVideoEveryN, 20);
  assert.equal(saved.interstitialChatEveryN, 2);
  assert.equal(saved.interstitialAppLaunchEveryN, 0);
  assert.equal(saved.rewardedCustomMessage, 'Non-cash perk only');
  assert.equal(getDynamicAdsConfig().bannerPosition, 'top');

  // 2. Banner active state
  assert.equal(adMobManager.isBannerActive(), true);
  assert.equal(adMobManager.getBannerPosition(), 'top');
  assert.equal(adMobManager.getBannerSize(), 'large');
  adMobManager.updateConfig({ bannerPosition: 'inactive' });
  assert.equal(adMobManager.isBannerActive(), false);
  adMobManager.updateConfig({ bannerPosition: 'bottom' });
  assert.equal(adMobManager.isBannerActive(), true);

  // 3. Native placement toggles
  assert.equal(adMobManager.isNativePlacementEnabled('profile'), false);
  assert.equal(adMobManager.isNativePlacementEnabled('home'), true);
  assert.equal(adMobManager.isNativePlacementEnabled('wallet'), false);
  assert.equal(adMobManager.isNativePlacementEnabled('vlogs'), false);

  // 4. Interstitial separate frequencies
  adMobManager.resetFrequencyCountersForTest();
  adMobManager.updateConfig({ interstitialPageEveryN: 2, interstitialGameEveryN: 3, interstitialVideoEveryN: 4 });
  assert.equal(adMobManager.recordPageViewForInterstitial(), false);
  assert.equal(adMobManager.recordPageViewForInterstitial(), true);

  assert.equal(adMobManager.recordGamePlayForInterstitial(), false);
  assert.equal(adMobManager.recordGamePlayForInterstitial(), false);
  assert.equal(adMobManager.recordGamePlayForInterstitial(), true);

  assert.equal(adMobManager.recordSocialVideoViewForInterstitial(), false);
  assert.equal(adMobManager.recordSocialVideoViewForInterstitial(), false);
  assert.equal(adMobManager.recordSocialVideoViewForInterstitial(), false);
  assert.equal(adMobManager.recordSocialVideoViewForInterstitial(), true);

  // Chat breaks disabled by default
  assert.equal(adMobManager.recordChatBreakForInterstitial(), false);
  assert.equal(adMobManager.recordChatBreakForInterstitial(), false);
  adMobManager.updateConfig({ interstitialChatEnabled: true, interstitialChatEveryN: 2 });
  assert.equal(adMobManager.recordChatBreakForInterstitial(), false);
  assert.equal(adMobManager.recordChatBreakForInterstitial(), true);

  // Never interrupt active workflow
  adMobManager.setWorkflowBusy('wallet', true);
  assert.equal(adMobManager.recordPageViewForInterstitial(), false);
  assert.equal(adMobManager.recordPageViewForInterstitial(), false);
  adMobManager.clearAllWorkflowBusy();

  // 5. Launch interstitial frequency
  adMobManager.resetFrequencyCountersForTest();
  adMobManager.updateConfig({ interstitialAppLaunchEveryN: 3 });
  assert.equal(adMobManager.recordAppLaunch(), 1);
  assert.equal(adMobManager.canShowLaunchInterstitial(), false);
  assert.equal(adMobManager.recordAppLaunch(), 2);
  assert.equal(adMobManager.canShowLaunchInterstitial(), false);
  assert.equal(adMobManager.recordAppLaunch(), 3);
  assert.equal(adMobManager.canShowLaunchInterstitial(), true);

  // 6. App Open first-launch & launch frequency
  adMobManager.resetFrequencyCountersForTest();
  adMobManager.updateConfig({ appOpenShowOnFirstLaunch: false, appOpenLaunchFrequency: 2 });
  assert.equal(adMobManager.recordAppLaunch(), 1);
  assert.equal(adMobManager.canShowAppOpenAd(), false); // blocked on 1st launch
  assert.equal(adMobManager.recordAppLaunch(), 2);
  assert.equal(adMobManager.canShowAppOpenAd(), true); // allowed on 2nd launch
  assert.equal(adMobManager.recordAppLaunch(), 3);
  assert.equal(adMobManager.canShowAppOpenAd(), false); // skipped on 3rd launch
  assert.equal(adMobManager.recordAppLaunch(), 4);
  assert.equal(adMobManager.canShowAppOpenAd(), true); // allowed on 4th launch

  adMobManager.resetFrequencyCountersForTest();
  adMobManager.updateConfig({ appOpenShowOnFirstLaunch: true, appOpenLaunchFrequency: 2 });
  assert.equal(adMobManager.recordAppLaunch(), 1);
  assert.equal(adMobManager.canShowAppOpenAd(), true);
  assert.equal(adMobManager.recordAppLaunch(), 2);
  assert.equal(adMobManager.canShowAppOpenAd(), false);
  assert.equal(adMobManager.recordAppLaunch(), 3);
  assert.equal(adMobManager.canShowAppOpenAd(), true);

  // 7. Rewarded video interval enforcement
  adMobManager.resetFrequencyCountersForTest();
  adMobManager.updateConfig({ rewardedInterval: 'once', rewardedPerksEnabled: true });
  assert.equal(adMobManager.canShowRewardedForPlacement('quiz_hint_unlock').allowed, true);
  adMobManager.recordRewardedShown('quiz_hint_unlock');
  assert.equal(adMobManager.canShowRewardedForPlacement('quiz_hint_unlock').allowed, false);
  assert.equal(adMobManager.canShowRewardedForPlacement('bonus_spin').allowed, true);

  adMobManager.updateConfig({ rewardedInterval: 'always' });
  assert.equal(adMobManager.canShowRewardedForPlacement('quiz_hint_unlock').allowed, true);

  adMobManager.updateConfig({ rewardedInterval: '7d' });
  assert.equal(adMobManager.canShowRewardedForPlacement('quiz_hint_unlock').allowed, false);

  adMobManager.updateConfig({ rewardedPerksEnabled: false });
  assert.equal(adMobManager.canShowRewardedForPlacement('bonus_spin').allowed, false);

  console.log('PASS appCreator24AdsConfig');
}

run().catch((err) => {
  console.error('FAIL appCreator24AdsConfig:', err);
  process.exit(1);
});
