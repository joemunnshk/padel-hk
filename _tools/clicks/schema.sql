CREATE TABLE IF NOT EXISTS clicks (
  day TEXT, destination TEXT, item TEXT, total INTEGER NOT NULL,
  PRIMARY KEY (day, destination, item)
) WITHOUT ROWID;
