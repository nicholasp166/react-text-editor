import { TipTapEditor } from "./components/TipTapEditor";

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-bold mb-6 text-center">Text Editor</h1>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <TipTapEditor />
        </div>
      </div>
    </div>
  );
}

export default App;
