import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RoomSync — Better homes. Better company.",
  description: "Shared living, made clearer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
