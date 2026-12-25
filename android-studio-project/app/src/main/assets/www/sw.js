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
    "revision": "59797c0283d07f755bdb448cedfc77aa"
  }, {
    "url": "assets/vlogStudioService-CL58DJlp.js",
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
    "url": "assets/index-DubgIfMd.js",
    "revision": null
  }, {
    "url": "assets/index-BjvSZRyq.css",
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
    "url": "assets/dailyQuizService-CajCtq8v.js",
    "revision": null
  }, {
    "url": "assets/dailyMissionsService-DjRZ4xm7.js",
    "revision": null
  }, {
    "url": "assets/adPlatformValidation-Cf9YZQQ1.js",
    "revision": null
  }, {
    "url": "assets/WalletPage-f0W-GFzA.js",
    "revision": null
  }, {
    "url": "assets/VlogsSection-DWyCzSvY.js",
    "revision": null
  }, {
    "url": "assets/VirtualGarden-Cfpm-Lpg.js",
    "revision": null
  }, {
    "url": "assets/VirtualCurrencyDisclaimer-CSYRC1R8.js",
    "revision": null
  }, {
    "url": "assets/UpdateNotificationModal-CWvcJALj.js",
    "revision": null
  }, {
    "url": "assets/TreasureMazeGameModal-VLgzi-GW.js",
    "revision": null
  }, {
    "url": "assets/ThemeSelectorModal-DeOCClZt.js",
    "revision": null
  }, {
    "url": "assets/TasksPage-BuIVcQ3i.js",
    "revision": null
  }, {
    "url": "assets/StreakLeaderboardModal-CO38xoC2.js",
    "revision": null
  }, {
    "url": "assets/SponsorSection-_BQSDSk7.js",
    "revision": null
  }, {
    "url": "assets/SponsorAdvertiseModal-zqC9DI7D.js",
    "revision": null
  }, {
    "url": "assets/ShopMarketModal-CJBGYS8F.js",
    "revision": null
  }, {
    "url": "assets/SettingsModal-BOV9VBP8.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-CJZOuAmH.js",
    "revision": null
  }, {
    "url": "assets/PrivacyPolicyModal-DHNWyUCK.js",
    "revision": null
  }, {
    "url": "assets/PersonalDashboardModal-BKBeEAAd.js",
    "revision": null
  }, {
    "url": "assets/OfflineModal-BxvxkJJS.js",
    "revision": null
  }, {
    "url": "assets/NotificationCenterModal-qQC161Zc.js",
    "revision": null
  }, {
    "url": "assets/MiniGames-L05Ax2GW.js",
    "revision": null
  }, {
    "url": "assets/MessyRoomGameModal-tm996nK-.js",
    "revision": null
  }, {
    "url": "assets/LudoGame-BgsBNkfa.js",
    "revision": null
  }, {
    "url": "assets/LuckyWheelModal-BLbfoggS.js",
    "revision": null
  }, {
    "url": "assets/LiveStreamModal-B5JwM-VB.js",
    "revision": null
  }, {
    "url": "assets/LearnPage-DpuWA0Uw.js",
    "revision": null
  }, {
    "url": "assets/KidsZone-Bio02s29.js",
    "revision": null
  }, {
    "url": "assets/JoyEarnTradingView-F5afG5_O.js",
    "revision": null
  }, {
    "url": "assets/InviteModal-BTLQ7GOy.js",
    "revision": null
  }, {
    "url": "assets/GoogleAuthModal-zN0QjynK.js",
    "revision": null
  }, {
    "url": "assets/GamesPage-CyMDQ3cx.js",
    "revision": null
  }, {
    "url": "assets/GalleryUploadModal-DIJkYnsS.js",
    "revision": null
  }, {
    "url": "assets/EngagementModals-a0OTeieL.js",
    "revision": null
  }, {
    "url": "assets/EngagementHubCard-eG0im51E.js",
    "revision": null
  }, {
    "url": "assets/EarningDashboardsSection-DGSmvs0n.js",
    "revision": null
  }, {
    "url": "assets/DailyTasksCard-BV87U585.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsModal-CHbUMcG4.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsCard-C8qmBK1c.js",
    "revision": null
  }, {
    "url": "assets/DailyGoalsCalendarModal-bTHoRiJc.js",
    "revision": null
  }, {
    "url": "assets/DailyChestModal-DOQcNk8I.js",
    "revision": null
  }, {
    "url": "assets/CreatorChannelModal-C2wJ1SLT.js",
    "revision": null
  }, {
    "url": "assets/CreatorAgencyModal-B2-rUYoD.js",
    "revision": null
  }, {
    "url": "assets/CommunitySafetyModal-C8vZEdHF.js",
    "revision": null
  }, {
    "url": "assets/CommunityChatModal-CsvtemMh.js",
    "revision": null
  }, {
    "url": "assets/CarRacingGameModal-DEsD3jMA.js",
    "revision": null
  }, {
    "url": "assets/CannonBlastGameModal-mtGpFVby.js",
    "revision": null
  }, {
    "url": "assets/CameraStudioModal-DywzePkE.js",
    "revision": null
  }, {
    "url": "assets/BlockBlastGameModal-BE8Qb2qr.js",
    "revision": null
  }, {
    "url": "assets/AppRateModal-qNFgD57P.js",
    "revision": null
  }, {
    "url": "assets/AndroidOAuthBridgePage-DElB6Y1L.js",
    "revision": null
  }, {
    "url": "assets/AdvertiserPortalModal-BIC0Gl9b.js",
    "revision": null
  }, {
    "url": "assets/AdminWithdrawalModal-DKpzo7f1.js",
    "revision": null
  }, {
    "url": "assets/AdMobRewardedModal-BlJopk4B.js",
    "revision": null
  }, {
    "url": "assets/AdMobInterstitialModal-CGxsjqSP.js",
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
