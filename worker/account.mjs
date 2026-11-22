function accountHandler(universities, lessonPaths, maxScore) {
  return async function account(request, env, url) {
    const userId = request.headers.get('oai-authenticated-user-id')
    if (!userId) return json({ error: 'Sign in to open your student account.' }, 401)
    const db = env.STUDENT_DB
    if (!db) return json({ error: 'Student accounts are temporarily unavailable.' }, 503)
    const statement = (sql, ...parameters) => db.prepare(sql).bind(...parameters)
    const profileQuery = statement('SELECT name, university, level FROM student_profiles WHERE user_id = ?', userId)
    const lessonQuery = statement('SELECT lesson_path FROM lesson_completions WHERE user_id = ?', userId)
    const quizQuery = statement('SELECT latest_score FROM quiz_results WHERE user_id = ?', userId)

    if (request.method === 'PUT') {
      if (request.headers.get('Origin') !== url.origin) return json({ error: 'Open EconHub to make changes.' }, 403)
      const body = await readSmallJson(request)
      const profile = body?.student
      const validProfile = profile && typeof profile.name === 'string' && profile.name.trim().length <= 40 &&
        universities.some(item => item.id === profile.university) && [100, 200, 300, 400].includes(profile.level)
      const validScore = score => Number.isInteger(score) && score >= 0 && score <= maxScore
      const complete = path => statement('INSERT OR IGNORE INTO lesson_completions (user_id, lesson_path) VALUES (?, ?)', userId, path)
      const saveProfile = clause => statement(
        'INSERT INTO student_profiles (user_id, name, university, level) VALUES (?, ?, ?, ?) ' + clause,
        userId, profile.name.trim(), profile.university, profile.level)
      const saveQuiz = (score, clause) => statement(
        'INSERT INTO quiz_results (user_id, latest_score) VALUES (?, ?) ' + clause, userId, score)
      switch (body?.action) {
        case 'profile':
          if (!validProfile) return json({ error: 'Check your name, university, and academic level.' }, 400)
          await saveProfile('ON CONFLICT(user_id) DO UPDATE SET name = excluded.name, university = excluded.university, level = excluded.level').run()
          break
        case 'lesson':
          if (!lessonPaths.includes(body.path)) return json({ error: 'Unknown lesson.' }, 400)
          await complete(body.path).run()
          break
        case 'quiz':
          if (!validScore(body.score)) return json({ error: 'Invalid quiz score.' }, 400)
          await saveQuiz(body.score, 'ON CONFLICT(user_id) DO UPDATE SET latest_score = excluded.latest_score').run()
          break
        case 'import': {
          const progress = body.progress
          if (!validProfile || !Array.isArray(progress?.completed) ||
            progress.completed.length > lessonPaths.length || !progress.completed.every(path => lessonPaths.includes(path)) ||
            (progress.latestQuiz !== null && !validScore(progress.latestQuiz))) {
            return json({ error: 'The browser data could not be imported.' }, 400)
          }
          const updates = [saveProfile('ON CONFLICT(user_id) DO NOTHING'), ...progress.completed.map(complete)]
          if (progress.latestQuiz !== null) updates.push(saveQuiz(progress.latestQuiz, 'ON CONFLICT(user_id) DO NOTHING'))
          await db.batch(updates)
          break
        }
        default:
          return json({ error: 'Invalid account update.' }, 400)
      }
    } else if (request.method !== 'GET') {
      return json({ error: 'Method unavailable.' }, 405)
    }

    const [profiles, lessons, quizzes] = await db.batch([profileQuery, lessonQuery, quizQuery])
    return json({
      student: profiles.results[0] ?? { name: '', university: universities[0].id, level: 100 },
      progress: {
        completed: lessonPaths.filter(path => lessons.results.some(row => row.lesson_path === path)),
        latestQuiz: quizzes.results[0]?.latest_score ?? null,
      },
    })
  }
}
