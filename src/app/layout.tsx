export const metadata = {
  title: "Loop — Inertial Scrollytelling",
  description: "Smooth, inertial scroll dashboard with scrollytelling, pinning, kinetic type, parallax, and WebGL touches."
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: `
          html,body{margin:0;padding:0;font-family:system-ui,-apple-system,sans-serif;background:#0a0a0f;color:#f0f0f0;overflow-x:hidden;line-height:1.5}
          *{box-sizing:border-box}
          a{color:inherit;text-decoration:none}
        ` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

