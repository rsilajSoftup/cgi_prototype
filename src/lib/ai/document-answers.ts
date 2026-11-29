import type { Locale } from "@/lib/i18n/config";

export type DocumentQuestionTopic =
  | "why"
  | "certificate"
  | "missing-receipt"
  | "add-later"
  | "upload-check"
  | "general";

const ANSWERS: Record<DocumentQuestionTopic, Record<Locale, { full: string; short: string }>> = {
  why: {
    en: {
      full: "This checklist is illustrative. Whether a document is useful depends on the insurance policy and the claim circumstances — it is not a legal requirement in this service. Choose a status for each item so a handler can see what you have.",
      short: "Document needs depend on the policy and the situation. Pick a status for each item.",
    },
    fi: {
      full: "Tämä lista on esimerkki. Tarvitaanko liite, riippuu vakuutuksesta ja tilanteesta — tässä palvelussa se ei ole lakisääteinen vaatimus. Valitse tila jokaiselle kohdalle, jotta käsittelijä näkee, mitä sinulla on.",
      short: "Liitetarve riippuu vakuutuksesta ja tilanteesta. Valitse tila kullekin kohdalle.",
    },
    sv: {
      full: "Listan är ett exempel. Om ett dokument är användbart beror på försäkringen och situationen — det är inget lagkrav i den här tjänsten. Välj en status för varje punkt så att en handläggare ser vad du har.",
      short: "Dokumentbehovet beror på försäkringen och situationen. Välj status för varje punkt.",
    },
  },
  certificate: {
    en: {
      full: "A medical certificate or report is a note from a doctor or clinic describing the visit in simple terms, such as the date and why you attended. This assistant does not diagnose illness or mark any file as verified.",
      short: "A medical certificate is a short note from a doctor or clinic about the visit. Nothing is verified here.",
    },
    fi: {
      full: "Lääkärintodistus tai -lausunto on klinikan lyhyt kuvaus käynnistä, esimerkiksi päivämäärä ja syy. Tämä avustaja ei tee diagnoosia eikä merkitse tiedostoa tarkistetuksi.",
      short: "Lääkärintodistus on lyhyt kuvaus käynnistä. Mitään ei varmenneta täällä.",
    },
    sv: {
      full: "Ett läkarintyg eller journalutdrag är en kort notering från läkare eller klinik om besöket, till exempel datum och orsak. Assistenten ställer ingen diagnos och märker inga filer som verifierade.",
      short: "Ett läkarintyg är en kort notering om besöket. Ingenting verifieras här.",
    },
  },
  "missing-receipt": {
    en: {
      full: "If you do not have a receipt, choose Unavailable and optionally explain why, or choose Add later if you can attach it another time. You can continue the claim without every file.",
      short: "Mark the item Unavailable or Add later. You can still continue.",
    },
    fi: {
      full: "Jos kuittia ei ole, valitse Ei ole ja kerro halutessasi syy, tai Lisään myöhemmin jos voit liittää sen toiste. Voit jatkaa hakemusta ilman jokaista tiedostoa.",
      short: "Valitse Ei ole tai Lisään myöhemmin. Voit silti jatkaa.",
    },
    sv: {
      full: "Om du saknar kvitto, välj Saknas och förklara gärna varför, eller Lägg till senare om du kan bifoga det en annan gång. Du kan fortsätta ansökan utan varje fil.",
      short: "Välj Saknas eller Lägg till senare. Du kan ändå fortsätta.",
    },
  },
  "add-later": {
    en: {
      full: "Yes. Choose Add later. That status is kept in the claim summary. You can continue now and come back to the documents step when you have the file.",
      short: "Choose Add later, then continue. You can return to this step.",
    },
    fi: {
      full: "Kyllä. Valitse Lisään myöhemmin. Tila säilyy yhteenvedossa. Voit jatkaa nyt ja palata liitteisiin, kun tiedosto on saatavilla.",
      short: "Valitse Lisään myöhemmin ja jatka. Voit palata tähän vaiheeseen.",
    },
    sv: {
      full: "Ja. Välj Lägg till senare. Statusen sparas i sammanfattningen. Du kan fortsätta nu och återvända till dokumentsteget när du har filen.",
      short: "Välj Lägg till senare och fortsätt. Du kan återvända till det här steget.",
    },
  },
  "upload-check": {
    en: {
      full: "Before you add a file, check that it is the right type of document, the text or amounts are readable, and it does not include unrelated personal information. Supported files are PDF, JPG and PNG. Files stay in this browser only. They are not sent to an assistant or stored on a server.",
      short: "Check it is readable, relevant, and a PDF, JPG or PNG. Files stay in this browser.",
    },
    fi: {
      full: "Ennen lisäämistä tarkista, että tiedosto on oikeaa tyyppiä, teksti tai summat ovat luettavissa, eikä siinä ole aiheeseen liittymättömiä henkilötietoja. Tuetut tiedostot ovat PDF, JPG ja PNG. Tiedostot jäävät vain tähän selaimeen. Niitä ei lähetetä avustajalle eikä tallenneta palvelimelle.",
      short: "Tarkista luettavuus ja että tiedosto on PDF, JPG tai PNG. Tiedostot jäävät selaimeen.",
    },
    sv: {
      full: "Innan du lägger till en fil, kontrollera att det är rätt typ av dokument, att text eller belopp går att läsa och att den inte innehåller orelaterade personuppgifter. PDF, JPG och PNG stöds. Filerna stannar i den här webbläsaren. De skickas inte till assistenten och lagras inte på en server.",
      short: "Kontrollera att filen är läsbar och PDF, JPG eller PNG. Filerna stannar i webbläsaren.",
    },
  },
  general: {
    en: {
      full: "Use the checklist to say whether each example document is available, will be added later, is unavailable, or is not applicable. I can explain a category. I never change your statuses, verify files, or decide if a claim is valid.",
      short: "Pick a status for each document. I explain — I do not change statuses or verify files.",
    },
    fi: {
      full: "Valitse kullekin esimerkkiliitteelle, onko se saatavilla, lisätään myöhemmin, ei ole, vai ei koske. Voin selittää luokan. En muuta tiloja, varmenna tiedostoja enkä päätä hakemuksen kelpoisuutta.",
      short: "Valitse tila jokaiselle liitteelle. Selitän — en muuta tiloja enkä varmenna tiedostoja.",
    },
    sv: {
      full: "Ange för varje exempeldokument om det finns, läggs till senare, saknas eller inte är tillämpligt. Jag kan förklara en kategori. Jag ändrar aldrig din status, verifierar inte filer och avgör inte om ansökan är giltig.",
      short: "Välj status för varje dokument. Jag förklarar — jag ändrar inte status och verifierar inte filer.",
    },
  },
};

export function documentQuestionTopic(message: string): DocumentQuestionTopic {
  const lower = message.toLowerCase();
  if (
    /certificate|medical report|läkärintodistus|laakarin|lääkärin|läkarintyg|intyg/.test(lower)
  ) {
    return "certificate";
  }
  if (
    /add later|later\b|lisään myöhemmin|myöhemmin|lägg till senare|senare/.test(lower)
  ) {
    return "add-later";
  }
  if (
    /don'?t have|do not have|missing receipt|no receipt|ei ole|kuitti|saknar|kvitto|unavailable/.test(
      lower,
    )
  ) {
    return "missing-receipt";
  }
  if (
    /check before|before uploading|readable|upload|ennen.*lisä|ennen.*lata|innan.*ladd|kontrollera/.test(
      lower,
    )
  ) {
    return "upload-check";
  }
  if (/why|need this|miksi|tarvitsen|varför|behöver/.test(lower)) {
    return "why";
  }
  return "general";
}

export function answerDocumentQuestion(
  locale: Locale,
  message: string,
  simplified: boolean,
  fieldId?: string,
) {
  const topic =
    fieldId && ["invoice", "report", "prescription", "payment", "other"].includes(fieldId)
      ? fieldId === "report"
        ? "certificate"
        : documentQuestionTopic(message || "why")
      : documentQuestionTopic(message);
  const entry = ANSWERS[topic][locale];
  return simplified ? entry.short : entry.full;
}
