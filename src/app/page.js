"use client";
import { useMemo, useState } from "react";

export default function Home() {
  const [subType, setSubType] = useState("streaming-video");
  const [cost, setCost] = useState("");
  const [uses, setUses] = useState("");
  const [hasAlt, setHasAlt] = useState(false);
  const [altCost, setAltCost] = useState("");
  const [income, setIncome] = useState("");
  const [result, setResult] = useState(null);

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    marginTop: 10,
    borderRadius: 10,
    border: "1px solid #2a2a2a",
    background: "#0b0b0b",
    color: "#fff",
    outline: "none",
    fontSize: 14,
  };

  const labelStyle = {
    display: "block",
    marginTop: 12,
    fontSize: 12,
    color: "#a3a3a3",
  };

  const buttonStyle = {
    width: "100%",
    padding: "10px 12px",
    marginTop: 14,
    borderRadius: 10,
    border: "1px solid #2a2a2a",
    background: "#1f2937",
    color: "#fff",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 14,
  };

  const subtleStyle = { color: "#a3a3a3", fontSize: 13, marginTop: 8 };

  const usageLabelText = useMemo(() => {
    if (subType === "streaming-video" || subType === "music") {
      return "Ώρες χρήσης ανά μήνα";
    }
    if (subType === "transport") {
      return "Διαδρομές ανά μήνα";
    }
    return "Χρήσεις ανά μήνα";
  }, [subType]);

  const usagePlaceholder = useMemo(() => {
    if (subType === "streaming-video") return "π.χ. 30 ώρες Netflix τον μήνα";
    if (subType === "music") return "π.χ. 40 ώρες Spotify τον μήνα";
    if (subType === "software") return "π.χ. 20 φορές τον μήνα";
    if (subType === "transport") return "π.χ. 15 διαδρομές τον μήνα";
    return "π.χ. 10";
  }, [subType]);

  const usageHint = useMemo(() => {
    if (subType === "streaming-video") {
      return "Για Netflix/Disney+ μέτρα περίπου πόσες ώρες τον μήνα βλέπεις.";
    }
    if (subType === "music") {
      return "Για Spotify/Apple Music μέτρα περίπου πόσες ώρες μουσικής τον μήνα ακούς.";
    }
    if (subType === "transport") {
      return "Για ταξί/Uber μέτρα περίπου πόσες διαδρομές κάνεις τον μήνα.";
    }
    return "Βάλε έναν ειλικρινή μέσο όρο χρήσης τον μήνα.";
  }, [subType]);

  // Κλίμακες εισοδήματος προσαρμοσμένες για Ελλάδα
  function incomeToValue(key) {
    if (key === "low") return 800; // Έως 1.000 €
    if (key === "mid") return 1300; // 1.000 – 1.600 €
    if (key === "high") return 2050; // 1.600 – 2.500 €
    if (key === "very-high") return 3500; // Πάνω από 2.500 €
    return 1500;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function toNumber(v) {
    const n = Number(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
  }

  function calculate() {
    const monthlyCost = toNumber(cost);
    const usage = toNumber(uses);
    const incomeValue = incomeToValue(income);

    if (!isFinite(monthlyCost) || monthlyCost < 0) return;
    if (!isFinite(usage) || usage < 0) return;
    if (!income) return;

    const incomeRatio = incomeValue > 0 ? monthlyCost / incomeValue : 0;
    const costPerUse = usage > 0 ? monthlyCost / usage : monthlyCost;

    let alternative = NaN;
    let altMonthly = null;
    let monthlyDiff = null;

    // Ξεκινάμε από 100
    let score = 100;

    // 🔴 Penalty για χρήση (πόσο αξιοποιείς τη συνδρομή)
    if (usage === 0) {
      // πληρώνεις και δεν το χρησιμοποιείς καθόλου
      score -= 80;
    } else if (usage < 3) {
      // 1–2 φορές/ώρες ⇒ σχεδόν “πεταμένα”
      score -= 60;
    } else if (usage < 6) {
      // 3–5 ⇒ χαμηλή χρήση
      score -= 40;
    } else if (usage < 11) {
      // 6–10 ⇒ μέτρια χρήση
      score -= 20;
    } else if (usage < 21) {
      // 11–20 ⇒ καλή χρήση, μικρή ποινή
      score -= 10;
    } else {
      // >20 ⇒ καμία ποινή από χρήση
    }

    // 🔴 Penalty σε σχέση με εισόδημα (πόσο βαριά είναι στο budget)
    if (incomeRatio > 0.08) {
      // πάνω από 8% του καθαρού εισοδήματος
      score -= 40;
    } else if (incomeRatio > 0.05) {
      // 5–8%
      score -= 25;
    } else if (incomeRatio > 0.02) {
      // 2–5%
      score -= 10;
    } else {
      // κάτω από 2% ⇒ καμία ποινή
    }

    // Εναλλακτική pay-per-use (όπου υπάρχει)
    if (hasAlt) {
      const alt = toNumber(altCost);
      if (!isFinite(alt) || alt < 0) return;
      alternative = alt;

      if (costPerUse > alternative) {
        // πληρώνεις περισσότερο από το pay-per-use
        score -= 30;
      }

      altMonthly = usage * alternative;
      monthlyDiff = monthlyCost - altMonthly;
    }

    // 📌 Ταβάνι για να μην έχουμε "τέλεια" 100/100 πολύ εύκολα
    const HARD_CAP = 85;
    if (score > HARD_CAP) {
      score = HARD_CAP;
    }

    // 🎯 Μικρό bonus μόνο για πραγματικά βαριά χρήση
    if (usage > 40) score += 5;
    if (usage > 60) score += 5;

    // Τελικό clamp 0–100
    score = clamp(Math.round(score), 0, 100);

    // Χρώμα/κατάσταση
    let state = "green";
    if (score < 75) state = "yellow";
    if (score < 45) state = "red";

    setResult({
      score,
      state,
      hasAlt,
      costPerUse,
      incomeRatio,
      altMonthly,
      monthlyDiff,
      monthlyCost,
      usage,
      alternative,
      subType,
    });
  }

  const content = useMemo(() => {
    if (!result) return null;

    if (result.state === "red") {
      return {
        title: "Μεγάλη πιθανότητα υπερπληρωμής",
        text: result.hasAlt
          ? "Καλά που το έλεγξες. Με τη χρήση που δήλωσες, πληρώνεις κυρίως για πιθανή χρήση και όχι για πραγματική αξία."
          : "Καλά που το έλεγξες. Με τη χρήση που δήλωσες, φαίνεται πως η συνδρομή δεν σου επιστρέφει αντίστοιχη αξία.",
        change: result.hasAlt
          ? "Πιο συχνή χρήση ή χαμηλότερο κόστος θα μπορούσαν να το φέρουν σε οριακό επίπεδο."
          : "Πιο συχνή χρήση, πιο φθηνό πακέτο ή μια παύση για λίγο θα μπορούσαν να το βελτιώσουν.",
        bg: "#fee2e2",
        fg: "#111827",
        badge: "🔴",
      };
    }

    if (result.state === "yellow") {
      return {
        title: "Οριακή επιλογή",
        text: "Δεν είναι λάθος επιλογή, αλλά δεν είναι και ξεκάθαρα συμφέρουσα.",
        change: result.hasAlt
          ? "Λίγο χαμηλότερο κόστος ή λίγο μεγαλύτερη χρήση θα το έκαναν πιο λογικό."
          : "Λίγο μεγαλύτερη χρήση ή ένα πιο “ταιριαστό” πακέτο θα το έκανε πιο ισορροπημένο.",
        bg: "#fef3c7",
        fg: "#111827",
        badge: "🟡",
      };
    }

    return {
      title: "Λογική επιλογή",
      text: "Με βάση τα δεδομένα που έδωσες, αυτή η συνδρομή φαίνεται λογική.",
      change:
        "Μόνο σημαντική μείωση της χρήσης ή αύξηση του κόστους θα άλλαζε αυτό το αποτέλεσμα.",
      bg: "#dcfce7",
      fg: "#111827",
      badge: "🟢",
    };
  }, [result]);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#050505",
        color: "#fff",
        padding: "48px 16px",
        fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <h1 style={{ margin: 0, fontSize: 34, letterSpacing: -0.5 }}>
          Αξίζει αυτή η συνδρομή;
        </h1>
        <p style={{ ...subtleStyle, marginTop: 6 }}>
          Μικρό εργαλείο που σε βοηθά να δεις αν μια μηνιαία συνδρομή βγάζει νόημα
          με βάση τη χρήση σου και το εισόδημά σου.
        </p>
        <p style={{ ...subtleStyle, marginTop: 4 }}>
          Δουλεύει τοπικά στον browser σου – δεν αποθηκεύουμε και δεν στέλνουμε πουθενά τα
          δεδομένα σου.
        </p>

        <div
          style={{
            border: "1px solid #1f1f1f",
            borderRadius: 16,
            padding: 18,
            background: "#0a0a0a",
            boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
            marginTop: 14,
          }}
        >
          <label style={labelStyle}>Τύπος συνδρομής</label>
          <select
            style={inputStyle}
            value={subType}
            onChange={(e) => setSubType(e.target.value)}
          >
            <option value="streaming-video">Streaming βίντεο (Netflix, Disney+)</option>
            <option value="music">Μουσική (Spotify, Apple Music)</option>
            <option value="software">Λογισμικό / Εργαλεία (π.χ. Adobe, AI apps)</option>
            <option value="transport">Μετακινήσεις (ταξί, Uber κ.λπ.)</option>
            <option value="other">Άλλη συνδρομή</option>
          </select>

          <label style={labelStyle}>Μηνιαίο κόστος (€)</label>
          <input
            style={inputStyle}
            inputMode="decimal"
            placeholder="π.χ. 9,99"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />

          <label style={labelStyle}>{usageLabelText}</label>
          <input
            style={inputStyle}
            inputMode="numeric"
            placeholder={usagePlaceholder}
            value={uses}
            onChange={(e) => setUses(e.target.value)}
          />
          <div style={subtleStyle}>{usageHint}</div>

          <label style={labelStyle}>Μηνιαίο καθαρό εισόδημα</label>
          <select style={inputStyle} value={income} onChange={(e) => setIncome(e.target.value)}>
            <option value="">Επίλεξε…</option>
            <option value="low">Έως 1.000 €</option>
            <option value="mid">1.000 – 1.600 €</option>
            <option value="high">1.600 – 2.500 €</option>
            <option value="very-high">Πάνω από 2.500 €</option>
          </select>

          <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 10 }}>
            <input
              id="hasAlt"
              type="checkbox"
              checked={hasAlt}
              onChange={(e) => {
                setHasAlt(e.target.checked);
                if (!e.target.checked) setAltCost("");
              }}
            />
            <label htmlFor="hasAlt" style={{ color: "#e5e5e5", fontSize: 13 }}>
              Υπάρχει εναλλακτική “πληρωμή ανά χρήση”;
            </label>
          </div>

          {hasAlt && (
            <>
              <label style={labelStyle}>Κόστος ανά χρήση (εναλλακτικά) (€)</label>
              <input
                style={inputStyle}
                inputMode="decimal"
                placeholder="π.χ. 2,50 ανά διαδρομή / ενοικίαση"
                value={altCost}
                onChange={(e) => setAltCost(e.target.value)}
              />
              <div style={subtleStyle}>
                Για Netflix/Spotify συνήθως ΔΕΝ υπάρχει pay-per-use — άφησέ το κλειστό.
              </div>
            </>
          )}

          <button style={buttonStyle} onClick={calculate}>
            Υπολογισμός
          </button>

          <div style={{ ...subtleStyle, marginTop: 6 }}>
            Tip: μπορείς να γράψεις “,” ή “.” στα δεκαδικά.
          </div>
        </div>

        {content && (
          <div
            style={{
              marginTop: 18,
              borderRadius: 16,
              border: "1px solid #1f1f1f",
              overflow: "hidden",
              boxShadow: "0 12px 30px rgba(0,0,0,0.35)",
            }}
          >
            <div style={{ background: content.bg, color: content.fg, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ fontSize: 18 }}>{content.badge}</div>
                <strong style={{ fontSize: 16 }}>{content.title}</strong>
              </div>

              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 800 }}>
                {result.score}/100
                <span style={{ fontSize: 13, fontWeight: 600, marginLeft: 8, opacity: 0.75 }}>
                  Βαθμός “λογικότητας”
                </span>
              </div>

              <p style={{ marginTop: 10, marginBottom: 0, lineHeight: 1.5 }}>{content.text}</p>
            </div>

            <div style={{ background: "#0a0a0a", padding: 14 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <Metric label="Κόστος ανά χρήση" value={`€${result.costPerUse.toFixed(2)}`} />
                <Metric
                  label="Κόστος ως % εισοδήματος"
                  value={`${(result.incomeRatio * 100).toFixed(1)}%`}
                />

                {result.hasAlt ? (
                  <>
                    <Metric label="Εναλλακτικό/μήνα" value={`€${result.altMonthly.toFixed(2)}`} />
                    <Metric
                      label="Διαφορά/μήνα"
                      value={`€${result.monthlyDiff.toFixed(2)}`}
                      hint={
                        result.monthlyDiff > 0
                          ? "Η συνδρομή κοστίζει περισσότερο"
                          : "Η συνδρομή συμφέρει"
                      }
                    />
                  </>
                ) : (
                  <>
                    <Metric
                      label="Σημείωση"
                      value="Χωρίς pay-per-use"
                      hint="π.χ. Netflix, Spotify"
                    />
                    <Metric
                      label="Εστίαση"
                      value="Χρήση + % εισοδήματος"
                      hint="όχι σύγκριση τιμής"
                    />
                  </>
                )}
              </div>

              <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #1f1f1f" }}>
                <div style={{ fontSize: 12, color: "#a3a3a3", fontWeight: 700 }}>
                  Τι θα άλλαζε αυτό;
                </div>
                <div style={{ marginTop: 6, color: "#e5e5e5", lineHeight: 1.5 }}>
                  {content.change}
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={{ marginTop: 18, color: "#6b7280", fontSize: 12 }}>
          v1.7 • Κλίμακες εισοδήματος για Ελλάδα • Πιο ρεαλιστικό scoring (ταβάνι 85 + bonus
          για πολύ υψηλή χρήση) • Χωρίς λογαριασμό • Χωρίς καταγραφή • Τοπική χρήση
        </div>
      </div>
    </main>
  );
}

function Metric({ label, value, hint }) {
  return (
    <div
      style={{
        background: "#070707",
        border: "1px solid #1f1f1f",
        borderRadius: 12,
        padding: 12,
      }}
    >
      <div style={{ color: "#a3a3a3", fontSize: 12, fontWeight: 700 }}>{label}</div>
      <div style={{ marginTop: 6, color: "#fff", fontSize: 18, fontWeight: 800 }}>{value}</div>
      {hint ? <div style={{ marginTop: 4, color: "#9ca3af", fontSize: 12 }}>{hint}</div> : null}
    </div>
  );
}
