/* Tallinjen – uppgifterna. All text som appen säger byggs här, så generate.py
   kan plocka ut exakt samma meningar till röstfilerna. */
(function () {
  var nivaer = [
    {
      namn: "Nivå 1", max: 10, steg: 1, typ: "placera",
      intro: "Nivå 1. Ställ Kotten på rätt tal.",
      uppgifter: [{ mal: 4 }, { mal: 7 }, { mal: 9 }, { mal: 2 }, { mal: 10 }]
    },
    {
      namn: "Nivå 2", max: 20, steg: 1, typ: "hopp",
      intro: "Nivå 2. Kotten hoppar längs linjen.",
      uppgifter: [
        { start: 8, delta: 3 },
        { start: 5, delta: 4 },
        { start: 12, delta: -3 },
        { start: 7, delta: 6 },
        { start: 16, delta: -5 }
      ]
    },
    {
      namn: "Nivå 3", max: 100, steg: 10, typ: "tiotal",
      intro: "Nivå 3. Hoppa i tiotalssteg.",
      uppgifter: [
        { start: 30, delta: 4 },
        { start: 60, delta: -2 },
        { start: 10, delta: 7 },
        { start: 90, delta: -5 },
        { start: 50, delta: 4 }
      ]
    }
  ];

  function mal(u, niv) {
    if (niv.typ === "placera") return u.mal;
    if (niv.typ === "tiotal") return u.start + u.delta * 10;
    return u.start + u.delta;
  }

  function fraga(u, niv) {
    if (niv.typ === "placera") return "Ställ Kotten på " + u.mal + ".";
    if (niv.typ === "tiotal")
      return "Kotten står på " + u.start + ". Hoppa " + Math.abs(u.delta) +
        " tiotalssteg " + (u.delta > 0 ? "framåt." : "bakåt.");
    return "Kotten står på " + u.start + ". Hoppa " + Math.abs(u.delta) +
      " steg " + (u.delta > 0 ? "framåt." : "bakåt.");
  }

  var fasta = [
    "Tallinjen. Tryck på linjen där Kotten ska stå. Rätt svar ger en stjärna, fel kostar inget – försök igen.",
    "Rätt!",
    "Nästan. Börja vid noll och räkna strecken ett i taget.",
    "Titta på strecket som pulserar. Där ska Kotten stå.",
    "Nivån är klar!",
    "Alla nivåer är klara! Du kan tallinjen!"
  ];

  function allaMeningar() {
    var ut = fasta.slice();
    nivaer.forEach(function (niv) {
      ut.push(niv.intro);
      niv.uppgifter.forEach(function (u) { ut.push(fraga(u, niv)); });
    });
    return ut;
  }

  window.TL = { nivaer: nivaer, mal: mal, fraga: fraga, allaMeningar: allaMeningar };
})();
