import { checkBotId } from 'botid/server';

// Vercel BotID: the page proves it runs in a real browser (src/main.jsx), without
// a puzzle. "basic" is the free level, and must be the same on both sides.
// When the check itself is down, let people write: a lost order costs more than a spam.
// ponytail: stops programs, not people paid to type. Filter on the text if those show up.
export const isBot = () => checkBotId({ advancedOptions: { checkLevel: 'basic' } })
  .then((result) => result.isBot)
  .catch((cause) => {
    console.error('Bot check:', cause);
    return false;
  });
