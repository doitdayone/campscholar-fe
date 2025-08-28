import HeroButtons from "./heroButton";
import { PreviewVideo } from "./video";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
} from "@/components/core/common/tooltip";
import { cn } from "@/utils/cn";

export function AltHero() {
  return (
    <section className="container relative grid place-items-center gap-10 py-2 md:py-8 lg:grid-cols-1 lg:pt-4">
      <TooltipProvider>
        <div className="space-y-6 text-center">
          <div className="mx-auto flex items-center justify-center">
            <a href="#early-access">
              <Tooltip delayDuration={0}>
                <TooltipContent
                  className={cn("text-sm", "scale-90")}
                  side="right"
                  sideOffset={5}
                >
                  <p className="text-sm">
                    <span className="font-semibold">Click here</span> to get the
                    access.
                    <br />
                  </p>
                </TooltipContent>
              </Tooltip>
            </a>
          </div>
          <h1 className="font-sans text-2xl font-medium md:text-4xl lg:text-5xl">
            Empowering FPT University Students <br /> Through
            <span className="bg-gradient-to-r from-osu to-osu bg-clip-text font-serif italic text-transparent">
              {" "}
              Programming.
            </span>
          </h1>

          <p className="mx-auto mt-2 max-w-sm font-medium text-muted-foreground md:max-w-xl">
            CampScholar is your gateway to mastering programming skills through
            regular practice, engaging contests, and collaborative learning.
          </p>
          <HeroButtons />
        </div>
      </TooltipProvider>
      <PreviewVideo />
    </section>
  );
}
