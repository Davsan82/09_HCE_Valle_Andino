type Branch = {
  id: string;
  name: string;
  parent_id?: string;
  current_state: string;
  default?: boolean;
  protected?: boolean;
};
export async function waitForLabReady(
  getBranch: () => Promise<Branch>,
  wait: (ms: number) => Promise<void> = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms)),
  attempts = 90,
) {
  for (let i = 0; i < attempts; i++) {
    const branch = await getBranch();
    if (
      branch.id !== "br-aged-tree-bevoxryo" ||
      branch.name !== "lab" ||
      branch.parent_id !== "br-bold-boat-berx80bn" ||
      branch.default ||
      branch.protected
    )
      throw new Error("La rama dejó de ser el laboratorio autorizado");
    if (branch.current_state === "ready") return;
    await wait(2000);
  }
  throw new Error(
    "Neon no terminó el reinicio; el laboratorio permanece pausado",
  );
}
