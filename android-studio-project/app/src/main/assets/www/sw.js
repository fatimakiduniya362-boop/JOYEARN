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
    "revision": "3830f450e22365e509031611926dcef6"
  }, {
    "url": "assets/vlogStudioService-BJzHx70C.js",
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
    "url": "assets/index-Ds0Dhqo2.js",
    "revision": null
  }, {
    "url": "assets/index-BDXCTOYm.css",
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
    "url": "assets/dailyQuizService-DanCPL1A.js",
    "revision": null
  }, {
    "url": "assets/dailyMissionsService-DbFOO_9p.js",
    "revision": null
  }, {
    "url": "assets/adPlatformValidation-48eA7Apy.js",
    "revision": null
  }, {
    "url": "assets/WalletPage-CjrMdqZU.js",
    "revision": null
  }, {
    "url": "assets/VlogsSection-DGPFopwI.js",
    "revision": null
  }, {
    "url": "assets/VirtualGarden-c-_N7V42.js",
    "revision": null
  }, {
    "url": "assets/VirtualCurrencyDisclaimer-CSYRC1R8.js",
    "revision": null
  }, {
    "url": "assets/UpdateNotificationModal-Bb8nxzVj.js",
    "revision": null
  }, {
    "url": "assets/TreasureMazeGameModal-C7paFQWB.js",
    "revision": null
  }, {
    "url": "assets/ThemeSelectorModal-DeOCClZt.js",
    "revision": null
  }, {
    "url": "assets/TasksPage-C4fNkiCa.js",
    "revision": null
  }, {
    "url": "assets/StreakLeaderboardModal--Tx0PQLK.js",
    "revision": null
  }, {
    "url": "assets/SponsorSection-Bcb6E4sR.js",
    "revision": null
  }, {
    "url": "assets/SponsorAdvertiseModal-SEJUxsCM.js",
    "revision": null
  }, {
    "url": "assets/ShopMarketModal-CySpyC24.js",
    "revision": null
  }, {
    "url": "assets/SettingsModal-T09fDD06.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-Dtiw53ae.js",
    "revision": null
  }, {
    "url": "assets/PrivacyPolicyModal-Dp3Mrj_L.js",
    "revision": null
  }, {
    "url": "assets/PersonalDashboardModal-BVz6TfMW.js",
    "revision": null
  }, {
    "url": "assets/OfflineModal-BxvxkJJS.js",
    "revision": null
  }, {
    "url": "assets/NotificationCenterModal-DI_CFAAR.js",
    "revision": null
  }, {
    "url": "assets/MiniGames-CtlGZyAs.js",
    "revision": null
  }, {
    "url": "assets/MessyRoomGameModal-X7zKSLEk.js",
    "revision": null
  }, {
    "url": "assets/LudoGame-DerQhgVN.js",
    "revision": null
  }, {
    "url": "assets/LuckyWheelModal-Cw9Jd4XV.js",
    "revision": null
  }, {
    "url": "assets/LiveStreamModal-CMHLli6D.js",
    "revision": null
  }, {
    "url": "assets/LearnPage-EYH3P2Fv.js",
    "revision": null
  }, {
    "url": "assets/KidsZone-DvDMMS75.js",
    "revision": null
  }, {
    "url": "assets/JoyEarnTradingView-DdYLSTL1.js",
    "revision": null
  }, {
    "url": "assets/InviteModal-CcC1SHOS.js",
    "revision": null
  }, {
    "url": "assets/GoogleAuthModal-C9zK5ODr.js",
    "revision": null
  }, {
    "url": "assets/GamesPage-qKLLrovC.js",
    "revision": null
  }, {
    "url": "assets/GalleryUploadModal-BepkHDR-.js",
    "revision": null
  }, {
    "url": "assets/EngagementModals-Ba_TgOyL.js",
    "revision": null
  }, {
    "url": "assets/EngagementHubCard-BrXR7J-3.js",
    "revision": null
  }, {
    "url": "assets/EarningDashboardsSection-LA93fzCQ.js",
    "revision": null
  }, {
    "url": "assets/DailyTasksCard-ConzYKzb.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsModal-Ccgr2HAL.js",
    "revision": null
  }, {
    "url": "assets/DailyMissionsCard-CklB7866.js",
    "revision": null
  }, {
    "url": "assets/DailyGoalsCalendarModal-dvxEGOgr.js",
    "revision": null
  }, {
    "url": "assets/DailyChestModal-DOb5KLJR.js",
    "revision": null
  }, {
    "url": "assets/CreatorChannelModal-f7EjmMoG.js",
    "revision": null
  }, {
    "url": "assets/CreatorAgencyModal-Bq5gfSpW.js",
    "revision": null
  }, {
    "url": "assets/CommunitySafetyModal-MGYm6QPh.js",
    "revision": null
  }, {
    "url": "assets/CommunityChatModal-DHGQ2SKt.js",
    "revision": null
  }, {
    "url": "assets/CarRacingGameModal-lAkMJzqx.js",
    "revision": null
  }, {
    "url": "assets/CannonBlastGameModal-DvulNEVe.js",
    "revision": null
  }, {
    "url": "assets/CameraStudioModal-B81kGcPu.js",
    "revision": null
  }, {
    "url": "assets/BlockBlastGameModal-qfylyJU7.js",
    "revision": null
  }, {
    "url": "assets/AppRateModal-Cbu2IW3i.js",
    "revision": null
  }, {
    "url": "assets/AndroidOAuthBridgePage-B5Pttx8S.js",
    "revision": null
  }, {
    "url": "assets/AdvertiserPortalModal-Bv-U4Vu7.js",
    "revision": null
  }, {
    "url": "assets/AdminWithdrawalModal-BE77ZpHb.js",
    "revision": null
  }, {
    "url": "assets/AdMobRewardedModal-DhnFwSkW.js",
    "revision": null
  }, {
    "url": "assets/AdMobInterstitialModal-BzlfBSPB.js",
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
