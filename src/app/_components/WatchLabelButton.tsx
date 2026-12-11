"use client";

import { BookmarkPlus, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { cn } from "~/lib/utils";
import {
  getStatusConfig,
  useWatchStatus,
  WATCH_STATUSES,
} from "~/lib/anime/watchStatus";

export const WatchLabelButton: React.FC<{
  mediaId: number;
  title: string;
}> = ({ mediaId, title }) => {
  const { status, setStatus } = useWatchStatus(mediaId);
  const config = status ? getStatusConfig(status) : null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={
            config
              ? `${title}, watch label: ${config.label}`
              : `Add watch label for ${title}`
          }
          title={config ? config.label : "Add watch label"}
          className={cn(
            "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-md hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
            config
              ? config.iconClass
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {config ? (
            <config.icon className="h-5 w-5" aria-hidden />
          ) : (
            <BookmarkPlus className="h-[19px] w-[19px]" aria-hidden />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuLabel>Set label</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {WATCH_STATUSES.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onSelect={() => setStatus(option.value)}
            className="gap-2"
          >
            <option.icon
              className={cn("h-4 w-4", option.iconClass)}
              aria-hidden
            />
            <span>{option.label}</span>
            {status === option.value ? (
              <Check size={15} className="ml-auto" aria-label="Selected" />
            ) : null}
          </DropdownMenuItem>
        ))}
        {status ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => setStatus(null)}
              className="text-muted-foreground"
            >
              Remove label
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
