import "./globals.css";

export const metadata = {
  title: "Jonathan Okwudili — Front-end Developer",
  description: "Portfolio of Jonathan Okwudili, software developer with 4 years of experience, open to full-time roles and freelance projects.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
