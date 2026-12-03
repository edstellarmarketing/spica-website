// Move day: copies the stored files (recordings, photos, question audio) from
// the Supabase bucket to the S3 bucket and checks nothing is missing.
// Run from backend/ with the settings in copyFilesToS3's comment:
//   npx tsx scripts/copyFilesToS3.ts
import { copySupabaseToS3 } from "../src/storage/mirror.js";

const r = await copySupabaseToS3();
console.log(`${r.total} files in Supabase; ${r.copied} copied now; ${r.missingAfter.length} missing in S3 after the copy`);
if (r.missingAfter.length) {
  console.log(r.missingAfter.slice(0, 20).join("\n"));
  process.exit(1);
}
