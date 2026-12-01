# Montclair Therapy Collective site source

Build: `python3 -I build.py` (add `--luma` to refresh the Luma snapshot). Output goes to the preview folder set in `OUT`.

- `pages.py` page content. `build.py` shared header, footer, forms, journal. `base.css` + `extra.css` styles. `site.js` behavior.
- `posts/*.txt` journal posts. Add a file (title, date, `---`, then text; `##` for headings) and rebuild.
- `events.json` Luma snapshot used on the preview only.

## At launch (own repo + Cloudflare Pages under the MTC account)
1. Set `PREVIEW = False` and `OUT` to the new repo; fix `OG`; add canonical tags, sitemap.xml, robots.txt, llms.txt, schema (Organization, Event).
2. Copy `launch/functions/` into the repo. `events.js` is ready. `contact.js` is William's handler as a starting point: rebrand it for MTC and handle the three form kinds (`contact`, `get-listed`, `present`) from the `form` field. Set TO_EMAIL, FROM_EMAIL, HEALTH_TO, RESEND_API_KEY, HEALTH_TOKEN. Add MTC to the daily health check.
3. Kit: create the form and tags, then set KIT_FORM_ID and KIT_TAGS in `site.js`.
4. Confirm the Instagram and Facebook links and replace the two `data-toast` placeholders in the footer.
5. 404.html uses relative asset paths; switch to root-relative once on the real domain.
