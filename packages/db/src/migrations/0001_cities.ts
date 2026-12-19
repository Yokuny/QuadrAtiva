import { type Db, sql } from '../client.ts';

export const up = async (db: Db): Promise<void> => {
  await sql`CREATE EXTENSION IF NOT EXISTS postgis`.execute(db);

  await sql`
    CREATE TABLE cities (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      state char(2) NOT NULL,
      ibge_code integer NOT NULL UNIQUE,
      timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
      is_pilot boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (name, state)
    )
  `.execute(db);

  // Product data, not sample data. Codes from https://servicodados.ibge.gov.br/api/v1/localidades/estados/41/municipios
  await sql`
    INSERT INTO cities (ibge_code, name, state, is_pilot) VALUES
      (4125605, 'São Mateus do Sul', 'PR', true),
      (4101309, 'Antônio Olinto', 'PR', false),
      (4107736, 'Fernandes Pinheiro', 'PR', false),
      (4110706, 'Irati', 'PR', false),
      (4113908, 'Mallet', 'PR', false),
      (4118709, 'Paulo Frontin', 'PR', false),
      (4121505, 'Rebouças', 'PR', false),
      (4122008, 'Rio Azul', 'PR', false),
      (4125100, 'São João do Triunfo', 'PR', false),
      (4128203, 'União da Vitória', 'PR', false)
  `.execute(db);
};
