// Seeds the Supabase database with subjects/courses/documents.
//
// Usage:
//   1. Copy .env.example to .env.local and fill in your Supabase keys.
//   2. Run the SQL in supabase/migrations/0001_init.sql (Dashboard > SQL Editor).
//   3. Seed metadata only:            pnpm seed
//      Import legacy Drive links too: pnpm seed -- --import-legacy
//      Upload a folder of files:      pnpm seed -- --upload ./path-to-files
//
// Bulk-upload filename convention: "<MODULE CODE> - <Title>.pdf"
// e.g. "ALSS 101 - 2019 Exam.pdf" -> module "ALSS 101", year 2019, category "exam".
// Category keywords detected from the title: exam, test, quiz, supplementary,
// special, notes, assignment (defaults to "notes").

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const importLegacy = args.includes('--import-legacy');
const uploadIdx = args.indexOf('--upload');
const uploadDir = uploadIdx !== -1 ? args[uploadIdx + 1] : null;
const dryRun = args.includes('--dry-run');

if (dryRun) {
  console.log('🔍 Running in DRY RUN mode - no changes will be made\n');
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Prefer the service role key; fall back to anon key (requires permissive RLS).
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(
    '❌ Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and ' +
      '(preferably) SUPABASE_SERVICE_ROLE_KEY in .env.local.',
  );
  console.error('\nPlease check your .env.local file and ensure it contains:');
  console.error('  - NEXT_PUBLIC_SUPABASE_URL');
  console.error('  - SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)');
  process.exit(1);
}

console.log('✅ Supabase credentials found');

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const BUCKET = 'course-content';

const SUBJECTS = [
  { id: 'computer-science', name: 'Computer Science', prefix: 'COMP', icon: 'Binary', description: 'Programming, algorithms, and computational thinking', color: 'bg-blue-50 text-blue-700 border-blue-200', sort_order: 1 },
  { id: 'physics', name: 'Physics', prefix: 'PHYS', icon: 'Atom', description: 'Physics theory and practical applications', color: 'bg-purple-50 text-purple-700 border-purple-200', sort_order: 2 },
  { id: 'chemistry', name: 'Chemistry', prefix: 'CHEM', icon: 'FlaskConical', description: 'Chemical sciences and laboratory work', color: 'bg-green-50 text-green-700 border-green-200', sort_order: 3 },
  { id: 'biology', name: 'Biology', prefix: 'BIO', icon: 'Folder', description: 'Life sciences and biological systems', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', sort_order: 4 },
  { id: 'mathematics', name: 'Mathematics', prefix: 'MATH', icon: 'Calculator', description: 'Mathematical analysis and computation', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', sort_order: 5 },
  { id: 'statistics', name: 'Statistics', prefix: 'STAT', icon: 'TrendingUp', description: 'Statistical analysis and data science', color: 'bg-orange-50 text-orange-700 border-orange-200', sort_order: 6 },
  { id: 'electrical-engineering', name: 'Electrical Engineering', prefix: 'EEEN', icon: 'Zap', description: 'Electrical systems and engineering', color: 'bg-yellow-50 text-yellow-700 border-yellow-200', sort_order: 7 },
  { id: 'information-systems', name: 'Information Systems', prefix: 'INFS', icon: 'Cpu', description: 'Information systems and data management', color: 'bg-cyan-50 text-cyan-700 border-cyan-200', sort_order: 8 },
  { id: 'geology', name: 'Geology', prefix: 'GEOL', icon: 'Earth', description: 'Earth sciences and geological studies', color: 'bg-amber-50 text-amber-700 border-amber-200', sort_order: 9 },
  { id: 'academic-literacy', name: 'Academic Literacy', prefix: 'ALSS', icon: 'BookOpen', description: 'Academic language and study skills', color: 'bg-rose-50 text-rose-700 border-rose-200', sort_order: 10 },
];

const stats = {
  subjectsCreated: 0,
  coursesCreated: 0,
  documentsCreated: 0,
  documentsSkipped: 0,
  errors: 0,
};

function detectCategory(title) {
  const t = title.toLowerCase();
  if (t.includes('supplementary')) return 'supplementary';
  if (t.includes('special')) return 'special';
  if (t.includes('quiz')) return 'quiz';
  if (t.includes('test') || t.includes('question')) return 'test';
  if (t.includes('assignment')) return 'assignment';
  if (t.includes('note') || t.includes('lecture') || t.includes('tutorial')) return 'notes';
  if (t.includes('exam')) return 'exam';
  return 'notes';
}

async function upsertCourse(prefix, moduleCode, college = '') {
  try {
    const { data: subject, error: subjectError } = await supabase
      .from('subjects')
      .select('id')
      .eq('prefix', prefix)
      .maybeSingle();

    if (subjectError) {
      console.warn(`  ⚠️  Database error looking up prefix "${prefix}": ${subjectError.message}`);
      stats.errors++;
      return null;
    }

    if (!subject) {
      console.warn(`  ⚠️  No subject found for prefix "${prefix}", skipping ${moduleCode}`);
      return null;
    }

    const { data: existing, error: existingError } = await supabase
      .from('courses')
      .select('id')
      .eq('code', moduleCode)
      .maybeSingle();

    if (existingError) {
      console.warn(`  ⚠️  Error checking existing course ${moduleCode}: ${existingError.message}`);
      stats.errors++;
      return null;
    }

    if (existing) return existing.id;

    if (dryRun) {
      console.log(`  [DRY RUN] Would create course: ${moduleCode}`);
      return -1; // fake ID for dry run
    }

    const { data: created, error } = await supabase
      .from('courses')
      .insert({
        subject_id: subject.id,
        code: moduleCode,
        title: `${moduleCode} Resources`,
        college,
      })
      .select('id')
      .single();

    if (error) {
      console.warn(`  ⚠️  Could not create course ${moduleCode}: ${error.message}`);
      stats.errors++;
      return null;
    }

    stats.coursesCreated++;
    return created.id;
  } catch (err) {
    console.error(`  ❌ Unexpected error in upsertCourse: ${err.message}`);
    stats.errors++;
    return null;
  }
}

async function insertDocument(courseId, { title, category, year, filePath, fileType }) {
  try {
    const { data: existing, error: existingError } = await supabase
      .from('documents')
      .select('id')
      .eq('course_id', courseId)
      .eq('title', title)
      .maybeSingle();

    if (existingError) {
      console.warn(`  ⚠️  Error checking existing document: ${existingError.message}`);
      stats.errors++;
      return null;
    }

    if (existing) {
      console.log(`  ⏭️  Already exists: "${title}"`);
      stats.documentsSkipped++;
      return null;
    }

    if (dryRun) {
      console.log(`  [DRY RUN] Would insert: "${title}" (${category}${year ? `, ${year}` : ''})`);
      return -1;
    }

    const { data, error } = await supabase
      .from('documents')
      .insert({
        course_id: courseId,
        title,
        category,
        year,
        file_path: filePath,
        file_type: fileType ?? null,
      })
      .select('id')
      .single();

    if (error) {
      console.warn(`  ⚠️  Failed to insert "${title}": ${error.message}`);
      stats.errors++;
      return null;
    }

    console.log(`  ✅ Inserted "${title}" (${category}${year ? `, ${year}` : ''})`);
    stats.documentsCreated++;
    return data.id;
  } catch (err) {
    console.error(`  ❌ Unexpected error in insertDocument: ${err.message}`);
    stats.errors++;
    return null;
  }
}

async function seedSubjects() {
  console.log('\n📚 Seeding subjects...');
  
  if (dryRun) {
    console.log(`  [DRY RUN] Would upsert ${SUBJECTS.length} subjects`);
    return;
  }

  try {
    const { error } = await supabase.from('subjects').upsert(SUBJECTS, { onConflict: 'id' });
    if (error) throw new Error(`Subject seed failed: ${error.message}`);
    console.log(`  ✅ ${SUBJECTS.length} subjects ready.`);
    stats.subjectsCreated = SUBJECTS.length;
  } catch (err) {
    console.error(`  ❌ Failed to seed subjects: ${err.message}`);
    stats.errors++;
    throw err;
  }
}

async function importLegacyDocuments() {
  const legacyPath = path.join(process.cwd(), 'public', 'data', 'alss.json');
  if (!fs.existsSync(legacyPath)) {
    console.log('\n⏭️  --import-legacy: public/data/alss.json not found, skipping.');
    return;
  }

  console.log('\n📄 Importing legacy documents (Drive links kept as external URLs)...');
  
  try {
    const raw = JSON.parse(fs.readFileSync(legacyPath, 'utf-8'));
    const documents = raw.documents ?? [];
    console.log(`  Found ${documents.length} legacy documents`);

    let processed = 0;
    for (const doc of documents) {
      const codeMatch = String(doc.module).toUpperCase().match(/^([A-Z]{2,5})\s*(\d{1,4}[A-Z]?)$/);
      if (!codeMatch) {
        console.warn(`  ⚠️  Invalid module code: ${doc.module}`);
        continue;
      }

      const [, prefix, number] = codeMatch;
      const moduleCode = `${prefix} ${number}`;
      const courseId = await upsertCourse(prefix, moduleCode);
      if (!courseId) continue;

      await insertDocument(courseId, {
        title: doc.title,
        category: detectCategory(`${doc.category} ${doc.title}`),
        year: doc.year ?? null,
        filePath: doc.link,
        fileType: doc.link.includes('/presentation/') ? 'pptx' : 'pdf',
      });

      processed++;
      if (processed % 10 === 0) {
        console.log(`  Progress: ${processed}/${documents.length}`);
      }
    }

    console.log(`  ✅ Processed ${processed} legacy documents`);
  } catch (err) {
    console.error(`  ❌ Error importing legacy documents: ${err.message}`);
    stats.errors++;
  }
}

async function uploadFolder(dir) {
  const resolved = path.resolve(process.cwd(), dir);
  if (!fs.existsSync(resolved)) {
    console.error(`❌ Upload folder not found: ${resolved}`);
    process.exit(1);
  }

  if (!fs.statSync(resolved).isDirectory()) {
    console.error(`❌ Path is not a directory: ${resolved}`);
    process.exit(1);
  }

  console.log(`\n📤 Uploading files from ${resolved}...`);
  const files = fs.readdirSync(resolved).filter((f) => {
    const fullPath = path.join(resolved, f);
    return fs.statSync(fullPath).isFile();
  });

  console.log(`  Found ${files.length} files`);

  let processed = 0;
  let skipped = 0;

  for (const fileName of files) {
    // Convention: "<MODULE CODE> - <Title>.<ext>"
    const match = fileName.match(/^([A-Za-z]{2,5}\s*\d{1,4}[A-Z]?)\s*-\s*(.+)\.([A-Za-z0-9]+)$/);
    if (!match) {
      console.warn(`  ⚠️  Skipping "${fileName}" - expected "<MODULE CODE> - <Title>.<ext>"`);
      skipped++;
      continue;
    }

    const [, rawModule, rawTitle, ext] = match;
    const moduleCode = rawModule.toUpperCase().replace(/^([A-Z]+)\s*(\d)/, '$1 $2');
    const [, prefix] = moduleCode.match(/^([A-Z]+)/);
    const yearMatch = rawTitle.match(/\b((?:19|20)\d{2})(?:[/\-](?:19|20)?\d{2})?\b/);
    const year = yearMatch ? yearMatch[1] : null;
    const cleanTitle = rawTitle.replace(/[_-]+/g, ' ').trim();

    const courseId = await upsertCourse(prefix, moduleCode);
    if (!courseId) continue;

    const storagePath = `${moduleCode}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._ -]/g, '')}`;

    if (!dryRun) {
      try {
        const body = fs.readFileSync(path.join(resolved, fileName));
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(storagePath, body, {
          contentType: `application/${ext.toLowerCase() === 'pdf' ? 'pdf' : 'octet-stream'}`,
          upsert: false,
        });
        
        if (uploadError) {
          console.warn(`  ⚠️  Storage upload failed for "${fileName}": ${uploadError.message}`);
          stats.errors++;
          continue;
        }
      } catch (err) {
        console.error(`  ❌ Error reading/uploading file "${fileName}": ${err.message}`);
        stats.errors++;
        continue;
      }
    } else {
      console.log(`  [DRY RUN] Would upload: ${fileName} -> ${storagePath}`);
    }

    await insertDocument(courseId, {
      title: cleanTitle,
      category: detectCategory(rawTitle),
      year,
      filePath: storagePath,
      fileType: ext.toLowerCase(),
    });

    processed++;
    if (processed % 5 === 0) {
      console.log(`  Progress: ${processed}/${files.length - skipped} (${skipped} skipped)`);
    }
  }

  console.log(`  ✅ Processed ${processed} files, skipped ${skipped}`);
}

function printStats() {
  console.log('\n' + '='.repeat(50));
  console.log('📊 SEEDING SUMMARY');
  console.log('='.repeat(50));
  console.log(`Subjects created:  ${stats.subjectsCreated}`);
  console.log(`Courses created:   ${stats.coursesCreated}`);
  console.log(`Documents created: ${stats.documentsCreated}`);
  console.log(`Documents skipped: ${stats.documentsSkipped}`);
  console.log(`Errors:            ${stats.errors}`);
  console.log('='.repeat(50));
}

async function verifyConnection() {
  console.log('\n🔌 Verifying database connection...');
  try {
    const { data, error } = await supabase.from('subjects').select('count', { count: 'exact', head: true });
    if (error) throw error;
    console.log('✅ Database connection successful');
    return true;
  } catch (err) {
    console.error(`❌ Database connection failed: ${err.message}`);
    console.error('\nPlease ensure:');
    console.error('  1. Your Supabase credentials in .env.local are correct');
    console.error('  2. You have run the migration script (supabase/migrations/0001_init.sql)');
    console.error('  3. Your network connection is stable');
    return false;
  }
}

async function main() {
  try {
    console.log('🚀 BIUST Insight Database Seeding Tool');
    console.log('='.repeat(50));

    // Verify connection first
    const connected = await verifyConnection();
    if (!connected) {
      process.exit(1);
    }

    await seedSubjects();

    if (importLegacy) await importLegacyDocuments();

    if (uploadDir) await uploadFolder(uploadDir);

    if (!importLegacy && !uploadDir) {
      console.log('\n✅ Metadata seeded successfully!');
      console.log('\nNext steps:');
      console.log('  • Import old Drive links:        pnpm seed -- --import-legacy');
      console.log('  • Upload fresh files from disk:  pnpm seed -- --upload ./my-pdfs');
      console.log('  • Test changes first:            pnpm seed -- --dry-run --upload ./my-pdfs');
    }

    printStats();
    
    if (stats.errors > 0) {
      console.log('\n⚠️  Seeding completed with errors. Please review the messages above.');
      process.exit(1);
    }

    console.log('\n✅ Seeding completed successfully!');
  } catch (err) {
    console.error('\n❌ Fatal error:', err.message);
    console.error(err.stack);
    printStats();
    process.exit(1);
  }
}

main();
