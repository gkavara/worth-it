"use client";

import { useState } from "react";
import styles from "./page.module.css";

const subscriptionTypes = [
  {
    value: "streaming",
    label: "Streaming βίντεο (Netflix, Disney+)",
    hint: "Για Netflix/Disney+ μέτρα περίπου πόσες ώρες τον μήνα βλέπεις περιεχόμενο.",
  },
  {
    value: "music",
    label: "Μουσική / Podcasts (Spotify κ.λπ.)",
    hint: "Για υπηρεσίες μουσικής μέτρα πόσες ώρες/μέρες τον μήνα τις χρησιμοποιείς.",
  },
  {
    value: "software",
    label: "Λογισμικό / Εργαλείο (π.χ. AI, Office)",
    hint: "Μέτρα πόσες φορές τον μήνα βασίζεσαι σε αυτό για δουλειά ή προσωπική χρήση.",
  },
  {
    value: "other",
    label: "Άλλο είδος συνδρομής",
    hint: "Μέτρα με όποιον τρόπο βγάζει νόημα για σένα (ώρες, παραγγελίες, επισκέψεις κ.λπ.).",
  },
];

const incomeBrackets = [
  { value: "up_to_800", label: "Έως 800 €", min: 0, max: 800 },
  { value: "800_1000", label: "800 – 1.000 €", min: 800, max: 1000 },
  { value: "1000_1300", label: "1.000 – 1.300 €", min: 1000, max: 1300 },
  { value: "1300_1600", label: "1.300 – 1.600 €", min: 1300, max: 1600 },
  { value: "1600_2200", label: "1.600 – 2.200 €", min: 1600, max: 2200 },
  { value: "2200_plus", label: "Πάνω από 2.200 €", min: 2200, max: 6000 },
];

function parseNumber(value) {
  if (!value) return 0;
  const normalized = String(value).replace(",", ".").replace("€", "").trim();
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
}

function formatEuro(value) {
  if (!Number.isFinite(value)) return "-";
  return `${value.toFixed(2).replace(".", ",")} €`;
}

function formatPercent(value) {
  if (!Number.isFinite(value)) return "-";
  return `${value.toFixed(1).replace(".", ",")}%`;
}

function getIncomeRange(bracketValue) {
  const found = incomeBrackets.find((b) => b.value === bracketValue);
  if (!found) return { min: 0, max: 0 };
  return found;
}

// ---------------------
// Αλγόριθμος "λογικότητας"
// ---------------------
function calculateScore({
  monthlyCost,
  usesPerMonth,
  hasAlternative,
  alternativeCostPerUse,
  incomeBracket,
}) {
  const cost = parseNumber(monthlyCost);
  const uses = Math.max(0, parseNumber(usesPerMonth));
  const altCost = hasAlternative ? parseNumber(alternativeCostPerUse) : 0;

  const { min: incomeMin, max: incomeMax } = getIncomeRange(incomeBracket);
  const avgIncome =
    incomeMin === 0 && incomeMax === 0 ? 0 : (incomeMin + incomeMax) / 2;

  const costPerUse = uses > 0 ? cost / uses : cost;
  const incomePercent = avgIncome > 0 ? (cost / avgIncome) * 100 : 0;

  // Βασικός score ξεκινά από 100 και αφαιρούμε "ποινές"
  let score = 100;

  // Πιο αυστηρή ποινή ανάλογα με τις χρήσεις τον μήνα
  let usagePenalty = 0;

  if (uses <= 1) {
    // Σχεδόν καθόλου χρήση (1 φορά ή λιγότερο)
    usagePenalty = 40;
  } else if (uses <= 3) {
    // Πολύ λίγες φορές τον μήνα
    usagePenalty = 30;
  } else if (uses <= 5) {
    // Λίγες φορές – συνήθως δεν νιώθεις ότι «παίρνεις τα λεφτά σου»
    usagePenalty = 22;
  } else if (uses <= 8) {
    // Μέτρια χρήση
    usagePenalty = 14;
  } else if (uses <= 12) {
    // Οκ χρήση, αλλά όχι φουλ
    usagePenalty = 6;
  } else if (uses <= 20) {
    // Καλή συχνότητα, καμία ποινή
    usagePenalty = 0;
  } else {
    // Πάρα πολλή χρήση → μικρό μπόνους
    usagePenalty = -4;
  }

  score -= usagePenalty;

  // Ποινή ανάλογα με το ποσοστό εισοδήματος
  let incomePenalty = 0;
  if (incomePercent >= 5) {
    incomePenalty = 35;
  } else if (incomePercent >= 3) {
    incomePenalty = 25;
  } else if (incomePercent >= 2) {
    incomePenalty = 18;
  } else if (incomePercent >= 1) {
    incomePenalty = 10;
  } else if (incomePercent >= 0.5) {
    incomePenalty = 4;
  }

  score -= incomePenalty;

  // Αν υπάρχει εναλλακτική πληρωμή ανά χρήση
  let altPenalty = 0;
  let altNote = "";

  if (hasAlternative && altCost > 0 && uses > 0) {
    const altTotal = altCost * uses;

    if (altTotal + 1 < cost) {
      // Πληρώνεις αρκετά παραπάνω σε σχέση με pay-per-use
      const diff = cost - altTotal;
      if (diff >= cost * 0.6) {
        altPenalty = 25;
      } else if (diff >= cost * 0.4) {
        altPenalty = 18;
      } else if (diff >= cost * 0.2) {
        altPenalty = 10;
      } else {
        altPenalty = 5;
      }

      altNote =
        "Με βάση την εναλλακτική πληρωμή ανά χρήση, η συνδρομή φαίνεται ακριβότερη από όσο θα πλήρωνες pay-per-use.";
    } else if (altTotal > cost + 1) {
      // Η συνδρομή είναι καλύτερη από το pay-per-use
      altPenalty = -6;
      altNote =
        "Σε αυτήν τη χρήση, η συνδρομή βγαίνει οικονομικότερη ή πιο άνετη επιλογή από το pay-per-use.";
    } else {
      altNote =
        "Η διαφορά με το pay-per-use δεν είναι μεγάλη· μένει περισσότερο θέμα ευκολίας και σιγουριάς.";
    }
  } else {
    altNote =
      "Χωρίς σύγκριση ανά χρήση: υπηρεσίες όπως Netflix ή Spotify συνήθως δεν έχουν πραγματικό pay-per-use. Μικρή αλλαγή στη χρήση ή στο κόστος δεν αλλάζει δραματικά το αποτέλεσμα.";
  }

  score -= altPenalty;

  // Περιορισμός 0–100
  const finalScore = Math.max(0, Math.min(100, Math.round(score)));

  // Κατηγορίες για χρώματα / labels
  let verdictLabel = "";
  let verdictTone = "";
  let severity = "";
  let barColor = "";

  if (finalScore >= 85) {
    verdictLabel = "Λογική επιλογή";
    verdictTone =
      "Με βάση τα δεδομένα που έδωσες, αυτή η συνδρομή φαίνεται λογική σε σχέση με τη χρήση και το εισόδημά σου.";
    severity = "green";
    barColor = "#22c55e";
  } else if (finalScore >= 60) {
    verdictLabel = "Οριακή επιλογή";
    verdictTone =
      "Η συνδρομή κινείται σε σχετικά λογικά επίπεδα, αλλά μικρή μείωση του κόστους ή λίγη παραπάνω χρήση θα έκαναν την εικόνα πιο άνετη.";
    severity = "yellow";
    barColor = "#eab308";
  } else {
    verdictLabel = "Μεγάλη πιθανότητα υπερπληρωμής";
    verdictTone =
      "Καλά που το έλεγξες. Με τη χρήση που δήλωσες, φαίνεται πως η συνδρομή δεν σου επιστρέφει αντίστοιχη αξία.";
    severity = "red";
    barColor = "#ef4444";
  }

  let changeText =
    "Μόνο σημαντική αύξηση της χρήσης ή μείωση του κόστους θα αλλάξει αισθητά το αποτέλεσμα. Μπορείς πάντα να επανέλθεις στον έλεγχο αν αλλάξει η καθημερινότητά σου.";

  if (severity === "green") {
    changeText =
      "Μόνο σημαντική πτώση της χρήσης ή αύξηση του κόστους θα έκανε αυτή τη συνδρομή να φαίνεται «βαριά».";
  } else if (severity === "yellow") {
    changeText =
      "Λίγη παραπάνω χρήση, ένα φθηνότερο πακέτο ή μια καλύτερη προσφορά θα έκαναν τη συνδρομή να φαίνεται πιο άνετη επιλογή.";
  }

  return {
    score: finalScore,
    verdictLabel,
    verdictTone,
    costPerUse,
    incomePercent,
    altNote,
    changeText,
    severity,
    barColor,
  };
}

export default function HomePage() {
  const [subscriptionType, setSubscriptionType] = useState("streaming");
  const [monthlyCost, setMonthlyCost] = useState("10");
  const [usesPerMonth, setUsesPerMonth] = useState("10");
  const [incomeBracket, setIncomeBracket] = useState("1000_1300");
  const [hasAlternative, setHasAlternative] = useState(false);
  const [alternativeCostPerUse, setAlternativeCostPerUse] = useState("");
  const [result, setResult] = useState(null);

  const currentType = subscriptionTypes.find(
    (t) => t.value === subscriptionType
  );

  function handleSubmit(e) {
    e.preventDefault();
    const calc = calculateScore({
      monthlyCost,
      usesPerMonth,
      hasAlternative,
      alternativeCostPerUse,
      incomeBracket,
    });
    setResult(calc);
  }

  return (
    <div className={styles.page}>
      <div className={styles.backgroundGlowLeft} />
      <div className={styles.backgroundGlowRight} />

      <main className={styles.main}>
        {/* Brand / Header */}
        <header className={styles.headerBar}>
          <div className={styles.brandBadge}>
            <div className={styles.brandDot} />
            <span className={styles.brandName}>SubSense</span>
          </div>
          <p className={styles.brandSubtitle}>
            Έξυπνες αποφάσεις για τις συνδρομές σου.
          </p>
        </header>

        <div className={styles.layout}>
          {/* Κάρτα φόρμας */}
          <section className={styles.card}>
            <div className={styles.cardHeader}>
              <h1 className={styles.cardTitle}>Αξίζει αυτή η συνδρομή;</h1>
              <p className={styles.cardSubtitle}>
                Μικρός οδηγός για να δεις αν μια μηνιαία συνδρομή βγάζει νόημα
                για σένα, με βάση το κόστος, τη χρήση και το εισόδημά σου.
                Όλα γίνονται τοπικά στον browser σου — δεν αποθηκεύονται πουθενά
                τα στοιχεία σου.
              </p>
            </div>

            <form className={styles.form} onSubmit={handleSubmit}>
              {/* Τύπος συνδρομής */}
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="type">
                  Τύπος συνδρομής
                </label>
                <select
                  id="type"
                  className={styles.select}
                  value={subscriptionType}
                  onChange={(e) => setSubscriptionType(e.target.value)}
                >
                  {subscriptionTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Μηνιαίο κόστος */}
              <div className={styles.fieldGroup}>
                <div className={styles.fieldLabelRow}>
                  <label className={styles.fieldLabel} htmlFor="cost">
                    Μηνιαίο κόστος (€)
                  </label>
                </div>
                <input
                  id="cost"
                  className={styles.input}
                  value={monthlyCost}
                  onChange={(e) => setMonthlyCost(e.target.value)}
                  inputMode="decimal"
                />
                <p className={styles.helperText}>
                  Βάλε το τελικό ποσό που πληρώνεις κάθε μήνα για τη συνδρομή.
                </p>
              </div>

              {/* Χρήσεις / ώρες τον μήνα */}
              <div className={styles.fieldGroup}>
                <div className={styles.fieldLabelRow}>
                  <label className={styles.fieldLabel} htmlFor="uses">
                    Ώρες / χρήσεις τον μήνα
                  </label>
                  <span className={styles.fieldLabelBadge}>Εκτίμηση</span>
                </div>
                <input
                  id="uses"
                  className={styles.input}
                  value={usesPerMonth}
                  onChange={(e) => setUsesPerMonth(e.target.value)}
                  inputMode="decimal"
                />
                <p className={styles.helperText}>
                  {currentType?.hint ??
                    "Βάλε μια εκτίμηση για το πόσο συχνά χρησιμοποιείς αυτή τη συνδρομή κάθε μήνα."}
                </p>
              </div>

              {/* Εισόδημα */}
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="income">
                  Μηνιαίο καθαρό εισόδημα
                </label>
                <select
                  id="income"
                  className={styles.select}
                  value={incomeBracket}
                  onChange={(e) => setIncomeBracket(e.target.value)}
                >
                  {incomeBrackets.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <p className={styles.helperText}>
                  Χρησιμοποιείται μόνο για να δούμε τι ποσοστό του εισοδήματός
                  σου «τρώνει» η συνδρομή.
                </p>
              </div>

              {/* Εναλλακτική πληρωμή ανά χρήση */}
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel}>
                  Υπάρχει εναλλακτική πληρωμή ανά χρήση;
                </label>

                <label className={styles.checkboxRow}>
                  <input
                    type="checkbox"
                    checked={hasAlternative}
                    onChange={(e) => setHasAlternative(e.target.checked)}
                  />
                  <span className={styles.checkboxLabel}>
                    Π.χ. ενοικίαση ταινίας, μεμονωμένα courses κ.λπ.
                  </span>
                </label>

                {hasAlternative && (
                  <div className={styles.altInputRow}>
                    <input
                      className={styles.input}
                      placeholder="Κόστος ανά χρήση (€)"
                      value={alternativeCostPerUse}
                      onChange={(e) =>
                        setAlternativeCostPerUse(e.target.value)
                      }
                      inputMode="decimal"
                    />
                    <span className={styles.altInputHint}>
                      Τι θα πλήρωνες περίπου κάθε φορά αν δεν είχες συνδρομή.
                    </span>
                  </div>
                )}

                {!hasAlternative && (
                  <p className={styles.helperText}>
                    Για Netflix / Spotify συνήθως δεν υπάρχει πληρωμή ανά χρήση.
                    Για ενοικίαση ταινίας, μεμονωμένα courses κ.λπ. μπορείς να
                    βάλεις μια εκτίμηση ανά χρήση.
                  </p>
                )}
              </div>

              {/* Κουμπί */}
              <button type="submit" className={styles.buttonPrimary}>
                Υπολογισμός
              </button>

              <p className={styles.tipText}>
                Tip: μπορείς να γράψεις και «,» ή «.» στα δεκαδικά.
              </p>
            </form>
          </section>

          {/* Κάρτα αποτελέσματος */}
          <section className={styles.resultCard}>
            {!result ? (
              <div className={styles.resultEmpty}>
                <h2 className={styles.resultEmptyTitle}>
                  Ξεκίνα με έναν γρήγορο έλεγχο
                </h2>
                <p className={styles.resultEmptyText}>
                  Συμπλήρωσε τα στοιχεία της συνδρομής σου και πάτα
                  «Υπολογισμός» για να δεις έναν βαθμό «λογικότητας» και μερικά
                  απλά σχόλια με βάση:
                </p>
                <ul className={styles.resultEmptyList}>
                  <li>πόσο κοστίζει ανά χρήση,</li>
                  <li>τι ποσοστό του εισοδήματός σου πιάνει,</li>
                  <li>
                    και αν μια εναλλακτική πληρωμή ανά χρήση θα ήταν πιο
                    οικονομική.
                  </li>
                </ul>
                <p className={styles.resultEmptyFootnote}>
                  Όλα γίνονται τοπικά στη συσκευή σου. Δεν υπάρχει είσοδος /
                  login, δεν στέλνεται τίποτα κάπου.
                </p>
              </div>
            ) : (
              <div className={styles.resultContent}>
                <div className={styles.resultHeaderRow}>
                  <span
                    className={`${styles.verdictPill} ${
                      styles[`verdictPill_${result.severity}`]
                    }`}
                  >
                    {result.verdictLabel}
                  </span>
                  <span className={styles.scoreLabel}>Βαθμός “λογικότητας”</span>
                </div>

                <div className={styles.scoreRow}>
                  <div className={styles.scoreNumber}>
                    <span className={styles.scoreMain}>{result.score}</span>
                    <span className={styles.scoreOutOf}>/100</span>
                  </div>
                  <div className={styles.scoreBarWrapper}>
                    <div className={styles.scoreBarTrack}>
                      <div
                        className={styles.scoreBarFill}
                        style={{
                          width: `${result.score}%`,
                          backgroundColor: result.barColor,
                        }}
                      />
                    </div>
                  </div>
                </div>

                <p className={styles.verdictTone}>{result.verdictTone}</p>

                <div className={styles.metricsGrid}>
                  <div className={styles.metricBox}>
                    <div className={styles.metricLabel}>Κόστος ανά χρήση</div>
                    <div className={styles.metricValue}>
                      {formatEuro(result.costPerUse)}
                    </div>
                    <div className={styles.metricSub}>
                      Με βάση τις χρήσεις που δήλωσες τον μήνα.
                    </div>
                  </div>

                  <div className={styles.metricBox}>
                    <div className={styles.metricLabel}>
                      Κόστος ως % εισοδήματος
                    </div>
                    <div className={styles.metricValue}>
                      {formatPercent(result.incomePercent)}
                    </div>
                    <div className={styles.metricSub}>
                      Πόσο περίπου πιάνει από το μέσο μηνιαίο καθαρό σου
                      εισόδημα.
                    </div>
                  </div>
                </div>

                <div className={styles.noteBox}>
                  <div className={styles.noteLabel}>Σημείωση</div>
                  <p className={styles.noteText}>{result.altNote}</p>
                </div>

                <div className={styles.changeBox}>
                  <div className={styles.changeLabel}>Τι θα άλλαζε αυτό;</div>
                  <p className={styles.changeText}>{result.changeText}</p>
                </div>

                <p className={styles.footerNote}>
                  v1.7 · Χωρίς λογαριασμό · Χωρίς καταγραφή · Μόνο μια
                  διαφορετική ματιά στις συνδρομές.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
