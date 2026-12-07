import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { courses, universities, curriculumByUniversity } from '../src/data/curriculum.ts'

import { lessonPaths, questions } from '../src/features/equilibrium.ts'

import { indicators } from '../src/data/indicators.ts'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
}

const assets = {}
for (const file of await readdir('dist', { recursive: true, withFileTypes: true })) {
  if (!file.isFile()) continue
  const path = file.parentPath + '/' + file.name
  const type = types[extname(path)]
  if (type) assets[path.slice('dist'.length).replace('/index.html', '/')] = {
    type, body: (await readFile(path)).toString('base64'),
  }
}

await mkdir('dist/server', { recursive: true })
const worker = await readFile('worker/library.mjs', 'utf8')
const account = await readFile('worker/account.mjs', 'utf8')
const pulse = await readFile('worker/pulse.mjs', 'utf8')
const args = [assets, courses, universities, curriculumByUniversity, lessonPaths, questions.length, indicators].map(value => JSON.stringify(value))
await writeFile('dist/server/index.js', worker + '\n' + account + '\n' + pulse + '\nexport default createWorker(' + args.join(',') + ')\n')
