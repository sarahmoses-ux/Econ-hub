CREATE TABLE student_profiles (
  user_id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  university TEXT NOT NULL,
  level INTEGER NOT NULL CHECK (level IN (100, 200, 300, 400))
);
--> statement-breakpoint
CREATE TABLE lesson_completions (
  user_id TEXT NOT NULL,
  lesson_path TEXT NOT NULL,
  PRIMARY KEY (user_id, lesson_path)
);
--> statement-breakpoint
CREATE TABLE quiz_results (
  user_id TEXT PRIMARY KEY NOT NULL,
  latest_score INTEGER NOT NULL CHECK (latest_score >= 0)
);
