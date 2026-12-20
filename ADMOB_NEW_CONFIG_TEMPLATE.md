# JoyEarn — Production AdMob Account, App ID & 6 Ad Unit Setup Guide

This document reflects the actual AdMob dashboard findings reported by the owner (`romeelajutt23@gmail.com`) vs the current codebase configuration.

## 1. Confirmed Canonical Main Application
- **Main App Name**: `JOY EARN LEARNER` (Android)
- **Canonical AdMob Application ID**: `ca-app-pub-8422377062060454~6528217967`
- **Dashboard Publisher ID**: `pub-8422377062060454`
- **Dashboard Play Listing**: `joyearn.learner.app`
- **Codebase Package ID**: `com.joyearn.rewards.learning` (**UNCHANGED — mismatch flagged for owner verification**)
- **Current `public/app-ads.txt` Publisher**: `pub-6394573678638730` (**UNCHANGED — mismatch flagged for owner verification**)
- **Dashboard Status**: Payment setup **incomplete**, App verification **not verified**, Approval **requires review**, Ad serving **limited**, Active ad units **0**.

## 2. Duplicate Dashboard Entries (DO NOT USE IN CODE)
| App Name | Application ID | Status |
| --- | --- | --- |
| `joyearn` | `ca-app-pub-8422377062060454~8374158812` | No store linked, 0 ad units, blocked in code & Gradle |
| `joyearn learner` | `ca-app-pub-8422377062060454~3121832137` | No store linked, 0 ad units, blocked in code & Gradle |

Do **not** create ad units under either duplicate entry and do **not** link them to the Play listing. Keep them untouched or hide/archive only inside your AdMob Console after verifying zero historical dependencies.

## 3. Required 6 Production Ad Units (Create Under `JOY EARN LEARNER` — `~6528217967`)
| Format | Web / Vite Env Var (`.env`) | Android (`local.properties`) | Status |
| --- | --- | --- | --- |
| Adaptive Banner | `VITE_ADMOB_BANNER_UNIT_ID` | `ADMOB_BANNER_UNIT_ID` | Pending creation (`0/6`) |
| Native Advanced | `VITE_ADMOB_NATIVE_UNIT_ID` | `ADMOB_NATIVE_UNIT_ID` | Pending creation (`0/6`) |
| Interstitial | `VITE_ADMOB_INTERSTITIAL_UNIT_ID` | `ADMOB_INTERSTITIAL_UNIT_ID` | Pending creation (`0/6`) |
| Rewarded | `VITE_ADMOB_REWARDED_UNIT_ID` | `ADMOB_REWARDED_UNIT_ID` | Pending creation (`0/6`) |
| Rewarded Interstitial | `VITE_ADMOB_REWARDED_INTERSTITIAL_UNIT_ID` | `ADMOB_REWARDED_INTERSTITIAL_UNIT_ID` | Pending creation (`0/6`) |
| App Open | `VITE_ADMOB_APP_OPEN_UNIT_ID` | `ADMOB_APP_OPEN_UNIT_ID` | Pending creation (`0/6`) |

Format rule: Application IDs use `~` (`ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX`). Ad Unit IDs use `/` (`ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX`).

## 4. Owner Action Checklist (AdMob / Play Console Only)
1. Complete the AdMob **Payment profile** with accurate account-holder details (required before Google reviews any app).
2. Confirm whether your published Google Play package is `com.joyearn.rewards.learning` or `joyearn.learner.app`, and ensure `JOY EARN LEARNER` (`~6528217967`) is linked to the real Play listing.
3. Confirm whether `app-ads.txt` on your Play listing developer website should declare `pub-8422377062060454` (replacing `pub-6394573678638730` once ownership is confirmed).
4. Create the **6 distinct production ad units** above inside `JOY EARN LEARNER` (`~6528217967`) and supply them via `.env` and `android-studio-project/local.properties`.
5. Wait for Google app review, app verification, and ad serving status to clear before expecting full production fill.
