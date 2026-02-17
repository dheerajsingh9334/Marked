export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
      <h1 className="font-display text-6xl font-bold">404</h1>
      <p className="mt-4 text-muted-foreground">Page not found</p>
      <a
        href="/"
        className="mt-6 text-sm text-primary underline underline-offset-4 hover:text-primary/80"
      >
        Go back home
      </a>
    </div>
  );
}
