# Kyle Henry Dental & Wellness website (preview-bold)

This repo is the full site. Until launch it is a preview at https://dyadmarketects.github.io/preview-bold/
and https://kylehenrydental.com shows the coming soon page from the `dyadmarketects/holding-page` repo.

## "Go live"

When Vince says to go live (in any wording: "go live", "launch the site", "flip the switch"), do all of this
straight away without asking again:

1. **Free the domain from the holding page.** In `dyadmarketects/holding-page` (attach it if needed),
   delete the `CNAME` file, commit ("Hand kylehenrydental.com to the live site") and push.
2. **Flip the switch here.** In this repo run `python3 tools/go-live.py --check`, then `python3 tools/go-live.py`.
   It takes the preview `noindex, nofollow` tag off every real page, points the 404 page at `/`,
   writes `CNAME` (kylehenrydental.com) and updates the README. Forwarding pages at the old flat
   addresses keep their `noindex,follow` tag on purpose. Commit ("Go live on kylehenrydental.com") and push.
3. **Check it.** Run `python3 tools/go-live.py --check` again: it must report 0 files to change.
   Confirm no page except the forwarding pages has a robots noindex tag.
4. **Hand Vince the last steps that need his accounts**, in one short list:
   - GitHub, preview-bold repo, Settings > Pages: custom domain shows kylehenrydental.com and
     "Enforce HTTPS" is ticked (the certificate can take up to an hour). Offer to do it in his Chrome.
   - Google Search Console: submit https://kylehenrydental.com/sitemap.xml and request indexing
     for the homepage and the main pages (his standing rule: new pages get submitted for indexing).
   - Remove the old preview link from anywhere it was shared.
   - Contact form: requests go to the practice's request service (a Google Apps Script web app owned by the
     DYAD Google account). It adds a row to the request sheet, emails the team and sends the visitor a
     confirmation. Who gets the emails is set in the script, not in this repo. Send one test request after any change.
5. **Analytics follow-ups** (Google Tag Manager GTM-NH4KD4RJ, GA4 G-VC9F3VYWBQ; Tag Manager loads only after
   a visitor taps Accept all on the cookie card). Offer to do these in his Chrome:
   - Check it works: open the live site, tap Accept all, and confirm the visit shows in GA4 Realtime.
     Google's "tag not detected" checker never taps Accept all, so its warning can be ignored.
   - GA4 data stream URL says https://www.kylehenrydental.com; the site lives at https://kylehenrydental.com.
     Update the stream URL to match.
   - After the first real request comes in (the test request counts), star `visit_request` as a key event
     in GA4 Admin > Events. It can't be starred before the event has arrived.
   - Keep GA4 Enhanced measurement > Form interactions off. Form sends are counted by `visit_request`, which carries no form details.
   - The practice's office manager is already an Administrator on the GA4 property (added Dec 30, 2026).
     At handoff, also add her to the Tag Manager account (it sits under the DYAD Marketects login for now).

Expect a few minutes where the domain shows a GitHub 404 while it moves between repos.

## Standing rules for this site
- This file is public (GitHub Pages serves it), so keep client-confidential details out of it.
- Pages are nested under their parent topic (e.g. /surgical-dentistry/tooth-extractions/). New pages
  follow the same pattern and get added to `sitemap.xml`.
- Bump the `?v=` cache strings on CSS/JS/images you change.
