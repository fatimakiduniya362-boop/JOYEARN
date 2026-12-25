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
    "revision": "33c738ad9c0b187f5d0b5e6628debbec"
  }, {
    "url": "assets/vlogStudioService-CZns-rK4.js",
    "revision": null
  }, {
    "url": "assets/videoAdminService-PCtMApvN.js",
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
    "url": "assets/sponsorAdsService-DjbGWC4-.js",
    "revision": null
  }, {
    "url": "assets/safeLogger-KDx1yNuo.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-Dwys_PaA.js",
    "revision": null
  }, {
    "url": "assets/platformApiService-02iIQSNn.js",
    "revision": null
  }, {
    "url": "assets/index-C5-YOii4.js",
    "revision": null
  }, {
    "url": "assets/index-BjvSZRyq.css",
    "revision": null
  }, {
    "url": "assets/haptics-DXJCfeha.js",
    "revision": null
  }, {
    "url": "assets/googleAuth-DzbVdtxk.js",
    "revision": null
  }, {
    "url": "assets/firestoreService-BqoVQXF_.js",
    "revision": null
  }, {
    "url": "assets/dataSaverService-up4suN9H.js",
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
    "url": "assets/dailyQuizService-v3hQbm6d.js",
    "revision": null
  }, {
    "url": "assets/dailyMissionsService-BA_8AdQK.js",
    "revision": null
  }, {
    "url": "assets/adPlatformValidation-Cf9YZQQ1.js",
    "revision": null
  }, {
    "url": "assets/WalletPage-CWNC0XOn.js",
    "revision": null
  }, {
    "url": "assets/VlogsSection-3AMlK_sa.js",
    "revision": null
  }, {
    "url": "assets/VirtualGarden-BhFp0sgP.js",
    "revision": null
  }, {
    "url": "assets/VirtualCurrencyDisclaimer-CSYRC1R8.js",
    "revision": null
  }, {
    "url": "assets/UpdateNotificationModal-pbU7sFJr.js",
    "revision": null
  }, {
    "url": "assets/TreasureMazeGameModal-DfcV-3v5.js",
    "revision": null
  }, {
    "url": "assets/ThemeSelectorModal-DeOCClZt.js",
    "revision": null
  }, {
    "url": "assets/TasksPage-Ddc7MG3V.js",
    "revision": null
  }, {
    "url": "assets/StreakLeaderboardModal-D0qe1VmC.js",
    "revision": null
  }, {
    "url": "assets/SponsorSection-p-b5WSau.js",
    "revision": null
  }, {
    "url": "assets/SponsorAdvertiseModal-BuAQSF4n.js",
    "revision": null
  }, {
    "url": "assets/ShopMarketModal-CIJ8uL7e.js",
    "revision": null
  }, {
    "url": "assets/SettingsModal-BpSVmbGV.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-Ba_ml-ey.js",
    "revision": null
  }, {
    "url": "assets/PrivacyPolicyModal-BoFbJvE1.js",
    "revision": null
  }, {
    "url": "assets/PersonalDashboardModal-C7GkV7qi.js",
    "revision": null
  }, {
    "url": "assets/OfflineModal-BxvxkJJS.js",
    "revision": null
  }, {
    "url": "assets/NotificationCenterModal-BsRFBOfO.js",
    "revision": null
  }, {
    "url": "assets/MiniGames-DBQy4qln.js",
    "revision": null
  }, {
    "url": "assets/MessyRoomGameModal--tq3OmjQ.js",
    "revision": null
  }, {
    "url": "assets/LudoGame-ChPqs7r1.js",
    "revision": null
  }, {
    "url": "assets/LuckyWheelModal-BpE3aQ_p.js",
    "revision": null
  }, {
    "url": "assets/LiveStreamModal-DN9vDmrV.js",
    "revision": null
  }, {
    "url": "assets/LearnPage-I3MVu5-6.js",
    "revision": null
  }, {
    "url": "assets/KidsZone-D1VosgcH.js",
    "revision": null
  }, {
    "url": "assets/JoyEarnTradingView-CTRXAy0u.js",
    "revision": null
  }, {
    "url": "assets/InviteModal-kh7X8P0o.js",
    "revision": null
  }, {
    "url": "assets/GoogleAuthModal-BttVe4tf.js",
    "revision": null
  }, {
    "url": "assets/GamesPage-CGN-1BVf.js",
    "revision": null
  }, {
    "url": "assets/GalleryUploadModal-Ct-76oSP.js",
    "revision": null
  }, {
    "url": "assets/EngagementModals-vvBv2hNI.js",
    "revision": null
  }, {
    "url": "assets/EngagementHubCard-CAnAK1qO.js",
    "revision": null
  }, {
    "url": "assets/EarningDashboardsSection-ClkUsKpY.js",
    "revision": null
  }, {
    "url": "assets/DailyTasksCard-otxynaIy.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsModal-CanTAdOq.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsCard-PjZ8Em7G.js",
    "revision": null
  }, {
    "url": "assets/DailyGoalsCalendarModal-BozJpnPg.js",
    "revision": null
  }, {
    "url": "assets/DailyChestModal-CqOsTEnP.js",
    "revision": null
  }, {
    "url": "assets/CreatorChannelModal-DKW_nD98.js",
    "revision": null
  }, {
    "url": "assets/CreatorAgencyModal-jY4tWDzX.js",
    "revision": null
  }, {
    "url": "assets/CommunitySafetyModal-vqjqTNDT.js",
    "revision": null
  }, {
    "url": "assets/CommunityChatModal-BFtGSagf.js",
    "revision": null
  }, {
    "url": "assets/CarRacingGameModal-T1rEevtS.js",
    "revision": null
  }, {
    "url": "assets/CannonBlastGameModal-dW3WHrEV.js",
    "revision": null
  }, {
    "url": "assets/CameraStudioModal-CGqFO65s.js",
    "revision": null
  }, {
    "url": "assets/BlockBlastGameModal-CeREMjlE.js",
    "revision": null
  }, {
    "url": "assets/AppRateModal-DerRIakk.js",
    "revision": null
  }, {
    "url": "assets/AndroidOAuthBridgePage-DBXJgI9s.js",
    "revision": null
  }, {
    "url": "assets/AdvertiserPortalModal-fHPcYsDw.js",
    "revision": null
  }, {
    "url": "assets/AdminWithdrawalModal-B3bye_za.js",
    "revision": null
  }, {
    "url": "assets/AdMobRewardedModal-DE49lwGe.js",
    "revision": null
  }, {
    "url": "assets/AdMobInterstitialModal-CKG9j0ai.js",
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
