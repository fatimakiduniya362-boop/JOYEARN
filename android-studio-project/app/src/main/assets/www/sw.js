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
    "revision": "b3f8f2c835a79627e60027ed421b8077"
  }, {
    "url": "assets/vlogStudioService-CkTQYtlq.js",
    "revision": null
  }, {
    "url": "assets/videoAdminService-zlvPKWj4.js",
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
    "url": "assets/sponsorAdsService-CSIGnm4k.js",
    "revision": null
  }, {
    "url": "assets/safeLogger-KDx1yNuo.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-Dwys_PaA.js",
    "revision": null
  }, {
    "url": "assets/platformApiService-D_udgs2W.js",
    "revision": null
  }, {
    "url": "assets/index-DuJBpC0B.js",
    "revision": null
  }, {
    "url": "assets/index-BjvSZRyq.css",
    "revision": null
  }, {
    "url": "assets/haptics-DXJCfeha.js",
    "revision": null
  }, {
    "url": "assets/googleAuth-DK_HpyTM.js",
    "revision": null
  }, {
    "url": "assets/firestoreService-ByHtRsXm.js",
    "revision": null
  }, {
    "url": "assets/dataSaverService-CW1f_EoB.js",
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
    "url": "assets/dailyQuizService-Bn5aTujA.js",
    "revision": null
  }, {
    "url": "assets/dailyMissionsService-Dry_gPpe.js",
    "revision": null
  }, {
    "url": "assets/adPlatformValidation-Cf9YZQQ1.js",
    "revision": null
  }, {
    "url": "assets/WalletPage-D68MBeOy.js",
    "revision": null
  }, {
    "url": "assets/VlogsSection-D4y7ft_r.js",
    "revision": null
  }, {
    "url": "assets/VirtualGarden-C6oZT5F1.js",
    "revision": null
  }, {
    "url": "assets/VirtualCurrencyDisclaimer-CSYRC1R8.js",
    "revision": null
  }, {
    "url": "assets/UpdateNotificationModal-Bjtb99M1.js",
    "revision": null
  }, {
    "url": "assets/TreasureMazeGameModal-DI7RFs4F.js",
    "revision": null
  }, {
    "url": "assets/ThemeSelectorModal-DeOCClZt.js",
    "revision": null
  }, {
    "url": "assets/TasksPage-2rnGOu6Q.js",
    "revision": null
  }, {
    "url": "assets/StreakLeaderboardModal-BiXVAj4L.js",
    "revision": null
  }, {
    "url": "assets/SponsorSection-C727Brlr.js",
    "revision": null
  }, {
    "url": "assets/SponsorAdvertiseModal-xvCnPgXz.js",
    "revision": null
  }, {
    "url": "assets/ShopMarketModal-B6yJ-NTs.js",
    "revision": null
  }, {
    "url": "assets/SettingsModal-B82kIaf8.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-DAqLn6wm.js",
    "revision": null
  }, {
    "url": "assets/PrivacyPolicyModal-SIMjd8J1.js",
    "revision": null
  }, {
    "url": "assets/PersonalDashboardModal-CdpDDXRJ.js",
    "revision": null
  }, {
    "url": "assets/OfflineModal-BxvxkJJS.js",
    "revision": null
  }, {
    "url": "assets/NotificationCenterModal-C_aPel5A.js",
    "revision": null
  }, {
    "url": "assets/MiniGames-DT6GSQ5g.js",
    "revision": null
  }, {
    "url": "assets/MessyRoomGameModal-jlEAuPmm.js",
    "revision": null
  }, {
    "url": "assets/LudoGame-Bjqj2OIZ.js",
    "revision": null
  }, {
    "url": "assets/LuckyWheelModal-ClSObw7H.js",
    "revision": null
  }, {
    "url": "assets/LiveStreamModal-C3kqLBOj.js",
    "revision": null
  }, {
    "url": "assets/LearnPage-4DsKW5o3.js",
    "revision": null
  }, {
    "url": "assets/KidsZone-GvS4ku8l.js",
    "revision": null
  }, {
    "url": "assets/JoyEarnTradingView-e1Gqy0_B.js",
    "revision": null
  }, {
    "url": "assets/InviteModal-Ttt5ESKa.js",
    "revision": null
  }, {
    "url": "assets/GoogleAuthModal-fYBakCHu.js",
    "revision": null
  }, {
    "url": "assets/GamesPage-CaRpH78O.js",
    "revision": null
  }, {
    "url": "assets/GalleryUploadModal-shXzFlrQ.js",
    "revision": null
  }, {
    "url": "assets/EngagementModals-CIjb6Hni.js",
    "revision": null
  }, {
    "url": "assets/EngagementHubCard-DoltUpur.js",
    "revision": null
  }, {
    "url": "assets/EarningDashboardsSection-BftMPY2A.js",
    "revision": null
  }, {
    "url": "assets/DailyTasksCard-DZyZzBW8.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsModal-ClVI9Qgh.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsCard-Moqs_NRh.js",
    "revision": null
  }, {
    "url": "assets/DailyGoalsCalendarModal-QQeNO3dK.js",
    "revision": null
  }, {
    "url": "assets/DailyChestModal-BwpUZjEx.js",
    "revision": null
  }, {
    "url": "assets/CreatorChannelModal-DhPQ-JkP.js",
    "revision": null
  }, {
    "url": "assets/CreatorAgencyModal-gbIlceOR.js",
    "revision": null
  }, {
    "url": "assets/CommunitySafetyModal-DcW6xKLS.js",
    "revision": null
  }, {
    "url": "assets/CommunityChatModal-A0BxHsYh.js",
    "revision": null
  }, {
    "url": "assets/CarRacingGameModal-_WemOeA-.js",
    "revision": null
  }, {
    "url": "assets/CannonBlastGameModal-CMEmsnqs.js",
    "revision": null
  }, {
    "url": "assets/CameraStudioModal-i-VB3LQv.js",
    "revision": null
  }, {
    "url": "assets/BlockBlastGameModal-DFd32cj6.js",
    "revision": null
  }, {
    "url": "assets/AppRateModal-CfDeLqJu.js",
    "revision": null
  }, {
    "url": "assets/AndroidOAuthBridgePage-DpaX4QRr.js",
    "revision": null
  }, {
    "url": "assets/AdvertiserPortalModal-DArKl9HL.js",
    "revision": null
  }, {
    "url": "assets/AdminWithdrawalModal-Cq0SqgqN.js",
    "revision": null
  }, {
    "url": "assets/AdMobRewardedModal-D8V30Gbh.js",
    "revision": null
  }, {
    "url": "assets/AdMobInterstitialModal-CC9-6l1t.js",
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
