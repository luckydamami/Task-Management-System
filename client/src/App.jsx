import { LayoutDashboard } from "lucide-react";

function App() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <LayoutDashboard size={48} className="mx-auto mb-4 text-indigo-600" />

        <h1 className="text-4xl font-bold text-slate-900">TaskFlow</h1>

        <p className="mt-3 text-slate-500">Plan. Collaborate. Deliver.</p>

        <p className="mt-5 text-sm font-medium text-green-600">
          Frontend setup successful!
        </p>
      </div>
    </main>
  );
}

export default App;
