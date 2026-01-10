"use client";

import { useMemo, useState } from "react";
import styles from "./page.module.css";

// ---------- Text dictionary (GR / EN) ----------
const STRINGS = {
  gr: {
    brand: "SubSense",
    tagline: "Έξυπνες αποφάσεις για τις συνδρομές σου.",
    languageLabel: "Γλώσσα",
    themeLabel: "Θέμα",
    dark: "Σκούρο",
    light: "Φωτεινό",

    formTitle: "Αξίζει αυτή η συνδρομή;",
    introText:
      "Μικρός οδηγός για να δεις αν μια μηνιαία συνδρομή βγάζει νόημα για σένα, με βάση το κόστος, τη χρήση και το εισόδημά σου. Όλα γίνονται τοπικά στον browser σου — δεν αποθηκεύονται πουθενά τα στοιχεία σου.",

    helperTitle: "Ξεκίνα με έναν γρήγορο έλεγχο",
    helperBullet1: "Πόσο κοστίζει κάθε μήνα η συνδρομή.",
    helperBullet2: "Πόσες φορές τον μήνα τη χρησιμοποιείς περίπου.",
    helperBullet3: "Πόσο περίπου είναι το καθαρό μηνιαίο εισόδημά σου.",
    helperPrivacy: "Δεν κρατάμε κανένα από αυτά τα στοιχεία. Τα βλέπεις μόνο εσύ.",

    subTypeLabel: "Τύπος συνδρομής",
    subTypes: [
      "Streaming βίντεο (Netflix, Disney+)",
      "Μουσική (Spotify, Apple Music)",
      "Γυμναστήριο / Fitness",
      "Software / Εργαλεία (π.χ. Adobe, AI)",
      "Συνδρομή κινητού / Internet",
      "Άλλο",
    ],

    monthlyCostLabel: "Μηνιαίο κόστος (€)",
    monthlyCostPlaceholder: "Βάλε το τελικό ποσό που πληρώνεις κάθε μήνα για τη συνδρομή.",
    usesPerMonthLabel: "Ώρες / χρήσεις τον μήνα",
    usesPerMonthHint: "Για Netflix/Disney+ μέτρα περίπου πόσες ώρες τον μήνα βλέπεις περιεχόμενο. Για άλλες συνδρομές, βάλε πόσες φορές τον μήνα τη χρησιμοποιείς.",

    incomeLabel: "Μηνιαίο καθαρό εισόδημα",
    incomeHint:
      "Χρησιμοποιείται μόνο για να δούμε τι ποσοστό του εισοδήματός σου «τρώει» η συνδρομή.",
    incomeOptions: [
      "Έως 800 €",
      "800 – 1.000 €",
      "1.000 – 1.300 €",
      "1.300 – 1.600 €",
      "1.600 – 2.000 €",
      "2.000 – 2.500 €",
      "2.500 – 3.000 €",
      "Πάνω από 3.000 €",
    ],

    altToggleLabel: "Υπάρχει εναλλακτική πληρωμή ανά χρήση;",
    altToggleHelp:
      "Για Netflix / Spotify συνήθως δεν υπάρχει πληρωμή ανά χρήση. Για ενοικίαση ταινίας, μεμονωμένα courses κ.λπ. μπορείς να βάλεις μια εκτίμηση ανά χρήση.",

    altCostLabel: "Εκτίμηση κόστους ανά χρήση (€)",
    altCostPlaceholder: "Πόσο περίπου θα πλήρωνες κάθε φορά αν δεν είχες συνδρομή;",

    calculateBtn: "Υπολογισμός",
    calculateDisabled: "Συμπλήρωσε πρώτα τα βασικά πεδία.",
    decimalsTip: "Τip: μπορείς να γράψεις και «,» ή «.» στα δεκαδικά.",

    scoreLabel: "Βαθμός «λογικότητας»",
    scoreNone: "Δεν έχει γίνει ακόμα υπολογισμός.",
    costPerUseLabel: "Κόστος ανά χρήση",
    incomePercentLabel: "Κόστος ως % εισοδήματος",
    noteLabel: "Σημείωση",
    changeLabel: "Τι θα άλλαζε αυτό;",

    // score messages (title)
    scoreTitleGreen: "Λογική επιλογή",
    scoreTitleYellow: "Οριακά λογικό",
    scoreTitleRed: "Υψηλή πιθανότητα υπερπληρωμής",

    shareButton: "Κοινοποίηση",
    shareCopied: "Το αποτέλεσμα αντιγράφηκε στο clipboard.",
    shareError: "Κάτι δεν πήγε καλά με την κοινοποίηση.",
  },

  en: {
    brand: "SubSense",
    tagline: "Smart decisions about your subscriptions.",
    languageLabel: "Language",
    themeLabel: "Theme",
    dark: "Dark",
    light: "Light",

    formTitle: "Is this subscription worth it?",
    introText:
      "A small helper to see if a monthly subscription makes sense for you, based on its cost, how much you use it, and your income. Everything runs locally in your browser — nothing is stored anywhere.",

    helperTitle: "Start with a quick check",
    helperBullet1: "How much the subscription costs per month.",
    helperBullet2: "Roughly how many times per month you use it.",
    helperBullet3: "Your approximate net monthly income.",
    helperPrivacy: "We don’t store any of this information. Only you can see it.",

    subTypeLabel: "Subscription type",
    subTypes: [
      "Video streaming (Netflix, Disney+)",
      "Music (Spotify, Apple Music)",
      "Gym / Fitness",
      "Software / Tools (e.g. Adobe, AI)",
      "Mobile plan / Internet",
      "Other",
    ],

    monthlyCostLabel: "Monthly cost (€)",
    monthlyCostPlaceholder: "Enter the final amount you pay each month for this subscription.",
    usesPerMonthLabel: "Hours / uses per month",
    usesPerMonthHint:
      "For Netflix/Disney+ estimate roughly how many hours of content you watch per month. For other services, enter how many times per month you use it.",

    incomeLabel: "Net monthly income",
    incomeHint: "Used only to see what percentage of your income this subscription takes.",
    incomeOptions: [
      "Up to €800",
      "€800 – €1,000",
      "€1,000 – €1,300",
      "€1,300 – €1,600",
      "€1,600 – €2,000",
      "€2,000 – €2,500",
      "€2,500 – €3,000",
      "Over €3,000",
    ],

    altToggleLabel: "Is there a pay-per-use alternative?",
    altToggleHelp:
      "For Netflix / Spotify there usually isn’t a pay-per-use option. For movie rentals, single courses etc., you can enter an approximate cost per use.",

    altCostLabel: "Estimated cost per use (€)",
    altCostPlaceholder:
      "How much would you roughly pay each time if you didn’t have the subscription?",

    calculateBtn: "Calculate",
    calculateDisabled: "Fill in the main fields first.",
    decimalsTip: "Tip: you can use either “,” or “.” for decimals.",

    scoreLabel: "Reasonableness score",
    scoreNone: "No calculation yet.",
    costPerUseLabel: "Cost per use",
    incomePercentLabel: "Cost as % of income",
    noteLabel: "Note",
    changeLabel: "What would change?",

    scoreTitleGreen: "Reasonable choice",
    scoreTitleYellow: "Borderline reasonable",
    scoreTitleRed: "High chance of overspending",

    shareButton: "Share",
    shareCopied: "Result copied to clipboard.",
    shareError: "Something went wrong while sharing.",
  },
};

// Income midpoints for rough % calculation
const incomeMidpoints = [
  600, // Έως 800 €
  900, // 800 – 1.000 €
  1150, // 1.000 – 1.300 €
  1450, // 1.300 – 1.600 €
  1800, // 1.600 – 2.000 €
  2250, // 2.000 – 2.500 €
  2750, // 2.500 – 3.000 €
  3500, // Πάνω από 3.000 €
];

function parseNumber(value) {
  if (!value) return 0;
  const normalized = String(value).replace(",", ".").replace(/[^\d.]/g, "");
  const num = parseFloat(normalized);
  return Number.isNaN(num) ? 0 : num;
}

export default function Home() {
  const [lang, setLang] = useState("gr"); // 'gr' | 'en'
  const [theme, setTheme] = useState("dark"); // 'dark' | 'light'

  const [subscriptionType, setSubscriptionType] = useState(
    STRINGS.gr.subTypes[0]
  );
  const [monthlyCost, setMonthlyCost] = useState("10");
  const [usesPerMonth, setUsesPerMonth] = useState("10");
  const [incomeIndex, setIncomeIndex] = useState(2); // 1.000 – 1.300 €
  const [hasAltCost, setHasAltCost] = useState(false);
  const [altCostPerUse, setAltCostPerUse] = useState("");

  const [hasCalculated, setHasCalculated] = useState(false);
  const [score, setScore] = useState(0);
  const [shareStatus, setShareStatus] = useState("");

  const t = STRINGS[lang];

  // ---------- Calculation ----------
  const result = useMemo(() => {
    const mCost = parseNumber(monthlyCost);
    const uses = Math.max(parseNumber(usesPerMonth), 0);
    const income = incomeMidpoints[incomeIndex] || incomeMidpoints[2];

    if (!mCost || !income || !uses) {
      return {
        valid: false,
        costPerUse: 0,
        altTotal: 0,
        diff: 0,
        incomePercent: 0,
      };
    }

    const costPerUse = uses > 0 ? mCost / uses : mCost;
    const incomePercent = (mCost / income) * 100;

    let altTotal = 0;
    let diff = 0;
    if (hasAltCost && altCostPerUse) {
      const altCost = parseNumber(altCostPerUse);
      altTotal = altCost * uses;
      diff = mCost - altTotal;
    }

    return {
      valid: true,
      costPerUse,
      altTotal,
      diff,
      incomePercent,
    };
  }, [monthlyCost, usesPerMonth, incomeIndex, hasAltCost, altCostPerUse]);

  const messages = useMemo(() => {
    if (!result.valid) {
      return {
        title: t.scoreNone,
        summary: "",
        note: "",
        change: "",
      };
    }

    const { costPerUse, incomePercent } = result;

    // --------- Scoring (λίγο πιο αυστηρό) ----------
    // βασική λογική:
    // - όσο χαμηλότερο % εισοδήματος, τόσο καλύτερα
    // - όσο περισσότερες χρήσεις, τόσο καλύτερα
    // - λίγες χρήσεις + υψηλό % εισοδήματος = κόκκινο
    const mCost = parseNumber(monthlyCost);
    const uses = Math.max(parseNumber(usesPerMonth), 0);

    let s = 100;

    // Πέναλτι ανάλογα με το % εισοδήματος
    if (incomePercent > 5) s -= 40;
    else if (incomePercent > 3) s -= 25;
    else if (incomePercent > 2) s -= 15;
    else if (incomePercent > 1) s -= 5;

    // Πέναλτι αν έχεις πολύ λίγες χρήσεις
    if (uses <= 2) s -= 35;
    else if (uses <= 5) s -= 20;
    else if (uses <= 8) s -= 10;

    // Μικρό bonus για πολύ συχνή χρήση
    if (uses >= 20) s += 5;

    // Πέναλτι για ακριβές συνδρομές
    if (mCost >= 30) s -= 10;
    else if (mCost >= 20) s -= 5;

    s = Math.max(5, Math.min(100, s));

    let title;
    if (s >= 80) {
      title = t.scoreTitleGreen;
    } else if (s >= 55) {
      title = t.scoreTitleYellow;
    } else {
      title = t.scoreTitleRed;
    }

    setScore(s);

    // Summary / note / change texts για GR & EN
    let summary, note, change;

    if (lang === "gr") {
      if (s >= 80) {
        summary =
          "Με βάση τα δεδομένα που έδωσες, αυτή η συνδρομή φαίνεται αρκετά λογική σε σχέση με τη χρήση και το εισόδημά σου.";
        note =
          "Χωρίς σύγκριση ανά χρήση: υπηρεσίες όπως Netflix ή Spotify συνήθως δεν έχουν πραγματική pay-per-use επιλογή. Μικρή αλλαγή στη χρήση ή στο κόστος δεν αλλάζει δραματικά το αποτέλεσμα.";
        change =
          "Αν ανέβει σημαντικά το κόστος ή πέσει πολύ η χρήση, ίσως αξίζει να την ξαναδείς. Προς το παρόν, όμως, φαίνεται να στέκεται καλά.";
      } else if (s >= 55) {
        summary =
          "Είσαι κάπου στη μέση. Δεν είναι κακή επιλογή, αλλά με λίγο χαμηλότερο κόστος ή περισσότερη χρήση θα ένιωθες πολύ πιο άνετα με αυτή τη συνδρομή.";
        note =
          "Για υπηρεσίες χωρίς pay-per-use (π.χ. Netflix, Spotify) η σύγκριση γίνεται κυρίως σε χρόνο χρήσης και ποσοστό εισοδήματος.";
        change =
          "Λίγη παραπάνω χρήση ή ένα ελαφρώς φθηνότερο πακέτο θα έκαναν αυτή τη συνδρομή πολύ πιο ξεκάθαρα «λογική».";
      } else {
        summary =
          "Καλά που το έλεγξες. Με τη χρήση που δήλωσες, η συνδρομή αυτή μάλλον δεν σου επιστρέφει αντίστοιχη αξία.";
        note =
          "Ίσως να σε συμφέρει περισσότερο να πληρώνεις ανά χρήση (εκεί που υπάρχει επιλογή) ή να κόψεις τελείως αυτή τη συνδρομή και να επανεξετάσεις αργότερα.";
        change =
          "Μια σημαντική αύξηση στη χρήση ή μια αισθητή μείωση του κόστους θα μπορούσαν να αλλάξουν την εικόνα. Όπως είναι τώρα, μάλλον σε «τρώει» περισσότερο απ’ όσο προσφέρει.";
      }
    } else {
      // EN
      if (s >= 80) {
        summary =
          "Given what you entered, this subscription looks quite reasonable for your usage and income level.";
        note =
          "Without a clear pay-per-use alternative (like Netflix or Spotify), small changes in usage or price usually won’t change the conclusion dramatically.";
        change =
          "If the price climbs or your usage drops, it’s worth revisiting. For now, though, it seems to stand on solid ground.";
      } else if (s >= 55) {
        summary =
          "You’re somewhere in the middle. It’s not a bad choice, but slightly lower cost or a bit more usage would make it feel much more comfortable.";
        note =
          "For services without a true pay-per-use option (like Netflix, Spotify), the comparison is mainly between time spent and share of your income.";
        change =
          "A modest bump in usage or a slightly cheaper plan would make this subscription clearly more “reasonable”.";
      } else {
        summary =
          "Good thing you checked this. With the usage you entered, this subscription probably doesn’t return enough value.";
        note =
          "You might be better off paying per use (where possible) or cancelling and revisiting later if your habits change.";
        change =
          "A big increase in usage or a noticeable price drop could change the picture. As it stands now, it’s probably eating more than it gives back.";
      }
    }

    return { title, summary, note, change };
  }, [
    result,
    monthlyCost,
    usesPerMonth,
    lang,
    t.scoreNone,
    t.scoreTitleGreen,
    t.scoreTitleYellow,
    t.scoreTitleRed,
  ]);

  const canCalculate =
    parseNumber(monthlyCost) > 0 &&
    parseNumber(usesPerMonth) > 0 &&
    incomeIndex >= 0 &&
    incomeIndex < incomeMidpoints.length;

  const handleCalculate = () => {
    if (!canCalculate) return;
    setHasCalculated(true);
    setShareStatus("");
  };

  const handleShare = async () => {
    if (!hasCalculated || !result.valid) return;

    const { costPerUse, incomePercent } = result;

    const title =
      lang === "gr"
        ? "SubSense – Έλεγχος συνδρομής"
        : "SubSense – Subscription check";

    const text =
      lang === "gr"
        ? `Βαθμός λογικότητας: ${score}/100\nΚόστος: ${parseNumber(
            monthlyCost
          ).toFixed(2)} €/μήνα\nΧρήση: ${parseNumber(
            usesPerMonth
          )} φορές/ώρες τον μήνα\nΚόστος ανά χρήση: ${costPerUse.toFixed(
            2
          )} €\nΠοσοστό εισοδήματος: ${incomePercent.toFixed(
            1
          )}%\n\nΔοκίμασε κι εσύ το SubSense:`
        : `Reasonableness score: ${score}/100\nCost: ${parseNumber(
            monthlyCost
          ).toFixed(2)} €/month\nUsage: ${parseNumber(
            usesPerMonth
          )} times/hours per month\nCost per use: ${costPerUse.toFixed(
            2
          )} €\nShare of income: ${incomePercent.toFixed(
            1
          )}%\n\nTry SubSense yourself:`;

    try {
      if (navigator.share) {
        await navigator.share({ title, text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${title}\n\n${text}`);
        setShareStatus(t.shareCopied);
        setTimeout(() => setShareStatus(""), 2500);
      } else {
        setShareStatus(t.shareError);
        setTimeout(() => setShareStatus(""), 2500);
      }
    } catch (err) {
      setShareStatus(t.shareError);
      setTimeout(() => setShareStatus(""), 2500);
    }
  };

  return (
    <main
      className={`${styles.page} ${
        theme === "light" ? styles.light : styles.dark
      }`}
    >
      <div className={styles.appContainer}>
        {/* Top bar */}
        <header className={styles.topBar}>
          <div className={styles.brandGroup}>
            <div className={styles.logoDot} />
            <span className={styles.brandName}>{t.brand}</span>
            <span className={styles.tagline}>{t.tagline}</span>
          </div>

          <div className={styles.controlsGroup}>
            {/* Language toggle */}
            <div className={styles.toggleGroup}>
              <span className={styles.toggleLabel}>{t.languageLabel}</span>
              <div className={styles.segmentedControl}>
                <button
                  type="button"
                  className={`${styles.segmentButton} ${
                    lang === "gr" ? styles.segmentActive : ""
                  }`}
                  onClick={() => setLang("gr")}
                >
                  🇬🇷 GR
                </button>
                <button
                  type="button"
                  className={`${styles.segmentButton} ${
                    lang === "en" ? styles.segmentActive : ""
                  }`}
                  onClick={() => setLang("en")}
                >
                  🇬🇧 EN
                </button>
              </div>
            </div>

            {/* Theme toggle */}
            <div className={styles.toggleGroup}>
              <span className={styles.toggleLabel}>{t.themeLabel}</span>
              <div className={styles.segmentedControl}>
                <button
                  type="button"
                  className={`${styles.segmentButton} ${
                    theme === "dark" ? styles.segmentActive : ""
                  }`}
                  onClick={() => setTheme("dark")}
                >
                  {t.dark}
                </button>
                <button
                  type="button"
                  className={`${styles.segmentButton} ${
                    theme === "light" ? styles.segmentActive : ""
                  }`}
                  onClick={() => setTheme("light")}
                >
                  {t.light}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className={styles.columns}>
          {/* Left column – form */}
          <section className={styles.formCard}>
            <h1 className={styles.formTitle}>{t.formTitle}</h1>
            <p className={styles.formIntro}>{t.introText}</p>

            <div className={styles.formField}>
              <label className={styles.label}>{t.subTypeLabel}</label>
              <select
                className={styles.select}
                value={subscriptionType}
                onChange={(e) => setSubscriptionType(e.target.value)}
              >
                {t.subTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formField}>
              <label className={styles.label}>{t.monthlyCostLabel}</label>
              <input
                className={styles.input}
                type="text"
                inputMode="decimal"
                value={monthlyCost}
                onChange={(e) => setMonthlyCost(e.target.value)}
                placeholder={t.monthlyCostPlaceholder}
              />
            </div>

            <div className={styles.formField}>
              <div className={styles.labelRow}>
                <label className={styles.label}>{t.usesPerMonthLabel}</label>
                <span className={styles.badge}>
                  {lang === "gr" ? "Εκτίμηση" : "Estimate"}
                </span>
              </div>
              <input
                className={styles.input}
                type="text"
                inputMode="decimal"
                value={usesPerMonth}
                onChange={(e) => setUsesPerMonth(e.target.value)}
                placeholder={
                  lang === "gr" ? "Π.χ. 10, 15, 20…" : "e.g. 10, 15, 20…"
                }
              />
              <p className={styles.helpText}>{t.usesPerMonthHint}</p>
            </div>

            <div className={styles.formField}>
              <label className={styles.label}>{t.incomeLabel}</label>
              <select
                className={styles.select}
                value={incomeIndex}
                onChange={(e) => setIncomeIndex(Number(e.target.value))}
              >
                {t.incomeOptions.map((label, idx) => (
                  <option key={label} value={idx}>
                    {label}
                  </option>
                ))}
              </select>
              <p className={styles.helpText}>{t.incomeHint}</p>
            </div>

            <div className={styles.formField}>
              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={hasAltCost}
                  onChange={(e) => setHasAltCost(e.target.checked)}
                />
                <span>{t.altToggleLabel}</span>
              </label>
              <p className={styles.helpText}>{t.altToggleHelp}</p>
            </div>

            {hasAltCost && (
              <div className={styles.formField}>
                <label className={styles.label}>{t.altCostLabel}</label>
                <input
                  className={styles.input}
                  type="text"
                  inputMode="decimal"
                  value={altCostPerUse}
                  onChange={(e) => setAltCostPerUse(e.target.value)}
                  placeholder={t.altCostPlaceholder}
                />
              </div>
            )}

            <button
              type="button"
              className={`${styles.button} ${
                !canCalculate ? styles.buttonDisabled : ""
              }`}
              onClick={handleCalculate}
              disabled={!canCalculate}
            >
              {t.calculateBtn}
            </button>

            <p className={styles.footerNote}>
              {canCalculate ? t.decimalsTip : t.calculateDisabled}
            </p>
          </section>

          {/* Right column – results */}
          <section className={styles.resultCard}>
            <div className={styles.resultHeader}>
              <div className={styles.scoreHeaderRow}>
                <div className={styles.scorePill}>
                  <span
                    className={`${styles.scoreDot} ${
                      score >= 80
                        ? styles.scoreDotGreen
                        : score >= 55
                        ? styles.scoreDotYellow
                        : styles.scoreDotRed
                    }`}
                  />
                  <span className={styles.scoreTitle}>{messages.title}</span>
                </div>
                <div className={styles.scoreValue}>
                  <span className={styles.scoreNumber}>
                    {hasCalculated ? score : "--"}
                  </span>
                  <span className={styles.scoreOutOf}>/100</span>
                </div>
              </div>

              <div className={styles.scoreBarTrack}>
                <div
                  className={`${styles.scoreBarFill} ${
                    score >= 80
                      ? styles.scoreBarGreen
                      : score >= 55
                      ? styles.scoreBarYellow
                      : styles.scoreBarRed
                  }`}
                  style={{
                    width: hasCalculated ? `${score}%` : "0%",
                  }}
                />
              </div>

              <p className={styles.summaryText}>
                {hasCalculated && result.valid ? messages.summary : t.scoreNone}
              </p>
            </div>

            <div className={styles.metricsGrid}>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>
                  {t.costPerUseLabel}
                </span>
                <span className={styles.metricValue}>
                  {hasCalculated && result.valid
                    ? `${result.costPerUse.toFixed(2)} €`
                    : "--"}
                </span>
                {hasCalculated && result.valid && (
                  <span className={styles.metricCaption}>
                    {lang === "gr"
                      ? "Με βάση τις χρήσεις που δήλωσες τον μήνα."
                      : "Based on the monthly usage you entered."}
                  </span>
                )}
              </div>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>
                  {t.incomePercentLabel}
                </span>
                <span className={styles.metricValue}>
                  {hasCalculated && result.valid
                    ? `${result.incomePercent.toFixed(1)}%`
                    : "--"}
                </span>
                {hasCalculated && result.valid && (
                  <span className={styles.metricCaption}>
                    {lang === "gr"
                      ? "Πόσο περίπου «πέφτει» από το μέσο μηνιαίο καθαρό σου εισόδημα."
                      : "Approximate share of your average net monthly income."}
                  </span>
                )}
              </div>
            </div>

            {hasCalculated && result.valid && (
              <>
                <div className={styles.noteBlock}>
                  <h3 className={styles.noteTitle}>{t.noteLabel}</h3>
                  <p className={styles.noteText}>{messages.note}</p>
                </div>

                <div className={styles.noteBlock}>
                  <h3 className={styles.noteTitle}>{t.changeLabel}</h3>
                  <p className={styles.noteText}>{messages.change}</p>
                </div>
              </>
            )}

            <div className={styles.resultFooterRow}>
              <button
                type="button"
                className={styles.shareButton}
                onClick={handleShare}
                disabled={!hasCalculated || !result.valid}
              >
                <span className={styles.shareIcon}>🔗</span>
                <span>{t.shareButton}</span>
              </button>
              {shareStatus && (
                <span className={styles.shareStatus}>{shareStatus}</span>
              )}
            </div>

            <p className={styles.versionNote}>
              v1.7 ·{" "}
              {lang === "gr"
                ? "Χωρίς λογαριασμό · Χωρίς καταγραφή · Μόνο μια διαφορετική ματιά στις συνδρομές σου."
                : "No account · No tracking · Just a different way to look at your subscriptions."}
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
