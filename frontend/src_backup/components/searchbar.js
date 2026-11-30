import { Search } from "lucide-react";

function SearchBar({ value, onChange }) {
  return (
    <div className="search-bar">
      <Search size={20} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search users and posts..."
      />
    </div>
  );
}

export default SearchBar;