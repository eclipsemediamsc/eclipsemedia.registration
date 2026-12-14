# Eclipse Media Artist Portal — GitHub Pages version

Static HTML/CSS/JavaScript site for GitHub Pages, with Supabase database and private admin login. No Vercel or build step required.

## A. Set up Supabase
1. Create a project at https://supabase.com.
2. In Authentication → Users, create your own admin user with email/password. Keep public sign-ups disabled.
3. Copy the admin user's UID.
4. Open `supabase/schema.sql` and replace BOTH `REPLACE_WITH_ADMIN_AUTH_UID` placeholders with the actual UID.
5. Paste the edited SQL into Supabase SQL Editor and run it.
6. In Project Settings → API Keys, copy the Project URL and publishable key (or legacy anon key). Never use the service_role/secret key in this website.

## B. Add Supabase keys to the site
1. Open `config.js`.
2. Replace `PASTE_SUPABASE_PROJECT_URL_HERE` with your Project URL.
3. Replace `PASTE_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE` with the publishable/anon key.
4. Save the file.

These browser keys are designed to be public. Database Row Level Security policies protect artist records. Do not put secret keys in this repository.

## C. Upload to GitHub from your phone
1. Create a GitHub account at https://github.com if needed.
2. Create a new repository named `eclipse-media` (public is required for free GitHub Pages on GitHub Free).
3. Extract this ZIP on your phone.
4. Upload the contents of this folder to the repository root. `index.html`, `admin.html`, `config.js`, `app.js`, and `styles.css` must be at the top level, not inside an extra folder.
5. Commit the files.

## D. Turn on GitHub Pages
1. In the repository, open Settings → Pages.
2. Under Build and deployment, choose **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`.
4. Save and wait for the Pages deployment to finish.
5. Your public form will be at `https://YOUR-USERNAME.github.io/eclipse-media/`.
6. Your admin login will be at `https://YOUR-USERNAME.github.io/eclipse-media/admin.html`.

## E. Test
1. Open the public form on your phone and submit a test entry.
2. Open `/admin.html`, sign in using the admin user created in Supabase, and confirm the test entry appears.
3. Delete the test entry when finished.

## Important
- GitHub Pages repositories on GitHub Free must be public. The site source, including `config.js`, is therefore visible. This is expected for a Supabase publishable/anon key; never put a service_role/secret key or private credentials in it.
- Public visitors can insert registrations only. RLS blocks public reads. Only the exact admin UID configured in the SQL policies can read/delete records.
- GitHub Pages is static hosting; it cannot keep source files private on the free plan. If private source code is required, use a paid GitHub plan or another host.
- This site uses the Supabase JavaScript client from esm.sh, so visitors need an internet connection and access to that CDN.
