/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-7e5eb42b'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "joyearn-push-sw.js",
    "revision": "d49bcf005b5d4aad0e78cb7ecf1b1d9d"
  }, {
    "url": "index.html",
    "revision": "6668b7b9d2c9adf6f397a1b497bbe61c"
  }, {
    "url": "assets/vlogStudioService-C1DQWU6h.js",
    "revision": null
  }, {
    "url": "assets/videoAdminService-D6Bnz24j.js",
    "revision": null
  }, {
    "url": "assets/vendor-vision-Dotnvi3f.js",
    "revision": null
  }, {
    "url": "assets/vendor-ui-D1IbvQAv.js",
    "revision": null
  }, {
    "url": "assets/vendor-react-BXfTwIk0.js",
    "revision": null
  }, {
    "url": "assets/vendor-physics-B8orhif-.js",
    "revision": null
  }, {
    "url": "assets/vendor-firebase-C5m4k3fW.js",
    "revision": null
  }, {
    "url": "assets/use-reduced-motion-BJGvHPl0.js",
    "revision": null
  }, {
    "url": "assets/sponsorAdsService-DUNGLqk3.js",
    "revision": null
  }, {
    "url": "assets/safeLogger-KDx1yNuo.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-Dwys_PaA.js",
    "revision": null
  }, {
    "url": "assets/platformApiService-BmB0IQjR.js",
    "revision": null
  }, {
    "url": "assets/index-DozikC2Z.css",
    "revision": null
  }, {
    "url": "assets/index-CJfm0z8B.js",
    "revision": null
  }, {
    "url": "assets/haptics-DXJCfeha.js",
    "revision": null
  }, {
    "url": "assets/googleAuth-C3HLOgLX.js",
    "revision": null
  }, {
    "url": "assets/firestoreService-D0F3uKBC.js",
    "revision": null
  }, {
    "url": "assets/dataSaverService-CTiZUCYP.js",
    "revision": null
  }, {
    "url": "assets/data-videos-PjvG5uOo.js",
    "revision": null
  }, {
    "url": "assets/data-quizzes-B2T7gJoP.js",
    "revision": null
  }, {
    "url": "assets/data-content-CkWCtA_X.js",
    "revision": null
  }, {
    "url": "assets/dailyQuizService-DJJGKgUV.js",
    "revision": null
  }, {
    "url": "assets/dailyMissionsService-CbeS44Wl.js",
    "revision": null
  }, {
    "url": "assets/adPlatformValidation-48eA7Apy.js",
    "revision": null
  }, {
    "url": "assets/WalletPage-DxM8V_S0.js",
    "revision": null
  }, {
    "url": "assets/VlogsSection-D0tvlEhc.js",
    "revision": null
  }, {
    "url": "assets/VirtualGarden-B4-jn6BZ.js",
    "revision": null
  }, {
    "url": "assets/VirtualCurrencyDisclaimer-CSYRC1R8.js",
    "revision": null
  }, {
    "url": "assets/UpdateNotificationModal-Bnhq1mwP.js",
    "revision": null
  }, {
    "url": "assets/TreasureMazeGameModal-DrvddU5N.js",
    "revision": null
  }, {
    "url": "assets/ThemeSelectorModal-DeOCClZt.js",
    "revision": null
  }, {
    "url": "assets/TasksPage-DLUii9KA.js",
    "revision": null
  }, {
    "url": "assets/StreakLeaderboardModal-1-fSzmBT.js",
    "revision": null
  }, {
    "url": "assets/SponsorSection-E9ok6F9D.js",
    "revision": null
  }, {
    "url": "assets/SponsorAdvertiseModal-fcwJFiun.js",
    "revision": null
  }, {
    "url": "assets/ShopMarketModal-CQycVOeX.js",
    "revision": null
  }, {
    "url": "assets/SettingsModal-D2gcJN5M.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-Cs-p0YNV.js",
    "revision": null
  }, {
    "url": "assets/PrivacyPolicyModal-CvEfAin8.js",
    "revision": null
  }, {
    "url": "assets/PersonalDashboardModal-D2cuqSa1.js",
    "revision": null
  }, {
    "url": "assets/OfflineModal-BxvxkJJS.js",
    "revision": null
  }, {
    "url": "assets/NotificationCenterModal-6GXiix8o.js",
    "revision": null
  }, {
    "url": "assets/MiniGames-CDJOBOSs.js",
    "revision": null
  }, {
    "url": "assets/MessyRoomGameModal-Dmel1Qei.js",
    "revision": null
  }, {
    "url": "assets/LudoGame-fpabuXru.js",
    "revision": null
  }, {
    "url": "assets/LuckyWheelModal-DdJANYL0.js",
    "revision": null
  }, {
    "url": "assets/LiveStreamModal-Tv5C7uKg.js",
    "revision": null
  }, {
    "url": "assets/LearnPage-CmIcqz7K.js",
    "revision": null
  }, {
    "url": "assets/KidsZone-Cx6NJEnD.js",
    "revision": null
  }, {
    "url": "assets/JoyEarnTradingView-gOpI1Nuh.js",
    "revision": null
  }, {
    "url": "assets/InviteModal-yzA4reDe.js",
    "revision": null
  }, {
    "url": "assets/GoogleAuthModal-C9zK5ODr.js",
    "revision": null
  }, {
    "url": "assets/GamesPage-C4vOc4QD.js",
    "revision": null
  }, {
    "url": "assets/GalleryUploadModal-AJB0sZ8j.js",
    "revision": null
  }, {
    "url": "assets/EngagementModals-Br6QZguI.js",
    "revision": null
  }, {
    "url": "assets/EngagementHubCard-Duao026-.js",
    "revision": null
  }, {
    "url": "assets/EarningDashboardsSection-8_aJv2j4.js",
    "revision": null
  }, {
    "url": "assets/DailyTasksCard-BAzvje03.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsModal-F1zbP5HO.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsCard-CfgxxBTi.js",
    "revision": null
  }, {
    "url": "assets/DailyGoalsCalendarModal-CO2Vi7L_.js",
    "revision": null
  }, {
    "url": "assets/DailyChestModal-D2zo-DHH.js",
    "revision": null
  }, {
    "url": "assets/CreatorChannelModal-6XMYgmzZ.js",
    "revision": null
  }, {
    "url": "assets/CreatorAgencyModal-CZs2JF6A.js",
    "revision": null
  }, {
    "url": "assets/CommunitySafetyModal-BUgIBryn.js",
    "revision": null
  }, {
    "url": "assets/CommunityChatModal-DGtdDHol.js",
    "revision": null
  }, {
    "url": "assets/CarRacingGameModal-lAkMJzqx.js",
    "revision": null
  }, {
    "url": "assets/CannonBlastGameModal-Q_Wp_-tr.js",
    "revision": null
  }, {
    "url": "assets/CameraStudioModal-9m-hIP4B.js",
    "revision": null
  }, {
    "url": "assets/BlockBlastGameModal-YW70kDU1.js",
    "revision": null
  }, {
    "url": "assets/AppRateModal-wZFjfURW.js",
    "revision": null
  }, {
    "url": "assets/AndroidOAuthBridgePage-B5Pttx8S.js",
    "revision": null
  }, {
    "url": "assets/AdvertiserPortalModal-BMvbsrPL.js",
    "revision": null
  }, {
    "url": "assets/AdminWithdrawalModal-AtRKDO2s.js",
    "revision": null
  }, {
    "url": "assets/AdMobRewardedModal-bDfH0kdB.js",
    "revision": null
  }, {
    "url": "assets/AdMobInterstitialModal-aGiztqJE.js",
    "revision": null
  }, {
    "url": "app-ads.txt",
    "revision": "ea779a053c85213ad33f442c8f4b961f"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1fb41634cae501500add4b1118fd2036"
  }, {
    "url": "icon.svg",
    "revision": "2fabfd383853b84e66390975af0374bb"
  }, {
    "url": "pwa-192x192.png",
    "revision": "dd971702511532962c48d2a897284537"
  }, {
    "url": "pwa-512x512.png",
    "revision": "91e3dc9b12ac7a908a5b20442d33107a"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "21bef87ca5ebec653eb2e517e69df264"
  }, {
    "url": ".well-known/assetlinks.json",
    "revision": "98aa9b43ebe4fa5954c33d7583459cca"
  }, {
    "url": "manifest.webmanifest",
    "revision": "f647a1a38f55430734283fa629c03c5e"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/api\//, /^\/__\//, /^\/app-ads\.txt$/, /^\/\.well-known\//, /[?&]connectivity_ping=/]
  }));

}));
