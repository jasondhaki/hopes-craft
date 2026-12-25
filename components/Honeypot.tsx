/** Invisible to people and screen readers. lib/email.ts drops any form where it is filled in. */
export default function Honeypot() {
  return (
    <div className="hidden" aria-hidden="true">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
