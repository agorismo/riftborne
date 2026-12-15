CREATE TABLE rb_accounts (uid TEXT PRIMARY KEY, nick TEXT COLLATE NOCASE UNIQUE NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE rb_sessions (hash TEXT PRIMARY KEY, uid TEXT NOT NULL, name TEXT NOT NULL, guest INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX rb_expiry ON rb_sessions(expires);
--> statement-breakpoint
CREATE TABLE rb_rooms (code TEXT PRIMARY KEY, phase TEXT NOT NULL, quick INTEGER NOT NULL, size INTEGER NOT NULL, members TEXT NOT NULL, stamp INTEGER NOT NULL, revision INTEGER NOT NULL, start INTEGER NOT NULL, state TEXT);
--> statement-breakpoint
CREATE INDEX rb_match ON rb_rooms(phase,quick,stamp);
--> statement-breakpoint
CREATE TABLE rb_inputs (code TEXT NOT NULL, uid TEXT NOT NULL, seq INTEGER NOT NULL, created INTEGER NOT NULL, commands TEXT NOT NULL, PRIMARY KEY(code,uid,seq), FOREIGN KEY(code) REFERENCES rb_rooms(code) ON DELETE CASCADE);
--> statement-breakpoint
CREATE TABLE rb_results (game TEXT NOT NULL, uid TEXT NOT NULL, won INTEGER NOT NULL, kills INTEGER NOT NULL, deaths INTEGER NOT NULL, assists INTEGER NOT NULL, hero INTEGER NOT NULL, duration INTEGER NOT NULL, played INTEGER NOT NULL, PRIMARY KEY(game,uid));
--> statement-breakpoint
CREATE INDEX rb_history ON rb_results(uid,played DESC);
--> statement-breakpoint
CREATE TABLE rb_throttle (bucket TEXT PRIMARY KEY, n INTEGER NOT NULL, expires INTEGER NOT NULL);
