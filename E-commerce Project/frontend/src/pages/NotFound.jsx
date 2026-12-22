import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-teal-700">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">We can't find that page</h1>
      <p className="mt-2 text-slate-500">The link may be broken or the page may have moved.</p>
      <Link to="/" className="mt-6 inline-block rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">
        Go to the homepage
      </Link>
    </div>
  );
}

export default NotFound;
