import type { HostComponents } from "@kaneo/plugin-sdk/ui";
import { WeekStartControl } from "@/components/project/display/week-start-control";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

export const hostComponents = {
  Input,
  Label,
  Spinner,
  Skeleton,
  WeekStartControl,
} satisfies HostComponents;
