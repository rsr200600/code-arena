import { moreCases } from '../database/cases.mjs';
import { lessons } from '../database/lessons.mjs';
import { openDatabase } from './db.mjs';
import { languages, questions } from '../database/seed-data.mjs';
import { pathToFileURL } from 'node:url';
export async function seed(db) {
  for (const l of languages)
    await db.run('INSERT INTO languages(slug,label) VALUES(?,?) ON CONFLICT(slug) DO NOTHING', [
      l.slug,
      l.label,
    ]);
  await db.run(
    "INSERT INTO users(id,name,handle,email,password_hash,created_at) VALUES('arena-bot','Circuit','circuit_bot','circuit@bot.invalid','disabled',0) ON CONFLICT DO NOTHING",
  );
  await db.run("INSERT INTO player_style(user_id,fighter) VALUES('arena-bot','echo') ON CONFLICT DO NOTHING");
  const demos = ['ByteFox', 'LoopCat', 'BitKnight', 'NovaRay', 'CodeKite', 'IcyStack', 'LeafCPU', 'SunnyBit'];
  for (const [i, name] of demos.entries())
    await db.run(
      'INSERT INTO demo_scores(handle,fighter,solved,wins,points) VALUES(?,?,?,?,?) ON CONFLICT DO NOTHING',
      [
        name,
        ['frost', 'rush', 'ronin', 'ember', 'volt', 'echo', 'tide', 'blaze'][i],
        23 - i * 3,
        10 - i,
        315 - i * 45,
      ],
    );
  for (const q of questions) {
    await db.run(
      'INSERT INTO questions(id,language,title,difficulty,topic,description,input_format,output_format,starter,hint,quiz_question,quiz_options,quiz_answer,xp,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING',
      [
        q.id,
        q.language,
        q.title,
        q.difficulty,
        q.topic,
        q.description,
        q.input_format,
        q.output_format,
        q.starter,
        q.hint,
        q.quiz_question,
        JSON.stringify(q.options),
        q.answer,
        q.xp,
        Date.now(),
      ],
    );
    const guide = lessons[q.id];
    if (guide)
      await db.run(
        'INSERT INTO test_cases(id,question_id,input,expected,hidden) VALUES(?,?,?,?,0) ON CONFLICT(id) DO NOTHING',
        [q.id + '-example', q.id, guide[6] + '\n', guide[7]],
      );
    const tests = [...q.tests, ...(q.tests.length < 11 ? moreCases(q.id) : [])];
    for (let i = 0; i < tests.length; i++)
      await db.run(
        'INSERT INTO test_cases(id,question_id,input,expected,hidden) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING',
        [q.id + '-' + i, q.id, tests[i][0], tests[i][1], i ? 1 : 0],
      );
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const db = await openDatabase();
  try {
    await seed(db);
    console.log('Seed complete (' + db.kind + ')');
  } finally {
    await db.close();
  }
}
