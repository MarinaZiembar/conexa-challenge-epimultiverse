import en from '../../messages/en.json';
import es from '../../messages/es.json';

type Messages = { [key: string]: string | Messages };

function flatten(messages: Messages, prefix = ''): Record<string, string> {
  return Object.entries(messages).reduce<Record<string, string>>((all, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'string'
      ? { ...all, [path]: value }
      : { ...all, ...flatten(value, path) };
  }, {});
}

const placeholders = (message: string) =>
  [...message.matchAll(/\{(\w+)/g)].map((match) => match[1]).sort();

const spanish = flatten(es);
const english = flatten(en);

describe('messages', () => {
  it('have the same keys in Spanish and English', () => {
    expect(Object.keys(english).sort()).toEqual(Object.keys(spanish).sort());
  });

  it('have no empty messages', () => {
    const empty = Object.entries({ ...spanish, ...english }).filter(([, value]) => !value.trim());
    expect(empty).toEqual([]);
  });

  it.each(Object.keys(spanish))('%s uses the same variables in both languages', (key) => {
    expect(placeholders(english[key] ?? '')).toEqual(placeholders(spanish[key] ?? ''));
  });
});
