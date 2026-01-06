import "./globals.css";

export const metadata = {
  title: "Αξίζει; – Υπολογιστής συνδρομών",
  description:
    "Υπολόγισε αν μια μηνιαία συνδρομή (Netflix, Spotify, software κ.λπ.) βγάζει νόημα σε σχέση με τη χρήση σου και το εισόδημά σου. Όλα τρέχουν τοπικά στον browser σου.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="el">
      <body>{children}</body>
    </html>
  );
}
