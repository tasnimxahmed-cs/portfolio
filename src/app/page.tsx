import { Button, buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="wrap section-y flex flex-col gap-6">
      <p className="label text-ch1">CH1 · Software</p>
      <h1 className="text-display">Tasnim Ahmed</h1>
      <div className="flex flex-wrap gap-3">
        <a className={buttonVariants()} href="#">Primary</a>
        <a className={buttonVariants({ variant: "secondary" })} href="#">Secondary</a>
        <a className={buttonVariants({ variant: "outline" })} href="#">Outline</a>
        <a className={buttonVariants({ variant: "ch2" })} href="#">CH2</a>
        <Button variant="toggle" aria-pressed={false}>Sound Off</Button>
      </div>
    </main>
  );
}
