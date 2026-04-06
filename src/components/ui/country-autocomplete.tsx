
import React, { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, X, Search } from "lucide-react";
import { Country, countries } from "@/components/ui/country-list";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CountrySelectorProps {
  selectedCountries: Country[];
  onChange: (countries: Country[]) => void;
  placeholder?: string;
  required?: boolean;
}

export function CountryAutocomplete({
  selectedCountries = [],
  onChange,
  placeholder = "Selected countries",
  required = false
}: CountrySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Ensure countries is defined and is an array before filtering
  const filteredCountries = Array.isArray(countries) 
    ? countries.filter(country =>
        country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        country.code.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleCountry = (country: Country) => {
    const safeSelectedCountries = Array.isArray(selectedCountries) ? selectedCountries : [];
    const isSelected = safeSelectedCountries.some(c => c.code === country.code);
    
    if (isSelected) {
      onChange(safeSelectedCountries.filter(c => c.code !== country.code));
    } else {
            setSearchTerm('')
      onChange([...safeSelectedCountries, country]);
    }
  };

  const removeCountry = (e: React.MouseEvent, country: Country) => {
    e.stopPropagation();
    const safeSelectedCountries = Array.isArray(selectedCountries) ? selectedCountries : [];
    onChange(safeSelectedCountries.filter(c => c.code !== country.code));
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div
        className={cn(
          "flex min-h-9 w-full flex-wrap items-center rounded-md border border-input bg-background px-2 py-1 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          isOpen && "ring-2 ring-ring ring-offset-2"
        )}
        onClick={() => setIsOpen(true)}
      >
        <div className="flex items-center  px-3 py-2 w-full">
            <Search className="mr-1 h-3.5 w-3.5 shrink-0 opacity-50" />
            <Input
              placeholder="Search countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-7 w-full border-0 bg-transparent p-0 text-sm focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
          <div className="flex items-center  px-1 py-2 w-full">

        {selectedCountries && selectedCountries.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {selectedCountries.map(country => (
              <div
                key={country.code}
                className="group flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs"
              >
                <span>{country.flag}</span>
                <span>{country.name}</span>
                <button
                  type="button"
                  onClick={(e) => removeCountry(e, country)}
                  className="ml-1 rounded-full p-0.5 hover:bg-secondary-foreground/20"
                >
                  <X className="h-3 w-3" />
                  <span className="sr-only">Remove {country.name}</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <span className="text-muted-foreground">{placeholder}</span>
        )}
        </div>
        <div className="ml-auto flex shrink-0 items-center self-stretch pl-2">
          <ChevronDown 
            className={cn(
              "h-4 w-4 opacity-50 transition-transform",
              isOpen && "rotate-180 transform"
            )} 
          />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 max-h-80 w-full overflow-hidden rounded-md border border-input bg-popover text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95">
          
          <div className="max-h-60 overflow-y-auto p-1">
            {filteredCountries.length > 0 ? (
              filteredCountries.map(country => {
                const isSelected = Array.isArray(selectedCountries) && selectedCountries.some(c => c.code === country.code);
                return (
                  <div
                    key={country.code}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-sm outline-none transition-colors",
                      isSelected ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground"
                    )}
                    onClick={() => toggleCountry(country)}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{country.flag}</span>
                      <span>{country.name}</span>
                      <span className="text-muted-foreground text-xs">({country.code})</span>
                    </div>
                    {isSelected && <Check className="h-4 w-4" />}
                  </div>
                );
              })
            ) : (
              <div className="py-6 text-center text-sm text-muted-foreground">No countries found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
