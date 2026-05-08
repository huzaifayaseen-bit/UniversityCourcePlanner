import './globals.css';

export const metadata = {
  title: 'Course Planner',
  description: 'A simple full-stack course planning app',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
