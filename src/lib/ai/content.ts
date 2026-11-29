import type { Locale } from "@/lib/i18n/config";

export type Explanation = { meaning: string; why: string; example: string; short: string };

const E = {
  policyNumber: {
    en: {
      meaning: "This is the number on your insurance policy documents.",
      why: "It helps match a claim to the right policy.",
      example: "For example: HC-FI-12345.",
      short: "The number printed on the policy.",
    },
    fi: {
      meaning: "Tämä on vakuutuskirjassa oleva numero.",
      why: "Sillä hakemus voidaan yhdistää oikeaan vakuutukseen.",
      example: "Esimerkki: HC-FI-12345.",
      short: "Vakuutuskirjassa oleva numero.",
    },
    sv: {
      meaning: "Det här är numret på försäkringsbrevet.",
      why: "Det hjälper att koppla ansökan till rätt försäkring.",
      example: "Till exempel: HC-FI-12345.",
      short: "Numret på försäkringsbrevet.",
    },
  },
  insuranceType: {
    en: {
      meaning: "This is the kind of cover, such as health or travel insurance.",
      why: "Different policies ask for slightly different details.",
      example: "Choose Health insurance if this is a medical expense claim.",
      short: "The type of cover, for example health insurance.",
    },
    fi: {
      meaning: "Tämä kertoo vakuutuksen lajin, esimerkiksi sairausvakuutus.",
      why: "Eri vakuutuksissa kysytään hieman eri tietoja.",
      example: "Valitse sairausvakuutus, jos kyse on hoitokuluista.",
      short: "Vakuutuksen laji, esimerkiksi sairausvakuutus.",
    },
    sv: {
      meaning: "Det här är typen av skydd, till exempel sjukförsäkring.",
      why: "Olika försäkringar kan fråga efter olika uppgifter.",
      example: "Välj sjukförsäkring om det gäller vårdkostnader.",
      short: "Typ av skydd, till exempel sjukförsäkring.",
    },
  },
  claimDate: {
    en: {
      meaning: "The date you are making this claim.",
      why: "This is recorded as the date the claim was opened.",
      example: "Today's date, for example 20 November 2026.",
      short: "The date you send this claim.",
    },
    fi: {
      meaning: "Päivä, jona teet tämän hakemuksen.",
      why: "Se merkitään hakemuksen avauspäiväksi.",
      example: "Esimerkiksi tämä päivä, 20.11.2026.",
      short: "Päivä, jona lähetät hakemuksen.",
    },
    sv: {
      meaning: "Datumet då du gör den här ansökan.",
      why: "Det registreras som dagen då ärendet öppnas.",
      example: "Till exempel dagens datum, 20 november 2026.",
      short: "Datumet då du skickar ansökan.",
    },
  },
  incidentDate: {
    en: {
      meaning: "The day the illness started or the incident happened.",
      why: "It places the event in time next to your policy.",
      example: "If symptoms began on 10 November, enter that date.",
      short: "The day the illness or incident started.",
    },
    fi: {
      meaning: "Päivä, jona oireet alkoivat tai tapahtuma sattui.",
      why: "Se sijoittaa tapahtuman ajallisesti vakuutukseen nähden.",
      example: "Jos oireet alkoivat 10.11., merkitse se päivä.",
      short: "Päivä, jona sairaus tai tapahtuma alkoi.",
    },
    sv: {
      meaning: "Dagen då sjukdomen började eller händelsen inträffade.",
      why: "Det placerar händelsen i tid i förhållande till försäkringen.",
      example: "Om besvären började den 10 november, ange det datumet.",
      short: "Dagen då sjukdomen eller händelsen började.",
    },
  },
  treatmentCountry: {
    en: {
      meaning: "The country where you received care.",
      why: "Care abroad can follow different rules.",
      example: "Finland, Sweden, or another country where treatment took place.",
      short: "Country where you received care.",
    },
    fi: {
      meaning: "Maa, jossa sait hoitoa.",
      why: "Ulkomailla annettu hoito voi noudattaa eri sääntöjä.",
      example: "Suomi, Ruotsi tai muu maa, jossa hoito annettiin.",
      short: "Maa, jossa sait hoitoa.",
    },
    sv: {
      meaning: "Landet där du fick vård.",
      why: "Vård utomlands kan följa andra regler.",
      example: "Finland, Sverige eller ett annat land där vården gavs.",
      short: "Landet där du fick vård.",
    },
  },
  incidentDescription: {
    en: {
      meaning: "A short story of what happened, in your own words.",
      why: "It helps a handler understand the situation without medical jargon.",
      example: "I had a high fever and a sore throat, and I visited a clinic the next day.",
      short: "Describe what happened in everyday words.",
    },
    fi: {
      meaning: "Lyhyt kuvaus tapahtuneesta omilla sanoillasi.",
      why: "Se auttaa ymmärtämään tilanteen ilman erikoissanastoa.",
      example: "Minulla oli korkea kuume ja kurkku kipeä, ja kävin klinikalla seuraavana päivänä.",
      short: "Kerro omin sanoin, mitä tapahtui.",
    },
    sv: {
      meaning: "En kort berättelse om vad som hände, med dina egna ord.",
      why: "Det hjälper någon att förstå situationen utan fackspråk.",
      example: "Jag hade hög feber och ont i halsen och besökte en klinik nästa dag.",
      short: "Berätta med vardagliga ord vad som hände.",
    },
  },
  symptomDate: {
    en: {
      meaning: "When the first symptoms began, or when the accident happened.",
      why: "It can differ from the day you visited a clinic.",
      example: "If you felt unwell on Monday and visited on Wednesday, enter Monday.",
      short: "When symptoms or the incident first started.",
    },
    fi: {
      meaning: "Milloin ensimmäiset oireet alkoivat tai tapaturma sattui.",
      why: "Päivä voi olla eri kuin klinikalla käynti.",
      example: "Jos voisit huonosti maanantaina ja kävit keskiviikkona, merkitse maanantai.",
      short: "Milloin oireet tai tapahtuma alkoi.",
    },
    sv: {
      meaning: "När de första besvären började, eller när olyckan hände.",
      why: "Det kan skilja sig från dagen då du besökte vården.",
      example: "Om du mådde dåligt på måndag och gick dit på onsdag, ange måndag.",
      short: "När besvären eller händelsen började.",
    },
  },
  iban: {
    en: {
      meaning: "The international number of a bank account.",
      why: "It is used to pay a benefit if the claim is approved.",
      example: "For example: FI21 1234 5600 0007 85.",
      short: "The international number of a bank account.",
    },
    fi: {
      meaning: "Pankkitilin kansainvälinen numero.",
      why: "Sillä maksetaan korvaus, jos hakemus hyväksytään.",
      example: "Esimerkki: FI21 1234 5600 0007 85.",
      short: "Pankkitilin kansainvälinen numero.",
    },
    sv: {
      meaning: "Det internationella numret för ett bankkonto.",
      why: "Ersättning betalas hit om ansökan godkänns.",
      example: "Till exempel: FI21 1234 5600 0007 85.",
      short: "Det internationella numret för ett bankkonto.",
    },
  },
  documents: {
    en: {
      meaning: "A list of files that might support a claim.",
      why: "Requirements depend on the situation.",
      example: "Choose available, add later, unavailable, or not applicable.",
      short: "Choose a status for each document. Files stay in this browser.",
    },
    fi: {
      meaning: "Lista tiedostoista, jotka voivat tukea hakemusta.",
      why: "Vaatimukset riippuvat tilanteesta.",
      example: "Valitse saatavilla, lisään myöhemmin, ei ole tai ei koske.",
      short: "Valitse tila jokaiselle liitteelle. Tiedostot jäävät selaimeen.",
    },
    sv: {
      meaning: "En lista på filer som kan stödja en ansökan.",
      why: "Kraven beror på situationen.",
      example: "Välj tillgänglig, lägg till senare, saknas eller inte tillämpligt.",
      short: "Välj status för varje dokument. Filerna stannar i webbläsaren.",
    },
  },
} satisfies Record<string, Record<Locale, Explanation>>;

const fallback: Explanation = {
  meaning: "This field collects information for the claim.",
  why: "It helps a claims handler understand your situation.",
  example: "Use short, clear details.",
  short: "Enter a short, clear answer.",
};

const fallbackFi: Explanation = {
  meaning: "Tähän kerätään tietoja hakemusta varten.",
  why: "Se auttaa käsittelijää ymmärtämään tilanteesi.",
  example: "Käytä lyhyitä, selkeitä tietoja.",
  short: "Kirjoita lyhyt, selkeä vastaus.",
};

const fallbackSv: Explanation = {
  meaning: "Det här fältet samlar uppgifter för ansökan.",
  why: "Det hjälper en handläggare att förstå din situation.",
  example: "Använd korta, tydliga uppgifter.",
  short: "Ange ett kort, tydligt svar.",
};

export function getExplanation(fieldId: string, locale: Locale): Explanation {
  const entry = (E as Record<string, Record<Locale, Explanation>>)[fieldId];
  if (entry?.[locale]) return entry[locale];
  if (locale === "fi") return fallbackFi;
  if (locale === "sv") return fallbackSv;
  return fallback;
}

export const stageHints: Record<string, Record<Locale, string>> = {
  insurance: {
    en: "This step asks which policy the claim belongs to, and when and where care took place.",
    fi: "Tässä vaiheessa kysytään, mihin vakuutukseen hakemus liittyy sekä milloin ja missä hoito annettiin.",
    sv: "Det här steget frågar vilken försäkring ansökan gäller samt när och var vården gavs.",
  },
  claimant: {
    en: "This step asks who is making the claim and how they could be contacted.",
    fi: "Tässä kysytään, kuka tekee hakemuksen ja miten häneen voisi ottaa yhteyttä.",
    sv: "Här frågas vem som gör ansökan och hur personen kan nås.",
  },
  incident: {
    en: "Describe what happened in everyday words. You can ask me follow-up questions one at a time.",
    fi: "Kerro omin sanoin, mitä tapahtui. Voin esittää yhden jatkokysymyksen kerrallaan.",
    sv: "Berätta med vardagliga ord vad som hände. Jag kan ställa en följdfråga i taget.",
  },
  treatment: {
    en: "Say where and when you received care. You can add more than one visit.",
    fi: "Kerro, missä ja milloin sait hoitoa. Voit lisätä useita käyntejä.",
    sv: "Berätta var och när du fick vård. Du kan lägga till flera besök.",
  },
  expenses: {
    en: "List amounts you paid or were billed. The total is only a sum, not compensation.",
    fi: "Luettele maksamasi tai laskutetut summat. Yhteensä on vain summa, ei korvaus.",
    sv: "Lista belopp du betalat eller fakturerats. Totalsumman är bara en summa, inte ersättning.",
  },
  documents: {
    en: "Choose a status for each document.",
    fi: "Valitse tila jokaiselle liitteelle.",
    sv: "Välj status för varje dokument.",
  },
  reimbursement: {
    en: "Enter the account where a benefit should be paid if the claim is approved.",
    fi: "Anna tili, jolle korvaus maksetaan, jos hakemus hyväksytään.",
    sv: "Ange kontot dit ersättning ska betalas om ansökan godkänns.",
  },
  review: {
    en: "Check your answers. AI suggestions appear only if you accepted them.",
    fi: "Tarkista vastauksesi. Tekoälyn ehdotukset näkyvät vain, jos hyväksyit ne.",
    sv: "Kontrollera dina svar. AI-förslag syns bara om du har godkänt dem.",
  },
};

export const documentHelp: Record<string, Record<Locale, { purpose: string; contains: string }>> = {
  invoice: {
    en: {
      purpose: "Shows what was charged and when.",
      contains: "Clinic name, date, items and the amount paid or billed.",
    },
    fi: {
      purpose: "Kertoo, mistä veloitettiin ja milloin.",
      contains: "Klinikan nimi, päivä, rivit ja maksettu tai laskutettu summa.",
    },
    sv: {
      purpose: "Visar vad som debiterats och när.",
      contains: "Klinikens namn, datum, rader och belopp.",
    },
  },
  report: {
    en: {
      purpose: "A doctor's note can describe the visit in simple terms.",
      contains: "Date of visit and a short reason for care — not a diagnosis from this assistant.",
    },
    fi: {
      purpose: "Lääkärin lausunto voi kuvata käynnin lyhyesti.",
      contains: "Käynnin päivä ja lyhyt syy — tämä avustaja ei tee diagnoosia.",
    },
    sv: {
      purpose: "Ett läkarintyg kan beskriva besöket enkelt.",
      contains: "Besöksdatum och en kort orsak — den här assistenten ställer ingen diagnos.",
    },
  },
  prescription: {
    en: {
      purpose: "Useful if medicines are part of the example claim.",
      contains: "Medicine name, date and pharmacy receipt if you have one.",
    },
    fi: {
      purpose: "Hyödyllinen, jos lääkkeet kuuluvat esimerkkihakemukseen.",
      contains: "Lääkkeen nimi, päivä ja apteekin kuitti, jos se on olemassa.",
    },
    sv: {
      purpose: "Användbart om läkemedel ingår i exempelansökan.",
      contains: "Läkemedlets namn, datum och apotekskvitto om du har ett.",
    },
  },
  payment: {
    en: {
      purpose: "Shows that a bill was paid.",
      contains: "Date, amount and how it was paid.",
    },
    fi: {
      purpose: "Osoittaa, että lasku on maksettu.",
      contains: "Päivä, summa ja maksutapa.",
    },
    sv: {
      purpose: "Visar att en räkning har betalats.",
      contains: "Datum, belopp och hur det betalades.",
    },
  },
  other: {
    en: {
      purpose: "Any other file that helps explain the situation.",
      contains: "Only what you choose to add. Nothing is checked automatically.",
    },
    fi: {
      purpose: "Muu tiedosto, joka auttaa selittämään tilannetta.",
      contains: "Vain se, minkä itse lisäät. Mitään ei tarkisteta automaattisesti.",
    },
    sv: {
      purpose: "En annan fil som hjälper att förklara situationen.",
      contains: "Bara det du själv lägger till. Ingenting kontrolleras automatiskt.",
    },
  },
};

export const followUps: Record<
  string,
  Record<Locale, string>
> = {
  when_started: {
    en: "When did your symptoms start?",
    fi: "Milloin oireet alkoivat?",
    sv: "När började besvären?",
  },
  where_happened: {
    en: "Where did the incident happen?",
    fi: "Missä tapahtuma sattui?",
    sv: "Var hände det?",
  },
  received_treatment: {
    en: "Did you receive medical treatment?",
    fi: "Saitko lääketieteellistä hoitoa?",
    sv: "Fick du medicinsk vård?",
  },
  visit_date: {
    en: "When did you visit the healthcare provider?",
    fi: "Milloin kävit terveydenhuollossa?",
    sv: "När besökte du vårdgivaren?",
  },
};

export const laterUnavailable = {
  en: '"Add later" keeps that status in the summary. "Unavailable" and "Not applicable" are also valid. You can continue without every file. Files are never verified here.',
  fi: '"Lisään myöhemmin" säilyy yhteenvedossa. "Ei ole" ja "Ei koske" käyvät myös. Voit jatkaa ilman jokaista tiedostoa. Tiedostoja ei varmenneta.',
  sv: '"Lägg till senare" sparas i sammanfattningen. "Saknas" och "Inte tillämpligt" går också bra. Du kan fortsätta utan varje fil. Filer verifieras inte här.',
};
