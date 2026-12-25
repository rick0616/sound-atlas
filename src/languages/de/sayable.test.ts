import { expect, it } from 'vitest';
import { sayable } from './sayable';

it.each([
  // Days and other ordinals, with the ending the word before asks for.
  ['Am 24. Dezember 2026 beginnt es.', 'Am vierundzwanzigsten Dezember zweitausend sechsundzwanzig beginnt es.'],
  ['Der 3. Oktober ist ein Feiertag.', 'Der dritte Oktober ist ein Feiertag.'],
  ['Berlin, 1. Mai.', 'Berlin, erster Mai.'],
  ['Seit dem 7.10.2023 ist es so.', 'Seit dem siebten Oktober zweitausend dreiundzwanzig ist es so.'],
  ['im 19. Jahrhundert, die 2. Liga, zum 80. Geburtstag', 'im neunzehnten Jahrhundert, die zweite Liga, zum achtzigsten Geburtstag'],
  // The end of a sentence stays one.
  ['Er wurde nur 24. Danach kam nichts.', 'Er wurde nur vierundzwanzig. Danach kam nichts.'],
  ['Es waren 2,4 Prozent.', 'Es waren zwei Komma vier Prozent.'],
  // Years
  ['1989 und 1900, die 1990er Jahre', 'neunzehnhundert neunundachtzig und neunzehnhundert, die neunzehnhundert neunziger Jahre'],
  // Numbers
  ['1.989 Euro und 11500 Menschen', 'eintausend neunhundert neunundachtzig Euro und elftausend fünfhundert Menschen'],
  ['1.200.000 Euro, 21.001 Euro', 'eine Million zweihunderttausend Euro, einundzwanzigtausend ein Euro'],
  ['Der Anteil sank von 63,8 auf 21,05 %.', 'Der Anteil sank von dreiundsechzig Komma acht auf einundzwanzig Komma null fünf Prozent.'],
  ['Es kostet 1,20 Euro oder 12.450,98 €.', 'Es kostet ein Euro zwanzig oder zwölftausend vierhundert fünfzig Euro achtundneunzig.'],
  ['1 Stunde, 1 Tag, Platz 1', 'eine Stunde, ein Tag, Platz eins'],
  ['die 80er Jahre, eine 20-jährige Frau, -5 Grad, ein 2:1', 'die achtziger Jahre, eine zwanzigjährige Frau, minus fünf Grad, ein zwei zu eins'],
  ['G7, A8, CO2, 030', 'G7, A8, CO2, 030'],
  // Short forms
  ['Dr. Müller, z. B. im Fernsehen', 'Doktor Müller, zum Beispiel im Fernsehen'],
  ['Äpfel, Birnen usw. Dann ging er.', 'Äpfel, Birnen und so weiter. Dann ging er.'],
  ['Äpfel, Birnen usw. sind teuer.', 'Äpfel, Birnen und so weiter sind teuer.'],
  ['1 Mio. Euro oder 3,5 Mrd. Euro', 'eine Million Euro oder drei Komma fünf Milliarden Euro'],
  ['ca. 20 € bzw. $5', 'circa zwanzig Euro beziehungsweise fünf Dollar'],
  ['Die AfD, die EU-Kommission und KI', 'Die A-F-D, die E-U-Kommission und K-I'],
  // Times and spans
  ['um 8:30 Uhr und 9.00 Uhr', 'um acht Uhr dreißig und neun Uhr'],
  ['20–30 Leute', 'zwanzig bis dreißig Leute'],
  ['Das Haus ist alt.', 'Das Haus ist alt.'],
])('%s', (text, said) => { expect(sayable(text)).toBe(said); });
