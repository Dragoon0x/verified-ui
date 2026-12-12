// Order references like #1042 or #a3f are text, not colors.
export default function Page() {
  return (
    <main className="p-4 bg-surface text-muted-foreground">
      <h1>Invoice #1042 paid</h1>
      <p>Order #a3f shipped. Ticket #12345678 closed.</p>
      <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="#ffcc00" /></svg>
    </main>
  );
}
