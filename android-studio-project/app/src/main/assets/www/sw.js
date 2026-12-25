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
    "revision": "92b0a2b730b5cf4edfa4b3f33c260540"
  }, {
    "url": "assets/vlogStudioService-DXTzpnmD.js",
    "revision": null
  }, {
    "url": "assets/videoAdminService-CSCP5cvU.js",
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
    "url": "assets/vendor-firebase-Nb2Kus_0.js",
    "revision": null
  }, {
    "url": "assets/use-reduced-motion-BJGvHPl0.js",
    "revision": null
  }, {
    "url": "assets/sponsorAdsService-_U095fWX.js",
    "revision": null
  }, {
    "url": "assets/safeLogger-KDx1yNuo.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-Dwys_PaA.js",
    "revision": null
  }, {
    "url": "assets/platformApiService-BktUhh4f.js",
    "revision": null
  }, {
    "url": "assets/index-BjvSZRyq.css",
    "revision": null
  }, {
    "url": "assets/index-BQ5KxYRe.js",
    "revision": null
  }, {
    "url": "assets/haptics-DXJCfeha.js",
    "revision": null
  }, {
    "url": "assets/googleAuth-CmNKOaF-.js",
    "revision": null
  }, {
    "url": "assets/firestoreService-f-nFk99s.js",
    "revision": null
  }, {
    "url": "assets/dataSaverService-Dhaijiy9.js",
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
    "url": "assets/dailyQuizService-CdQJnVhD.js",
    "revision": null
  }, {
    "url": "assets/dailyMissionsService-BkCvur5l.js",
    "revision": null
  }, {
    "url": "assets/adPlatformValidation-Cf9YZQQ1.js",
    "revision": null
  }, {
    "url": "assets/WalletPage-D6LI_OOL.js",
    "revision": null
  }, {
    "url": "assets/VlogsSection-aqflYqhQ.js",
    "revision": null
  }, {
    "url": "assets/VirtualGarden-C1EFotwR.js",
    "revision": null
  }, {
    "url": "assets/VirtualCurrencyDisclaimer-CSYRC1R8.js",
    "revision": null
  }, {
    "url": "assets/UpdateNotificationModal-DqIdfjD7.js",
    "revision": null
  }, {
    "url": "assets/TreasureMazeGameModal-COvxjx02.js",
    "revision": null
  }, {
    "url": "assets/ThemeSelectorModal-DeOCClZt.js",
    "revision": null
  }, {
    "url": "assets/TasksPage-BS7Odgn-.js",
    "revision": null
  }, {
    "url": "assets/StreakLeaderboardModal-COyj7wJH.js",
    "revision": null
  }, {
    "url": "assets/SponsorSection-w4Df5Xlt.js",
    "revision": null
  }, {
    "url": "assets/SponsorAdvertiseModal-Dz3cN3Bu.js",
    "revision": null
  }, {
    "url": "assets/ShopMarketModal-DKJJH9qX.js",
    "revision": null
  }, {
    "url": "assets/SettingsModal-BixbkJ3V.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-uaaWGvhj.js",
    "revision": null
  }, {
    "url": "assets/PrivacyPolicyModal-B16Xm1aH.js",
    "revision": null
  }, {
    "url": "assets/PersonalDashboardModal-O0bIyGqp.js",
    "revision": null
  }, {
    "url": "assets/OfflineModal-BxvxkJJS.js",
    "revision": null
  }, {
    "url": "assets/NotificationCenterModal-CfohxVwi.js",
    "revision": null
  }, {
    "url": "assets/MiniGames-DBbFX1QD.js",
    "revision": null
  }, {
    "url": "assets/MessyRoomGameModal-BiPIRB73.js",
    "revision": null
  }, {
    "url": "assets/LudoGame-Bv0eXrO4.js",
    "revision": null
  }, {
    "url": "assets/LuckyWheelModal-z-nSiYBN.js",
    "revision": null
  }, {
    "url": "assets/LiveStreamModal-BJXJJ-E5.js",
    "revision": null
  }, {
    "url": "assets/LearnPage-CVuEp-TB.js",
    "revision": null
  }, {
    "url": "assets/KidsZone-D5QWqYT9.js",
    "revision": null
  }, {
    "url": "assets/JoyEarnTradingView-BaQcY9d3.js",
    "revision": null
  }, {
    "url": "assets/InviteModal-DkXsfNNd.js",
    "revision": null
  }, {
    "url": "assets/GoogleAuthModal-zN0QjynK.js",
    "revision": null
  }, {
    "url": "assets/GamesPage-Cpktveo3.js",
    "revision": null
  }, {
    "url": "assets/GalleryUploadModal-UyONbjbv.js",
    "revision": null
  }, {
    "url": "assets/EngagementModals-BOX-MzDJ.js",
    "revision": null
  }, {
    "url": "assets/EngagementHubCard-CYrU7uau.js",
    "revision": null
  }, {
    "url": "assets/EarningDashboardsSection-DEYJATYz.js",
    "revision": null
  }, {
    "url": "assets/DailyTasksCard-BrbAW7Ib.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsModal-Dkc5iX4f.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsCard-gNg3sjeT.js",
    "revision": null
  }, {
    "url": "assets/DailyGoalsCalendarModal-D2UOVtAk.js",
    "revision": null
  }, {
    "url": "assets/DailyChestModal-ix4Hlk83.js",
    "revision": null
  }, {
    "url": "assets/CreatorChannelModal-KqS5VB4f.js",
    "revision": null
  }, {
    "url": "assets/CreatorAgencyModal-BAJCY2Ug.js",
    "revision": null
  }, {
    "url": "assets/CommunitySafetyModal-BKAAfB0t.js",
    "revision": null
  }, {
    "url": "assets/CommunityChatModal-BYoHq1rG.js",
    "revision": null
  }, {
    "url": "assets/CarRacingGameModal-DEsD3jMA.js",
    "revision": null
  }, {
    "url": "assets/CannonBlastGameModal-CL5A_eoS.js",
    "revision": null
  }, {
    "url": "assets/CameraStudioModal-DW82DWmM.js",
    "revision": null
  }, {
    "url": "assets/BlockBlastGameModal-Dh71LVLg.js",
    "revision": null
  }, {
    "url": "assets/AppRateModal-DWo6TVAa.js",
    "revision": null
  }, {
    "url": "assets/AndroidOAuthBridgePage-DElB6Y1L.js",
    "revision": null
  }, {
    "url": "assets/AdvertiserPortalModal-MghNw7ks.js",
    "revision": null
  }, {
    "url": "assets/AdminWithdrawalModal-CjVvovFj.js",
    "revision": null
  }, {
    "url": "assets/AdMobRewardedModal-BpukK89n.js",
    "revision": null
  }, {
    "url": "assets/AdMobInterstitialModal-DxZ80Ddq.js",
    "revision": null
  }, {
    "url": "app-ads.txt",
    "revision": "bdf575737b2038106ecb1c283d878c92"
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
