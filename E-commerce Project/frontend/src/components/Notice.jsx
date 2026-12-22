// Small banner shown when placeholder products are displayed.
function Notice() {
  return (
    <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      Showing sample products because no products were returned by your Django API.
      Add products in the Django admin and they will appear here.
    </div>
  );
}

export default Notice;
