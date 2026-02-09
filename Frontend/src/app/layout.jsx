import "@/styles/globals.css";
import AllProvider from "@/redux/core/AllProvider";
import ClientOnly from "@/components/ClientOnly";

export const metadata = {
  title: "Zelosify",
  description: "Zelosify",
  icons: {
    icon: "/favicon1.ico",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ClientOnly>
          <AllProvider>{children}</AllProvider>
        </ClientOnly>
      </body>
    </html>
  );
}
