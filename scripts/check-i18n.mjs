#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const LOCALES = ['en', 'ru', 'tg'];
const MESSAGES_DIR = path.resolve(process.cwd(), 'messages');

function flattenObject(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, fullKey));
    } else {
      result[fullKey] = value;
    }
  }
  return result;
}

function extractPlaceholders(value) {
  return [...new Set(String(value ?? '').match(/\{[^}]+\}/g) ?? [])].sort();
}

const bundles = {};
for (const locale of LOCALES) {
  const filePath = path.join(MESSAGES_DIR, `${locale}.json`);
  if (!fs.existsSync(filePath)) {
    console.error(
      `[i18n-parity] ERROR: Missing locale file "messages/${locale}.json". Create this file to match the other locales.`
    );
    process.exit(1);
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    bundles[locale] = flattenObject(parsed);
  } catch (error) {
    console.error(
      `[i18n-parity] ERROR: Invalid JSON in "messages/${locale}.json": ${error.message}`
    );
    process.exit(1);
  }
}

const allKeys = [
  ...new Set(LOCALES.flatMap((locale) => Object.keys(bundles[locale]))),
].sort();

const issues = [];

for (const key of allKeys) {
  const presentLocales = LOCALES.filter((l) => key in bundles[l]);
  const referenceLocale = presentLocales[0];
  const referenceValue = bundles[referenceLocale][key];

  for (const locale of LOCALES) {
    if (!(key in bundles[locale])) {
      issues.push(
        `Missing key "${key}" in messages/${locale}.json (present in messages/${referenceLocale}.json as ${JSON.stringify(referenceValue)}). Action: Add "${key}" to messages/${locale}.json.`
      );
      continue;
    }
    if (String(bundles[locale][key]).trim() === '') {
      issues.push(
        `Empty translation value for key "${key}" in messages/${locale}.json. Action: Provide a non-empty translation for "${key}" in messages/${locale}.json.`
      );
    }
  }

  if (presentLocales.length === LOCALES.length) {
    const placeholderMap = Object.fromEntries(
      LOCALES.map((l) => [l, extractPlaceholders(bundles[l][key]).join(', ')])
    );
    const uniqueSignatures = new Set(Object.values(placeholderMap));
    if (uniqueSignatures.size > 1) {
      const details = LOCALES.map(
        (l) => `messages/${l}.json=[${placeholderMap[l]}]`
      ).join(', ');
      issues.push(
        `Placeholder mismatch on key "${key}": ${details}. Action: Ensure every locale uses identical {placeholder} tokens for "${key}".`
      );
    }
  }
}

if (issues.length > 0) {
  console.error(
    `\n[i18n-parity] FAILED with ${issues.length} issue(s) across messages/{en,ru,tg}.json:\n`
  );
  issues.forEach((issue, idx) => {
    console.error(`  ${idx + 1}. ${issue}`);
  });
  console.error('');
  process.exit(1);
}

console.log(
  `[i18n-parity] OK: ${allKeys.length} keys & placeholders verified across ${LOCALES.map((l) => `messages/${l}.json`).join(', ')}.`
);
