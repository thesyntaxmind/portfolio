import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";

export const Actions = {
  getHostInfo: defineAction({
    description:
      "Returns the host server time so the fastfetch panel can show a live clock alongside the visitor's Riyadh time.",
    request: z.object({}),
    response: z.object({
      serverTime: z.string(),
      host: z.string(),
    }),
    async handler() {
      return {
        serverTime: new Date().toISOString(),
        host: "athul@riyadh",
      };
    },
  }),
} satisfies ActionsModule;
