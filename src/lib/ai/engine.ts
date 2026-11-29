import { answerDocumentQuestion, documentQuestionTopic } from "@/lib/ai/document-answers";
import {
  documentHelp,
  followUps,
  getExplanation,
  laterUnavailable,
  stageHints,
} from "@/lib/ai/content";
import { findGaps, nextFollowUpId } from "@/lib/ai/gaps";
import { isDisallowedAssistantTopic } from "@/lib/ai/limits";
import type { AssistantRequest, AssistantResponse } from "@/lib/ai/types";
import { t } from "@/lib/i18n/ui";

function paragraph(parts: string[], simplified: boolean) {
  const text = parts.filter(Boolean).join(" ");
  if (!simplified) return text;
  return parts[0] ?? text;
}

export function generateAssistantResponse(request: AssistantRequest): AssistantResponse {
  const { locale, simplified, intent, fieldId, snapshot, userMessage } = request;
  const disclaimer = t(locale, "disclaimer");

  if (userMessage && isDisallowedAssistantTopic(userMessage)) {
    const text = {
      en: "I cannot diagnose illness, give medical advice, decide cover, estimate payment, or assess fraud. I am a simulated assistant, not an insurance employee. You can use Get human help, or continue the form yourself.",
      fi: "En voi tehdä diagnoosia, antaa lääketieteellistä neuvontaa, päättää korvauksesta, arvioida maksua tai arvioida väärinkäytöstä. Olen simuloitu avustaja, en vakuutusyhtiön työntekijä. Voit pyytää ihmisen apua tai jatkaa lomaketta itse.",
      sv: "Jag kan inte ställa diagnos, ge medicinska råd, besluta om ersättning, uppskatta utbetalning eller bedöma bedrägeri. Jag är en simulerad assistent, inte en försäkringsanställd. Du kan be om mänsklig hjälp eller fortsätta formuläret själv.",
    }[locale];
    return { source: "simulated", text, disclaimer };
  }

  if (intent === "welcome") {
    return {
      source: "simulated",
      text: simplified ? t(locale, "welcomeShort") : t(locale, "welcome"),
      disclaimer,
    };
  }

  if (intent === "explain") {
    const key = fieldId || snapshot.stageId || "incidentDescription";
    const explanation = getExplanation(key, locale);
    const stage = stageHints[snapshot.stageId]?.[locale];
    const text = simplified
      ? explanation.short
      : [stage, explanation.meaning, explanation.why, explanation.example]
          .filter(Boolean)
          .join(" ");
    return { source: "simulated", text, disclaimer };
  }

  if (intent === "documents") {
    if (fieldId && !userMessage?.trim() && documentHelp[fieldId]) {
      const item = documentHelp[fieldId][locale];
      const extra = {
        en: "This is not a legal requirement, and no file is verified.",
        fi: "Tämä ei ole lakisääteinen vaatimus, eikä tiedostoa varmenneta.",
        sv: "Detta är inget lagkrav, och ingen fil verifieras.",
      }[locale];
      const text = simplified ? item.purpose : `${item.purpose} ${item.contains} ${extra}`;
      return { source: "simulated", text, disclaimer };
    }
    if (userMessage?.trim() || fieldId) {
      const text = answerDocumentQuestion(
        locale,
        userMessage ?? "",
        simplified,
        fieldId,
      );
      const topic = documentQuestionTopic(userMessage ?? "");
      const followUp =
        !fieldId && topic === "general" && (userMessage ?? "").trim()
          ? {
              id: "which-document",
              question: {
                en: "Which document are you asking about: invoice, medical certificate, prescription, proof of payment, or other?",
                fi: "Mistä liitteestä kysyt: lasku, lääkärintodistus, resepti, maksutosite vai muu?",
                sv: "Vilket dokument menar du: räkning, läkarintyg, recept, betalningsbevis eller annat?",
              }[locale],
            }
          : undefined;
      return { source: "simulated", text, followUp, disclaimer };
    }
    const lines = Object.entries(documentHelp).map(([id, byLocale]) => {
      const item = byLocale[locale];
      return `${id}: ${item.purpose} ${item.contains}`;
    });
    const text = simplified
      ? laterUnavailable[locale]
      : `${lines.join(" ")} ${laterUnavailable[locale]}`;
    return { source: "simulated", text, disclaimer };
  }

  if (intent === "handover") {
    const text = {
      en: "You can ask a person for help at any time from Get human help. You do not need to chat with me first. You will choose a reason, review a summary of your progress, and confirm. I cannot send that request for you. This prototype does not contact a real support team, and I will not pretend that anyone has replied.",
      fi: "Voit pyytää ihmiseltä apua milloin tahansa kohdasta Pyydä ihmisen apua. Sinun ei tarvitse keskustella kanssani ensin. Valitset syyn, tarkistat yhteenvedon ja vahvistat. En voi lähettää pyyntöä puolestasi. Tämä prototyyppi ei ota yhteyttä oikeaan tukeen, enkä väitä, että kukaan on vastannut.",
      sv: "Du kan be en person om hjälp när som helst via Be om mänsklig hjälp. Du behöver inte chatta med mig först. Du väljer en orsak, granskar en sammanfattning och bekräftar. Jag kan inte skicka begäran åt dig. Prototypen kontaktar inget riktigt supportteam, och jag låtsas inte att någon har svarat.",
    }[locale];
    return { source: "simulated", text: simplified ? text.split(".")[0] + "." : text, disclaimer };
  }

  if (intent === "resume") {
    const stage = stageHints[snapshot.stageId]?.[locale];
    const gaps = findGaps(snapshot, locale);
    const left = {
      en: stage
        ? `You left off on this step: ${stage} You can review and change earlier answers. I will not change them for you or submit the claim.`
        : "You can continue the saved claim and edit any previous answers. I will not change them for you or submit the claim.",
      fi: stage
        ? `Jätit hakemuksen tähän vaiheeseen: ${stage} Voit tarkistaa ja muuttaa aiempia vastauksia. En muuta niitä puolestasi enkä lähetä hakemusta.`
        : "Voit jatkaa tallennettua hakemusta ja muokata aiempia vastauksia. En muuta niitä puolestasi enkä lähetä hakemusta.",
      sv: stage
        ? `Du lämnade ansökan vid det här steget: ${stage} Du kan granska och ändra tidigare svar. Jag ändrar dem inte åt dig och skickar inte in ansökan.`
        : "Du kan fortsätta den sparade ansökan och ändra tidigare svar. Jag ändrar dem inte åt dig och skickar inte in ansökan.",
    }[locale];
    const nextBits =
      gaps.length === 0
        ? {
            en: "I cannot see an obviously empty required field. Continue when you are ready.",
            fi: "En näe selvästi tyhjää pakollista kenttää. Jatka, kun olet valmis.",
            sv: "Jag ser inget uppenbart tomt obligatoriskt fält. Fortsätt när du är redo.",
          }[locale]
        : gaps
            .slice(0, simplified ? 1 : 3)
            .map((gap) => `${gap.title} ${gap.next}`)
            .join(" ");
    return {
      source: "simulated",
      text: paragraph([left, nextBits], simplified),
      disclaimer,
    };
  }

  if (intent === "missing") {
    const gaps = findGaps(snapshot, locale);
    if (gaps.length === 0) {
      const none = {
        en: "I cannot see anything required that is obviously empty. You can still add more detail if you want.",
        fi: "En näe selvästi tyhjää pakollista tietoa. Voit silti täydentää, jos haluat.",
        sv: "Jag ser inget uppenbart tomt som måste fyllas i. Du kan ändå lägga till mer om du vill.",
      }[locale];
      return { source: "simulated", text: none, disclaimer };
    }
    const listed = gaps
      .slice(0, simplified ? 1 : 4)
      .map((gap) => `${gap.title} ${gap.why} ${gap.next}`)
      .join(" ");
    const prefix = {
      en: "These points may still be useful. They do not decide eligibility or compensation.",
      fi: "Nämä kohdat voivat vielä olla hyödyksi. Ne eivät päätä korvauskelpoisuutta.",
      sv: "De här punkterna kan fortfarande vara till hjälp. De avgör inte rätt till ersättning.",
    }[locale];
    return { source: "simulated", text: paragraph([prefix, listed], simplified), disclaimer };
  }

  if (intent === "describe-help" || intent === "follow-up-answer") {
    const followId = nextFollowUpId(snapshot);
    const thanks = {
      en: userMessage
        ? "Thank you. I have kept that as an AI suggestion. Your original description is unchanged until you accept extra notes."
        : "You can write in your own words. I will ask one short question if something still seems missing.",
      fi: userMessage
        ? "Kiitos. Säilytin sen tekoälyn ehdotuksena. Alkuperäinen kuvauksesi ei muutu, ennen kuin hyväksyt lisätiedot."
        : "Voit kirjoittaa omin sanoin. Kysyn yhden lyhyen kysymyksen, jos jokin näyttää puuttuvan.",
      sv: userMessage
        ? "Tack. Jag har sparat det som ett AI-förslag. Din ursprungliga beskrivning ändras inte förrän du godkänner extra anteckningar."
        : "Du kan skriva med egna ord. Jag ställer en kort fråga om något fortfarande verkar saknas.",
    }[locale];

    const suggestionText = userMessage?.trim()
      ? userMessage.trim()
      : undefined;

    const followUp = followId
      ? { id: followId, question: followUps[followId][locale] }
      : undefined;

    const done = {
      en: "I have no further follow-up just now. You can keep writing, or continue the form.",
      fi: "Minulla ei ole juuri nyt lisää kysymyksiä. Voit jatkaa kirjoittamista tai lomaketta.",
      sv: "Jag har inga fler följdfrågor just nu. Du kan fortsätta skriva eller gå vidare i formuläret.",
    }[locale];

    return {
      source: "simulated",
      text: paragraph([thanks, followUp ? followUp.question : done], simplified),
      followUp,
      suggestion: suggestionText
        ? {
            id: `sug-${Date.now()}`,
            field: "incidentDescription",
            text: suggestionText,
          }
        : undefined,
      disclaimer,
    };
  }

  const lower = (userMessage ?? "").toLowerCase();
  if (
    /document|liite|dokument|receipt|kuitti|kvitto|certificate|intyg|todistus|upload|later|recept|prescription/.test(
      lower,
    )
  ) {
    return generateAssistantResponse({ ...request, intent: "documents" });
  }
  if (
    /left off|resume|saved claim|jatka|tallennet|återuppta|sparad|where did i/.test(lower)
  ) {
    return generateAssistantResponse({ ...request, intent: "resume" });
  }
  if (
    /human help|handover|person|ihmisen|luovut|mänsklig|överläm/.test(lower)
  ) {
    return generateAssistantResponse({ ...request, intent: "handover" });
  }
  if (lower.includes("missing") || lower.includes("puuttu") || lower.includes("saknas")) {
    return generateAssistantResponse({ ...request, intent: "missing" });
  }

  const hint = stageHints[snapshot.stageId]?.[locale] ?? t(locale, "welcomeShort");
  return {
    source: "simulated",
    text: paragraph(
      [
        hint,
        {
          en: "I cannot diagnose illness or decide cover. Ask me to explain a field, help describe what happened, or look for missing details.",
          fi: "En tee diagnoosia enkä päätä korvauksesta. Pyydä minua selittämään kenttä, auttamaan kuvauksessa tai etsimään puuttuvia tietoja.",
          sv: "Jag ställer ingen diagnos och beslutar inte om ersättning. Be mig förklara ett fält, hjälpa till med beskrivningen eller leta efter saknade uppgifter.",
        }[locale],
      ],
      simplified,
    ),
    disclaimer,
  };
}
