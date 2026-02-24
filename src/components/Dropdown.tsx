import { useRef, useState } from 'react';
import type { FC, ChangeEvent } from 'react';

export interface DropdownOption {
  id: string;
  label: string;
}

interface DropdownProps {
  options: DropdownOption[];
  value: string | null;
  onChange: (id: string) => void;
  onOptionsChange: (options: DropdownOption[]) => void;
}

export const Dropdown: FC<DropdownProps> = ({ options, value, onChange, onOptionsChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (id: string) => {
    onChange(id);
    setIsOpen(false);
  };

  const handleFileImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedOptions = JSON.parse(e.target?.result as string);
        if (!Array.isArray(importedOptions)) {
          alert('Invalid JSON format: expected an array');
          return;
        }
        const validOptions: DropdownOption[] = importedOptions.filter(
          (opt: unknown) =>
            typeof opt === 'object' &&
            opt !== null &&
            'id' in opt &&
            'label' in opt &&
            typeof (opt as { id: unknown }).id === 'string' &&
            typeof (opt as { label: unknown }).label === 'string'
        );
        if (validOptions.length === 0) {
          alert('No valid options found. Expected array of { id: string, label: string }');
          return;
        }
        const mergedOptions = [...options];
        validOptions.forEach((opt) => {
          if (!mergedOptions.find((o) => o.id === opt.id)) {
            mergedOptions.push(opt);
          }
        });
        onOptionsChange(mergedOptions);
        alert(`Successfully imported ${validOptions.length} options`);
      } catch {
        alert('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const selectedOption = options.find((opt) => opt.id === value);

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Select Option
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="w-full px-4 py-2 text-left bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
          >
            {selectedOption ? selectedOption.label : 'Select an option...'}
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              ▼
            </span>
          </button>
          {isOpen && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
              {options.length === 0 ? (
                <div className="px-4 py-2 text-gray-500">No options available</div>
              ) : (
                options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelect(option.id)}
                    className="w-full px-4 py-2 text-left hover:bg-blue-50 focus:outline-none focus:bg-blue-50 text-black"
                  >
                    {option.label}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
        <div className="relative group">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Import JSON
          </button>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block whitespace-nowrap">
            <div className="bg-gray-800 text-white text-xs rounded px-3 py-2">
              Format: [{`{`}"id": "string", "label": "string"{`}`}]
            </div>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileImport}
          className="hidden"
        />
      </div>
    </div>
  );
};
