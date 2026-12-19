import { type Db, sql } from '../client.ts';

export const up = async (db: Db): Promise<void> => {
  await sql`CREATE TYPE court_type AS ENUM ('futsal', 'society')`.execute(db);
  await sql`CREATE TYPE profile_status AS ENUM ('draft', 'published', 'hidden')`.execute(db);

  // `owner_user_id` and `payee_id` come with login and payments, when the tables they point to exist.
  await sql`
    CREATE TABLE courts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      city_id uuid NOT NULL REFERENCES cities ON DELETE RESTRICT,
      name text NOT NULL,
      court_type court_type NOT NULL,
      surface text NOT NULL,
      description text,
      address text NOT NULL,
      neighborhood text NOT NULL,
      location geography(Point, 4326) NOT NULL,
      hourly_price_cents bigint NOT NULL CHECK (hourly_price_cents > 0),
      opens_at time NOT NULL,
      closes_at time NOT NULL,
      amenities text[] NOT NULL DEFAULT '{}',
      whatsapp text,
      status profile_status NOT NULL DEFAULT 'draft',
      created_at timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT courts_opening_hours_check CHECK (closes_at > opens_at)
    )
  `.execute(db);

  await sql`CREATE INDEX courts_city_type_status_idx ON courts (city_id, court_type, status)`.execute(db);
  await sql`CREATE INDEX courts_location_idx ON courts USING gist (location)`.execute(db);
};
