import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function ResourceNotFound() {
  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-20 text-center">
      <div className="label-eyebrow text-primary">404 · Record not found</div>
      <h1 className="text-3xl font-bold uppercase">No matching ZCU record</h1>
      <p className="text-sm text-muted-foreground">
        That block, transaction, or address is invalid or could not be found.
      </p>
      <Button asChild variant="outline">
        <Link to="/">Return to explorer</Link>
      </Button>
    </div>
  );
}

export function FeedError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-20 text-center">
      <div className="label-eyebrow text-destructive">Feed unavailable</div>
      <h1 className="text-3xl font-bold uppercase">ZCU data temporarily unavailable</h1>
      <p className="text-sm text-muted-foreground">
        The data source could not complete this request. Unavailable data is not a zero balance or
        an empty queue.
      </p>
      <Button
        variant="outline"
        onClick={async () => {
          await router.invalidate();
          reset();
        }}
      >
        Retry feed
      </Button>
    </div>
  );
}
