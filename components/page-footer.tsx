export function PageFooter() {
  const link = "text-foreground underline underline-offset-4";
  return (
    <footer className="space-y-1 border-t pt-4 text-sm text-muted-foreground">
      <p>
        Prices are hourly averages of real trades from{" "}
        <a className={link} href="https://www.pathofexile.com/developer/docs/reference#currencyexchange">
          GGG&apos;s Currency Exchange data
        </a>
        . Item lists, icons and 7-day history come from{" "}
        <a className={link} href="https://poe.ninja/poe2/economy">poe.ninja</a>. Always check the
        rate in game before you trade.
      </p>
      <p>This product isn&apos;t affiliated with or endorsed by Grinding Gear Games in any way.</p>
    </footer>
  );
}
