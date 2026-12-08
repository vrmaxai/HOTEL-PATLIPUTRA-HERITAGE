/* =====================================================================
   ROOT LAYOUT — Hotel Patliputra Heritage (Patliputra Colony, Patna)
   ===================================================================== */

export const metadata = {
  title: "Hotel Patliputra Heritage | AI Review Generator",
  description:
    "Share your experience with Hotel Patliputra Heritage in New Patliputra Colony, Patliputra Colony, Patna, Bihar — wedding & reception venue (100–400 guests), open lawn & bungalow events, banquet hall, Haldi/Mehndi/Sangeet ceremonies, birthday parties, corporate events and comfortable AC stay & homestay.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#fcf8f1",
        }}
      >
        {children}
      </body>
    </html>
  );
}
