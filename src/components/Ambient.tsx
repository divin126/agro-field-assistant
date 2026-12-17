/**
 * Fixed, decorative background used behind the welcome screen and the app shell.
 * It sits at z-0; page content is layered above it with z-10.
 */
export function Ambient() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(160deg, #04140e 0%, #051a12 42%, #03110c 100%)" }}
      />
      <div
        className="absolute -top-52 -left-56 size-[680px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle at center, rgba(127,224,176,.26), rgba(8,36,26,0) 68%)" }}
      />
      <div
        className="absolute top-[4%] -right-48 size-[700px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle at center, rgba(26,100,74,.6), rgba(4,20,14,0) 68%)" }}
      />
      <div
        className="absolute -bottom-80 left-1/4 size-[760px] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle at center, rgba(205,240,138,.13), rgba(4,20,14,0) 68%)" }}
      />
      <div className="bg-dots absolute inset-0" />
      <div
        className="absolute inset-x-0 top-0 h-72"
        style={{ background: "linear-gradient(180deg, rgba(169,232,201,.06), rgba(4,20,14,0))" }}
      />
    </div>
  );
}
