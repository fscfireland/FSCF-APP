# Changing the app's web address (e.g. to app.fscfireland.ie)

Current official address (16 Dec 2026): https://fscf-ireland.f-s-c-f-ireland.workers.dev/ (Cloudflare Workers).
Supabase Site URL + Redirect URL set to it by the owner on 16 Dec 2026.

Plan (owner): buy his own domain (e.g. fscfireland.ie, in FSCF Ireland Ltd's name once the company starts, Jan 2027) and
serve the app at app.fscfireland.ie, still hosted on Cloudflare.

## Steps, in this order
1. Owner buys the domain (weare.ie lists .ie registrars; Cloudflare sells .com).
2. Cloudflare: Workers & Pages › the fscf-ireland app › Settings › Domains & Routes › Add › Custom domain ›
   app.fscfireland.ie (the domain's DNS must be on Cloudflare, or add the CNAME record Cloudflare shows at the registrar).
3. Code: change `WEB_ADDRESS` in src/main.js to the new address, bump the version, build, screen check, publish, push.
   (QR door labels, NFC tags, portal invites and Copy link all read it from there.)
4. Supabase › Authentication › URL Configuration: Site URL = new address; add it to Redirect URLs (keep the old one too
   until everyone has moved).
5. Google sign-in (if set up by then): add the new address to the OAuth client's authorised JavaScript origins /
   redirect URIs in Google Cloud Console.
6. Keep the OLD address working as a FORWARD to the new one (printed labels and customers' bookmarks keep working):
   Cloudflare › Rules › Redirect Rules (or a tiny Worker on the old workers.dev name that answers 301 to the new address,
   keeping the path and the #door=… part, which the browser carries over by itself).
7. Every device: Settings › Online sync › Sync now on the OLD address first, then open the new address, sign in, sync.
   (Each address keeps its own copy on the device; the online database brings the data across.) Re-add the home-screen icon.
8. Tell customers the new link (Business › Customer portal › Email invite).
