import { Link } from "react-router-dom";
import { Button, Card } from "../components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl py-8">
      <Card className="px-6 py-12 text-center sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
          The page you are looking for doesn&apos;t exist or may have been moved.
          Check the address, or head back to the library.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button>Go to dashboard</Button>
          </Link>
          <Link to="/books">
            <Button variant="secondary">Browse books</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
