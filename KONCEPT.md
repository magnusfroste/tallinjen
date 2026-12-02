# Tallinjen – koncept och testplan

**Mål (en sak per app):** barnet ska förstå tallinjen som ordning – att varje steg åt höger är
ett mer, att addition och subtraktion är hopp längs linjen, och att tio små steg är ett
tiotalssteg.

**Målgrupp:** matematik åk 1–3 (6–9 år). Nivå 1 klarar en sexåring som kan räkna till tio;
nivå 3 kräver att barnet kan tiotalsstegen.

**Kärnmekanik (touch först):** Kotten står på linjen. Barnet trycker var som helst på linjen och
hon flyttar dit (snäpp till närmaste steg), eller flyttar henne ett steg i taget med − och +.
Sedan Kolla. Ingen dragning, inga kort att välja mellan – hela svaret är en position.

- Nivå 1: linjen 0–10, ett streck per tal. "Ställ Kotten på 7."
- Nivå 2: linjen 0–20. "Kotten står på 8. Hoppa 3 steg framåt." (och bakåt)
- Nivå 3: linjen 0–100 med siffror var tionde. "Kotten står på 30. Hoppa 4 tiotalssteg framåt."

**5-minuterssession:** 15 uppgifter i tre nivåer, 5 per nivå. Stjärna bara när första försöket
är rätt; fel kostar inget. Efter ett fel: ledtråd ("börja vid noll och räkna strecken"). Efter
två fel: rätt streck pulserar.

**Belöning barnet kan berätta om:** "Jag hoppade fyra tiotalssteg och landade på sjuttio."
Stjärnorna per nivå och slutrutan "Alla nivåer är klara! Du kan tallinjen!"

**Vad barnet lär:** tals ordning och grannskap, addition/subtraktion som rörelse på linjen,
tiotalssteg och att 100 är tio tiotalssteg.

**Lgr22:** MA.1-3.1.1 "Naturliga tal och deras egenskaper samt hur talen delas upp och används
för att ange antal och ordning." (citerat ordagrant ur Skolverkets API via get_curriculum)

**Varför det funkar på iPad:** en enda stor yta att peka på, inget att dra, inga kort som kan
hamna utanför skärmen. Frågan skrivs och läses upp (förinspelad mp3, ingen talsyntes), så den
fungerar på en ljudlös klassrumsplatta. Allt ritas i kod.

## Testplan (mätbara krav)

1. `node verify.cjs`: 15 uppgifter mot handskrivet facit (4,7,9,2,10 / 11,9,9,13,11 /
   70,40,80,40,90), mål inom linjens intervall och på ett steg, frågetexten anger start och
   antal steg men aldrig målet, 24 meningar med mp3, ingen speechSynthesis. 0 fel.
2. Alla tre nivåer spelas i webbläsare till slutrutan; stjärnor och prickar stämmer.
3. Felvägen: ett fel ger ledtråd, två fel pulsar rätt streck, ingen stjärna förloras.
4. 1024×768, 768×1024, 390×844, 1440×900: scrollHeight−innerHeight = 0 och
   scrollWidth−innerWidth = 0 efter att startskärmen stängts; minsta tryckyta ≥ 44 px.
5. Kottens hörn (80×80 uppe till vänster) tomt i start, spel och slutruta.
6. Kortbild 1200×900 från ett spelmoment, ingen pålagd text.
