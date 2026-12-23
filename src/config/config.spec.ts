import { describe, expect, it } from 'vitest';

import { parseAllowedCors } from './app.config.js';
import { DATABASE_SCHEMA } from './database-schema.js';

describe('config helpers', () => {
  it('normalizes trailing slashes and whitespace in ALLOWED_CORS', () => {
    expect(parseAllowedCors(' https://app.example.com/ , http://localhost:3000/// , ')).toEqual([
      'https://app.example.com',
      'http://localhost:3000',
    ]);
  });

  it('defines a valid PostgreSQL identifier for DATABASE_SCHEMA.app', () => {
    expect(DATABASE_SCHEMA.app).toMatch(/^[a-z_][a-z0-9_]*$/);
  });
});
