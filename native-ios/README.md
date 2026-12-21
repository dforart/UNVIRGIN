# UNVIRGIN iOS — pre-release foundation
This is an unsigned Capacitor 8 starter, not an IPA, Xcode project, TestFlight build or App Store submission. It bundles the approved storefront UI for a future local native project. The provisional bundle ID must be verified for availability with the business Apple Developer account. The existing Vercel project remains web-only. No credentials are included.

On a supported Mac with current Xcode and Node 22+:
1. cd native-ios
2. npm install
3. npm run ios:init (once)
4. npm run ios:sync
5. npm run ios:open

Before distribution: select the organization signing team; confirm bundle ID; configure app icons, launch screen, privacy manifests and appropriate permissions. Replace temporary artwork with approved brand icon. Verify physical device layouts, camera permissions if used, local games or supported external handoff, and native browser checkout return handling. Add native-specific usefulness (for example locally playable arcade games, haptics, native share, accessible account features) and test it; Apple 4.2 requires more than a repackaged website. Native checkout stays disabled until a dedicated secure API, origins, return routing, payment and order reconciliation are verified. Do not submit demo catalog, nonfunctional login/signup, or unfinished archive. Either complete authentication plus in-app account deletion or offer guest-only entry for initial launch. Confirm real product catalog, tax, shipping, inventory and returns. Publish verified privacy/support URLs, complete App Privacy disclosures, age rating, screenshots and review notes. TestFlight first, then explicit release approval.

Sources: https://capacitorjs.com/docs/v8/ios ; https://developer.apple.com/app-store/review/guidelines/ ; https://developer.apple.com/programs/enroll/
