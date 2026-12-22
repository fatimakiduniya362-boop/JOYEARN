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
    "revision": "14da6857b095465b76fdc9a6c1299890"
  }, {
    "url": "assets/vlogStudioService-BIowvdVa.js",
    "revision": null
  }, {
    "url": "assets/videoAdminService-CV7fxGuA.js",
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
    "url": "assets/sponsorAdsService-CVDPbtBk.js",
    "revision": null
  }, {
    "url": "assets/safeLogger-KDx1yNuo.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-Dwys_PaA.js",
    "revision": null
  }, {
    "url": "assets/platformApiService-DAjZh28m.js",
    "revision": null
  }, {
    "url": "assets/index-DaukcKgz.js",
    "revision": null
  }, {
    "url": "assets/index-CLocNMTs.css",
    "revision": null
  }, {
    "url": "assets/haptics-DXJCfeha.js",
    "revision": null
  }, {
    "url": "assets/googleAuth-PxkzY2H9.js",
    "revision": null
  }, {
    "url": "assets/firestoreService-2PL75CKk.js",
    "revision": null
  }, {
    "url": "assets/dataSaverService-fxKXG7Bz.js",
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
    "url": "assets/dailyQuizService-B4e-5ueP.js",
    "revision": null
  }, {
    "url": "assets/dailyMissionsService-CtQjpSdV.js",
    "revision": null
  }, {
    "url": "assets/adPlatformValidation-48eA7Apy.js",
    "revision": null
  }, {
    "url": "assets/WalletPage-CK-Nh1tE.js",
    "revision": null
  }, {
    "url": "assets/VlogsSection-BwhzVm2f.js",
    "revision": null
  }, {
    "url": "assets/VirtualGarden-ABYUZtJ9.js",
    "revision": null
  }, {
    "url": "assets/VirtualCurrencyDisclaimer-CSYRC1R8.js",
    "revision": null
  }, {
    "url": "assets/UpdateNotificationModal-DcL84MN5.js",
    "revision": null
  }, {
    "url": "assets/TreasureMazeGameModal-aMRj_IUY.js",
    "revision": null
  }, {
    "url": "assets/ThemeSelectorModal-DeOCClZt.js",
    "revision": null
  }, {
    "url": "assets/TasksPage-C849tAfj.js",
    "revision": null
  }, {
    "url": "assets/StreakLeaderboardModal-CUvgc5nn.js",
    "revision": null
  }, {
    "url": "assets/SponsorSection-Crb7hEt1.js",
    "revision": null
  }, {
    "url": "assets/SponsorAdvertiseModal-CZwMQJ3T.js",
    "revision": null
  }, {
    "url": "assets/ShopMarketModal-CoZ8ctGf.js",
    "revision": null
  }, {
    "url": "assets/SettingsModal-BE5gqcJi.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-FfvLXlGG.js",
    "revision": null
  }, {
    "url": "assets/PrivacyPolicyModal-DrHj8k3B.js",
    "revision": null
  }, {
    "url": "assets/PersonalDashboardModal-DXOvKu5U.js",
    "revision": null
  }, {
    "url": "assets/OfflineModal-BxvxkJJS.js",
    "revision": null
  }, {
    "url": "assets/NotificationCenterModal-B4uEE3it.js",
    "revision": null
  }, {
    "url": "assets/MiniGames-DDy2mh48.js",
    "revision": null
  }, {
    "url": "assets/MessyRoomGameModal-ZrUPwTYj.js",
    "revision": null
  }, {
    "url": "assets/LudoGame-fst6gxOe.js",
    "revision": null
  }, {
    "url": "assets/LuckyWheelModal-DtomgtHp.js",
    "revision": null
  }, {
    "url": "assets/LiveStreamModal-CTs3hfLb.js",
    "revision": null
  }, {
    "url": "assets/LearnPage-BWUVnVuh.js",
    "revision": null
  }, {
    "url": "assets/KidsZone-CTe2cVL6.js",
    "revision": null
  }, {
    "url": "assets/JoyEarnTradingView-D7Z1oB90.js",
    "revision": null
  }, {
    "url": "assets/InviteModal-BFeC0Pvd.js",
    "revision": null
  }, {
    "url": "assets/GoogleAuthModal-CKTVSRIK.js",
    "revision": null
  }, {
    "url": "assets/GamesPage-C4AM3PUj.js",
    "revision": null
  }, {
    "url": "assets/GalleryUploadModal-DQh5X4mX.js",
    "revision": null
  }, {
    "url": "assets/EngagementModals-D-NUurzN.js",
    "revision": null
  }, {
    "url": "assets/EngagementHubCard-5VUaVjVA.js",
    "revision": null
  }, {
    "url": "assets/EarningDashboardsSection-BEtUKVoE.js",
    "revision": null
  }, {
    "url": "assets/DailyTasksCard-Y6g9pXnd.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsModal-DPOkWE7m.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsCard-IFXAjB3p.js",
    "revision": null
  }, {
    "url": "assets/DailyGoalsCalendarModal-1tV-MDd3.js",
    "revision": null
  }, {
    "url": "assets/DailyChestModal-CakMLDN-.js",
    "revision": null
  }, {
    "url": "assets/CreatorChannelModal-CpeRqNuB.js",
    "revision": null
  }, {
    "url": "assets/CreatorAgencyModal-BuIY_4MN.js",
    "revision": null
  }, {
    "url": "assets/CommunitySafetyModal-CbXcP8XO.js",
    "revision": null
  }, {
    "url": "assets/CommunityChatModal-DaOg2FJX.js",
    "revision": null
  }, {
    "url": "assets/CarRacingGameModal-BETX03ee.js",
    "revision": null
  }, {
    "url": "assets/CannonBlastGameModal-CV9gOdII.js",
    "revision": null
  }, {
    "url": "assets/CameraStudioModal-jRG_73ke.js",
    "revision": null
  }, {
    "url": "assets/BlockBlastGameModal-BNqEdPx8.js",
    "revision": null
  }, {
    "url": "assets/AppRateModal-D_kI6fNJ.js",
    "revision": null
  }, {
    "url": "assets/AndroidOAuthBridgePage-Dnab3ZIA.js",
    "revision": null
  }, {
    "url": "assets/AdvertiserPortalModal-CmFEDe-B.js",
    "revision": null
  }, {
    "url": "assets/AdminWithdrawalModal-Ce59mn1g.js",
    "revision": null
  }, {
    "url": "assets/AdMobRewardedModal-CvptDT3n.js",
    "revision": null
  }, {
    "url": "assets/AdMobInterstitialModal-B1MVTYlf.js",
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
