// Turns the web build (dist/index.html) into the page packed inside the Android app (mobile/www).
// The account library is packed in too, so the app opens without a connection. It must match the same fingerprint the web build checks.
// The offline helper (sw.js) is left out: the app's files are already on the phone.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const here = __dirname, www = path.join(here, 'www');
let page = fs.readFileSync(path.join(here, '../dist/index.html'), 'utf8');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www);
const tag = /src="https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@[^"]+" integrity="(sha384-[^"]+)"/;
const found = page.match(tag);
if (found) {
  const lib = fs.readFileSync(path.join(here, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js'));
  const print = 'sha384-' + crypto.createHash('sha384').update(lib).digest('base64');
  if (print !== found[1]) throw new Error('The account library does not match the fingerprint in tools/standalone.sh');
  fs.writeFileSync(path.join(www, 'supabase-js.js'), lib);
  page = page.replace(tag, 'src="supabase-js.js" integrity="' + found[1] + '"');
} else if (page.includes('window.UNBROKEN_CONFIG={')) {
  throw new Error('Accounts are set up but the account library tag was not found in dist/index.html');
}
fs.writeFileSync(path.join(www, 'index.html'), page);
console.log('Wrote mobile/www' + (found ? ' (with accounts)' : ' (saves on this phone only)'));
