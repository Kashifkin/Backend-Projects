function Loader({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center py-20 text-slate-500" role="status">
      <div className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
      <p>{text}</p>
    </div>
  );
}

export default Loader;
